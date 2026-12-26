// The loading screen. It runs first with nothing else loaded, draws itself, and fetches the rest of the game in order.
// The picture is the game in small: the wall sinks away and leaves a tunnel of colours.
{
const C = (globalThis.Coats ??= {}), $ = id => document.getElementById(id);
C.VERSION = '1.0.0';
C.quick = /[?&]quick/.test(location.search); // for tests: do not hold the screen up
C.shelf = /[?&]test/.test(location.search) ? 'test-' : ''; // the test page lives on the same site as the real game. It gets a shelf of its own, so it never touches anybody's save
// Phones and tablets get the same game with thumbs instead of a mouse: see touch.js. What counts is what the main pointer is, so a laptop that happens to have a touch screen keeps its mouse. Some phones with a pen say they have a mouse, so their name is asked as well. ?mobile=1 and ?mobile=0 decide it by hand.
{ const ask = /[?&]mobile=?([01]?)/.exec(location.search), name = navigator.userAgent; C.droid = /Android/.test(name); C.apple = /iPhone|iPad|iPod/.test(name) || (/Mac/.test(name) && navigator.maxTouchPoints > 1);
  C.touch = !globalThis.desktop && (ask ? ask[1] !== '0' : navigator.maxTouchPoints > 0 && (matchMedia('(pointer: coarse)').matches || C.droid || C.apple)); document.documentElement.classList.toggle('touch', C.touch); }
// How much room there is. On a phone the game is always wider than it is high. Held upright, it lies on its side with the top of the phone at its left end, so you turn the phone, and it does not matter whether the phone would have turned the page by itself. Everything asks here instead of the window, because on its side nothing is where the window says.
C.screen = { w: innerWidth, h: innerHeight, turned: false,
  read() { const a = innerWidth, b = innerHeight, side = this.turned = C.touch && a < b; this.w = side ? b : a; this.h = side ? a : b; if (!C.touch) return; const page = document.documentElement; page.classList.toggle('turned', side); page.classList.toggle('low', this.h < 560); for (const [k, v] of [['--w', this.w], ['--h', this.h], ['--vw', this.w / 100], ['--vh', this.h / 100]]) page.style.setProperty(k, `${v}px`); },
  at(e) { return this.turned ? [e.clientY, innerWidth - e.clientX] : [e.clientX, e.clientY]; }, // where a finger is
  box(e) { const r = e.getBoundingClientRect(); return this.turned ? { left: r.top, right: r.bottom, top: innerWidth - r.right, bottom: innerWidth - r.left, width: r.height, height: r.width } : r; } };
C.screen.read(); addEventListener('resize', () => C.screen.read());
// A pinch on a trackpad blows the page up, and then everything at the edges is outside the window. So a pinch does nothing here. If the page is blown up all the same, by a touch screen or from before, the whole game shrinks to the part you can see.
{
  const view = globalThis.visualViewport, blown = () => !!view && view.scale > 1.01, stop = e => { if ((e.type !== 'wheel' || e.ctrlKey) && !blown()) e.preventDefault(); };
  for (const k of ['wheel', 'gesturestart', 'gesturechange']) addEventListener(k, stop, { passive: false });
  const hold = () => { const page = document.documentElement; Object.assign(document.body.style, blown() ? { position: 'fixed', left: `${view.offsetLeft}px`, top: `${view.offsetTop}px`, width: `${page.clientWidth}px`, height: `${page.clientHeight}px`, transformOrigin: '0 0', transform: `scale(${1 / view.scale})` } : { position: '', left: '', top: '', width: '', height: '', transformOrigin: '', transform: '' }); };
  if (view && !C.touch) { view.addEventListener('resize', hold); view.addEventListener('scroll', hold); hold(); }
}
C.STRATA = ['#e8d9b8', '#d8452e', '#f2a71b', '#1f7f8c', '#2b6fb3', '#7a4fa3', '#e8648f', '#4d8a3a', '#f6e6c4', '#c9541e', '#2a9d9b', '#8c3b22', '#f0c23b', '#33519a', '#b8325a', '#dfe3c8', '#3a6b5a', '#e07a2f'];
const FILES = ['lib/three.min.js', ...['data', 'story', 'curios', 'covers', 'feats', 'settings', 'input', 'touch', 'sim', 'lean', 'paint', 'window', 'room', 'decor', 'cabinet', 'loot', 'dog', 'tools', 'strips', 'props', 'fx', 'audio', 'menu', 'main'].map(f => `js/${f}.js`)];
const FONTS = ['400 20px Barlow', '500 20px Barlow', '600 20px Barlow', '700 20px Barlow', '500 20px "Barlow Condensed"', '600 20px "Barlow Condensed"', '700 20px "Barlow Condensed"', 'italic 600 20px "Barlow Condensed"', '700 20px Kalam', '400 20px Gelasio', '700 20px Gelasio', 'italic 400 20px Gelasio', '700 20px "Stardos Stencil"'];
const QUIPS = ['Mixing paint', 'Watching it dry', 'Applying one more coat', 'Dropping the dog on his head', 'Losing some money in the wall', 'Taping horns to the goat', 'Waiting for Dale', 'Dale is not coming', 'Arguing with the goose', 'Giving Gary a phone', 'Taking the phone off Gary', 'Tuning the burps', 'Painting over the smoke alarm', 'Painting over the door', 'Painting over the moth', 'Sharpening a needle with a smaller needle', 'Hiding 36 objects badly', 'Counting to one million', 'Losing count', 'Counting to one million again', 'Asking the snail to stop', 'Opening a window. It is painted shut', 'Forging a job application', 'Emptying the thimble', 'Explaining paint to the dog'].map(q => [Math.random(), q]).sort((a, b) => a[0] - b[0]).map(q => q[1]);

// ---- the name of the game, in letters with several coats on
// Lines are set to the same width, like a poster. Returns the height. coats: how many outlines. x, y: top left of the letters.
C.drawLogo = (g, x, y, w, { lines = ['ONE MILLION', 'COATS OF PAINT'], coats = 5, thick = 0.0105, letter = '#fff4dc' } = {}) => {
  const COATS = ['#d8452e', '#f2a71b', '#2a9d9b', '#2b6fb3', '#2a1733'].filter((_, i) => coats > 3 || i < 2 || i === 4).slice(0, coats), t = w * thick, gap = w * 0.028; let top = y;
  const rows = lines.map(l => { g.font = '400 200px Anton, Impact, sans-serif'; const m = g.measureText(l), k = w / (m.actualBoundingBoxRight + m.actualBoundingBoxLeft), h = m.actualBoundingBoxAscent * k, row = { l, size: 200 * k, x: x + m.actualBoundingBoxLeft * k, y: top + h }; top += h + gap; return row; });
  g.save(); g.lineJoin = 'round'; g.textAlign = 'left'; g.textBaseline = 'alphabetic';
  for (let c = coats; c >= 0; c--) for (const r of rows) { g.font = `400 ${r.size}px Anton, Impact, sans-serif`; const s = c * t; if (c) { g.strokeStyle = COATS[c - 1]; g.lineWidth = s * 2; g.strokeText(r.l, r.x, r.y + s * 0.45); g.strokeText(r.l, r.x, r.y); } else { g.fillStyle = letter; g.fillText(r.l, r.x, r.y); } }
  g.restore(); return top - gap - y;
};

// ---- the tunnel. deep: 0 to 1. cx, cy: where it goes.
const hash = n => { const s = Math.sin(n * 127.1) * 43758.5453; return s - Math.floor(s); };
C.drawTunnel = (g, w, h, deep, cx = w * 0.66, cy = h * 0.42, rings = 30) => {
  const at = s => { const a = [], e = 0.012 * s; return (i, k) => { const n = 9, pts = [], j = q => (hash(i * 31 + q) - 0.5) * 2 * e; const X = [cx - cx * 1.25 * s, cx + (w - cx) * 1.25 * s], Y = [cy - cy * 1.3 * s, cy + (h - cy) * 1.3 * s];
    for (let q = 0; q < n; q++) pts.push([X[0] + (X[1] - X[0]) * q / n, Y[0] + j(q) * h]); for (let q = 0; q < n; q++) pts.push([X[1] + j(q + 20) * w, Y[0] + (Y[1] - Y[0]) * q / n]); for (let q = 0; q < n; q++) pts.push([X[1] + (X[0] - X[1]) * q / n, Y[1] + j(q + 40) * h]); for (let q = 0; q < n; q++) pts.push([X[0] + j(q + 60) * w, Y[1] + (Y[0] - Y[1]) * q / n]);
    g.beginPath(); pts.forEach((p, q) => { const o = pts[(q + 1) % pts.length]; g[q ? 'quadraticCurveTo' : 'moveTo'](...(q ? [p[0], p[1], (p[0] + o[0]) / 2, (p[1] + o[1]) / 2] : [(p[0] + o[0]) / 2, (p[1] + o[1]) / 2])); }); g.closePath(); }; };
  const far = 0.885 ** (deep * rings); for (let i = 0; i <= rings; i++) { const s = 0.885 ** i; if (s < far) break; at(s)(i); g.fillStyle = C.STRATA[i % C.STRATA.length]; g.fill(); g.fillStyle = `rgba(20,8,4,${Math.min(0.5, i * 0.017)})`; g.fill(); g.strokeStyle = 'rgba(20,8,4,.28)'; g.lineWidth = Math.max(1, 3 * s); g.stroke(); }
  at(far)(99); g.fillStyle = '#e6e3da'; g.fill(); g.fillStyle = `rgba(20,8,4,${deep * 0.35})`; g.fill();
};

// ---- the screen itself
const art = $('load-art'), pen = art.getContext('2d'), began = performance.now(), HOLD = C.quick ? 0 : 2600; let goal = 0, shown = 0, quip = -1, over = false, hurry = false;
function draw(t) {
  if (over) return; const d = Math.min(2, devicePixelRatio || 1), { w, h } = C.screen; if (art.width !== Math.round(w * d) || art.height !== Math.round(h * d)) { art.width = Math.round(w * d); art.height = Math.round(h * d); }
  const ready = C.quick || hurry ? 1 : Math.min(1, (t - began) / HOLD); shown += (Math.min(goal, 0.08 + ready * 0.92) - shown) * (C.quick ? 1 : 0.12); if (goal >= 1 && ready >= 1 && shown > 0.985) shown = 1;
  pen.setTransform(d, 0, 0, d, 0, 0); C.drawTunnel(pen, w, h, shown); const narrow = w < 820, big = Math.min(w * (narrow ? 0.86 : 0.42), h * 0.68), x = w * 0.06;
  const k = pen.createLinearGradient(0, h - 250, 0, h); k.addColorStop(0, 'rgba(18,12,8,0)'); k.addColorStop(0.5, 'rgba(18,12,8,.86)'); k.addColorStop(1, 'rgba(18,12,8,.97)'); pen.fillStyle = k; pen.fillRect(0, h - 250, w, 250);
  if (document.fonts.check('20px Anton')) C.drawLogo(pen, x, h * 0.09, big, { lines: ['ONE MILLION', 'COATS', 'OF PAINT'] });
  if (C.drawDog) { const z = Math.min(h * 0.22, w * 0.2), b = Math.sin(t / 130); C.drawDog(pen, w * (narrow ? 0.5 : 0.63), h - 52 - z * 1.4 + Math.abs(b) * z * 0.04, z, { tilt: 0.09 + b * 0.09 }); } // sitting on the bar
  const y = h - 58, W = w - x * 2, p = shown * W; pen.fillStyle = '#ffffff24'; pen.fillRect(x, y, W, 18); for (let i = 0; i < 3; i++) { pen.fillStyle = C.STRATA[[1, 2, 10][i]]; pen.fillRect(x, y + i * 6, Math.max(0, p - (i === 1 ? 0 : 5 + i * 4 * Math.abs(Math.sin(p * 0.05 + i)))), 6.5); } // the bar is three coats
  pen.save(); pen.translate(x + p, y + 9); pen.strokeStyle = '#b9c2c6'; pen.lineWidth = 4; pen.lineJoin = 'round'; pen.beginPath(); pen.moveTo(0, 0); pen.lineTo(0, 27); pen.lineTo(19, 27); pen.lineTo(19, 34); pen.stroke(); pen.fillStyle = '#d8452e'; pen.beginPath(); pen.roundRect(13, 32, 12, 34, 5); pen.fill(); pen.fillStyle = '#fff4dc'; pen.beginPath(); pen.roundRect(-8, -20, 16, 40, 5); pen.fill(); pen.fillStyle = 'rgba(20,8,4,.16)'; for (let i = 0; i < 4; i++) pen.fillRect(-8, -20 + ((p * 0.5 + i * 11) % 40), 16, 3); pen.restore(); // a roller on the end of it
  const q = Math.min(QUIPS.length - 1, (t - began) / 900 | 0); if (q !== quip) { quip = q; $('quip').textContent = QUIPS[q]; } $('load-count').textContent = `${Math.floor(shown * 1e6).toLocaleString('en-US')} of 1,000,000`; $('load').setAttribute('aria-valuenow', Math.round(shown * 100)); requestAnimationFrame(draw);
}
requestAnimationFrame(draw);
const skip = () => { hurry = true; }; addEventListener('keydown', skip); addEventListener('pointerdown', skip);
C.loading = {
  // Say how far along we are, and give the screen a moment to show it.
  at: p => { goal = Math.max(goal, p); return new Promise(r => { let done = false; const f = () => { if (!done) { done = true; r(); } }; requestAnimationFrame(() => setTimeout(f)); setTimeout(f, 60); }); }, // a hidden window gets no frames, so do not depend on them
  async finish() { goal = 1; const end = performance.now() + 9000; while (shown < 1 && performance.now() < end && !document.hidden) await new Promise(r => setTimeout(r, 30)); removeEventListener('keydown', skip); removeEventListener('pointerdown', skip); over = true; const roll = $('wipe'), wait = ms => new Promise(r => setTimeout(r, ms)); if (C.quick || matchMedia('(prefers-reduced-motion: reduce)').matches) return $('load').remove(); roll.className = 'in'; await wait(330); $('load').remove(); await wait(60); roll.className = 'out'; setTimeout(() => { if (roll.className === 'out') roll.className = ''; }, 380); },
  fail(text) { over = true; $('load').remove(); $('broken').textContent = text; $('broken').hidden = false; },
};
const script = src => new Promise((ok, no) => { const s = document.createElement('script'); s.src = src; s.onload = ok; s.onerror = () => no(new Error(`could not load ${src}`)); document.body.append(s); });
(async () => {
  await document.fonts.load('400 20px Anton').catch(() => {}); const fonts = Promise.race([Promise.all(FONTS.map(f => document.fonts.load(f).catch(() => {}))), new Promise(r => setTimeout(r, 4000))]);
  for (let i = 0; i < FILES.length; i++) { if (FILES[i] === 'js/main.js') await fonts; await script(FILES[i]); await C.loading.at((i + 1) / FILES.length * 0.55); }
  await C.start();
})().catch(e => { console.error(e); C.loading.fail('Something went wrong while loading. Your save is safe. Close the game and open it again.'); });
}
