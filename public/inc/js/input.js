// Keys and controllers. main.js asks what is held. The menu gets moves and presses.
{
const C = globalThis.Coats, ALSO = { run: ['ShiftRight'], next: ['ArrowRight', 'ArrowDown'], prev: ['ArrowLeft', 'ArrowUp'] }; // these work too, until you give the key another job. The arrows go along the belt
// Chrome now and then reports one enormous move while the mouse is locked, often half a window long, and the view would whip round. A hand cannot do that: it speeds up over a few reports.
// So a move that comes out of nowhere waits for the next one. If the hand really is that fast, the next one agrees and both count. If not, it is thrown away. late: how long the last frame took, because after a slow frame an honest move is longer too.
C.Steady = class Steady {
  fast = 0; at = 0; held = null; quiet = 0;
  reset(t, wait = 0) { this.fast = 0; this.held = null; this.quiet = t + wait; }
  move(dx, dy, t, late = 17) { // gives back how far to turn: [x, y], or null for not at all
    if (t < this.quiet) return null; const size = Math.hypot(dx, dy), gap = t - this.at; this.at = t; this.fast *= Math.exp(-gap / 90);
    const most = Math.max(110 * Math.min(4, Math.max(1, late / 17)), this.fast * 3.5), was = this.held; this.held = null;
    if (size > most) { if (was && gap < 120 && was[0] * dx + was[1] * dy > 0.5 * was[2] * size && size > was[2] * 0.3 && size < was[2] * 3.5) { this.fast = size; return [dx + was[0], dy + was[1]]; } this.held = [dx, dy, size]; return null; }
    if (was && gap < 120 && size > was[2] * 0.3 && was[0] * dx + was[1] * dy > 0.5 * was[2] * size) { this.fast = size; return [dx + was[0], dy + was[1]]; }
    this.fast = Math.max(this.fast, size); return [dx, dy];
  }
};
// Standard layout: 0 A, 1 B, 2 X, 3 Y, 4 LB, 5 RB, 6 LT, 7 RT, 8 view, 9 menu, 10 left stick, 12 to 15 d-pad.
const dead = v => { const a = Math.abs(v); return a < 0.16 ? 0 : Math.sign(v) * ((a - 0.16) / 0.84); };
C.Input = class Input {
  keys = new Set(); pad = false; move = [0, 0]; turn = [0, 0]; was = []; held = null; wait = 0;
  constructor(settings) { this.s = settings.v; addEventListener('keydown', e => { this.pad = false; if (!e.repeat) this.keys.add(e.code); }); addEventListener('keyup', e => this.keys.delete(e.code)); addEventListener('blur', () => this.clear()); addEventListener('mousemove', e => { if (Math.abs(e.movementX) + Math.abs(e.movementY) > 2) this.pad = false; }); addEventListener('gamepaddisconnected', () => { if (this.pad) this.onLost?.(); this.pad = false; this.move = [0, 0]; this.turn = [0, 0]; }); }
  thumb = new Set(); // what the buttons on a phone hold down
  clear() { this.keys.clear(); this.thumb.clear(); }
  is(code, id) { return this.s[`key.${id}`] === code || (!!ALSO[id]?.includes(code) && !Object.keys(this.s).some(k => k.startsWith('key.') && this.s[k] === code)); }
  down(id) { return this.thumb.has(id) || this.keys.has(this.s[`key.${id}`]) || (this.run && id === 'run') || (ALSO[id] && [...this.keys].some(k => this.is(k, id))); }
  poll(dt, playing) { // press(name) and lift(name) for buttons, nav(x, y) in the menu
    let p = null; for (const q of navigator.getGamepads?.() ?? []) if (q?.connected && q.axes.length >= 4 && q.buttons.length >= 10) { p = q; break; } this.now = p; if (!p) { this.run = false; return; }
    const on = p.buttons.map(b => b.pressed || b.value > 0.45), ax = [0, 1, 2, 3].map(i => dead(p.axes[i] ?? 0)); if (on.some(Boolean) || ax.some(Boolean)) this.pad = true;
    const lx = Math.max(-1, Math.min(1, ax[0])), ly = Math.max(-1, Math.min(1, ax[1])); this.move = [lx, ly]; this.turn = [ax[2] * Math.abs(ax[2]) ** 0.7, ax[3] * Math.abs(ax[3]) ** 0.7]; this.run = on[4] || on[10];
    if (this.was.length !== on.length) this.was = on.map(() => true); // buttons already down when we first look do not count
    on.forEach((d, i) => { if (d && !this.was[i]) this.onPress?.(i); if (!d && this.was[i]) this.onLift?.(i); }); this.was = on;
    if (playing) { this.held = null; return; } const x = (on[15] || ax[0] > 0.5 ? 1 : 0) - (on[14] || ax[0] < -0.5 ? 1 : 0), y = (on[13] || ax[1] > 0.5 ? 1 : 0) - (on[12] || ax[1] < -0.5 ? 1 : 0), k = `${x},${y}`;
    if (!x && !y) this.held = null; else if (this.held !== k) { this.held = k; this.wait = 0.38; this.onNav?.(x, x ? 0 : y); } else if ((this.wait -= dt) < 0) { this.wait = 0.085; this.onNav?.(x, x ? 0 : y); }
  }
  shake(strong, weak, ms) { const r = this.s.rumble; if (C.touch && !this.pad && strong >= 0.45 && ms >= 160 && this.s.buzz && navigator.vibrate) { const t = performance.now(); if (t - (this.buzzed ?? -9e3) > 1500) { this.buzzed = t; navigator.vibrate(Math.min(45, 8 + strong * ms * 0.12)); } } // a phone only shakes for the big moments
    if (this.pad && r && this.now?.vibrationActuator) this.now.vibrationActuator.playEffect?.('dual-rumble', { duration: ms, strongMagnitude: Math.min(1, strong * r), weakMagnitude: Math.min(1, weak * r) })?.catch?.(() => {}); }
};
}
