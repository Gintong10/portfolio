{
const C = globalThis.Coats, T = THREE, $ = id => document.getElementById(id), { W, H, ROOM } = C;
const RADIUS = 0.24, EYE = 1.6, DUCK = 0.78; // DUCK: how far down you go when you crouch
const sim = new C.Sim(), sound = new C.Sound(), settings = new C.Settings(), feats = new C.Feats(), whole = n => Math.floor(n).toLocaleString('en-US');
const blank = () => { sim.curios = []; sim.shifts = 0; sim.reset(); };
// If the newest save cannot be read, try the one before it, and keep the bad one so it is never lost for good.
// soon() is for saves in the middle of play: the wall is copied at once and packed over the next few frames. A full save() replaces one that is still being packed.
const store = { packing: null, again: false, save(now) { this.packing = null; this.again = false; C.disk[now ? 'now' : 'write']('save', sim.save()); }, soon() { if (this.packing) this.again = true; else this.packing = sim.packing(); }, pack() { const r = this.packing.next(); if (!r.done) return; this.packing = null; C.disk.write('save', r.value); if (this.again) { this.again = false; this.soon(); } }, load() { for (const t of C.disk.read('save')) try { sim.load(t); return; } catch (e) { console.warn('save not readable', e.message); blank(); C.disk.write('broken', t); } } };
store.load();

// Khronos PBR Neutral: rolls off highlights but keeps paint the colour it was mixed.
T.ShaderChunk.tonemapping_pars_fragment = T.ShaderChunk.tonemapping_pars_fragment.replace('vec3 CustomToneMapping( vec3 color ) { return color; }', `vec3 CustomToneMapping( vec3 color ) { color *= toneMappingExposure; float x = min(color.r, min(color.g, color.b)); color -= x < .08 ? x - 6.25*x*x : .04;
  float peak = max(color.r, max(color.g, color.b)); if (peak < .76) return color; float d = .24, np = 1. - d*d/(peak + d - .76); color *= np/peak; return mix(color, vec3(np), 1. - 1./(.15*(peak - np) + 1.)); }`);
let gl, scene, cam; try { gl = new T.WebGLRenderer({ canvas: $('view'), antialias: true, powerPreference: 'high-performance' }); if (!gl.capabilities.isWebGL2) throw new Error('WebGL2 missing'); gl.localClippingEnabled = true; /* window.js keeps what flies past out of the tunnel */ } catch (e) { console.error(e); }

C.start = async function () {
if (!gl) return C.loading.fail(globalThis.desktop ? 'This game needs a graphics card that can run WebGL 2. Updating the graphics driver usually fixes this.' : 'This game needs WebGL2, which this browser has turned off. Try a current version of Chrome, Firefox, Edge or Safari.');
gl.shadowMap.enabled = true; gl.shadowMap.type = T.PCFSoftShadowMap; gl.toneMapping = T.CustomToneMapping; gl.toneMappingExposure = 1; gl.autoClear = false;
scene = new T.Scene(); cam = new T.PerspectiveCamera(66, 1, 0.03, 130); scene.background = new T.Color('#1a1411'); scene.fog = new T.FogExp2('#2a1c14', 0.012); cam.rotation.order = 'YXZ';
const at = C.loading.at, paint = new C.Paint(sim); await at(0.62); const room = new C.Room(scene); await at(0.7); const hands = new C.Hands(); await at(0.78); const fx = new C.Fx(scene, paint, sim), bots = []; scene.add(paint.group); const loot = new C.Loot(scene, paint, sim), props = new C.Props(scene, paint, sim, room, fx), strips = new C.Strips(scene, paint, sim, fx);
paint.gl = gl; const shade = new C.Shade(gl, room.sun); scene.onBeforeRender = (_, s, c) => { paint.see(c, gl.domElement.height); shade.look(s, c); };
const head = new T.SpotLight('#fff3df', 0, 30, 0.95, 0.9, 0.75); scene.add(head, head.target);
const me = { x: 0.35, z: 2.75, y: 0, vy: 0, yaw: 0, pitch: -0.05, walk: 0, vx: 0, vz: 0, low: 0 }, turn = new T.Vector2();
let playing = false, locked = false, press = false, armed = true, prev = null, phase = 0, now = 0, shake = 0, debt = 0, target = null, contact = null, clunk = 0, noteLeft = 0, saveAt = 10, moved = 0, spot = null, textLeft = 0, textWait = 6, honk = 0, station = null, stare = 0, featLeft = 0, checkAt = 1;
const S = settings.v, input = new C.Input(settings), keyName = C.key; C.key = id => (input.pad && { throw: 'the left trigger', radio: 'Y' }[id]) || (C.touch && { throw: 'The pink button', radio: 'The blue button' }[id]) || keyName(id);

// The readouts are as big as you like, but never too big for the window. The style sheet knows two sizes from here: --k for the buttons and --z for the readouts.
let zoomed = 1; const room4 = () => { const page = document.documentElement; zoomed = C.touch ? Math.min(S.hud * (C.screen.h > 650 ? 1.3 : 1), C.screen.h / 330, C.screen.w / 640) : Math.min(S.hud, page.clientHeight / 440, page.clientWidth / 580); if (C.touch) for (const [k, v] of [['--k', Math.max(0.85, Math.min(1.3, zoomed))], ['--z', zoomed]]) page.style.setProperty(k, v); Object.assign($('hud').style, { width: `${100 / zoomed}%`, height: `${100 / zoomed}%`, transform: `scale(${zoomed})` }); };
let SHARP = Math.min(devicePixelRatio || 1, 2), density = SHARP, seen = 0, late = 0, warm = 0, good = 0, tries = 0, spent = 0, even = 0, lazy = 0, best30 = 0; // density: rendered pixels per screen pixel. It drops when frames are late, and climbs back more slowly each time
const PACE = `${C.shelf ?? ''}coats-pace-v1`, least = () => Math.min(1, 540 / C.screen.h); // never softer than 540 lines. What this computer could manage is remembered, so a slow one starts at the right place
try { const k = +localStorage.getItem(PACE); if (k > 0 && k < 1) density = Math.max(least(), SHARP * k); } catch { /* storage can be blocked */ }
let side = C.screen.turned, sized = ''; const seenAs = () => `${innerWidth},${innerHeight}`; // a phone can turn round without telling anyone, or tell it too early, so frame() looks at this too
function size() { sized = seenAs(); C.screen.read(); const { w, h } = C.screen; gl.setPixelRatio(density); gl.setSize(w, h, false); cam.aspect = hands.cam.aspect = w / h; cam.updateProjectionMatrix(); hands.cam.updateProjectionMatrix(); room4(); }
addEventListener('resize', () => { sharpen(); }); size();
function sharpen() { const top = Math.min(devicePixelRatio || 1, 2), auto = S.sharp === 'auto'; SHARP = auto ? top : top * S.sharp; density = auto ? Math.min(SHARP, Math.max(least(), density)) : SHARP; size(); }
function retune(d) { density = d; size(); good = 0; try { localStorage.setItem(PACE, (d / SHARP).toFixed(3)); } catch { /* storage can be blocked */ } }

// ---- menu, settings and mouse
const NOISES = { move: () => sound.move(), select: () => sound.select(), back: () => sound.back(), honk: () => sound.honk(), think: () => sound.think(), whine: () => sound.whine() };
const lock = async () => { if (C.touch || input.pad || document.pointerLockElement === $('view')) return; for (let i = 0; i < 6 && playing; i++) { try { await (S.raw ? $('view').requestPointerLock({ unadjustedMovement: true }).catch(() => $('view').requestPointerLock()) : $('view').requestPointerLock()); return; } catch { await new Promise(r => setTimeout(r, 260)); } } }; // browsers refuse for a second after Esc. Without the lock, moving the mouse still turns you
const wipe = async f => { const e = $('wipe'); if (C.quick || matchMedia('(prefers-reduced-motion: reduce)').matches) return f(); e.className = 'in'; await new Promise(r => setTimeout(r, 330)); f(); await new Promise(r => requestAnimationFrame(() => requestAnimationFrame(r))); e.className = 'out'; setTimeout(() => { if (e.className === 'out') e.className = ''; }, 380); };
let busy = false; const once = f => async (...a) => { if (busy) return; busy = true; try { await f(...a); } finally { busy = false; } };
const menu = new C.Menu({ sim, settings, feats, act: {
  resume: once(async () => { sound.start(); spread(); if (menu.kind === 'pause') { sound.select(); enter(); } else { sound.select(); await wipe(() => { stage(false); enter(); }); } }),
  start: once(async shift => { sound.start(); spread(); sound.select(); await wipe(() => { restart(shift); stage(false); enter(); store.save(); }); }),
  title: once(async () => { store.save(); sound.back(); await wipe(title); }),
  quit: once(async () => { if (playing || menu.kind === 'pause') store.save(true); globalThis.desktop.quit(); }),
  sound: (n, id) => { sound.start(); if (id === 'dog') return sound.whine(); if (id !== 'music' || playing) NOISES[n]?.(); },
} });
function enter() { menu.close(); $('hud').hidden = false; playing = true; input.clear(); press = false; edge.set(0, 0); lock(); thumbs?.show(true); stuck = false; if (C.touch && history.state?.coats !== 1) history.pushState({ coats: 1 }, ''); }
function pause() { if (!playing) return; playing = false; press = false; letSlip(); thumbs?.show(false); $('hud').hidden = true; input.clear(); document.exitPointerLock?.(); sound.radio(0, 0); sound.tune(false); sound.scrape(sim.tool, 0, false); store.save(); menu.open('pause'); }
function title() { playing = false; thumbs?.show(false); $('hud').hidden = true; stage(true); document.exitPointerLock?.(); sound.radio(0, 0); sound.tune(false); sound.scrape(sim.tool, 0, false); menu.open('title'); }

// ---- the title scene: the dog, sitting in a tunnel that is not yours yet
const star = new C.Dog(), OFF = 60, DEEP = 230000; star.g.position.set(OFF + 0.6, 0, -10.2); star.g.visible = false; scene.add(star.g); let posing = false;
function stage(on) { if (posing === on) return; posing = on; paint.pose(on ? DEEP : null, OFF); star.g.visible = on; for (const o of [room.trolley, room.pets, room.cabinet.g, room.outside.g, fx.mesh, ...bots]) o.visible = !on; $('note').style.visibility = ''; }
star.onBurp = () => sound.burp();

// ---- settings take effect at once, behind the menu
const APPLY = {
  full: v => { if (globalThis.desktop) desktop.window({ full: v, size: S.size }); else if (settled) wanted = v; if (globalThis.desktop) return; if (v !== !!document.fullscreenElement) (v ? document.documentElement.requestFullscreen() : document.exitFullscreen()).catch(() => {}); }, size: v => globalThis.desktop?.window({ full: S.full, size: v }), sharp: () => { if (warm) density = Math.min(devicePixelRatio || 1, 2); warm = 0; shade.rest = 1; paint.blur = 1; sharpen(); },
  shadows: v => { const n = +v; room.sun.castShadow = n > 0; if (n && room.sun.shadow.mapSize.x !== n) { room.sun.shadow.mapSize.set(n, n); room.sun.shadow.map?.dispose(); room.sun.shadow.map = null; } }, flakes: v => { fx.many = +v; }, fov: v => { cam.fov = hands.cam.fov = v; size(); }, bright: v => { gl.toneMappingExposure = v; }, fps: v => { $('fps').hidden = !v; },
  master: v => sound.volume('master', v), effects: v => sound.volume('effects', v), dog: v => sound.volume('dog', v), music: v => sound.volume('music', v), hud: () => room4(), dot: v => { $('cross').style.visibility = v ? '' : 'hidden'; }, texts: v => { if (!v) { $('phone').hidden = true; textLeft = 0; } },
};
settings.onChange = (id, v) => APPLY[id]?.(v);
// An Android phone hides its own bars while you play, so that a thumb at the edge walks and does not go back a page. An iPhone cannot do that without putting a cross over the game.
let wanted = true, settled = false; function spread() { if (C.touch && C.droid && wanted && document.fullscreenEnabled && !document.fullscreenElement) document.documentElement.requestFullscreen({ navigationUI: 'hide' }).then(() => globalThis.screen.orientation?.lock?.('landscape')).catch(() => {}); }
if (C.touch) addEventListener('popstate', () => { if (playing) pause(); else if (!menu.box.hidden && menu.stack.length) { history.pushState({ coats: 1 }, ''); menu.back(); } }); // the back button pauses, then goes back through the menu, and only then leaves
document.addEventListener('fullscreenchange', () => { if (!globalThis.desktop) { S.full = !!document.fullscreenElement; menu.box.querySelector('#set-full')?.redraw(); } });
globalThis.desktop?.on('full', v => { S.full = v; settings.store(); menu.box.querySelector('#set-full')?.redraw(); }); globalThis.desktop?.on('pause', pause); globalThis.desktop?.on('closing', () => { if (playing || menu.kind === 'pause') store.save(true); desktop.quit(true); });
feats.onNew = f => { const e = $('feat'); $('feat-art').src = `img/feats/${f.id}.jpg`; $('feat-name').textContent = f.name; $('feat-text').textContent = f.text; e.hidden = false; e.style.animation = 'none'; void e.offsetWidth; e.style.animation = ''; featLeft = 5; sound.feat(); };

document.addEventListener('pointerlockchange', () => { const on = document.pointerLockElement === $('view'), was = locked; locked = on; edge.set(0, 0); steady.reset(performance.now(), 50); if (was && !on && playing) pause(); }); // the first report after locking is often where the mouse was, not how far it went
const edge = new T.Vector2();
const steady = new C.Steady(); let lag = 17; document.documentElement.addEventListener('mouseleave', () => edge.set(0, 0)); // outside the window, the edge must not go on turning you
addEventListener('mousemove', e => { if (!playing || input.pad || C.touch) return; const go = steady.move(e.movementX, e.movementY, performance.now(), lag); if (go) look(go[0], go[1] * (S.invert ? -1 : 1), S.sens); if (!locked) edge.set(e.clientX < 40 ? -1 : e.clientX > innerWidth - 40 ? 1 : 0, e.clientY < 40 ? -1 : e.clientY > innerHeight - 40 ? 1 : 0); });
function look(dx, dy, sens = 1) { if (grab) sens *= C.going(grab) ? 0.4 : 0.75 - 0.5 * Math.sqrt(C.stretch(grab, hand.along)); me.yaw -= dx * 0.0022 * sens; me.pitch = Math.max(-1.5, Math.min(1.5, me.pitch - dy * 0.0022 * sens)); turn.x += dx; turn.y -= dy; }
function squeeze() { if (target) return use(); if (S.toggle && press && armed && (grab || !spot)) { press = false; return; } press = true; if (spot) rip(); if (contact) onward(); armed = true; }
function onward() { if (sim.phase !== 'reveal' || !sim.nextEra()) return; const was = C.span; paint.setEra(); note(null); if (C.span > was) widen(); }
// Some rooms are wider than the one before. The tunnel opens up around you.
let opening = 1; function widen() { opening = 0; paint.fit(sim.era, 0); sound.release(); shake = 1.8; input.shake(0.8, 1, 900); }
function open(dt) {
  if (opening >= 1) return; opening = Math.min(1, opening + dt / 1.5); const k = opening ** 2 * (3 - 2 * opening); paint.fit(sim.era, k); shake = Math.max(shake, 1.3 * (1 - opening) + 0.25); const side = C.wide / 2;
  for (let i = 0; i < 3; i++) { const x = Math.random() < 0.5 ? 3 + Math.random() * 20 : W - 3 - Math.random() * 20, top = Math.random() < 0.4, cx = top ? Math.random() * W : x, cy = top ? 4 : Math.random() * H; fx.flakes(cx, cy, 5, 14, paint.colourAt(sim.start, cx, cy), 1.8, 1.4); puffed.set(top ? (Math.random() * 2 - 1) * side : Math.sign(x - W / 2) * side, top ? C.tall : Math.random() * C.tall, me.z - 1.5 + Math.random() * 3); fx.poof(puffed, dir.clone().negate().setY(-0.3), 1, 0.35 * C.span, '#d9cdb8', 0.4); }
}
// After loading a room deep in the wall, you and both shops are already there. Nobody wants to walk two hundred metres first.
function arrive() {
  room.settle(sim); if (room.goal === null) return; for (let d = 1.4 + C.span * 0.9; d < 12; d += 0.2) for (const x of [0.2, -0.3, 0.6, 0]) { const z = -room.clear + d; if (z < 0 && free(x, z)) { me.x = x; me.z = z; return; } }
}
function letGo() { if (!S.toggle || sim.phase === 'end') press = false; }
addEventListener('mousedown', e => { if (!playing || C.touch || e.target.closest?.('#menu')) return; if (!locked) lock(); if (e.button === 2) return toss(); if (!e.button) squeeze(); });
addEventListener('mouseup', e => { if (!e.button && !C.touch) letGo(); }); addEventListener('contextmenu', e => e.preventDefault()); addEventListener('blur', () => { press = false; if (S.away) sound.mute(true); if (playing && !C.quick) pause(); }); addEventListener('focus', () => sound.mute(false));
const playlist = () => station ?? sim.levels.radio; function tune() { const s = playlist(); station = s < 0 ? (sim.levels.radio ? 1 : 0) : s === 0 ? -1 : s < sim.levels.radio ? s + 1 : 0; sound.clunk(); } // the stations you own, then the tune, then nothing
// ---- changing tools. k: 1 for the next one, -1 for the one before. Not while you hold on to a strip, and not with a pen in your hand
let rolled = 0, rolledAt = 0, stepped = 0, named = 0;
function change(k) {
  if (!playing || grab || sim.phase === 'end') return; const to = sim.tool + k; if (to < 0 || to > sim.owned) { if (sim.owned) { sound.move(); } return; }
  const eats = C.TOOLS[to].id === 'dog', sold = eats ? sim.worth : 0; if (!sim.take(to)) return; mighty.was = 0; hide('times', true); sound.pick(to / Math.max(1, sim.owned)); input.shake(0.12, 0.35, 45); kick.u += 0.25; if (sold >= 0.01) { gain(sold); pulse('money'); } nameTool();
}
function nameTool() { set('belt-name', sim.gear.name); hide('belt-name', false); named = 1.5; const s = $('slots'); s.classList.remove('go'); void s.offsetWidth; s.classList.add('go'); }
// A wheel comes in clicks, a trackpad in a long stream. One click is one tool. In a stream you have to go some way for each.
addEventListener('wheel', e => { if (!playing || e.ctrlKey) return; const d = e.deltaY * (e.deltaMode === 1 ? 33 : e.deltaMode === 2 ? 400 : 1), t = performance.now(), flows = t - rolledAt < 60; rolledAt = t; if (!d) return; if (!flows || Math.sign(d) !== Math.sign(rolled)) rolled = 0; rolled += d; if ((flows && Math.abs(rolled) < 100) || t - stepped < 75) return; rolled = 0; stepped = t; change(Math.sign(d)); }, { passive: true });
const along = code => { const k = input.is(code, 'next') ? 1 : input.is(code, 'prev') ? -1 : 0, t = performance.now(), to = sim.tool + k; if (!k || t - stepped < 95 || to < 0 || to > sim.owned) return; stepped = t; change(k); }; // a key held down runs along the belt, and stops at the end
addEventListener('keydown', e => { if (e.code === 'F11' || (e.code === 'Enter' && e.altKey)) { e.preventDefault(); if (!e.repeat) { settings.set('full', !S.full); menu.box.querySelector('#set-full')?.redraw(); } return; } if (!playing) return; if (['Space', 'ArrowUp', 'ArrowDown', 'ArrowLeft', 'ArrowRight', 'Tab'].includes(e.code)) e.preventDefault(); if (e.repeat) return along(e.code); if (input.is(e.code, 'use')) squeezeOrUse(); if (input.is(e.code, 'throw')) toss(); if (input.is(e.code, 'radio')) tune(); if (input.is(e.code, 'next')) { stepped = performance.now() + 160; change(1); } if (input.is(e.code, 'prev')) { stepped = performance.now() + 160; change(-1); } if (input.is(e.code, 'pause') || e.code === 'Escape') { e.stopImmediatePropagation(); pause(); } }, true);
const squeezeOrUse = () => { if (target) use(); };
input.onPress = i => { sound.start(); if (!playing) { if (i === 0) menu.press(); if (i === 1) menu.back(); if (i === 4) menu.turn(-1); if (i === 5) menu.turn(1); if (i === 9 && menu.kind === 'pause') menu.act.resume(); return; } if (i === 7 || i === 2) squeeze(); if (i === 5 || i === 6) toss(); if (i === 3) tune(); if (i === 14 || i === 12) change(-1); if (i === 15 || i === 13) change(1); if (i === 9) pause(); };
input.onLift = i => { if (i === 7 || i === 2) letGo(); }; input.onNav = (x, y) => menu.nav(x, y); input.onLost = pause;
addEventListener('pagehide', () => { if (playing || menu.kind === 'pause') store.save(true); }); document.addEventListener('visibilitychange', () => { if (document.hidden) { if (playing) C.touch ? pause() : store.save(); sound.scrape(sim.tool, 0, false); } });
function restart(shift) { if (shift) sim.shifts++; else { sim.shifts = 0; sim.curios = []; } sim.reset(); props.clear(); strips.clear(); letSlip(); station = null; $('phone').hidden = true; textWait = 6; textLeft = 0; Object.assign(pen, { len: 0, idle: 0, last: null, hired: 0 }); if (paint.covers[C.ERAS.length]) { paint.covers[C.ERAS.length].t.dispose(); delete paint.covers[C.ERAS.length]; } paint.setEra(); fx.clear(); loot.clear(); owed = 0; pay = null; burped = true; room.dog.clear(); hands.pouring = 0; gainLeft = 0; $('gain').hidden = true; mighty.was = 0; hide('times', true); fresh = false; bots.splice(0).forEach(b => scene.remove(b)); Object.assign(me, { x: 0.35, z: 2.75, y: 0, yaw: 0, pitch: -0.05, low: 0 }); room.trolley.position.copy(room.home); room.leave(); opening = 1; note(null); }

// ---- using things
const mouth = new T.Vector3(), LIP = new T.Vector3(0.05, 0.08, -0.04); let owed = 0, burped = true, worth = 0, pay = null;
room.dog.onFull = () => { if (playing) sound.bark(); };
const NOISE = { sneeze: 'sneeze', sleep: 'snore', howl: 'howl', lick: 'lick', wake: 'bark', land: 'thud', fly: 'munch' };
room.dog.onAct = a => { if (playing && NOISE[a] && Math.hypot(me.x - room.trolley.position.x, me.z - room.trolley.position.z) < 5) sound[NOISE[a]](); };
room.dog.onBurp = big => { burped = true; if (!playing) return; big ? sound.bigBurp() : sound.burp(room.dog.heft); if (big) shake = Math.max(shake, 0.9); worth = Math.min(1, Math.log10(1 + owed) / 8);
  const n = Math.min(170, Math.round((10 + 82 * worth + 34 * room.dog.heft) * (big ? 1.5 : 1))), rate = 18 + 40 * worth; pay = { total: owed, each: owed / n, n, rate, big, v: C.billFor(owed) }; room.dog.unload(n, rate, big ? 1.5 : 0.42); }; // the more it is, the longer and the thicker it comes
// What comes out, one piece at a time. Small change at first, then bills, then whole bundles. The last one is the big one.
room.dog.onDrop = (p, i, late, last) => { if (!pay) return; const { n, v, total } = pay, less = C.BILLS[Math.max(0, C.BILLS.indexOf(v) - (i % 3 === 1 && !last ? 1 : 0))], kind = total < 1 ? (last || i % 3 === 2 ? 'bill' : 'coin') : total < 100 ? (last && total >= 20 ? 'bundle' : last || i % 2 ? 'bill' : 'coin') : total < 5000 ? (last || i % 4 === 3 ? 'bundle' : i % 4 === 1 ? 'coin' : 'bill') : last || i % 5 < 3 ? 'bundle' : i % 5 === 3 ? 'bill' : 'coin';
  fx.drop(p, kind, less, { late, i, worth: pay.each, far: n > 1 ? i / (n - 1) : 1, last, reach: p.distanceTo(hooks.lap) }); if (!i || last) fx.poof(p, puffed.subVectors(cam.position, p).setY(0.1).normalize(), last ? 5 : 3, last ? 0.13 : 0.08, '#a9b84a', 0.55); if (!playing) return;
  if (!i) sound.spill(n / pay.rate, worth); sound.plop(last, worth); if (last) shake = Math.max(shake, 0.2 + worth * 0.5); };
const puffed = new T.Vector3(); let ticked = 0;
function use() {
  if (!target) return; const id = target.userData.id;
  if (id === 'dog') { // the sale counts at once; the readout goes up as each piece reaches you
    const dog = room.dog; if (sim.bucket < 0.5) { dog.stroke(); sim.stats.pets++; input.shake(0.2, 0.5, 90); return sound.whine(); }
    const mix = hands.recent, c = mix.length ? [0, 1, 2].map(i => mix.reduce((s, q) => s + q[i], 0) / mix.length) : null, n = Math.min(1600, 8 * sim.bucket ** 0.45), heft = (n / 1600) ** 0.6, secs = 0.45 + 1.25 * heft; // the more there is, the more you see and the longer it pours
    fx.feed(n, secs, heft, mix); hands.pour(sim.bucket, secs); sound.munch(secs, heft); input.shake(0.2 + heft * 0.3, 0.5, 90 + heft * 900); const { got, big } = sim.pour(); owed += got; burped = false; dog.eat(c, big, secs, heft); return; }
  if (id === 'tool' && sim.tool !== sim.owned) mighty.was = mighty.shown = sim.topForce; // the leap is from the best you had, not from the one you were holding
  if (sim.buy(id)) { if (id === 'radio') station = sim.levels.radio; if (id === 'meter') { hide('flow', false); pulse('flow'); } const big = id === 'tool' || id === 'bucket'; if (id === 'tool') { fresh = true; nameTool(); } sound.buy(big); pulse('money'); store.soon(); if (big && sim.phase === 'scrape') { note(label(id)); noteLeft = 4; } } else sound.clunk();
}
function toss() { if (sim.throwCan()) { sound.toss(); const d = new T.Vector3(); cam.getWorldDirection(d); fx.can(cam.position, d); } else if (sim.levels.strip) sound.clunk(); }
const label = id => id === 'tool' ? [sim.gear.name, `${C.power(C.needles(sim.tool))} needle power. ${sim.gear.blurb}.`] : [sim.vessel.name, `${sim.capacity >= 1e9 ? 'Holds everything.' : `Holds ${whole(sim.capacity)} flakes.`} ${sim.vessel.blurb}.`];
const pulse = id => { const e = $(id); e.classList.remove('pulse'); void e.offsetWidth; e.classList.add('pulse'); };
function rip() { const s = spot; spot = null; press = true; armed = true; if (s.kind === 'corner') take(s); else sim.rip(s); }

// ---- pulling on a loose corner. Hold on to it and drag it across the wall by looking where you want it to go. The more it strains, the heavier the view gets.
const grip = new T.Vector3(), foot = new T.Vector3(); let grab = null, tension = 0, zoom = 0, crumb = 0, patter = 0;
const hand = { along: 0, across: 0, yaw: 0, pitch: 0 }; // how far the loose end has been dragged, in cells
function take(s) { grab = s; s.held = true; Object.assign(hand, { along: s.at + 8, across: 0, yaw: me.yaw, pitch: me.pitch }); crumb = 0; sim.look(s); sound.grip(); input.shake(0.2, 0.4, 60); }
function letSlip() { if (grab) grab.held = false; grab = null; tension = 0; prev = null; sound.pull(0, 0); }
function tug(dt) {
  const s = grab; paint.world(s.x, s.y, foot); const far = cam.position.distanceTo(foot); if (!playing || !sim.canScrape || !sim.spots.includes(s) || far > Math.max(4.3, C.reach(sim)) || (!press && !C.going(s))) return letSlip();
  const k = Math.max(0.9, Math.min(2.4 * C.span, far)) / C.cell, right = (hand.yaw - me.yaw) * k, down = (hand.pitch - me.pitch) * k; hand.yaw = me.yaw; hand.pitch = me.pitch; hand.along += right * s.ux + down * s.uy; hand.across += down * s.ux - right * s.uy;
  if (!C.going(s) && (hand.along < s.at - 60 || Math.abs(hand.across) > 170)) return letSlip(); sim.pull(s, dt, hand.along); // it slips out of your fingers if you drag it the wrong way
  const speed = Math.min(1, s.v / 520); tension = speed ? 1 : s.strain * (0.4 + 0.6 * s.gave / 4); sound.pull(speed ? 0 : tension, speed); shake = Math.max(shake, speed ? 0.55 : tension ** 2 * 0.5); if ((buzz -= dt) < 0) { buzz = 0.07; input.shake(speed ? 0.9 : tension * 0.6, 0.2 + tension * 0.6, 90); }
  crumb += dt * (speed ? 130 : tension * 26); while (crumb > 1) { crumb--; const [x, y] = strips.edges(s, s.at + Math.random() * (speed ? 8 : 30 * s.strain))[Math.random() * 2 | 0]; fx.flakes(x, y, 1, 4, paint.colourAt(sim.depthAt(x, y), x, y), speed ? 1.5 : 0.9, speed ? 1.7 : 0.7, speed ? 0.7 : 0); }
}
let gained = 0, gainLeft = 0; function gain(v, big, huge) { gained = (gainLeft > 0 ? gained : 0) + v; gainLeft = huge ? 4.4 : big ? 3.4 : 2.6; const e = $('gain'); e.textContent = `+${huge ? '$' + Math.round(gained).toLocaleString('en-US') : C.money(gained)}`; e.className = huge ? 'big huge' : big || (e.className && !e.hidden) ? 'big' : ''; e.hidden = false; e.style.fontSize = ''; const most = C.screen.w / zoomed * 0.7, w = e.offsetWidth; const k = Math.min(1, most / w, C.screen.h / zoomed * 0.24 / e.offsetHeight); if (k < 1) e.style.fontSize = `${parseFloat(getComputedStyle(e).fontSize) * k}px`; e.style.animation = 'none'; void e.offsetWidth; e.style.animation = ''; }
room.outside.sound = k => sound[k](); const hooks = { lap: new T.Vector3(), pocketed: c => { owed = Math.max(0, owed - c.worth); if (!playing) return; if (c.tip) { if (now - ticked > 0.3) { ticked = now; pulse('money'); } return; } sound.pocket(c.kind, c.far, c.last, worth); if (c.last || now - ticked > 0.11) { ticked = now; pulse('money'); input.shake(c.last ? 0.5 : 0.08, c.last ? 0.7 : 0.25, c.last ? 160 : 60); } if (c.last && pay) { gain(pay.total, pay.big); shake = Math.max(shake, 0.25 + worth * 0.5); } }, land: k => { if (now - (hooks.landed ?? -1) > 0.05) { hooks.landed = now; sound.land(k); } }, pocket: new T.Vector3(), cup: new T.Vector3(), mouth: new T.Vector3(), thud: () => sound.thud(), burst: (x, y) => sim.splash(x, y), miss: () => { sound.clunk(); sim.cooldown = Math.min(sim.cooldown, 2); } };

// ---- walking. Paint is solid until you have dug it out.
// How high you have to step up to stand here: paint left along the floor.
function ledge(x, z) { if (z - RADIUS < 0) for (let y = 0.45; y > 0.01; y -= 0.05) if (paint.blocked(x, z, RADIUS * 0.7, y - 0.05, y, 0.0012)) return y; return 0; }
// Is there no paint where your body would be? low: 0 standing, 1 crouching
function fits(x, z, low) { if (z - RADIUS >= 0) return true; const g = ledge(x, z); return !paint.blocked(x, z, RADIUS, g + 0.46, g + 1.72 - low * DUCK); }
function free(x, z) {
  if ((z > -0.1 && Math.abs(x) > ROOM.x - RADIUS) || z > ROOM.z - RADIUS) return false;
  for (const b of room.blocks) if (Math.abs(x - b.x) < b.w + RADIUS && Math.abs(z - b.z) < b.d + RADIUS) return false;
  const t = room.trolley.position; if (Math.abs(x - t.x) < 0.24 + RADIUS && z > t.z - 2.2 - RADIUS && z < t.z + C.REAR - 0.09 + RADIUS) return false;
  return fits(x, z, me.low);
}
// Something has moved into you. Go to the nearest place where you fit, and nowhere else.
function shove(dt) {
  for (const r of [0.05, 0.12, 0.22, 0.35, 0.55, 0.8, 1.2, 1.7, 2.4, 3.4]) for (let i = 0; i < 16; i++) { const a = i * Math.PI / 8, x = me.x + Math.sin(a) * r, z = me.z + Math.cos(a) * r; if (free(x, z)) { const k = Math.min(1, dt * 3 / r); me.x += (x - me.x) * k; me.z += (z - me.z) * k; return; } }
  me.z += dt * 3; me.x *= 1 - Math.min(1, dt * 2); // nowhere near: back the way you came, towards the middle
}
function walk(dt) {
  const on = id => (input.down(id) ? 1 : 0), f = on('forward') - on('back') - input.move[1], s = on('right') - on('left') + input.move[0], l = Math.max(1, Math.hypot(f, s)), duck = on('crouch') || input.now?.buttons[1].pressed || (me.low > 0.02 && !fits(me.x, me.z, 0)) ? 1 : 0; // no standing up into a ceiling
  me.low += (duck - me.low) * (1 - Math.exp(-dt * 13)); if (Math.abs(duck - me.low) < 0.003) me.low = duck; const v = (on('run') ? 4.9 : 3.1) * (1 - me.low * 0.5);
  const gx = (-Math.sin(me.yaw) * f + Math.cos(me.yaw) * s) / l * v, gz = (-Math.cos(me.yaw) * f - Math.sin(me.yaw) * s) / l * v, k = 1 - Math.exp(-dt * 12); me.vx += (gx - me.vx) * k; me.vz += (gz - me.vz) * k;
  if (!free(me.x, me.z)) shove(dt);
  let slack = 1; if (grab) { paint.world(grab.x, grab.y, foot); const dx = me.x - foot.x, dz = me.z - foot.z; if (dx * me.vx + dz * me.vz > 0) slack = Math.max(0.03, Math.min(1, 1 - (Math.hypot(dx, dz) - 1.5 * C.span) / (0.9 * C.span))); } // the strip holds you back until it gives
  const dx = me.vx * dt * slack, dz = me.vz * dt * slack, n = Math.max(1, Math.ceil(Math.hypot(dx, dz) / 0.09)); let go = 0; for (let i = 0; i < n; i++) { const nx = me.x + dx / n, nz = me.z + dz / n; if (free(nx, me.z)) { go += Math.abs(dx) / n; me.x = nx; } if (free(me.x, nz)) { go += Math.abs(dz) / n; me.z = nz; } } // short steps, so that a slow computer does not walk through things
  const ground = ledge(me.x, me.z); if ((input.down('jump') || input.now?.buttons[0].pressed) && me.y <= ground + 0.01) me.vy = 3; me.vy -= 9.5 * dt; me.y += me.vy * dt; if (me.y < ground) { me.y += (ground - me.y) * Math.min(1, dt * 14); if (me.vy < 0) me.vy = 0; }
  const was = me.walk; me.walk += go * 1.9; if (Math.floor(was / Math.PI) !== Math.floor(me.walk / Math.PI) && me.y < ground + 0.05) sound.step(me.z < 0);
}

// ---- what the crosshair is on
const ray = new T.Raycaster(), dir = new T.Vector3(), ARM = C.touch ? 3.3 : 2.7; // ARM: how near the dog and the shops have to be. Walking with a thumb is harder
function aim() {
  cam.getWorldDirection(dir); ray.set(cam.position, dir); ray.far = ARM; const seen = ray.intersectObjects([...room.cards.filter(c => c.visible), room.dog.hit], false)[0], reach = C.reach(sim), far = paint.hit(cam.position, dir, Math.max(2.6 * C.span, reach)), wall = far && far.dist <= reach ? far : null; spot = null;
  target = seen && (!wall || seen.distance < wall.dist) ? seen.object : null; const show = ray.intersectObject(room.cabinet.glass, false)[0]; room.cabinet.point(show && !target && (!wall || show.distance < wall.dist) ? show.point : null); if (!target && sim.canScrape) { spot = props.spotAt(far) ?? null; if (spot && press && armed && playing && (spot.kind !== 'corner' || turn.x * spot.ux - turn.y * spot.uy > 2)) rip(); } return target ? null : wall; // a corner catches on a passing tool only if it is going the right way
}

// ---- thumbs. A finger that slides turns you and scrapes at the same time, because on a phone there is nothing to click with. A tap is a click on the very thing you tapped.
let stuck = false, slack = 0, dab = 0, long = 0, poked = null, glow = 0, writing = null; // stuck: scraping goes on by itself, from the settings. slack: how much longer you keep hold of a strip while you put your thumb down again. dab: what is left of a tap on the wall. writing: where the finger is that writes on the form
const spotted = new T.Vector2(), way = new T.Vector3(), finger = new T.Raycaster();
function under(x, y) { // what is under a finger: a card or the dog, the wall, or something loose on it
  spotted.set(x / C.screen.w * 2 - 1, 1 - y / C.screen.h * 2); finger.setFromCamera(spotted, cam); way.copy(finger.ray.direction); const seen = finger.intersectObjects([...room.cards.filter(c => c.visible), room.dog.hit], false)[0], reach = C.reach(sim), far = paint.hit(cam.position, way, Math.max(2.6 * C.span, reach)), wall = far && far.dist <= reach ? far : null, free = seen && (!wall || seen.distance < wall.dist), thing = free && seen.distance <= ARM ? seen.object : null;
  return { thing, past: free && !thing, wall: free ? null : wall, spot: free || !sim.canScrape ? null : props.spotAt(far) ?? null };
}
const thumbs = C.touch ? new C.Thumbs({ playing: () => playing, walk: (x, y, run) => { input.move = [x, y]; run ? input.thumb.add('run') : input.thumb.delete('run'); },
  down(x, y) { input.pad = false; clunk = 0; long = 0; armed = true; if (grab) { slack = 0; return true; } if (sim.phase === 'end') { if (!sim.signed && under(x, y).wall) writing = [x, y]; return !!writing; } const s = under(x, y).spot; if (s?.kind !== 'corner') return false; spot = null; take(s); return true; },
  move(x, y) { if (writing) writing = [x, y]; },
  drag(dx, dy, ms) { if (writing) return; const k = grab ? 3.8 : contact ? 2.1 : 2.1 * (1 + Math.min(1, Math.hypot(dx, dy) / ms / 1.4)); look(dx * k, dy * k * (S.invert ? -1 : 1), S.sens); }, // quicker when there is no wall in front of you to miss
  up() { writing = null; if (grab) slack = 0.8; },
  tap(x, y) {
    let u = under(x, y); if (u.past) return; // too far away. It must not be mistaken for the card next to it
    for (let i = 0; i < 8 && !u.thing && !u.spot; i++) { const near = under(x + Math.cos(i * 0.785) * 16, y + Math.sin(i * 0.785) * 16); if (near.thing || near.spot) u = near; } // a finger is not a needle
    const thing = u.thing ?? (target === room.dog.hit && !u.wall ? target : null); // missing the dog is forgiven. Missing a card buys nothing
    if (thing) { target = poked = thing; glow = 0.25; return use(); } if (u.spot?.kind === 'bubble') { spot = u.spot; return rip(); }
    if (sim.phase === 'reveal') { if (u.wall || contact) onward(); return; } if (S.toggle && sim.canScrape && contact) { stuck = !stuck; return; } dab = 0.16;
  },
  press(id) { if (id === 'halt') pause(); if (id === 'throw') toss(); if (id === 'radio') tune(); if (id === 'jump') input.thumb.add('jump'); if (id === 'crouch') input.thumb.has('crouch') ? input.thumb.delete('crouch') : input.thumb.add('crouch'); }, lift(id) { if (id === 'jump') input.thumb.delete('jump'); },
  belt(icon, by) { const i = by ? sim.tool + by : icons.indexOf(icon); if (i >= 0 && i !== sim.tool) change(i - sim.tool); },
}) : null;
function tend(dt) { // every frame: is something being pressed?
  $('thumbs').classList.toggle('away', input.pad); if ((glow -= dt) < 0) poked = null; if (!playing || input.pad) return; const ripe = thumbs.ripe(performance.now());
  if (grab && !thumbs.rub) slack -= dt; if (!sim.canScrape) stuck = false; press = ripe || !!writing || stuck || (grab && !thumbs.rub && slack > 0) || (!thumbs.rub && dab > 0); dab -= dt; if (sim.phase === 'end') press = !!writing; // looking round must not scribble on the form
  if (sim.phase === 'reveal' && ripe && armed && contact && (long += dt) > 0.6) { long = 0; armed = false; onward(); } // whoever just goes on rubbing gets there too
}

let held = [0, 0]; // where the tool is. It follows the crosshair only as fast as you can scrape
function scrape(dt, wall) {
  let working = false, removed = 0; contact = fx.pull = null; if (!wall) { prev = null; sim.rest(dt); return 0; }
  if (sim.phase === 'end') { contact = wall.p.clone().applyMatrix4(cam.matrixWorldInverse); return false; }
  const t = sim.gear, on = press && armed && sim.canScrape && !sim.full;
  const from = phase, [hx, hy] = held; if (on && prev) { const dx = wall.cx - held[0], dy = wall.cy - held[1], k = Math.min(1, sim.pace * dt / (Math.hypot(dx, dy) || 1)); held[0] += dx * k; held[1] += dy * k; } else held = [wall.cx, wall.cy];
  if (on) phase += dt * sim.sweep; const a = on ? t.swing : 0, x = held[0] + Math.sin(phase) * a, y = held[1] + Math.cos(phase * 0.5) * a * 0.3;
  if (on) { working = true; const d = sim.depthAt(x, y); if (prev) { if (Math.hypot(held[0] - hx, held[1] - hy) < 170) removed = sim.swing(hx, hy, held[0], held[1], from, phase); swish(hx, hy, from); } else touch(t); removed += sim.hold(x, y, dt); const went = prev ? Math.min(1, Math.hypot(x - prev[0], y - prev[1]) / dt / (t.swing * sim.sweep + 60)) : 0; prev = [x, y]; if (CRIES[t.id] && (honk -= dt) < 0) { const [f, a, b] = CRIES[t.id]; honk = a + Math.random() * b; sound[f](); } moved = Math.min(1, t.swing / 40 + 0.3) * (0.3 + 0.7 * went) * (0.62 + 0.38 * Math.min(1, sim.speed)); // you can hear every stroke
    const turned = Math.floor(phase / Math.PI) !== half; half = Math.floor(phase / Math.PI); if (removed && !t.beat) shed(removed, x, y, d, dt, turned); }
  else { prev = null; sim.rest(dt); if (press && sim.full && (clunk -= dt) < 0) { clunk = C.touch && !input.pad ? 1e9 : 0.45; sound.clunk(); pulse('bucket'); } }
  const p = wall.p.clone(); p.x += (x - wall.cx) * C.cell; p.y -= (y - wall.cy) * C.cell; if (on) p.z = -C.deep(sim.depthAt(held[0], held[1])); const sucks = on && SUCKS[t.id]; if (sucks) { [fx.tug, fx.twist] = sucks; if (!hands.maw) fx.pull = p.clone().setZ(p.z + 0.2); } contact = p.applyMatrix4(cam.matrixWorldInverse); if (sucks && hands.maw) fx.pull = hands.maw.clone().setLength(contact.length() * 0.84).applyMatrix4(cam.matrixWorld); return working;
}

const SUCKS = { tornado: [0.5, 1], ufo: [0.7, 0], hole: [1, 0], dog: [1.6, 0.35] }; // tools that draw in what comes off: how hard, and how much it goes round on the way
// The streak a hand tool leaves in the air, in its own colour, as a curve and not as corners.
const BLUR = { needle: '#7d878d', pick: '#c98f35', fork: '#ffffff', hand: '#9c5f3c', card: '#a3247c', chisel: '#7d868b', grater: '#8d979c', shovel: '#1b66c4' };
function swish(x0, y0, from) { if (sim.gear.powered) return; const n = Math.max(1, Math.ceil((phase - from) / 0.22)), a = sim.gear.swing; for (let i = 1; i <= n; i++) { const k = i / n, p = from + (phase - from) * k; fx.swish(paint.world(Math.max(0, Math.min(W - 1, x0 + (held[0] - x0) * k + Math.sin(p) * a)), Math.max(0, Math.min(H - 1, y0 + (held[1] - y0) * k + Math.cos(p * 0.5) * a * 0.3)), new T.Vector3()), sim.half * C.cell, BLUR[sim.gear.id]); } }
function touch(t) { const i = sim.tool / (C.TOOLS.length - 1); if (!t.beat) { kick.u += 0.22 + i * 0.4; kick.v += 0.08 + i * 0.2; } } // the tool lands on the wall, and you feel it

// ---- what comes off. The number on the left of the screen decides how much: every upgrade that makes you stronger makes more of a mess.
let half = 0, lumps = 0, puffs = 0, fresh = false, best = { t: -1, v: 0 }; const kick = { p: 0, v: 0, r: 0, w: 0, z: 0, u: 0 };
const chunky = r => Math.min(r * C.cell, 0.34 * Math.sqrt(C.span)); // how big a lump may be, in metres. Any bigger and it hides the wall
const mess = () => { const n = 20 * sim.force ** 0.25; return n / (1 + n / 3200); }, stripes = (removed, r) => { const e = C.ERAS[sim.era]; return removed / (r * r * 2.6) / ((e.end - sim.start) / e.bands); }; // stripes: how many colours deep that went
const fling = (k = 1) => { const v = Math.max(-2.8, Math.min(2.8, Math.cos(phase) * sim.gear.swing * sim.sweep * C.cell * 0.4)) * k; return [v, 0.25 * Math.abs(v)]; }; // chips fly the way the blade goes
function shed(removed, x, y, d, dt, turned) { // tools that never stop
  if (sim.fed && (snack -= dt) < 0) { snack = 0.3; tip(); if (++mouthfuls % 9 === 0) sound.swallow(); }
  const t = sim.gear, f = C.FEEL[t.id], c = paint.colourAt(d, x, y), r = sim.half, cut = stripes(removed, r) / dt, k = Math.max(0.6, Math.min(2.2, 0.5 + cut * 0.13)), e = C.ERAS[sim.era], deep = Math.min(0.16, Math.max(0.01, (e.z1 - e.z0) / e.bands * Math.min(3, 0.6 + cut * 0.3)));
  if (best.t !== sim.tool) best = { t: sim.tool, v: 0 }; best.v = Math.max(best.v * (1 - dt * 0.5), removed / dt); debt = Math.min(200, debt + dt * mess() * Math.max(0.2, Math.sqrt(removed / dt / best.v))); if (debt >= 1) { const n = debt; fx.flakes(x, y, n, r * 0.7, c, Math.min(3.6, 0.45 + Math.sqrt(t.half) * 0.22), 0.8 + k * 0.35, 0, fling()); hands.speck(c, Math.min(10, 1 + n * 0.3)); debt = 0; }
  if (f.lump) { lumps += dt * f.lump * k; if (lumps >= 1) { fx.lump(x, y, lumps | 0, r * 0.6, chunky(r * 0.42), deep, 0.75 + k * 0.25); lumps %= 1; } }
  if (f.dust) { puffs += dt * f.dust; if (puffs >= 1) { fx.puffs(x, y, puffs | 0, r * 0.5, r * C.cell * 1.1, c, 0.7, 0.3); puffs %= 1; } }
  if (f.spark) fx.spray(x, y, f.spark * dt * k, r * 0.5); if (f.glow) fx.shine(paint.world(x, y), r * C.cell * 2 * (1 + f.glow[1]), f.glow[0], 0.3 + f.glow[1] * 0.3);
  if (f.hum) shake = Math.max(shake, f.hum * k); if (turned && f.tick) { if (!t.powered) { const n = Math.min(26, mess() * 0.07); if (n >= 1) fx.flakes(x, y, n, r * 0.6, c, Math.min(3.6, 0.6 + Math.sqrt(t.half) * 0.24), 1.1 + k * 0.4, 0, fling(-1.3)); kick.z += Math.min(0.012, f.tick * 0.02); } shake = Math.max(shake, f.tick); kick.w += (Math.cos(phase) > 0 ? 1 : -1) * f.tick * 1.1; } if (fresh) leap(x, y, c);
}
function blow(e) { // tools that hit
  const f = C.FEEL[e.id], c = paint.colourAt(e.d, e.x, e.y), cut = stripes(e.removed, e.r), k = Math.max(0.6, Math.min(2, 0.55 + cut * 0.11)), q = C.ERAS[sim.era], deep = Math.min(0.22, Math.max(0.012, (q.z1 - q.z0) / q.bands * Math.min(4, 0.6 + cut * 0.5))), h = f.hit * (0.7 + 0.3 * k), big = Math.min(1.4, h);
  hands.slam(big); if (!e.removed) return sound.blow(e.id, h * 0.4);
  fx.flakes(e.x, e.y, mess() * Math.max(0.12, sim.beat) * Math.min(1, 0.5 + cut), e.r * 0.8, c, Math.min(3.6, 0.6 + Math.sqrt(e.r) * 0.22), 0.9 + big * 0.9); hands.speck(c, 2 + big * 7); const n = f.lump * k; fx.lump(e.x, e.y, Math.floor(n + Math.random()), e.r * 0.7, chunky(e.r * 0.4), deep, 0.8 + big * 0.75);
  const p = f.dust * k; fx.puffs(e.x, e.y, Math.floor(p + Math.random()), e.r * 0.8, e.r * C.cell * (0.9 + big * 0.7), c, 0.5 + big * 1.5, 0.28 + big * 0.16); if (f.spark) fx.spray(e.x, e.y, f.spark * k, e.r * 0.4, 0.8 + big * 0.5); if (f.glow) fx.shine(paint.world(e.x, e.y), e.r * C.cell * 4, f.glow[0], f.glow[1]);
  shake = Math.max(shake, h * 0.85); kick.v += h * 0.95; kick.w += (Math.random() - 0.5) * h * 0.7; kick.u += h * 1.5; if (h > 0.4) { zoom = Math.min(zoom, -0.035 * h); stop = 0.02 + 0.03 * big; } input.shake(Math.min(1, 0.25 + h * 0.7), Math.min(1, 0.4 + h * 0.5), 70 + h * 170); sound.blow(e.id, h); room.outside.scare(h); if (fresh) leap(e.x, e.y, c);
}
// He pays while he eats. Whatever came off since the last bite comes out of him, straight at you.
const rear = new T.Vector3(), TIPS = ['bill', 'coin', 'bundle']; let sat = 0, snack = 0, mouthfuls = 0;
function tip() {
  const v = sim.tips; sim.tips = 0; if (!(v > 0)) return; owed += v; const n = 3, bill = C.billFor(v); hands.eater.vent.getWorldPosition(rear); cam.localToWorld(rear); hands.eater.kick = 1; sound.tip();
  for (let i = 0; i < n; i++) fx.drop(puffed.copy(rear).add(look3.set(Math.random() - 0.5, Math.random() - 0.5, Math.random() - 0.5).multiplyScalar(0.05)), TIPS[(sat + i) % 3], bill, { late: 0, i: sat++, worth: v / n, tip: true, reach: 1.05 + i * 0.35 });
}
// What pets and bots scrape off is yours, and you see it coming: it flies to whatever you carry. The stronger you are, the more of it there is.
const gift = () => { const L = sim.levels, all = L.crew + L.snail + L.termites, each = Math.min(40, 13 + mess() * 0.025); return each * Math.min(1, 380 / (all * each || 1)); }; // flakes a second, from one of them
function gather(x, y, n, r) { const c = paint.colourAt(sim.depthAt(x, y), x, y); fx.bring(x, y, n, r, c, 1.7, 0.8); if (Math.random() < n * 0.3) hands.speck(c, 1); }
function helped(dt) {
  if (!sim.canScrape) return; const n = gift() * dt; for (const b of sim.snails) gather(b.x, b.y, n, 12); for (const a of sim.crew) gather(a.x + a.ux * 18, a.y + a.uy * 18, n, 10);
  const bugs = props.bugMesh.count; if (bugs) for (let i = 0; i < 3; i++) { const b = props.bugs[Math.random() * bugs | 0]; gather(b.x, b.y, n * sim.levels.termites / 3, 5); }
}
let stop = 0; // a big blow holds everything still for a moment
function leap(x, y, c) { fresh = false; const i = sim.tool / (C.TOOLS.length - 1), r = sim.half; fx.flakes(x, y, 30 + i * 220, r, c, 0.8 + i * 2.6, 1.3 + i * 0.7); if (i > 0.2) { fx.lump(x, y, 4 + i * 34, r * 0.8, chunky(r * 0.5), 0.02 + i * 0.14, 1.2 + i * 0.5); fx.puffs(x, y, 3 + i * 9, r, r * C.cell * 1.6, c, 1 + i, 0.4); } shake = Math.max(shake, 0.25 + i * 1.1); kick.v += 0.3 + i * 0.9; zoom = -0.03 - i * 0.05; sound.leap(i); input.shake(0.4 + i * 0.6, 0.6, 160 + i * 200); } // the first bite with a new tool

// ---- the job application. Hold the mouse to write on it, like any pen. It has waited long enough.
const CRIES = { goose: ['mutter', 2.5, 5], rex: ['grumble', 5, 7], train: ['toot', 12, 16], dog: ['whine', 11, 14] }; // what it says, and how many seconds between, at least and on top. These go on for as long as you hold the button, so not often
const pen = { len: 0, idle: 0, last: null, drawn: 0, hired: 0 }, form = () => paint.cover(C.ERAS.length).t;
function ink() { const t = form(), g = t.image.getContext('2d'); C.drawInk(g, sim.ink); if (sim.signed) C.drawHired(g); t.needsUpdate = true; }
function sign(dt, wall) {
  if (pen.hired) { pen.hired -= dt; if (pen.hired <= 0) { pen.hired = 0; wipe(title); } return; } if (sim.signed) return;
  if (press && armed && wall && sim.ink.length < 3990) { const p = pen.last, d = p ? Math.hypot(wall.cx - p[0], wall.cy - p[1]) : 0; if (!p || d > 0.8) { sim.ink.push(+wall.cx.toFixed(1), +wall.cy.toFixed(1)); pen.len += d; pen.last = [wall.cx, wall.cy]; pen.idle = 0; if (p) { const t = form(); C.drawInk(t.image.getContext('2d'), sim.ink, sim.ink.length - 4); t.needsUpdate = true; if (Math.random() < 0.4) sound.scribble(); } } return; }
  if (pen.last) { pen.last = null; sim.ink.push(null, null); } if (pen.len > 70 && (pen.idle += dt) > 1.5) { sim.signed = true; ink(); sound.stamp(); setTimeout(() => sound.bark(), 420); sound.fanfare(); shake = 2.4; note(['Hired.', 'The interviewer had one question. It was "woof". You start on Monday, and it is Monday.']); noteLeft = 99; pen.hired = 7; store.save(); }
}

// ---- texts
function phone(dt) {
  if (!S.texts) return;  if (textLeft > 0 && (textLeft -= dt) <= 0) { $('phone').hidden = true; textWait = 7 + Math.random() * 6; } if (textLeft > 0 || (textWait -= dt) > 0) return; textWait = 0.5; const i = C.dueText(sim); if (i < 0) return;
  const m = C.TEXTS[i], e = $('phone'); sim.sent.push(i); $('from').textContent = m.from; $('text').textContent = m.t; e.hidden = false; e.style.animation = 'none'; void e.offsetWidth; e.style.animation = ''; textLeft = 4.5 + m.t.length * 0.055; sound.buzz();
}

// ---- things the simulation reports
function note(n) { $('note').hidden = !n; noteLeft = 10; if (n) { $('note-title').textContent = n[0]; $('note-body').textContent = n[1]; } }
function react(e) {
  if (e.type === 'hit') blow(e);
  if (e.type === 'chunk') { fx.bring(e.x, e.y, 16, e.r * 0.8, paint.colourAt(e.d, e.x, e.y), 2.1, 1.3); sound.chunk(); if (shake < 0.2) input.shake(0.25, 0.5, 185); shake = Math.max(shake, 0.25); }
  if (e.type === 'gave') { sound.give(e.n); shake = Math.max(shake, 0.35 + e.n * 0.13); for (const [x, y] of strips.edges(e.s, e.s.at)) fx.flakes(x, y, 4 + e.n * 3, 9, paint.colourAt(sim.depthAt(x, y), x, y), 1.5, 1.2 + e.n * 0.2, 0.5); }
  if (e.type === 'torn') { const s = e.s; if (grab === s) { grab = null; tension = 0; prev = null; sound.pull(0, 0); } sound.torn(); zoom = -0.1; shake = Math.max(shake, 1.7); input.shake(1, 1, 320); pulse('bucket'); for (let a = 10; a < s.len; a += 24) for (const [x, y] of strips.edges(s, a)) { const c = paint.colourAt(sim.depthAt(x, y), x, y); fx.flakes(x, y, 6, 12, c, 1.7, 1.5, 0.75); hands.speck(c, 1); } }
  if (e.type === 'found') { const big = e.big || e.v >= Math.max(20, sim.money - e.v); loot.loose(e); if (e.big) sound.jackpot(); else sound.found(C.BILLS.indexOf(e.v) >> 1); if (big) { shake = Math.max(shake, 0.8); mouth.setFromMatrixPosition(cam.matrixWorld).add(dir.clone().multiplyScalar(0.7)); fx.cash(mouth, e.v, dir.clone().negate().setY(0.3), true); } if (e.huge) { const from = mouth.clone(), to = dir.clone().negate().setY(0.5); for (const w of [350, 700, 1050, 1400]) setTimeout(() => fx.cash(from, e.v, to, true), w); sound.fanfare(); shake = Math.max(shake, 1.7); input.shake(1, 1, 500); note(['A very large bill', 'Legal tender. Does not fold.']); noteLeft = 7; store.soon(); } gain(e.v, big, e.huge); fx.flakes(e.x, e.y, 10, 14, paint.colourAt(e.d, e.x, e.y), 1.3); pulse('money'); shake = Math.max(shake, 0.25); }
  if (e.type === 'peek') { sound.found(e.n * 2 - 1); shake = Math.max(shake, 0.12 + e.n * 0.08); input.shake(0.2 + e.n * 0.1, 0.4, 140); }
  if (e.type === 'curio') { const q = C.CURIOS.find(c => c.id === e.k); loot.loose(e); sound.curio(); fx.flakes(e.x, e.y, 18, 18, paint.colourAt(e.d, e.x, e.y), 1.4); note([q.name, q.line]); noteLeft = 6; store.soon(); }
  if (e.type === 'pop') { const c = paint.colourAt(e.d, e.x, e.y); fx.flakes(e.x, e.y, 90, e.r * 0.8, c, 1.7, 1.8, 0.75); hands.speck(c, 8); pulse('bucket'); sound.pop(); shake = Math.max(shake, 0.7); }
  if (e.type === 'peck') { const c = paint.colourAt(e.d, e.x, e.y); fx.bring(e.x, e.y, 7 + gift(), e.r * 0.6, c, 1.4); hands.speck(c, 2); if (Math.random() < 1.6 / sim.levels.pecker) sound.tock(); }
  if (e.type === 'charge') sound.hoof();
  if (e.type === 'bonk') { const c = paint.colourAt(e.d, e.x, e.y); fx.flakes(e.x, e.y, 60 + gift() * 3, e.r * 0.8, c, 2.1, 1.5, 1); hands.speck(c, 8); sound.bonk(); shake = Math.max(shake, 0.45); }
  props.react(e);
  if (e.type === 'splash') { fx.flakes(e.x, e.y, 14, e.r * 0.5, [240, 110, 160], 1.4, 1.5); sound.splash(); }
  if (e.type === 'release') { armed = false; sound.release(); shake = 1.6; }
  if (e.type === 'reveal' || e.type === 'end') { armed = false; sound.reveal(sim.era); note(C.NOTES[sim.era]); noteLeft = 14; store.soon(); }
}

// ---- readouts
const mighty = { was: 0, from: 1, shown: 1, t: 1, rest: 0 }; // how strong you are, counting up after you buy something
const said = {}, set = (id, t) => { if (said[id] !== t) $(id).textContent = said[id] = t; }, fill = (id, pc) => { const w = `${pc.toFixed(2)}%`; if (said[id] !== w) $(id).style.width = said[id] = w; }, hide = (id, on) => { const e = $(id); if (e.hidden !== on) e.hidden = on; }, deep = c => { const m = C.deep(c); return m < 1e-4 ? `${(m * 1e6).toFixed(1)} µm` : m < 0.01 ? `${(m * 1000).toFixed(1)} mm` : m < 1 ? `${(m * 100).toFixed(1)} cm` : `${m.toFixed(2)} m`; };
// Flakes per second: everything that comes off the wall, whoever did it, over the last two and a half seconds. Big tools hit only now and then, so anything shorter would jump about.
const flow = { was: 0, all: [], now: 0, wait: 0, tick: 0, add: 0 };
function count(dt) {
  if (sim.shed < flow.was) flow.was = 0; flow.add += sim.shed - flow.was; flow.was = sim.shed; if ((flow.tick += dt) >= 0.1) { flow.all.push(flow.add / flow.tick); flow.add = flow.tick = 0; if (flow.all.length > 25) flow.all.shift(); }
  const v = flow.all.reduce((a, b) => a + b, 0) / Math.max(10, flow.all.length); flow.now += (v - flow.now) * (1 - Math.exp(-dt * 7)); if (flow.now < 0.05 && !v) flow.now = 0; if ((flow.wait -= dt) > 0) return; flow.wait = 0.12; set('rate', flow.now < 9.95 ? flow.now.toFixed(1) : C.short(flow.now)); hide('flow', sim.phase === 'end' || !sim.levels.meter);
}
// The belt: a window on the tools you own, with the one in your hand near the middle.
const icons = [], belt = { key: '' };
function wear(dt) {
  hide('belt', !sim.owned || sim.phase === 'end'); if (named > 0 && (named -= dt) <= 0) hide('belt-name', true); if (!sim.owned) return; const n = Math.min(sim.owned + 1, C.screen.w / zoomed < 900 ? 5 : 7), first = Math.max(0, Math.min(sim.owned + 1 - n, sim.tool - (n >> 1))), all = Array.from({ length: n }, (_, i) => first + i), blank = all.find(i => !icons[i]);
  if (blank !== undefined) { icons[blank] = hands.shot(gl, blank); belt.key = ''; } const key = [first, n, sim.tool, sim.owned].join(); if (belt.key === key) return; belt.key = key; $('slots').replaceChildren(...all.filter(i => icons[i]).map(i => { const c = icons[i]; c.className = i === sim.tool ? 'on' : (i === first && first > 0) || (i === first + n - 1 && i < sim.owned) ? 'more' : ''; return c; }));
}
function hud() {
  const open = sim.phase === 'reveal' || sim.phase === 'end', era = open ? C.ERAS[sim.era + 1] ?? C.FINAL : C.ERAS[sim.era];
  set('coats', sim.coats < 100 && !open ? sim.coats.toFixed(sim.coats < 0.1 ? 4 : sim.coats < 1 ? 3 : sim.coats < 10 ? 2 : 1) : whole(sim.coats)); set('deep', open ? `${deep(sim.coats)} into the wall` : `${deep(sim.coats)} in${paint.paintName() === era.name ? '' : `, ${paint.paintName()}`}`); set('year', era.year); set('era', era.name); set('money', C.money(Math.max(0, sim.money - owed))); fill('bar', open ? 100 : Math.min(100, (sim.coats - sim.start) / (sim.floor - sim.start) / 0.95 * 100));
  const held = sim.bucket + hands.rest; set('fill-text', `${held < 9.95 ? held.toFixed(1) : C.short(held)} of ${C.short(sim.capacity)} flakes`); fill('fill', Math.min(100, held / sim.capacity * 100)); $('bucket').classList.toggle('full', sim.full);
  if (thumbs) { thumbs.set('throw', { show: sim.levels.strip > 0 && sim.phase !== 'end', wait: Math.ceil(sim.cooldown) }); thumbs.set('radio', { show: sim.levels.radio > 0 }); thumbs.set('crouch', { show: true, lit: input.thumb.has('crouch') }); }
  hide('bucket', sim.phase === 'end' || sim.fed); hide('can', !sim.levels.strip || sim.phase === 'end'); if (sim.levels.strip) set('can', sim.cooldown > 0 ? `Stripper in ${Math.ceil(sim.cooldown)}s` : 'Stripper ready');
  const f = sim.force; if (f !== mighty.was) { if (mighty.was && f > mighty.was * 1.004) { mighty.from = mighty.shown; mighty.t = 0; $('times').textContent = f / mighty.was >= 1000 ? `×${C.short(f / mighty.was)}` : `×${(f / mighty.was).toFixed(f / mighty.was < 1.095 ? 2 : f / mighty.was < 9.95 ? 1 : 0)}`; $('times').hidden = false; pulse('force'); } else mighty.t = 1; mighty.was = f; } if (mighty.t < 1) mighty.t = Math.min(1, mighty.t + 0.022); if (mighty.t >= 1 && ++mighty.rest > 90) hide('times', true); if (mighty.t < 1) mighty.rest = 0; mighty.shown = mighty.t < 1 ? mighty.from * (f / mighty.from) ** (1 - (1 - mighty.t) ** 3) : f; set('needles', C.power(mighty.shown)); hide('force', sim.phase === 'end');
  if (S.fps) set('fps', `${rate.toFixed(0)}`); const over = target || spot ? 'hand' : contact ? 'near' : ''; if (said.cross !== over) $('cross').className = said.cross = over;
}

// ---- main loop
let last = performance.now(), rate = 60, buzz = 0, jolt = 0, rumble = 0;
function frame(t) { // draw a little softer while too many frames are late
  requestAnimationFrame(frame); if (C.touch) { if (sized !== seenAs()) sharpen(); if (C.screen.turned !== side) { side = C.screen.turned; thumbs.drop(); } } const gap = t - last; if (+S.cap && gap < 1000 / S.cap - 2) return; last = t; if (gap > 0) rate += (1000 / gap - rate) * 0.06;
  warm = playing || posing ? warm + Math.min(gap, 100) : 0; if (warm > 1500 && S.sharp === 'auto' && gap < 500) { seen++; spent += gap; if (gap > 29 && gap < 38) even++; if (gap > Math.max(21, lazy, +S.cap && 1000 / S.cap + 5)) late++;
    if (seen >= 60 || (spent > 900 && seen > 7)) { const slow = late > seen * 0.15, low = least(), thirty = C.touch && even > seen * 0.9; if (lazy && spent / seen < 24) lazy = best30 = 0; if (slow) best30 = thirty ? best30 || density : 0;
      if (slow && thirty && density <= low && paint.blur >= 3) { lazy = 39; paint.blur = shade.rest = 1; retune(best30); } // a phone that saves power draws 30 pictures a second, however little there is to draw. So making it any softer was for nothing, and it goes back
      else if (slow && paint.blur < 3) paint.blur = 3; else if (slow && density > low) { tries++; retune(Math.max(low, density * Math.min(0.84, Math.max(0.7, Math.sqrt(16.7 / (spent / seen)))))); } else if (seen >= 60 && late < 2) { shade.rest = 1; if ((density < SHARP || paint.blur > 1) && ++good >= 4 + tries * tries * 3) { if (density < SHARP) retune(Math.min(SHARP, density / 0.84)); else { paint.blur = 1; good = 0; tries++; } } } else if (slow) shade.rest = 3; seen = late = spent = even = 0; } } // first the wall gets simpler, then the picture gets softer, and if it is still late, shadows move every third frame
  lag = Math.min(200, gap); const dt = Math.min(0.05, Math.max(0.001, gap / 1000)); input.poll(dt, playing); if (playing && input.pad) { edge.set(0, 0); look(input.turn[0] * 1500 * dt, input.turn[1] * 1050 * dt * (S.padInvert ? -1 : 1), S.padSens); } step(dt);
}
const look3 = new T.Vector3(), sees = p => look3.set(p.x - cam.position.x, 0, p.z - cam.position.z).normalize().dot(cam.getWorldDirection(new T.Vector3()).setY(0).normalize()) > 0.35; // roughly: could the player see this?
function step(dt) {
  if (stop > 0) { stop -= dt; dt *= 0.12; } now += dt;
  if (playing) { if (!locked && (edge.x || edge.y)) look(edge.x * 520 * dt, edge.y * 300 * dt); walk(dt); }
  if (posing) return showroom(dt); const b = S.bob ? 1 : 0, bob = { x: Math.sin(me.walk) * 0.016 * b, y: -Math.abs(Math.cos(me.walk)) * 0.018 * b }; if (shake > jolt + 0.3) input.shake(shake * 0.5, 0.5, 140 + shake * 90); shake = Math.max(0, shake - dt * 2.4); jolt = shake; rumble += dt; const j = k => (Math.sin(rumble * 61 + k) * 0.6 + Math.sin(rumble * 97 + k * 2.3) * 0.4) * shake * 0.0075 * S.shake; // it swings, so it reads as weight. A new random angle every frame reads as a broken camera
  cam.position.set(me.x + Math.cos(me.yaw) * bob.x * 0.7, me.y + EYE - me.low * DUCK + bob.y, me.z - Math.sin(me.yaw) * bob.x * 0.7); for (const [a, b, stiff, soft] of [['p', 'v', 280, 18], ['r', 'w', 240, 16], ['z', 'u', 190, 17]]) { kick[b] += (-kick[a] * stiff - kick[b] * soft) * dt; kick[a] += kick[b] * dt; } const K = Math.min(1.5, S.shake); cam.position.x += Math.sin(me.yaw) * kick.z * K; cam.position.z += Math.cos(me.yaw) * kick.z * K; cam.rotation.set(me.pitch + j(0) + kick.p * K, me.yaw + j(1.9), kick.r * K); cam.updateMatrixWorld();
  open(dt); if (thumbs) tend(dt); if (grab) tug(dt); let wall = null; if (grab) { target = null; spot = grab; } else wall = aim(); if (writing) wall = under(...writing).wall; const working = playing && !grab && scrape(dt, wall); if (grab) contact = null;
  zoom += (tension * 0.11 - zoom) * Math.min(1, dt * (grab ? 6 : 8)); const fov = S.fov * (1 - zoom * Math.min(1, S.shake)); if (Math.abs(cam.fov - fov) > 0.01) { cam.fov = hands.cam.fov = fov; cam.updateProjectionMatrix(); hands.cam.updateProjectionMatrix(); }
  if (playing) { sim.tick(dt); if ((checkAt -= dt) < 0) { checkAt = 1; feats.check(sim); } stare = target === room.dog.hit ? stare + dt : 0; if (stare > 60) feats.unlock('STARE'); if (working && (buzz -= dt) < 0) { buzz = 0.09; input.shake(sim.gear.powered ? 0.3 : 0.03, sim.gear.powered ? 0.45 : 0.16, 110); } } while (sim.events.length) react(sim.events.shift());
  while (bots.length < sim.levels.crew) { const b = C.makeBot(bots.length); bots.push(b); scene.add(b); b.position.set(0, 1, 0.1 - C.deep(sim.coats)); }
  const v = new T.Vector3(); sim.crew.forEach((a, i) => { const b = bots[i]; if (!b) return; b.visible = sim.phase !== 'end'; paint.world(a.x, a.y, v); b.position.x = v.x; b.position.y = v.y; b.scale.setScalar(C.span ** 0.8); b.position.z += (v.z + 0.02 - b.position.z) * Math.min(1, dt * 9); let r = Math.atan2(-a.uy, a.ux) - b.rotation.z; r = Math.atan2(Math.sin(r), Math.cos(r)); b.rotation.z += r * Math.min(1, dt * 8); }); if (playing) helped(dt);
  if (sim.phase === 'release') for (let i = 0; i < 7; i++) { const x = Math.random() * W, y = Math.random() * H, d = sim.depthAt(x, y); if (d < sim.floor) fx.flakes(x, y, 5, 16, paint.colourAt(d, x, y), 2); }
  if (sim.phase === 'end' && playing) sign(dt, wall); if (playing) phone(dt); sound.scrape(sim.tool, working ? moved : 0, !!working, phase, sim.sweep / 13.8, sim.force);
  if (playing) { const p = room.trolley.position, on = Math.max(0, playlist()), beat = sound.radio(on, Math.max(0, 1 - Math.hypot(me.x - p.x, me.z - p.z) / 9)) || 0; room.radio.visible = sim.levels.radio > 0; room.cones.forEach(c => c.scale.set(1 + beat * 0.16, 1, 1 + beat * 0.16)); room.bars.forEach((l, i) => (l.visible = on > 0 && i < beat * 7 + Math.random() * 3)); }
  sound.tune(playing && playlist() === 0); if (burped && owed && !room.dog.load && !fx.jet.length) { owed *= Math.exp(-dt * 7); if (owed < Math.max(0.01, sim.money * 0.003)) owed = 0; } hooks.pocket.copy(cam.position).y -= 0.4; hooks.lap.copy(cam.position).y -= 0.34; hooks.eye = cam.position; room.update(dt, sim, poked ?? target, cam.position); paint.update(dt); if (sim.fed) hands.eater.mouth.getWorldPosition(hooks.cup); else hooks.cup.copy(hands.cups[sim.levels.bucket].g.position).add(LIP); cam.localToWorld(hooks.cup); if (fx.flood.visible) room.dog.mouth.getWorldPosition(hooks.mouth); hooks.eye = cam.position; fx.dim = me.z < -1 ? 0.55 : 0.95; fx.update(dt, hooks); if (fx.landed && (patter -= dt) < 0) { patter = 0.045; sound.patter(Math.min(1, fx.landed / 8), Math.min(1, sim.bucket / sim.capacity)); fx.landed = 0; } props.update(dt, cam, sees, spot); grip.set(0.17 * Math.sign(grab?.ux || 1), -0.13, -0.62 + tension * 0.1); cam.localToWorld(grip); grip.z = Math.max(grip.z, foot.z - 9); strips.update(dt, spot, grab, grip, tension, hooks.thud, cam.position); hands.grip = !!grab; if (grab && strips.end(grab)) contact = strips.end(grab).clone().applyMatrix4(cam.matrixWorldInverse); loot.update(dt, cam, hooks.pocket);
  const inside = Math.max(0, Math.min(1, -me.z / 2.5)); const wide = C.spanAt(-me.z); head.intensity = 0.25 + inside * 4.6 * wide ** 1.3; head.position.copy(cam.position); head.position.y += 0.08; head.target.position.copy(cam.position).addScaledVector(dir, 4); head.target.updateMatrixWorld(); room.hemi.intensity = 2.9 - inside * 1.7; sound.space(playing ? inside * (0.3 + 0.7 * Math.min(1, -me.z / 14)) : 0);
  hands.phase = phase; hands.update(dt, sim, contact, !!working, now, bob, turn); turn.set(0, 0);
  if (playing) { count(dt); hud(); wear(dt); if (!$('note').hidden && (noteLeft -= dt) < 0) $('note').hidden = true; if (featLeft > 0 && (featLeft -= dt) <= 0) $('feat').hidden = true; if (gainLeft > 0 && (gainLeft -= dt) <= 0) $('gain').hidden = true; } if ((saveAt -= dt) < 0) { saveAt = 10; if (playing) store.soon(); } if (store.packing) store.pack();
  gl.clear(); gl.render(scene, cam); gl.clearDepth(); gl.render(hands.scene, hands.cam);
}
// The title screen: the camera breathes, and the dog does what he likes.
function showroom(dt) {
  const w = cam.aspect < 1.2 ? 0.55 : 0; cam.position.set(OFF - 0.15 + Math.sin(now * 0.21) * 0.07, 0.98 + Math.sin(now * 0.33) * 0.03, -8.75 + w); cam.rotation.set(-0.1 + Math.sin(now * 0.27) * 0.006, -0.06 + Math.sin(now * 0.19) * 0.012, 0); cam.updateMatrixWorld(); cam.getWorldDirection(dir);
  star.update(dt, sim, cam.position, false); paint.update(dt); sound.tune(false); sound.radio(1, 0.12); head.intensity = 4.2; head.position.copy(cam.position); head.position.y += 0.35; head.target.position.copy(cam.position).addScaledVector(dir, 4); head.target.updateMatrixWorld(); room.hemi.intensity = 1.5; gl.clear(); gl.render(scene, cam);
}

paint.onFit = () => room.fit(); room.sees = sees; hands.eater.onBurp = () => { if (playing && (hands.ate ?? 0) > 6) { hands.ate = 0; sound.burp(0.5); } }; arrive(); settings.all(); settled = true; await at(0.86); await Promise.race([sound.ready, new Promise(r => setTimeout(r, 6000))]); if (sim.phase === 'end') ink(); if (sim.phase === 'reveal' || (sim.phase === 'end' && !sim.signed)) note(C.NOTES[sim.era]);
gl.domElement.addEventListener('webglcontextlost', e => { e.preventDefault(); store.save(); setTimeout(() => location.reload(), 900); }); // the graphics driver restarted: save, and start again from the title
const rehearsed = C.rehearse(scene, loot); for (const g of [[scene, cam], [hands.scene, hands.cam]]) { await (gl.compileAsync ? Promise.race([gl.compileAsync(...g), new Promise(r => setTimeout(r, 6000))]) : gl.compile(...g)); await at(0.93); } // so nothing stutters the first time it appears
gl.setScissorTest(true); gl.setScissor(0, 0, 1, 1); gl.clear(); gl.render(scene, cam); gl.setScissorTest(false); rehearsed(); // shadows are only got ready by drawing them
title(); step(0.016); await C.loading.finish(); last = performance.now(); requestAnimationFrame(frame); if (globalThis.desktop) { sound.start(); desktop.ready(); }

// For the browser console: coats.give(5000), coats.skip() to finish an era, coats.jump(7) to start any era (0 to 17).
globalThis.coats = { get density() { return density; }, sim, me, paint, room, props, sound, phone, rip: () => { spot = sim.spots[0]; if (spot) rip(); }, strips, get grab() { return grab; }, change, fx, loot, hands, cam, gl, play: () => { stage(false); enter(); }, pause, title, menu, settings, feats, input, star, scene, head, step, press: on => { press = on; armed = true; }, give(n) { sim.pay(n); },
  arrive, widen, get opening() { return opening; }, skip() { const was = C.span; if (sim.nextEra()) { paint.setEra(); if (C.span > was) widen(); } note(null); sim.phase = 'release'; sim.releaseT = 0; },
  jump(k) { if (posing) stage(false); sim.era = k; const d = sim.start; sim.depth.fill(d); sim.sum = d * W * H; sim.exposed = 0; sim.phase = 'scrape'; sim.dirty = true; sim.splashes = []; sim.bury(); paint.setEra(); note(null); me.z = -C.deep(d) + 1.3; me.x = 0.2; if (k) arrive(); } };
}
}
