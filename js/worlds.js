/* Pier Pressure — world & level manifest.
   `id`s are the stable identifiers the backend contract (contract.md) expects in worldId / levelId.
   PROPOSED to Dante; change here and in contract.md together.

   Level fields:
     id        stable id (worldId-NN)
     name      display name          place   real-world spot the level is modeled on
     dir       +1 plays left→right, -1 plays right→left (the wave's direction)
     boss      longer, denser, closes the world
     landmarks background silhouettes: { type, at (0..1 from authored start to finish), ...opts }
               the renderer mirrors both position and artwork when dir is -1
     stage     the "PIER 1-1"-style label; HUD shows `world.short` + '-' + index
     draft     reserved unfinished layout; active authored levels should omit it */
(() => {
  const PP = window.PP;

  PP.WORLDS = [
    {
      id: "skateboarding",
      short: "PIER",
      name: "Skateboarding",
      theme: "skateboarding",
      order: 1,
      blurb:
        "Where it starts. A borrowed board, a pier, and a shop that does not know your name yet.",
      levels: [
        {
          id: "skateboarding-01",
          name: "Sunset Boardwalk",
          place: "Pier 1-1",
          dir: 1,
          landmarks: [
            { type: "ferris", at: 0.35 },
            { type: "ferris", at: 0.8 },
          ],
        },
        {
          id: "skateboarding-02",
          name: "Venice Beach",
          place: "Venice Skatepark, CA",
          dir: 1,
          landmarks: [
            { type: "tower", at: 0.15 },
            { type: "bowl", at: 0.45 },
            { type: "pier", at: 0.85 },
          ],
        },
        {
          id: "skateboarding-03",
          name: "Embarcadero",
          place: "EMB, San Francisco",
          dir: 1,
          landmarks: [
            { type: "bridge", at: 0.3, span: 2 },
            { type: "clocktower", at: 0.7 },
          ],
        },
        {
          id: "skateboarding-04",
          name: "Love Park",
          place: "JFK Plaza, Philadelphia",
          dir: 1,
          landmarks: [
            { type: "sign", at: 0.2, text: "LOVE" },
            { type: "clocktower", at: 0.6, tall: true },
          ],
        },
        {
          id: "skateboarding-05",
          name: "Burnside",
          place: "Burnside Skatepark, Portland",
          dir: 1,
          boss: true,
          landmarks: [
            { type: "bridge", at: 0.5, span: 3 },
            { type: "bowl", at: 0.25 },
            { type: "bowl", at: 0.75 },
          ],
        },
      ],
    },
    {
      id: "surfing",
      short: "WAVE",
      name: "Surfing",
      theme: "surfing",
      order: 2,
      blurb:
        "Same board skills on rolling whitewater. Every surf level runs left to right for a consistent control direction.",
      levels: [
        {
          id: "surfing-01",
          name: "Waimea Bay",
          place: "North Shore, Oʻahu",
          dir: 1,
          landmarks: [
            { type: "rock", at: 0.3 },
            { type: "tower", at: 0.6 },
            { type: "peak", at: 0.85, green: true },
          ],
        },
        {
          id: "surfing-02",
          name: "Pipeline",
          place: "Banzai Pipeline, Oʻahu",
          dir: 1,
          landmarks: [
            { type: "tower", at: 0.3 },
            { type: "peak", at: 0.7, green: true },
          ],
        },
        {
          id: "surfing-03",
          name: "The Wedge",
          place: "Newport Beach, CA",
          dir: 1,
          landmarks: [
            { type: "jetty", at: 0.1 },
            { type: "pier", at: 0.7 },
          ],
        },
        {
          id: "surfing-04",
          name: "Mavericks",
          place: "Pillar Point, Half Moon Bay, CA",
          dir: 1,
          landmarks: [
            { type: "cliff", at: 0.3 },
            { type: "radar", at: 0.32 },
            { type: "peak", at: 0.8 },
          ],
        },
        {
          id: "surfing-05",
          name: "Nazaré",
          place: "Praia do Norte, Portugal",
          dir: 1,
          boss: true,
          landmarks: [
            { type: "cliff", at: 0.55, tall: true },
            { type: "lighthouse", at: 0.57 },
            { type: "fort", at: 0.55 },
          ],
        },
      ],
    },
    {
      id: "snowboarding",
      short: "PEAK",
      name: "Snowboarding",
      theme: "snowboarding",
      order: 3,
      blurb: "Trade the wave for a ridgeline. Same tricks, thinner air.",
      levels: [
        {
          id: "snowboarding-01",
          name: "Heavenly",
          place: "High Roller Park, South Lake Tahoe",
          dir: 1,
          landmarks: [
            { type: "lake", at: 0.08 },
            { type: "peak", at: 0.3 },
            { type: "gondola", at: 0.6 },
            { type: "lake", at: 0.75 },
            { type: "tower", at: 0.93 },
          ],
        },
        {
          id: "snowboarding-02",
          name: "Olympic Valley",
          place: "Palisades Tahoe (formerly Squaw Valley), CA",
          dir: 1,
          landmarks: [
            { type: "peak", at: 0.04, tall: true },
            { type: "cliff", at: 0.32, tall: true },
            { type: "peak", at: 0.5, tall: true },
            { type: "tram", at: 0.72 },
            { type: "tower", at: 0.92 },
          ],
        },
        {
          id: "snowboarding-03",
          name: "Vail",
          place: "Back Bowls, Vail, CO",
          dir: 1,
          landmarks: [
            { type: "peak", at: 0.25 },
            { type: "peak", at: 0.5 },
            { type: "clocktower", at: 0.85 },
          ],
        },
        {
          id: "snowboarding-04",
          name: "Jackson Hole",
          place: "Rendezvous Mountain, Teton Village, WY",
          dir: 1,
          landmarks: [
            { type: "tram", at: 0.04, red: true },
            { type: "peak", at: 0.3, tall: true },
            { type: "cliff", at: 0.5, tall: true },
            { type: "peak", at: 0.75, tall: true },
            { type: "clocktower", at: 0.95 },
          ],
        },
        {
          id: "snowboarding-05",
          name: "Alaska",
          place: "Chugach Range, AK",
          dir: 1,
          boss: true,
          landmarks: [
            { type: "heli", at: 0.02, y: 38 },
            { type: "peak", at: 0.2, tall: true },
            { type: "peak", at: 0.45, tall: true },
            { type: "peak", at: 0.7, tall: true },
            { type: "heli", at: 0.97 },
          ],
        },
      ],
    },
    {
      id: "mountain-biking",
      short: "TRAIL",
      name: "Mountain Biking",
      theme: "mountain-biking",
      order: 4,
      blurb:
        "The last world. Dirt, exposure, and the drop that makes the GOAT.",
      levels: [
        {
          id: "mountain-biking-01",
          name: "Whistler",
          place: "Whistler Bike Park, BC",
          dir: 1,
          landmarks: [
            { type: "gondola", at: 0.35 },
            { type: "peak", at: 0.7, tall: true },
          ],
        },
        {
          id: "mountain-biking-02",
          name: "Moab",
          place: "Slickrock, Moab, UT",
          dir: 1,
          landmarks: [
            { type: "arch", at: 0.3 },
            { type: "mesa", at: 0.7 },
          ],
        },
        {
          id: "mountain-biking-03",
          name: "Fort William",
          place: "Nevis Range, Scotland",
          dir: 1,
          landmarks: [
            { type: "peak", at: 0.4, tall: true },
            { type: "gondola", at: 0.6 },
          ],
        },
        {
          id: "mountain-biking-04",
          name: "Leogang",
          place: "Saalfelden Leogang, Austria",
          dir: 1,
          landmarks: [
            { type: "peak", at: 0.3, tall: true },
            { type: "gondola", at: 0.65 },
          ],
        },
        {
          id: "mountain-biking-05",
          name: "Virgin",
          place: "Rampage site, Virgin, UT",
          dir: 1,
          boss: true,
          final: true,
          theme: "virgin",
          landmarks: [
            { type: "mesa", at: 0.15 },
            { type: "heli", at: 0.35 },
            { type: "cliff", at: 0.55, tall: true },
            { type: "tower", at: 0.9 },
            { type: "mesa", at: 0.85 },
          ],
        },
      ],
    },
    {
      id: "wakeboarding",
      short: "LAKE",
      name: "Wakeboarding",
      theme: "wakeboarding",
      order: 5,
      pending: true,
      blurb:
        "PENDING TEAM DECISION — listed in spec.md, not in the four-world storyline.",
      levels: [
        {
          id: "wakeboarding-01",
          name: "Orlando",
          place: "Cable park, Orlando, FL",
          dir: 1,
          landmarks: [
            { type: "cable", at: 0.3 },
            { type: "cable", at: 0.6 },
          ],
        },
      ],
    },
  ];

  PP.worldById = (id) => PP.WORLDS.find((w) => w.id === id);
  /* Practice Pier: the tutorial. Kept out of PP.WORLDS so it never counts toward progress, stars,
   the Golden Goat, or the leaderboard; PP.API.isActiveWorld() is false for 'practice', so it can't be sent. */
  PP.PRACTICE = (() => {
    const level = {
      id: "practice-00",
      name: "Practice Pier",
      place: "Pier 0",
      dir: 1,
      practice: true,
      marks: {
        crate: 14,
        stack: 24,
        trick: 46,
        grind: 60,
        combo: 82,
        stomp: 96,
      },
      landmarks: [{ type: "ferris", at: 0.6 }],
    };
    return {
      level,
      world: {
        id: "practice",
        short: "PRAC",
        name: "Practice Pier",
        theme: "skateboarding",
        order: 0,
        levels: [level],
      },
    };
  })();
  PP.levelById = (id) => {
    if (id === PP.PRACTICE.level.id) return PP.PRACTICE;
    for (const w of PP.WORLDS)
      for (const l of w.levels) if (l.id === id) return { world: w, level: l };
    return null;
  };
  PP.visibleWorlds = () =>
    PP.WORLDS.filter((w) => !w.pending || PP.FLAGS.showPendingWorlds);
  PP.worldComplete = (world, save) =>
    world.levels.every(
      (level) => save.levels[level.id] && save.levels[level.id].cleared,
    );
  PP.worldLocked = (world, save) => {
    if (PP.FLAGS.unlockAll) return false;
    const worlds = PP.visibleWorlds(),
      index = worlds.indexOf(world);
    return index > 0 && !PP.worldComplete(worlds[index - 1], save);
  };
  /* Build a level's runtime data: author function → mirror if dir<0 → attach manifest. */
  PP.buildLevel = (world, level) => {
    const fn = PP.LEVELS[level.id];
    if (!fn) throw new Error("No level builder for " + level.id);
    const data = PP.finishLevel(fn(), level.dir);
    data.dir = level.dir;
    data.meta = level;
    data.world = world;
    data.theme = PP.THEMES[level.theme || world.theme]; // a level may override its world's palette
    return data;
  };
})();
