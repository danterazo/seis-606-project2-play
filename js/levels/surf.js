/* World 2 — Surfing. "Mario on a wave." Same tiles and physics; the deck reads as whitewater,
   rails as supported metal, kickers as a low connected lip. Levels are authored left→right; the world manifest
   keeps every surf course left-to-right; the manifest still supports mirroring for future experiments. */
(() => {
  const PP = window.PP,
    { GY } = PP.C;
  PP.LEVELS = PP.LEVELS || {};

  /* 2-1 Waimea Bay (right). Big, open sections and tall lips — Waimea is about size, not technicality. */
  PP.LEVELS["surfing-01"] = () => {
    const L = PP.Level(236);
    L.ground(0, 235);
    L.row(6, 10, 9, "o");
    L.set(13, 9, "?");
    L.crab(17);
    // first lip: launch over a channel
    L.kicker(21);
    L.hole(23, 27);
    L.set(23, 8, "o")
      .set(24, 7, "o")
      .set(25, 6, "o")
      .set(26, 7, "o")
      .set(27, 8, "o");
    // foam line
    L.row(31, 40, 10, "=");
    L.row(32, 39, 9, "o", 2);
    L.gull(38, 7);
    // the jump rock: a tall stack to climb, prize on top
    L.stairs(44, 5);
    L.row(49, 51, GY - 5, "B");
    L.set(50, GY - 5, "?");
    L.set(50, GY - 9, "?");
    L.hole(52, 54);
    L.row(52, 54, 7, "o");
    L.crab(58);
    // whitewater shelf
    L.ground(61, 72, GY - 2);
    L.set(64, 7, "?").set(65, 7, "B").set(66, 7, "?");
    L.row(68, 71, 8, "o");
    L.crab(70);
    L.gull(75, 6);
    // double lip
    L.kicker(78);
    L.hole(80, 84);
    L.row(80, 84, 6, "o");
    L.kicker(88);
    L.hole(90, 94);
    L.row(90, 94, 5, "o");
    // long foam rail with a transfer
    L.row(98, 110, 10, "=");
    L.row(99, 109, 9, "o", 2);
    L.gull(104, 7);
    L.row(113, 121, 8, "=");
    L.row(114, 120, 7, "o", 2);
    L.crab(124).crab(128);
    // buoys
    L.col(132, GY - 2, GY - 1, "T");
    L.col(138, GY - 3, GY - 1, "T");
    L.crab(135);
    L.kicker(142);
    L.hole(144, 148);
    L.row(144, 148, 4, "o");
    // prize bridge
    L.row(152, 160, 9, "B");
    L.set(154, 9, "?").set(157, 9, "?").set(160, 9, "?").set(157, 5, "?");
    L.crab(156).crab(163);
    // closeout section: dense
    L.row(167, 181, 10, "=");
    L.row(168, 180, 9, "o", 3);
    L.gull(173, 7).gull(180, 6);
    L.hole(184, 186);
    L.crab(189).crab(193);
    L.row(196, 199, 9, "o");
    for (let i = 0; i < 8; i++) L.col(205 + i, GY - 1 - i, GY - 1, "B");
    return L.finish(220, 101, 225).start(3);
  };

  /* 2-2 Pipeline — a compact barrel line: low foam roof, tight exits, and two deep lips. */
  PP.LEVELS["surfing-02"] = () => {
    const L = PP.Level(236);
    L.ground(0, 235);
    L.zone("First Peak", 4);
    L.row(8, 13, 9, "o");
    L.crab(17);
    L.zone("Outer Barrel", 22);
    L.row(22, 48, 5, "B");
    L.row(25, 43, 10, "=");
    L.row(26, 42, 9, "o", 3);
    L.crab(32);
    L.gull(46, 7);
    L.kicker(54);
    L.feature("Barrel Lip", 54, 59, 400);
    L.hole(56, 59);
    L.row(56, 59, 6, "o");
    L.zone("Backdoor", 65);
    L.row(65, 72, 8, "=");
    L.row(66, 71, 7, "o", 2);
    L.col(78, GY - 2, GY - 1, "T");
    L.crab(84);
    L.col(90, GY - 3, GY - 1, "T");
    L.zone("Inside Barrel", 96);
    L.row(96, 120, 6, "B");
    L.row(99, 117, 10, "=");
    L.row(100, 116, 9, "o", 3);
    L.gull(111, 7);
    L.kicker(126);
    L.feature("Second Lip", 126, 132, 500);
    L.hole(128, 132);
    L.row(128, 132, 5, "o");
    L.row(135, 145, 8, "=").row(136, 144, 7, "o", 2);
    L.crab(151);
    L.row(156, 163, 9, "B").set(159, 9, "?");
    L.gull(168, 6);
    L.zone("Closeout", 174);
    L.kicker(174);
    L.hole(176, 181);
    L.row(176, 181, 7, "o");
    L.row(184, 196, 10, "=").row(185, 195, 9, "o", 3);
    L.crab(201);
    for (let i = 0; i < 8; i++) L.col(205 + i, GY - 1 - i, GY - 1, "B");
    return L.finish(220, 123, 225).start(3);
  };

  /* 2-3 The Wedge — short and direct, built around one oversized launch and a high-speed transfer. */
  PP.LEVELS["surfing-03"] = () => {
    const L = PP.Level(220);
    L.ground(0, 219);
    L.zone("Balboa Jetty", 4);
    L.row(8, 14, 9, "o");
    L.row(18, 25, 9, "B").set(21, 9, "?");
    L.crab(30);
    L.row(36, 45, 10, "=").row(37, 44, 9, "o", 2);
    L.stairs(52, 5);
    L.ground(57, 69, GY - 2);
    L.row(59, 67, 7, "o");
    L.gull(65, 5);
    L.zone("The Peak", 72);
    L.kicker(72);
    L.feature("Wedge Peak", 72, 80, 800);
    L.hole(75, 80);
    for (let c = 75; c <= 80; c++) L.set(c, 4, "o");
    L.ground(81, 98, GY - 2);
    L.row(83, 95, 8, "=").row(84, 94, 7, "o", 3);
    L.zone("Wedge Shoulder", 102);
    L.crab(91);
    L.hole(102, 105);
    L.row(102, 105, 7, "o");
    L.kicker(112);
    L.hole(114, 118);
    L.row(114, 118, 6, "o");
    L.row(124, 135, 10, "=").row(125, 134, 9, "o", 2);
    L.gull(132, 7);
    L.col(142, GY - 2, GY - 1, "T");
    L.crab(148);
    L.row(154, 164, 9, "B").set(157, 9, "?").set(162, 9, "?");
    L.row(169, 178, 8, "=").row(170, 177, 7, "o", 2);
    for (let i = 0; i < 8; i++) L.col(189 + i, GY - 1 - i, GY - 1, "B");
    return L.finish(204, 96, 209).start(3);
  };

  /* 2-4 Mavericks — long cold drop-ins, separated buoy sets, and two elevated cliff shelves. */
  PP.LEVELS["surfing-04"] = () => {
    const L = PP.Level(260);
    L.ground(0, 259);
    L.zone("Pillar Point", 4);
    L.row(8, 12, 9, "o");
    L.crab(17);
    L.stairs(22, 5);
    L.ground(27, 43, GY - 2);
    L.row(29, 41, 7, "o");
    L.gull(39, 5);
    L.zone("First Drop-In", 44);
    L.hole(44, 47);
    L.row(44, 47, 7, "o");
    L.row(51, 63, 10, "=").row(52, 62, 9, "o", 3);
    L.col(70, GY - 2, GY - 1, "T");
    L.crab(76);
    L.col(82, GY - 3, GY - 1, "T");
    L.zone("Mavericks Bowl", 89);
    L.kicker(89);
    L.feature("Cold-Water Gap", 89, 95, 500);
    L.hole(91, 95);
    L.row(91, 95, 5, "o");
    L.row(98, 110, 8, "=").row(99, 109, 7, "o", 3);
    L.gull(108, 5);
    L.row(116, 124, 9, "B").set(119, 9, "?");
    L.crab(130);
    L.stairs(136, 6);
    L.ground(142, 160, GY - 2);
    L.row(144, 158, 7, "o", 2);
    L.zone("Second Drop-In", 161);
    L.hole(161, 166);
    L.row(161, 166, 6, "o");
    L.kicker(173);
    L.hole(175, 179);
    L.row(175, 179, 5, "o");
    L.row(184, 197, 10, "=").row(185, 196, 9, "o", 3);
    L.gull(193, 7);
    L.col(204, GY - 2, GY - 1, "T");
    L.crab(210);
    L.col(216, GY - 3, GY - 1, "T");
    L.zone("Outside Sets", 222);
    L.row(222, 231, 9, "B").set(225, 9, "?").set(230, 9, "?");
    for (let i = 0; i < 8; i++) L.col(229 + i, GY - 1 - i, GY - 1, "B");
    return L.finish(244, 151, 249).start(3);
  };

  /* 2-5 Nazaré — the boss peaks: two broad build-ups, three massive lips, and a lighthouse finish. */
  PP.LEVELS["surfing-05"] = () => {
    const L = PP.Level(300);
    L.ground(0, 299);
    L.zone("Praia do Norte", 4);
    L.row(8, 14, 9, "o");
    L.crab(19);
    L.row(25, 34, 10, "=").row(26, 33, 9, "o", 2);
    L.gull(31, 7);
    L.kicker(42);
    L.feature("First Wave", 42, 47, 500);
    L.hole(44, 47);
    L.row(44, 47, 6, "o");
    L.ground(52, 63, GY - 2);
    L.row(54, 61, 7, "o");
    L.crab(60);
    L.zone("A-Frame Wall", 70);
    L.kicker(70);
    L.feature("A-Frame", 70, 77, 800);
    L.hole(72, 77);
    L.row(72, 77, 4, "o");
    L.row(80, 92, 8, "=").row(81, 91, 7, "o", 3);
    L.gull(88, 5);
    L.col(99, GY - 3, GY - 1, "T");
    L.crab(105);
    L.zone("Canyon Set", 113);
    L.kicker(113);
    L.feature("Canyon Wave", 113, 120, 700);
    L.hole(115, 120);
    for (let c = 115; c <= 120; c++) L.set(c, 5, "o");
    L.ground(123, 139, GY - 1);
    L.row(125, 137, 8, "=").row(126, 136, 7, "o", 3);
    L.stairs(146, 5);
    L.ground(151, 166, GY - 2);
    L.crab(158);
    L.gull(164, 5);
    L.zone("Big Wednesday", 174);
    L.kicker(174);
    L.feature("Big Wednesday", 174, 182, 900);
    L.hole(176, 182);
    L.row(176, 182, 4, "o");
    L.row(186, 201, 8, "=").row(187, 200, 7, "o", 3);
    L.col(208, GY - 3, GY - 1, "T");
    L.crab(214);
    L.col(220, GY - 3, GY - 1, "T");
    L.zone("Lighthouse Line", 229);
    L.kicker(229);
    L.feature("Fort Face", 229, 236, 800);
    L.hole(231, 236);
    L.row(231, 236, 5, "o");
    L.row(240, 252, 9, "=").row(241, 251, 8, "o", 3);
    L.gull(248, 6);
    L.crab(258);
    L.row(264, 273, 9, "B").set(267, 9, "?").set(272, 9, "?");
    for (let i = 0; i < 8; i++) L.col(269 + i, GY - 1 - i, GY - 1, "B");
    return L.finish(284, 173, 289).start(3);
  };
})();
