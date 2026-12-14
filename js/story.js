/* Pier Pressure — storyline.
   Arc: ROOK, a nobody from the pier, chases the GOAT across four sports. Clear every level and
   the final drop at Virgin, Utah turns ROOK into the Golden Goat — a playable skin for New Game+.
   Text cards are short on purpose: the 400×240 screen fits ~5 lines of 8px type. */
(() => {
  const PP = window.PP;

  PP.STORY = {
    intro: [
      "They call you ROOK.",
      "Borrowed board. No sponsor. One pier.",
      "Somewhere out there is the GOAT —",
      "the Greatest Of All Time.",
      "Nobody becomes the GOAT. You get built into one.",
    ],
    worldIntro: {
      skateboarding: [
        "WORLD 1 · THE PIER",
        "Learn the board. Learn to fall.",
        "Five spots. One Shred Shack that",
        "does not know your name. Yet.",
        "",
        "New here? Choose Practice Pier above World 1.",
      ],
      surfing: [
        "WORLD 2 · THE WAVE",
        "Same board skills, rolling whitewater.",
        "Every wave runs left to right.",
        "Read the lip, clear the buoys,",
        "and hold a clean line.",
        "The controls stay consistent.",
      ],
      snowboarding: [
        "WORLD 3 · THE PEAK",
        "Thinner air, longer falls.",
        "From Tahoe to the Chugach.",
        "The GOAT has been here.",
        "",
        "Gravity pulls you downhill. Hold back to brake.",
      ],
      "mountain-biking": [
        "WORLD 4 · THE TRAIL",
        "Dirt, exposure, and the drop at",
        "Virgin, Utah that decides it.",
        "No one leaves Rampage the same.",
        "",
        "Same buttons, bike tricks. Hold back to brake.",
      ],
      wakeboarding: [
        "BONUS · THE LAKE",
        "Pending team decision.",
        "Playable for testing only.",
      ],
    },
    worldClear: {
      skateboarding: [
        "Burnside is yours.",
        "The Shred Shack hangs your photo.",
        "Time to get wet.",
      ],
      surfing: [
        "Nazaré did not break you.",
        "Legends say the GOAT rode it",
        "facing the lighthouse. So did you.",
      ],
      snowboarding: [
        "Alaska spines, cleared.",
        "The heli pilot nods once.",
        "One world left.",
      ],
      "mountain-biking": ["Rampage. Cleared."],
      wakeboarding: ["Lake session done."],
    },
    finale: [
      "You rolled off the last drop at Virgin",
      "and the dust did not settle.",
      "It turned gold.",
      "",
      "ROOK is gone.",
      "You are the GOAT.",
    ],
    goatUnlock: [
      "GOLDEN GOAT UNLOCKED",
      "Press G on the world map to switch skins.",
      "New Game+: every spot, as the GOAT.",
    ],
  };
})();
