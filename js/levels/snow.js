/* World 3 — Snowboarding. Height-map TRAIL levels: the ground is a continuous line of varying
   pitch (PP.Trail). Gravity pulls the rider by the gradient under him; benches are gentle, chutes
   are steep, drops are vertical faces. Every resort has an authored line. Snow vocabulary: Spine,
   Couloir, Cliff Drop, Road Gap, Step-Down onto packed-snow blocks, Step-Up, Hip. Gradients are
   rows per column: 0.15 ≈ 8°, 0.5 ≈ 27°, 1.0 = 45°. */
(() => {
  const PP = window.PP;
  PP.LEVELS = PP.LEVELS || {};

  /* 3-1 Heavenly — the PARK level. Sky Express and Ridge Run, then High Roller Park (55- and 65-foot
   booters, tire stacks, jib line, the pipe), the terraced South Shore Soldiers park, the Jackpot
   rail, then Gunbarrel's steep bumps to California Lodge. Rails return here because it is a park. */
  PP.LEVELS["snowboarding-01"] = () => {
    const T = PP.Trail(197, 40, 4);
    T.flat(6);
    T.zone("Sky Express", -4);
    T.zone("Ridge Run");
    T.run(12, 0.3); // ~17°, row 7.6
    T.zone("High Roller Park");
    T.run(4, 0.15);
    T.zone("Tire Stack");
    T.block(0, 1);
    T.block(3, 2);
    T.run(9, 0.15);
    T.kick();
    T.feature("55-Footer", 300, -1, 4);
    T.coins(0, 4, 5);
    T.gap(4);
    T.drop(1);
    T.run(5, 0.15);
    T.kick();
    T.feature("65-Footer", 400, -1, 5);
    T.coins(0, 5, 6);
    T.gap(5);
    T.drop(1);
    T.gull(2, 10);
    T.run(6, 0.15);
    T.zone("Down Rail");
    T.rail(1, 6);
    T.run(7, 0.25);
    T.zone("Flat Box");
    T.rail(0, 4, 2);
    T.coins(0, 4, 3);
    T.run(5, 0.1);
    T.zone("The Pipe");
    T.run(3, 0.35);
    T.coins(0, 3, 3);
    T.flat(3);
    T.run(3, -0.35);
    T.run(6, 0.15);
    T.crab(-2); // smooth halfpipe: in, ride, pop out
    T.zone("Soldiers Park");
    T.drop(1);
    T.rail(1, 4);
    T.run(6, 0.1);
    T.drop(1);
    T.zone("Tire Stack", 2);
    T.block(2, 1);
    T.run(6, 0.1);
    T.drop(1);
    T.rail(1, 4);
    T.run(9, 0.1);
    T.kick();
    T.feature("Soldiers Booter", 350, -1, 4);
    T.coins(0, 4, 5);
    T.gap(4);
    T.drop(1);
    T.run(8, 0.2);
    T.crab(-3);
    T.zone("Jackpot Rail");
    T.rail(1, 10);
    T.coins(2, 8, 3);
    T.gull(5, 6);
    T.flat(13);
    T.checkpoint();
    T.zone("Gunbarrel");
    T.run(8, 0.8);
    for (let i = 0; i < 2; i++) {
      T.run(2, 0.6);
      T.run(2, 0.1);
    }
    T.zone("Switchback Jib");
    T.rail(1, 5, 3);
    T.coins(1, 5, 4);
    T.gull(3, 7);
    for (let i = 0; i < 2; i++) {
      T.run(2, 0.55);
      T.run(2, -0.08);
    }
    T.zone("Gunbarrel Spine", 4);
    T.run(8, 0.82); // steep, optional rail line before the final hip
    T.kick();
    T.feature("Gunbarrel Hip", 250, -1, 3);
    T.coins(0, 3, 6);
    T.gap(3);
    T.run(6, 0.2);
    T.zone("California Lodge", 5);
    T.run(12, 0.12);
    T.crab(-10);
    T.hazard(-7, 1);
    return T.finish().start(2);
  };

  /* 3-2 Olympic Valley — Palisades Tahoe (formerly Squaw Valley). Granite Chief (bootpack summit, the
   Attic, cliffs) → the Palisades (Extra Chute, Main Chute, the Chimney — mandatory airs) → KT-22, the
   Mothership (Rock Garden, Chute 75, the Fingers, Moseley's) → Mountain Run into the village. */
  PP.LEVELS["snowboarding-02"] = () => {
    const T = PP.Trail(154, 46, 4);
    T.flat(6);
    T.zone("Granite Chief Peak", -4);
    T.zone("The Attic");
    for (let i = 0; i < 3; i++) {
      T.run(2, 0.5);
      T.run(2, 0.1);
    }
    T.run(3, 0.2);
    T.feature("Granite Chief Cliffs", 200, -1, 1);
    T.drop(3);
    T.bags(0, 1);
    T.run(7, 0.25);
    T.kick();
    T.feature("Granite Step-Down", 300, -1, 3);
    T.coins(0, 3, 6);
    T.gull(1, 10);
    T.gap(3);
    T.drop(4);
    T.bags(0, 2);
    T.run(8, 0.25);
    T.zone("Siberia Ridge");
    T.run(4, 0.18);
    T.coins(0, 4, 4);
    T.run(4, -0.08);
    T.zone("Siberia Wind Lip");
    T.run(4, 0.18);
    T.gull(-5, 5);
    T.zone("The Palisades");
    T.run(3, 0.1);
    T.feature("Extra Chute", 400, -1, 1);
    T.drop(5);
    T.bags(0, 2);
    T.run(5, 0.3);
    T.zone("Main Chute");
    T.run(6, 0.85);
    T.run(6, 0.2);
    T.crab(-3);
    T.zone("Chimney Entrance");
    T.run(2, 0.1);
    T.feature("The Chimney", 600, -1, 1);
    T.drop(6);
    T.bags(0, 1);
    T.run(2, 0.1);
    T.run(3, 0.9); // the slot
    T.checkpoint(1);
    T.zone("KT-22");
    T.run(2, 0.1);
    T.zone("Rock Garden");
    T.hazard(1, 2);
    T.hazard(4, 1);
    T.run(6, 0.15);
    T.zone("Chute 75");
    T.run(4, 0.9);
    T.run(4, 0.2);
    T.kick();
    T.feature("The Fingers", 350, -1, 4);
    T.coins(0, 4, 6);
    T.gull(2, 10);
    T.gap(4);
    T.run(8, 0.2);
    T.zone("Moseley's");
    T.run(3, 0.5);
    T.run(3, 0.1);
    T.crab(-1);
    T.run(6, 0.15);
    T.feature("Mountain Run", 100, -1, 1);
    T.drop(1);
    T.run(6, 0.1);
    T.zone("Olympic Valley", 8);
    T.crab(6);
    T.hazard(8, 1);
    for (let i = 0; i < 3; i++) {
      T.run(2, 0.32);
      T.run(2, -0.08);
    }
    T.crab(-3);
    return T.finish().start(2);
  };

  /* 3-3 Vail — broad Back Bowls rather than a terrain-park line: long fall-line faces, open rollers,
   snow-fence slaloms, a road gap, and a final village run-out. */
  PP.LEVELS["snowboarding-03"] = () => {
    const T = PP.Trail(187, 40, 4);
    T.flat(7);
    T.zone("Blue Sky Basin", -4);
    T.run(4, 0.2);
    T.run(3, -0.12);
    T.zone("Blue Sky Rollers", -1);
    T.coins(0, 4, 4);
    T.run(3, 0.35);
    T.run(4, 0.15);
    T.gull(-7, 5);
    T.zone("Champagne Glade");
    for (let i = 0; i < 4; i++) {
      T.run(2, 0.38);
      T.run(2, 0.06);
    }
    T.kick();
    T.feature("Glade Step-Down", 300, -1, 3);
    T.coins(0, 3, 5);
    T.gap(3);
    T.drop(1);
    T.run(8, 0.18);
    T.zone("China Bowl");
    T.run(16, 0.12);
    T.hazard(7, 1);
    T.crab(11);
    T.zone("Sun Down Bowl");
    T.run(5, 0.52);
    T.run(3, -0.18);
    T.zone("Sun Down Wall", 1);
    T.coins(0, 3, 5);
    T.run(3, 0.5);
    T.run(3, 0.35);
    T.gull(-6, 6);
    T.zone("Powder Apron");
    T.run(3, -0.12);
    T.coins(0, 3, 3);
    T.run(3, 0.12);
    T.hazard(-4, 2);
    T.crab(5);
    T.run(5, 0.2);
    T.kick();
    T.feature("Back Bowls Step-Up", 300, -1, 2);
    T.coins(0, 2, 4);
    T.gap(2);
    T.drop(-3);
    T.run(9, 0.15);
    T.checkpoint();
    T.zone("Horseshoe Bowl");
    for (let i = 0; i < 2; i++) {
      T.run(3, 0.34);
      T.run(3, -0.08);
    }
    T.rail(1, 4);
    T.coins(1, 4, 3);
    T.run(4, 0.12);
    T.zone("Siberia Bowl");
    T.run(4, 0.18);
    T.run(4, -0.08);
    T.coins(1, 4, 3);
    T.run(4, 0.22);
    T.run(2, 0.1);
    T.gull(-5, 4);
    T.zone("Cliff Line");
    T.run(3, 0.2);
    T.feature("Riva Cliff", 350, -1, 1);
    T.drop(4);
    T.bags(0, 2);
    T.run(8, 0.24);
    T.run(8, 0.18);
    T.hazard(3, 1);
    T.crab(6);
    T.kick();
    T.feature("Back Bowls Road Gap", 650, -1, 6);
    T.coins(0, 6, 6);
    T.pitCoin(3, 6);
    T.gap(6);
    T.drop(2);
    T.run(9, 0.2);
    T.zone("Vail Village", 5);
    T.run(2, 0.35);
    T.coins(0, 3, 3);
    T.run(2, -0.1);
    T.crab(-3);
    return T.finish().start(2);
  };

  /* 3-4 Jackson Hole — Rendezvous Mountain. Tram dock, Rendezvous Bowl, then Corbet's Couloir: a
   mandatory cornice air into a narrow steep slot that opens into the bowl, then the Hobacks' long
   fall-line to Teton Village. */
  PP.LEVELS["snowboarding-04"] = () => {
    const T = PP.Trail(173, 42, 4);
    T.flat(6);
    T.zone("Tram Dock", -4);
    T.zone("Rendezvous Bowl");
    for (let i = 0; i < 2; i++) {
      T.run(2, 0.5);
      T.run(2, 0.1);
    }
    T.run(5, 0.15);
    T.zone("Corbet's Couloir", -2);
    T.feature("Cornice Air", 500, -1, 1);
    T.drop(6);
    T.bags(0, 1);
    T.run(2, 0.2);
    T.run(6, 1.0); // the slot, 45°
    T.flat(6);
    T.hazard(2, 2);
    T.crab(5);
    T.kick();
    T.feature("Step-Down", 350, -1, 3);
    T.coins(0, 3, 6);
    T.gap(3);
    T.drop(4);
    T.bags(0, 2);
    T.run(8, 0.25);
    T.zone("Spine");
    T.run(11, 0.1);
    T.gull(-5, 4);
    T.run(3, 0.15);
    T.feature("Cliff Drop", 300, -1, 1);
    T.drop(4);
    T.bags(0, 2);
    T.run(8, 0.25);
    T.crab(-3);
    T.run(3, 0.15);
    T.kick();
    T.feature("Road Gap", 600, -1, 6);
    T.coins(0, 6, 7);
    T.gull(3, 12);
    T.gap(6);
    T.drop(2);
    T.run(8, 0.2);
    T.checkpoint(-8);
    T.zone("The Hobacks");
    T.run(3, 0.48);
    T.run(2, 0.08);
    T.coins(0, 3, 4);
    T.run(3, 0.42);
    T.run(2, 0.1);
    T.zone("Hobacks Roller", 1);
    T.run(3, 0.2);
    T.run(2, -0.08);
    T.gull(0, 7);
    T.run(6, 0.2);
    T.hazard(2, 2);
    T.crab(5);
    T.kick();
    T.feature("Step-Up", 250, -1, 2);
    T.coins(0, 2, 3);
    T.gap(2);
    T.drop(-3);
    T.run(8, 0.15);
    T.zone("Spine");
    T.run(3, 0.2);
    T.run(3, -0.1);
    T.coins(1, 3, 4);
    T.run(4, 0.17);
    T.crab(-5);
    T.zone("Couloir");
    T.run(4, 0.9);
    T.run(4, 0.2);
    T.kick();
    T.feature("Hip", 250, -1, 3);
    T.coins(0, 3, 6);
    T.gap(3);
    T.run(6, 0.15);
    T.zone("Teton Village", 7);
    T.run(4, 0.22);
    T.run(3, -0.1);
    T.coins(0, 3, 4);
    T.run(3, 0.25);
    T.run(2, 0.12);
    T.crab(-8);
    T.hazard(-2, 1);
    return T.finish().start(2);
  };

  /* 3-5 Alaska — Chugach spines, boss. Heli drop onto the summit (no gate, no checkpoint), spine
   walls, flutes, sluff and bergschrund gaps, out onto the glacier to the LZ. */
  PP.LEVELS["snowboarding-05"] = () => {
    const T = PP.Trail(211, 48, 4);
    T.flat(8);
    T.zone("Heli Drop", -7);
    T.zone("Spine Wall");
    T.run(4, 0.2);
    T.run(4, -0.1);
    T.coins(0, 4, 4);
    T.run(4, 0.25);
    T.gull(-6, 4);
    T.zone("Flutes");
    T.run(8, 0.9);
    T.run(5, 0.2);
    T.kick();
    T.feature("Step-Down", 400, -1, 3);
    T.coins(0, 3, 7);
    T.gap(3);
    T.drop(5);
    T.bags(0, 2);
    T.run(8, 0.3);
    T.zone("Spine");
    T.run(4, 0.2);
    T.run(4, -0.08);
    T.coins(1, 4, 4);
    T.run(4, 0.18);
    T.gull(-6, 5);
    T.run(3, 0.2);
    T.feature("Cliff Drop", 350, -1, 1);
    T.drop(5);
    T.bags(0, 2);
    T.run(7, 0.3);
    T.run(4, 0.2);
    T.kick();
    T.feature("Sluff Gap", 600, -1, 6);
    T.coins(0, 6, 7);
    T.pitCoin(3, 6);
    T.gull(3, 12);
    T.gap(6);
    T.drop(2);
    T.run(10, 0.25);
    T.run(8, 0.15);
    T.hazard(2, 2);
    T.hazard(6, 1);
    T.zone("Flutes");
    T.run(6, 0.9);
    T.zone("Spine");
    T.run(4, 0.22);
    T.run(3, -0.1);
    T.coins(1, 4, 5);
    T.run(5, 0.15);
    T.gull(-6, 4);
    T.run(4, 0.2);
    T.kick();
    T.feature("Bergschrund Gap", 800, -1, 7);
    T.coins(0, 7, 7);
    T.gull(3, 13);
    T.gap(7);
    T.drop(2);
    T.run(10, 0.25);
    T.run(6, 0.2);
    T.crab(-3);
    T.kick();
    T.feature("Step-Up", 300, -1, 2);
    T.coins(0, 2, 3);
    T.gap(2);
    T.drop(-3);
    T.run(8, 0.15);
    T.zone("Couloir");
    T.run(9, 0.95);
    T.run(4, 0.2);
    T.kick();
    T.feature("Hip", 250, -1, 3);
    T.coins(0, 3, 6);
    T.gap(3);
    T.run(8, 0.2);
    T.zone("Glacier Run-out");
    T.run(3, 0.15);
    T.feature("Run-Out Drop", 100, -1, 1);
    T.drop(1);
    T.run(4, 0.1);
    T.zone("LZ", 4);
    T.run(3, 0.2);
    T.run(3, -0.1);
    T.coins(0, 3, 4);
    T.run(4, 0.18);
    T.crab(-3);
    return T.finish().start(2, 4).noCheckpoint();
  };
})();
