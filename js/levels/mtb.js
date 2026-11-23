/* World 4 — Mountain biking. Height-map TRAIL levels (PP.Trail): continuous pitched dirt, the bike
   is pulled by the gradient under it. 4-1..4-4 are generator drafts; 4-5 Virgin is hand-authored. */
(() => {
const PP = window.PP;
PP.LEVELS = PP.LEVELS || {};
PP.LEVELS['mountain-biking-01'] = () => PP.draftTrail(4101, { W: 230, rows: 36 }); // Whistler
PP.LEVELS['mountain-biking-02'] = () => PP.draftTrail(4102, { W: 236, rows: 36 }); // Moab
PP.LEVELS['mountain-biking-03'] = () => PP.draftTrail(4103, { W: 240, rows: 38 }); // Fort William
PP.LEVELS['mountain-biking-04'] = () => PP.draftTrail(4104, { W: 244, rows: 38 }); // Leogang

/* 4-5 Virgin, Utah — the final boss. One Rampage-style line, top to bottom:
   Start Hut → Ridgeline → Entrance Chute → Step-Down onto a sandbag wall → rollers → The Sender
   (big drop) → Canyon Gap → Step-Up → Ridgeline → Chute → Hip → Finish Corral. */
PP.LEVELS['mountain-biking-05'] = () => {
  const T = PP.Trail(200, 44, 4);
  T.flat(8); T.zone('Start Hut', -6);
  T.zone('Ridgeline'); T.run(12, 0.1); T.gull(-6, 4);
  T.zone('Entrance Chute'); T.run(7, 0.9);
  T.run(5, 0.2); T.hazard(2, 2);
  T.kick(); T.feature('Step-Down', 400, -1, 3); T.coins(0, 3, 7); T.gap(3); T.drop(6); T.bags(0, 2); T.run(8, 0.25);
  T.run(6, 0.2); T.crab(-3);
  for (let i = 0; i < 2; i++) { T.run(2, 0.5); T.run(2, 0.1); }                                         // rollers
  T.zone('The Sender'); T.run(4, 0.1); T.feature('The Sender', 600, -1, 1); T.drop(7); T.bags(0, 2); T.put('o', 3, 1); T.put('o', 5, 1); T.run(10, 0.2);
  T.run(8, 0.15); T.hazard(3, 2); T.crab(6);
  T.run(4, 0.2); T.kick(); T.feature('Canyon Gap', 800, -1, 7); T.coins(0, 7, 7); T.gull(3, 12); T.gap(7); T.drop(2); T.run(12, 0.2);
  T.checkpoint(-10);
  T.run(8, 0.15); T.crab(2); T.crab(5);
  T.run(4, 0.2); T.kick(); T.feature('Step-Up', 300, -1, 2); T.coins(0, 2, 3); T.gap(2); T.drop(-3); T.run(10, 0.1);
  T.zone('Ridgeline'); T.run(12, 0.1); T.crab(-6);
  T.zone('Chute'); T.run(7, 0.85);
  T.run(4, 0.2); T.kick(); T.feature('Hip', 250, -1, 3); T.coins(0, 3, 6); T.gap(3); T.run(10, 0.2); T.gull(-4, 6);
  T.run(4, 0.15); T.feature('Run-Out Drop', 100, -1, 1); T.drop(1); T.run(4, 0.1);
  T.zone('Finish Corral', 4); T.crab(8); T.hazard(12, 1);
  return T.finish().start(2);
};
})();
