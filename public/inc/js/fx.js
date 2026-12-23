// Loose things: flakes, sheets of paint, thrown cans, bubbles.
{
const C = globalThis.Coats, T = THREE, { W, H, WIDE, TALL, CELL, ROOM } = C, MAX = 1500, rand = (a, b) => a + Math.random() * (b - a);
C.Fx = class Fx {
  constructor(scene, paint, sim) {
    Object.assign(this, { scene, paint, sim, sheets: [], cans: [], money: [], next: 0, live: new Set() });
    const s = new T.Shape(); for (let i = 0; i < 6; i++) { const a = i * 1.047, r = [1, 0.7, 0.95, 0.6, 0.9, 0.75][i]; s[i ? 'lineTo' : 'moveTo'](Math.cos(a) * r, Math.sin(a) * r); }
    this.mesh = new T.InstancedMesh(new T.ShapeGeometry(s), C.std('#ffffff', 0.7, { side: T.DoubleSide }), MAX); this.mesh.frustumCulled = false; this.mesh.receiveShadow = true; const zero = new T.Matrix4().makeScale(0, 0, 0), white = new T.Color('#fff'); for (let i = 0; i < MAX; i++) { this.mesh.setMatrixAt(i, zero); this.mesh.setColorAt(i, white); } scene.add(this.mesh);
    this.bits = Array.from({ length: MAX }, () => ({ p: new T.Vector3(), v: new T.Vector3(), r: new T.Euler(), w: new T.Vector3(), s: 0 })); this.o = new T.Object3D();
    this.pops = Array.from({ length: 26 }, () => { const m = new T.Mesh(new T.SphereGeometry(1, 12, 8), new T.MeshStandardMaterial({ color: '#ffb3cf', roughness: 0.15, transparent: true, opacity: 0.75 })); m.visible = false; scene.add(m); return { m, t: 0, l: 1, r: 0.02 }; });
  }
  clear() { const z = new T.Matrix4().makeScale(0, 0, 0); for (let i = 0; i < MAX; i++) this.mesh.setMatrixAt(i, z); this.mesh.instanceMatrix.needsUpdate = true; this.live.clear(); for (const s of [...this.sheets, ...this.money]) this.scene.remove(s.m); this.sheets = []; this.money = []; for (const b of this.bits) b.path = null; }

  // n flakes from a wall position in cells
  many = 1; // how much of it there is, from the settings
  flakes(cx, cy, n, spread, colour, size = 1, push = 1) { n = Math.min(500, n * this.many); n = Math.floor(n) + (Math.random() < n % 1 ? 1 : 0);
    n = Math.floor(n + Math.random()); const c = new T.Color();
    for (let i = 0; i < n; i++) { const k = this.next++ % MAX, b = this.bits[k], a = Math.random() * 6.283; b.path = null; const r = Math.sqrt(Math.random()) * spread, x = cx + Math.cos(a) * r, y = cy + Math.sin(a) * r;
      this.paint.world(Math.max(1, Math.min(W - 1, x)), Math.max(1, Math.min(H - 1, y)), b.p); b.p.z += 0.02; b.v.set(rand(-0.7, 0.7) * push, rand(-0.2, 1.3) * push, rand(0.3, 1.7) * push); b.r.set(rand(0, 6), rand(0, 6), rand(0, 6)); b.w.set(rand(-9, 9), rand(-9, 9), rand(-9, 9)); b.s = rand(0.006, 0.017) * size;
      const q = rand(0.8, 1.15); this.mesh.setColorAt(k, c.setRGB(Math.min(1, colour[0] / 255 * q), Math.min(1, colour[1] / 255 * q), Math.min(1, colour[2] / 255 * q), T.SRGBColorSpace)); this.live.add(k); }
    if (n) this.mesh.instanceColor.needsUpdate = true;
  }

  puff(p, n, colour) { const c = new T.Color(); n = Math.ceil(n * this.many); for (let i = 0; i < n; i++) { const k = this.next++ % MAX, b = this.bits[k], q = rand(0.8, 1.15); b.path = null; b.p.set(p.x + rand(-0.12, 0.12), p.y + rand(0.01, 0.06), p.z + rand(-0.12, 0.12)); b.v.set(rand(-0.5, 0.5), rand(0.3, 1.3), rand(-0.5, 0.5)); b.r.set(rand(0, 6), rand(0, 6), rand(0, 6)); b.w.set(rand(-9, 9), rand(-9, 9), rand(-9, 9)); b.s = rand(0.008, 0.022); this.mesh.setColorAt(k, c.setRGB(Math.min(1, colour[0] / 255 * q), Math.min(1, colour[1] / 255 * q), Math.min(1, colour[2] / 255 * q), T.SRGBColorSpace)); this.live.add(k); } this.mesh.instanceColor.needsUpdate = true; } // flakes from anywhere, not just the wall

  // Flakes that fly along an arc from the container into the dog.
  feed(from, to, n, colours) { const c = new T.Color(); for (let i = 0; i < n; i++) { const k = this.next++ % MAX, b = this.bits[k], q = colours[i % colours.length] ?? [220, 210, 190]; b.path = { a: from.clone().add(new T.Vector3(rand(-0.03, 0.03), rand(-0.02, 0.03), rand(-0.03, 0.03))), b: to, t: -i / n * 0.45, up: rand(0.08, 0.22) }; b.p.copy(b.path.a); b.w.set(rand(-9, 9), rand(-9, 9), rand(-9, 9)); b.s = 0; b.full = rand(0.006, 0.013); this.mesh.setColorAt(k, c.setRGB(q[0] / 255, q[1] / 255, q[2] / 255, T.SRGBColorSpace)); this.live.add(k); } this.mesh.instanceColor.needsUpdate = true; }
  // Coins and bills that fly from the dog to the player.
  cash(from, amount, dir, big) {
    const v = C.billFor(amount); this.bills ??= {}; const bill = this.bills[v] ??= { g: this.billShape ??= new T.PlaneGeometry(0.12, 0.051), m: C.std('#ffffff', 0.8, { side: T.DoubleSide, map: C.billArt(v) }) }; this.coin ??= { g: new T.CylinderGeometry(0.017, 0.017, 0.004, 20), m: C.std('#f0c445', 0.3, { metalness: 0.4 }) };
    const coins = amount < 20 ? Math.max(1, Math.min(9, Math.round(amount))) : 4, bills = (amount < 20 ? 0 : Math.min(16, Math.round(1 + Math.log10(amount) * 2.2))) + (big ? 12 : 0); for (let i = 0; i < coins + bills; i++) { const q = i < coins ? this.coin : bill, m = new T.Mesh(q.g, q.m); m.position.copy(from); this.scene.add(m); this.money.push({ m, t: -i * 0.018, v: dir.clone().multiplyScalar(rand(0.9, 1.9)).add(new T.Vector3(rand(-0.55, 0.55), rand(0.9, 1.9), rand(-0.55, 0.55)).multiplyScalar(big ? 1.7 : 1)), w: new T.Vector3(rand(-9, 9), rand(-9, 9), rand(-9, 9)) }); } return coins + bills;
  }

  wear(e, w, h) { // tears come away along the layers, so blend the sampled depths, then colour them
    const W2 = 72, H2 = 108, s = this.sim, era = C.ERAS[s.era], band = (era.end - s.start) / era.bands, plain = e.look.filter(d => d - s.start < band).length > e.look.length * 0.55;
    if (plain) { const c = this.paint.cover(s.era).t.image, k = c.width / W; return C.picture(256, Math.round(256 * h / w), (g, a, b) => g.drawImage(c, (e.x - e.w) * k, (e.y - e.h) * k, e.w * 2 * k, e.h * 2 * k, 0, 0, a, b)); }
    return C.picture(W2, H2, g => { const px = g.createImageData(W2, H2); for (let j = 0; j < H2; j++) for (let i = 0; i < W2; i++) { const u = i / (W2 - 1) * 10.99, v = j / (H2 - 1) * 22.99, a = u | 0, b = v | 0, p = u - a, q = v - b, L = e.look, d = (L[b * 12 + a] * (1 - p) + L[b * 12 + a + 1] * p) * (1 - q) + (L[b * 12 + 12 + a] * (1 - p) + L[b * 12 + 13 + a] * p) * q, c = this.paint.colourAt(d, e.x - e.w + 2 * e.w * i / W2, e.y - e.h + 2 * e.h * j / H2), n = (j * W2 + i) * 4; px.data[n] = c[0]; px.data[n + 1] = c[1]; px.data[n + 2] = c[2]; px.data[n + 3] = 255; } g.putImageData(px, 0, 0); });
  }
  sheet(e) { // a strip pulled off the wall, wearing the paint that was on it
    const w = e.w * 2 * CELL, h = e.h * 2 * CELL, tex = this.wear(e, w, h);
    const geo = new T.PlaneGeometry(w, h, 10, 16), p = geo.attributes.position; for (let i = 0; i < p.count; i++) { const u = p.getX(i) / w * 2, v = p.getY(i) / h * 2; if (Math.abs(u) > 0.9) p.setX(i, p.getX(i) * rand(0.86, 1.03)); if (Math.abs(v) > 0.95) p.setY(i, p.getY(i) * rand(0.9, 1.03)); }
    const m = new T.Mesh(geo, C.std('#ffffff', 0.6, { map: tex, side: T.DoubleSide })); m.castShadow = m.receiveShadow = true; this.paint.world(e.x, e.y, m.position); m.position.z = -C.deep(this.sim.depthAt(e.x, e.y)) + 0.05; this.scene.add(m);
    this.sheets.push({ m, base: Float32Array.from(p.array), h, t: 0, spin: rand(-0.8, 0.8), vy: 0, rgb: this.paint.colourAt(e.d, e.x, e.y), cx: e.x });
  }
  bend(s, k) { const p = s.m.geometry.attributes.position, R = Math.max(0.06, s.h * 0.55 / Math.max(0.01, k)); for (let i = 0; i < p.count; i++) { const y0 = s.base[i * 3 + 1], from = y0 + s.h / 2, over = Math.max(0, from - s.h * (1 - k * 0.8)), a = over / R; p.setY(i, y0 - over + Math.sin(a) * R); p.setZ(i, (1 - Math.cos(a)) * R); } p.needsUpdate = true; s.m.geometry.computeVertexNormals(); }

  can(from, dir) { const m = C.makeCan(); m.position.copy(from).addScaledVector(dir, 0.35); m.position.y -= 0.12; this.scene.add(m); this.cans.push({ m, v: dir.clone().multiplyScalar(8.5).add(new T.Vector3(0, 1.3, 0)), t: 0 }); }

  update(dt, hooks) {
    const { o } = this; let moved = false;
    for (const k of this.live) { const b = this.bits[k]; moved = true;
      if (b.path) { const q = b.path; q.t += dt / 0.34; if (q.t >= 1) { b.path = null; b.s = 0; b.p.y = 0; this.live.delete(k); } else if (q.t > 0) { b.s = b.full; b.p.lerpVectors(q.a, q.b, q.t); b.p.y += Math.sin(q.t * Math.PI) * q.up; b.r.x += b.w.x * dt; b.r.z += b.w.z * dt; } o.position.copy(b.p); o.rotation.copy(b.r); o.scale.setScalar(b.s); o.updateMatrix(); this.mesh.setMatrixAt(k, o.matrix); continue; }
      if (this.pull) { const d = o.position.subVectors(this.pull, b.p), l = d.length(); if (l < 0.14) { b.s = 0; b.p.y = 0; } else b.v.addScaledVector(d, dt * 40 / (l * l + 0.15)); } b.v.y -= 7.5 * dt; b.v.multiplyScalar(1 - 1.5 * dt); b.p.addScaledVector(b.v, dt); b.r.x += b.w.x * dt; b.r.y += b.w.y * dt; b.r.z += b.w.z * dt;
      if (b.p.z < 0) { if (Math.abs(b.p.x) > WIDE / 2 - 0.02) { b.p.x = Math.sign(b.p.x) * (WIDE / 2 - 0.02); b.v.x *= -0.3; } if (this.paint.solid(b.p.x, Math.max(0.02, b.p.y), b.p.z - 0.01)) { b.p.z += 0.03; b.v.z = Math.abs(b.v.z) * 0.4 + 0.2; } }
      if (b.p.y < 0.016) { b.p.y = rand(0.006, 0.03); b.r.set(-Math.PI / 2 + rand(-0.3, 0.3), rand(-0.3, 0.3), b.r.z); this.live.delete(k); }
      o.position.copy(b.p); o.rotation.copy(b.r); o.scale.setScalar(b.s); o.updateMatrix(); this.mesh.setMatrixAt(k, o.matrix); }
    if (moved) this.mesh.instanceMatrix.needsUpdate = true;
    for (const s of this.sheets) { s.t += dt; if (s.t < 0.45) this.bend(s, s.t / 0.45); else { s.vy += 7 * dt; s.m.position.y -= s.vy * dt; s.m.position.z += 0.5 * dt; s.m.rotation.x += 0.9 * dt; s.m.rotation.z += s.spin * dt; }
      if (s.m.position.y < s.h * 0.22 && s.t > 0.5) { s.dead = true; this.scene.remove(s.m); s.m.geometry.dispose(); s.m.material.map.dispose(); s.m.material.dispose(); this.flakes(s.cx, H - 26, 60, 50, s.rgb, 1.9, 0.7); hooks.thud(); } }
    this.sheets = this.sheets.filter(s => !s.dead);
    for (const c of this.money) { c.t += dt; if (c.t < 0) continue; const p = c.m.position; c.m.rotation.x += c.w.x * dt; c.m.rotation.y += c.w.y * dt; c.m.rotation.z += c.w.z * dt; if (c.t < 0.3) { c.v.y -= 5 * dt; p.addScaledVector(c.v, dt); } else { p.lerp(hooks.pocket, 1 - Math.exp(-dt * (4 + (c.t - 0.3) * 50))); if (c.t > 0.85 || p.distanceTo(hooks.pocket) < 0.12) { c.dead = true; this.scene.remove(c.m); } } }
    this.money = this.money.filter(c => !c.dead);
    for (const c of this.cans) { c.t += dt; c.v.y -= 9.8 * dt; const p = c.m.position; p.addScaledVector(c.v, dt); c.m.rotation.x += 9 * dt; c.m.rotation.z += 5 * dt;
      const wall = p.z < 0.05 && Math.abs(p.x) < WIDE / 2 && p.y < TALL && p.y > 0, out = p.y < 0.04 || p.x < -ROOM.x || p.x > ROOM.x || p.z > ROOM.z || p.y > ROOM.y || c.t > 4;
      if (wall && this.paint.solid(p.x, p.y, p.z - 0.05)) { c.dead = true; hooks.burst((p.x + WIDE / 2) / CELL, (TALL - p.y) / CELL); } else if (out || (p.z < 0.03 && !wall)) { c.dead = true; hooks.miss(p); } if (c.dead) this.scene.remove(c.m); }
    this.cans = this.cans.filter(c => !c.dead);
    for (const b of this.pops) { b.t += dt; const s = this.sim.splashes[Math.random() * this.sim.splashes.length | 0]; if (b.t > b.l) { b.m.visible = false; if (s) { const a = Math.random() * 6.28, r = Math.sqrt(Math.random()) * s.r * 0.9; this.paint.world(s.x + Math.cos(a) * r, s.y + Math.sin(a) * r, b.m.position); b.t = 0; b.l = rand(0.2, 0.6); b.r = rand(0.008, 0.028); b.m.visible = true; } } if (b.m.visible) b.m.scale.setScalar(b.r * Math.sin(Math.min(1, b.t / b.l) * 2.4)+1e-4); }
  }
};
}
