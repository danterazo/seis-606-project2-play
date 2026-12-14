/* pier pressure: Supabase Auth + Postgres adapter, accepted contract 0.10 plus proposed score-ceiling revision 0.11. */
(() => {
  const PP = window.PP;
  const MAX_SCORE = 1000000;
  const uuid = () =>
    crypto.randomUUID
      ? crypto.randomUUID()
      : "xxxxxxxx-xxxx-4xxx-yxxx-xxxxxxxxxxxx".replace(/[xy]/g, (c) => {
          const r = (Math.random() * 16) | 0;
          return (c === "x" ? r : (r & 3) | 8).toString(16);
        });
  const errorWith = (message, code) =>
    Object.assign(new Error(message), { code });
  const responseError = (error) =>
    errorWith(
      error.message || "Supabase request failed.",
      error.code || "request_failed",
    );

  PP.API = {
    client: null,
    accountId: null,
    authAvailable: false,
    ready: false,
    status: "offline",
    flushing: null,
    unsubscribe: null,

    MAX_SCORE,
    makeResult(worldId, levelId, score, collisionCount) {
      const numeric = Number(score);
      return {
        submissionId: uuid(),
        worldId,
        levelId,
        score: Math.min(
          MAX_SCORE,
          Math.max(0, Math.round(Number.isFinite(numeric) ? numeric : 0)),
        ),
        collisionCount,
        starEarned: collisionCount === 0,
        completedAt: new Date().toISOString(),
      };
    },
    isActiveWorld(worldId) {
      const world = PP.worldById(worldId);
      return !!world && !world.pending;
    },
    async session() {
      if (!this.client) return null;
      const { data, error } = await this.client.auth.getSession();
      if (error) throw responseError(error);
      return data.session && data.session.user ? data.session.user.id : null;
    },
    /* A session change after start-up switches saves and queues to the new account (or the guest) and bumps
		   `epoch`; engine.js ends the current run and returns to the title. No page refresh. Queue items stay
		   under the key of the account that earned them. */
    epoch: 0,
    setAccount(accountId) {
      const changed = this.accountId !== (accountId || null);
      this.accountId = accountId || null;
      PP.save.useAccount(this.accountId);
      if (changed && this.initialized) {
        this.epoch++;
        this.status = this.accountId ? "online" : "offline";
      }
      return changed;
    },
    async loadClient() {
      if (window.supabase) return window.supabase;
      await new Promise((resolve, reject) => {
        const script = document.createElement("script");
        const timeout = setTimeout(
          () =>
            reject(
              errorWith("Supabase sign-in library timed out.", "sdk_timeout"),
            ),
          8000,
        );
        script.src =
          "https://cdn.jsdelivr.net/npm/@supabase/supabase-js@2.119.2/dist/umd/supabase.min.js";
        script.onload = () => {
          clearTimeout(timeout);
          resolve();
        };
        script.onerror = () => {
          clearTimeout(timeout);
          reject(
            errorWith("Supabase sign-in library could not load.", "sdk_load"),
          );
        };
        document.head.append(script);
      });
      return window.supabase;
    },
    async initialize() {
      const config = PP.SUPABASE_CONFIG;
      this.authAvailable = !!(config && config.url && config.publishableKey);
      if (!this.authAvailable) {
        PP.save.useAccount(null);
        this.ready = true;
        return null;
      }
      const sdk = await this.loadClient();
      if (!sdk || typeof sdk.createClient !== "function")
        throw errorWith(
          "Supabase sign-in library returned an invalid client.",
          "sdk_load",
        );
      this.client = sdk.createClient(config.url, config.publishableKey, {
        auth: {
          detectSessionInUrl: true,
          persistSession: true,
          autoRefreshToken: true,
        },
      });
      const accountId = await this.session();
      this.setAccount(accountId);
      this.ready = true;
      this.initialized = true;
      this.status = accountId ? "online" : "offline";
      const subscription = this.client.auth.onAuthStateChange(
        (_event, session) => {
          const next = session && session.user ? session.user.id : null;
          if (this.setAccount(next)) this.notify();
        },
      );
      this.unsubscribe = subscription.data.subscription.unsubscribe;
      return accountId;
    },
    async signIn() {
      if (!this.client)
        throw errorWith(
          "Supabase sign-in is not configured for this preview.",
          "not_configured",
        );
      const redirectTo = new URL(location.href);
      redirectTo.hash = "";
      redirectTo.search = "";
      const { error } = await this.client.auth.signInWithOAuth({
        provider: "github",
        options: { redirectTo: redirectTo.toString() },
      });
      if (error) throw responseError(error);
    },
    async signOut() {
      if (!this.client) return;
      // best effort: send this account's queued results before the session ends (they stay queued if not)
      try {
        await Promise.race([
          this.flushPending(),
          new Promise((resolve) => setTimeout(resolve, 3000)),
        ]);
      } catch (_) {}
      const { error } = await this.client.auth.signOut();
      if (error) throw responseError(error);
    },
    queueKey() {
      return PP.save.KEY + ".queue";
    },
    readQueue(key = this.queueKey()) {
      const queue = [];
      for (let index = 0; index < localStorage.length; index++) {
        const itemKey = localStorage.key(index);
        if (!itemKey || !itemKey.startsWith(key + ".")) continue;
        const raw = localStorage.getItem(itemKey);
        if (raw === null) continue;
        const item = JSON.parse(raw);
        if (
          !item ||
          !item.result ||
          typeof item.result.submissionId !== "string"
        )
          throw errorWith("Local result queue is unreadable.", "local_storage");
        queue.push(item);
      }
      return queue;
    },
    itemKey(key, submissionId) {
      return key + "." + encodeURIComponent(submissionId);
    },
    writeQueue(queue, key) {
      // one key per submission prevents cross-tab read/modify/write losses.
      for (const item of queue) {
        localStorage.setItem(
          this.itemKey(key, item.result.submissionId),
          JSON.stringify(item),
        );
      }
    },
    notify() {
      if (this.onChange) this.onChange();
    },
    async assertOwner(owner) {
      const active = await this.session();
      if (!owner || owner !== this.accountId || active !== owner) {
        // the result stays queued under the account that earned it and is sent when that account signs in again
        throw errorWith(
          "GitHub account changed; this result stays queued for the account that earned it.",
          "session_changed",
        );
      }
    },
    async rpc(name, parameters = {}, owner = this.accountId) {
      await this.assertOwner(owner);
      const { data, error } = await this.client.rpc(name, parameters);
      if (error) throw responseError(error);
      return data;
    },
    async publicRpc(name, parameters = {}) {
      if (!this.client)
        throw errorWith("Public leaderboard is not configured.", "offline");
      const { data, error } = await this.client.rpc(name, parameters);
      if (error) throw responseError(error);
      return data;
    },
    async send(result, key, owner) {
      try {
        const body = await this.rpc(
          "submit_result",
          { payload: result },
          owner,
        );
        const duplicate =
          body &&
          body.status === 409 &&
          body.code === "duplicate_submission" &&
          body.saved === true;
        if (!(
          (body &&
            body.status === 201 &&
            body.saved === true &&
            typeof body.resultId === "string") ||
          duplicate
        )) {
          const status = body && body.status;
          throw Object.assign(
            errorWith(
              (body && body.message) ||
                "The database did not confirm this result was saved.",
              (body && body.code) || "invalid_response",
            ),
            { status },
          );
        }
        localStorage.removeItem(this.itemKey(key, result.submissionId));
        this.status = "online";
        this.notify();
        return { saved: true, duplicate };
      } catch (error) {
        const rejected = [400, 403, 422].includes(error.status);
        if (rejected) {
          this.writeQueue(
            [{ result, rejected: true, error: error.message }],
            key,
          );
        }
        if (this.status !== "session-changed") this.status = "error";
        this.notify();
        return {
          saved: false,
          rejected,
          error: { code: error.code || "network", message: error.message },
        };
      }
    },
    async submitResult(result) {
      if (
        !Number.isSafeInteger(result.score) ||
        result.score < 0 ||
        result.score > MAX_SCORE
      ) {
        return {
          saved: false,
          rejected: true,
          error: {
            code: "invalid_result",
            message: "Result score is outside the plausible gameplay range.",
          },
        };
      }
      if (!this.isActiveWorld(result.worldId))
        return { saved: false, local: true, reason: "reserved-world" };
      const key = this.queueKey(),
        owner = this.accountId;
      try {
        const queue = this.readQueue(key);
        if (
          !queue.some(
            (item) => item.result.submissionId === result.submissionId,
          )
        ) {
          this.writeQueue([{ result }], key);
        }
      } catch (error) {
        this.status = "error";
        this.notify();
        return {
          saved: false,
          error: {
            code: "local_storage",
            message: "Result could not be queued: " + error.message,
          },
        };
      }
      this.notify();
      if (!owner) return { saved: false, local: true, reason: "guest" };
      return this.send(result, key, owner);
    },
    flushPending() {
      if (this.flushing) return this.flushing;
      this.flushing = this.flushQueue().finally(() => {
        this.flushing = null;
      });
      return this.flushing;
    },
    async flushQueue() {
      if (!this.accountId || !this.ready) return 0;
      const key = this.queueKey(),
        owner = this.accountId;
      const queue = this.readQueue(key).filter((item) => !item.rejected);
      let saved = 0;
      for (const item of queue) {
        if (!this.ready || owner !== this.accountId) break;
        const outcome = await this.send(item.result, key, owner);
        if (outcome.saved) saved++;
        else if (!outcome.rejected) break;
      }
      return saved;
    },
    async myResults() {
      return (await this.rpc("get_my_results")) || [];
    },
    async profile() {
      return { displayName: await this.rpc("get_my_profile") };
    },
    async setProfile(displayName) {
      return {
        displayName: await this.rpc("set_my_profile", {
          new_display_name: displayName,
        }),
      };
    },
    async leaderboard(worldId, levelId) {
      return (
        (await this.publicRpc("get_leaderboard", {
          p_world_id: worldId,
          p_level_id: levelId,
        })) || []
      );
    },
    async goatLeaderboard(worldId = null) {
      return (
        (await this.publicRpc("get_goat_leaderboard", {
          p_world_id: worldId,
        })) || []
      );
    },
    mergeResults(results) {
      if (
        !Array.isArray(results) ||
        results.some(
          (result) =>
            !this.isActiveWorld(result.world_id) ||
            !new RegExp("^" + result.world_id + "-0[1-5]$").test(
              result.level_id,
            ) ||
            !Number.isSafeInteger(result.score) ||
            result.score < 0 ||
            typeof result.star_earned !== "boolean" ||
            typeof result.completed_at !== "string" ||
            !Number.isFinite(Date.parse(result.completed_at)),
        )
      ) {
        throw errorWith(
          "Cloud progress has an invalid format.",
          "invalid_response",
        );
      }
      const save = PP.G ? PP.G.save : PP.save.load();
      for (const row of results) {
        const previous = save.levels[row.level_id] || {
          best: 0,
          star: false,
        };
        save.levels[row.level_id] = {
          cleared: true,
          best: Math.max(previous.best, row.score),
          star: previous.star || row.star_earned,
          clearedAt: row.completed_at,
        };
      }
      if (
        PP.WORLDS.filter((world) => !world.pending).every((world) =>
          world.levels.every(
            (level) => save.levels[level.id] && save.levels[level.id].cleared,
          ),
        )
      ) {
        save.goat = true;
      }
      if (!PP.save.store(save))
        throw errorWith(
          "Cloud progress loaded but could not be cached on this device.",
          "local_storage",
        );
      if (PP.G) PP.G.save = save;
      return save;
    },
  };
})();
