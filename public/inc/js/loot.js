// Money somebody painted over. Buried at a real depth, so scraping uncovers it bit by bit.
{
const C = globalThis.Coats, T = THREE, { CELL, W, H } = C;
const LOOK = { 1: ['#c3d3b4', '#3d5c3a', 'ONE DOLLAR'], 5: ['#cdbfdb', '#56407a', 'FIVE DOLLARS'], 20: ['#b9d9c9', '#1f6652', 'TWENTY DOLLARS'], 100: ['#b5d6e2', '#1d5570', 'ONE HUNDRED DOLLARS'], 500: ['#f3c9a8', '#7d3b12', 'FIVE HUNDRED DOLLARS'], 1000: ['#f0dc9a', '#7a5a10', 'ONE THOUSAND DOLLARS'], 5000: ['#d6e39a', '#4c5f10', 'FIVE THOUSAND DOLLARS'], 10000: ['#f3bd92', '#8c3d12', 'TEN THOUSAND DOLLARS'], 50000: ['#f29f9f', '#7d1420', 'FIFTY THOUSAND DOLLARS'], 100000: ['#f2b3c3', '#8c1f45', 'ONE HUNDRED THOUSAND'], 500000: ['#a9ecd8', '#0f5a52', 'HALF A MILLION DOLLARS'], 1000000: ['#cfb2f2', '#4a1f8c', 'ONE MILLION DOLLARS'], 5000000: ['#9fb4f5', '#1b2a80', 'FIVE MILLION DOLLARS'], 10000000: ['#2b2536', '#f0c445', 'TEN MILLION DOLLARS'], 50000000: ['#3a0f22', '#ff9ec4', 'FIFTY MILLION DOLLARS'], 100000000: ['#0d2a2c', '#7dffd8', 'ONE HUNDRED MILLION'], huge: ['#c4e69a', '#14532d', 'FIFTY THOUSAND DOLLARS'] };
const art = {};
const face = (g, w, h, value, look = LOOK[value]) => {
  const [bg, ink, words] = look, num = value.toLocaleString('en-US'), font = (s, k = 700) => { g.font = `${k} ${s}px "Barlow Condensed", "Arial Narrow", sans-serif`; }; g.fillStyle = bg; g.fillRect(0, 0, w, h); g.strokeStyle = g.fillStyle = ink;
  g.globalAlpha = 0.2; g.lineWidth = 2; for (let k = 0; k < 13; k++) { g.beginPath(); for (let x = 0; x <= w; x += 8) g.lineTo(x, h / 2 + Math.sin(x * 0.024 + k * 0.5) * (20 + k * 9)); g.stroke(); } g.globalAlpha = 1; g.lineWidth = 9; g.strokeRect(13, 13, w - 26, h - 26); g.lineWidth = 2.5; g.strokeRect(25, 25, w - 50, h - 50);
  const small = num.length > 5 ? 34 : 50; font(small); g.textAlign = 'left'; g.fillText(num, 40, 36 + small * 0.8); g.fillText(num, 40, h - 40); g.textAlign = 'right'; g.fillText(num, w - 40, 36 + small * 0.8); g.fillText(num, w - 40, h - 40);
  g.textAlign = 'center'; font(25, 600); g.fillText('IN DOG WE TRUST', w / 2, 53); font(27); g.fillText(words, w / 2, h - 34);
  g.save(); g.translate(w / 2, h / 2 + 2); g.beginPath(); g.ellipse(0, 0, 66, 74, 0, 0, 7); g.fillStyle = '#fffaf0'; g.fill(); g.lineWidth = 5; g.stroke(); g.clip(); // the dog, in office
  C.drawDog(g, 0, -8, 88, { collar: ink }); g.restore();
  for (const [x, s] of [[142, 1], [w - 142, -1]]) { g.fillStyle = ink; g.globalAlpha = 0.85; font(num.length > 9 ? 40 : num.length > 5 ? 54 : 88); g.fillText(value >= 1e6 ? `${value / 1e6}M` : value >= 1e4 ? `${value / 1e3}K` : num, x, h / 2 + 28); g.globalAlpha = 1; }
};
C.billArt = value => art[value] ??= C.picture(640, 272, (g, w, h) => face(g, w, h, value));
C.hugeArt = () => art.huge ??= C.picture(1920, 816, g => { g.scale(3, 3); face(g, 640, 272, C.HUGE.v, LOOK.huge); g.font = '600 13px "Barlow Condensed", "Arial Narrow", sans-serif'; g.fillStyle = '#14532d'; g.textAlign = 'center'; g.fillText('ACTUAL SIZE', 142, 192); g.fillText('ACTUAL SIZE', 498, 192); });
// The largest bill that would sensibly be part of an amount.
C.billFor = amount => C.BILLS.filter(v => v <= Math.max(1, amount / 2)).at(-1);

// ---- money you can pile up or throw: a coin, a bill, and a bundle with a paper band. Each is one shape and one material, so a heap of them can be welded.
const keep = {}, uvs = (g, from, list) => { const u = g.attributes.uv; list.forEach(([x, y], i) => u.setXY(from + i, x, y)); };
C.cash = {
  coin: (round = 20) => keep[`coin${round}`] ??= (() => { const g = new T.CylinderGeometry(0.031, 0.031, 0.0075, round), side = (round + 1) * 2, u = g.attributes.uv; for (let i = 0; i < side; i++) u.setXY(i, 0.02, 0.02); // the rim takes its colour from the corner of the picture
    if (keep.coin20) return { g, m: keep.coin20.m }; const map = C.picture(160, 160, (c, w) => { c.fillStyle = '#e0a21c'; c.fillRect(0, 0, w, w); const disc = (r, f) => { c.fillStyle = f; c.beginPath(); c.arc(w / 2, w / 2, r, 0, 7); c.fill(); }; disc(80, '#ffd21a'); disc(66, '#c08a00'); disc(61, '#ffc800'); C.drawDog(c, w / 2, w / 2 - 2, 38, { body: false, fur: '#ffe25a', patch: '#c08a00', muzzle: '#ffd62e', collar: '#c08a00', ink: '#8a5a08' }); });
    return { g, m: C.std('#ffffff', 0.32, { map, metalness: 0.1, emissive: '#6b5200', emissiveIntensity: 0.3 }) }; })(),
  bill: v => keep[`bill${v}`] ??= { g: keep.flat ??= (() => { const g = new T.PlaneGeometry(0.2, 0.085, 6, 1), p = g.attributes.position; for (let i = 0; i < p.count; i++) p.setZ(i, Math.sin(p.getX(i) * 26) * 0.007); g.computeVertexNormals(); return g; })(), m: C.std('#ffffff', 0.8, { side: T.DoubleSide, map: C.billArt(v) }) },
  bundle: v => keep[`bundle${v}`] ??= { g: keep.brick ??= (() => { const g = new T.BoxGeometry(0.2, 0.05, 0.085), q = (y0, y1) => [[0, y1], [1, y1], [0, y0], [1, y0]]; // the picture is the bill on top, the long edge under it, and the short edge at the bottom
      for (const f of [0, 1]) uvs(g, f * 4, q(0.01, 0.13)); for (const f of [2, 3]) uvs(g, f * 4, q(0.34, 1)); for (const f of [4, 5]) uvs(g, f * 4, q(0.17, 0.32)); return g; })(),
    m: C.std('#ffffff', 0.8, { map: C.picture(640, 412, (c, w, h) => { const edge = (y, b, n) => { c.fillStyle = '#d3e6bd'; c.fillRect(0, y, w, b); for (let i = 0; i < n; i++) { c.fillStyle = i % 2 ? '#8fb877' : '#5f8f54'; c.fillRect(0, y + (i + 0.5) * b / n, w, 1.6); } }; c.drawImage(C.billArt(v).image, 0, 0, w, 272); edge(272, 72, 9); edge(344, 68, 9); const band = (y, b) => { c.fillStyle = '#e8b21f'; c.fillRect(w / 2 - 62, y, 124, b); c.fillStyle = '#a8620f'; c.fillRect(w / 2 - 62, y, 6, b); c.fillRect(w / 2 + 56, y, 6, b); }; band(0, 272); band(272, 72); c.fillStyle = '#5a2c06'; c.textAlign = 'center'; c.textBaseline = 'middle'; const t = C.money(v * 100); let z = 62; do c.font = `700 ${z}px "Barlow Condensed", "Arial Narrow", sans-serif`; while (c.measureText(t).width > 106 && (z -= 2) > 14); c.fillText(t, w / 2, 138); }) }) },
};

// ---- what he is sitting on. All of it is his. t: the trolley, with the dog at x = 1.36 on top of it. The pile stays below the lowest price card, and behind and beside the dog, so it hides neither.
C.hoard = t => {
  let seed = 11; const r = (a = 0, b = 1) => { seed = (seed * 16807) % 2147483647; return a + seed / 2147483647 * (b - a); }, put = (k, x, y, z, rx = 0, ry = 0, rz = 0, s = 1, cast = true) => { const m = C.add(t, k.g, k.m, x, y, z, cast); m.rotation.set(rx, ry, rz); m.scale.setScalar(s); return m; };
  const { bill, bundle } = C.cash, one = (C.cash.coin(), C.cash.coin(11)), coin = () => one, gold = C.std('#d9991a', 0.5, { emissive: '#7a4c00', emissiveIntensity: 0.35 }), some = () => [20, 100, 5000, 1000, 20][r(0, 5) | 0];
  const stack = (x, y, z, n, v, turn = 0) => { for (let i = 0; i < n; i++) put(bundle(v), x + r(-0.006, 0.006), y + 0.025 + i * 0.05, z + r(-0.006, 0.006), 0, turn + r(-0.07, 0.07)); };
  const tower = (x, y, z, n) => { for (let i = 0; i < n; i++) put(coin(), x + r(-0.004, 0.004), y + 0.004 + i * 0.0077, z + r(-0.004, 0.004), 0, r(0, 6)); };
  const heap = (x, y, z, w, d, h, n) => { const b = C.add(t, new T.SphereGeometry(1, 18, 10, 0, Math.PI * 2, 0, Math.PI / 2), gold, x, y, z); b.scale.set(w * 0.94, h * 0.9, d * 0.94); for (let i = 0; i < n; i++) { const a = r(0, 6.283), q = Math.sqrt(r()), up = Math.sqrt(Math.max(0, 1 - q * q)), lean = Math.min(1.1, q * h / Math.min(w, d) * 0.9); put(coin(), x + Math.cos(a) * q * w, y + 0.005 + up * h * 0.92, z + Math.sin(a) * q * d, Math.sin(a) * lean + r(-0.3, 0.3), r(0, 6), -Math.cos(a) * lean + r(-0.3, 0.3)); } };
  // behind him, against the wall, up to his ears
  [[1.14, 8, 5000], [1.35, 11, 1000], [1.56, 10, 100], [1.77, 24, 20]].forEach(([x, n, v], i) => stack(x, i === 3 ? 0 : 0.83, -0.235, n, v));
  // on the shelf: a heap on each side, towers of coins, and what has rolled out in front
  heap(0.98, 0.828, 0.03, 0.13, 0.13, 0.12, 90); heap(1.67, 0.828, 0.05, 0.1, 0.14, 0.14, 70); put(bundle(1000), 1.0, 0.96, 0.02, 0.1, 0.4, -0.12); put(bundle(5000), 1.68, 0.985, 0.03, -0.1, 1.1, 0.1); stack(0.76, 0.83, 0.06, 2, 20, 0.12); tower(1.1, 0.83, 0.165, 9); tower(0.86, 0.83, 0.15, 6); tower(1.6, 0.83, 0.17, 7); for (let i = 0; i < 22; i++) put(coin(), r(0.9, 1.65), 0.834 + r(0, 0.006), r(0.13, 0.195), r(-0.06, 0.06), r(0, 6), r(-0.06, 0.06));
  // the shelf below, packed
  for (let i = 0; i < 5; i++) { stack(0.68 + i * 0.212, 0.23, 0.12, [6, 9, 8, 10, 7][i], [100, 20, 1000, 100, 20][i]); stack(0.68 + i * 0.212, 0.23, 0.02, [8, 10, 10, 10, 9][i], some()); }
  // and a crate of it on the floor at the end, because he ran out of shelf
  const wood = C.std('#b9803f', 0.9), X = 1.97; for (const z of [-0.21, 0.21]) for (let i = 0; i < 3; i++) C.box(t, 0.46, 0.13, 0.02, wood, X, 0.09 + i * 0.15, z); for (const x of [-0.22, 0.22]) for (let i = 0; i < 3; i++) C.box(t, 0.02, 0.13, 0.42, wood, X + x, 0.09 + i * 0.15, 0); C.box(t, 0.44, 0.04, 0.4, wood, X, 0.03, 0);
  heap(X, 0.36, 0, 0.21, 0.19, 0.24, 120); for (const [x, y, z, a, b, c, v] of [[-0.06, 0.6, -0.02, 0.25, 0.5, 0.2, 1000], [0.08, 0.58, 0.08, 0.5, -0.4, -0.3, 5000], [-0.09, 0.55, 0.12, 0.7, 0.2, 0.15, 100], [0.1, 0.57, -0.09, -0.4, 0.9, -0.35, 20], [0, 0.66, 0.01, 0.1, -0.7, 0.08, 5000], [-0.02, 0.71, -0.03, -0.12, 0.3, -0.1, 1000], [0.03, 0.76, 0, 0.08, 1.2, 0.05, 100]]) put(bundle(v), X + x, y, z, a, b, c);
  // the floor
  heap(1.62, 0, 0.31, 0.22, 0.14, 0.15, 90); heap(1.02, 0, 0.3, 0.17, 0.12, 0.1, 60); stack(1.31, 0, 0.31, 5, 5000, 0.2); stack(0.76, 0, 0.31, 3, 100, -0.25); stack(2.0, 0, 0.32, 4, 1000, 0.15); put(bundle(20), 0.53, 0.026, 0.34, 0, -0.5); put(bundle(1000), 1.33, 0.276, 0.31, 0, 0.7); put(bundle(20), 1.6, 0.17, 0.31, 0.15, -0.6, 0.1); put(bundle(100), 1.04, 0.12, 0.3, -0.1, 0.5, 0.12); for (let i = 0; i < 40; i++) put(coin(), r(0.6, 2.2), 0.005 + r(0, 0.004), 0.24 + r() ** 1.6 * 0.42, 0, r(0, 6), 0, 1, false); for (let i = 0; i < 12; i++) put(bill(some()), r(0.6, 2.2), 0.012 + i * 0.0008, 0.27 + r() ** 1.4 * 0.45, -Math.PI / 2, 0, r(0, 6), 1, false);
};

const GEO = new T.PlaneGeometry(C.BILL.w * CELL, C.BILL.h * CELL, 6, 2), THING = new T.PlaneGeometry(C.CURIO.w * CELL, C.CURIO.h * CELL, 4, 4), HUGE = new T.PlaneGeometry(C.HUGE.w * CELL, C.HUGE.h * CELL, 24, 10), pic = l => (l.k ? C.curioArt(l.k) : l.huge ? C.hugeArt() : C.billArt(l.v)), shape = l => (l.k ? THING : l.huge ? HUGE : GEO);
C.Loot = class Loot {
  constructor(scene, paint, sim) { Object.assign(this, { scene, paint, sim, buried: new Map(), found: [] }); this.q = new T.Quaternion(); this.v = new T.Vector3(); }

  bury(l) {
    const m = new T.MeshStandardMaterial({ map: pic(l), roughness: 0.85, alphaTest: l.k ? 0.5 : 0 }), at = { value: l.d }, span = { value: (this.sim.floor - this.sim.start) * 0.03 };
    m.onBeforeCompile = s => { Object.assign(s.uniforms, { depthMap: this.paint.u.depthMap, cellM: this.paint.u.cellM, wideM: this.paint.u.wideM, tallM: this.paint.u.tallM, buriedAt: at, span });
      s.vertexShader = s.vertexShader.replace('#include <common>', '#include <common>\nvarying vec2 vCell; uniform float cellM, wideM, tallM;').replace('#include <begin_vertex>', `vec3 transformed = position; vec4 wp = modelMatrix*vec4(position,1.); vCell = vec2((wp.x+wideM*.5)/cellM, (tallM-wp.y)/cellM);`);
      s.fragmentShader = s.fragmentShader.replace('#include <common>', `#include <common>\nvarying vec2 vCell; uniform highp sampler2D depthMap; uniform float buriedAt, span; float dc(ivec2 i){ return texelFetch(depthMap, clamp(i, ivec2(0), ivec2(${W - 1},${H - 1})), 0).r; }`)
        .replace('#include <map_fragment>', '#include <map_fragment>\nvec2 q = vCell-.5, qf = fract(q); ivec2 qi = ivec2(floor(q)); float open = mix(mix(dc(qi),dc(qi+ivec2(1,0)),qf.x), mix(dc(qi+ivec2(0,1)),dc(qi+ivec2(1,1)),qf.x), qf.y)-buriedAt; if(open < 0.) discard; diffuseColor.rgb *= mix(.45, 1., smoothstep(0., span, open));'); };
    const mesh = new T.Mesh(shape(l), m); mesh.receiveShadow = true; mesh.rotation.z = -l.a; this.scene.add(mesh); this.buried.set(l, mesh); this.lay(l, mesh);
  }
  lay(l, m) { m.position.set(l.x * C.cell - C.wide / 2, C.tall - l.y * C.cell, -C.deep(l.d) + 0.002); m.scale.setScalar(C.span); }
  drop(l) { const m = this.buried.get(l); if (m) { this.scene.remove(m); m.material.dispose(); this.buried.delete(l); } }
  clear() { for (const l of [...this.buried.keys()]) this.drop(l); for (const f of this.found) this.scene.remove(f.m); this.found = []; }

  // It comes loose, holds still in front of you for a moment, then goes in your pocket.
  loose(e) { const m = new T.Mesh(shape(e), new T.MeshStandardMaterial({ map: pic(e), color: '#d2d2d2', roughness: 0.9, side: T.DoubleSide, alphaTest: e.k ? 0.5 : 0, emissive: '#ffffff', emissiveMap: pic(e), emissiveIntensity: e.k ? 0.16 : 0.04 })); m.position.set(e.x * C.cell - C.wide / 2, C.tall - e.y * C.cell, -C.deep(Math.min(e.d, this.sim.depthAt(e.x, e.y))) + 0.03); m.rotation.z = -e.a; this.scene.add(m); let slot = 0; while (this.found.some(f => f.slot === slot)) slot++; m.scale.setScalar(C.span); this.found.push({ m, span: C.span, huge: e.huge, hold: e.huge ? 3 : e.k ? 2.6 : 0.95, big: e.k ? 1.2 : 1, t: -Math.min(slot, 12) * 0.05, slot }); }

  update(dt, cam, pocket) {
    if (this.span !== C.span) { this.span = C.span; for (const [l, m] of this.buried) this.lay(l, m); }
    for (const l of this.sim.loot) if (!this.buried.has(l)) this.bury(l); if (this.buried.size > this.sim.loot.length) for (const l of [...this.buried.keys()]) if (!this.sim.loot.includes(l)) this.drop(l);
    for (const f of this.found) { f.t += dt; const p = f.m.position, s = f.slot; if (f.t < 0) continue;
      if (f.t < f.hold) { const k = 1 - Math.exp(-dt * 11); this.v.set([0, 1, -1][s % 3] * 0.225, 0.1 - (s / 3 | 0) % 4 * 0.1, -0.52 - s * 0.003); if (f.huge) { this.v.set(0, 0.03, -0.86); f.big = 0.4 + 0.6 * Math.exp(-f.t * 5); } p.lerp(cam.localToWorld(this.v), k); this.q.copy(cam.quaternion); f.m.quaternion.slerp(this.q, k); f.m.rotateY(Math.sin(f.t * (f.hold > 1 ? 3 : 13)) * (f.hold > 1 ? 0.09 : 0.05)); f.m.scale.setScalar(f.big * (1 + (f.span - 1) * Math.exp(-f.t * 7))); }
      else { p.lerp(pocket, 1 - Math.exp(-dt * (5 + (f.t - f.hold) * 60))); f.m.rotateX(dt * 9); if (f.huge) f.m.scale.multiplyScalar(Math.exp(-dt * 7)); if (f.t > f.hold + 0.55 || p.distanceTo(pocket) < 0.12) { f.dead = true; this.scene.remove(f.m); f.m.material.dispose(); } } }
    this.found = this.found.filter(f => !f.dead);
  }
};
}
