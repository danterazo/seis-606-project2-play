/* Pier Pressure — procedural sound effects and the Effects control. */
(() => {
  const PP = window.PP;
  let ac = null,
    muted = PP.AUDIO_DEFAULT === false;

  function initAudio() {
    if (!ac) {
      try {
        ac = new (window.AudioContext || window.webkitAudioContext)();
      } catch (_) {
        ac = null;
      }
    }
    if (ac && ac.state === "suspended")
      ac.resume().catch((error) =>
        console.error("[pier-pressure] sound could not resume", error),
      );
    return !!ac;
  }

  function tone(f1, f2, dur, type = "square", vol = 0.06, delay = 0) {
    if (!ac || muted) return;
    const play = () => {
      if (muted || ac.state !== "running") return;
      const t = ac.currentTime + delay,
        o = ac.createOscillator(),
        gn = ac.createGain();
      o.type = type;
      o.frequency.setValueAtTime(f1, t);
      o.frequency.exponentialRampToValueAtTime(Math.max(30, f2), t + dur);
      gn.gain.setValueAtTime(vol, t);
      gn.gain.exponentialRampToValueAtTime(0.0001, t + dur);
      o.connect(gn).connect(ac.destination);
      o.start(t);
      o.stop(t + dur + 0.03);
    };
    if (ac.state === "suspended") {
      ac.resume()
        .then(play)
        .catch((error) =>
          console.error("[pier-pressure] sound could not play", error),
        );
    } else play();
  }

  PP.sfx = {
    jump() {
      tone(220, 660, 0.12, "square", 0.075);
      tone(660, 880, 0.08, "triangle", 0.04, 0.045);
    },
    land: () => tone(180, 80, 0.05, "triangle", 0.03),
    christAir() {
      [
        [440, 0.35, 0],
        [370, 0.32, 0.37],
        [294, 0.45, 0.71],
        [262, 0.566, 1.18],
      ].forEach(([frequency, duration, delay]) =>
        tone(frequency, frequency, duration, "square", 0.08, delay),
      );
    },
    coin: () => {
      tone(988, 988, 0.06, "square", 0.04);
      tone(1319, 1319, 0.16, "square", 0.04, 0.06);
    },
    trick: () => tone(420, 980, 0.16, "triangle", 0.09),
    grind: () => tone(1900, 1300, 0.035, "sawtooth", 0.012),
    stomp: () => tone(240, 70, 0.12, "square", 0.07),
    bump: () => tone(150, 90, 0.08, "square", 0.06),
    bail: () => tone(320, 60, 0.35, "sawtooth", 0.05),
    launch() {
      tone(160, 960, 0.18, "sawtooth", 0.07);
      tone(760, 1240, 0.14, "square", 0.05, 0.08);
    },
    bank: () => tone(660, 1320, 0.12, "triangle", 0.06),
    die: () =>
      [523, 392, 330, 262].forEach((frequency, index) =>
        tone(frequency, frequency * 0.97, 0.16, "square", 0.05, index * 0.16),
      ),
    clear: () =>
      [523, 659, 784, 1047, 784, 1047].forEach((frequency, index) =>
        tone(frequency, frequency, 0.14, "square", 0.045, index * 0.12),
      ),
    up: () =>
      [660, 880, 1320].forEach((frequency, index) =>
        tone(frequency, frequency, 0.1, "square", 0.05, index * 0.08),
      ),
    tick: () => tone(1200, 1200, 0.03, "square", 0.02),
    menu: () => tone(880, 880, 0.04, "square", 0.03),
    goat: () =>
      [523, 659, 784, 1047, 1319, 1568, 2093].forEach((frequency, index) =>
        tone(frequency, frequency, 0.2, "triangle", 0.06, index * 0.14),
      ),
  };

  const muteBtn = document.getElementById("mute");
  function setMuted(value) {
    muted = !!value;
    if (muteBtn) {
      muteBtn.textContent = "Effects: " + (muted ? "off" : "on");
      muteBtn.setAttribute("aria-pressed", String(muted));
    }
  }
  function toggleMute() {
    setMuted(!muted);
  }
  PP.audio = { init: initAudio, setMuted, toggleMute, isMuted: () => muted };
  if (muteBtn) {
    setMuted(muted);
    muteBtn.addEventListener("click", () => {
      initAudio();
      toggleMute();
      muteBtn.blur();
    });
  }
  if (PP.input && PP.input.onFirst) PP.input.onFirst(initAudio);
})();
