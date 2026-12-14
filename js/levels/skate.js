/* World 1 — Skateboarding. Each level returns an authored PP.Level from left to right.
   `PP.LEVELS[id]` is read by worlds.js. */
(() => {
  const PP = window.PP,
    { GY } = PP.C;
  PP.LEVELS = PP.LEVELS || {};

  /* 0-0 Practice Pier — the tutorial (not one of the 20 counted levels; never scored or submitted).
   Stations left to right, one per prompt in engine.js PRACTICE_STEPS: roll · ollie a crate · hold for a
   3-high stack · kicker for a trick · rail · kicker for a two-trick combo · crab · flag. No holes: the only
   way to wipe out is the crab, and lives are not spent here. Columns of the crate and stack are mirrored in
   worlds.js PP.PRACTICE.level.marks for the step checks. */
  PP.LEVELS["practice-00"] = () => {
    const L = PP.Level(140);
    L.ground(0, 139);
    L.row(6, 10, 9, "o"); // roll
    L.set(14, GY - 1, "B");
    L.row(13, 15, 8, "o"); // ollie: one crate (a tap clears it)
    L.col(24, GY - 3, GY - 1, "B").col(25, GY - 3, GY - 1, "B");
    L.row(23, 26, 6, "o"); // hold: three high (a tap does not)
    L.kicker(34);
    L.row(37, 41, 5, "o"); // kickflip off the kicker, then land
    L.row(48, 57, 10, "=").row(49, 56, 9, "o", 2); // grind
    L.kicker(66);
    L.row(69, 75, 4, "o"); // two tricks in one jump
    L.crab(84); // stomp
    L.row(96, 104, 9, "o");
    L.checkC = 60;
    return L.finish(124, 60, 129);
  };

  /* 1-1 Sunset Boardwalk — the original Pier Pressure level, ported verbatim from v1. */
  PP.LEVELS["skateboarding-01"] = () => {
    const L = PP.Level(232);
    L.ground(0, 231);
    // warm-up
    L.row(7, 10, 9, "o");
    L.set(13, 9, "?");
    L.row(17, 21, 9, "B").set(18, 9, "?").set(20, 9, "?").set(19, 5, "?");
    L.crab(24);
    L.hole(28, 30).row(28, 30, 8, "o");
    // first rail
    L.row(33, 42, 10, "=").row(34, 41, 9, "o", 2);
    L.crab(45);
    L.kicker(47);
    L.row(51, 56, 6, "B").set(53, 6, "?").row(52, 55, 4, "o");
    L.crab(55);
    // crate stairs + rail bridge over the gap
    for (let i = 0; i < 4; i++) L.col(58 + i, GY - 1 - i, GY - 1, "B");
    L.hole(62, 66);
    L.row(62, 68, 9, "=").row(63, 67, 8, "o", 2);
    // crab alley + raised deck
    L.crab(72).crab(76).gull(82, 8);
    L.ground(85, 96, GY - 2);
    L.set(88, 7, "?")
      .set(89, 7, "B")
      .set(90, 7, "?")
      .set(91, 7, "B")
      .set(90, 3, "?");
    L.row(92, 95, 8, "o");
    L.crab(94);
    // kicker over the wide gap
    L.kicker(103);
    L.hole(105, 109);
    L.set(105, 8, "o")
      .set(106, 7, "o")
      .set(107, 6, "o")
      .set(108, 7, "o")
      .set(109, 8, "o");
    // rail transfer
    L.row(111, 119, 10, "=").row(112, 118, 9, "o", 2);
    L.row(122, 131, 8, "=").row(123, 129, 7, "o", 2);
    L.gull(117, 6).gull(132, 5);
    // trash bins
    L.col(137, GY - 2, GY - 1, "T").col(143, GY - 3, GY - 1, "T");
    L.crab(140).crab(146);
    L.kicker(149);
    L.hole(151, 155).row(152, 156, 4, "o");
    // crate bridge
    L.row(160, 168, 9, "B")
      .set(162, 9, "?")
      .set(165, 9, "?")
      .set(168, 9, "?")
      .set(165, 5, "?");
    L.crab(164).crab(171);
    // long rail
    L.row(174, 189, 10, "=").row(175, 188, 9, "o", 3);
    L.gull(181, 7).gull(188, 6);
    L.hole(192, 194);
    L.crab(197);
    // final stairs
    for (let i = 0; i < 8; i++) L.col(201 + i, GY - 1 - i, GY - 1, "B");
    return L.finish(216, 99, 221).start(3);
  };

  /* 1-2 Venice Beach — the skatepark on the sand. Snake run of bowls (dips), ledges, and
   the long boardwalk rail. Authored to play faster than 1-1. */
  PP.LEVELS["skateboarding-02"] = () => {
    const L = PP.Level(240);
    L.ground(0, 239);
    // boardwalk intro, ledge
    L.row(6, 9, 9, "o");
    L.row(12, 15, 9, "B").set(13, 9, "?").set(14, 5, "?");
    L.crab(18);
    // first "bowl": dip in the deck with coins along the lip
    L.ground(22, 29, GY + 1);
    L.row(22, 29, GY, "o");
    L.set(21, 9, "o");
    L.set(30, 9, "o");
    L.crab(26);
    // ledge grind
    L.row(33, 40, 10, "=");
    L.row(34, 39, 9, "o", 2);
    L.kicker(43);
    L.hole(45, 48);
    L.row(45, 48, 7, "o");
    // stacked ledges
    L.row(51, 53, 9, "B");
    L.row(54, 56, 8, "B");
    L.row(57, 59, 7, "B");
    L.set(58, 7, "?");
    L.row(52, 58, 5, "o", 2);
    L.gull(62, 7);
    // second bowl, deeper, with a crab patrol
    L.ground(65, 74, GY + 2);
    L.row(65, 74, GY + 1, "o");
    L.crab(69);
    L.crab(72);
    L.row(66, 73, 9, "="); // rail across the top of the bowl — grind it or drop in
    // raised deck with prize blocks
    L.ground(78, 90, GY - 2);
    L.set(81, 7, "?").set(82, 7, "B").set(83, 7, "?");
    L.row(85, 89, 8, "o");
    L.crab(87);
    L.gull(93, 6);
    // the long boardwalk rail
    L.row(96, 112, 10, "=");
    L.row(97, 111, 9, "o", 3);
    L.gull(104, 7);
    L.hole(114, 117);
    L.row(114, 117, 8, "o");
    // bin slalom
    L.col(121, GY - 2, GY - 1, "T");
    L.col(126, GY - 3, GY - 1, "T");
    L.col(131, GY - 2, GY - 1, "T");
    L.crab(124).crab(129);
    // kicker to a rail transfer
    L.kicker(135);
    L.hole(137, 141);
    L.row(137, 145, 9, "=");
    L.row(138, 144, 8, "o", 2);
    L.row(148, 156, 7, "=");
    L.row(149, 155, 6, "o", 2);
    L.gull(152, 4);
    // third bowl
    L.ground(160, 171, GY + 1);
    L.row(160, 171, GY, "o");
    L.crab(163).crab(168);
    // crate bridge with prizes
    L.row(175, 184, 9, "B");
    L.set(177, 9, "?").set(180, 9, "?").set(183, 9, "?").set(180, 5, "?");
    L.crab(179).crab(186);
    L.hole(189, 191);
    L.row(194, 203, 10, "=");
    L.row(195, 202, 9, "o", 2);
    L.gull(199, 6);
    L.crab(206);
    for (let i = 0; i < 8; i++) L.col(209 + i, GY - 1 - i, GY - 1, "B");
    return L.finish(224, 104, 229).start(3);
  };

  /* 1-3 Embarcadero — street-plaza ledges, the EMB fountain gap, and a transfer line toward the bay. */
  PP.LEVELS["skateboarding-03"] = () => {
    const L = PP.Level(240);
    L.ground(0, 239);
    L.zone("Ferry Building", 4);
    L.row(8, 11, 9, "o");
    L.row(15, 22, 9, "B").set(17, 9, "?").set(21, 9, "?");
    L.crab(26);
    L.zone("Embarcadero Ledge", 30);
    L.row(30, 44, 10, "=").row(31, 43, 9, "o", 3);
    L.row(49, 53, 8, "B").set(51, 8, "?");
    L.crab(58);
    L.gull(62, 6);
    L.kicker(67);
    L.feature("Fountain Gap", 67, 73, 350);
    L.hole(69, 73);
    L.row(69, 73, 6, "o", 1);
    L.zone("Hubba Landing", 78);
    L.row(78, 91, 9, "=").row(79, 90, 8, "o", 3);
    L.ground(96, 108, GY - 2);
    L.row(98, 101, 8, "B").set(100, 7, "?");
    L.crab(105);
    L.zone("Bay Bridge Run-Up", 112);
    L.kicker(112);
    L.feature("Bridge Gap", 112, 118, 500);
    L.hole(114, 118);
    L.row(114, 118, 5, "o");
    L.row(121, 130, 8, "=").row(122, 129, 7, "o", 2);
    L.gull(128, 5);
    L.col(136, GY - 2, GY - 1, "T");
    L.crab(141);
    L.col(146, GY - 3, GY - 1, "T");
    L.zone("Clocktower Line", 152);
    L.row(152, 160, 9, "B").set(154, 9, "?").set(158, 9, "?");
    L.row(164, 178, 10, "=").row(165, 177, 9, "o", 3);
    L.gull(172, 7);
    L.kicker(183);
    L.hole(185, 188);
    L.row(185, 188, 8, "o");
    L.crab(194);
    L.row(198, 204, 8, "=").row(199, 203, 7, "o");
    for (let i = 0; i < 8; i++) L.col(209 + i, GY - 1 - i, GY - 1, "B");
    return L.finish(224, 117, 229).start(3);
  };

  /* 1-4 Love Park — broad plaza ledges, a symmetrical fountain line, and granite stair transfers. */
  PP.LEVELS["skateboarding-04"] = () => {
    const L = PP.Level(248);
    L.ground(0, 247);
    L.zone("JFK Plaza", 3);
    L.row(8, 13, 9, "o");
    L.row(16, 22, 9, "B").row(25, 29, 8, "B").set(28, 8, "?");
    L.crab(33);
    L.zone("North Ledge", 38);
    L.row(38, 50, 10, "=").row(39, 49, 9, "o", 2);
    L.row(55, 61, 8, "B").set(58, 8, "?");
    L.gull(65, 6);
    L.ground(70, 80, GY + 1);
    L.row(70, 80, GY, "o");
    L.crab(75);
    L.zone("Granite Steps", 85);
    L.stairs(85, 5);
    L.row(92, 101, 7, "=").row(93, 100, 6, "o", 2);
    L.gull(99, 4);
    L.zone("LOVE Fountain", 108);
    L.kicker(108);
    L.feature("Fountain Gap", 108, 115, 600);
    L.hole(110, 115);
    L.row(110, 115, 5, "o");
    L.row(116, 124, 8, "=").row(117, 123, 7, "o", 2);
    L.row(129, 136, 9, "B").set(131, 9, "?").set(135, 9, "?");
    L.crab(141);
    L.ground(146, 158, GY - 2);
    L.row(148, 157, 8, "=");
    L.gull(153, 5);
    L.zone("South Ledge", 163);
    L.row(163, 178, 10, "=").row(164, 177, 9, "o", 3);
    L.col(183, GY - 2, GY - 1, "T");
    L.crab(188);
    L.col(193, GY - 3, GY - 1, "T");
    L.kicker(199);
    L.hole(201, 205);
    L.row(201, 205, 7, "o");
    L.row(208, 214, 8, "=").row(209, 213, 7, "o");
    L.gull(212, 5);
    for (let i = 0; i < 8; i++) L.col(217 + i, GY - 1 - i, GY - 1, "B");
    return L.finish(232, 121, 237).start(3);
  };

  /* 1-5 Burnside — the boss line beneath the bridge: bowls, concrete pillars, rails, and tight exits. */
  PP.LEVELS["skateboarding-05"] = () => {
    const L = PP.Level(300);
    L.ground(0, 299);
    L.zone("West Bowl", 4);
    L.ground(10, 22, GY + 1);
    L.row(10, 22, GY, "o");
    L.crab(18);
    L.row(27, 34, 10, "=");
    L.row(28, 33, 9, "o", 2);
    L.row(40, 47, 8, "B").set(43, 8, "?");
    L.gull(45, 5);
    L.zone("Bridge Pillars", 56);
    for (const c of [56, 72]) {
      L.col(c, GY - 3, GY - 1, "B");
      L.col(c + 1, GY - 3, GY - 1, "B");
    }
    L.row(59, 69, 8, "=").row(60, 68, 7, "o", 3);
    L.crab(66);
    L.kicker(79);
    L.feature("Pillar Gap", 79, 84, 500);
    L.hole(81, 84);
    L.row(81, 84, 6, "o");
    L.zone("Under Bridge Bowl", 89);
    L.ground(89, 104, GY + 2);
    L.row(89, 104, GY + 1, "o");
    L.crab(96);
    L.row(108, 120, 9, "=").row(109, 119, 8, "o", 3);
    L.gull(116, 6);
    L.stairs(126, 6);
    L.row(134, 143, 7, "=");
    L.row(135, 142, 6, "o", 2);
    L.zone("Concrete Spine", 148);
    L.row(148, 156, 9, "B").set(151, 9, "?").set(155, 9, "?");
    L.crab(162);
    L.kicker(169);
    L.feature("Spine Transfer", 169, 175, 700);
    L.hole(171, 175);
    L.row(171, 175, 5, "o");
    L.row(178, 189, 8, "=").row(179, 188, 7, "o", 3);
    L.ground(195, 210, GY - 2);
    L.row(197, 202, 7, "B").set(200, 7, "?");
    L.crab(208);
    L.zone("Final Pillar Line", 218);
    L.col(218, GY - 3, GY - 1, "B");
    L.col(226, GY - 3, GY - 1, "B");
    L.row(219, 225, 9, "=");
    L.kicker(233);
    L.hole(235, 239);
    L.row(235, 239, 7, "o");
    L.ground(245, 258, GY + 1);
    L.row(245, 258, GY, "o");
    L.crab(250).crab(258);
    L.zone("Burnside Exit", 263);
    L.row(263, 276, 10, "=").row(264, 275, 9, "o", 3);
    L.gull(270, 6);
    for (let i = 0; i < 8; i++) L.col(269 + i, GY - 1 - i, GY - 1, "B");
    return L.finish(284, 187, 289).start(3);
  };
})();
