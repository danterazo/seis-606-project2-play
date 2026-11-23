/* World 1 — Skateboarding. Each level is a function returning a PP.Level (authored left→right).
   `PP.LEVELS[id]` is read by worlds.js. Drafts use PP.draftLevel(seed) and are tagged in the HUD. */
(() => {
const PP = window.PP, { GY } = PP.C;
PP.LEVELS = PP.LEVELS || {};

/* 1-1 Sunset Boardwalk — the original Pier Pressure level, ported verbatim from v1. */
PP.LEVELS['skateboarding-01'] = () => {
  const L = PP.Level(232); L.ground(0, 231);
  // warm-up
  L.row(7, 10, 9, 'o');
  L.set(13, 9, '?');
  L.row(17, 21, 9, 'B').set(18, 9, '?').set(20, 9, '?').set(19, 5, '?');
  L.crab(24);
  L.hole(28, 30).row(28, 30, 8, 'o');
  // first rail
  L.row(33, 42, 10, '=').row(34, 41, 9, 'o', 2);
  L.crab(45);
  L.kicker(47);
  L.row(51, 56, 6, 'B').set(53, 6, '?').row(52, 55, 4, 'o');
  L.crab(55);
  // crate stairs + rail bridge over the gap
  for (let i = 0; i < 4; i++) L.col(58 + i, GY - 1 - i, GY - 1, 'B');
  L.hole(62, 66);
  L.row(62, 68, 9, '=').row(63, 67, 8, 'o', 2);
  // crab alley + raised deck
  L.crab(72).crab(76).gull(82, 8);
  L.ground(85, 96, GY - 2);
  L.set(88, 7, '?').set(89, 7, 'B').set(90, 7, '?').set(91, 7, 'B').set(90, 3, '?');
  L.row(92, 95, 8, 'o');
  L.crab(94);
  // kicker over the wide gap
  L.kicker(103);
  L.hole(105, 109);
  L.set(105, 8, 'o').set(106, 7, 'o').set(107, 6, 'o').set(108, 7, 'o').set(109, 8, 'o');
  // rail transfer
  L.row(111, 119, 10, '=').row(112, 118, 9, 'o', 2);
  L.row(122, 131, 8, '=').row(123, 129, 7, 'o', 2);
  L.gull(117, 6).gull(132, 5);
  // trash bins
  L.col(137, GY - 2, GY - 1, 'T').col(143, GY - 3, GY - 1, 'T');
  L.crab(140).crab(146);
  L.kicker(149);
  L.hole(151, 155).row(152, 156, 4, 'o');
  // crate bridge
  L.row(160, 168, 9, 'B').set(162, 9, '?').set(165, 9, '?').set(168, 9, '?').set(165, 5, '?');
  L.crab(164).crab(171);
  // long rail
  L.row(174, 189, 10, '=').row(175, 188, 9, 'o', 3);
  L.gull(181, 7).gull(188, 6);
  L.hole(192, 194);
  L.crab(197);
  // final stairs
  for (let i = 0; i < 8; i++) L.col(201 + i, GY - 1 - i, GY - 1, 'B');
  return L.finish(216, 99, 221).start(3);
};

/* 1-2 Venice Beach — the skatepark on the sand. Snake run of bowls (dips), ledges, and
   the long boardwalk rail. Authored to play faster than 1-1. */
PP.LEVELS['skateboarding-02'] = () => {
  const L = PP.Level(240); L.ground(0, 239);
  // boardwalk intro, ledge
  L.row(6, 9, 9, 'o');
  L.row(12, 15, 9, 'B').set(13, 9, '?').set(14, 5, '?');
  L.crab(18);
  // first "bowl": dip in the deck with coins along the lip
  L.ground(22, 29, GY + 1); L.row(22, 29, GY, 'o'); L.set(21, 9, 'o'); L.set(30, 9, 'o');
  L.crab(26);
  // ledge grind
  L.row(33, 40, 10, '='); L.row(34, 39, 9, 'o', 2);
  L.kicker(43); L.hole(45, 48); L.row(45, 48, 7, 'o');
  // stacked ledges
  L.row(51, 53, 9, 'B'); L.row(54, 56, 8, 'B'); L.row(57, 59, 7, 'B'); L.set(58, 7, '?'); L.row(52, 58, 5, 'o', 2);
  L.gull(62, 7);
  // second bowl, deeper, with a crab patrol
  L.ground(65, 74, GY + 2); L.row(65, 74, GY + 1, 'o'); L.crab(69); L.crab(72);
  L.row(66, 73, 9, '='); // rail across the top of the bowl — grind it or drop in
  // raised deck with prize blocks
  L.ground(78, 90, GY - 2); L.set(81, 7, '?').set(82, 7, 'B').set(83, 7, '?'); L.row(85, 89, 8, 'o'); L.crab(87);
  L.gull(93, 6);
  // the long boardwalk rail
  L.row(96, 112, 10, '='); L.row(97, 111, 9, 'o', 3); L.gull(104, 7);
  L.hole(114, 117); L.row(114, 117, 8, 'o');
  // bin slalom
  L.col(121, GY - 2, GY - 1, 'T'); L.col(126, GY - 3, GY - 1, 'T'); L.col(131, GY - 2, GY - 1, 'T');
  L.crab(124).crab(129);
  // kicker to a rail transfer
  L.kicker(135); L.hole(137, 141);
  L.row(137, 145, 9, '='); L.row(138, 144, 8, 'o', 2);
  L.row(148, 156, 7, '='); L.row(149, 155, 6, 'o', 2); L.gull(152, 4);
  // third bowl
  L.ground(160, 171, GY + 1); L.row(160, 171, GY, 'o'); L.crab(163).crab(168);
  // crate bridge with prizes
  L.row(175, 184, 9, 'B'); L.set(177, 9, '?').set(180, 9, '?').set(183, 9, '?').set(180, 5, '?');
  L.crab(179).crab(186);
  L.hole(189, 191);
  L.row(194, 203, 10, '='); L.row(195, 202, 9, 'o', 2); L.gull(199, 6);
  L.crab(206);
  for (let i = 0; i < 8; i++) L.col(209 + i, GY - 1 - i, GY - 1, 'B');
  return L.finish(224, 104, 229).start(3);
};

/* 1-3 Embarcadero (SF), 1-4 Love Park (Philly), 1-5 Burnside (Portland, boss) — DRAFT layouts. */
PP.LEVELS['skateboarding-03'] = () => PP.draftLevel(1103, { W: 240 });
PP.LEVELS['skateboarding-04'] = () => PP.draftLevel(1104, { W: 248 });
PP.LEVELS['skateboarding-05'] = () => PP.draftLevel(1105, { W: 300, boss: true });
})();
