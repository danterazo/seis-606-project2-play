/* World 5 — Wakeboarding. PENDING: spec.md lists five worlds including wakeboarding; Chris's
   storyline is four worlds ending at Virgin, Utah (Dante OK'd that order by text on 2026-11-07).
   Kept as a data slot so the decision is a one-line change in worlds.js, not a rewrite.
   Hidden from the menu unless PP.FLAGS.showPendingWorlds is true. */
(() => {
const PP = window.PP;
PP.LEVELS = PP.LEVELS || {};
PP.LEVELS['wakeboarding-01'] = () => PP.draftLevel(5101, { W: 232 }); // Orlando cable park
})();
