/* Pier Pressure — core: constants, RNG, save data, level DSL.
   Load order: core → themes → levels/* → worlds → story → api → input → render → engine.
   Everything hangs off window.PP so the game runs from file:// with no bundler. */
window.PP = {};
(() => {
const PP = window.PP;

PP.VERSION = '0.5.0';
PP.C = { SCALE: 2, TS: 16, ROWS: 15, VW: 400, VH: 240, GY: 12, SOLID: '#B?UTS' };   // S = sandbag stack (solid, cosmetic variant of B)

/* Dev flags — flip in the console: PP.FLAGS.unlockAll = true */
PP.FLAGS = {
  unlockAll: false,        // every level selectable
  showPendingWorlds: false,// show worlds the team has not agreed on yet (wakeboarding)
  skipStory: false,
};

/* Deterministic RNG (xorshift32) so draft levels are identical for every player. */
PP.rng = seed => {
  let s = (seed >>> 0) || 1;
  return () => { s ^= s << 13; s >>>= 0; s ^= s >>> 17; s ^= s << 5; s >>>= 0; return s / 4294967296; };
};

/* Save data — localStorage only. The backend (contract.md) is the system of record once it exists;
   this is the per-browser convenience copy and the offline fallback. */
PP.save = {
  KEY: 'pier-pressure.save.v1',
  useAccount(accountId) { this.KEY = accountId ? 'pier-pressure.account.' + encodeURIComponent(accountId) : 'pier-pressure.save.v1'; },
  load() {
    try { return Object.assign({ levels: {}, skin: 'rook', goat: false, pendingResults: [] }, JSON.parse(localStorage.getItem(this.KEY) || '{}')); }
    catch (_) { return { levels: {}, skin: 'rook', goat: false, pendingResults: [] }; }
  },
  store(o) {
    try { localStorage.setItem(this.KEY, JSON.stringify(o)); return true; }
    catch (error) { console.error('[pier-pressure] local progress could not be stored', error); return false; }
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
  const { GY } = PP.C; const ROWS = rows || PP.C.ROWS;
  const g = []; for (let r = 0; r < ROWS; r++) g.push(Array(W).fill('.'));
  const E = [], K = [], F = [];
  const api = {
    W, rows: ROWS, grid: g, E, K, F, flats: [], startC: 3, flagC: W - 16, checkC: Math.floor(W / 2), shopC: W - 11,
    set(c, r, ch) { if (c >= 0 && c < W && r >= 0 && r < ROWS) g[r][c] = ch; return api; },
    ground(a, b, top = GY) { for (let c = a; c <= b; c++) if (c >= 0 && c < W) for (let r = 0; r < ROWS; r++) g[r][c] = r >= top ? '#' : '.'; return api; },
    slab(a, b, top, thick = 2) { for (let c = a; c <= b; c++) if (c >= 0 && c < W) for (let r = 0; r < ROWS; r++) g[r][c] = (r >= top && r < top + thick) ? '#' : '.'; return api; },   // knife ridge: ground with air beneath
    hole(a, b) { for (let c = a; c <= b; c++) if (c >= 0 && c < W) for (let r = 0; r < ROWS; r++) g[r][c] = '.'; return api; },
    feature(name, fromC, toC, pts) { F.push({ kind: 'gap', name, fromC, toC, pts: pts || 0 }); return api; },
    flat(a, b) { api.flats.push([a, b]); return api; },                 // no downhill pull here (sloped worlds only)
    zone(name, atC) { F.push({ kind: 'zone', name, fromC: atC, toC: atC, pts: 0 }); return api; },
    row(a, b, r, ch, step = 1) { for (let c = a; c <= b; c += step) api.set(c, r, ch); return api; },
    col(c, a, b, ch) { for (let r = a; r <= b; r++) api.set(c, r, ch); return api; },
    stairs(c, n, up = true, base = GY) { for (let i = 0; i < n; i++) api.col(c + i, base - 1 - (up ? i : n - 1 - i), base - 1, 'B'); return api; },
    sandbags(c, top, bottom, w = 1) { for (let i = 0; i < w; i++) api.col(c + i, top, bottom, 'S'); return api; },
    enemy(type, c, r) { E.push(r === undefined ? [type, c] : [type, c, r]); return api; },
    crab(c) { return api.enemy('crab', c); },
    gull(c, r) { return api.enemy('gull', c, r); },
    kicker(c) { K.push(c); return api; },
    finish(flagC, checkC, shopC) { api.flagC = flagC; if (checkC !== undefined) api.checkC = checkC; if (shopC !== undefined) api.shopC = shopC; return api; },
    start(c, dropTiles) { api.startC = c; api.startDrop = dropTiles || 0; return api; },   // dropTiles > 0: spawn in the air (heli drop)
    noCheckpoint() { api.checkC = -1; return api; },
  };
  return api;
};

/* Mirror an authored level so it plays right-to-left. Columns reverse; every column index
   is remapped; the shop keeps its 7-tile footprint. */
PP.mirrorLevel = lvl => {
  const W = lvl.W, m = c => W - 1 - c;
  return {
    W, rows: lvl.rows, grid: lvl.grid.map(row => row.slice().reverse()),
    E: lvl.E.map(e => e.length === 3 ? [e[0], m(e[1]), e[2]] : [e[0], m(e[1])]),
    K: lvl.K.map(m),
    F: (lvl.F || []).map(f => Object.assign({}, f, { fromC: m(f.toC), toC: m(f.fromC) })),
    flats: (lvl.flats || []).map(([a, b]) => [m(b), m(a)]),
    terrain: lvl.terrain, hm: lvl.hm ? Float64Array.from(lvl.hm).reverse() : undefined,
    startC: m(lvl.startC), startDrop: lvl.startDrop || 0, flagC: m(lvl.flagC), checkC: lvl.checkC < 0 ? -1 : m(lvl.checkC), shopC: m(lvl.shopC) - 6,
  };
};

/* Procedural draft level: stitches hand-made chunks until the target width is reached.
   Every chunk is clearable with the shared physics (gaps ≤ 4 tiles without a kicker), and the
   three-column inter-chunk gutter gives the rider room to brake or set up the next jump.
   Drafts are tagged in the HUD so nobody mistakes them for finished level design. */
PP.draftLevel = (seed, opts = {}) => {
  const { GY } = PP.C;
  const rnd = PP.rng(seed), W = opts.W || 232, chunkGap = 3;
  const L = PP.Level(W); L.ground(0, W - 1);
  const pick = a => a[Math.floor(rnd() * a.length)];
  const chunks = [
    // [width, fn(c)]
    [10, c => { L.row(c + 2, c + 6, 9, 'o'); }],
    [15, c => { L.set(c + 4, 9, '?'); L.row(c + 6, c + 8, 9, 'B'); L.set(c + 7, 5, '?'); L.crab(c + 13); }],
    [9,  c => { L.hole(c + 3, c + 5); L.row(c + 3, c + 5, 8, 'o'); }],
    [17, c => { L.row(c + 2, c + 11, 10, '='); L.row(c + 3, c + 10, 9, 'o', 2); L.crab(c + 15); }],
    [12, c => { L.kicker(c + 2); L.hole(c + 4, c + 8); L.set(c + 4, 8, 'o'); L.set(c + 5, 7, 'o'); L.set(c + 6, 6, 'o'); L.set(c + 7, 7, 'o'); L.set(c + 8, 8, 'o'); }],
    [12, c => { L.stairs(c + 2, 4); L.hole(c + 6, c + 9); L.row(c + 6, c + 10, 9, '='); L.row(c + 7, c + 9, 8, 'o', 2); }],
    [14, c => { L.ground(c + 2, c + 11, GY - 2); L.set(c + 4, 7, '?'); L.set(c + 5, 7, 'B'); L.set(c + 6, 7, '?'); L.row(c + 8, c + 10, 8, 'o'); L.crab(c + 9); }],
    [16, c => { L.crab(c + 2); L.crab(c + 10); L.gull(c + 14, 8); }],
    [16, c => { L.col(c + 3, GY - 2, GY - 1, 'T'); L.col(c + 9, GY - 3, GY - 1, 'T'); L.crab(c + 14); }],
    [16, c => { L.row(c + 2, c + 9, 10, '='); L.row(c + 11, c + 14, 8, '='); L.row(c + 12, c + 13, 7, 'o'); L.gull(c + 8, 6); }],
    [15, c => { L.row(c + 2, c + 9, 9, 'B'); L.set(c + 4, 9, '?'); L.set(c + 7, 9, '?'); L.set(c + 6, 5, '?'); L.crab(c + 13); }],
    [14, c => { L.row(c + 2, c + 11, 10, '='); L.row(c + 3, c + 10, 9, 'o', 3); L.gull(c + 6, 7); L.gull(c + 11, 6); }],
  ];
  let c = 6, last = -1;
  const end = W - 24;
  while (c < end) {
    let i; do { i = Math.floor(rnd() * chunks.length); } while (i === last);
    last = i; const [w, fn] = chunks[i];
    if (c + w > end) break;
    fn(c); c += w + chunkGap;
  }
  // final stairs (W-31..W-24), runway, flag at W-16, shop at W-11..W-5 — same spacing as skate 1-1
  L.stairs(W - 31, 8);
  L.finish(W - 16, Math.floor(W / 2), W - 11);
  return L;
};

/* Mirror helper for authored levels plus finish bookkeeping. */
PP.finishLevel = (L, dir) => {
  const out = { W: L.W, rows: L.rows || PP.C.ROWS, grid: L.grid, E: L.E, K: L.K, F: L.F || [], flats: L.flats || [], terrain: !!L.terrain, hm: L.hm, startC: L.startC, startDrop: L.startDrop || 0, flagC: L.flagC, checkC: L.checkC, shopC: L.shopC };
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
  const TS = PP.C.TS, PX = W * TS;
  const hm = new Float64Array(PX + 1).fill(Infinity);
  const g = []; for (let r = 0; r < rows; r++) g.push(Array(W).fill('.'));
  const E = [], K = [], F = [], flats = [];
  let c = 0, h = startRow;
  const setSeg = (c0, c1, h0, h1) => { const x0 = c0 * TS, x1 = c1 * TS; for (let x = x0; x <= Math.min(PX, x1); x++) { const t = x1 === x0 ? 0 : (x - x0) / (x1 - x0); hm[x] = (h0 + (h1 - h0) * t) * TS; } };
  const api = {
    W, rows, grid: g, E, K, F, flats, hm, terrain: true, startC: 2, startDrop: 0, flagC: W - 16, checkC: -1, shopC: W - 11,
    get c() { return c; }, get h() { return h; },
    run(n, grad) { setSeg(c, c + n, h, h + grad * n); c += n; h += grad * n; return api; },
    flat(n) { flats.push([c, c + n - 1]); return api.run(n, 0); },
    drop(rows) { h += rows; if (c * TS <= PX) hm[c * TS] = h * TS; return api; },
    gap(n) { for (let x = c * TS + 1; x < Math.min(PX, (c + n) * TS); x++) hm[x] = Infinity; c += n; return api; },
    kick() { K.push(c); setSeg(c, c + 1, h, h); c += 1; return api; },
    surfRow(col) { const v = hm[Math.min(PX, Math.max(0, col * TS + 8))]; return Number.isFinite(v) ? Math.floor(v / TS) : rows; },
    put(ch, dc, up) { const col = c + dc, r = api.surfRow(col) - up; if (col >= 0 && col < W && r >= 0 && r < rows) g[r][col] = ch; return api; },
    coins(dc, n, up) { for (let i = 0; i < n; i++) api.put('o', dc + i, up + Math.round(2.5 * Math.sin((i + 0.5) / n * Math.PI))); return api; },
    bags(dc, hgt) { for (let i = 1; i <= hgt; i++) api.put('S', dc, i); return api; },
    hazard(dc, hgt = 1) { for (let i = 1; i <= hgt; i++) api.put('T', dc, i); return api; },
    block(dc, hgt = 1) { for (let i = 1; i <= hgt; i++) api.put('B', dc, i); return api; },
    rail(dc, n, up = 2) { for (let i = 0; i < n; i++) api.put('=', dc + i, up); return api; },
    crab(dc) { E.push(['crab', c + dc]); return api; },
    gull(dc, up) { E.push(['gull', c + dc, Math.max(0, api.surfRow(c + dc) - up)]); return api; },
    feature(name, pts, fromDc, toDc) { F.push({ kind: 'gap', name, fromC: c + fromDc, toC: c + toDc, pts }); return api; },
    zone(name, dc = 0) { F.push({ kind: 'zone', name, fromC: c + dc, toC: c + dc, pts: 0 }); return api; },
    checkpoint(dc = 0) { api.checkC = c + dc; return api; },
    start(col, dropTiles) { api.startC = col; api.startDrop = dropTiles || 0; return api; },
    noCheckpoint() { api.checkC = -1; return api; },
    finish() {
      const n = W - c; if (n > 0) api.flat(n); api.flagC = W - 16; api.shopC = W - 11;
      let maxH = 0; for (const v of hm) if (Number.isFinite(v)) maxH = Math.max(maxH, v);
      const need = Math.ceil(maxH / TS) + 7;                       // room under the lowest ground for the body/strata
      while (g.length < need) g.push(Array(W).fill('.'));
      api.rows = g.length; return api;
    },
  };
  setSeg(0, 0, h, h); hm[0] = h * TS;
  return api;
};

/* Procedural trail on the height-map: random pitches, benches, rollers, drops, step-downs,
   gaps with lower landings, step-ups. Seeded, so identical for every player. `names` renames
   features per sport. */
PP.draftTrail = (seed, opts = {}) => {
  const rnd = PP.rng(seed), W = opts.W || 240, rows = opts.rows || 36, boss = !!opts.boss, N = opts.names || {};
  const T = PP.Trail(W, rows, 4), nm = n => N[n] || n;
  const floor = rows - 7, room = () => floor - T.h;
  T.flat(6); T.zone(nm('Start Hut'), -4);
  const chunks = [
    [() => { T.run(8, 0.12 + rnd() * 0.15); if (rnd() < 0.5) T.crab(-4); }, 3],                                                      // mellow pitch
    [() => { T.zone(nm('Chute')); T.run(6, 0.6 + rnd() * 0.4); }, 2],                                                                // steep pitch
    [() => { for (let i = 0; i < 3; i++) { T.run(2, 0.5); T.run(2, -0.1); } }, 2],                                                    // rollers
    [() => { T.flat(5); T.hazard(-3, 1 + (rnd() < 0.5 ? 1 : 0)); T.crab(-1); }, 2],                                                  // bench
    [() => { const d = 3 + Math.floor(rnd() * 2); T.run(2, 0.2); T.feature(nm('Flat Drop'), 100 + d * 50, -1, 1); T.drop(d); T.bags(0, 2); T.run(6, 0.25); }, 2],
    [() => { T.run(2, 0.2); T.kick(); T.feature(nm('Step-Down'), 300, -1, 3); const d = 3 + Math.floor(rnd() * 3); T.coins(0, 3, 4); T.gap(3); T.drop(d); T.bags(0, 2); T.run(6, 0.3); T.gull(-3, 5); }, 2],
    [() => { T.run(2, 0.15); T.kick(); const n = 5 + Math.floor(rnd() * 2); T.feature(nm('Canyon Gap'), 500, -1, n); T.coins(0, n, 6); T.gap(n); T.drop(2); T.run(8, 0.2); }, 2],
    [() => { T.run(2, 0.2); T.kick(); T.feature(nm('Step-Up'), 250, -1, 3); T.coins(0, 2, 3); T.gap(2); T.drop(-3); T.run(6, 0.15); }, 1],
    [() => { T.zone(nm('Ridgeline')); T.run(8, 0.1); if (rnd() < 0.5) T.crab(-4); }, 2],
  ];
  const bag = []; chunks.forEach((ch, i) => { for (let k = 0; k < ch[1]; k++) bag.push(i); });
  let last = -1;
  while (T.c < W - 30) {
    let i; do { i = bag[Math.floor(rnd() * bag.length)]; } while (i === last || (room() < 7 && [1, 4, 5, 6].includes(i)) || (room() > 14 && i === 7));
    last = i; chunks[i][0](); if (boss && rnd() < 0.4) T.crab(-2);
    if (T.h > floor) { /* clamp runaway descent */ }
  }
  T.zone(nm('Finish Corral'), 2); T.checkpoint(-Math.floor(T.c / 2));
  return T.finish();
};
})();
