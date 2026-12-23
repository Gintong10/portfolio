// Keys and controllers. main.js asks what is held. The menu gets moves and presses.
{
const C = globalThis.Coats, ALSO = { forward: 'ArrowUp', back: 'ArrowDown', left: 'ArrowLeft', right: 'ArrowRight', run: 'ShiftRight' }; // these always work too
// Standard layout: 0 A, 1 B, 2 X, 3 Y, 4 LB, 5 RB, 6 LT, 7 RT, 8 view, 9 menu, 10 left stick, 12 to 15 d-pad.
const dead = v => { const a = Math.abs(v); return a < 0.16 ? 0 : Math.sign(v) * ((a - 0.16) / 0.84); };
C.Input = class Input {
  keys = new Set(); pad = false; move = [0, 0]; turn = [0, 0]; was = []; held = null; wait = 0;
  constructor(settings) { this.s = settings.v; addEventListener('keydown', e => { this.pad = false; if (!e.repeat) this.keys.add(e.code); }); addEventListener('keyup', e => this.keys.delete(e.code)); addEventListener('blur', () => this.clear()); addEventListener('mousemove', e => { if (Math.abs(e.movementX) + Math.abs(e.movementY) > 2) this.pad = false; }); addEventListener('gamepaddisconnected', () => { if (this.pad) this.onLost?.(); this.pad = false; this.move = [0, 0]; this.turn = [0, 0]; }); }
  clear() { this.keys.clear(); }
  is(code, id) { return this.s[`key.${id}`] === code || (ALSO[id] === code && !Object.keys(this.s).some(k => k.startsWith('key.') && this.s[k] === code)); }
  down(id) { return this.keys.has(this.s[`key.${id}`]) || (this.run && id === 'run') || (ALSO[id] && [...this.keys].some(k => this.is(k, id))); }
  poll(dt, playing) { // press(name) and lift(name) for buttons, nav(x, y) in the menu
    let p = null; for (const q of navigator.getGamepads?.() ?? []) if (q?.connected && q.axes.length >= 4 && q.buttons.length >= 10) { p = q; break; } this.now = p; if (!p) { this.run = false; return; }
    const on = p.buttons.map(b => b.pressed || b.value > 0.45), ax = [0, 1, 2, 3].map(i => dead(p.axes[i] ?? 0)); if (on.some(Boolean) || ax.some(Boolean)) this.pad = true;
    const lx = Math.max(-1, Math.min(1, ax[0] + (playing ? (on[15] ? 1 : 0) - (on[14] ? 1 : 0) : 0))), ly = Math.max(-1, Math.min(1, ax[1] + (playing ? (on[13] ? 1 : 0) - (on[12] ? 1 : 0) : 0))); this.move = [lx, ly]; this.turn = [ax[2] * Math.abs(ax[2]) ** 0.7, ax[3] * Math.abs(ax[3]) ** 0.7]; this.run = on[4] || on[10];
    if (this.was.length !== on.length) this.was = on.map(() => true); // buttons already down when we first look do not count
    on.forEach((d, i) => { if (d && !this.was[i]) this.onPress?.(i); if (!d && this.was[i]) this.onLift?.(i); }); this.was = on;
    if (playing) { this.held = null; return; } const x = (on[15] || ax[0] > 0.5 ? 1 : 0) - (on[14] || ax[0] < -0.5 ? 1 : 0), y = (on[13] || ax[1] > 0.5 ? 1 : 0) - (on[12] || ax[1] < -0.5 ? 1 : 0), k = `${x},${y}`;
    if (!x && !y) this.held = null; else if (this.held !== k) { this.held = k; this.wait = 0.38; this.onNav?.(x, x ? 0 : y); } else if ((this.wait -= dt) < 0) { this.wait = 0.085; this.onNav?.(x, x ? 0 : y); }
  }
  shake(strong, weak, ms) { const r = this.s.rumble; if (this.pad && r && this.now?.vibrationActuator) this.now.vibrationActuator.playEffect?.('dual-rumble', { duration: ms, strongMagnitude: Math.min(1, strong * r), weakMagnitude: Math.min(1, weak * r) })?.catch?.(() => {}); }
};
}
