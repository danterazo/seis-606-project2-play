/* Pier Pressure — core: constants, save data, and level DSL.
   Load order: core → themes → levels/* → worlds → story → api → input → render → engine.
   Everything hangs off window.PP so the game runs from file:// with no bundler. */
window.PP = {};
(() => {
  const PP = window.PP;

  PP.VERSION = "1.0.9";
  PP.playerName = "";
  PP.C = {
    SCALE: 2,
    TS: 16,
    ROWS: 15,
    VW: 400,
    VH: 240,
    GY: 12,
    SOLID: "#B?UTS",
  }; // S = sandbag stack (solid, cosmetic variant of B)
  PP.TIMER = { regular: 120, boss: 160, warning: 40, fps: 60 };
  PP.DEV_CONTROLS = false;

  /* Dev flags — flip in the console: PP.FLAGS.unlockAll = true */
  PP.FLAGS = {
    unlockAll: false, // every level selectable
    showPendingWorlds: false, // show worlds the team has not agreed on yet (wakeboarding)
    skipStory: false,
  };

  /* Save data — localStorage only. The backend (contract.md) is the system of record once it exists;
   this is the per-browser convenience copy and the offline fallback. */
  PP.save = {
    KEY: "pier-pressure.save.v1",
    useAccount(accountId) {
      this.KEY = accountId
        ? "pier-pressure.account." + encodeURIComponent(accountId)
        : "pier-pressure.save.v1";
    },
    load() {
      try {
        return Object.assign(
          { levels: {}, skin: "rook", goat: false, pendingResults: [] },
          JSON.parse(localStorage.getItem(this.KEY) || "{}"),
        );
      } catch (_) {
        return { levels: {}, skin: "rook", goat: false, pendingResults: [] };
      }
    },
    store(o) {
      try {
        localStorage.setItem(this.KEY, JSON.stringify(o));
        return true;
      } catch (error) {
        console.error(
          "[pier-pressure] local progress could not be stored",
          error,
        );
        return false;
      }
    },
  };

  /* ---------- Level DSL ----------
   Levels are authored left-to-right in tile columns, then mirrored at build time when the
   level's `dir` is -1 (a left-breaking wave, for example). Grid characters:
     .  air        #  ground        B  crate/block     ?  prize block   U  used prize block
     T  hazard     =  rail          o  coin/token      S  sandbag stack
   Entities: enemy('crab'|'gull', col[, row]) and kicker(col).
   Features: feature(name, fromC, toC, pts) = a gap the player must clear airborne (take off at or
   before fromC, land at or after toC) for a combo callout; zone(name, atC) = callout only.
   rows > 15 makes a tall level: the camera scrolls vertically and terrain can descend. */
  PP.Level = function Level(W, rows) {
    const { GY } = PP.C;
    const ROWS = rows || PP.C.ROWS;
    const g = [];
    for (let r = 0; r < ROWS; r++) g.push(Array(W).fill("."));
    const E = [],
      K = [],
      F = [];
    const api = {
      W,
      rows: ROWS,
      grid: g,
      E,
      K,
      F,
      flats: [],
      startC: 3,
      flagC: W - 16,
      checkC: Math.floor(W / 2),
      shopC: W - 11,
      set(c, r, ch) {
        if (c >= 0 && c < W && r >= 0 && r < ROWS) g[r][c] = ch;
        return api;
      },
      ground(a, b, top = GY) {
        for (let c = a; c <= b; c++)
          if (c >= 0 && c < W)
            for (let r = 0; r < ROWS; r++) g[r][c] = r >= top ? "#" : ".";
        return api;
      },
      slab(a, b, top, thick = 2) {
        for (let c = a; c <= b; c++)
          if (c >= 0 && c < W)
            for (let r = 0; r < ROWS; r++)
              g[r][c] = r >= top && r < top + thick ? "#" : ".";
        return api;
      }, // knife ridge: ground with air beneath
      hole(a, b) {
        for (let c = a; c <= b; c++)
          if (c >= 0 && c < W) for (let r = 0; r < ROWS; r++) g[r][c] = ".";
        return api;
      },
      feature(name, fromC, toC, pts) {
        F.push({ kind: "gap", name, fromC, toC, pts: pts || 0 });
        return api;
      },
      flat(a, b) {
        api.flats.push([a, b]);
        return api;
      }, // no downhill pull here (sloped worlds only)
      zone(name, atC) {
        F.push({ kind: "zone", name, fromC: atC, toC: atC, pts: 0 });
        return api;
      },
      row(a, b, r, ch, step = 1) {
        for (let c = a; c <= b; c += step) api.set(c, r, ch);
        return api;
      },
      col(c, a, b, ch) {
        for (let r = a; r <= b; r++) api.set(c, r, ch);
        return api;
      },
      stairs(c, n, up = true, base = GY) {
        for (let i = 0; i < n; i++)
          api.col(c + i, base - 1 - (up ? i : n - 1 - i), base - 1, "B");
        return api;
      },
      sandbags(c, top, bottom, w = 1) {
        for (let i = 0; i < w; i++) api.col(c + i, top, bottom, "S");
        return api;
      },
      enemy(type, c, r) {
        E.push(r === undefined ? [type, c] : [type, c, r]);
        return api;
      },
      crab(c) {
        return api.enemy("crab", c);
      },
      gull(c, r) {
        return api.enemy("gull", c, r);
      },
      kicker(c) {
        K.push(c);
        return api;
      },
      finish(flagC, checkC, shopC) {
        api.flagC = flagC;
        if (checkC !== undefined) api.checkC = checkC;
        if (shopC !== undefined) api.shopC = shopC;
        return api;
      },
      start(c, dropTiles) {
        api.startC = c;
        api.startDrop = dropTiles || 0;
        return api;
      }, // dropTiles > 0: spawn in the air (heli drop)
      noCheckpoint() {
        api.checkC = -1;
        return api;
      },
    };
    return api;
  };

  /* Mirror an authored level so it plays right-to-left. Columns reverse; every column index
   is remapped; the shop keeps its 7-tile footprint. */
  PP.mirrorLevel = (lvl) => {
    const W = lvl.W,
      m = (c) => W - 1 - c;
    return {
      W,
      rows: lvl.rows,
      grid: lvl.grid.map((row) => row.slice().reverse()),
      E: lvl.E.map((e) =>
        e.length === 3 ? [e[0], m(e[1]), e[2]] : [e[0], m(e[1])],
      ),
      K: lvl.K.map(m),
      F: (lvl.F || []).map((f) =>
        Object.assign({}, f, { fromC: m(f.toC), toC: m(f.fromC) }),
      ),
      flats: (lvl.flats || []).map(([a, b]) => [m(b), m(a)]),
      terrain: lvl.terrain,
      hm: lvl.hm ? Float64Array.from(lvl.hm).reverse() : undefined,
      easterEggs: (lvl.easterEggs || []).map((p) => ({ c: m(p.c), r: p.r })),
      startC: m(lvl.startC),
      startDrop: lvl.startDrop || 0,
      flagC: m(lvl.flagC),
      checkC: lvl.checkC < 0 ? -1 : m(lvl.checkC),
      shopC: m(lvl.shopC) - 6,
    };
  };

  /* Mirror helper for authored levels plus finish bookkeeping. */
  PP.finishLevel = (L, dir) => {
    const out = {
      W: L.W,
      rows: L.rows || PP.C.ROWS,
      grid: L.grid,
      E: L.E,
      K: L.K,
      F: L.F || [],
      flats: L.flats || [],
      terrain: !!L.terrain,
      hm: L.hm,
      easterEggs: L.easterEggs || [],
      startC: L.startC,
      startDrop: L.startDrop || 0,
      flagC: L.flagC,
      checkC: L.checkC,
      shopC: L.shopC,
    };
    return dir < 0 ? PP.mirrorLevel(out) : out;
  };

  /* ======================================================================
   TRAIL TERRAIN — continuous height-map ground for the mountain worlds.
   The ground is a line, not a row of tiles: surface height is sampled per pixel column, the rider's
   feet follow it, and the pull he feels is proportional to the actual gradient under him.
   Authored sequentially, left to right:
     const T = PP.Trail(W, rows);     // cursor starts at column 0, surface row `startRow`
     T.run(n, grad)                   // n columns, surface descends grad rows per column (+down, -up)
     T.flat(n)                        // n level columns (no pull)
     T.drop(rows)                     // vertical face: surface jumps down `rows` (a cliff / drop)
     T.gap(n)                         // n columns of nothing (a canyon / road gap)
     T.kick()                         // kicker on the current column, then advance 1
     T.put(ch, dc, up)                // tile ch at column cursor+dc, `up` tiles above the surface there
     T.coins(dc, n, up)               // n coins along an arc starting at cursor+dc
     T.bags(dc, h)                    // landing stack of h tiles at cursor+dc
     T.crab(dc) / T.gull(dc, up)      // enemies relative to the cursor
     T.feature(name, pts, fromDc, toDc) / T.zone(name, dc)
     T.finish()                       // flat run-out to the flag and shop; returns level data
   Surface heights are rows (16 px); the height map is stored in pixels. */
  PP.Trail = function Trail(W, rows, startRow = 4) {
    const TS = PP.C.TS,
      PX = W * TS;
    const hm = new Float64Array(PX + 1).fill(Infinity);
    const g = [];
    for (let r = 0; r < rows; r++) g.push(Array(W).fill("."));
    const E = [],
      K = [],
      F = [],
      flats = [];
    /* Tiles and flyers are placed against the FINAL terrain in finish(): a put() right after drop() or ahead of the
     cursor used to read ground that wasn't built yet and fell to the bottom row, buried under the hill. */
    const placements = [],
      flyers = [],
      easterEggs = [];
    let c = 0,
      h = startRow;
    const setSeg = (c0, c1, h0, h1) => {
      const x0 = c0 * TS,
        x1 = c1 * TS;
      for (let x = x0; x <= Math.min(PX, x1); x++) {
        const t = x1 === x0 ? 0 : (x - x0) / (x1 - x0);
        hm[x] = (h0 + (h1 - h0) * t) * TS;
      }
    };
    const api = {
      W,
      rows,
      grid: g,
      E,
      K,
      F,
      flats,
      hm,
      easterEggs,
      terrain: true,
      startC: 2,
      startDrop: 0,
      flagC: W - 16,
      checkC: -1,
      shopC: W - 11,
      get c() {
        return c;
      },
      get h() {
        return h;
      },
      run(n, grad) {
        setSeg(c, c + n, h, h + grad * n);
        c += n;
        h += grad * n;
        return api;
      },
      flat(n) {
        flats.push([c, c + n - 1]);
        return api.run(n, 0);
      },
      drop(rows) {
        h += rows;
        if (c * TS <= PX) hm[c * TS] = h * TS;
        return api;
      },
      gap(n) {
        for (let x = c * TS + 1; x < Math.min(PX, (c + n) * TS); x++)
          hm[x] = Infinity;
        c += n;
        return api;
      },
      kick() {
        K.push(c);
        setSeg(c, c + 1, h, h);
        c += 1;
        return api;
      },
      surfRow(col) {
        const v = hm[Math.min(PX, Math.max(0, col * TS + 8))];
        return Number.isFinite(v) ? Math.floor(v / TS) : g.length;
      },
      put(ch, dc, up) {
        placements.push([ch, c + dc, up]);
        return api;
      },
      coins(dc, n, up) {
        for (let i = 0; i < n; i++)
          placements.push([
            "o",
            c + dc + i,
            up + Math.round(2.5 * Math.sin(((i + 0.5) / n) * Math.PI)),
            h,
          ]);
        return api;
      },
      pitCoin(dc, down = 6) {
        placements.push(["o", c + dc, -down, h, true]);
        return api;
      },
      bags(dc, hgt) {
        for (let i = 1; i <= hgt; i++) api.put("S", dc, i);
        return api;
      },
      hazard(dc, hgt = 1) {
        for (let i = 1; i <= hgt; i++) api.put("T", dc, i);
        return api;
      },
      block(dc, hgt = 1) {
        for (let i = 1; i <= hgt; i++) api.put("B", dc, i);
        return api;
      },
      rail(dc, n, up = 2) {
        for (let i = 0; i < n; i++) api.put("=", dc + i, up);
        return api;
      },
      crab(dc) {
        E.push(["crab", c + dc]);
        return api;
      },
      gull(dc, up) {
        const e = ["gull", c + dc, 0];
        E.push(e);
        flyers.push([e, up]);
        return api;
      },
      feature(name, pts, fromDc, toDc) {
        F.push({ kind: "gap", name, fromC: c + fromDc, toC: c + toDc, pts });
        return api;
      },
      zone(name, dc = 0) {
        F.push({ kind: "zone", name, fromC: c + dc, toC: c + dc, pts: 0 });
        return api;
      },
      checkpoint(dc = 0) {
        api.checkC = c + dc;
        return api;
      },
      start(col, dropTiles) {
        api.startC = col;
        api.startDrop = dropTiles || 0;
        return api;
      },
      noCheckpoint() {
        api.checkC = -1;
        return api;
      },
      finish() {
        const n = W - c;
        if (n > 0) api.flat(n);
        api.flagC = W - 16;
        api.shopC = W - 11;
        let maxH = 0;
        for (const v of hm) if (Number.isFinite(v)) maxH = Math.max(maxH, v);
        const need = Math.ceil(maxH / TS) + 7; // room under the lowest ground for the body/strata
        while (g.length < need) g.push(Array(W).fill("."));
        api.rows = g.length;
        for (const [ch, col, up, anchor, egg] of placements) {
          if (col < 0 || col >= W) continue;
          if (col >= api.flagC && ch !== "o") continue; // the flag-to-shop run-out stays clear for the automatic ride
          const hasGround = Number.isFinite(hm[Math.min(PX, col * TS + 8)]);
          if (anchor === undefined && !hasGround) continue;
          const r = Math.round(
            anchor === undefined ? api.surfRow(col) - up : anchor - up,
          );
          if (r >= 0 && r < g.length) {
            g[r][col] = ch;
            if (egg) easterEggs.push({ c: col, r });
          }
        }
        for (const [e, up] of flyers)
          e[2] = Math.max(0, api.surfRow(e[1]) - up);
        return api;
      },
    };
    setSeg(0, 0, h, h);
    hm[0] = h * TS;
    return api;
  };
})();
