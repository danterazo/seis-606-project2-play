/* World 4 — Mountain biking. Authored height-map TRAIL levels (PP.Trail): continuous pitched dirt,
   the bike is pulled by the gradient under it, and every course has a distinct downhill profile. */
(() => {
  const PP = window.PP;
  PP.LEVELS = PP.LEVELS || {};

  /* 4-1 Whistler — a rhythmic bike-park line: mellow rollers, tabletops, berm benches, and flow jumps. */
  PP.LEVELS["mountain-biking-01"] = () => {
    const T = PP.Trail(162, 36, 4);
    T.flat(7);
    T.zone("Top of the World", -4);
    for (let i = 0; i < 4; i++) {
      T.run(3, 0.34);
      T.run(3, -0.04);
      if (i === 1) {
        T.zone("Berm Double", 1);
        T.coins(0, 4, 4);
      }
      if (i === 2) T.gull(0, 7);
    } // linked berm rollers with an optional double line
    T.zone("Crank It Up");
    T.run(6, 0.12);
    T.kick();
    T.feature("Tabletop", 250, -1, 3);
    T.coins(0, 3, 4);
    T.gap(3);
    T.run(9, 0.16);
    T.flat(5);
    T.crab(2);
    T.hazard(-2, 1);
    T.run(5, 0.2);
    T.kick();
    T.feature("A-Line Step-Down", 350, -1, 3);
    T.coins(0, 3, 5);
    T.gap(3);
    T.drop(2);
    T.run(8, 0.2);
    T.zone("Berm Garden");
    T.run(4, 0.2);
    T.run(3, -0.1);
    T.coins(1, 4, 4);
    T.run(5, 0.18);
    T.crab(4);
    for (let i = 0; i < 3; i++) {
      T.run(2, i === 1 ? 0.55 : 0.42);
      T.run(3, i === 1 ? -0.06 : 0.05);
      if (i === 0) T.zone("Pump Chicane");
      if (i === 1) T.gull(0, 6);
    }
    T.kick();
    T.feature("Ninja Cougar Gap", 500, -1, 5);
    T.coins(0, 5, 6);
    T.gap(5);
    T.drop(1);
    T.run(9, 0.18);
    T.checkpoint(-7);
    T.zone("Crankworx Zone");
    T.run(8, 0.12);
    T.gull(-4, 6);
    T.run(4, 0.2);
    T.kick();
    T.feature("Dirt Merchant Hip", 350, -1, 3);
    T.coins(0, 3, 5);
    T.gap(3);
    T.run(8, 0.18);
    T.zone("Village Run-out", 6);
    for (let i = 0; i < 2; i++) {
      T.run(2, 0.28);
      T.run(2, -0.05);
    }
    T.crab(-5);
    T.hazard(-1, 1);
    return T.finish().start(2);
  };

  /* 4-2 Moab — slower technical sandstone: slab drops, short step-ups, and a broad canyon gap. */
  PP.LEVELS["mountain-biking-02"] = () => {
    const T = PP.Trail(148, 38, 4);
    T.flat(7);
    T.zone("Slickrock Shelf", -4);
    T.run(9, 0.22);
    T.hazard(-3, 1);
    T.feature("Shelf Drop", 150, -1, 1);
    T.drop(2);
    T.bags(0, 2);
    T.run(7, 0.18);
    T.kick();
    T.feature("Sandstone Step-Up", 300, -1, 2);
    T.coins(0, 2, 4);
    T.gap(2);
    T.drop(-3);
    T.run(9, 0.16);
    T.zone("Porcupine Rim");
    T.run(12, 0.1);
    T.crab(4);
    T.gull(-5, 5);
    T.run(5, 0.22);
    T.hazard(2, 2);
    T.crab(5);
    T.kick();
    T.feature("Mesa Step-Down", 400, -1, 3);
    T.coins(0, 3, 6);
    T.gap(3);
    T.drop(4);
    T.bags(0, 2);
    T.run(8, 0.22);
    T.zone("Arch Line");
    T.run(4, 0.22);
    T.run(3, -0.1);
    T.coins(1, 4, 3);
    T.run(3, 0.15);
    T.kick();
    T.feature("Canyon Overlook", 700, -1, 6);
    T.coins(0, 6, 7);
    T.gap(6);
    T.drop(2);
    T.zone("Canyon Recovery");
    T.run(4, 0.28);
    T.run(3, -0.12);
    T.coins(1, 3, 4);
    T.run(4, 0.25);
    T.checkpoint(-8);
    T.zone("Fins");
    for (let i = 0; i < 3; i++) {
      T.run(3, 0.5);
      T.run(2, -0.15);
    }
    T.run(4, 0.2);
    T.kick();
    T.feature("Needle Hip", 350, -1, 3);
    T.coins(0, 3, 5);
    T.gap(3);
    T.run(9, 0.16);
    T.zone("Slickrock Exit", 6);
    for (let i = 0; i < 2; i++) {
      T.run(2, 0.24);
      T.run(2, -0.05);
    }
    T.crab(-5);
    T.hazard(-2, 1);
    return T.finish().start(2);
  };

  /* 4-3 Fort William — a steep, rocky race track with mandatory drops and little flat recovery. */
  PP.LEVELS["mountain-biking-03"] = () => {
    const T = PP.Trail(137, 44, 4);
    T.flat(6);
    T.zone("Nevis Start", -4);
    T.run(10, 0.28);
    T.hazard(5, 2);
    T.crab(8);
    T.feature("Woodland Drop", 300, -1, 1);
    T.drop(4);
    T.bags(0, 2);
    T.run(7, 0.28);
    T.zone("Motorway");
    T.run(4, 0.25);
    T.run(3, -0.08);
    T.coins(0, 4, 4);
    T.run(5, 0.2);
    T.gull(-5, 5);
    for (let i = 0; i < 3; i++) {
      T.run(2, 0.7);
      T.run(3, 0.08);
      if (i === 1) {
        T.zone("Wet Roots");
        T.coins(0, 3, 4);
        T.gull(1, 7);
      }
    } // wet, steep rock sections
    T.run(5, 0.2);
    T.hazard(2, 2);
    T.hazard(4, 1);
    T.kick();
    T.feature("Rock Garden Step", 350, -1, 3);
    T.coins(0, 3, 6);
    T.gap(3);
    T.drop(3);
    T.bags(0, 2);
    T.run(8, 0.24);
    T.checkpoint();
    T.zone("Aonach Mor");
    T.run(4, 0.2);
    T.run(4, -0.06);
    T.zone("Rocky Traverse", 1);
    T.coins(1, 4, 4);
    T.run(6, 0.16);
    T.crab(6);
    T.run(4, 0.3);
    T.feature("Ben Nevis Drop", 650, -1, 1);
    T.drop(5);
    T.bags(0, 2);
    T.run(8, 0.25);
    T.kick();
    T.feature("Road Gap", 600, -1, 5);
    T.coins(0, 5, 7);
    T.gap(5);
    T.drop(2);
    T.run(10, 0.22);
    T.zone("Finish Chute");
    T.run(8, 0.55);
    T.run(4, -0.08);
    T.hazard(-2, 1);
    T.crab(-4);
    return T.finish().start(2);
  };

  /* 4-4 Leogang — a bike-park finale of repeated hips, tabletops, and a big final sender. */
  PP.LEVELS["mountain-biking-04"] = () => {
    const T = PP.Trail(149, 40, 4);
    T.flat(7);
    T.zone("Asitz Start", -4);
    T.run(8, 0.12);
    T.kick();
    T.feature("Opening Hip", 300, -1, 3);
    T.coins(0, 3, 5);
    T.gap(3);
    T.run(8, 0.18);
    T.kick();
    T.feature("Table One", 350, -1, 4);
    T.coins(0, 4, 5);
    T.gap(4);
    T.drop(1);
    T.run(8, 0.16);
    T.zone("Line One");
    T.run(4, 0.2);
    T.run(3, -0.08);
    T.run(3, 0.16);
    T.gull(-5, 6);
    for (let i = 0; i < 3; i++) {
      T.run(2, i === 1 ? 0.56 : 0.42);
      T.run(3, i === 1 ? -0.08 : 0.04);
      if (i === 1) {
        T.zone("Saalfelden Rhythm");
        T.coins(0, 4, 4);
      }
    }
    T.kick();
    T.feature("Table Two", 400, -1, 5);
    T.coins(0, 5, 6);
    T.gap(5);
    T.run(9, 0.18);
    T.checkpoint();
    T.zone("Mittertörl Wallride");
    T.run(4, 0.24);
    T.run(4, -0.1);
    T.coins(1, 4, 4);
    T.run(4, 0.14);
    T.hazard(5, 1);
    T.crab(8);
    T.run(4, 0.2);
    T.kick();
    T.feature("Alpine Step-Up", 300, -1, 2);
    T.coins(0, 2, 4);
    T.gap(2);
    T.drop(-3);
    T.run(9, 0.15);
    T.kick();
    T.feature("Hero Sender", 700, -1, 6);
    T.coins(0, 6, 7);
    T.gap(6);
    T.drop(2);
    T.run(10, 0.2);
    T.zone("Bikepark Finish", 5);
    for (let i = 0; i < 2; i++) {
      T.run(2, 0.36);
      T.run(2, -0.06);
    }
    T.crab(-5);
    T.hazard(-1, 1);
    return T.finish().start(2);
  };

  /* 4-5 Virgin, Utah — the final boss. One Rampage-style line, top to bottom:
   Start Hut → Ridgeline → Entrance Chute → Step-Down onto a sandbag wall → rollers → The Sender
   (big drop) → Canyon Gap → Step-Up → Ridgeline → Chute → Hip → Finish Corral. */
  PP.LEVELS["mountain-biking-05"] = () => {
    const T = PP.Trail(193, 44, 4);
    T.flat(8);
    T.zone("Start Hut", -6);
    T.zone("Ridgeline");
    T.run(12, 0.1);
    T.gull(-6, 4);
    T.zone("Entrance Chute");
    T.run(7, 0.9);
    T.run(5, 0.2);
    T.hazard(2, 2);
    T.kick();
    T.feature("Step-Down", 400, -1, 3);
    T.coins(0, 3, 7);
    T.gap(3);
    T.drop(6);
    T.bags(0, 2);
    T.run(8, 0.25);
    T.run(3, 0.32);
    T.run(3, -0.08);
    T.zone("Needle Rollers");
    T.coins(1, 4, 4);
    T.crab(-3);
    for (let i = 0; i < 2; i++) {
      T.run(2, 0.52);
      T.run(2, i ? 0.12 : -0.06);
    } // exposed rollers and compression
    T.zone("The Sender");
    T.run(4, 0.1);
    T.feature("The Sender", 600, -1, 1);
    T.drop(7);
    T.bags(0, 2);
    T.put("o", 3, 1);
    T.put("o", 5, 1);
    T.run(10, 0.2);
    T.run(8, 0.15);
    T.hazard(-5, 2);
    T.crab(6);
    T.run(4, 0.2);
    T.kick();
    T.feature("Canyon Gap", 800, -1, 7);
    T.coins(0, 7, 7);
    T.gull(3, 12);
    T.gap(7);
    T.drop(2);
    T.zone("Canyon Landing Roll");
    T.run(4, 0.32);
    T.run(3, -0.08);
    T.coins(1, 3, 4);
    T.run(5, 0.18);
    T.checkpoint(-10);
    T.run(8, 0.15);
    T.crab(2);
    T.crab(5);
    T.run(4, 0.2);
    T.kick();
    T.feature("Step-Up", 300, -1, 2);
    T.coins(0, 2, 3);
    T.gap(2);
    T.drop(-3);
    T.zone("Needle Ridge");
    T.run(4, 0.2);
    T.run(4, -0.1);
    T.coins(0, 3, 4);
    T.run(2, 0.18);
    T.zone("Ridgeline");
    T.run(4, 0.18);
    T.feature("Exposed Shelf", 250, -1, 1);
    T.drop(2);
    T.bags(0, 1);
    T.run(8, 0.12);
    T.crab(-6);
    T.zone("Chute");
    T.run(7, 0.85);
    T.run(4, 0.2);
    T.kick();
    T.feature("Hip", 250, -1, 3);
    T.coins(0, 3, 6);
    T.gap(3);
    T.run(10, 0.2);
    T.gull(-4, 6);
    T.run(4, 0.15);
    T.feature("Run-Out Drop", 100, -1, 1);
    T.drop(1);
    T.run(4, 0.1);
    T.zone("Finish Corral", 4);
    T.run(3, 0.15);
    T.crab(-3);
    T.hazard(-1, 1);
    return T.finish().start(2);
  };
})();
