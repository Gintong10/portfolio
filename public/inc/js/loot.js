// Money somebody painted over. Buried at a real depth, so scraping uncovers it bit by bit.
{
const C = globalThis.Coats, T = THREE, { WIDE, TALL, CELL, W, H } = C;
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

const GEO = new T.PlaneGeometry(C.BILL.w * CELL, C.BILL.h * CELL, 6, 2), THING = new T.PlaneGeometry(C.CURIO.w * CELL, C.CURIO.h * CELL, 4, 4), HUGE = new T.PlaneGeometry(C.HUGE.w * CELL, C.HUGE.h * CELL, 24, 10), pic = l => (l.k ? C.curioArt(l.k) : l.huge ? C.hugeArt() : C.billArt(l.v)), shape = l => (l.k ? THING : l.huge ? HUGE : GEO);
C.Loot = class Loot {
  constructor(scene, paint, sim) { Object.assign(this, { scene, paint, sim, buried: new Map(), found: [] }); this.q = new T.Quaternion(); this.v = new T.Vector3(); }

  bury(l) {
    const m = new T.MeshStandardMaterial({ map: pic(l), roughness: 0.85, alphaTest: l.k ? 0.5 : 0 }), at = { value: l.d }, span = { value: (this.sim.floor - this.sim.start) * 0.03 };
    m.onBeforeCompile = s => { Object.assign(s.uniforms, { depthMap: this.paint.u.depthMap, buriedAt: at, span });
      s.vertexShader = s.vertexShader.replace('#include <common>', '#include <common>\nvarying vec2 vCell;').replace('#include <begin_vertex>', `vec3 transformed = position; vec4 wp = modelMatrix*vec4(position,1.); vCell = vec2((wp.x+${WIDE / 2})/${CELL}, (${TALL}-wp.y)/${CELL});`);
      s.fragmentShader = s.fragmentShader.replace('#include <common>', `#include <common>\nvarying vec2 vCell; uniform highp sampler2D depthMap; uniform float buriedAt, span; float dc(ivec2 i){ return texelFetch(depthMap, clamp(i, ivec2(0), ivec2(${W - 1},${H - 1})), 0).r; }`)
        .replace('#include <map_fragment>', '#include <map_fragment>\nvec2 q = vCell-.5, qf = fract(q); ivec2 qi = ivec2(floor(q)); float open = mix(mix(dc(qi),dc(qi+ivec2(1,0)),qf.x), mix(dc(qi+ivec2(0,1)),dc(qi+ivec2(1,1)),qf.x), qf.y)-buriedAt; if(open < 0.) discard; diffuseColor.rgb *= mix(.45, 1., smoothstep(0., span, open));'); };
    const mesh = new T.Mesh(shape(l), m); mesh.receiveShadow = true; mesh.position.set(l.x * CELL - WIDE / 2, TALL - l.y * CELL, -C.deep(l.d) + 0.002); mesh.rotation.z = -l.a; this.scene.add(mesh); this.buried.set(l, mesh);
  }
  drop(l) { const m = this.buried.get(l); if (m) { this.scene.remove(m); m.material.dispose(); this.buried.delete(l); } }
  clear() { for (const l of [...this.buried.keys()]) this.drop(l); for (const f of this.found) this.scene.remove(f.m); this.found = []; }

  // It comes loose, holds still in front of you for a moment, then goes in your pocket.
  loose(e) { const m = new T.Mesh(shape(e), new T.MeshStandardMaterial({ map: pic(e), color: '#d2d2d2', roughness: 0.9, side: T.DoubleSide, alphaTest: e.k ? 0.5 : 0, emissive: '#ffffff', emissiveMap: pic(e), emissiveIntensity: e.k ? 0.16 : 0.04 })); m.position.set(e.x * CELL - WIDE / 2, TALL - e.y * CELL, -C.deep(Math.min(e.d, this.sim.depthAt(e.x, e.y))) + 0.03); m.rotation.z = -e.a; this.scene.add(m); let slot = 0; while (this.found.some(f => f.slot === slot)) slot++; this.found.push({ m, huge: e.huge, hold: e.huge ? 3 : e.k ? 2.6 : 0.95, big: e.k ? 1.2 : 1, t: -Math.min(slot, 12) * 0.05, slot }); }

  update(dt, cam, pocket) {
    for (const l of this.sim.loot) if (!this.buried.has(l)) this.bury(l); if (this.buried.size > this.sim.loot.length) for (const l of [...this.buried.keys()]) if (!this.sim.loot.includes(l)) this.drop(l);
    for (const f of this.found) { f.t += dt; const p = f.m.position, s = f.slot; if (f.t < 0) continue;
      if (f.t < f.hold) { const k = 1 - Math.exp(-dt * 11); this.v.set([0, 1, -1][s % 3] * 0.225, 0.1 - (s / 3 | 0) % 4 * 0.1, -0.52 - s * 0.003); if (f.huge) { this.v.set(0, 0.03, -0.86); f.big = 0.4 + 0.6 * Math.exp(-f.t * 5); } p.lerp(cam.localToWorld(this.v), k); this.q.copy(cam.quaternion); f.m.quaternion.slerp(this.q, k); f.m.rotateY(Math.sin(f.t * (f.hold > 1 ? 3 : 13)) * (f.hold > 1 ? 0.09 : 0.05)); f.m.scale.setScalar(f.big); }
      else { p.lerp(pocket, 1 - Math.exp(-dt * (5 + (f.t - f.hold) * 60))); f.m.rotateX(dt * 9); if (f.huge) f.m.scale.multiplyScalar(Math.exp(-dt * 7)); if (f.t > f.hold + 0.55 || p.distanceTo(pocket) < 0.12) { f.dead = true; this.scene.remove(f.m); f.m.material.dispose(); } } }
    this.found = this.found.filter(f => !f.dead);
  }
};
}
