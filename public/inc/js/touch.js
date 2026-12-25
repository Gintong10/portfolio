// Phones and tablets. The left thumb walks. The other one looks about, and scrapes whatever it looks at. A tap uses the thing under it.
// Nothing in here knows the game: main.js is told what the fingers do. Whether this is a phone at all is worked out in boot.js.
{
const C = globalThis.Coats, $ = id => document.getElementById(id);
const SLOP = 9, TAP = 300, RIM = 46, RUN = 1.45; // SLOP: how far a finger may slip and still be a tap, in pixels. TAP: how long it may take, in ms. RIM: how far the stick goes. RUN: this many times farther, and you run
const when = e => { const now = performance.now(); return Math.abs(now - e.timeStamp) < 3000 ? e.timeStamp : now; }; // when the finger did it, not when the game got round to it. Otherwise a quick tap turns into a long press on a phone that stutters
const draw = d => `<svg viewBox="0 0 24 24" aria-hidden="true">${d}</svg>`, line = d => draw(`<path d="${d}" fill="none" stroke="currentColor" stroke-width="2.6" stroke-linecap="round" stroke-linejoin="round"/>`);
const BUTTONS = [ // id, what a screen reader says, picture
  ['halt', 'Pause', draw('<path d="M6 4h4v16H6zM14 4h4v16h-4z" fill="currentColor"/>')],
  ['radio', 'Change the music', draw('<path d="M9 5.2 20 3v12.6a3.2 2.7 0 1 1-2.4-2.6V7.6L11.4 8.9v9.3A3.2 2.7 0 1 1 9 15.6z" fill="currentColor"/>')],
  ['jump', 'Jump', line('M5 13l7-8 7 8M12 5v15')],
  ['crouch', 'Crouch', line('M5 11l7 8 7-8M12 19V4')],
  ['throw', 'Throw paint stripper', draw('<path d="M10 1.5h4V5h-4z" fill="currentColor"/><rect x="5" y="4.6" width="14" height="18" rx="2" fill="currentColor"/><path d="M5 10.2h14v6.6H5z" fill="#0003"/>')],
];

C.Thumbs = class Thumbs {
  // act: playing() is the game on. down(x, y) a finger lands, and true if it took hold of something. drag(dx, dy, ms) it slides. move(x, y) where it is. up() it lifts. tap(x, y). walk(x, y, run). press(id), lift(id). belt(canvas, by) a tool on the belt is tapped, or the belt is pushed along.
  constructor(act) {
    this.act = act; this.at = new Map(); const box = this.box = document.createElement('div'); box.id = 'thumbs'; box.hidden = true; box.innerHTML = `<div id="stick" aria-hidden="true"><i></i></div>${BUTTONS.map(([id, say, art]) => `<button type="button" id="t-${id}" aria-label="${say}">${art}<b></b></button>`).join('')}`; $('hud').after(box); this.stick = $('stick');
    // The readouts are the same ones, put together differently: what you carry and what you hold in the middle at the bottom, and everything that comes and goes in one column, so that nothing ever lies on top of anything else.
    const news = document.createElement('div'); news.id = 'news'; news.append($('note'), $('feat'), $('phone')); $('hud').append(news); $('haul').append($('belt')); $('note').addEventListener('pointerdown', () => { $('note').hidden = true; });
    const view = $('view'), on = (e, k, f) => e.addEventListener(k, f, { passive: false }), still = e => { if (e.cancelable && act.playing()) e.preventDefault(); };
    for (const e of [view, box, $('slots')]) for (const k of ['touchstart', 'touchmove', 'touchend']) on(e, k, still); // no magnifying glass, no swipe back to the page before, no pretend mouse
    on(view, 'pointerdown', e => this.down(e)); on(view, 'pointermove', e => this.move(e)); for (const k of ['pointerup', 'pointercancel']) on(view, k, e => this.up(e, k === 'pointerup'));
    for (const [id] of BUTTONS) { const b = $(`t-${id}`), off = e => { if (b.dataset.by === String(e.pointerId)) { delete b.dataset.by; act.lift(id); } }; on(b, 'pointerdown', e => { if (!act.playing()) return; e.preventDefault(); b.dataset.by = e.pointerId; try { b.setPointerCapture(e.pointerId); } catch { /* gone already */ } act.press(id); }); on(b, 'pointerup', off); on(b, 'pointercancel', off); on(b, 'click', e => { if (!e.detail && act.playing()) { act.press(id); act.lift(id); } }); } // a click without a finger comes from a keyboard or a screen reader
    for (const k of ['touchend', 'touchcancel']) addEventListener(k, e => { if (!e.touches.length && this.at.size) this.drop(); }); // a phone sometimes loses a finger without saying so, when it turns round or a call comes in. Nobody may walk on by himself
    // The belt: tap a tool to hold it, or push the belt along.
    const slots = $('slots'); let hold = null; on(slots, 'pointerdown', e => { if (!act.playing() || hold) return; e.preventDefault(); hold = { id: e.pointerId, x: C.screen.at(e)[0], on: e.target, far: false }; try { slots.setPointerCapture(e.pointerId); } catch { /* gone already */ } });
    on(slots, 'pointermove', e => { if (hold?.id !== e.pointerId) return; const d = C.screen.at(e)[0] - hold.x; if (Math.abs(d) < 34) return; hold.far = true; hold.x += Math.sign(d) * 34; act.belt(null, -Math.sign(d)); }); on(slots, 'pointerup', e => { if (hold?.id !== e.pointerId) return; if (!hold.far && hold.on !== slots) act.belt(hold.on, 0); hold = null; }); on(slots, 'pointercancel', e => { if (hold?.id === e.pointerId) hold = null; });
  }
  show(on) { this.box.hidden = !on; this.drop(); }
  drop() { const rub = this.rubber; this.at.clear(); this.walker = this.rubber = null; this.rest(); if (rub) this.act.up(); for (const [id] of BUTTONS) { const b = $(`t-${id}`); if (b.dataset.by) { delete b.dataset.by; this.act.lift(id); } } } // every finger is forgotten

  // ---- fingers on the picture
  get rub() { return this.rubber; } // the finger that looks and scrapes, if there is one
  ripe(t) { const p = this.rubber; return !!p && (p.far || p.took || t - p.t > 130); } // it is not just a tap any more
  down(e) {
    if (!this.act.playing()) return; e.preventDefault(); if (e.isPrimary && this.at.size) this.drop(); // the first finger, so any others are gone
    const [x, y] = C.screen.at(e), { w, h } = C.screen, p = { x, y, x0: x, y0: y, t: when(e), last: when(e), far: false, took: false };
    try { $('view').setPointerCapture(e.pointerId); } catch { /* gone already */ } this.at.set(e.pointerId, p);
    if (!this.walker && x < w * 0.45 && y > h * 0.34) { this.walker = p; const r = RIM + 14; p.x0 = Math.max(r, x); p.y0 = Math.min(h - r, y); Object.assign(this.stick.style, { left: `${p.x0}px`, top: `${p.y0}px` }); p.sx = x; p.sy = y; this.stick.classList.add('on'); } // the stick comes to the thumb
    else if (!this.rubber) { this.rubber = p; p.took = !!this.act.down(x, y); }
  }
  move(e) {
    const p = this.at.get(e.pointerId); if (!p) return; e.preventDefault(); const [x, y] = C.screen.at(e), t = when(e), dx = x - p.x, dy = y - p.y; p.x = x; p.y = y; if (!p.far && Math.hypot(x - (p.sx ?? p.x0), y - (p.sy ?? p.y0)) > SLOP) p.far = true;
    if (p === this.walker) { const a = x - p.x0, b = y - p.y0, d = Math.hypot(a, b) || 1, run = p.far && d > RIM * RUN, k = Math.min(1, RIM / d), l = p.far ? Math.min(1, Math.max(0, (d / RIM - 0.16) / 0.84)) : 0; this.knob(a * k, b * k, run); this.act.walk(a / d * l, b / d * l, run); return; }
    if (p !== this.rubber) return; this.act.move(x, y); if (p.far || p.took) this.act.drag(dx, dy, Math.max(1, t - p.last)); p.last = t;
  }
  up(e, real) {
    const p = this.at.get(e.pointerId); if (!p) return; this.at.delete(e.pointerId); const tap = real && !p.far && !p.took && when(e) - p.t < TAP;
    if (p === this.walker) { this.walker = null; this.rest(); } if (p === this.rubber) { this.rubber = null; this.act.up(); } if (tap) this.act.tap(p.x, p.y);
  }
  knob(x, y, run) { this.stick.firstChild.style.translate = `${x}px ${y}px`; this.stick.classList.toggle('run', run); }
  rest() { this.stick.classList.remove('on'); this.stick.style.left = this.stick.style.top = ''; this.knob(0, 0, false); this.act.walk(0, 0, false); }

  // ---- what the buttons show
  set(id, o) { const b = $(`t-${id}`), key = JSON.stringify(o); if (b.dataset.key === key) return; b.dataset.key = key; b.hidden = !o.show; b.classList.toggle('lit', !!o.lit); b.classList.toggle('wait', !!o.wait); b.lastChild.textContent = o.wait || ''; if (o.lit !== undefined) b.setAttribute('aria-pressed', String(!!o.lit)); }
};
}
