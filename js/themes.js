/* Pier Pressure — world themes.
   Per spec FR-003 the MVP varies worlds cosmetically: these palettes recolor the SAME tiles,
   enemies and physics. Brand colors (pink / teal / sun / ink) stay constant in every world so
   the game reads as one product; sky, ground, water, enemies and backdrops change. */
(() => {
const PP = window.PP;

PP.BRAND = { night:'#120e22', ink:'#fff4e0', dim:'#a99cc8', pink:'#ff5ea8', pinkHi:'#ff9fcb', pinkLo:'#c23f85', teal:'#2fd3b5', tealHi:'#7af3dd', tealLo:'#1c9c86', sun:'#ffb35c', sunHi:'#ffd38a', gold:'#ffcf4a', goldHi:'#fff2a8', goldLo:'#b8781a' };

const skate = {
  id: 'skateboarding', name: 'SKATE', vehicle: 'board', currency: 'TOKENS',
  sky: ['#120e22','#1a1238','#261846','#33205a','#4e2563','#6e2f66','#8f3c66','#b04862','#c9505f','#df6f5c','#f39a5a','#ffb86a'],
  sun: { show: true, cut: true },
  sea: { base:'#3a2160', line:'#5a2d7a', d1:'#2e1a50', d2:'#241444', wave:'rgba(243,154,90,.55)', wave2:'rgba(255,94,168,.3)', hi:'#ffd38a', hi2:'#ff9fcb' },
  ground: { top:'#c27a45', hi:'#e39a5d', lo:'#7a4228', grain:'#b06c3c', grain2:'#d4914f', seam:'#8e5233', nail:'#5a3a2a', nailHi:'#ecb27a', ledge:'#4a2c45', ledge2:'#3a2240', body:'#2a1a3a', beam:'#5b3550', beamHi:'#6e4262', beamLo:'#3e2440', lattice:'#33203f', foot:'#1d1232' },
  block: { dark:'#6b3f22', base:'#d4914f', hi:'#ecb27a', lo:'#a5612f', line:'#b5713a', line2:'#e0a76a', bolt:'#6b3f22', boltHi:'#f2cd9a' },
  hazard: { name:'bin', dark:'#1a4a40', base:'#2f8c78', hi:'#3fa58f', lo:'#1f5f53', rib:'#256f60', lid:'#1f5f53', lidLo:'#143f37' },
  crab: { name:'Crab', verb:'Crab Stomp', base:'#e2463f', hi:'#ff7a6b', lo:'#a52a2a', mid:'#c9372f', spot:'#ff9b8a', eye:'#fff4e0' },
  gull: { name:'Gull', verb:'Gull Bonk', body:'#f4f1f8', shade:'#c9c3d9', beak:'#ffb35c', beakLo:'#d08a4a', tail:'#6f7290', tailHi:'#9ea3c0' },
  far: 'pier', mid: 'palm', lamps: true, flakes: false,
  bag: { name:'sandbag', dark:'#5a3a22', a:'#c9a46a', b:'#b8925a', hi:'#e3c48c', seam:'#8a6a3a' },
  clouds: { b:'#5c2a66', h:'#9a4470', t:'#d9705f', s:'#3f1f55' },
  silhouette: '#2c1a4a', silhouetteHi: '#3d2763',
};

const surf = Object.assign({}, skate, {
  id: 'surfing', name: 'SURF', vehicle: 'surfboard', currency: 'SHELLS',
  sky: ['#0d1a2e','#102540','#143358','#1f4a74','#2f6a94','#4a8fae','#78b8c8','#a9d6d6','#d9e8dd','#f2d9b6','#f3b47a','#ff9c5e'],
  sun: { show: true, cut: false },
  sea: { base:'#176a8a', line:'#5fd6e8', d1:'#125a76', d2:'#0e4660', wave:'rgba(255,255,255,.55)', wave2:'rgba(122,243,221,.35)', hi:'#ffffff', hi2:'#bffbf0' },
  ground: { style:'wave', top:'#e8fbff', hi:'#ffffff', lo:'#7ad7ea', grain:'#bfeef7', grain2:'#ffffff', seam:'#9fe3f2', nail:'#5fc4dc', nailHi:'#ffffff', ledge:'#2fa9c9', ledge2:'#1f86a6', body:'#145e7d', beam:'#1d7a99', beamHi:'#2a94b5', beamLo:'#0f4b64', lattice:'#1a6f8d', foot:'#0c3a4e' },
  block: { dark:'#5a3a1e', base:'#e0b27a', hi:'#f6d7a8', lo:'#b88a52', line:'#c99a60', line2:'#f0c892', bolt:'#5a3a1e', boltHi:'#fff0d0' },
  hazard: { name:'buoy', dark:'#6b1e1e', base:'#e2463f', hi:'#ff7a6b', lo:'#a52a2a', rib:'#c9372f', lid:'#fff4e0', lidLo:'#c9bfae' },
  crab: { name:'Jelly', verb:'Jelly Pop', base:'#b56cf0', hi:'#dba6ff', lo:'#7b3fb8', mid:'#9b54d8', spot:'#f0d6ff', eye:'#fff4e0' },
  gull: { name:'Pelican', verb:'Pelican Bonk', body:'#e6ded0', shade:'#b8ad9c', beak:'#ffb35c', beakLo:'#d08a4a', tail:'#6f7290', tailHi:'#9ea3c0' },
  far: 'coast', mid: 'palm', lamps: false,
  clouds: { b:'#f6e7d2', h:'#ffffff', t:'#ffffff', s:'#c9b9a4' },
  silhouette: '#0f2b3f', silhouetteHi: '#1a4258',
});

const snow = Object.assign({}, skate, {
  id: 'snowboarding', name: 'SNOW', vehicle: 'snowboard', currency: 'LIFT TIX',
  sky: ['#0b1030','#101a48','#182860','#233a7a','#2f5293','#4a74ad','#6f9ac4','#9dbddc','#c7d9ec','#e9c7d6','#f6a9bd','#ff8fa8'],
  sun: { show: true, cut: false },
  sea: { base:'#c9d8ea', line:'#ffffff', d1:'#b2c4dc', d2:'#9bb0cc', wave:'rgba(255,255,255,.7)', wave2:'rgba(160,190,230,.6)', hi:'#ffffff', hi2:'#ffffff' },
  ground: { style:'rock', top:'#f4f8ff', hi:'#ffffff', lo:'#bcd0e8', grain:'#dde8f6', grain2:'#ffffff', seam:'#c6d6ea', nail:'#9fb6d2', nailHi:'#ffffff', ledge:'#8fb0d8', ledge2:'#6f92bf', body:'#3f5f8f', beam:'#5a7cab', beamHi:'#7596c2', beamLo:'#2f4b76', lattice:'#4a6a9b', foot:'#243a5e' },
  block: { name:'tire stack', dark:'#0f0e14', base:'#2e2d38', hi:'#4a4858', lo:'#1a1922', line:'#15141a', line2:'#55536a', bolt:'#0f0e14', boltHi:'#6f6d84' },
  hazard: { name:'fence', dark:'#5a2a10', base:'#d9712b', hi:'#f29a4a', lo:'#a24f16', rib:'#b85d1d', lid:'#fff4e0', lidLo:'#c9bfae' },
  crab: { name:'Marmot', verb:'Marmot Stomp', base:'#a46a3a', hi:'#d19a63', lo:'#6e4320', mid:'#8c5a30', spot:'#e8c39a', eye:'#fff4e0' },
  gull: { name:'Raven', verb:'Raven Bonk', body:'#2a2740', shade:'#15131f', beak:'#6f7290', beakLo:'#4d5070', tail:'#15131f', tailHi:'#3a3650' },
  far: 'ridge', mid: 'pine', lamps: false, flakes: true, playerSkin: 'snow', slope: 0.14, climb: 1.25, traction: 0.14,      // pull = slope × gradient (rows/col): a 1:2 pitch pulls 0.07 px/frame²
  tricks: { Kickflip: 'Frontside 360', Heelflip: 'Backflip', 'Pop Shove-It': 'Method' },
  bag: { name:'snow block', dark:'#5a7cab', a:'#eaf2ff', b:'#d6e4f7', hi:'#ffffff', seam:'#9fb6d2' },
  clouds: { b:'#e6edf7', h:'#ffffff', t:'#ffffff', s:'#b7c6dc' },
  silhouette: '#1b2a4e', silhouetteHi: '#2a3f6e',
});

const mtb = Object.assign({}, skate, {
  id: 'mountain-biking', name: 'MTB', vehicle: 'bike', currency: 'SPOKES',
  sky: ['#1a0d1f','#2e1230','#4a1a3c','#6a2546','#8f3650','#b04f56','#cf6f5a','#e8935f','#f7b86d','#f9cf86','#f3d9a6','#e8e0c0'],
  sun: { show: true, cut: true },
  sea: { base:'#8a4a2c', line:'#c97a4a', d1:'#73391f', d2:'#5a2c18', wave:'rgba(255,200,140,.35)', wave2:'rgba(255,150,100,.25)', hi:'#f9cf86', hi2:'#f7b86d' },
  ground: { style:'rock', top:'#c98a4a', hi:'#e8b070', lo:'#8a552a', grain:'#b57a3f', grain2:'#d9a060', seam:'#9a6232', nail:'#5a3a2a', nailHi:'#f0c890', ledge:'#7a4a2c', ledge2:'#5e381f', body:'#4a2a1a', beam:'#6a3f26', beamHi:'#80502f', beamLo:'#3a2014', lattice:'#55311d', foot:'#2a170c' },
  block: { dark:'#4a3a30', base:'#9a8a7a', hi:'#c4b6a6', lo:'#6f6256', line:'#857668', line2:'#b3a494', bolt:'#4a3a30', boltHi:'#e0d4c4' },
  hazard: { name:'boulder', dark:'#3a3030', base:'#7a6c66', hi:'#a3948c', lo:'#54474a', rib:'#665a56', lid:'#8f7f78', lidLo:'#4d4042' },
  crab: { name:'Rattler', verb:'Rattler Hop', base:'#8c9a3a', hi:'#b8c65a', lo:'#5a6620', mid:'#75822c', spot:'#e2e88a', eye:'#fff4e0' },
  gull: { name:'Hawk', verb:'Hawk Bonk', body:'#6b4a2e', shade:'#3f2a18', beak:'#ffb35c', beakLo:'#d08a4a', tail:'#3f2a18', tailHi:'#8a6a4a' },
  far: 'mesa', mid: 'sage', lamps: false, playerSkin: 'mtb', slope: 0.10, climb: 1.7, traction: 0.17,
  tricks: { Kickflip: 'Tailwhip', Heelflip: 'Backflip', 'Pop Shove-It': 'Bar Spin' },
  clouds: { b:'#7a3a4a', h:'#b0576a', t:'#f0a070', s:'#4e2434' },
  silhouette: '#3a1526', silhouetteHi: '#56213a',
});

/* Virgin, Utah by daylight — the Rampage site as it actually reads: hard blue sky, puffy white
   clouds, rust sandstone mesas, sage and juniper, pale dust. Used as a per-level theme override on
   the final boss so the finale looks like the real place rather than the dusk palette. */
const virgin = Object.assign({}, mtb, {
  id: 'virgin',
  sky: ['#1b4f9c','#2259a8','#2b64b4','#3670bf','#437cc8','#5389d0','#6697d8','#7ca7df','#94b8e6','#aec9ec','#c7d9f1','#dde7f5'],
  sun: { show: false, cut: false },
  sea: { base:'#b8744a', line:'#d99a6c', d1:'#a3623c', d2:'#8c5231', wave:'rgba(255,230,200,.35)', wave2:'rgba(255,200,160,.25)', hi:'#e8c9a8', hi2:'#d9a97e' },
  ground: { style:'rock', top:'#d9a66e', hi:'#f0c890', lo:'#a06a3a', grain:'#c48f58', grain2:'#e8b87f', seam:'#a8743e', nail:'#6a4426', nailHi:'#f6dcb4', ledge:'#8a5230', ledge2:'#6e3f22', body:'#5a3220', beam:'#7a482a', beamHi:'#95593a', beamLo:'#48281a', lattice:'#66381f', foot:'#3a2010' },
  clouds: { b:'#f4f6fa', h:'#ffffff', t:'#ffffff', s:'#b9c6d8' },
  silhouette: '#8a3a2a', silhouetteHi: '#b0553a',
});

/* Kit palette for the MTB-world player skin, sampled from a freeride race kit: black jersey with a
   white chest band and red sleeve accents, white pants with a black/white bolt pattern at the hip,
   black cap, dark shades, white shoes on a gum sole. Palette only — no names, logos or likeness. */
PP.KIT_MTB = { black:'#15141a', blackHi:'#2e2d38', white:'#f4f2ee', whiteLo:'#cfcac2', red:'#d8322a', redHi:'#ff6a5e', gum:'#c8a070' };

const wake = Object.assign({}, skate, {
  id: 'wakeboarding', name: 'WAKE', vehicle: 'wakeboard', currency: 'BUOYS', pending: true,
  sky: ['#0a1a2a','#0f2a40','#154060','#1f5a80','#2f7aa0','#4a9bbd','#7ebfd6','#b2dce8','#dcefe9','#f6e6c0','#f7c98a','#ffb35c'],
  sun: { show: true, cut: false },
  sea: { base:'#1f6f6a', line:'#7af3dd', d1:'#1a5c58', d2:'#134846', wave:'rgba(255,255,255,.45)', wave2:'rgba(122,243,221,.3)', hi:'#ffffff', hi2:'#bffbf0' },
  ground: { top:'#c8a070', hi:'#e6c494', lo:'#8a6a44', grain:'#b58d60', grain2:'#dcb580', seam:'#9a7650', nail:'#5a3a2a', nailHi:'#f0d8b0', ledge:'#5a4a3a', ledge2:'#3e3228', body:'#2a3a3a', beam:'#4a5a5a', beamHi:'#5f7070', beamLo:'#2e3b3b', lattice:'#344444', foot:'#1a2626' },
  hazard: { name:'buoy', dark:'#6b1e1e', base:'#e2463f', hi:'#ff7a6b', lo:'#a52a2a', rib:'#c9372f', lid:'#fff4e0', lidLo:'#c9bfae' },
  crab: { name:'Turtle', verb:'Turtle Tap', base:'#3f8a4a', hi:'#6fb76a', lo:'#245a2c', mid:'#337239', spot:'#a8e0a0', eye:'#fff4e0' },
  gull: { name:'Osprey', verb:'Osprey Bonk', body:'#f4f1f8', shade:'#7a6a5a', beak:'#6f7290', beakLo:'#4d5070', tail:'#7a6a5a', tailHi:'#b8ad9c' },
  far: 'lake', mid: 'pine', lamps: true,
  clouds: { b:'#f6e7d2', h:'#ffffff', t:'#ffffff', s:'#c9b9a4' },
  silhouette: '#0f2b3f', silhouetteHi: '#1a4258',
});

PP.THEMES = { skateboarding: skate, surfing: surf, snowboarding: snow, 'mountain-biking': mtb, virgin, wakeboarding: wake };
})();
