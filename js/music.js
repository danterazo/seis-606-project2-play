/* Pier Pressure — procedural chiptune music. No audio files: every track is a tiny tracker score
   rendered live through Web Audio (pulse / triangle / saw voices + noise drums), the same way the
   v1 sound effects are made. One theme per world, varied per level (key, tempo, layers), plus the
   title theme and the Golden Goat ending.

   Score notation — every token is one 16th note, 16 tokens per bar, 4 bars per section string:
     c5  d#4  bb3   note (octave number required)      -   hold previous note     .   rest
     e4+g4+c5       several notes at once (stabs)
   Drum lanes are 16-char strings per bar ('x' = hit, '.' = rest); shorter strings tile.

   Self-wiring (see the hook at the bottom): adding the <script> tag is all the game needs.
   API (for the hook, the console, or an engine that wants direct control):
     PP.music.init(audioContext)           once, after the first user gesture
     PP.music.play(trackId, { variant })   switch track (cross-fades); same id+variant is a no-op
     PP.music.stop()                       fade out
     PP.music.setLayers(n)                 0..3 live arrangement density (menus 1, play 2, boss 3)
     PP.music.setTempoScale(k)             1 = score tempo (hurry-up uses 1.1)
     PP.music.setPaused(bool) / setEnabled(bool)
     PP.music.isEnabled() / now()          enabled state and { id, variant } currently sounding */
(() => {
  const PP = window.PP;
  const NOTE = { c: 0, d: 2, e: 4, f: 5, g: 7, a: 9, b: 11 };
  function midi(tok) {
    const m = /^([a-g])([#b]?)(-?\d)$/.exec(tok);
    if (!m) return null;
    return (
      12 * (+m[3] + 1) + NOTE[m[1]] + (m[2] === "#" ? 1 : m[2] === "b" ? -1 : 0)
    );
  }
  const hz = (m) => 440 * Math.pow(2, (m - 69) / 12);

  /* ---------- scores ---------- */
  const bar = (...bars) => bars.join(" "); // 4 bars → one 64-token string
  const rep = (s, n) => Array.from({ length: n }, () => s).join(" ");
  /* bass helpers: 8th-note walking lines per chord root */
  const walk8 = (r, a, b, c) =>
    `${r} . ${r} . ${a} . ${r} . ${b} . ${a} . ${c} . ${a} .`;
  const gallop = (r) =>
    `${r} ${r} ${r} . ${r} ${r} ${r} . ${r} ${r} ${r} . ${r} ${r} ${r} .`;
  const octave8 = (lo, hi) =>
    `${lo} . ${hi} . ${lo} . ${hi} . ${lo} . ${hi} . ${lo} . ${hi} .`;
  const stabs = (n) => `. . ${n} . . . ${n} . . . ${n} . . . ${n} .`; // ska upbeats
  const arp16 = (...n) => rep(n.join(" "), 16 / n.length);

  const D = {
    rock: {
      kick: "x..x..x.x..x..x.",
      snare: "....x.......x...",
      hat: "x.x.x.x.x.x.x.x.",
      ohat: "..............x.",
    },
    four: {
      kick: "x...x...x...x...",
      snare: "....x.......x...",
      hat: "..x...x...x...x.",
      ohat: "......x.......x.",
    },
    ska: {
      kick: "x.......x.......",
      snare: "....x.......x...",
      hat: "x.x.x.x.x.x.x.x.",
      ohat: "..x...x...x...x.",
    },
    drive: {
      kick: "x...x..xx...x...",
      snare: "....x.......x..x",
      hat: "xxxxxxxxxxxxxxxx",
      ohat: "..............x.",
    },
    soft: {
      kick: "x.......x.......",
      snare: "........x.......",
      hat: "....x.......x...",
      ohat: "",
    },
  };

  const TRACKS = {
    /* Title — "Pier Pressure" · C major · bouncy */
    title: {
      bpm: 132,
      swing: 0.18,
      drums: D.ska,
      order: "AABB",
      voices: {
        lead: ["pulse25", 0.05],
        bass: ["triangle", 0.07],
        stab: ["pulse50", 0.022],
        arp: ["pulse12", 0.02],
      },
      A: {
        lead: bar(
          "g4 - c5 - e5 - g5 - - - e5 - c5 - - -",
          "d5 - - - g4 - b4 - d5 - - - - - . .",
          "a4 - c5 - e5 - a5 - - - e5 - c5 - - -",
          "f5 - - - e5 - d5 - c5 - - - - - . .",
        ),
        bass: bar(
          walk8("c2", "g2", "e2", "a2"),
          walk8("g1", "d2", "b1", "f2"),
          walk8("a1", "e2", "c2", "g2"),
          walk8("f1", "c2", "a1", "d2"),
        ),
        stab: bar(
          stabs("e4+g4"),
          stabs("d4+g4"),
          stabs("c4+e4"),
          stabs("a3+c4"),
        ),
        arp: bar(
          arp16("c4", "e4", "g4", "c5"),
          arp16("b3", "d4", "g4", "b4"),
          arp16("a3", "c4", "e4", "a4"),
          arp16("a3", "c4", "f4", "a4"),
        ),
      },
      B: {
        lead: bar(
          "e5 - - - g5 - - - c6 - - - b5 - a5 -",
          "g5 - - - - - - - d5 - - - - - . .",
          "a5 - - - g5 - - - e5 - - - c5 - d5 -",
          "e5 - - - - - - - - - - - . . . .",
        ),
        bass: bar(
          walk8("c2", "g2", "e2", "a2"),
          walk8("g1", "d2", "b1", "f2"),
          walk8("a1", "e2", "c2", "g2"),
          walk8("g1", "d2", "b1", "g2"),
        ),
        stab: bar(
          stabs("e4+g4"),
          stabs("d4+g4"),
          stabs("c4+e4"),
          stabs("b3+d4"),
        ),
        arp: bar(
          arp16("c4", "e4", "g4", "c5"),
          arp16("b3", "d4", "g4", "b4"),
          arp16("a3", "c4", "e4", "a4"),
          arp16("b3", "d4", "g4", "b4"),
        ),
      },
    },

    /* Skateboarding — "Boardwalk Bounce" · C major · ska-punk upbeats */
    skateboarding: {
      bpm: 152,
      swing: 0.22,
      drums: D.ska,
      order: "AABA",
      voices: {
        lead: ["pulse25", 0.05],
        bass: ["triangle", 0.075],
        stab: ["pulse50", 0.024],
        arp: ["pulse12", 0.018],
      },
      A: {
        lead: bar(
          "e5 - g5 - c6 - - . g5 - e5 - d5 - c5 -",
          "e5 - - - c5 - d5 - e5 - - - - - . .",
          "f5 - a5 - c6 - - . a5 - f5 - e5 - d5 -",
          "d5 - - - b4 - c5 - d5 - - - g5 - - -",
        ),
        bass: bar(
          walk8("c2", "g2", "e2", "a2"),
          walk8("a1", "e2", "c2", "g2"),
          walk8("f1", "c2", "a1", "d2"),
          walk8("g1", "d2", "b1", "f2"),
        ),
        stab: bar(
          stabs("e4+g4"),
          stabs("c4+e4"),
          stabs("a3+c4+f4"),
          stabs("b3+d4"),
        ),
        arp: bar(
          arp16("c5", "e5", "g5", "e5"),
          arp16("a4", "c5", "e5", "c5"),
          arp16("a4", "c5", "f5", "c5"),
          arp16("b4", "d5", "g5", "d5"),
        ),
      },
      B: {
        lead: bar(
          "g5 - g5 - a5 - g5 - e5 - - - c5 - - -",
          "a5 - a5 - b5 - a5 - e5 - - - - - . .",
          "f5 - a5 - c6 - a5 - f5 - a5 - c6 - a5 -",
          "b5 - - - d6 - - - g5 - - - - - . .",
        ),
        bass: bar(
          walk8("c2", "g2", "e2", "g2"),
          walk8("a1", "e2", "c2", "e2"),
          walk8("f1", "c2", "a1", "c2"),
          walk8("g1", "d2", "b1", "d2"),
        ),
        stab: bar(
          stabs("e4+g4"),
          stabs("c4+e4"),
          stabs("a3+c4+f4"),
          stabs("b3+d4"),
        ),
        arp: bar(
          arp16("c5", "e5", "g5", "c6"),
          arp16("a4", "c5", "e5", "a5"),
          arp16("a4", "c5", "f5", "a5"),
          arp16("b4", "d5", "g5", "b5"),
        ),
      },
    },

    /* Surfing — "Pipeline Pull" · E minor · surf-rock gallop, tremolo lead */
    surfing: {
      bpm: 168,
      drums: D.rock,
      order: "AABB",
      tremolo: 11,
      voices: {
        lead: ["pulse50", 0.045],
        bass: ["triangle", 0.08],
        stab: ["pulse25", 0.02],
        arp: ["pulse12", 0.016],
      },
      A: {
        lead: bar(
          "e5 - - - g5 - f#5 - e5 - b4 - - - - -",
          "e5 - g5 - a5 - b5 - - - - - . . . .",
          "c6 - - - b5 - a5 - g5 - - - e5 - - -",
          "f#5 - - - a5 - - - d5 - - - - - . .",
        ),
        bass: bar(gallop("e2"), gallop("e2"), gallop("c2"), gallop("d2")),
        stab: bar(
          stabs("e4+g4+b4"),
          stabs("e4+g4+b4"),
          stabs("e4+g4+c5"),
          stabs("f#4+a4+d5"),
        ),
        arp: bar(
          arp16("e4", "g4", "b4", "e5"),
          arp16("e4", "g4", "b4", "e5"),
          arp16("c4", "e4", "g4", "c5"),
          arp16("d4", "f#4", "a4", "d5"),
        ),
      },
      B: {
        lead: bar(
          "a5 - - - c6 - b5 - a5 - e5 - - - - -",
          "a5 - c6 - d6 - e6 - - - - - . . . .",
          "d#6 - - - c#6 - b5 - a5 - - - f#5 - - -",
          "g5 - - - f#5 - - - e5 - - - - - - -",
        ),
        bass: bar(gallop("a1"), gallop("a1"), gallop("b1"), gallop("e2")),
        stab: bar(
          stabs("a4+c5+e5"),
          stabs("a4+c5+e5"),
          stabs("b4+d#5+f#5"),
          stabs("e4+g4+b4"),
        ),
        arp: bar(
          arp16("a4", "c5", "e5", "a5"),
          arp16("a4", "c5", "e5", "a5"),
          arp16("b4", "d#5", "f#5", "a5"),
          arp16("e4", "g4", "b4", "e5"),
        ),
      },
    },

    /* Snowboarding — "Powder Line" · D major · driving synth-pop, echoing lead, wide arps */
    snowboarding: {
      bpm: 142,
      drums: D.four,
      order: "AABB",
      delay: 0.75,
      voices: {
        lead: ["pulse50", 0.045],
        bass: ["pulse25", 0.06],
        stab: ["pulse50", 0.016],
        arp: ["pulse12", 0.026],
      },
      A: {
        lead: bar(
          "f#5 - - - - - a5 - - - - - d6 - - -",
          "c#6 - - - - - - - a5 - - - - - - -",
          "b5 - - - - - d6 - - - - - f#6 - - -",
          "e6 - - - d6 - - - b5 - - - a5 - - -",
        ),
        bass: bar(
          octave8("d2", "d3"),
          octave8("a1", "a2"),
          octave8("b1", "b2"),
          octave8("g1", "g2"),
        ),
        stab: bar(
          stabs("f#4+a4"),
          stabs("e4+a4"),
          stabs("d4+f#4"),
          stabs("d4+g4"),
        ),
        arp: bar(
          arp16("d4", "f#4", "a4", "d5", "f#5", "d5", "a4", "f#4"),
          arp16("a3", "c#4", "e4", "a4", "c#5", "a4", "e4", "c#4"),
          arp16("b3", "d4", "f#4", "b4", "d5", "b4", "f#4", "d4"),
          arp16("g3", "b3", "d4", "g4", "b4", "g4", "d4", "b3"),
        ),
      },
      B: {
        lead: bar(
          "a5 - b5 - d6 - - - - - b5 - a5 - f#5 -",
          "e5 - - - - - - - a5 - - - - - - -",
          "d6 - - - - - - - b5 - - - d6 - - -",
          "a5 - - - b5 - - - - - - - . . . .",
        ),
        bass: bar(
          octave8("d2", "d3"),
          octave8("a1", "a2"),
          octave8("b1", "b2"),
          octave8("g1", "g2"),
        ),
        stab: bar(
          stabs("f#4+a4"),
          stabs("e4+a4"),
          stabs("d4+f#4"),
          stabs("d4+g4"),
        ),
        arp: bar(
          arp16("d5", "a4", "f#4", "d4", "f#4", "a4", "d5", "f#5"),
          arp16("a4", "e4", "c#4", "a3", "c#4", "e4", "a4", "c#5"),
          arp16("b4", "f#4", "d4", "b3", "d4", "f#4", "b4", "d5"),
          arp16("g4", "d4", "b3", "g3", "b3", "d4", "g4", "b4"),
        ),
      },
    },

    /* Mountain biking — "Rampage" · E dorian · heavy saw bass, power-riff lead */
    "mountain-biking": {
      bpm: 160,
      drums: D.drive,
      order: "AABB",
      voices: {
        lead: ["pulse50", 0.05],
        bass: ["sawtooth", 0.045],
        stab: ["pulse25", 0.02],
        arp: ["pulse12", 0.016],
      },
      A: {
        lead: bar(
          "e5 - - - - - g5 - e5 - - - d5 - e5 -",
          "b4 - d5 - e5 - - - - - - - . . . .",
          "g5 - - - - - a5 - g5 - - - f#5 - g5 -",
          "a5 - - - - - - - c#6 - - - e6 - - -",
        ),
        bass: bar(
          "e2 . e2 e2 e2 . e2 g2 e2 . e2 e2 d2 . d2 e2",
          "e2 . e2 e2 e2 . e2 g2 e2 . e2 e2 b1 . d2 e2",
          "g2 . g2 g2 g2 . g2 b2 g2 . g2 g2 f#2 . f#2 g2",
          "a2 . a2 a2 a2 . a2 c#3 a2 . a2 a2 g2 . g2 a2",
        ),
        stab: bar(
          stabs("e4+b4"),
          stabs("e4+b4"),
          stabs("g4+d5"),
          stabs("a4+e5"),
        ),
        arp: bar(
          arp16("e4", "g4", "b4", "d5"),
          arp16("e4", "g4", "b4", "d5"),
          arp16("g4", "b4", "d5", "g5"),
          arp16("a4", "c#5", "e5", "g5"),
        ),
      },
      B: {
        lead: bar(
          "c6 - - - b5 - c6 - d6 - - - - - . .",
          "d6 - - - c#6 - d6 - e6 - - - - - . .",
          "g6 - - - f#6 - e6 - d6 - - - b5 - - -",
          "e5 - - - - - - - - - - - . . . .",
        ),
        bass: bar(
          "c2 . c2 c2 c2 . c2 e2 c2 . c2 c2 b1 . b1 c2",
          "d2 . d2 d2 d2 . d2 f#2 d2 . d2 d2 c#2 . c#2 d2",
          "e2 . e2 e2 e2 . e2 g2 e2 . e2 e2 d2 . d2 e2",
          "e2 . e2 e2 e2 . e2 g2 e2 . e2 e2 b1 . b1 e1",
        ),
        stab: bar(
          stabs("c4+g4"),
          stabs("d4+a4"),
          stabs("e4+b4"),
          stabs("e4+b4"),
        ),
        arp: bar(
          arp16("c4", "e4", "g4", "c5"),
          arp16("d4", "f#4", "a4", "d5"),
          arp16("e4", "g4", "b4", "e5"),
          arp16("e4", "g4", "b4", "e5"),
        ),
      },
    },

    /* Wakeboarding (reserved world) — reuses the surf score a step down until it gets its own */
    wakeboarding: { alias: "surfing", shift: -2 },

    /* Practice Pier (tutorial) — the skate theme */
    practice: { alias: "skateboarding", shift: 0 },

    /* Golden Goat ending — "Golden" · C major · slow, wide, triumphant */
    goat: {
      bpm: 96,
      drums: D.soft,
      order: "AB",
      delay: 0.5,
      voices: {
        lead: ["triangle", 0.07],
        bass: ["triangle", 0.07],
        stab: ["pulse25", 0.02],
        arp: ["pulse12", 0.03],
      },
      A: {
        lead: bar(
          "c5 - - - e5 - - - g5 - - - - - - -",
          "a5 - - - - - - - f5 - - - - - - -",
          "e5 - - - g5 - - - c6 - - - - - - -",
          "b5 - - - - - - - g5 - - - - - - -",
        ),
        bass: bar(
          octave8("c2", "c3"),
          octave8("f1", "f2"),
          octave8("a1", "a2"),
          octave8("g1", "g2"),
        ),
        stab: bar(
          stabs("e4+g4+c5"),
          stabs("f4+a4+c5"),
          stabs("e4+a4+c5"),
          stabs("d4+g4+b4"),
        ),
        arp: bar(
          arp16("c4", "e4", "g4", "c5", "e5", "c5", "g4", "e4"),
          arp16("f3", "a3", "c4", "f4", "a4", "f4", "c4", "a3"),
          arp16("a3", "c4", "e4", "a4", "c5", "a4", "e4", "c4"),
          arp16("g3", "b3", "d4", "g4", "b4", "g4", "d4", "b3"),
        ),
      },
      B: {
        lead: bar(
          "e5 - - - g5 - - - c6 - - - d6 - - -",
          "e6 - - - - - - - c6 - - - - - - -",
          "a5 - - - g5 - - - e5 - - - g5 - - -",
          "c6 - - - - - - - - - - - - - - -",
        ),
        bass: bar(
          octave8("c2", "c3"),
          octave8("f1", "f2"),
          octave8("a1", "a2"),
          octave8("c2", "c3"),
        ),
        stab: bar(
          stabs("e4+g4+c5"),
          stabs("f4+a4+c5"),
          stabs("e4+a4+c5"),
          stabs("e4+g4+c5"),
        ),
        arp: bar(
          arp16("c4", "e4", "g4", "c5", "e5", "c5", "g4", "e4"),
          arp16("f3", "a3", "c4", "f4", "a4", "f4", "c4", "a3"),
          arp16("a3", "c4", "e4", "a4", "c5", "a4", "e4", "c4"),
          arp16("c4", "e4", "g4", "c5", "e5", "c5", "g4", "e4"),
        ),
      },
    },
  };

  /* Per-level variants: index within the world → key shift (semitones), tempo bump, arrangement floor.
   Level 1 plays the theme straight; later levels brighten and speed up; the boss gets the full kit. */
  const VARIANT = [
    { shift: 0, bpm: 0, floor: 0 },
    { shift: 2, bpm: 3, floor: 1 },
    { shift: -2, bpm: 6, floor: 1 },
    { shift: 3, bpm: 9, floor: 2 },
    { shift: 5, bpm: 14, floor: 3 },
  ];

  /* ---------- compile a score into step events ---------- */
  function parseVoice(str) {
    const toks = str.trim().split(/\s+/),
      ev = [];
    for (let i = 0; i < toks.length; i++) {
      const t = toks[i];
      if (t === "." || t === "-") continue;
      let len = 1;
      while (i + len < toks.length && toks[i + len] === "-") len++;
      const notes = t
        .split("+")
        .map(midi)
        .filter((n) => n !== null);
      if (notes.length) ev.push({ step: i, notes, len });
    }
    return { ev, steps: toks.length };
  }
  function parseDrum(str, total) {
    const hits = [];
    if (!str) return hits;
    for (let i = 0; i < total; i++)
      if (str[i % str.length] === "x") hits.push(i);
    return hits;
  }
  const compiled = {};
  function compile(id) {
    if (compiled[id]) return compiled[id];
    let T = TRACKS[id],
      shift = 0;
    if (T && T.alias) {
      shift = T.shift || 0;
      T = TRACKS[T.alias];
    }
    if (!T) return null;
    const secs = T.order.split(""),
      voices = {},
      offsets = [];
    let total = 0;
    for (const s of secs) {
      offsets.push(total);
      total += parseVoice(T[s].lead).steps;
    }
    for (const v of Object.keys(T.voices)) {
      const ev = [];
      secs.forEach((s, i) => {
        const src = T[s][v];
        if (!src) return;
        for (const e of parseVoice(src).ev)
          ev.push({
            step: e.step + offsets[i],
            notes: e.notes.map((n) => n + shift),
            len: e.len,
          });
      });
      ev.sort((a, b) => a.step - b.step);
      voices[v] = { ev, wave: T.voices[v][0], vol: T.voices[v][1] };
    }
    const drums = {};
    for (const k of ["kick", "snare", "hat", "ohat"])
      drums[k] = parseDrum(T.drums[k], total);
    return (compiled[id] = {
      id,
      bpm: T.bpm,
      swing: T.swing || 0,
      tremolo: T.tremolo || 0,
      delay: T.delay || 0,
      total,
      voices,
      drums,
    });
  }

  /* ---------- synth ---------- */
  let ac = null,
    out = null,
    bus = null,
    delay = null,
    noise = null,
    enabled = true,
    paused = false,
    ducked = false,
    duckTimer = 0,
    hidden = false;
  const waves = {};
  function pulse(duty) {
    if (waves[duty]) return waves[duty];
    const N = 32,
      re = new Float32Array(N),
      im = new Float32Array(N);
    for (let n = 1; n < N; n++) {
      re[n] = (2 / (n * Math.PI)) * Math.sin(n * Math.PI * duty);
    }
    return (waves[duty] = ac.createPeriodicWave(re, im, {
      disableNormalization: false,
    }));
  }
  function osc(wave) {
    const o = ac.createOscillator();
    if (wave === "pulse25") o.setPeriodicWave(pulse(0.25));
    else if (wave === "pulse12") o.setPeriodicWave(pulse(0.125));
    else if (wave === "pulse50") o.type = "square";
    else o.type = wave;
    return o;
  }
  function noteOn(wave, freq, t, dur, vol, dest, trem) {
    const o = osc(wave),
      g = ac.createGain(),
      a = 0.004,
      rel = Math.min(0.08, dur * 0.4);
    o.frequency.setValueAtTime(freq, t);
    g.gain.setValueAtTime(0.0001, t);
    g.gain.linearRampToValueAtTime(vol, t + a);
    g.gain.setValueAtTime(vol, t + dur - rel);
    g.gain.exponentialRampToValueAtTime(0.0001, t + dur);
    if (trem) {
      const l = ac.createOscillator(),
        lg = ac.createGain();
      l.frequency.value = trem;
      lg.gain.value = vol * 0.45;
      l.connect(lg).connect(g.gain);
      l.start(t);
      l.stop(t + dur + 0.02);
    }
    o.connect(g).connect(dest);
    o.start(t);
    o.stop(t + dur + 0.02);
  }
  function drum(kind, t, vol) {
    if (kind === "kick") {
      const o = ac.createOscillator(),
        g = ac.createGain();
      o.type = "sine";
      o.frequency.setValueAtTime(160, t);
      o.frequency.exponentialRampToValueAtTime(42, t + 0.12);
      g.gain.setValueAtTime(vol, t);
      g.gain.exponentialRampToValueAtTime(0.0001, t + 0.16);
      o.connect(g).connect(bus);
      o.start(t);
      o.stop(t + 0.18);
      return;
    }
    const s = ac.createBufferSource(),
      f = ac.createBiquadFilter(),
      g = ac.createGain();
    s.buffer = noise;
    const dur = kind === "snare" ? 0.11 : kind === "ohat" ? 0.16 : 0.035;
    f.type = kind === "snare" ? "bandpass" : "highpass";
    f.frequency.value = kind === "snare" ? 1900 : 7500;
    f.Q.value = kind === "snare" ? 0.8 : 1;
    g.gain.setValueAtTime(vol, t);
    g.gain.exponentialRampToValueAtTime(0.0001, t + dur);
    s.connect(f).connect(g).connect(bus);
    s.start(t);
    s.stop(t + dur + 0.02);
    if (kind === "snare") {
      const o = ac.createOscillator(),
        og = ac.createGain();
      o.type = "triangle";
      o.frequency.setValueAtTime(190, t);
      o.frequency.exponentialRampToValueAtTime(120, t + 0.08);
      og.gain.setValueAtTime(vol * 0.9, t);
      og.gain.exponentialRampToValueAtTime(0.0001, t + 0.09);
      o.connect(og).connect(bus);
      o.start(t);
      o.stop(t + 0.1);
    }
  }

  /* ---------- sequencer ---------- */
  const S = {
    track: null,
    id: null,
    variant: 0,
    step: 0,
    next: 0,
    layers: 1,
    tempo: 1,
    timer: null,
    bpmAdd: 0,
    shift: 0,
  };
  const LOOK = 0.14;
  function stepLen() {
    return 60 / ((S.track.bpm + S.bpmAdd) * S.tempo) / 4;
  }
  function scheduleStep(i, t) {
    const T = S.track,
      sl = stepLen(),
      L = Math.max(S.layers, 0),
      dry = bus,
      wet = delay ? delay.input : bus;
    for (const name of ["bass", "lead", "stab", "arp"]) {
      const v = T.voices[name];
      if (!v) continue;
      if (name === "stab" && L < 1) continue;
      if (name === "arp" && L < 2) continue;
      for (const e of v.ev) {
        if (e.step < i) continue;
        if (e.step > i) break;
        const dur = Math.max(sl * 0.9, sl * e.len - 0.01),
          dest = name === "lead" && T.delay ? wet : dry;
        for (const n of e.notes) {
          noteOn(
            v.wave,
            hz(n + S.shift),
            t,
            dur,
            v.vol,
            dest,
            name === "lead" ? T.tremolo : 0,
          );
          if (name === "lead" && L >= 3)
            noteOn(v.wave, hz(n + S.shift - 12), t, dur, v.vol * 0.5, dry, 0); // boss: fat octave double
        }
      }
    }
    const d = T.drums,
      acc = i % 4 === 0 ? 1 : 0.7;
    if (d.kick.includes(i)) drum("kick", t, 0.16);
    if (d.snare.includes(i)) drum("snare", t, 0.07);
    if (L >= 1 && d.hat.includes(i)) drum("hat", t, 0.022 * acc);
    if (L >= 2 && d.ohat.includes(i)) drum("ohat", t, 0.02);
  }
  function tickScheduler() {
    if (!ac || !S.track) return;
    if (paused || hidden || !enabled) {
      S.next = ac.currentTime + 0.05;
      return;
    }
    if (S.next < ac.currentTime) S.next = ac.currentTime + 0.05;
    while (S.next < ac.currentTime + LOOK) {
      const sl = stepLen(),
        swing = S.step % 2 ? S.track.swing * sl * 0.5 : 0;
      scheduleStep(S.step, S.next + swing);
      S.step = (S.step + 1) % S.track.total;
      S.next += sl;
    }
  }
  function fadeGain(g, to, dt) {
    g.cancelScheduledValues(ac.currentTime);
    g.setValueAtTime(Math.max(g.value, 0.0001), ac.currentTime);
    g.exponentialRampToValueAtTime(Math.max(to, 0.0001), ac.currentTime + dt);
  }
  function fadeBus(to, dt) {
    if (bus) fadeGain(bus.gain, to, dt);
  }
  function syncBusGain(dt = 0.1) {
    if (ac && bus && S.track)
      fadeBus(paused || !enabled ? 0.0001 : ducked ? 0.18 : 1, dt);
  }
  const MASTER = 0.9;

  PP.music = {
    init(ctx) {
      if (ac || !ctx) return;
      ac = ctx;
      out = ac.createGain();
      out.gain.value = enabled ? MASTER : 0.0001;
      out.connect(ac.destination);
      bus = ac.createGain();
      bus.gain.value = 0.0001;
      bus.connect(out);
      noise = ac.createBuffer(1, ac.sampleRate, ac.sampleRate);
      const ch = noise.getChannelData(0);
      for (let i = 0; i < ch.length; i++) ch[i] = Math.random() * 2 - 1;
      const dl = ac.createDelay(1),
        fb = ac.createGain(),
        tone = ac.createBiquadFilter(),
        inp = ac.createGain();
      tone.type = "lowpass";
      tone.frequency.value = 2600;
      fb.gain.value = 0.32;
      inp.connect(bus);
      inp.connect(dl);
      dl.connect(tone).connect(fb).connect(dl);
      fb.connect(bus);
      delay = { input: inp, node: dl };
      document.addEventListener("visibilitychange", () => {
        hidden = document.hidden;
        if (!hidden) {
          if (enabled && ac.state === "suspended")
            ac.resume().catch((error) =>
              console.error(
                "[pier-pressure] music could not resume after visibility change",
                error,
              ),
            );
          syncBusGain();
        }
      });
      if (!S.timer) S.timer = setInterval(tickScheduler, 40);
    },
    play(id, opts = {}) {
      if (!ac) return;
      const variant = opts.variant | 0;
      if (S.id === id && S.variant === variant && S.track) return;
      const T = compile(id);
      if (!T) {
        this.stop();
        return;
      }
      const V = VARIANT[Math.min(variant, VARIANT.length - 1)];
      S.track = T;
      S.id = id;
      S.variant = variant;
      S.shift = V.shift;
      S.bpmAdd = V.bpm;
      S.floor = V.floor;
      S.step = 0;
      S.next = ac.currentTime + 0.08;
      S.tempo = 1;
      if (delay) delay.node.delayTime.value = T.delay ? stepLen() * 3 : 0.001; // dotted-8th echo, tempo-synced
      syncBusGain(0.12);
    },
    stop() {
      if (!ac || !S.track) return;
      fadeBus(0.0001, 0.18);
      S.track = null;
      S.id = null;
    },
    setLayers(n) {
      S.layers = Math.max(S.floor || 0, n | 0);
    },
    setTempoScale(k) {
      S.tempo = k || 1;
    },
    setPaused(p) {
      paused = !!p;
      syncBusGain();
    },
    setEnabled(e) {
      enabled = !!e;
      if (ac && out) fadeGain(out.gain, enabled ? MASTER : 0.0001, 0.1);
      syncBusGain();
    },
    duck(seconds) {
      if (duckTimer) clearTimeout(duckTimer);
      ducked = true;
      syncBusGain(0.08);
      duckTimer = setTimeout(
        () => {
          duckTimer = 0;
          ducked = false;
          syncBusGain(0.25);
        },
        Math.max(0, seconds) * 1000,
      );
    },
    isEnabled() {
      return enabled;
    },
    now() {
      return { id: S.id, variant: S.variant };
    },
    /* Offline render of a track to an AudioBuffer (for previews / exporting WAVs from the console):
       PP.music.render('surfing', { variant: 2, seconds: 20, layers: 2 }).then(buf => ...) */
    render(id, opts = {}) {
      const T = compile(id);
      if (!T) return Promise.reject(new Error("no track " + id));
      const secs = opts.seconds || 16,
        OAC = window.OfflineAudioContext || window.webkitOfflineAudioContext,
        octx = new OAC(2, Math.ceil(44100 * secs), 44100);
      const saved = { ac, out, bus, delay, noise, S: Object.assign({}, S) };
      ac = octx;
      out = octx.createGain();
      out.gain.value = MASTER;
      out.connect(octx.destination);
      bus = octx.createGain();
      bus.gain.value = 1;
      bus.connect(out);
      noise = octx.createBuffer(1, 44100, 44100);
      const ch = noise.getChannelData(0);
      for (let i = 0; i < ch.length; i++) ch[i] = Math.random() * 2 - 1;
      const dl = octx.createDelay(1),
        fb = octx.createGain(),
        tn = octx.createBiquadFilter(),
        inp = octx.createGain();
      tn.type = "lowpass";
      tn.frequency.value = 2600;
      fb.gain.value = 0.32;
      inp.connect(bus);
      inp.connect(dl);
      dl.connect(tn).connect(fb).connect(dl);
      fb.connect(bus);
      delay = { input: inp, node: dl };
      const V = VARIANT[Math.min(opts.variant | 0, VARIANT.length - 1)];
      Object.assign(S, {
        track: T,
        shift: V.shift,
        bpmAdd: V.bpm,
        floor: V.floor,
        layers: Math.max(V.floor, opts.layers == null ? 2 : opts.layers),
        tempo: 1,
        step: 0,
        next: 0.05,
      });
      dl.delayTime.value = T.delay ? stepLen() * 3 : 0.001;
      const saveWaves = Object.assign({}, waves);
      for (const k in waves) delete waves[k]; // PeriodicWaves belong to a context
      while (S.next < secs) {
        const sl = stepLen(),
          sw = S.step % 2 ? T.swing * sl * 0.5 : 0;
        scheduleStep(S.step, S.next + sw);
        S.step = (S.step + 1) % T.total;
        S.next += sl;
      }
      const done = octx.startRendering();
      ({ ac, out, bus, delay, noise } = saved);
      Object.assign(S, saved.S);
      for (const k in waves) delete waves[k];
      Object.assign(waves, saveWaves);
      return done;
    },
    TRACKS,
  };

  /* ---------- self-wiring hook ----------
   Drop-in: needs only <script src="js/music.js"></script> in index.html — no engine edits, so it sits on
   top of whatever engine.js the repo has (login, backend, etc.). It starts its own AudioContext on the
   first control input or explicit Music-button click, reads PP.G each frame to pick the track, and handles
   N = music on/off (saved). The engine's M / Effects control handles sound effects independently.
   Keys typed into form fields (e.g. the nickname box) are ignored. */
  const KEY = "pier-pressure.music.v1";
  const musicButton = document.getElementById("music");
  const localMode =
    location.protocol === "file:" ||
    ["localhost", "127.0.0.1", "[::1]"].includes(location.hostname);
  const configuredDefault =
    PP.MUSIC_DEFAULT ??
    (PP.AUDIO_DEFAULT === undefined ? !localMode : PP.AUDIO_DEFAULT);
  let musicOn = !!configuredDefault,
    lastError = "";
  try {
    if (configuredDefault !== false) {
      const saved = localStorage.getItem(KEY);
      if (saved === "off") musicOn = false;
      else if (saved === "on") musicOn = true;
    }
  } catch (_) {}
  function syncButton() {
    if (!musicButton) return;
    musicButton.textContent = "Music: " + (musicOn ? "on" : "off");
    musicButton.setAttribute("aria-pressed", String(musicOn));
  }
  const apply = () => {
    PP.music.setEnabled(musicOn);
    syncButton();
  };
  function setMusicOn(on) {
    musicOn = !!on;
    try {
      localStorage.setItem(KEY, musicOn ? "on" : "off");
    } catch (_) {}
    apply();
  }
  function start() {
    if (!musicOn) return;
    if (!ac) {
      try {
        PP.music.init(new (window.AudioContext || window.webkitAudioContext)());
        apply();
      } catch (error) {
        console.error("[pier-pressure] music could not start", error);
        return;
      }
    }
    if (ac.state === "suspended")
      ac.resume().catch((error) =>
        console.error("[pier-pressure] music could not resume", error),
      );
  }
  function toggleMusic() {
    setMusicOn(!musicOn);
    if (musicOn) start();
  }
  PP.music.toggle = toggleMusic;
  PP.music.isRequested = () => musicOn;
  PP.music.bindButton = (button) => {
    if (!button) return;
    button.addEventListener("click", () => {
      toggleMusic();
      button.blur();
    });
  };
  apply();
  const typing = (t) =>
    !!t &&
    ((t.matches && t.matches("input,textarea,select")) || t.isContentEditable);
  if (PP.input && PP.input.onFirst) PP.input.onFirst(start);
  addEventListener(
    "keydown",
    (e) => {
      if (typing(e.target)) return;
      if (e.repeat) return;
      if (e.code === "KeyN") toggleMusic();
    },
    true,
  );
  let padWas = false;
  function pick() {
    const G = PP.G;
    if (!G || !ac) return;
    const M = PP.music,
      st = G.state,
      L = G.level;
    M.setPaused(
      st === "play" && (!!G.paused || !!(G.p && G.p.dying && G.p.dying <= 45)),
    );
    if (st !== "play") M.setTempoScale(1);
    if (st === "title" || st === "offer" || st === "story") {
      M.play("title");
      M.setLayers(1);
    } else if ((st === "worlds" || st === "levels") && L && L.world) {
      M.play(L.world.id, { variant: 0 });
      M.setLayers(1);
    } else if (st === "play" && L && L.world) {
      M.play(L.world.id, {
        variant: Math.max(0, L.world.levels.indexOf(L.meta)),
      });
      M.setLayers(
        (L.meta && L.meta.boss) || (G.combo && G.combo.count >= 2) ? 3 : 2,
      );
      M.setTempoScale(G.time < 60 ? 1.1 : 1);
    } else if (st === "ending") {
      M.play("goat");
      M.setLayers(2);
    } else M.stop();
  }
  (function frame() {
    try {
      const pads = navigator.getGamepads ? navigator.getGamepads() : [];
      let any = false;
      for (const g of pads)
        if (
          g &&
          g.connected &&
          (g.buttons.some((b) => b.pressed) ||
            Math.abs(g.axes[0] || 0) > 0.5 ||
            Math.abs(g.axes[1] || 0) > 0.5)
        )
          any = true;
      if (any && !padWas) start();
      padWas = any;
      pick();
    } catch (error) {
      const message = String(
        (error && (error.stack || error.message)) || error,
      );
      if (message !== lastError) {
        lastError = message;
        console.error("[pier-pressure] music frame failed", error);
      }
    }
    requestAnimationFrame(frame);
  })();
})();
