// Everybody else: the other dogs, the goat, the woodpecker, termites, Dale, and the loose bits of wall.
{
const C = globalThis.Coats, T = THREE, { std, add, box, cyl, W, H, WIDE, TALL, CELL } = C, rand = (a, b) => a + Math.random() * (b - a), clamp = (v, a, b) => Math.max(a, Math.min(b, v));
const IDLE = { bucket: 0, capacity: 1, full: false, earned: 0, levels: { hat: 0 } }; // what a dog with no job knows
const PACK = [
  { fur: '#dba9a2', patch: '#8d8580', collar: '#35b487', tag: 'DOG 2', eyes: [[-0.075, 0.066, 0.066, 0.05], [0.078, 0.074, 0.066, 0.05]], ears: 1, teeth: 11 },
  { fur: '#f4f5ff', patch: '#d5dbea', collar: '#7a4fa3', tag: 'BOO', eyes: [[-0.054, 0.08, 0.08, 0.063], [0.066, 0.076, 0.08, 0.06]], long: 2.1, teeth: 2 },
  { fur: '#c4ab78', patch: '#6a5a3a', collar: '#e8648f', tag: '???', eyes: [[0, 0.085, 0.07, 0.08]], legs: 3, teeth: 9 },
  { fur: '#86b57f', patch: '#3f6b52', collar: '#d99a2b', tag: 'NO', eyes: [[-0.085, 0.07, 0.066, 0.036], [0.004, 0.112, 0.07, 0.047], [0.088, 0.058, 0.072, 0.03]], legs: 9, teeth: 12 },
];
const sign = (w, h, lines, bg = '#fffdf6', ink = '#241a12', hand = false) => std('#ffffff', 0.85, { side: T.DoubleSide, map: C.picture(w, h, g => { g.fillStyle = bg; g.fillRect(0, 0, w, h); g.fillStyle = ink; g.textAlign = 'center'; lines.forEach(([t, y, s]) => { g.font = `700 ${s}px ${hand ? 'Kalam,"Bradley Hand","Segoe Print",cursive' : '"Barlow Condensed","Arial Narrow",sans-serif'}`; g.fillText(t, w / 2, y); }); }) });

// What each promotion adds. Dale himself has not been in.
const DALE = [
  g => { const m = std('#8d979b', 0.35, { metalness: 0.7 }), c = std('#2c6c9e', 0.9); for (const x of [-0.21, 0.21]) { const a = cyl(g, 0.011, 0.011, 0.62, m, x, 0.26, 0, 8); a.rotation.x = 0.62; const b = cyl(g, 0.011, 0.011, 0.98, m, x, 0.44, -0.06, 8); b.rotation.x = -0.32; } box(g, 0.42, 0.03, 0.38, c, 0, 0.46, 0.04); const back = box(g, 0.42, 0.24, 0.024, c, 0, 0.78, -0.18); back.rotation.x = -0.3;
    const v = std('#e8f53a', 0.7, { side: T.DoubleSide }), s = std('#e9edef', 0.3), vest = new T.Group(); vest.position.set(0, 0.74, -0.14); vest.rotation.x = -0.28; g.add(vest); for (const k of [-1, 1]) { box(vest, 0.17, 0.38, 0.014, v, k * 0.105, -0.01, 0.035); box(vest, 0.032, 0.38, 0.016, s, k * 0.105, -0.01, 0.0365); } box(vest, 0.38, 0.032, 0.017, s, 0, -0.08, 0.036); const n = add(g, new T.PlaneGeometry(0.24, 0.16), sign(240, 160, [['DALE', 70, 62], ['starts Monday', 122, 34]], '#fffdf6', '#1f3d9a', true), 0.02, 0.48, 0.08, false); n.rotation.set(-Math.PI / 2, 0, 0.2); },
  g => { const m = std('#f4f1ea', 0.3); cyl(g, 0.042, 0.038, 0.09, m, 0.33, 0.045, 0.16, 26); add(g, new T.TorusGeometry(0.024, 0.006, 8, 20), m, 0.378, 0.045, 0.16); cyl(g, 0.038, 0.038, 0.002, std('#4a2f1c', 0.2), 0.33, 0.0905, 0.16, 22); const p = add(g, new T.PlaneGeometry(0.075, 0.05), sign(150, 100, [['NUMBER 1', 44, 32], ['DALE', 80, 34]], '#f4f1ea', '#c4312a'), 0.33, 0.046, 0.2035, false); p.scale.x = 0.85; },
  g => { const w = std('#e6eaec', 0.4), f = g.fan = new T.Group(); cyl(g, 0.09, 0.1, 0.025, w, -0.4, 0.012, 0.3, 24); cyl(g, 0.012, 0.012, 0.34, w, -0.4, 0.18, 0.3, 10); f.position.set(-0.4, 0.4, 0.28); f.rotation.y = 2.4; g.add(f); add(f, new T.TorusGeometry(0.115, 0.007, 8, 36), w, 0, 0, 0.03); add(f, new T.TorusGeometry(0.06, 0.003, 6, 30), w, 0, 0, 0.045); const s = g.blades = new T.Group(); f.add(s); for (let i = 0; i < 3; i++) { const b = box(s, 0.045, 0.09, 0.004, std('#2b8fd8', 0.5), Math.sin(i * 2.094) * 0.055, Math.cos(i * 2.094) * 0.055, 0.02); b.rotation.set(0.25, 0, -i * 2.094); } cyl(f, 0.03, 0.03, 0.05, w, 0, 0, 0, 18).rotation.x = Math.PI / 2; },
  g => { const wood = std('#7a5230', 0.7); box(g, 0.62, 0.03, 0.34, wood, 0, 0.62, 0.5); for (const x of [-0.27, 0.27]) for (const z of [0.36, 0.64]) box(g, 0.035, 0.6, 0.035, wood, x, 0.31, z); const p = add(g, new T.PlaneGeometry(0.34, 0.09), sign(340, 90, [['MANAGER', 66, 62]], '#c79a3a', '#2a1c08'), 0, 0.685, 0.655, false); p.rotation.x = -0.25; const q = box(g, 0.34, 0.09, 0.006, std('#7a5a1c', 0.5), 0, 0.684, 0.65); q.rotation.x = -0.25; },
  g => { const c = std('#8a6238', 0.8); const b = box(g, 0.2, 0.008, 0.27, c, -0.17, 0.64, 0.5); b.rotation.y = 0.35; const p = add(g, new T.PlaneGeometry(0.18, 0.24), std('#ffffff', 0.9, { map: C.picture(270, 360, (k, w, h) => { k.fillStyle = '#fffdf6'; k.fillRect(0, 0, w, h); k.fillStyle = '#241a12'; k.textAlign = 'center'; k.font = '700 36px "Barlow Condensed",sans-serif'; k.fillText('THINGS DONE', w / 2, 52); k.font = '700 30px Kalam,"Bradley Hand","Segoe Print",cursive'; k.fillStyle = '#1f3d9a'; k.fillText('drew a dog', w / 2, 96); C.drawDog(k, w / 2, 210, 120, { body: false }); }) }), -0.17, 0.646, 0.5, false); p.rotation.set(-Math.PI / 2, 0, 0.35); box(g, 0.07, 0.014, 0.022, std('#c9d1d5', 0.3, { metalness: 0.7 }), -0.21, 0.65, 0.39).rotation.y = 0.35; },
  g => { const m = std('#cfcfcf', 1), h = new T.Group(); h.position.set(0, 1.0, -0.235); g.add(h); for (const k of [-1, 1]) { const t = add(h, new T.SphereGeometry(0.05, 16, 10), m, k * 0.045, -0.06, 0.05); t.scale.set(1.15, 0.42, 0.4); t.rotation.z = k * 0.3; add(h, new T.TorusGeometry(0.036, 0.004, 8, 26), std('#1c1a18', 0.4), k * 0.045, 0.015, 0.05); } box(h, 0.026, 0.004, 0.004, std('#1c1a18', 0.4), 0, 0.02, 0.05); add(h, new T.SphereGeometry(0.105, 22, 12, 0, 6.2832, 0, 1.15), m, 0, 0.035, -0.02); },
  g => { const f = new T.Group(); f.position.set(0.5, 0.95, -0.25); f.rotation.y = -0.35; g.add(f); cyl(g, 0.012, 0.012, 0.95, std('#6b4a2a', 0.8), 0.5, 0.47, -0.28, 8); box(g, 0.24, 0.02, 0.2, std('#6b4a2a', 0.8), 0.5, 0.01, -0.28); box(f, 0.4, 0.5, 0.02, std('#c79a3a', 0.4, { metalness: 0.4 }), 0, 0, 0); add(f, new T.PlaneGeometry(0.34, 0.44), std('#ffffff', 0.8, { map: C.picture(340, 440, (k, w, h) => { const q = k.createRadialGradient(170, 190, 30, 170, 200, 260); q.addColorStop(0, '#7a6a4a'); q.addColorStop(1, '#2a2014'); k.fillStyle = q; k.fillRect(0, 0, w, h); k.strokeStyle = '#9ba5aa'; k.lineWidth = 11; k.beginPath(); k.moveTo(110, 360); k.lineTo(220, 235); k.moveTo(230, 360); k.lineTo(120, 130); k.moveTo(230, 130); k.lineTo(120, 360); k.stroke(); k.fillStyle = '#2c6c9e'; k.fillRect(105, 225, 130, 24); k.fillRect(108, 115, 124, 66); k.fillStyle = '#c79a3a'; k.fillRect(80, 384, 180, 38); k.fillStyle = '#1c1408'; k.textAlign = 'center'; k.font = '700 28px "Barlow Condensed",sans-serif'; k.fillText('D. DALE, VP', 170, 413); }) }), 0, 0, 0.012, false); },
  g => { ['#e0463a', '#ffd21f', '#2ec4d6', '#e8648f', '#35b487'].forEach((c, i) => { const x = -0.3 + i * 0.15, y = 1.42 + (i * 7 % 3) * 0.07, b = add(g, new T.SphereGeometry(0.085, 20, 16), std(c, 0.2), x, y, -0.32); b.scale.y = 1.2; const s = cyl(g, 0.0015, 0.0015, y - 0.75, std('#fff'), x * 0.6, (y + 0.65) / 2, -0.26, 4); s.rotation.z = -x * 0.35; s.castShadow = false; }); add(g, new T.PlaneGeometry(1.05, 0.2), sign(1050, 200, [['GOODBYE DALE', 96, 100], ['(who?)', 164, 58]], '#fff6d8', '#c4312a'), 0, 1.24, -0.27, false); },
];

C.PACK = PACK; C.DALE = DALE; // the store artwork uses these

C.Props = class Props {
  constructor(scene, paint, sim, room, fx) {
    Object.assign(this, { scene, paint, sim, room, fx, t: 0, strays: [], spots: new Map(), v: new T.Vector3(), daleHas: 0 });
    this.dale = new T.Group(); this.dale.position.set(1.72, 0, 3.35); this.dale.rotation.y = -2.2; scene.add(this.dale); this.home = this.dale.position.clone(); this.block = { x: 1.72, z: 3.35, w: 0, d: 0 }; room.blocks.push(this.block);
    // woodpecker, which does not care that this is not wood
    const b = this.bird = new T.Group(), red = std('#d8322a', 0.8), black = std('#1d1a1c', 0.8), white = std('#f6f3ea', 0.8); b.visible = false; scene.add(b); const n = this.neck = new T.Group(); b.add(n); add(b, new T.SphereGeometry(0.045, 18, 14), black, 0, -0.03, 0.06).scale.set(0.85, 1.45, 0.85); add(b, new T.SphereGeometry(0.034, 16, 12), white, 0, -0.03, 0.036).scale.set(0.7, 1.3, 0.8); box(b, 0.03, 0.09, 0.008, black, 0, -0.12, 0.05).rotation.x = -0.45; n.position.set(0, 0.03, 0.065);
    add(n, new T.SphereGeometry(0.033, 18, 14), red, 0, 0.022, -0.004); add(n, new T.ConeGeometry(0.018, 0.05, 10), red, 0, 0.055, 0.022).rotation.x = 0.9; add(n, new T.ConeGeometry(0.008, 0.05, 10), std('#3a3a3a', 0.4), 0, 0.02, -0.053).rotation.x = -Math.PI / 2; for (const k of [-1, 1]) { add(n, new T.SphereGeometry(0.0125, 12, 10), std('#fff', 0.2), k * 0.026, 0.032, -0.014); add(n, new T.SphereGeometry(0.0055, 8, 8), black, k * 0.036, 0.034 + k * 0.004, -0.018); } C.weld(b, [n]); this.peck = 9;
    // termites
    this.bugs = Array.from({ length: 112 }, () => ({ x: Math.random() * W, y: Math.random() * H, a: rand(0, 6), s: rand(14, 34) })); const e = new T.SphereGeometry(0.0062, 7, 5); e.scale(0.62, 1.7, 0.6); this.bugMesh = new T.InstancedMesh(e, std('#f0d9a8', 0.5), 112); this.bugMesh.count = 0; this.bugMesh.frustumCulled = false; scene.add(this.bugMesh); this.o = new T.Object3D();
  }
  clear() { for (const s of this.strays.splice(0)) this.scene.remove(s.dog.g); if (this.goat) { this.scene.remove(this.goat.dog.g); this.goat = null; } this.dale.clear(); this.dale.fan = null; this.daleHas = 0; this.block.w = this.block.d = 0; this.dale.position.copy(this.home); for (const m of this.spots.values()) this.scene.remove(m); this.spots.clear(); }
  stray(look, x, z) { const dog = new C.Dog({ pad: false, fly: false, ...look }); dog.fixed = look.size ?? 0.8; dog.g.position.set(x, 0, z); dog.g.traverse(o => { o.castShadow = false; }); const shade = add(dog.g, new T.CircleGeometry(0.2, 26), new T.MeshBasicMaterial({ color: '#0c0603', transparent: true, opacity: 0.35, depthWrite: false }), 0, 0.006, 0.02, false); shade.rotation.x = -Math.PI / 2; this.scene.add(dog.g); return { dog, tx: x, tz: z, wait: rand(0, 2), t: rand(0, 9) }; }

  // Turn and shuffle toward a place. True once there.
  go(s, dt, speed) { const g = s.dog.g, dx = s.tx - g.position.x, dz = s.tz - g.position.z, d = Math.hypot(dx, dz); if (d < 0.06) return true; let r = Math.atan2(dx, dz) - g.rotation.y; r = Math.atan2(Math.sin(r), Math.cos(r)); g.rotation.y += r * Math.min(1, dt * 7); const k = Math.min(1, speed * dt / d); g.position.x += dx * k; g.position.z += dz * k; return false; }

  // The loose spot under a wall hit, if any.
  spotAt(hit) { return hit && this.sim.spots.find(s => { if (s.kind !== 'corner') return Math.hypot(s.x - hit.cx, s.y - hit.cy) < 30; const a = (hit.cx - s.x0) * s.ux + (hit.cy - s.y0) * s.uy, o = (hit.cy - s.y0) * s.ux - (hit.cx - s.x0) * s.uy; return a > -20 && a < s.at + 14 && Math.abs(o) < C.stripWide(s, a) + 12; }); }
  makeSpot(s) {
    const g = new T.Group(), c = this.paint.colourAt(this.sim.depthAt(s.x, s.y), s.x, s.y).map(v => v / 255), col = new T.Color().setRGB(...c, T.SRGBColorSpace);
    const b = g.bub = add(g, new T.SphereGeometry(0.15, 36, 20, 0, 6.2832, 0, Math.PI / 2), std(col.clone().lerp(new T.Color('#ffffff'), 0.12), 0.12), 0, 0, -0.004); b.rotation.x = Math.PI / 2;
    g.near = 0; this.scene.add(g); return g;
  }

  react(e) {
    if (e.type === 'peck') this.peck = 0;
    if (e.type === 'charge' && this.goat) { const g = this.goat, p = this.paint.world(e.x, H - 110, this.v); g.state = 'run'; g.k = 0; g.from = g.dog.g.position.clone(); g.hit = p.clone(); g.hit.z += 0.2; }
    if (e.type === 'bonk' && this.goat) { this.goat.state = 'dazed'; this.goat.k = 0; this.goat.dog.dizzy = 2.6; this.goat.dog.hop = 1; }
  }

  update(dt, cam, seen, hoverSpot) {
    const { sim, paint, room } = this, t = (this.t += dt), clear = room.clear ?? 0, L = sim.levels, inTunnel = clear > 3, z0 = -clear + 0.6, z1 = inTunnel ? -clear + 3.8 : 2.4, eye = cam.position;
    // the pack: scoots about, eats off the floor
    while (this.strays.length < L.dogs) this.strays.push(this.stray(PACK[this.strays.length], rand(-0.2, 1), z1 + 0.4));
    for (const s of this.strays) { const p = s.dog.g.position, far = p.z > z1 + 1.5; if (!s.dog.act || far) { if (s.wait > 0) s.wait -= dt; else { const pulse = far ? 5.5 : 0.62 * Math.max(0, Math.sin((s.t += dt) * 6.5)); if (this.go(s, dt, pulse)) { s.wait = rand(0.6, 3); s.tx = rand(-0.7, 1.3); s.tz = rand(z0, z1); if (Math.random() < 0.6) s.dog.eat(null, false); } s.dog.g.rotation.x = -0.2 * Math.max(0, Math.sin(s.t * 6.5)); } }
      if (far) { s.tz = rand(z0, z1); s.wait = 0; } const dx = p.x - eye.x, dz = p.z - eye.z, d = Math.hypot(dx, dz); if (d < 0.6) { p.x = clamp(p.x + dx / (d || 1) * dt * 2.4, -1.2, 1.5); p.z += dz / (d || 1) * dt * 2.4; } s.dog.update(dt, IDLE, eye, false); }
    // the goat
    if (L.goat && !this.goat) { this.goat = Object.assign(this.stray({ horns: true, tag: 'GOAT', collar: '#c4312a', legs: 4, size: 1.05 }, 1.2, z1 - 0.3), { state: 'home', k: 0 }); }
    if (this.goat) { const g = this.goat, d = g.dog, p = d.g.position, far = Math.abs(p.z - (z1 - 0.3)) > 5; g.k += dt; if (g.state === 'run') { const k = Math.min(1, g.k / 1.3), e = k < 0.3 ? -0.12 * Math.sin(k / 0.3 * Math.PI) : ((k - 0.3) / 0.7) ** 1.7; p.lerpVectors(g.from, g.hit, e); p.y = 0; d.g.rotation.y = Math.PI; d.act = null; d.wait = 3; d.g.rotation.x = 0.35 * k; d.g.position.y = Math.abs(Math.sin(g.k * 22)) * 0.05; }
      else if (g.state === 'dazed') { p.y = 0; d.g.rotation.x *= 1 - Math.min(1, dt * 6); if (g.k < 0.4) p.z += dt * 0.9; if (g.k > 2.6) g.state = 'home'; } else { d.g.rotation.x = 0; g.tx = 1.25; g.tz = z1 - 0.3; if (!d.act || far) this.go(g, dt, far ? 7 : 0.9); if (this.go(g, 0, 0)) d.g.rotation.y += (Math.PI + 0.5 - d.g.rotation.y) * Math.min(1, dt * 3); } d.update(dt, IDLE, eye, false); }
    // the woodpecker
    this.bird.visible = L.pecker > 0 && sim.phase === 'scrape'; if (this.bird.visible) { this.peck += dt; paint.world(sim.pecker.x, sim.pecker.y, this.v); this.v.z += 0.02; if (this.bird.position.distanceTo(this.v) > 4) this.bird.position.copy(this.v); this.bird.position.lerp(this.v, 1 - Math.exp(-dt * 7)); this.neck.rotation.x = this.peck < 0.4 ? -Math.abs(Math.sin(this.peck * 48)) * 0.75 : Math.sin(t * 1.4) * 0.15 + 0.2; this.neck.rotation.y = this.peck < 0.4 ? 0 : Math.sin(t * 2.3) * 0.5; }
    // termites
    const n = this.bugMesh.count = sim.phase === 'scrape' ? L.termites * 14 : 0; for (let i = 0; i < n; i++) { const b = this.bugs[i]; b.a += rand(-3, 3) * dt; b.x += Math.sin(b.a) * b.s * dt; b.y -= Math.cos(b.a) * b.s * dt; if (b.x < 4 || b.y < 4 || b.x > W - 4 || b.y > H - 4) { b.x = clamp(b.x, 5, W - 5); b.y = clamp(b.y, 5, H - 5); b.a += 2.2; } paint.world(b.x, b.y, this.o.position); this.o.position.z += 0.004 + paint.lift(b.x, b.y); this.o.rotation.z = -b.a; this.o.updateMatrix(); this.bugMesh.setMatrixAt(i, this.o.matrix); } if (n) this.bugMesh.instanceMatrix.needsUpdate = true;
    // Dale's corner. It only ever moves while you are looking somewhere else.
    while (this.daleHas < L.dale) { const g = new T.Group(); DALE[this.daleHas++](g); C.weld(g, [g.fan, g.blades]); this.dale.add(g); if (g.fan) this.dale.blades = g.blades; this.block.w = this.block.d = 0.3; } if (this.dale.blades) this.dale.blades.rotation.z += dt * 21;
    if (L.dale) { const p = this.dale.position, tx = inTunnel ? 1.3 : this.home.x, tz = inTunnel ? -clear + 4.6 : this.home.z; if (Math.hypot(p.x - tx, p.z - tz) > 1.6 && !seen(p) && !seen(this.v.set(tx, 0.8, tz)) && Math.hypot(eye.x - tx, eye.z - tz) > 0.8) p.set(tx, 0, tz); this.block.x = p.x; this.block.z = p.z; }
    // bubbles. The corners are in strips.js
    for (const s of sim.spots) { if (s.kind === 'corner') continue; let g = this.spots.get(s); if (!g) this.spots.set(s, g = this.makeSpot(s)); let top = Infinity; for (const [a, b] of [[0, 0], [-14, 0], [14, 0], [0, -26], [0, 10]]) top = Math.min(top, sim.depthAt(s.x + a, s.y + b)); paint.world(s.x, s.y, g.position); g.position.z = -C.deep(top) + 0.003; g.near += ((hoverSpot === s ? 1 : 0) - g.near) * Math.min(1, dt * 12); const born = Math.min(1, s.age * 2);
      const w = Math.sin(t * 4 + s.x) * 0.05 + g.near * 0.12; g.bub.scale.set((1.15 - w) * born, (0.42 + w * 1.6) * born, (1 - w * 0.5) * born); }
    for (const [s, g] of this.spots) if (!sim.spots.includes(s)) { this.scene.remove(g); this.spots.delete(s); }
  }
};
}
