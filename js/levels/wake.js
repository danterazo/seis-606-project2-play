/* World 5 — Wakeboarding. PENDING: spec.md lists five worlds including wakeboarding; Chris's
   storyline is four worlds ending at Virgin, Utah (Dante OK'd that order by text on 2026-11-07).
   Kept as a data slot so the decision is a one-line change in worlds.js, not a rewrite.
   Hidden from the menu unless PP.FLAGS.showPendingWorlds is true. */
(() => {
  const PP = window.PP,
    { GY } = PP.C;
  PP.LEVELS = PP.LEVELS || {};
  PP.LEVELS["wakeboarding-01"] = () => {
    const L = PP.Level(232);
    L.ground(0, 231);
    L.zone("Cable Start", 4);
    L.row(8, 14, 9, "o");
    L.row(19, 29, 10, "=").row(20, 28, 9, "o", 2);
    L.crab(34);
    L.kicker(42);
    L.hole(44, 48);
    L.row(44, 48, 7, "o");
    L.zone("Unit Park", 54);
    L.row(54, 62, 9, "B").set(57, 9, "?");
    L.gull(67, 6);
    L.row(72, 83, 8, "=").row(73, 82, 7, "o", 3);
    L.col(90, GY - 2, GY - 1, "T");
    L.crab(97);
    L.kicker(105);
    L.hole(107, 112);
    L.row(107, 112, 5, "o");
    L.zone("Cable Transfer", 118);
    L.row(118, 129, 10, "=").row(119, 128, 9, "o", 3);
    L.gull(126, 7);
    L.row(136, 144, 9, "B").set(139, 9, "?").set(143, 9, "?");
    L.kicker(152);
    L.hole(154, 158);
    L.row(154, 158, 6, "o");
    L.row(164, 176, 8, "=").row(165, 175, 7, "o", 2);
    L.crab(181);
    L.zone("Orlando Exit", 188);
    L.row(188, 197, 9, "B");
    for (let i = 0; i < 8; i++) L.col(201 + i, GY - 1 - i, GY - 1, "B");
    return L.finish(216, 121, 221).start(3);
  };
})();
