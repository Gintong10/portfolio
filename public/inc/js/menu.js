// Every screen that is not the game. Mouse, keyboard and controller all move one selection, which is simply the focused element.
{
const C = globalThis.Coats, $ = id => document.getElementById(id), whole = n => Math.floor(n).toLocaleString('en-US');
const MADE_BY = ''; // your name or studio. It appears first in the credits once you fill it in.
const h = (tag, o = {}, ...kids) => { const { on, data, ...rest } = o, e = document.createElement(tag); for (const [k, v] of Object.entries(rest)) if (v !== undefined && v !== false) k in e && typeof v !== 'string' ? (e[k] = v) : e.setAttribute(k === 'cls' ? 'class' : k, v === true ? '' : v); for (const [k, f] of Object.entries(on ?? {})) e.addEventListener(k, f); e.append(...kids.flat().filter(k => k !== null && k !== undefined && k !== false)); return e; };
const hover = e => { if (e.pointerType !== 'touch' && (e.movementX || e.movementY) && document.activeElement !== e.currentTarget) e.currentTarget.focus({ preventScroll: true }); }; // only when the mouse really moves, so a menu opening under it does not count
const clock = s => `${s / 3600 | 0}h ${String((s / 60 | 0) % 60).padStart(2, '0')}m`, many = (n, one, more) => `${whole(n)} ${Math.floor(n) === 1 ? one : more}`;

C.Menu = class Menu {
  // act: resume, start, title, quit, sound (a function that plays a named noise)
  constructor({ sim, settings, feats, act }) {
    Object.assign(this, { sim, settings, feats, act, box: $('menu'), stack: [], kind: 'title', tab: 0 });
    if (C.touch) this.slide();
    addEventListener('keydown', e => { if (this.box.hidden) return; if (this.capture) { e.preventDefault(); e.stopImmediatePropagation(); if (e.code !== 'Escape' && !/^F\d+$/.test(e.code)) this.settings.set(this.capture, e.code); this.capture = null; this.act.sound('select'); return this.show('settings', true); }
      const k = { ArrowUp: [0, -1], ArrowDown: [0, 1], ArrowLeft: [-1, 0], ArrowRight: [1, 0] }[e.code]; if (k) { e.preventDefault(); return this.nav(...k); } if (e.code === 'Enter' || e.code === 'Space') { e.preventDefault(); if (!e.repeat) this.press(); } if ((e.code === 'Escape' || e.code === 'Backspace') && !e.repeat) { e.preventDefault(); this.back(); } if (e.code === 'KeyQ') this.turn(-1); if (e.code === 'KeyE') this.turn(1); });
  }
  // On its side, a browser does not know which way to scroll. So then the finger does it here.
  slide() {
    let hold = null, glide = 0; const { box } = this, room = e => e && e.scrollHeight > e.clientHeight + 1, end = e => { if (hold?.id !== e.pointerId) return; const { on, v, far } = hold; hold = null; if (!far) return; glide = v; const roll = () => { if (hold || Math.abs(glide) < 0.3 || !on.isConnected) return; on.scrollTop -= glide; glide *= 0.94; requestAnimationFrame(roll); }; roll(); };
    box.addEventListener('pointerdown', e => { glide = 0; if (!C.screen.turned || e.target.closest('.track-bar')) return; const list = e.target.closest('.scroll'); hold = { id: e.pointerId, on: room(list) ? list : box, y: C.screen.at(e)[1], v: 0, far: false }; });
    box.addEventListener('pointermove', e => { if (hold?.id !== e.pointerId) return; const y = C.screen.at(e)[1], d = y - hold.y; if (!hold.far && Math.abs(d) < 8) return; if (!hold.far) this.slid = true; hold.far = true; hold.y = y; hold.v = hold.v * 0.5 + d * 0.5; hold.on.scrollTop -= d; });
    box.addEventListener('pointerup', end); box.addEventListener('pointercancel', end); box.addEventListener('pointerdown', () => { this.slid = false; }, true); box.addEventListener('click', e => { if (this.slid && e.detail) { e.stopPropagation(); e.preventDefault(); } this.slid = false; }, true); // letting go at the end of a slide presses nothing
  }
  open(kind) { this.since = performance.now(); this.kind = kind; this.stack = []; this.box.hidden = false; this.box.className = kind; this.show('home'); }
  close() { this.box.hidden = true; this.capture = null; this.box.replaceChildren(); }
  go(name) { this.act.sound('select'); this.stack.push([this.name, this.spot()]); this.show(name); }
  back() { if (performance.now() - this.since < 200) return; this.act.sound('back'); if (this.capture) { this.capture = null; return this.show('settings', true); } const last = this.stack.pop(); if (last) { this.show(last[0]); this.items()[last[1]]?.focus(); } else if (this.kind === 'pause') this.act.resume(); }
  show(name, keep) { const at = keep ? this.spot() : 0, top = keep ? this.box.querySelector('.scroll')?.scrollTop ?? 0 : 0; this.name = name; this.box.dataset.screen = name; this.box.replaceChildren(...this[`${name}Screen`]()); if (keep) { const s = this.box.querySelector('.scroll'); if (s) s.scrollTop = top; } (this.items()[keep ? at : name === 'settings' ? this.tab : 0] ?? this.items()[0])?.focus({ preventScroll: !!keep }); }

  // ---- moving about
  items() { return [...this.box.querySelectorAll('[data-nav]')]; }
  spot() { return Math.max(0, this.items().indexOf(document.activeElement)); }
  nav(x, y) {
    const list = this.items(), now = document.activeElement; if (!list.includes(now)) return list[0]?.focus(); if (x && now.adjust) { now.adjust(x); return; } if (y && now.classList.contains('scroll') && (y > 0 ? now.scrollTop + now.clientHeight < now.scrollHeight - 2 : now.scrollTop > 0)) { now.scrollBy(0, y * 70); return; }
    const a = C.screen.box(now), mid = r => [r.left + r.width / 2, r.top + r.height / 2], [ax, ay] = mid(a); let best = null, score = Infinity;
    for (const e of list) { if (e === now) continue; const r = C.screen.box(e), [bx, by] = mid(r), along = x ? (bx - ax) * x : (by - ay) * y, side = x ? Math.max(0, Math.abs(by - ay) - (a.height + r.height) / 2 + 4) : Math.max(0, Math.max(r.left - a.right, a.left - r.right)) + Math.abs(r.left - a.left) * 0.05; if (along < 4) continue; const q = along + side * 6; if (x && side > 6) continue; if (q < score) { score = q; best = e; } }
    best ??= y > 0 && this.name === 'home' ? list[0] : y < 0 && this.name === 'home' ? list.at(-1) : null; if (best) { best.focus({ preventScroll: true }); best.scrollIntoView({ block: 'nearest' }); this.act.sound('move'); }
  }
  press() { const e = document.activeElement; if (this.items().includes(e)) e.click(); }
  turn(d) { if (this.name !== 'settings') return; const n = C.SETTINGS.length; this.tab = (this.tab + d + n) % n; this.act.sound('move'); this.show('settings'); }

  // ---- pieces
  button(id, text, click, sub) { return h('button', { type: 'button', id, 'data-nav': '', on: { click, pointermove: hover } }, h('span', {}, text), sub && h('small', {}, sub)); }
  logo(w = 640) { const c = h('canvas', { role: 'img', 'aria-label': 'One Million Coats of Paint', cls: 'logo' }), g = c.getContext('2d'), k = 2; c.width = c.height = 8; const lines = ['ONE MILLION', 'COATS OF PAINT'], tall = C.drawLogo(g, 0, 0, w * k * 0.88, { lines }); c.width = w * k; c.height = tall + w * k * 0.125; C.drawLogo(g, w * k * 0.06, w * k * 0.055, w * k * 0.88, { lines }); return c; }
  totals() { const s = this.sim.stats, rows = [['Time', clock(this.sim.time)], ['Dog fed', many(s.fed, 'time', 'times')], ['Dog patted', many(s.pets, 'time', 'times')], ['Found in the wall', C.money(s.bills)], ['Corners and bubbles', whole(s.rips)], ...(this.sim.levels.dale ? [['Done by Dale', '0 coats']] : [])]; return h('dl', { id: 'totals' }, rows.flatMap(([a, b]) => [h('dt', {}, a), h('dd', {}, b)])); }
  head(text) { return h('h1', {}, text); }
  foot(...kids) { return h('div', { cls: 'foot' }, this.button('back', 'Back', () => this.back()), ...kids); }

  // ---- screens
  homeScreen() {
    const s = this.sim, done = s.signed, begun = s.earned > 0 || s.coats > 0, era = s.phase === 'end' ? C.FINAL : C.ERAS[s.era], pause = this.kind === 'pause', go = n => () => this.go(n);
    const list = h('nav', { cls: 'list' },
      pause ? this.button('play', 'Resume', () => this.act.resume()) : done ? this.button('play', 'Start your first shift', () => this.act.start(true)) : begun ? this.button('play', 'Continue', () => this.act.resume(), `${era.year}, ${era.name.toLowerCase()}. ${s.coats < 100 ? s.coats.toFixed(1) : whole(s.coats)} coats. ${clock(s.time)}`) : this.button('play', 'Start scraping', () => this.act.start()),
      !pause && begun && !done && this.button('over', 'New game', go('sure')), this.button('to-settings', 'Settings', go('settings')), this.button('to-found', 'Things found', go('found'), `${s.curios.length} of ${C.CURIOS.length}`), this.button('to-feats', 'Achievements', go('feats'), `${this.feats.got.size} of ${C.FEATS.length}`),
      pause ? this.button('to-title', 'Main menu', () => this.act.title()) : this.button('to-credits', 'Credits', go('credits')), (globalThis.desktop || null) && this.button('quit', 'Quit', () => this.act.quit()));
    if (done && !pause) return [this.head('You got the job'), h('p', { cls: 'lead' }, 'Position: painter. Your first job is a wall. It needs one million coats of paint. Gary would help, but Gary has a small cafe now.'), this.totals(), list];
    if (pause) return [this.head('Paused'), list, this.totals()];
    return [h('h1', { cls: 'art' }, this.logo()), s.shifts && !begun ? h('p', { cls: 'lead' }, `Shift ${s.shifts + 1}. You painted it back, all of it, by yourself. Now take it off again.`) : null, list, h('p', { cls: 'version' }, `Version ${C.VERSION}`)].filter(Boolean);
  }
  sureScreen() { return [this.head('Start again?'), h('p', { cls: 'lead' }, 'This puts every coat back. Your tools, money and things found go too. Achievements stay.'), h('nav', { cls: 'list' }, this.button('no', 'Leave the wall alone', () => this.back()), this.button('yes', 'Yes, repaint the wall', () => this.act.start()))]; }
  foundScreen() {
    const s = this.sim, say = h('p', { cls: 'say', role: 'status' }, s.curios.length ? '' : 'Nothing yet. It is in there somewhere.');
    const cells = C.CURIOS.map(q => { const has = s.curios.includes(q.id), tell = () => { say.textContent = has ? `${q.name}. ${q.line}` : 'Still in the wall.'; }, b = h('button', { type: 'button', 'data-nav': '', cls: has ? 'cell' : 'cell none', 'aria-label': has ? `${q.name}. ${q.line}` : 'Still in the wall', on: { focus: tell, pointermove: hover } }); if (has) { const c = h('canvas', { width: 128, height: 128 }); c.getContext('2d').drawImage(C.curioCanvas(q.id), 0, 0, 128, 128); b.append(c); } return b; });
    return [this.head('Things found'), h('p', { cls: 'lead' }, `${s.curios.length} of ${C.CURIOS.length}. Each one makes the dog pay a little more. Nobody knows why.`), h('div', { cls: 'grid' }, cells), say, this.foot()];
  }
  featsScreen() {
    const rows = C.FEATS.map(f => { const got = this.feats.got.has(f.id), shy = f.hidden && !got; return h('div', { cls: got ? 'feat got' : 'feat', tabindex: '0', 'data-nav': '' }, shy ? h('span', { cls: 'secret', 'aria-hidden': 'true' }, '?') : h('img', { src: `img/feats/${f.id}.jpg`, alt: '', width: 64, height: 64, loading: 'lazy' }), h('div', {}, h('strong', {}, shy ? 'Secret' : f.name), h('p', {}, shy ? 'Keep doing odd things.' : f.text))); });
    return [this.head('Achievements'), h('p', { cls: 'lead' }, `${this.feats.got.size} of ${C.FEATS.length}`), h('div', { cls: 'scroll feats' }, rows), this.foot()];
  }
  creditsScreen() {
    const part = (t, ...rows) => [h('h2', {}, t), ...rows.map(r => h('p', {}, r))];
    return [this.head('Credits'), h('div', { cls: 'scroll', tabindex: '0', 'data-nav': '' }, ...(MADE_BY ? part('Made by', MADE_BY) : []), ...part('Paint', 'Gary, Gary, Gary, Gary, Gary, Gary and, briefly, a hand'), ...part('Dog', 'Dog'), ...part('Goat', 'Also dog'), ...part('Wall', '1,000,000 coats, then paper'), ...part('Everything else', 'Dale was asked'),
      ...part('Made with', 'three.js. Copyright 2010-2023 three.js authors. MIT licence.', 'Barlow by Jeremy Tribby, Kalam by Indian Type Foundry, Anton and Stardos Stencil by Vernon Adams and others, Gelasio by Eben Sorkin. SIL Open Font Licence 1.1.', ...(globalThis.desktop ? ['Electron and Chromium. Their licences are in the game folder.'] : [])), ...part('Harmed in the making', 'One wall')), this.foot()];
  }
  settingsScreen() {
    const tab = C.SETTINGS[this.tab], note = h('p', { cls: 'say', role: 'status' }), tabs = C.SETTINGS.map((t, i) => { const b = h('button', { type: 'button', role: 'tab', 'aria-selected': String(i === this.tab), 'data-nav': '', on: { click: () => { this.tab = i; this.act.sound('move'); this.show('settings'); } } }, t.tab); b.adjust = x => this.turn(x); return b; });
    return [this.head('Settings'), h('div', { cls: 'tabs', role: 'tablist' }, tabs), h('div', { cls: 'scroll' }, tab.rows.filter(r => !r.only || r.only()).map(r => this.row(r, note))), note, this.foot(tab.rows.some(r => 'def' in r || r.type === 'key') && this.button('reset', 'Back to defaults', () => { this.settings.reset(tab); this.act.sound('select'); this.show('settings', true); }))];
  }
  row(r, note) {
    const S = this.settings, name = h('span', { cls: 'name' }, r.name), val = h('span', { cls: 'val' }), ctl = h('span', { cls: 'ctl' }), e = h('div', { cls: `set ${r.type}`, id: `set-${r.id}`, 'data-nav': '', tabindex: '0', 'aria-label': r.name, on: { pointermove: ev => { if (!this.drag) hover(ev); }, focus: () => { note.textContent = r.note ?? ''; } } }, name, ctl);
    if (r.type === 'text') { ctl.append(val); val.textContent = r.value; return e; }
    if (r.type === 'key') { ctl.append(val); val.textContent = C.keyName(S.v[r.id]); e.setAttribute('role', 'button'); e.setAttribute('aria-label', `${r.name}: ${val.textContent}`); e.addEventListener('click', () => { this.capture = r.id; val.textContent = 'Press a key'; e.classList.add('waiting'); this.act.sound('select'); }); return e; }
    if (r.type === 'switch') { const draw = () => { val.textContent = S.v[r.id] ? 'On' : 'Off'; e.setAttribute('aria-checked', String(S.v[r.id])); e.classList.toggle('on', S.v[r.id]); }; e.setAttribute('role', 'switch'); ctl.append(val, h('i', { cls: 'knob' })); const flip = () => { S.set(r.id, !S.v[r.id]); draw(); this.act.sound('move'); }; e.addEventListener('click', flip); e.adjust = x => { if ((x > 0) !== S.v[r.id]) flip(); }; e.redraw = draw; draw(); return e; }
    e.setAttribute('role', 'slider');
    if (r.type === 'choice') { const at = () => r.options.findIndex(o => o[0] === S.v[r.id]), draw = () => { val.textContent = r.options[at()][1]; e.setAttribute('aria-valuenow', at()); e.setAttribute('aria-valuemin', 0); e.setAttribute('aria-valuemax', r.options.length - 1); e.setAttribute('aria-valuetext', val.textContent); }; const step = x => { const n = r.options.length; S.set(r.id, r.options[(at() + x + n) % n][0]); draw(); this.act.sound('move'); }; ctl.append(h('b', { 'aria-hidden': 'true', on: { click: ev => { ev.stopPropagation(); step(-1); } } }, '‹'), val, h('b', { 'aria-hidden': 'true', on: { click: ev => { ev.stopPropagation(); step(1); } } }, '›')); e.adjust = step; e.addEventListener('click', () => step(1)); e.redraw = draw; draw(); return e; }
    let v = S.v[r.id]; const fill = h('i'), track = h('span', { cls: 'track-bar' }, fill), draw = () => { fill.style.width = `${(v - r.min) / (r.max - r.min) * 100}%`; val.textContent = r.show(v); e.setAttribute('aria-valuemin', r.min); e.setAttribute('aria-valuemax', r.max); e.setAttribute('aria-valuenow', v); e.setAttribute('aria-valuetext', val.textContent); }; ctl.append(track, val);
    const put = x => { x = Math.min(r.max, Math.max(r.min, Math.round(x / r.step) * r.step)); x = +x.toFixed(4); if (x === v) return; v = x; draw(); if (!r.joke) { S.set(r.id, v); this.act.sound('move', r.id); return; } this.joke(r, () => v, n => { v = n; draw(); }); };
    e.adjust = x => put(v + x * r.step * (r.joke ? 3 : 1)); e.redraw = () => { v = S.v[r.id]; draw(); }; const from = ev => { const b = C.screen.box(track); put(r.min + (C.screen.at(ev)[0] - b.left) / b.width * (r.max - r.min)); };
    track.addEventListener('pointerdown', ev => { this.drag = true; try { track.setPointerCapture(ev.pointerId); } catch { /* not a real pointer */ } from(ev); }); track.addEventListener('pointermove', ev => { if (this.drag && ev.buttons) from(ev); }); for (const n of ['pointerup', 'pointercancel']) track.addEventListener(n, () => { this.drag = false; }); draw(); return e;
  }
  // Two settings that will not stay where you put them.
  joke(r, get, put) { clearTimeout(this.slip); this.act.sound(r.id === 'goose' ? 'honk' : 'think'); if (r.id === 'iq') this.feats.unlock('SMARTER'); const fall = () => { const v = get(), n = r.def > v ? Math.min(r.def, v + 0.06) : Math.max(r.def, v - 0.06); put(n); if (n !== r.def) this.slip = setTimeout(fall, 16); else if (r.id === 'iq') this.act.sound('whine'); }; this.slip = setTimeout(fall, r.id === 'goose' ? 160 : 620); }
};
}
