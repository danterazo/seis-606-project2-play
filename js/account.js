/* pier pressure: account chrome, separate from gameplay. */
(() => {
  const PP = window.PP,
    api = PP.API;
  const byId = (id) => document.getElementById(id);
  const status = byId("account-status");
  let busy = false;

  function message(text) {
    status.textContent = text;
  }
  function queueStatus() {
    try {
      const queue = api.readQueue(),
        rejected = queue.filter((item) => item.rejected).length;
      message(
        (api.accountId
          ? "GitHub account connected. "
          : "Guest: progress stays on this device. ") +
          (queue.length
            ? `${queue.length - rejected} result(s) not sent. ${rejected} rejected result(s). `
            : "") +
          (rejected
            ? "Rejected: " + queue.find((item) => item.rejected).error + " "
            : "") +
          (api.status === "error"
            ? "Cloud save is not confirmed; it will retry automatically when connected, or use Refresh account."
            : "") +
          (!api.authAvailable
            ? " GitHub sign-in is unavailable in this preview."
            : ""),
      );
    } catch (error) {
      message("Local result queue could not be read: " + error.message);
    }
  }
  function applyAccountUi() {
    const signedIn = !!api.accountId;
    byId("account-login").hidden = signedIn || !api.authAvailable;
    byId("account-logout").hidden = !signedIn;
    byId("cloud-details").hidden = !signedIn;
    byId("account-sync").hidden = !signedIn;
    byId("leaderboard-panel").hidden = !signedIn;
    byId("leaderboard-guest-note").hidden = signedIn;
  }
  api.onChange = () => {
    PP.playerName = "";
    applyAccountUi();
    queueStatus();
    if (api.accountId) setTimeout(sync, 50); // after engine.js loads the new account's save
  };

  function showProgress() {
    const list = byId("personal-results");
    list.replaceChildren();
    for (const world of PP.WORLDS.filter((world) => !world.pending)) {
      for (const level of world.levels) {
        const progress = PP.G.save.levels[level.id];
        if (!progress || !progress.cleared) continue;
        const item = document.createElement("li");
        item.textContent = `${world.name} / ${level.name}: ${progress.best} points${progress.star ? " - clean-clear star earned" : ""}`;
        list.append(item);
      }
    }
    if (!list.children.length) {
      const item = document.createElement("li");
      item.textContent = "No completed levels yet.";
      list.append(item);
    }
  }

  function setLeaderboardColumns(labels) {
    const columns = byId("leaderboard-columns");
    columns.replaceChildren();
    for (const label of labels) {
      const heading = document.createElement("th");
      heading.scope = "col";
      heading.textContent = label;
      columns.append(heading);
    }
  }

  function appendLeaderboardRow(values) {
    const row = document.createElement("tr");
    for (const value of values) {
      const cell = document.createElement("td");
      cell.textContent = String(value);
      row.append(cell);
    }
    byId("leaderboard-results").append(row);
  }

  const scoreText = (score) => {
    const value = String(score);
    return /^\d+$/.test(value)
      ? BigInt(value).toLocaleString("en-US")
      : Number(value).toLocaleString("en-US");
  };
  const safeInteger = (value) =>
    Number.isSafeInteger(Number(value)) && Number(value) >= 0;
  const decimalInteger = (value) =>
    typeof value === "string" && /^\d+$/.test(value);

  async function loadLeaderboard() {
    const button = byId("leaderboard-load"),
      scope = byId("leaderboard-scope"),
      worldSelect = byId("leaderboard-world"),
      levelSelect = byId("leaderboard-level"),
      kind = scope.value,
      rows = byId("leaderboard-results");
    button.disabled = true;
    scope.disabled = true;
    worldSelect.disabled = true;
    levelSelect.disabled = true;
    rows.replaceChildren();
    message("Loading leaderboard...");
    try {
      let entries, worldId;
      if (kind === "level") {
        worldId = worldSelect.value;
        entries = await api.leaderboard(worldId, levelSelect.value);
      } else {
        worldId = kind === "world" ? worldSelect.value : null;
        entries = await api.goatLeaderboard(worldId);
      }
      if (!Array.isArray(entries))
        throw new Error("Invalid leaderboard response.");

      if (kind === "level") {
        if (
          entries.some(
            (entry) =>
              !Number.isSafeInteger(entry.rank) ||
              typeof entry.display_name !== "string" ||
              !safeInteger(entry.score) ||
              typeof entry.star_earned !== "boolean",
          )
        )
          throw new Error("Invalid per-level leaderboard response.");
        setLeaderboardColumns([
          "Rank",
          "Nickname",
          "Best points",
          "Star status",
        ]);
        const level = PP.worldById(worldId).levels.find(
          (item) => item.id === levelSelect.value,
        );
        byId("leaderboard-caption").textContent =
          `All-time personal bests for ${PP.worldById(worldId).name} / ${level.name} (top 100)`;
        for (const entry of entries) {
          appendLeaderboardRow([
            entry.rank,
            entry.display_name,
            scoreText(entry.score),
            entry.star_earned ? "Earned" : "-",
          ]);
        }
      } else {
        if (
          entries.some(
            (entry) =>
              !Number.isSafeInteger(entry.rank) ||
              typeof entry.display_name !== "string" ||
              !decimalInteger(entry.goat_score) ||
              !safeInteger(entry.levels_cleared) ||
              !safeInteger(entry.stars_earned),
          )
        )
          throw new Error("Invalid aggregate leaderboard response.");
        const isGlobal = kind === "global",
          maxLevels = isGlobal
            ? PP.WORLDS.filter((world) => !world.pending).reduce(
                (total, world) => total + world.levels.length,
                0,
              )
            : PP.worldById(worldId).levels.length;
        setLeaderboardColumns([
          "Rank",
          "Nickname",
          "GOAT Score",
          "Levels",
          "Clean stars",
        ]);
        byId("leaderboard-caption").textContent = isGlobal
          ? "Global GOAT — personal bests across every active level (top 100)"
          : `${PP.worldById(worldId).name} GOAT — personal bests across this world's five levels (top 100)`;
        for (const entry of entries) {
          appendLeaderboardRow([
            entry.rank,
            entry.display_name,
            scoreText(entry.goat_score),
            `${entry.levels_cleared} / ${maxLevels}`,
            `${entry.stars_earned} / ${maxLevels}`,
          ]);
        }
      }
      message(
        entries.length
          ? kind === "global"
            ? "Global GOAT loaded. Each active level contributes its personal best once."
            : kind === "world"
              ? "World GOAT loaded from personal bests in this world."
              : "Per-level standings loaded from all-time personal bests."
          : "No scores yet for this board.",
      );
      return true;
    } catch (error) {
      message("Leaderboard could not be loaded: " + error.message);
      return false;
    } finally {
      button.disabled = false;
      scope.disabled = false;
      worldSelect.disabled = false;
      levelSelect.disabled = false;
    }
  }

  async function sync() {
    if (busy || !api.accountId || !api.ready) return;
    busy = true;
    byId("account-sync").disabled = true;
    message("Refreshing your account...");
    try {
      await api.flushPending();
      api.mergeResults(await api.myResults());
      const displayName = (await api.profile()).displayName;
      byId("nickname").value = displayName;
      PP.playerName = typeof displayName === "string" ? displayName.trim() : "";
      showProgress();
      const leaderboardLoaded = await loadLeaderboard();
      if (leaderboardLoaded) queueStatus();
    } catch (error) {
      message("Account refresh did not finish: " + error.message);
    } finally {
      busy = false;
      byId("account-sync").disabled = false;
    }
  }

  byId("profile-form").addEventListener("submit", async (event) => {
    event.preventDefault();
    const button = byId("profile-save");
    button.disabled = true;
    try {
      const profile = await api.setProfile(byId("nickname").value);
      byId("nickname").value = profile.displayName;
      PP.playerName =
        typeof profile.displayName === "string"
          ? profile.displayName.trim()
          : "";
      message("Public nickname saved. It will appear on the leaderboard.");
    } catch (error) {
      message("Nickname was not saved: " + error.message);
    } finally {
      button.disabled = false;
    }
  });

  const scope = byId("leaderboard-scope"),
    worldSelect = byId("leaderboard-world"),
    levelSelect = byId("leaderboard-level");
  for (const world of PP.WORLDS.filter((world) => !world.pending)) {
    const worldOption = document.createElement("option");
    worldOption.value = world.id;
    worldOption.textContent = world.name;
    worldSelect.append(worldOption);
  }

  function populateLevels() {
    const world = PP.worldById(worldSelect.value);
    levelSelect.replaceChildren();
    for (const level of world.levels) {
      const option = document.createElement("option");
      option.value = level.id;
      option.textContent = level.name;
      levelSelect.append(option);
    }
  }

  function applyLeaderboardFilters() {
    const needsWorld = scope.value !== "global";
    byId("leaderboard-world-filter").hidden = !needsWorld;
    byId("leaderboard-level-filter").hidden = scope.value !== "level";
    populateLevels();
  }

  applyLeaderboardFilters();
  byId("leaderboard-form").addEventListener("submit", async (event) => {
    event.preventDefault();
    await loadLeaderboard();
  });
  scope.addEventListener("change", async () => {
    applyLeaderboardFilters();
    await loadLeaderboard();
  });
  worldSelect.addEventListener("change", async () => {
    populateLevels();
    await loadLeaderboard();
  });
  levelSelect.addEventListener("change", loadLeaderboard);
  byId("account-sync").addEventListener("click", sync);
  byId("account-login").addEventListener("click", async () => {
    const button = byId("account-login");
    button.disabled = true;
    message("Opening GitHub sign-in...");
    try {
      await api.signIn();
    } catch (error) {
      message("GitHub sign-in could not start: " + error.message);
      button.disabled = false;
    }
  });
  byId("account-logout").addEventListener("click", async () => {
    const button = byId("account-logout");
    button.disabled = true;
    try {
      message("Sending any queued scores, then signing out...");
      await api.signOut();
      message(
        "Signed out. Playing as a guest; your account progress is kept for next time you sign in.",
      );
    } catch (error) {
      message("GitHub sign-out did not finish: " + error.message);
    } finally {
      button.disabled = false;
    }
  });
  addEventListener("online", sync);

  async function start() {
    try {
      await api.initialize();
      PP.G.save = PP.save.load();
      PP.G.skin = PP.G.save.skin || "rook";
      const signedIn = !!api.accountId;
      applyAccountUi();
      queueStatus();
      if (signedIn) await sync();
    } catch (error) {
      api.accountId = null;
      api.authAvailable = false;
      PP.save.useAccount(null);
      api.ready = true;
      message(
        "Online services could not be initialized. Playing locally only: " +
          error.message,
      );
    }
  }
  start();
})();
