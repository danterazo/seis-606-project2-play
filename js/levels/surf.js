/* World 2 — Surfing. "Mario on a wave." Same tiles and physics; the deck reads as whitewater,
   rails as foam lines, kickers as the lip. Levels are authored left→right; the world manifest
   sets dir:-1 for left-breaking waves (Waimea, Pipeline) and the engine mirrors them. */
(() => {
const PP = window.PP, { GY } = PP.C;
PP.LEVELS = PP.LEVELS || {};

/* 2-1 Waimea Bay (left). Big, open sections and tall lips — Waimea is about size, not technicality. */
PP.LEVELS['surfing-01'] = () => {
  const L = PP.Level(236); L.ground(0, 235);
  L.row(6, 10, 9, 'o');
  L.set(13, 9, '?');
  L.crab(17);
  // first lip: launch over a channel
  L.kicker(21); L.hole(23, 27); L.set(23, 8, 'o').set(24, 7, 'o').set(25, 6, 'o').set(26, 7, 'o').set(27, 8, 'o');
  // foam line
  L.row(31, 40, 10, '='); L.row(32, 39, 9, 'o', 2);
  L.gull(38, 7);
  // the jump rock: a tall stack to climb, prize on top
  L.stairs(44, 5); L.row(49, 51, GY - 5, 'B'); L.set(50, GY - 5, '?'); L.set(50, GY - 9, '?');
  L.hole(52, 54); L.row(52, 54, 7, 'o');
  L.crab(58);
  // whitewater shelf
  L.ground(61, 72, GY - 2); L.set(64, 7, '?').set(65, 7, 'B').set(66, 7, '?'); L.row(68, 71, 8, 'o'); L.crab(70);
  L.gull(75, 6);
  // double lip
  L.kicker(78); L.hole(80, 84); L.row(80, 84, 6, 'o');
  L.kicker(88); L.hole(90, 94); L.row(90, 94, 5, 'o');
  // long foam rail with a transfer
  L.row(98, 110, 10, '='); L.row(99, 109, 9, 'o', 2); L.gull(104, 7);
  L.row(113, 121, 8, '='); L.row(114, 120, 7, 'o', 2);
  L.crab(124).crab(128);
  // buoys
  L.col(132, GY - 2, GY - 1, 'T'); L.col(138, GY - 3, GY - 1, 'T'); L.crab(135);
  L.kicker(142); L.hole(144, 148); L.row(144, 148, 4, 'o');
  // prize bridge
  L.row(152, 160, 9, 'B'); L.set(154, 9, '?').set(157, 9, '?').set(160, 9, '?').set(157, 5, '?');
  L.crab(156).crab(163);
  // closeout section: dense
  L.row(167, 181, 10, '='); L.row(168, 180, 9, 'o', 3); L.gull(173, 7).gull(180, 6);
  L.hole(184, 186);
  L.crab(189).crab(193);
  L.row(196, 199, 9, 'o');
  for (let i = 0; i < 8; i++) L.col(205 + i, GY - 1 - i, GY - 1, 'B');
  return L.finish(220, 101, 225).start(3);
};

/* 2-2 Pipeline (left), 2-3 The Wedge (right), 2-4 Mavericks (right), 2-5 Nazaré (boss) — DRAFT. */
PP.LEVELS['surfing-02'] = () => PP.draftLevel(2102, { W: 236 });
PP.LEVELS['surfing-03'] = () => PP.draftLevel(2103, { W: 240 });
PP.LEVELS['surfing-04'] = () => PP.draftLevel(2104, { W: 252 });
PP.LEVELS['surfing-05'] = () => PP.draftLevel(2105, { W: 300, boss: true });
})();
