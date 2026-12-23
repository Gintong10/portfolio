// Loose things: flakes, thrown cans, bubbles.
{
const C = globalThis.Coats, T = THREE, { W, H, WIDE, TALL, CELL, ROOM } = C, MAX = 1500, FLOOD = 1600, rand = (a, b) => a + Math.random() * (b - a);
C.Fx = class Fx {
  constructor(scene, paint, sim) {
    Object.assign(this, { scene, paint, sim, cans: [], money: [], next: 0, live: new Set() });
    const s = new T.Shape(); for (let i = 0; i < 6; i++) { const a = i * 1.047, r = [1, 0.7, 0.95, 0.6, 0.9, 0.75][i]; s[i ? 'lineTo' : 'moveTo'](Math.cos(a) * r, Math.sin(a) * r); }
    this.mesh = new T.InstancedMesh(new T.ShapeGeometry(s), C.std('#ffffff', 0.7, { side: T.DoubleSide }), MAX); this.mesh.frustumCulled = false; this.mesh.receiveShadow = true; const zero = new T.Matrix4().makeScale(0, 0, 0), white = new T.Color('#fff'); for (let i = 0; i < MAX; i++) { this.mesh.setMatrixAt(i, zero); this.mesh.setColorAt(i, white); } scene.add(this.mesh);
    this.bits = Array.from({ length: MAX }, () => ({ p: new T.Vector3(), v: new T.Vector3(), r: new T.Euler(), w: new T.Vector3(), s: 0 })); this.o = new T.Object3D();
    this.flood = new T.InstancedMesh(this.mesh.geometry, this.mesh.material, FLOOD); this.flood.frustumCulled = false; this.flood.receiveShadow = true; this.flood.visible = false; for (let i = 0; i < FLOOD; i++) { this.flood.setMatrixAt(i, zero); this.flood.setColorAt(i, white); } scene.add(this.flood); this.nextDrop = 0; this.drops = Array.from({ length: FLOOD }, () => ({ on: false, t: 0, a: new T.Vector3(), off: new T.Vector3(), w: new T.Vector3(), r: new T.Euler() }));
    this.pops = Array.from({ length: 26 }, () => { const m = new T.Mesh(new T.SphereGeometry(1, 12, 8), new T.MeshStandardMaterial({ color: '#ffb3cf', roughness: 0.15, transparent: true, opacity: 0.75 })); m.visible = false; scene.add(m); return { m, t: 0, l: 1, r: 0.02 }; });
  }
  clear() { const z = new T.Matrix4().makeScale(0, 0, 0); for (let i = 0; i < MAX; i++) this.mesh.setMatrixAt(i, z); this.mesh.instanceMatrix.needsUpdate = true; this.live.clear(); for (const s of this.money) this.scene.remove(s.m); this.money = []; for (const d of this.drops) d.on = false; this.flood.visible = false; }

  // n flakes from a wall position in cells. keep: the share of them that ends up in what you are carrying
  landed = 0;
  many = 1; // how much of it there is, from the settings
  flakes(cx, cy, n, spread, colour, size = 1, push = 1, keep = 0) { n = Math.min(500, n * this.many); n = Math.floor(n) + (Math.random() < n % 1 ? 1 : 0);
    n = Math.floor(n + Math.random()); const c = new T.Color();
    for (let i = 0; i < n; i++) { const k = this.next++ % MAX, b = this.bits[k], a = Math.random() * 6.283; const r = Math.sqrt(Math.random()) * spread, x = cx + Math.cos(a) * r, y = cy + Math.sin(a) * r;
      this.paint.world(Math.max(1, Math.min(W - 1, x)), Math.max(1, Math.min(H - 1, y)), b.p); b.p.z += 0.02; b.v.set(rand(-0.7, 0.7) * push, rand(-0.2, 1.3) * push, rand(0.3, 1.7) * push); b.r.set(rand(0, 6), rand(0, 6), rand(0, 6)); b.w.set(rand(-9, 9), rand(-9, 9), rand(-9, 9)); b.s = rand(0.006, 0.017) * size; b.t = 0; b.home = Math.random() < keep ? rand(0.18, 0.6) : 0;
      const q = rand(0.8, 1.15); this.mesh.setColorAt(k, c.setRGB(Math.min(1, colour[0] / 255 * q), Math.min(1, colour[1] / 255 * q), Math.min(1, colour[2] / 255 * q), T.SRGBColorSpace)); this.live.add(k); }
    if (n) this.mesh.instanceColor.needsUpdate = true;
  }

  puff(p, n, colour) { const c = new T.Color(); n = Math.ceil(n * this.many); for (let i = 0; i < n; i++) { const k = this.next++ % MAX, b = this.bits[k], q = rand(0.8, 1.15); b.p.set(p.x + rand(-0.12, 0.12), p.y + rand(0.01, 0.06), p.z + rand(-0.12, 0.12)); b.v.set(rand(-0.5, 0.5), rand(0.3, 1.3), rand(-0.5, 0.5)); b.r.set(rand(0, 6), rand(0, 6), rand(0, 6)); b.w.set(rand(-9, 9), rand(-9, 9), rand(-9, 9)); b.s = rand(0.008, 0.022); b.home = 0; this.mesh.setColorAt(k, c.setRGB(Math.min(1, colour[0] / 255 * q), Math.min(1, colour[1] / 255 * q), Math.min(1, colour[2] / 255 * q), T.SRGBColorSpace)); this.live.add(k); } this.mesh.instanceColor.needsUpdate = true; } // flakes from anywhere, not just the wall

  // Everything in the container goes into the dog, in a stream as long and as thick as there is paint. hooks.cup and hooks.mouth say where from and where to, all the way through.
  feed(n, secs, heft, colours) { const c = new T.Color(); n = Math.min(FLOOD, Math.max(1, Math.round(n * this.many)));
    for (let i = 0; i < n; i++) { const k = this.nextDrop++ % FLOOD, d = this.drops[k], q = colours[Math.random() * colours.length | 0] ?? [220, 210, 190], a = rand(0, 6.283), r = Math.sqrt(Math.random()) * (0.025 + 0.06 * heft), l = rand(0.8, 1.15); Object.assign(d, { on: true, out: false, t: -0.1 - i / n * secs, up: rand(0.08, 0.2 + heft * 0.12), full: rand(0.006, 0.013) * (1 + heft * 0.7), miss: heft > 0.1 && Math.random() < 0.07, rgb: q }); d.off.set(Math.cos(a) * r, rand(-0.02, 0.03), Math.sin(a) * r); d.w.set(rand(-9, 9), rand(-9, 9), rand(-9, 9)); this.flood.setColorAt(k, c.setRGB(Math.min(1, q[0] / 255 * l), Math.min(1, q[1] / 255 * l), Math.min(1, q[2] / 255 * l), T.SRGBColorSpace)); }
    this.flood.instanceColor.needsUpdate = true; this.flood.visible = true; }
  stream(dt, { cup, mouth }) { if (!this.flood.visible) return; const { o } = this; let any = false;
    this.drops.forEach((d, k) => { if (!d.on) return; any = true; d.t += dt; const u = d.t / 0.36; let s = 0;
      if (u >= 1) { d.on = false; if (d.miss) this.puff(mouth, 1, d.rgb); } else if (u > 0) { if (!d.out) { d.out = true; d.a.copy(cup); } s = d.full; o.position.lerpVectors(d.a, mouth, u).addScaledVector(d.off, 1 - u * 0.75); o.position.y += Math.sin(u * Math.PI) * d.up; d.r.x += d.w.x * dt; d.r.z += d.w.z * dt; o.rotation.copy(d.r); }
      o.scale.setScalar(s); o.updateMatrix(); this.flood.setMatrixAt(k, o.matrix); });
    this.flood.instanceMatrix.needsUpdate = true; this.flood.visible = any; }

  // Coins and bills that fly from the dog to the player.
  cash(from, amount, dir, big, more = 0) {
    const v = C.billFor(amount); this.bills ??= {}; const bill = this.bills[v] ??= { g: this.billShape ??= new T.PlaneGeometry(0.12, 0.051), m: C.std('#ffffff', 0.8, { side: T.DoubleSide, map: C.billArt(v) }) }; this.coin ??= { g: new T.CylinderGeometry(0.017, 0.017, 0.004, 20), m: C.std('#f0c445', 0.3, { metalness: 0.4 }) };
    const coins = amount < 20 ? Math.max(1, Math.min(9, Math.round(amount))) : 4, bills = (amount < 20 ? 0 : Math.min(16, Math.round(1 + Math.log10(amount) * 2.2))) + (big ? 12 : 0) + (amount < 20 ? 0 : more); for (let i = 0; i < coins + bills; i++) { const q = i < coins ? this.coin : bill, m = new T.Mesh(q.g, q.m); m.position.copy(from); this.scene.add(m); this.money.push({ m, t: -i * 0.018, v: dir.clone().multiplyScalar(rand(0.9, 1.9)).add(new T.Vector3(rand(-0.55, 0.55), rand(0.9, 1.9), rand(-0.55, 0.55)).multiplyScalar(big ? 1.7 : 1)), w: new T.Vector3(rand(-9, 9), rand(-9, 9), rand(-9, 9)) }); } return coins + bills;
  }

  can(from, dir) { const m = C.makeCan(); m.position.copy(from).addScaledVector(dir, 0.35); m.position.y -= 0.12; this.scene.add(m); this.cans.push({ m, v: dir.clone().multiplyScalar(8.5).add(new T.Vector3(0, 1.3, 0)), t: 0 }); }

  update(dt, hooks) {
    this.stream(dt, hooks); const { o } = this; let moved = false;
    for (const k of this.live) { const b = this.bits[k]; moved = true;
      if (b.home && (b.t += dt) > b.home) { const late = b.t - b.home; b.p.lerp(hooks.cup, 1 - Math.exp(-dt * (2 + late * 42))); if (late > 0.8 || b.p.distanceTo(hooks.cup) < 0.07) { b.s = 0; this.live.delete(k); this.landed++; } o.position.copy(b.p); o.rotation.copy(b.r); o.scale.setScalar(b.s); o.updateMatrix(); this.mesh.setMatrixAt(k, o.matrix); continue; }
      if (this.pull) { const d = o.position.subVectors(this.pull, b.p), l = d.length(); if (l < 0.14) { b.s = 0; b.p.y = 0; } else b.v.addScaledVector(d, dt * 40 / (l * l + 0.15)); } b.v.y -= 7.5 * dt; b.v.multiplyScalar(1 - 1.5 * dt); b.p.addScaledVector(b.v, dt); b.r.x += b.w.x * dt; b.r.y += b.w.y * dt; b.r.z += b.w.z * dt;
      if (b.p.z < 0) { if (Math.abs(b.p.x) > WIDE / 2 - 0.02) { b.p.x = Math.sign(b.p.x) * (WIDE / 2 - 0.02); b.v.x *= -0.3; } if (this.paint.solid(b.p.x, Math.max(0.02, b.p.y), b.p.z - 0.01)) { b.p.z += 0.03; b.v.z = Math.abs(b.v.z) * 0.4 + 0.2; } }
      if (b.p.y < 0.016) { b.p.y = rand(0.006, 0.03); b.r.set(-Math.PI / 2 + rand(-0.3, 0.3), rand(-0.3, 0.3), b.r.z); this.live.delete(k); }
      o.position.copy(b.p); o.rotation.copy(b.r); o.scale.setScalar(b.s); o.updateMatrix(); this.mesh.setMatrixAt(k, o.matrix); }
    if (moved) this.mesh.instanceMatrix.needsUpdate = true;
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
