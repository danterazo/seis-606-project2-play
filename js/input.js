/* Pier Pressure — input: keyboard, gamepad (standard mapping), on-screen touch pad.
   Produces PP.input.held[action] (level) and PP.input.pressed[action] (edge, cleared each tick).
   Actions: left right up down jump trick start back mute pause */
(() => {
const PP = window.PP;
const held = {}, pressed = {};
const KEYMAP = { ArrowLeft: 'left', KeyA: 'left', ArrowRight: 'right', KeyD: 'right', ArrowUp: 'up', KeyW: 'up', ArrowDown: 'down', KeyS: 'down',
  Space: 'jump', KeyZ: 'jump', KeyK: 'jump', KeyX: 'trick', KeyJ: 'trick', Enter: 'start', KeyM: 'mute', KeyP: 'pause', Escape: 'back', Backspace: 'back', KeyG: 'skin' };
/* Standard gamepad: 0=A/Cross 1=B/Circle 2=X/Square 3=Y/Triangle 9=Start 8=Select 12-15=dpad */
const PADMAP = { 0: 'jump', 2: 'trick', 3: 'trick', 1: 'back', 9: 'start', 8: 'pause', 12: 'up', 13: 'down', 14: 'left', 15: 'right' };
let padPrev = {}, onFirstInput = [];

const fire = () => { while (onFirstInput.length) onFirstInput.shift()(); };
addEventListener('keydown', e => { if (e.target && ((e.target.matches && e.target.matches('input,textarea,select')) || e.target.isContentEditable)) return; const k = KEYMAP[e.code]; if (!k) return; e.preventDefault(); fire(); if (!e.repeat) pressed[k] = true; held[k] = true; });
addEventListener('keyup', e => { const k = KEYMAP[e.code]; if (k) held[k] = false; });
addEventListener('blur', () => { for (const k in held) held[k] = false; });

function pollGamepad() {
  const pads = navigator.getGamepads ? navigator.getGamepads() : []; let gp = null;
  for (const g of pads) if (g && g.connected) { gp = g; break; }
  const now = {};
  if (gp) {
    for (const b in PADMAP) if (gp.buttons[b] && gp.buttons[b].pressed) now[PADMAP[b]] = true;
    const ax = gp.axes[0] || 0, ay = gp.axes[1] || 0;
    if (ax < -0.5) now.left = true; if (ax > 0.5) now.right = true; if (ay < -0.5) now.up = true; if (ay > 0.5) now.down = true;
  }
  for (const k in now) { held['gp_' + k] = true; if (!padPrev[k]) { pressed[k] = true; fire(); } }
  for (const k in padPrev) if (!now[k]) held['gp_' + k] = false;
  padPrev = now;
  PP.input.gamepad = !!gp;
}

PP.input = {
  held, pressed, gamepad: false,
  /* held() merges keyboard + gamepad + touch for an action */
  down: a => !!(held[a] || held['gp_' + a] || held['tp_' + a]),
  tick() { pollGamepad(); },
  endTick() { for (const k in pressed) pressed[k] = false; },
  onFirst: fn => onFirstInput.push(fn),
  bindCanvas(cv) { cv.addEventListener('pointerdown', () => { fire(); pressed.start = true; }); },
  bindPad(root) {
    root.querySelectorAll('.pad-btn').forEach(b => {
      const k = b.dataset.k;
      const up = () => { held['tp_' + k] = false; b.classList.remove('is-down'); };
      b.addEventListener('pointerdown', e => { e.preventDefault(); fire(); held['tp_' + k] = true; pressed[k] = true; b.classList.add('is-down'); try { b.setPointerCapture(e.pointerId); } catch (_) {} });
      b.addEventListener('pointerup', up); b.addEventListener('pointercancel', up); b.addEventListener('lostpointercapture', up);
      b.addEventListener('contextmenu', e => e.preventDefault());
    });
  },
};
})();
