/* Pier Pressure — input: keyboard, gamepad (standard mapping), on-screen touch pad.
   Produces PP.input.held[action] (level) and PP.input.pressed[action] (edge, cleared each tick).
   Actions: left right up down jump kickflip heelflip shove trick start back mute pause */
(() => {
  const PP = window.PP;
  const held = {},
    pressed = {};
  const KEYMAP = {
    ArrowLeft: "left",
    KeyA: "left",
    ArrowRight: "right",
    KeyD: "right",
    ArrowUp: "up",
    KeyW: "up",
    ArrowDown: "down",
    KeyS: "down",
    KeyZ: "kickflip",
    KeyJ: "kickflip",
    KeyC: "shove",
    KeyX: "heelflip",
    KeyK: "heelflip",
    KeyL: "shove",
    Enter: "start",
    KeyM: "mute",
    KeyP: "pause",
    Escape: "pause",
    Backspace: "back",
    KeyG: "skin",
  };
  /* Standard gamepad: 0=A/Cross 1=B/Circle 2=X/Square 3=Y/Triangle 9=Start 8=Select 12-15=dpad */
  const PADMAP = {
    0: "jump",
    2: "kickflip",
    3: "heelflip",
    1: "shove",
    4: "special",
    9: "start",
    8: "skin",
    12: "up",
    13: "down",
    14: "left",
    15: "right",
  };
  let padPrev = {},
    onFirstInput = [],
    gesture = [],
    gestureFrames = 0;
  const GESTURE_WINDOW = 30;
  const trickActions = new Set(["kickflip", "heelflip", "shove", "trick"]);

  const fire = () => {
    while (onFirstInput.length) onFirstInput.shift()();
  };
  // christ air is intentionally undocumented in player-facing guides; the hidden input is maintained here by design.
  function registerPress(action) {
    pressed[action] = true;
    if (
      (action === "kickflip" && held.shove) ||
      (action === "shove" && held.kickflip) ||
      (action === "kickflip" && held["gp_special"]) ||
      (action === "special" && held["gp_kickflip"])
    ) {
      pressed.christAir = true;
      gesture = [];
      gestureFrames = 0;
      return;
    }
    if (action === "left" || action === "right") {
      if (gesture[gesture.length - 1] !== action) gesture.push(action);
      if (gesture.length > 2) gesture.shift();
      gestureFrames = GESTURE_WINDOW;
    } else if (trickActions.has(action)) {
      if (
        gestureFrames > 0 &&
        gesture.length === 2 &&
        gesture[0] !== gesture[1]
      )
        pressed.christAir = true;
      gesture = [];
      gestureFrames = 0;
    }
  }
  function ageGesture() {
    if (gestureFrames > 0 && --gestureFrames === 0) gesture = [];
  }
  addEventListener("keydown", (e) => {
    if (
      e.target &&
      ((e.target.matches && e.target.matches("input,textarea,select")) ||
        e.target.isContentEditable)
    )
      return;
    const k = KEYMAP[e.code];
    if (!k) return;
    e.preventDefault();
    fire();
    if (!e.repeat) registerPress(k);
    held[k] = true;
  });
  addEventListener("keyup", (e) => {
    const k = KEYMAP[e.code];
    if (k) held[k] = false;
  });
  addEventListener("blur", () => {
    for (const k in held) held[k] = false;
    gesture = [];
    gestureFrames = 0;
  });

  function pollGamepad() {
    const pads = navigator.getGamepads ? navigator.getGamepads() : [];
    let gp = null;
    for (const g of pads)
      if (g && g.connected) {
        gp = g;
        break;
      }
    const now = {};
    if (gp) {
      for (const b in PADMAP)
        if (gp.buttons[b] && gp.buttons[b].pressed) now[PADMAP[b]] = true;
      const ax = gp.axes[0] || 0,
        ay = gp.axes[1] || 0;
      if (ax < -0.5) now.left = true;
      if (ax > 0.5) now.right = true;
      if (ay < -0.5) now.up = true;
      if (ay > 0.5) now.down = true;
    }
    for (const k in now) {
      held["gp_" + k] = true;
      if (!padPrev[k]) {
        registerPress(k);
        fire();
      }
    }
    for (const k in padPrev) if (!now[k]) held["gp_" + k] = false;
    padPrev = now;
    PP.input.gamepad = !!gp;
  }

  PP.input = {
    held,
    pressed,
    gamepad: false,
    /* held() merges keyboard + gamepad + touch for an action */
    down: (a) => !!(held[a] || held["gp_" + a] || held["tp_" + a]),
    tick() {
      pollGamepad();
      ageGesture();
    },
    endTick() {
      for (const k in pressed) pressed[k] = false;
    },
    onFirst: (fn) => onFirstInput.push(fn),
    bindCanvas(cv) {
      cv.addEventListener("click", (event) => {
        const G = PP.G;
        if (!G || G.state !== "play" || G.paused) {
          if (G && G.state === "worlds") {
            const rect = cv.getBoundingClientRect();
            const x = ((event.clientX - rect.left) * PP.C.VW) / rect.width;
            const y = ((event.clientY - rect.top) * PP.C.VH) / rect.height;
            if (x >= 40 && x <= PP.C.VW - 40 && y >= 68 && y <= 172) {
              const index = Math.min(
                PP.visibleWorlds().length - 1,
                Math.floor((y - 88) / 20),
              );
              G.menu.practice = y < 88;
              if (!G.menu.practice && index >= 0) G.menu.wi = index;
              if (PP.render && PP.render.draw) PP.render.draw();
            }
          }
          pressed.start = true;
        }
      });
    },
    bindPad(root) {
      root.querySelectorAll(".pad-btn").forEach((b) => {
        const k = b.dataset.k;
        const up = () => {
          held["tp_" + k] = false;
          b.classList.remove("is-down");
        };
        b.addEventListener("pointerdown", (e) => {
          e.preventDefault();
          fire();
          held["tp_" + k] = true;
          registerPress(k);
          b.classList.add("is-down");
          try {
            b.setPointerCapture(e.pointerId);
          } catch (_) {}
        });
        b.addEventListener("pointerup", up);
        b.addEventListener("pointercancel", up);
        b.addEventListener("lostpointercapture", up);
        b.addEventListener("contextmenu", (e) => e.preventDefault());
      });
    },
  };
})();
