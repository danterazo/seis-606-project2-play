/* Pier Pressure — engine: game state, physics, flow. The v1 jump/speed envelope is shared across
   worlds, with responsive ground braking for tight obstacle placement. Direction (`level.dir`)
   changes the authored-side mapping, camera lead, entity travel, and directional artwork. */
(() => {
  const PP = window.PP,
    { TS, VW, VH, SOLID } = PP.C;
  const TRICK_FRAMES = 8,
    CHRIST_AIR_FRAMES = 18,
    CHRIST_AIR_POINTS = 500,
    TRICK_LANDING_GRACE = 2;
  const TIMER = PP.TIMER;
  const rows = () => G.level.rows; // per-level height (15 for platformer levels, taller for trails)
  const I = PP.input;
  const pageVersion = document.getElementById("page-version");
  if (pageVersion) pageVersion.textContent = "v" + PP.VERSION;
  const inputLabel = document.getElementById("input-device");
  if (inputLabel)
    inputLabel.textContent = I.gamepad
      ? "Gamepad connected"
      : "Keyboard controls";
  const G = (PP.G = {
    state: "title",
    paused: false,
    frame: 0,
    camX: 0,
    camY: 0,
    score: 0,
    coins: 0,
    lives: 3,
    time: TIMER.regular,
    timerFrames: 0,
    checkpoint: false,
    p: null,
    combo: null,
    clear: null,
    level: null,
    enemies: [],
    kickers: [],
    bumps: [],
    pops: [],
    parts: [],
    texts: [],
    menu: { wi: 0, li: 0, flash: 0, unlock: null, practice: false },
    story: null,
    ending: null,
    attempt: null,
    result: null,
    saveStatus: null,
    save: PP.save.load(),
    skin: "rook",
    tutorial: null,
    notice: null,
    epoch: 0,
    pauseHint: 0,
  });
  G.skin = G.save.skin || "rook";

  /* ---------- audio: v1 effects with a configurable local/default mute ---------- */
  let ac = null,
    muted = PP.AUDIO_DEFAULT === false;
  function initAudio() {
    if (!ac) {
      try {
        ac = new (window.AudioContext || window.webkitAudioContext)();
      } catch (_) {
        ac = null;
      }
    }
    if (ac && ac.state === "suspended")
      ac.resume().catch((error) =>
        console.error("[pier-pressure] sound could not resume", error),
      );
    return !!ac;
  }
  function tone(f1, f2, dur, type = "square", vol = 0.06, delay = 0) {
    if (!ac || muted) return;
    const play = () => {
      if (muted || ac.state !== "running") return;
      const t = ac.currentTime + delay,
        o = ac.createOscillator(),
        gn = ac.createGain();
      o.type = type;
      o.frequency.setValueAtTime(f1, t);
      o.frequency.exponentialRampToValueAtTime(Math.max(30, f2), t + dur);
      gn.gain.setValueAtTime(vol, t);
      gn.gain.exponentialRampToValueAtTime(0.0001, t + dur);
      o.connect(gn).connect(ac.destination);
      o.start(t);
      o.stop(t + dur + 0.03);
    };
    if (ac.state === "suspended") {
      ac.resume()
        .then(play)
        .catch((error) =>
          console.error("[pier-pressure] sound could not play", error),
        );
    } else play();
  }
  const sfx = {
    jump: () => {
      tone(220, 660, 0.12, "square", 0.075);
      tone(660, 880, 0.08, "triangle", 0.04, 0.045);
    },
    land: () => tone(180, 80, 0.05, "triangle", 0.03),
    christAir: () => {
      [
        [440, 0.35, 0],
        [370, 0.32, 0.37],
        [294, 0.45, 0.71],
        [262, 0.566, 1.18],
      ].forEach(([frequency, duration, delay]) =>
        tone(frequency, frequency, duration, "square", 0.08, delay),
      );
    },
    coin: () => {
      tone(988, 988, 0.06, "square", 0.04);
      tone(1319, 1319, 0.16, "square", 0.04, 0.06);
    },
    trick: () => tone(420, 980, 0.16, "triangle", 0.09),
    grind: () => tone(1900, 1300, 0.035, "sawtooth", 0.012),
    stomp: () => tone(240, 70, 0.12, "square", 0.07),
    bump: () => tone(150, 90, 0.08, "square", 0.06),
    bail: () => tone(320, 60, 0.35, "sawtooth", 0.05),
    launch: () => {
      tone(160, 960, 0.18, "sawtooth", 0.07);
      tone(760, 1240, 0.14, "square", 0.05, 0.08);
    },
    bank: () => tone(660, 1320, 0.12, "triangle", 0.06),
    die: () =>
      [523, 392, 330, 262].forEach((f, i) =>
        tone(f, f * 0.97, 0.16, "square", 0.05, i * 0.16),
      ),
    clear: () =>
      [523, 659, 784, 1047, 784, 1047].forEach((f, i) =>
        tone(f, f, 0.14, "square", 0.045, i * 0.12),
      ),
    up: () =>
      [660, 880, 1320].forEach((f, i) =>
        tone(f, f, 0.1, "square", 0.05, i * 0.08),
      ),
    tick: () => tone(1200, 1200, 0.03, "square", 0.02),
    menu: () => tone(880, 880, 0.04, "square", 0.03),
    goat: () =>
      [523, 659, 784, 1047, 1319, 1568, 2093].forEach((f, i) =>
        tone(f, f, 0.2, "triangle", 0.06, i * 0.14),
      ),
  };
  const muteBtn = document.getElementById("mute");
  function setMuted(value) {
    muted = !!value;
    if (muteBtn) {
      muteBtn.textContent = "Effects: " + (muted ? "off" : "on");
      muteBtn.setAttribute("aria-pressed", String(muted));
    }
  }
  function toggleMute() {
    setMuted(!muted);
  }
  PP.audio = { init: initAudio, setMuted, toggleMute, isMuted: () => muted };
  if (muteBtn) {
    setMuted(muted);
    muteBtn.addEventListener("click", () => {
      initAudio();
      toggleMute();
      muteBtn.blur();
    });
  }
  I.onFirst(initAudio);
  const musicBtn = document.getElementById("music");
  if (PP.music && PP.music.bindButton) PP.music.bindButton(musicBtn);

  /* ---------- level loading ---------- */
  const tile = (c, r) =>
    r < 0 || r >= rows() || c < 0 || c >= G.level.W ? "." : G.level.grid[r][c];
  function solid(c, r) {
    if (r < 0 || r >= rows()) return false;
    if (c < 0 || c >= G.level.W) return true;
    return SOLID.includes(G.level.grid[r][c]);
  }
  const overlap = (a, b) =>
    a.x < b.x + b.w && a.x + a.w > b.x && a.y < b.y + b.h && a.y + a.h > b.y;

  function loadLevel(world, level) {
    const L = PP.buildLevel(world, level);
    G.level = L;
    /* Height-map terrain (trail worlds): hAt(x) = ground surface in px at world x, Infinity = no ground. */
    if (L.terrain) {
      const hm = L.hm,
        PX = hm.length - 1;
      L.hAt = (x) => {
        const i = Math.round(x);
        return hm[i < 0 ? 0 : i > PX ? PX : i];
      };
      L.gradAt = (x) => {
        const a = L.hAt(x - 4),
          b = L.hAt(x + 4);
        return Number.isFinite(a) && Number.isFinite(b) ? (b - a) / 8 : 0;
      };
    }
    const surf = (c) => {
      if (c < 0 || c >= L.W) return L.rows;
      if (L.terrain) {
        const v = L.hAt(c * TS + 8);
        return Number.isFinite(v) ? v / TS : L.rows;
      }
      for (let r = 0; r < L.rows; r++)
        if (SOLID.includes(L.grid[r][c])) return r;
      return L.rows;
    };
    L.surf = surf;
    L.surfY = (c) => surf(c) * TS;
    PP.render.levelLoaded(L);
    /* nearest column with ground to `c` (checkpoints / spawns must not sit over a gap) */
    L.groundNear = (c) => {
      for (let d = 0; d < 24; d++) {
        if (surf(c + d) < L.rows) return c + d;
        if (surf(c - d) < L.rows) return c - d;
      }
      return c;
    };
    if (L.checkC >= 0) L.checkC = L.groundNear(L.checkC);
    L.startC = L.groundNear(L.startC);
    /* Sloped worlds (theme.slope > 0): gravity pulls the rider toward level.dir on the ground.
     Flat spots: authored L.flat(a,b) spans, plus the start shelf and the finish run-out. */
    const flat = new Uint8Array(L.W);
    for (const [a, b] of L.flats || [])
      for (let c = Math.max(0, a); c <= Math.min(L.W - 1, b); c++) flat[c] = 1;
    if (L.theme.slope) {
      const s0 = L.dir > 0 ? 0 : L.startC - 5,
        s1 = L.dir > 0 ? L.startC + 5 : L.W - 1;
      for (let c = Math.max(0, s0); c <= Math.min(L.W - 1, s1); c++)
        flat[c] = 1;
      const f0 = L.dir > 0 ? L.flagC - 8 : 0,
        f1 = L.dir > 0 ? L.W - 1 : L.flagC + 8;
      for (let c = Math.max(0, f0); c <= Math.min(L.W - 1, f1); c++)
        flat[c] = 1;
    }
    L.flatAt = (c) => c >= 0 && c < L.W && flat[c] === 1;
    for (const f of L.F) f.done = false;
    G.enemies = L.E.map((e) =>
      e[0] === "crab"
        ? {
            type: "crab",
            x: e[1] * TS + 1,
            y: Math.round(surf(e[1]) * TS) - 10,
            w: 14,
            h: 10,
            vx: -0.45 * L.dir,
            vy: 0,
            ground: false,
            active: false,
            dead: false,
            deadT: 0,
            gone: false,
            ...(level.practice
              ? {
                  tutorialRetry: true,
                  spawnX: e[1] * TS + 1,
                  spawnY: Math.round(surf(e[1]) * TS) - 10,
                  spawnVx: -0.45 * L.dir,
                }
              : {}),
          }
        : {
            type: "gull",
            x: e[1] * TS,
            by: e[2] * TS,
            y: e[2] * TS,
            w: 14,
            h: 9,
            vx: -0.75 * L.dir,
            vy: 0,
            t: 0,
            active: false,
            dead: false,
            gone: false,
          },
    );
    G.kickers = L.K.map((c) => ({
      x: c * TS,
      y: Math.round(surf(c) * TS) - 10,
      w: 16,
      h: 10,
    }));
    G.bumps = [];
    G.pops = [];
    G.parts = [];
    G.texts = [];
  }
  function newPlayer(x, y) {
    return {
      x,
      y: y - 22,
      w: 10,
      h: 22,
      vx: 0,
      vy: 0,
      onGround: true,
      onRail: false,
      railIgnore: 0,
      facing: G.level.dir,
      flip: 0,
      flipMax: TRICK_FRAMES,
      trick: "",
      bail: 0,
      coyote: 0,
      jumpBuf: 0,
      dying: 0,
      hidden: false,
      noCut: false,
      airFrom: x,
      started: false,
    };
  }
  function resetCombo() {
    G.combo = { count: 0, pts: 0, names: [] };
  }
  const TOP_SPEED = 3.1,
    SLOPE_BONUS = 0.5,
    KICKER_LIFT = 8; // 3.6 px/frame slope cap; kicker arc lines up with authored coins
  function camTarget() {
    const k = 0.1 * Math.min(1, Math.abs(G.p.vx) / (TOP_SPEED + SLOPE_BONUS));
    return G.p.x - VW * (G.level.dir > 0 ? 0.38 - k : 0.62 + k);
  }
  function camTargetY() {
    const minY = G.level.terrain ? -VH : 0;
    return Math.max(minY, Math.min(rows() * TS - VH, G.p.y + G.p.h - VH * 0.6));
  }
  function placePlayer(c, drop = 0) {
    G.p = newPlayer(c * TS + 3, G.level.surfY(c) - drop * TS);
    if (drop) {
      G.p.onGround = false;
      G.p.airFrom = G.p.x;
    }
    G.camX = Math.max(0, Math.min(G.level.W * TS - VW, camTarget()));
    G.camY = camTargetY();
  }
  function startLevel(world, level) {
    loadLevel(world, level);
    G.score = 0;
    G.coins = 0;
    G.lives = 3;
    G.checkpoint = false;
    G.time = level.boss ? TIMER.boss : TIMER.regular;
    G.timerFrames = 0;
    G.paused = false;
    G.tutorial = level.practice ? { step: 0, flash: 0, t: 0 } : null;
    G.pauseHint = 300;
    G.attempt = { collisions: 0, startedAt: Date.now() };
    G.result = null;
    G.saveStatus = null;
    resetCombo();
    placePlayer(G.level.startC, G.level.startDrop);
    G.state = "play";
  }
  function respawn() {
    const { world, meta } = G.level;
    loadLevel(world, meta);
    resetCombo();
    if (G.checkpoint) placePlayer(G.level.checkC);
    else placePlayer(G.level.startC, G.level.startDrop);
    G.time = meta.boss ? TIMER.boss : TIMER.regular;
    G.timerFrames = 0;
  }
  function say(s, x, y, c) {
    G.texts.push({ s, x, y, t: 50, c });
  }

  /* ---------- Practice Pier (tutorial) ----------
   One prompt at a time; each step passes when the player does the move. Events only count for the current step. */
  const AIR_TRICKS = ["Kickflip", "Heelflip", "Pop Shove-It"];
  const PRACTICE_STEPS = [
    {
      kb: "HOLD RIGHT ARROW TO ROLL",
      pad: "PUSH THE STICK RIGHT TO ROLL",
      done: () => G.p.x > (G.level.startC + 6) * TS,
    },
    {
      kb: "PRESS Z TO OLLIE OVER THE CRATE",
      pad: "PRESS A TO OLLIE OVER THE CRATE",
      done: () => G.p.x > (G.level.meta.marks.crate + 1) * TS,
    },
    {
      kb: "HOLD Z TO GO HIGHER - CLEAR THE STACK",
      pad: "HOLD A TO GO HIGHER - CLEAR THE STACK",
      done: () => G.p.x > (G.level.meta.marks.stack + 2) * TS,
    },
    {
      kb: "IN THE AIR PRESS X FOR A KICKFLIP, THEN LAND",
      pad: "IN THE AIR PRESS X FOR A KICKFLIP, THEN LAND",
      event: "bank",
      test: (c) => c.names.some((n) => AIR_TRICKS.includes(n)),
      until: "trick",
    },
    {
      kb: "JUMP ONTO THE RAIL AND LAND ON IT TO GRIND",
      pad: "JUMP ONTO THE RAIL AND LAND ON IT TO GRIND",
      event: "grind",
      until: "grind",
    },
    {
      kb: "TWO TRICKS IN ONE JUMP, THEN LAND: A COMBO",
      pad: "TWO TRICKS IN ONE JUMP, THEN LAND: A COMBO",
      event: "bank",
      test: (c) => c.count >= 2,
      until: "combo",
    },
    {
      kb: "LAND ON THE CRAB TO STOMP IT",
      pad: "LAND ON THE CRAB TO STOMP IT",
      event: "stomp",
      until: "stomp",
    },
    {
      kb: "RIDE TO THE FLAG. YOU ARE READY.",
      pad: "RIDE TO THE FLAG. YOU ARE READY.",
    },
  ];
  PP.PRACTICE_STEPS = PRACTICE_STEPS;
  function tutorialAdvance() {
    const T = G.tutorial;
    T.step = Math.min(T.step + 1, PRACTICE_STEPS.length - 1);
    T.flash = 50;
    sfx.bank();
    say("NICE!", G.p.x + G.p.w / 2, G.p.y - 22, PP.BRAND.teal);
  }
  function tutorialEvent(kind, combo) {
    const T = G.tutorial;
    if (!T) return;
    const st = PRACTICE_STEPS[T.step];
    if (st.event === kind && (!st.test || st.test(combo))) tutorialAdvance();
  }
  function tutorialTick() {
    const T = G.tutorial;
    T.t++;
    if (T.flash > 0) T.flash--;
    const st = PRACTICE_STEPS[T.step];
    if (st.done && st.done()) tutorialAdvance();
    T.missed = !!st.until && G.p.x > G.level.meta.marks[st.until] * TS; // rode past the station without the move
  }
  function startPractice() {
    const P = PP.PRACTICE;
    if (P) startLevel(P.world, P.level);
  }

  /* ---------- account switch (sign in / sign out) without a page refresh ----------
   api.js bumps PP.API.epoch when the GitHub session changes. The current run ends (nothing is sent for it),
   the new account's (or the guest's) save loads, and play returns to the title. Queued results stay keyed to
   the account that earned them. */
  function accountSwitched() {
    G.epoch = PP.API.epoch || 0;
    G.save = PP.save.load();
    G.skin = G.save.skin || "rook";
    G.paused = false;
    G.tutorial = null;
    G.attempt = null;
    G.result = null;
    G.saveStatus = null;
    G.pauseHint = 0;
    G.menu.unlock = null;
    G.notice = {
      text: PP.API.accountId
        ? "SIGNED IN - YOUR SAVE IS LOADED"
        : "SIGNED OUT - PLAYING AS GUEST",
      t: 300,
    };
    G.state = "title";
    backdrop(PP.WORLDS[0]);
  }

  /* ---------- scoring ---------- */
  function addTrick(name, pts) {
    G.combo.count++;
    G.combo.pts += pts;
    G.combo.names.push(name);
    if (G.combo.names.length > 3) G.combo.names.shift();
  }
  function bankCombo() {
    if (!G.combo.count) return;
    tutorialEvent("bank", G.combo);
    const total = G.combo.pts * G.combo.count;
    G.score += total;
    if (total >= 100) {
      say("+" + total, G.p.x + G.p.w / 2, G.p.y - 12, PP.BRAND.sun);
      sfx.bank();
    }
    resetCombo();
  }
  function doBail() {
    const p = G.p;
    say("BAIL!", p.x + p.w / 2, p.y - 10, PP.BRAND.pink);
    resetCombo();
    p.bail = 36;
    p.flip = 0;
    p.vx *= 0.25;
    sfx.bail();
  }
  function die() {
    const p = G.p;
    if (p.dying) return;
    if (G.tutorial) G.lives++;
    p.dying = 1;
    p.vy = -6;
    p.vx = 0;
    p.flip = 0;
    p.bail = 0;
    p.onRail = false;
    resetCombo();
    G.attempt.collisions++;
    sfx.die();
  }
  function getCoin(x, y) {
    G.coins++;
    G.score += 50;
    sfx.coin();
    burst(x, y, [PP.BRAND.goldHi, PP.BRAND.gold], 4);
    if (G.coins >= 100) {
      G.coins -= 100;
      G.lives++;
      sfx.up();
      say("1UP", x, y - 8, PP.BRAND.teal);
    }
  }
  function burst(x, y, colors, n = 8) {
    for (let i = 0; i < n; i++)
      G.parts.push({
        x,
        y,
        vx: (Math.random() - 0.5) * 3,
        vy: -Math.random() * 2.5,
        g: 0.15,
        t: 18 + Math.random() * 10,
        c: colors[i % colors.length],
      });
  }
  function killEnemy(e, flung) {
    e.dead = true;
    e.deadT = 30;
    if (flung) {
      e.flung = true;
      e.vy = -3;
    }
    burst(
      e.x + 7,
      e.y + 4,
      [PP.BRAND.ink, G.level.theme.crab.hi, PP.BRAND.sun],
      6,
    );
  }
  function bumpTile(c, r) {
    const g = G.level.grid;
    if (g[r][c] === "?") {
      g[r][c] = "U";
      G.pops.push({ x: c * TS + 8, y: r * TS, vy: -4.5, t: 26 });
      getCoin(c * TS + 8, r * TS);
      G.score += 150;
      say("+150", c * TS + 8, r * TS - 10, PP.BRAND.sun);
    } else sfx.bump();
    G.bumps.push({ c, r, t: 10 });
    for (const e of G.enemies)
      if (
        e.active &&
        !e.dead &&
        e.type === "crab" &&
        e.x < c * TS + 16 &&
        e.x + e.w > c * TS &&
        Math.abs(e.y + e.h - r * TS) < 3
      ) {
        killEnemy(e, true);
        G.score += 100;
        say("+100", e.x + e.w / 2, e.y - 6, PP.BRAND.sun);
        tutorialEvent("stomp");
      }
  }

  /* ---------- physics (verbatim v1) ---------- */
  /* terrain: highest ground under the feet span */
  function groundUnder(p) {
    const L = G.level;
    if (!L.terrain) return Infinity;
    return Math.min(L.hAt(p.x + 2), L.hAt(p.x + p.w / 2), L.hAt(p.x + p.w - 2));
  }
  function moveX() {
    const p = G.p,
      W = G.level.W,
      x0 = p.x;
    p.x += p.vx;
    if (p.x < 0) {
      p.x = 0;
      p.vx = 0;
    }
    if (p.x + p.w > W * TS) {
      p.x = W * TS - p.w;
      p.vx = 0;
    }
    const r0 = Math.floor(p.y / TS),
      r1 = Math.floor((p.y + p.h - 1) / TS);
    if (p.vx > 0) {
      const c = Math.floor((p.x + p.w - 1) / TS);
      for (let r = r0; r <= r1; r++)
        if (solid(c, r)) {
          p.x = c * TS - p.w;
          p.vx = 0;
          break;
        }
    } else if (p.vx < 0) {
      const c = Math.floor(p.x / TS);
      for (let r = r0; r <= r1; r++)
        if (solid(c, r)) {
          p.x = (c + 1) * TS;
          p.vx = 0;
          break;
        }
    }
    if (G.level.terrain) {
      // ground rising into the rider: climb a slope, or hit a cliff face
      const gy = groundUnder(p),
        rise = p.y + p.h - gy;
      if (rise > 0.01) {
        if (rise <= 12 && p.vy >= 0) {
          p.y = gy - p.h;
          p.onGround = true;
        } else {
          p.x = x0;
          p.vx = 0;
        }
      }
    }
  }
  function moveY() {
    const p = G.p,
      prevBottom = p.y + p.h,
      wasGround = p.onGround;
    p.y += p.vy;
    p.onGround = false;
    p.onRail = false;
    const c0 = Math.floor((p.x + 1) / TS),
      c1 = Math.floor((p.x + p.w - 2) / TS);
    if (p.vy >= 0) {
      const r = Math.floor((p.y + p.h) / TS);
      for (let c = c0; c <= c1; c++)
        if (solid(c, r)) {
          p.y = r * TS - p.h;
          p.vy = 0;
          p.onGround = true;
          break;
        }
      if (!p.onGround && G.level.terrain) {
        const gy = groundUnder(p);
        if (p.y + p.h >= gy || (wasGround && gy - (p.y + p.h) <= 6)) {
          p.y = gy - p.h;
          p.vy = 0;
          p.onGround = true;
        }
      } // land, or stick to a slope going down
      if (!p.onGround && (p.railIgnore || 0) === 0) {
        const rc0 = Math.floor((p.x + 2) / TS),
          rc1 = Math.floor((p.x + p.w - 3) / TS),
          rr = Math.floor((p.y + p.h - 5) / TS),
          rt = rr * TS + 5;
        for (let c = rc0; c <= rc1; c++)
          if (tile(c, rr) === "=" && prevBottom <= rt + 1 && p.y + p.h >= rt) {
            p.y = rt - p.h;
            p.vy = 0;
            p.onRail = true;
            break;
          }
      }
    } else {
      const r = Math.floor(p.y / TS),
        mid = p.x + p.w / 2;
      let hit = -1;
      for (let c = c0; c <= c1; c++)
        if (
          solid(c, r) &&
          (hit < 0 || Math.abs(c * TS + 8 - mid) < Math.abs(hit * TS + 8 - mid))
        )
          hit = c;
      if (hit >= 0) {
        p.y = (r + 1) * TS;
        p.vy = 0;
        bumpTile(hit, r);
      }
    }
  }
  function stepPlayer(inp) {
    const p = G.p,
      dirL = G.level.dir;
    let dir = inp.dir;
    if (p.bail > 0) {
      p.bail--;
      dir = 0;
    }
    if (p.railIgnore > 0) p.railIgnore--;
    if (inp.jumpP) p.jumpBuf = 7;
    else if (p.jumpBuf > 0) p.jumpBuf--;
    if (p.onGround || p.onRail) p.coyote = 6;
    else if (p.coyote > 0) p.coyote--;
    if (dir || inp.jumpP) p.started = true;
    // slope: downhill pull while on the ground, outside flat spots, once the rider has started
    // slope pull: proportional to the gradient under the rider (terrain levels), downhill = +grad direction
    const grad =
      G.level.terrain && p.started ? G.level.gradAt(p.x + p.w / 2) : 0;
    const onSlope = Math.abs(grad) > 0.04,
      slope = onSlope && p.onGround ? (G.level.theme.slope || 0) * grad : 0;
    const vmax =
        TOP_SPEED + (onSlope ? SLOPE_BONUS * Math.min(1, Math.abs(grad)) : 0),
      downDir = Math.sign(grad) || dirL;
    if (p.onRail) {
      p.vx = p.facing * Math.max(Math.abs(p.vx), 2.3);
    } else {
      const acc = p.onGround ? G.level.theme.traction || 0.13 : 0.09;
      if (dir) {
        p.vx += dir * acc;
        if (p.onGround && Math.sign(p.vx) !== dir) p.vx += dir * 0.15;
        p.facing = dir;
      } else if (p.onGround && !slope) {
        p.vx *= 0.86;
        if (Math.abs(p.vx) < 0.04) p.vx = 0;
      }
      if (slope) p.vx += slope;
      const climbCap =
        (G.level.theme.climb || 1.2) * Math.min(1, Math.abs(grad) * 2);
      if (onSlope && p.onGround && p.vx * downDir < -climbCap)
        p.vx += (-climbCap * downDir - p.vx) * 0.12; // momentum carries into a climb, then bleeds to crawl speed; never ride up a steep face
      p.vx = Math.max(-vmax, Math.min(vmax, p.vx));
    }
    if (p.jumpBuf > 0 && p.coyote > 0 && p.bail === 0) {
      const fromRail = p.onRail;
      p.vy = -6.5;
      p.jumpBuf = 0;
      p.coyote = 0;
      p.onGround = false;
      p.onRail = false;
      p.noCut = false;
      sfx.jump();
      tutorialEvent("jump");
      if (fromRail) addTrick("Rail Pop", 30);
    }
    if (p.vy >= 0) p.noCut = false;
    if (!inp.jumpH && p.vy < 0 && !p.noCut) p.vy += 0.38;
    p.vy = Math.min(p.vy + 0.32, 7);
    if (
      (inp.trickP || inp.christAirP) &&
      !p.onGround &&
      !p.onRail &&
      p.flip === 0 &&
      p.bail === 0
    ) {
      const christAir = !!inp.christAirP;
      // keep the harder hidden special out of documented controls, but reward its longer committed animation here.
      const t = christAir
        ? ["Christ Air", CHRIST_AIR_POINTS]
        : inp.vert < 0
          ? ["Heelflip", 150]
          : inp.vert > 0
            ? ["Pop Shove-It", 120]
            : ["Kickflip", 100];
      const tn = (G.level.theme.tricks || {})[t[0]] || t[0]; // bike worlds rename the three ordinary air tricks
      p.flip = p.flipMax = christAir ? CHRIST_AIR_FRAMES : TRICK_FRAMES;
      p.trick = tn;
      p.trickBase = t[0];
      addTrick(tn, t[1]);
      if (christAir) sfx.christAir();
      else sfx.trick();
      say(tn.toUpperCase(), p.x + p.w / 2, p.y - 8, PP.BRAND.teal);
    }
    if (p.flip > 0) p.flip--;
    const wasGround = p.onGround,
      wasRail = p.onRail;
    moveX();
    moveY();
    if (wasRail && p.onRail && p.vx === 0) {
      // a wall at a rail endpoint ends the grind instead of farming points at zero speed.
      p.onRail = false;
      p.railIgnore = 8;
      p.coyote = 0;
      p.vy = 0.5;
    }
    if (p.onGround && !wasGround) {
      if (p.flip > TRICK_LANDING_GRACE) doBail();
      else {
        p.flip = 0;
        bankCombo();
        sfx.land();
      }
    }
    if (p.onRail && !wasRail) {
      if (p.vx !== 0) p.facing = p.vx < 0 ? -1 : 1;
      if (p.flip > TRICK_LANDING_GRACE) {
        doBail();
        p.onRail = false;
        p.vy = -2;
      } else {
        p.flip = 0;
        addTrick("50-50 Grind", 50);
        tutorialEvent("grind");
      }
    }
    for (const k of G.kickers)
      if (p.vx * dirL > 0.8 && p.vy >= 0 && overlap(p, k)) {
        p.vy = -KICKER_LIFT;
        p.onGround = false;
        p.coyote = 0;
        p.noCut = true;
        addTrick("Launch", 25);
        sfx.launch();
        burst(k.x + (dirL > 0 ? 14 : 2), k.y, ["#ffd9a0", PP.BRAND.sun], 6);
      }
    if (p.onRail) {
      G.combo.pts += 2;
      if (G.frame % 2 === 0)
        G.parts.push({
          x: p.x + (p.facing > 0 ? 0 : p.w),
          y: p.y + p.h - 2,
          vx: -p.facing * Math.random() * 1.6,
          vy: -Math.random() * 1.4,
          g: 0.15,
          t: 14,
          c: ["#fff2a8", PP.BRAND.sun, "#ff7a2f"][G.frame % 3],
        });
      if (G.frame % 6 === 0) sfx.grind();
    }
    if (p.y > rows() * TS + 10) die();
    // named features: take-off point is remembered when leaving the ground; checked on landing
    const airNow = !p.onGround && !p.onRail;
    if ((wasGround || wasRail) && airNow) p.airFrom = p.x;
    if (p.onGround && !wasGround)
      for (const f of G.level.F) {
        if (f.kind !== "gap" || f.done) continue;
        const cleared =
          dirL > 0
            ? p.airFrom <= (f.fromC + 1) * TS && p.x >= f.toC * TS
            : p.airFrom + p.w >= f.fromC * TS && p.x + p.w <= (f.toC + 1) * TS;
        if (cleared) {
          f.done = true;
          addTrick(f.name, f.pts);
          say(f.name.toUpperCase(), p.x + p.w / 2, p.y - 14, PP.BRAND.sun);
          sfx.bank();
        }
      }
  }
  function updateFx() {
    for (const b of G.bumps) b.t--;
    G.bumps = G.bumps.filter((b) => b.t > 0);
    for (const o of G.pops) {
      o.y += o.vy;
      o.vy += 0.3;
      o.t--;
    }
    G.pops = G.pops.filter((o) => o.t > 0);
    for (const o of G.parts) {
      o.x += o.vx;
      o.y += o.vy;
      o.vy += o.g;
      o.t--;
    }
    G.parts = G.parts.filter((o) => o.t > 0);
    for (const o of G.texts) {
      o.y -= 0.4;
      o.t--;
    }
    G.texts = G.texts.filter((o) => o.t > 0);
  }
  function updateCam() {
    G.camX += (camTarget() - G.camX) * 0.2;
    G.camX = Math.max(0, Math.min(G.level.W * TS - VW, G.camX));
    G.camY += (camTargetY() - G.camY) * 0.12;
  }
  function updateCrab(e) {
    e.vy = Math.min(e.vy + 0.3, 6);
    e.x += e.vx;
    const fc = e.vx > 0 ? Math.floor((e.x + e.w) / TS) : Math.floor(e.x / TS);
    if (solid(fc, Math.floor((e.y + e.h - 1) / TS))) {
      e.x -= e.vx;
      e.vx *= -1;
    }
    e.y += e.vy;
    e.ground = false;
    const br = Math.floor((e.y + e.h) / TS);
    for (
      let c = Math.floor(e.x / TS);
      c <= Math.floor((e.x + e.w - 1) / TS);
      c++
    )
      if (solid(c, br)) {
        e.y = br * TS - e.h;
        e.vy = 0;
        e.ground = true;
        break;
      }
    if (G.level.terrain) {
      const gy = Math.min(G.level.hAt(e.x + 2), G.level.hAt(e.x + e.w - 2));
      if (!e.ground && e.y + e.h >= gy - 0.01) {
        e.y = gy - e.h;
        e.vy = 0;
        e.ground = true;
      }
      if (e.ground) {
        const ax = e.vx > 0 ? e.x + e.w + 2 : e.x - 2;
        const ga = G.level.hAt(ax);
        if (
          !Number.isFinite(ga) ||
          ga - (e.y + e.h) > 12 ||
          e.y + e.h - ga > 10
        )
          e.vx *= -1;
      }
    } else if (e.ground) {
      const ax = e.vx > 0 ? e.x + e.w + 1 : e.x - 1;
      if (!solid(Math.floor(ax / TS), br)) e.vx *= -1;
    }
    if (e.y > rows() * TS + 20) e.gone = true;
  }
  function updateEnemies() {
    for (const e of G.enemies) {
      if (e.gone) continue;
      if (!e.active) {
        if (e.x < G.camX + VW + 32 && e.x + e.w > G.camX - 32) e.active = true;
        else continue;
      }
      if (e.dead) {
        if (e.flung) {
          e.vy += 0.3;
          e.y += e.vy;
          if (e.y > VH + 40) e.gone = true;
        } else if (--e.deadT <= 0) e.gone = true;
        continue;
      }
      if (e.type === "crab") updateCrab(e);
      else {
        e.t++;
        e.x += e.vx;
        e.y = e.by + Math.sin(e.t * 0.07) * 10;
      }
      if (e.x < G.camX - 140 || e.x > G.camX + VW + 140) {
        if (e.tutorialRetry) {
          e.x = e.spawnX;
          e.y = e.spawnY;
          e.vx = e.spawnVx;
          e.vy = 0;
          e.ground = false;
          e.active = false;
          e.gone = false;
        } else e.gone = true;
      }
    }
  }

  /* ---------- play ---------- */
  function updatePlay() {
    const p = G.p,
      L = G.level,
      P = I.pressed;
    if (!G.paused) {
      if (P.pause || P.start) {
        G.paused = true;
        G.pauseHint = 0;
        sfx.menu();
        return;
      }
    } else {
      if (P.back) {
        G.paused = false;
        G.tutorial = null;
        toWorlds();
      } else if (P.pause || P.start || P.jump) G.paused = false;
      return;
    }
    if (p.dying) {
      p.dying++;
      p.vy = Math.min(p.vy + 0.3, 8);
      p.y += p.vy;
      updateFx();
      if (p.dying > 110) {
        G.lives--;
        if (G.lives <= 0) G.state = "over";
        else respawn();
      }
      return;
    }
    const grounded = p.coyote > 0 || p.onGround || p.onRail;
    stepPlayer({
      dir: (I.down("right") ? 1 : 0) - (I.down("left") ? 1 : 0),
      jumpP: P.jump || (P.up && grounded),
      jumpH: I.down("jump") || I.down("up"),
      trickP: P.trick,
      christAirP: P.christAir,
      vert: I.down("up") ? -1 : I.down("down") ? 1 : 0,
    });
    updateEnemies();
    if (!p.dying)
      for (const e of G.enemies) {
        if (!e.active || e.dead || e.gone) continue;
        if (overlap(p, { x: e.x + 2, y: e.y + 1, w: e.w - 4, h: e.h - 1 })) {
          if (p.vy > 0.4 && p.y + p.h - e.y < 9) {
            killEnemy(e, e.type === "gull");
            p.vy = I.down("jump") || I.down("up") ? -7.5 : -5;
            p.noCut = true;
            p.onGround = false;
            addTrick(
              e.type === "crab" ? L.theme.crab.verb : L.theme.gull.verb,
              100,
            );
            sfx.stomp();
            tutorialEvent("stomp");
          } else {
            die();
            break;
          }
        }
      }
    if (!p.dying) {
      const c0 = Math.floor(p.x / TS),
        c1 = Math.floor((p.x + p.w - 1) / TS),
        r0 = Math.floor(p.y / TS),
        r1 = Math.floor((p.y + p.h - 1) / TS);
      for (let r = r0; r <= r1; r++)
        for (let c = c0; c <= c1; c++)
          if (tile(c, r) === "o") {
            L.grid[r][c] = ".";
            getCoin(c * TS + 8, r * TS + 8);
          }
      const passedCheck =
        L.dir > 0 ? p.x > L.checkC * TS : p.x + p.w < L.checkC * TS + TS;
      if (L.checkC >= 0 && !G.checkpoint && passedCheck) {
        G.checkpoint = true;
        say(
          "CHECKPOINT",
          L.checkC * TS + 8,
          L.surfY(L.checkC) - 44,
          PP.BRAND.teal,
        );
        sfx.bank();
      }
      for (const f of L.F)
        if (
          f.kind === "zone" &&
          !f.done &&
          (L.dir > 0 ? p.x >= f.fromC * TS : p.x + p.w <= (f.fromC + 1) * TS)
        ) {
          f.done = true;
          say(f.name.toUpperCase(), p.x + p.w / 2, p.y - 16, PP.BRAND.dim);
          break;
        }
      const flagX = L.flagC * TS + (L.dir > 0 ? 7 : 9);
      const practiceOpen =
        G.tutorial && G.tutorial.step < PRACTICE_STEPS.length - 1; // practice: the flag waits for every station
      if (
        !practiceOpen &&
        (L.dir > 0 ? p.x + p.w >= flagX - 1 : p.x <= flagX + 3)
      ) {
        startClear();
        return;
      }
      if (G.tutorial) tutorialTick();
      else if (++G.timerFrames >= TIMER.fps) {
        G.timerFrames = 0;
        G.time--;
        if (G.time === TIMER.warning)
          say("HURRY UP!", p.x + p.w / 2, p.y - 20, PP.BRAND.pink);
        if (G.time <= 0) {
          G.time = 0;
          die();
        }
      }
    }
    if (G.pauseHint > 0) G.pauseHint--;
    updateFx();
    updateCam();
  }

  /* ---------- clear + persistence ---------- */
  function startClear() {
    const p = G.p,
      L = G.level;
    G.state = "clear";
    bankCombo();
    const gy = L.surfY(L.flagC),
      h = Math.max(0, gy - (p.y + p.h)),
      bonus =
        h > 110 ? 5000 : h > 70 ? 2000 : h > 36 ? 800 : h > 10 ? 400 : 100;
    G.score += bonus;
    say("+" + bonus, L.flagC * TS, p.y - 10, PP.BRAND.sun);
    const flagX = L.flagC * TS + (L.dir > 0 ? 7 : 9);
    p.flip = 0;
    p.bail = 0;
    p.vx = 0;
    p.vy = 0;
    p.facing = L.dir;
    p.x = L.dir > 0 ? flagX - p.w : flagX + 2;
    G.clear = { t: 0, phase: 0, gy, flagY: Math.max(gy - 9 * TS + 4, p.y) };
    sfx.clear();
  }
  function finishResult() {
    const L = G.level,
      S = G.save,
      id = L.meta.id;
    if (L.meta.practice) {
      S.tutorialDone = true;
      PP.save.store(S);
      G.result = null;
      G.saveStatus = "practice";
      return;
    } // practice is never scored or sent
    G.result = PP.API.makeResult(L.world.id, id, G.score, G.attempt.collisions);
    const prev = S.levels[id] || { cleared: false, best: 0, star: false };
    S.levels[id] = {
      cleared: true,
      best: Math.max(prev.best, G.score),
      star: prev.star || G.result.starEarned,
      clearedAt: G.result.completedAt,
    };
    PP.save.store(S);
    G.saveStatus = "saving";
    PP.API.submitResult(G.result)
      .then((r) => {
        G.saveStatus = r.saved
          ? "saved"
          : r.local
            ? "local"
            : r.rejected
              ? "rejected"
              : "error";
      })
      .catch(() => {
        G.saveStatus = "error";
      });
  }
  function allCleared() {
    return PP.WORLDS.filter((w) => !w.pending).every((w) =>
      w.levels.every((l) => G.save.levels[l.id] && G.save.levels[l.id].cleared),
    );
  }
  function updateClear() {
    const p = G.p,
      L = G.level,
      C = G.clear;
    C.t++;
    updateEnemies();
    updateFx();
    if (C.phase === 0) {
      p.y += 2;
      C.flagY = Math.min(C.flagY + 2, C.gy - 14);
      if (p.y + p.h >= C.gy) {
        p.y = C.gy - p.h;
        p.onGround = true;
        C.phase = 1;
      }
    } else if (C.phase === 1) {
      if (C.t > 50)
        stepPlayer({
          dir: L.dir,
          jumpP: false,
          jumpH: false,
          trickP: false,
          vert: 0,
        });
      const shopX = L.shopC * TS,
        w = 7 * TS;
      if (L.dir > 0 ? p.x > shopX + 50 : p.x + p.w < shopX + w - 50) {
        p.hidden = true;
        C.phase = 2;
      }
    } else if (C.phase === 2) {
      if (G.time > 0) {
        const n = Math.min(G.time, 3);
        G.time -= n;
        G.score += n * 10;
        if (G.frame % 4 === 0) sfx.tick();
      } else {
        C.phase = 3;
        C.t = 0;
        finishResult();
      }
    } else if (C.t > 30) {
      if (I.pressed.back) {
        if (L.meta.practice) {
          G.tutorial = null;
          toWorlds();
        } else toLevels();
      } else if (I.pressed.start || I.pressed.jump) {
        const w = L.world,
          i = w.levels.indexOf(L.meta);
        if (L.meta.practice) {
          G.tutorial = null;
          toWorlds();
        } else if (L.meta.final && allCleared() && !G.save.goat) {
          G.state = "ending";
          G.ending = { t: 0 };
          sfx.goat();
        } else if (i + 1 < w.levels.length) startLevel(w, w.levels[i + 1]);
        else {
          const worlds = PP.visibleWorlds(),
            wi = worlds.indexOf(w),
            next = worlds[wi + 1],
            completed = PP.worldComplete(w, G.save);
          const extra =
            completed && next
              ? ["", next.name.toUpperCase() + " UNLOCKED!"]
              : L.meta.final && !G.save.goat
                ? ["", "Clear every world to become the GOAT."]
                : [];
          showStory(PP.STORY.worldClear[w.id].concat(extra), () => {
            if (next && completed) G.menu.unlock = next.id;
            toWorlds(next && completed ? next.id : w.id);
          });
        }
      }
    }
    if (G.p && G.state === "clear") updateCam();
  }
  function updateEnding() {
    G.ending.t++;
    updateFx();
    if (G.ending.t === 60) {
      G.skin = "goat";
      burst(
        G.p.x + 5,
        G.p.y + 10,
        [PP.BRAND.gold, PP.BRAND.goldHi, PP.BRAND.ink],
        24,
      );
    }
    if (G.ending.t > 320 && (I.pressed.start || I.pressed.jump)) {
      G.save.goat = true;
      G.save.skin = "goat";
      PP.save.store(G.save);
      toWorlds();
    }
  }

  /* ---------- menus & story ---------- */
  function backdrop(world) {
    const lvl = world.levels[0];
    loadLevel(world, lvl);
    G.p = null;
    G.camX = 0;
    G.camY = Math.max(
      0,
      Math.min(
        G.level.rows * TS - VH,
        G.level.surfY(G.level.startC) - VH * 0.65,
      ),
    );
  }
  function showStory(linesArr, next, col) {
    G.story = { lines: linesArr, t: 0, next, col };
    G.state = "story";
  }
  function toWorlds(preferredId) {
    G.state = "worlds";
    G.menu.practice = false;
    const ws = PP.visibleWorlds();
    if (preferredId) {
      const index = ws.findIndex((w) => w.id === preferredId);
      if (index >= 0) G.menu.wi = index;
    }
    G.menu.wi = Math.min(G.menu.wi, ws.length - 1);
    if (PP.worldLocked(ws[G.menu.wi], G.save))
      G.menu.wi = Math.max(
        0,
        ws.findIndex((w) => !PP.worldLocked(w, G.save)),
      );
    backdrop(ws[G.menu.wi]);
  }
  function toLevels() {
    const w = PP.visibleWorlds()[G.menu.wi];
    G.state = "levels";
    G.paused = false;
    let li = 0;
    for (let i = 0; i < w.levels.length; i++) {
      const r = G.save.levels[w.levels[i].id];
      if (r && r.cleared) li = Math.min(i + 1, w.levels.length - 1);
      else break;
    }
    G.menu.li =
      G.level && G.level.world === w ? w.levels.indexOf(G.level.meta) : li;
    if (G.menu.li < 0) G.menu.li = li;
    backdrop(w);
  }
  /* First launch: after the intro, offer Practice Pier once (it stays selectable on the world map). */
  function afterIntro() {
    if (
      PP.PRACTICE &&
      !PP.FLAGS.skipStory &&
      !G.save.tutorialDone &&
      !G.save.tutorialOffered
    ) {
      G.save.tutorialOffered = true;
      PP.save.store(G.save);
      G.state = "offer";
    } else toWorlds();
  }
  function levelLocked(w, i) {
    return (
      !PP.FLAGS.unlockAll &&
      i > 0 &&
      !(
        G.save.levels[w.levels[i - 1].id] &&
        G.save.levels[w.levels[i - 1].id].cleared
      )
    );
  }
  function updateMenus() {
    const P = I.pressed;
    G.camX += 0.6;
    if (G.camX > G.level.W * TS - VW) G.camX = 0;
    updateFx();
    updateEnemies();
    if (G.state === "title") {
      if (P.start || P.jump) {
        if (!G.save.seenIntro) {
          G.save.seenIntro = true;
          PP.save.store(G.save);
        }
        afterIntro();
      }
      return;
    }
    if (G.state === "offer") {
      if (P.start || P.jump) startPractice();
      else if (P.back) toWorlds();
      return;
    }
    if (G.state === "story") {
      G.story.t++;
      if (G.story.t > 20 && (P.start || P.jump || P.back)) {
        const n = G.story.next;
        G.story = null;
        n();
      }
      return;
    }
    const ws = PP.visibleWorlds();
    if (G.state === "worlds") {
      if (P.up || P.down) {
        let position = G.menu.practice ? 0 : G.menu.wi + 1;
        position =
          (position + (P.down ? 1 : -1) + ws.length + 1) % (ws.length + 1);
        if (position === 0) {
          G.menu.practice = true;
          G.menu.wi = 0;
          backdrop(ws[0]);
        } else {
          G.menu.practice = false;
          G.menu.wi = position - 1;
          backdrop(ws[G.menu.wi]);
        }
        G.menu.flash = 0;
        sfx.menu();
      }
      if (P.skin && G.save.goat) {
        G.skin = G.skin === "goat" ? "rook" : "goat";
        G.save.skin = G.skin;
        PP.save.store(G.save);
        sfx.menu();
      }
      if (P.start || P.jump) {
        if (G.menu.practice) startPractice();
        else {
          const selected = ws[G.menu.wi];
          if (PP.worldLocked(selected, G.save)) {
            sfx.bump();
            G.menu.flash = 90;
            return;
          }
          G.menu.unlock = null;
          toLevels();
        }
      }
      if (P.back) G.state = "title";
      if (G.menu.flash > 0) G.menu.flash--;
      return;
    }
    if (G.state === "levels") {
      const w = ws[G.menu.wi];
      if (PP.worldLocked(w, G.save)) {
        toWorlds();
        return;
      }
      if (P.up || P.down) {
        G.menu.li =
          (G.menu.li + (P.down ? 1 : -1) + w.levels.length) % w.levels.length;
        sfx.menu();
      }
      if (P.back) toWorlds();
      if (G.menu.flash > 0) G.menu.flash--;
      if (P.up || P.down) G.menu.flash = 0;
      if (P.start || P.jump) {
        const i = G.menu.li;
        if (levelLocked(w, i)) {
          sfx.bump();
          G.menu.flash = 90;
          return;
        }
        const go = () => startLevel(w, w.levels[i]);
        if (i === 0 && !PP.FLAGS.skipStory && !(G.save.seenWorld || {})[w.id]) {
          G.save.seenWorld = Object.assign({}, G.save.seenWorld, {
            [w.id]: true,
          });
          PP.save.store(G.save);
          showStory(PP.STORY.worldIntro[w.id], go, PP.BRAND.sun);
        } else go();
      }
    }
  }

  /* ---------- main loop ---------- */
  function update() {
    I.tick();
    if (!PP.API.ready) return; // keep the first click/key queued while account state initializes
    if ((PP.API.epoch || 0) !== G.epoch) accountSwitched();
    G.frame++;
    if (inputLabel)
      inputLabel.textContent = I.gamepad
        ? "Gamepad connected"
        : "Keyboard controls";
    if (G.notice && --G.notice.t <= 0) G.notice = null;
    if (I.pressed.mute) toggleMute();
    if (I.pressed.music && PP.music && PP.music.toggle) PP.music.toggle();
    if (G.state === "play") updatePlay();
    else if (G.state === "clear") updateClear();
    else if (G.state === "ending") updateEnding();
    else if (G.state === "over") {
      updateFx();
      if (I.pressed.start || I.pressed.jump)
        startLevel(G.level.world, G.level.meta);
      else if (I.pressed.back) toLevels();
    } else updateMenus();
    I.endTick();
  }
  const cv = document.getElementById("game");
  I.bindCanvas(cv);
  I.bindPad(document);
  cv.addEventListener("pointerdown", () => {
    try {
      cv.focus({ preventScroll: true });
    } catch (_) {}
  }); // keys reach the game inside an iframe
  /* Embed + partner wiring (config.js may set PP.PARTNER / PP.EMBED), plus test switches:
     ?unlock=1            every level selectable          ?skipstory=1   no story cards
     ?level=<levelId>     jump straight into a level      ?goat=1        play as the Golden Goat
   e.g.  index.html?level=snowboarding-02&unlock=1 */
  {
    const q = new URLSearchParams(location.search);
    if (PP.DEV_CONTROLS === true) {
      if (q.get("unlock") === "1") PP.FLAGS.unlockAll = true;
      if (q.get("skipstory") === "1") PP.FLAGS.skipStory = true;
      if (q.get("pending") === "1") PP.FLAGS.showPendingWorlds = true;
      if (q.get("goat") === "1") G.skin = "goat";
      const jump = q.get("level") && PP.levelById(q.get("level"));
      if (jump) {
        PP.FLAGS.unlockAll = true;
        G.menu.wi = Math.max(0, PP.visibleWorlds().indexOf(jump.world));
        setTimeout(() => startLevel(jump.world, jump.level), 0);
      }
    }
    const framed = (() => {
      try {
        return window.self !== window.top;
      } catch (_) {
        return true;
      }
    })();
    if (
      q.get("embed") === "1" ||
      PP.EMBED === true ||
      (framed && PP.EMBED !== false)
    )
      document.body.classList.add("embed");
    const P = PP.PARTNER,
      el = document.getElementById("partner");
    if (P && P.name && el) {
      el.hidden = false;
      el.textContent = (P.label || "Presented by") + " " + P.name;
      if (P.url) el.href = P.url;
    }
  }
  PP.render.init(cv);
  backdrop(PP.WORLDS[0]);
  let last = performance.now(),
    acc = 0;
  function loop(now) {
    acc += Math.min(100, now - last);
    last = now;
    try {
      while (acc >= 1000 / 60) {
        update();
        acc -= 1000 / 60;
      }
      PP.render.draw();
    } catch (e) {
      console.error("[pier-pressure] frame error", e);
      PP.lastError = e;
    }
    requestAnimationFrame(loop);
  }
  requestAnimationFrame(loop);
  if (document.fonts && document.fonts.load)
    document.fonts.load("8px Silkscreen").catch(() => {});

  /* Debug helpers for the console. */
  delete PP.debug;
  if (PP.DEV_CONTROLS === true) {
    PP.debug = {
      G,
      startLevel,
      toWorlds,
      unlockAll() {
        PP.FLAGS.unlockAll = true;
      },
      clearSave() {
        localStorage.removeItem(PP.save.KEY);
        location.reload();
      },
      winLevel() {
        if (G.state === "play") {
          const L = G.level,
            p = G.p;
          p.dying = 0;
          p.bail = 0;
          p.flip = 0;
          p.vx = 0;
          p.vy = 0;
          p.y = L.surfY(L.flagC) - p.h;
          p.x = L.dir > 0 ? L.flagC * TS : L.flagC * TS + 12;
          G.camY = camTargetY();
        }
      },
    };
  }
})();
