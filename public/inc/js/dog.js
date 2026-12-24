// The dog. It eats paint, burps, turns round and pays. Nobody knows whose it is, or what happened to it.
{
const C = globalThis.Coats, T = THREE, { std, add, cyl, box } = C, clamp = (v, a, b) => Math.max(a, Math.min(b, v)), wave = (t, a, b) => (t <= a || t >= b ? 0 : Math.sin((t - a) / (b - a) * Math.PI)), rand = (a, b) => a + Math.random() * (b - a);
const ball = (p, r, m, x, y, z, sx = 1, sy = 1, sz = 1) => { const o = add(p, new T.SphereGeometry(r, 24, 18), m, x, y, z); o.scale.set(sx, sy, sz); return o; };
const pill = (p, r, l, m, x, y, z, rx = 0, rz = 0) => { const o = add(p, new T.CapsuleGeometry(r, l, 6, 14), m, x, y, z); o.rotation.set(rx, 0, rz); return o; };
const joint = (p, x, y, z) => { const g = new T.Group(); g.position.set(x, y, z); p.add(g); return g; };
const MEAL = 0.95, BURP = 0.88, LEAP = 1.15; // seconds from first bite to burp, and how long a big burp keeps it in the air
// What it does when left alone, and for how long.
const ACTS = { chase: 2.8, flop: 3.4, sneeze: 1, stare: 5, sleep: 7.5, lick: 2.4, fly: 3.4, howl: 1.7 };

// Hats, in the order you buy them. They stack. Each returns how far up the next one sits.
const HATS = [
  g => { const o = std('#f0641e', 0.6); box(g, 0.13, 0.012, 0.13, o, 0, 0.004, 0); cyl(g, 0.014, 0.052, 0.15, o, 0, 0.08, 0); cyl(g, 0.031, 0.041, 0.034, std('#fdfaf2', 0.6), 0, 0.075, 0); return 0.105; },
  g => { ['#e0463a', '#2b6fb3', '#ffd21f', '#35b487'].forEach((c, i) => add(g, new T.SphereGeometry(0.066, 10, 12, i * Math.PI / 2, Math.PI / 2, 0, Math.PI / 2), std(c, 0.8), 0, 0, 0)); cyl(g, 0.004, 0.004, 0.03, std('#333'), 0, 0.078, 0, 8); const s = joint(g, 0, 0.093, 0); for (const k of [-1, 1]) box(s, 0.062, 0.003, 0.017, std(k > 0 ? '#e0463a' : '#ffd21f', 0.5), k * 0.033, 0, 0).rotation.x = k * 0.5; g.spin = s; return 0.09; },
  g => { cyl(g, 0.001, 0.05, 0.14, std('#ffffff', 0.7, { map: C.picture(128, 128, c => { c.fillStyle = '#e8648f'; c.fillRect(0, 0, 128, 128); ['#ffd21f', '#fff', '#2ec4d6'].forEach((k, i) => { c.fillStyle = k; for (let j = 0; j < 9; j++) { c.beginPath(); c.arc((j * 47 + i * 31) % 128, (j * 29 + i * 43) % 128, 8, 0, 7); c.fill(); } }); }) }), 0, 0.07, 0); ball(g, 0.017, std('#ffd21f', 1), 0, 0.142, 0); return 0.1; },
  g => { const y = std('#f2c230', 0.35); add(g, new T.SphereGeometry(0.072, 20, 12, 0, Math.PI * 2, 0, Math.PI / 2), y, 0, 0, 0); cyl(g, 0.087, 0.087, 0.007, y, 0, 0.002, 0.012); box(g, 0.02, 0.012, 0.14, y, 0, 0.066, 0); return 0.074; },
  g => { const p = std('#4a2f8c', 0.9), s = std('#ffd21f', 0.4); cyl(g, 0.098, 0.098, 0.006, p, 0, 0, 0); cyl(g, 0.02, 0.06, 0.13, p, 0, 0.066, 0); const tip = cyl(g, 0.001, 0.02, 0.09, p, 0.017, 0.168, 0); tip.rotation.z = -0.45; for (let i = 0; i < 7; i++) add(g, new T.OctahedronGeometry(0.009), s, Math.cos(i * 2.3) * (0.056 - i * 0.005), 0.024 + i * 0.015, Math.sin(i * 2.3) * (0.056 - i * 0.005)); return 0.135; },
  g => { const m = std('#e8bf4a', 0.25, { metalness: 0.6, side: T.DoubleSide }); cyl(g, 0.055, 0.047, 0.034, m, 0, 0.018, 0, 24, true); for (let i = 0; i < 7; i++) { const a = i * 0.8976; add(g, new T.ConeGeometry(0.013, 0.035, 8), m, Math.cos(a) * 0.053, 0.05, Math.sin(a) * 0.053); ball(g, 0.0062, std(['#c4312a', '#2b6fb3', '#35b487'][i % 3], 0.2), Math.cos(a) * 0.055, 0.07, Math.sin(a) * 0.055); } return 0.03; },
  g => { const d = g.pup = new C.Dog({ pad: false, fly: false, fur: '#d9b98a', patch: '#6b4a2a', collar: '#c4312a', tag: 'HAT' }); d.g.scale.setScalar(0.42); d.fixed = 0.42; g.add(d.g); return 0; },
];

C.Dog = class Dog {
  // eyes: [x, y, z, radius]. The defaults are the dog. props.js makes the others.
  constructor(o = {}) {
    const L = this.look = { fur: '#f3e8d3', patch: '#a9683c', collar: '#2b6fb3', tag: 'DOG?', eyes: [[-0.058, 0.08, 0.078, 0.056], [0.062, 0.052, 0.09, 0.036]], legs: 2, long: 1, teeth: 6, ears: 2, pad: true, fly: true, horns: false, ...o };
    const g = this.g = new T.Group(), fur = this.fur = std(L.fur, 1), patch = std(L.patch, 1), black = std('#171313', 0.25), pink = std('#e8808a', 0.5), skin = std('#e9b7a4', 0.8), lip = this.muzzle = std(L.fur, 1), bone = std('#f7eec2', 0.4); this.clean = new T.Color(L.fur);
    if (L.pad) add(g, new T.CylinderGeometry(0.23, 0.24, 0.055, 32), std('#2b6fb3', 0.95), 0, 0.028, 0).scale.z = 0.86;
    const b = this.body = joint(g, 0, L.pad ? 0.055 : 0, 0); this.ground = b.position.y;
    // a potato that has been sat on
    this.belly = ball(b, 0.15, fur, 0.006, 0.142, -0.01, 1.1, 0.94, 1.02 * L.long); ball(b, 0.112, fur, -0.022, 0.27, -0.004, 1.02, 1, 0.95); ball(b, 0.095, patch, 0.085, 0.2, -0.055 * L.long, 0.85, 1.1, 1); ball(b, 0.052, skin, -0.1, 0.2, -0.075, 0.9, 0.8, 0.9); // one bald bit
    for (const a of [0.7, -0.7]) { const p = box(b, 0.052, 0.014, 0.003, std('#e2b184', 0.8), -0.133, 0.205, -0.045); p.rotation.set(0, -1.9, a); }
    for (const k of [-1, 1]) { pill(b, 0.036, 0.045, fur, k * 0.12, 0.034, 0.088, Math.PI / 2, 0).rotation.z = -k * 0.35; const sole = ball(b, 0.034, lip, k * 0.13, 0.042, 0.135, 0.95, 1.15, 0.5); for (let i = -1; i <= 1; i++) ball(b, 0.0085, pink, k * 0.13 + i * 0.015, 0.064 - Math.abs(i) * 0.005, 0.15, 1, 1, 0.5); ball(b, 0.015, pink, k * 0.13, 0.036, 0.15, 1.1, 0.85, 0.4); }
    this.legs = []; const n = L.legs; for (let i = 0; i < n; i++) { const a = n === 2 ? (i ? 0.45 : -0.45) : i / n * Math.PI * 2, r = n === 2 ? 0.12 : 0.15, l = joint(b, Math.sin(a) * r, n === 2 ? 0.17 : 0.09, Math.cos(a) * r * (n === 2 ? 0.95 : L.long)); l.rotation.z = Math.sin(a) * (n === 2 ? 0.35 : 0.8); pill(l, 0.02, 0.07, fur, 0, -0.05, 0); if (i === 0 && n === 2) { pill(l, 0.0235, 0.035, std('#d8322a', 0.9), 0, -0.085, 0.002); ball(l, 0.028, std('#d8322a', 0.9), 0, -0.115, 0.012, 1, 0.7, 1.3); } else ball(l, 0.027, lip, 0, -0.112, 0.01, 1, 0.65, 1.25); this.legs.push(l); }
    pill(b, 0.082, 0.05, fur, -0.01, 0.35, 0.012, 0.15); const collar = add(b, new T.TorusGeometry(0.088, 0.014, 10, 30), std(L.collar, 0.6), -0.008, 0.365, 0.018); collar.rotation.set(Math.PI / 2 + 0.22, 0.1, 0);
    const plate = C.picture(128, 80, (c, w, h) => { c.fillStyle = '#e8bf4a'; c.fillRect(0, 0, w, h); c.fillStyle = '#5a3c0a'; c.font = '700 52px "Barlow Condensed", "Arial Narrow", sans-serif'; c.textAlign = 'center'; c.fillText(L.tag, w / 2, 58); }); this.tag = add(b, new T.PlaneGeometry(0.07, 0.044), std('#ffffff', 0.4, { map: plate, side: T.DoubleSide }), -0.006, 0.312, 0.128, false); this.tag.rotation.z = 0.13;
    const t = this.tail = joint(b, 0.02, 0.1, -0.15 * L.long); pill(t, 0.017, 0.06, patch, 0, 0.035, -0.015, -0.5); pill(t, 0.014, 0.05, patch, 0.022, 0.093, -0.036, 0, -0.9); pill(t, 0.011, 0.035, skin, 0.03, 0.13, -0.036, 0, 0.7); ball(t, 0.022, patch, 0.014, 0.158, -0.036, 1, 1.3, 1);

    this.vent = joint(b, 0, 0.115, -0.16); ball(this.vent, 0.019, pink, 0, 0, 0, 1, 1, 0.45); // where the money comes from
    const h = this.head = joint(b, -0.006, 0.415, 0.035 + (L.long - 1) * 0.1); this.at = h.position.clone(); h.rotation.order = 'YXZ';
    ball(h, 0.118, fur, 0, 0.05, 0, 1.12, 0.84, 0.94).rotation.z = 0.16; ball(h, 0.066, patch, 0.066, 0.068, 0.024, 1, 1, 1); ball(h, 0.05, fur, -0.045, 0.122, -0.02, 1.1, 0.75, 1); // a lump
    ball(h, 0.066, lip, 0.012, 0.012, 0.1, 1.2, 0.58, 0.98).rotation.z = -0.12; ball(h, 0.029, black, 0.028, 0.04, 0.152, 1.25, 0.85, 0.85); this.dark = ball(h, 0.056, std('#4a1419', 0.8), 0.004, -0.012, 0.094, 1.05, 0.5, 1.05);
    const j = this.jaw = joint(h, 0, -0.012, 0.03); ball(j, 0.074, lip, -0.006, -0.027, 0.074, 1.08, 0.42, 1.12); // more jaw than it needs
    for (let i = 0; i < L.teeth; i++) { const a = (i / Math.max(1, L.teeth - 1) - 0.5) * 2.1, tooth = add(j, new T.ConeGeometry(0.0095 + (i % 3) * 0.002, 0.026 + (i * 7 % 4) * 0.008, 7), i === 1 ? std('#e8bf4a', 0.25, { metalness: 0.6 }) : bone, -0.006 + Math.sin(a) * 0.066, 0.003 + (i * 5 % 3) * 0.003, 0.074 + Math.cos(a) * 0.07); tooth.rotation.set(0.12, 0, (i % 2 ? 0.35 : -0.3) - a * 0.1); }
    const q = this.tongue = joint(j, 0.036, 0.006, 0.12); q.rotation.set(0.5, 0.35, -0.2); this.flap = joint(q, 0, 0, 0); pill(this.flap, 0.021, 0.035, pink, 0, -0.012, 0.012, 0.75).scale.z = 0.4; pill(this.flap, 0.019, 0.045, pink, 0, -0.058, 0.026).scale.z = 0.36; this.drool = ball(this.flap, 0.0065, std('#dff4ff', 0.05, { transparent: true, opacity: 0.75 }), 0, -0.1, 0.027); this.drool.castShadow = false;
    const white = std('#ffffff', 0.12), bag = std('#d99a8e', 0.9); this.eyes = L.eyes.map(([x, y, z, r], i) => { const e = joint(h, x, y, z); ball(h, r * 1.03, bag, x, y - r * 0.16, z - r * 0.16); ball(e, r, white, 0, 0, 0); const p = joint(e, 0, 0, 0); const q = r * (i ? 0.46 : 0.34), f = Math.sqrt(r * r - q * q); ball(p, q, black, 0, 0, f, 1, 1, 0.36); add(p, new T.SphereGeometry(r * 0.09, 8, 6), new T.MeshBasicMaterial({ color: '#fff' }), q * 0.35, q * 0.4, f + q * 0.3, false); return Object.assign(e, { p, shut: 0, next: rand(1, 4) }); });
    const brow = std('#5b3a24', 1); this.brow = pill(h, 0.0085, 0.045, brow, L.eyes[0][0] - 0.004, L.eyes[0][1] + L.eyes[0][3] + 0.026, 0.09, 0, Math.PI / 2 + 0.3); // it has one
    this.ears = [-1, 1].slice(0, L.ears).map(k => { const e = joint(h, k * 0.092, 0.11, -0.012); if (k < 0) { pill(e, 0.026, 0.07, patch, -0.012, 0.052, 0, 0, 0.18).scale.z = 0.45; pill(e, 0.021, 0.035, patch, -0.048, 0.108, 0.004, 0, 1.25).scale.z = 0.45; } else ball(e, 0.056, patch, 0.032, -0.05, 0.006, 0.38, 1.15, 0.72); return e; });
    for (const [x, a, l] of [[-0.012, 0.35, 0.06], [0.004, -0.1, 0.075], [0.018, -0.5, 0.05]]) { const s = cyl(h, 0.0012, 0.002, l, brow, x + a * -0.03, 0.142 + l / 2, -0.01, 5); s.rotation.z = a; s.castShadow = false; }
    if (L.horns) { const card = std('#c1935c', 0.95), tape = std('#d9d2bd', 0.9); for (const k of [-1, 1]) { const c = add(h, new T.ConeGeometry(0.024, 0.1, 4), card, k * 0.055, 0.185, 0.01); c.rotation.z = -k * 0.35; box(h, 0.05, 0.012, 0.05, tape, k * 0.045, 0.14, 0.01).rotation.z = -k * 0.35; } for (let i = 0; i < 6; i++) ball(h, 0.02, std('#ffffff', 1), (i % 3 - 1) * 0.018, -0.075 - (i / 3 | 0) * 0.022, 0.1); }
    this.mouth = joint(h, 0, 0, 0.15); this.top = joint(h, 0.004, 0.142, -0.006); this.hats = []; if (L.fly) this.fly = ball(h, 0.0055, black, 0, 0.2, 0);
    this.hit = add(g, new T.BoxGeometry(0.58, 0.86, 0.58), new T.MeshBasicMaterial({ visible: false }), 0, 0.4, 0.02, false); this.hit.receiveShadow = false; this.hit.userData = { id: 'dog' };
    Object.assign(this, { t: rand(0, 9), meal: 9, pet: 0, hop: 0, puff: 0, wag: 0, idle: 0, glance: 0, was: null, size: 1, act: null, actT: 0, wait: rand(5, 9), leap: 0, dizzy: 0, miss: 0, yaw: 0, roll: 0, hold: 0, gulp: 0, heft: 0, load: null, kick: 0, tip: 0, out: new T.Vector3(), out2: new T.Color() }); b.rotation.order = 'YXZ';
    C.weld(g, [this.body, this.belly, this.legs, this.tail, this.vent, this.tag, this.head, this.jaw, this.tongue, this.flap, this.drool, this.dark, this.eyes, this.eyes.map(e => e.p), this.brow, this.ears, this.mouth, this.top, this.fly, this.hit, fur, lip]);
  }

  eat(rgb, big, secs = 0, heft = 0) { Object.assign(this, { load: null, meal: 0, pet: 0, hold: Math.max(0, secs - 0.3), gulp: 0, heft, puff: Math.max(1, this.puff), act: null, big, miss: Math.random() < 0.25 ? (Math.random() < 0.5 ? -1 : 1) : 0 }); if (rgb) { this.muzzle.color.lerp(new T.Color().setRGB(rgb[0] / 255, rgb[1] / 255, rgb[2] / 255, T.SRGBColorSpace), 0.65); this.fur.color.lerp(this.muzzle.color, 0.08); } }
  clear() { Object.assign(this, { load: null, meal: 9, hold: 0, gulp: 0, big: false, puff: 0, pet: 0, kick: 0, was: null }); } // nothing in him, and nothing on its way out
  stroke() { this.pet = 1; this.act = null; }
  // Pay up: n pieces, so many a second, after a wait. The last one takes a little longer.
  unload(n, rate, wait) { this.load = { n, rate, sent: 0, t: -wait, full: this.puff }; }
  wear(n) { while (this.hats.length < n) { const h = joint(this.top, 0, 0, 0), i = this.hats.length; h.up = HATS[i](h); C.weld(h, [h.spin, h.pup?.g]); h.scale.setScalar(1.12); this.hats.push(h); } while (this.hats.length > n) this.top.remove(this.hats.pop()); let y = 0; this.hats.forEach((h, i) => { h.position.set(Math.sin(i * 2.1) * 0.006, y, 0); y += h.up * 1.12; }); }

  // eye: where the player's head is. onFull, onBurp, onDrop and onAct are set by main.js.
  update(dt, sim, eye, hover) {
    const t = (this.t += dt), fill = Math.min(1, sim.bucket / sim.capacity), full = sim.full, ease = k => 1 - Math.exp(-dt * k), kid = !!this.fixed; if (this.was === null) this.was = full; if (full && !this.was) { this.hop = 1; this.onFull?.(); } this.was = full;
    const before = this.meal; if (this.hold > 0 && this.meal >= 0.5) { this.hold -= dt; this.gulp += dt; } else this.meal += dt; // a big meal stays in the middle until it is all in
    if (before < BURP && this.meal >= BURP) { if (this.big) this.leap = 1e-4; this.onBurp?.(!!this.big); }
    const m = this.meal, bite = m + this.gulp, eating = m < MEAL + 0.25, chew = m > 0.16 && m < BURP - 0.1, burp = wave(m, BURP - 0.06, BURP + (this.big ? 0.8 : 0.32));
    this.hop = Math.max(0, this.hop - dt * 1.3); this.pet = Math.max(0, this.pet - dt * 0.8); if (m < BURP) this.puff += (1 + this.heft * 1.2 - this.puff) * ease(3); else if (this.load) this.puff = this.load.full * (1 - this.load.sent / this.load.n); else this.puff = Math.max(0, this.puff - dt * (0.12 + Math.max(0, this.puff - 1) * 0.3)); this.dizzy = Math.max(0, this.dizzy - dt); this.fur.color.lerp(this.clean, dt * 0.004);
    const want = this.fixed ?? Math.min(1.3, 1 + Math.log10(1 + sim.earned) * 0.032); this.size += (want - this.size) * ease(2); this.g.scale.setScalar(this.size);
    if (!kid) { if (this.hats.length !== (sim.levels.hat ?? 0)) this.wear(sim.levels.hat ?? 0); this.hats.forEach((h, i) => { h.rotation.z = Math.sin(t * 1.7 + i) * 0.03 + 0.05 * (i % 2 ? 1 : -1); if (h.spin) h.spin.rotation.y += dt * (4 + this.wag % 1 * 8 + (this.leap ? 40 : 0)); h.pup?.update(dt, sim, eye, false); }); }

    // paying: it swings its rear round to you, squeezes, and lets go. The head stays where it was, looking at you
    const load = this.load; if (load) load.t += dt; const aim = load && load.t > -0.3 && !this.leap ? 1 : 0, squeeze = load ? wave(load.t, -0.2, 0.03) : 0; this.kick *= Math.exp(-dt * 24); this.tip += (aim - this.tip) * ease(aim ? 18 : 7);
    // left alone, it finds something to do
    if (eating || this.pet || full || this.leap || load) this.act = null; else if (this.act) { this.actT += dt; if (this.actT > ACTS[this.act]) { if (this.act === 'chase') this.dizzy = 2.2; if (this.act === 'sleep') { this.hop = 1; this.onAct?.('wake'); } this.act = null; this.wait = rand(4, 11); } } else if (m > 4 && (this.wait -= dt) < 0) { const k = Object.keys(ACTS); this.act = k[Math.random() * k.length | 0]; this.actT = 0; this.onAct?.(this.act); }
    const act = this.act, a = this.actT, on = k => act === k;
    // look at the player, or at the food if there is any
    const v = this.head.parent.worldToLocal(eye.clone()).sub(this.head.position), near = v.length() < 4.5; if ((this.idle -= dt) < 0) { this.idle = rand(1.2, 4); this.glance = near ? rand(-0.2, 0.2) : rand(-0.8, 0.8); }
    let yaw = (near ? clamp(Math.atan2(v.x, v.z), -1.15, 1.15) : 0) + this.glance, pitch = near ? clamp(-Math.atan2(v.y, Math.hypot(v.x, v.z)) + fill * 0.16, -0.7, 0.4) : 0.05, roll = 0.13 + (hover && fill < 0.01 ? 0.35 : this.glance * 0.7), lie = 0, face = 0, spin = 0, snap = 0;
    if (this.miss && m < 0.42) { yaw += this.miss * 1.1; pitch -= 0.2; } // wrong way
    if (chew) { pitch += Math.sin(bite * 42) * 0.1; roll += Math.sin(bite * 23) * 0.2; } if (burp) pitch -= burp * 0.6; if (this.pet) { pitch -= 0.25 * this.pet; roll = Math.sin(t * 7) * 0.2; }
    if (on('chase')) { const k = a / ACTS.chase; spin = Math.PI * 10 * k * k * (3 - 2 * k); yaw = 1.1; pitch = 0.2; }
    if (on('flop')) { lie = a > 0.25 && a < 2.7 ? 1 : 0; yaw = 0; pitch = 0; roll = 0; }
    if (on('sneeze')) { pitch = a < 0.55 ? -0.75 * a / 0.55 : 0.8; if (a > 0.55 && a - dt <= 0.55) this.hop = 0.6; }
    if (on('stare')) { face = 2.6; yaw = 0; pitch = -0.1; roll = 0.13; }
    if (on('sleep')) { pitch = 0.25 + Math.min(0.75, a * 0.16) + Math.sin(t * 2) * 0.05; yaw = 0.15; roll = 0.45; if (a % 2.4 > 2.2) pitch -= 0.35; }
    if (on('howl')) { pitch = -0.95; roll = Math.sin(a * 20) * 0.04; }
    if (on('fly')) { yaw = Math.sin(t * 2.6) * 0.7; pitch = -0.25 + Math.sin(t * 3.6) * 0.25; snap = a % 0.85 < 0.2 ? 1 : 0; }
    if (aim) { const e = this.g.worldToLocal(this.out.copy(eye)); face = Math.atan2(e.x, e.z) + Math.PI; yaw = -2.7; pitch = 0.12 - this.kick * 0.22 + squeeze * 0.3; roll = 0.2 + Math.sin(t * 31) * 0.05; }
    if (this.dizzy) { roll += Math.sin(t * 5) * 0.35; yaw += Math.cos(t * 5) * 0.2; }
    const r = this.head.rotation, k = ease(aim ? 17 : eating || snap ? 26 : 8); r.x += (pitch - r.x) * k; r.y += (yaw - r.y) * k; r.z += (roll - r.z) * k; this.head.position.z = this.at.z + wave(m, 0, 0.5) * 0.07 + snap * 0.03; this.head.position.y = this.at.y + wave(m, 0, 0.5) * 0.015 - (on('sleep') ? 0.03 : 0);
    // mouth: never quite shut
    const pant = !eating && (fill > 0.35 || this.pet > 0 || this.dizzy) ? 0.24 + Math.sin(t * 17) * 0.07 : 0.1, open = m < 0.16 ? 0.8 : chew ? 0.36 + this.heft * 0.25 + Math.sin(bite * 42) * 0.34 : burp ? 0.95 * burp : aim ? 0.12 + this.kick * 0.75 : on('howl') ? 0.6 : on('flop') && lie ? 0.4 : snap ? 0.75 : on('sneeze') && a < 0.55 ? 0.5 : pant; this.jaw.rotation.x += (open - this.jaw.rotation.x) * ease(34); this.dark.visible = this.jaw.rotation.x > 0.06;
    const lick = on('lick') ? 1 : 0; this.tongue.rotation.x += ((lick ? -2.1 : 0.5) - this.tongue.rotation.x) * ease(10); this.tongue.rotation.y += ((lick ? -0.5 + Math.sin(a * 9) * 0.5 : 0.35) - this.tongue.rotation.y) * ease(12); this.flap.rotation.set(Math.sin(t * 17) * (pant > 0.12 ? 0.16 : 0.03) - burp * 1.2, 0, Math.sin(t * 2.3) * 0.13 + Math.sin(this.wag) * 0.1); this.flap.scale.y += ((burp ? 1.5 : lick ? 1.7 : 1) - this.flap.scale.y) * ease(14);
    const drip = (t * 0.23) % 1; this.drool.visible = !lick && !eating; this.drool.scale.set(1, 1 + drip * 7, 1); this.drool.position.y = -0.1 - drip * 0.022;
    // eyes: each has its own plans
    this.eyes.forEach((e, i) => { const s = i ? 1 : -1; if ((e.next -= dt) < -0.14) e.next = rand(1.5, 6); let shut = e.next < 0 ? 1 : 0, x, y;
      if (on('sleep')) shut = a < 1.2 + i * 1.4 ? (a % 0.7 < 0.3 ? 0.7 : 0.35) : 1; if (this.pet > 0.15) shut = i ? 1 : 0.45; if (burp > 0.3) shut = i ? 0 : 1; if (squeeze > 0.2) shut = 1; else if (aim) shut = i ? 0 : 0.35; if (on('sneeze') && a > 0.4) shut = 1; if (lick) shut = i ? 0 : 0.6;
      if (this.dizzy || this.leap) { x = Math.sin(t * 11 * s) * 0.6; y = Math.cos(t * 11) * 0.6; } else if (eating || aim || fill > 0.6) { x = -s * 0.75; y = 0.35; } // both on the food, so crossed
      else if (on('stare')) { x = s * 0.15; y = 0; } else if (on('fly') && this.fly) { x = Math.sin(t * 2.6) * 0.7; y = -0.3 + s * 0.25; } else if (i) { x = clamp(v.x * 0.4, -0.5, 0.5) + 0.42 + Math.sin(t * 0.61) * 0.22; y = -0.42 + Math.sin(t * 0.83) * 0.25; } else { x = -0.5 + Math.sin(t * 0.47) * 0.3; y = 0.4 + Math.sin(t * 0.39 + 2) * 0.32; }
      e.p.rotation.y += (x - e.p.rotation.y) * ease(this.dizzy ? 30 : 7); e.p.rotation.x += (y - e.p.rotation.x) * ease(this.dizzy ? 30 : 7); e.shut += (shut - e.shut) * ease(38); const big = 1 + fill * 0.12 + this.hop * 0.15 + (this.leap ? 0.3 : 0) + this.kick * 0.22; e.scale.set(big, big * (1 - e.shut * 0.9), big); }); this.brow.position.y = this.look.eyes[0][1] + this.look.eyes[0][3] + 0.026 + fill * 0.02 + this.hop * 0.03 - (this.eyes[0].shut > 0.6 ? 0.02 : 0);
    // ears, tail, legs, belly
    this.ears.forEach((e, i) => { const s = i ? 1 : -1, q = s * ((chew ? Math.abs(Math.sin(bite * 21)) * 0.5 : 0) + burp * 0.9 + this.kick * 0.7 + (i ? 0.25 : 0) + fill * 0.16 + wave(this.hop, 0, 1) * 0.6 + (on('sneeze') && a > 0.55 ? Math.sin(a * 60) * 0.7 : 0)); e.rotation.z += (q - e.rotation.z) * ease(18); });
    this.wag += dt * (4 + fill * 15 + (this.pet > 0 ? 14 : 0) + (m > BURP && m < 3 ? 14 : 0) + aim * 24); this.tail.rotation.x = this.tip * 1.05; this.tail.rotation.z = Math.sin(this.wag) * (0.4 + fill * 0.4 + (this.pet > 0 ? 0.3 : 0)); this.legs.forEach((l, i) => (l.rotation.x = lie ? -1.3 + Math.sin(t * 24 + i) * 0.05 : this.leap ? Math.sin(t * 40 + i * 2) * 0.9 : this.pet > 0 && i ? -0.7 + Math.sin(t * 34) * 0.4 : -this.tip * (0.7 + this.kick * 0.5)));
    this.roll += (lie * 1.62 - this.roll) * ease(lie ? 9 : 7); this.yaw += (face - this.yaw) * ease(aim ? 17 : this.tip > 0.02 ? 8 : 4); let up = Math.abs(Math.sin(this.hop * Math.PI * 2)) * 0.05 * (this.hop > 0 ? 1 : 0) + Math.sin(Math.min(1.62, this.roll)) * 0.1, flip = 0; if (this.leap) { this.leap += dt / LEAP; if (this.leap >= 1) { this.leap = 0; this.dizzy = 1.6; this.onAct?.('land'); } else { up += Math.sin(this.leap * Math.PI) * 0.62; flip = -this.leap * Math.PI * 2; } }
    const q = 1 + this.puff * 0.3 + (chew ? Math.sin(bite * 21) * (0.03 + this.heft * 0.04) : 0) - burp * 0.12 - squeeze * 0.16 - this.kick * 0.07 + (on('sleep') ? Math.sin(t * 2) * 0.05 : 0); this.belly.scale.set(1.1 * q, 0.94 * q, 1.02 * q * this.look.long);
    const back = this.tip * 0.085 - this.kick * 0.04; this.body.position.set(-Math.sin(this.yaw) * back, this.ground + up + this.tip * 0.045 - squeeze * 0.02, -Math.cos(this.yaw) * back); this.vent.position.z = -0.015 - 0.153 * q; this.vent.scale.setScalar(0.8 + this.tip * 0.5 + this.kick * 1.1);
    this.body.rotation.set(flip + this.tip * 0.3 + this.kick * 0.05, this.yaw + spin, this.roll + Math.sin(this.wag) * 0.022 * (fill + (this.pet > 0 ? 1 : 0)) + (this.dizzy ? Math.sin(t * 5) * 0.09 : 0)); this.body.scale.set(1 - burp * 0.05, 1 + burp * 0.07 + Math.sin(t * 2.4) * 0.008, 1);
    if (load) { const last = load.n - 1, due = i => (i < last ? i / load.rate : Math.max(0, last - 1) / load.rate + (last ? 0.3 : 0));
      while (load.sent < load.n && load.t >= due(load.sent) && !this.leap) { const i = load.sent++, end = i === last; this.kick = end ? 1.6 : Math.min(1, this.kick + 0.55); this.vent.getWorldPosition(this.out); this.onDrop?.(this.out, i, load.t - due(i), end); if (this.load !== load) break; }
      if (load.sent >= load.n && load.t > due(last) + 0.3) { this.load = null; this.hop = 1; } }
    if (this.fly) this.fly.position.set(Math.cos(t * 2.6 + 1.57) * 0.21, 0.12 + Math.sin(t * 5.3) * 0.05, Math.sin(t * 2.6 + 1.57) * 0.19 + 0.03);
  }
};
}
