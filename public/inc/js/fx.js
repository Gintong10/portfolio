// Loose things: flakes, thrown cans, bubbles.
{
const C = globalThis.Coats, T = THREE, { W, H, WIDE, TALL, CELL, ROOM } = C, MAX = 4200, LUMPS = 64, SPARKS = 220, FLOOD = 1600, rand = (a, b) => a + Math.random() * (b - a);
C.Fx = class Fx {
  constructor(scene, paint, sim) {
    Object.assign(this, { scene, paint, sim, cans: [], money: [], jet: [], next: 0, live: new Set() });
    const s = new T.Shape(); for (let i = 0; i < 6; i++) { const a = i * 1.047, r = [1, 0.7, 0.95, 0.6, 0.9, 0.75][i]; s[i ? 'lineTo' : 'moveTo'](Math.cos(a) * r, Math.sin(a) * r); }
    this.mesh = new T.InstancedMesh(new T.ShapeGeometry(s), C.std('#ffffff', 0.7, { side: T.DoubleSide }), MAX); this.mesh.frustumCulled = false; this.mesh.receiveShadow = true; const zero = new T.Matrix4().makeScale(0, 0, 0), white = new T.Color('#fff'); for (let i = 0; i < MAX; i++) { this.mesh.setMatrixAt(i, zero); this.mesh.setColorAt(i, white); } scene.add(this.mesh);
    this.bits = Array.from({ length: MAX }, () => ({ p: new T.Vector3(), v: new T.Vector3(), r: new T.Euler(), w: new T.Vector3(), s: 0 })); this.o = new T.Object3D();
    this.flood = new T.InstancedMesh(this.mesh.geometry, this.mesh.material, FLOOD); this.flood.frustumCulled = false; this.flood.receiveShadow = true; this.flood.visible = false; for (let i = 0; i < FLOOD; i++) { this.flood.setMatrixAt(i, zero); this.flood.setColorAt(i, white); } scene.add(this.flood); this.nextDrop = 0; this.drops = Array.from({ length: FLOOD }, () => ({ on: false, t: 0, a: new T.Vector3(), off: new T.Vector3(), w: new T.Vector3(), r: new T.Euler() }));
    this.pops = Array.from({ length: 26 }, () => { const m = new T.Mesh(new T.SphereGeometry(1, 12, 8), new T.MeshStandardMaterial({ color: '#ffb3cf', roughness: 0.15, transparent: true, opacity: 0.75 })); m.visible = false; scene.add(m); return { m, t: 0, l: 1, r: 0.02 }; });
    // Lumps: bits of wall with every coat showing on the broken edge. Three shapes, each cut from a different part of the pile.
    this.coats = new T.DataTexture(new Uint8Array(11 * 4).fill(255), 1, 11); this.coats.colorSpace = T.SRGBColorSpace; this.coats.wrapT = T.RepeatWrapping; const wall = C.std('#ffffff', 0.75, { map: this.coats });
    this.lumps = [0, 1, 2].map(j => { const p = new T.Shape(), k = 5 + j; for (let i = 0; i < k; i++) { const a = i / k * 6.283 + rand(-0.3, 0.3), r = rand(0.62, 1.1); p[i ? 'lineTo' : 'moveTo'](Math.cos(a) * r, Math.sin(a) * r * 0.8); } const g = new T.ExtrudeGeometry(p, { depth: 1, bevelEnabled: false, steps: 1 }), at = g.attributes.position, uv = g.attributes.uv; g.translate(0, 0, -0.5); for (let i = 0; i < at.count; i++) uv.setXY(i, 0.5, (j * 3.6 + 0.04 + (at.getZ(i) + 0.5) * 4.92) / 11);
      const m = new T.InstancedMesh(g, wall, LUMPS); m.frustumCulled = false; m.castShadow = m.receiveShadow = true; for (let i = 0; i < LUMPS; i++) m.setMatrixAt(i, zero); m.visible = false; scene.add(m); return { m, next: 0, live: 0, all: Array.from({ length: LUMPS }, () => ({ on: false, p: new T.Vector3(), v: new T.Vector3(), r: new T.Euler(), w: new T.Vector3() })) }; });
    this.sparks = new T.InstancedMesh(new T.BoxGeometry(0.0045, 0.0045, 0.06), new T.MeshBasicMaterial({ toneMapped: false }), SPARKS); this.sparks.frustumCulled = false; for (let i = 0; i < SPARKS; i++) { this.sparks.setMatrixAt(i, zero); this.sparks.setColorAt(i, white); } this.sparks.visible = false; scene.add(this.sparks); this.lit = Array.from({ length: SPARKS }, () => ({ t: 1, l: 0, p: new T.Vector3(), v: new T.Vector3() })); this.nextSpark = 0;
    const soft = C.picture(64, 64, (g, w) => { const q = g.createRadialGradient(w / 2, w / 2, 0, w / 2, w / 2, w / 2); q.addColorStop(0, 'rgba(255,255,255,1)'); q.addColorStop(0.45, 'rgba(255,255,255,.55)'); q.addColorStop(1, 'rgba(255,255,255,0)'); g.fillStyle = q; g.fillRect(0, 0, w, w); });
    this.dust = Array.from({ length: 30 }, () => { const m = new T.Sprite(new T.SpriteMaterial({ map: soft, transparent: true, opacity: 0, depthWrite: false })); m.visible = false; scene.add(m); return { m, t: 1, l: 1, r: 0.1, v: new T.Vector3() }; }); this.nextDust = 0;
    this.glow = new T.Sprite(new T.SpriteMaterial({ map: soft, transparent: true, opacity: 0, depthWrite: false, blending: T.AdditiveBlending, toneMapped: false })); this.glow.visible = false; scene.add(this.glow); this.hot = 0;
  }
  // n lumps from around a place on the wall. size and thick in metres. push: how hard they are thrown.
  lump(cx, cy, n, spread, size, thick, push = 1) {
    if (this.era !== this.sim.era) { this.era = this.sim.era; C.ERAS[this.era].paints.forEach((p, i) => { for (let j = 0; j < 3; j++) this.coats.image.data[i * 4 + j] = parseInt(p[0].slice(1 + j * 2, 3 + j * 2), 16); }); this.coats.needsUpdate = true; }
    n = Math.round(n * Math.min(1.5, this.many)); for (let i = 0; i < n; i++) { const k = this.lumps[Math.random() * 3 | 0], b = k.all[k.next++ % LUMPS], a = rand(0, 6.283), r = Math.sqrt(Math.random()) * spread, q = rand(0.35, 1) ** 1.5; if (!b.on) k.live++; k.m.visible = true;
      this.paint.world(Math.max(4, Math.min(W - 4, cx + Math.cos(a) * r)), Math.max(4, Math.min(H - 4, cy + Math.sin(a) * r)), b.p); b.p.z += 0.03 + thick * 0.3; b.v.set((Math.cos(a) * r / spread * 1.5 + rand(-0.4, 0.4)) * push, (rand(-0.3, 1.5) - Math.sin(a) * r / spread * 0.9) * push, rand(0.8, 2.9) * push); b.r.set(rand(0, 6), rand(0, 6), rand(0, 6)); b.w.set(rand(-8, 8), rand(-8, 8), rand(-8, 8)); Object.assign(b, { on: true, t: 0, l: rand(1.6, 3.4), s: Math.max(0.012, size * (0.3 + q * 0.7)), d: Math.max(0.006, Math.min(thick, size * 0.9) * rand(0.6, 1)), rest: false }); }
  }
  puffs(cx, cy, n, spread, size, colour, push = 1, thick = 0.4) { for (let i = 0; i < n; i++) { const b = this.dust[this.nextDust++ % this.dust.length], a = rand(0, 6.283), r = Math.sqrt(Math.random()) * spread, l = 0.5 + rand(0, 0.12); this.paint.world(Math.max(1, Math.min(W - 1, cx + Math.cos(a) * r)), Math.max(1, Math.min(H - 1, cy + Math.sin(a) * r)), b.m.position); b.m.position.z += 0.05; b.v.set(Math.cos(a) * push * rand(0.3, 1), -Math.sin(a) * push * rand(0.2, 0.8) + 0.12, push * rand(0.4, 1.3)); Object.assign(b, { t: 0, l: rand(0.5, 1.2), r: size * rand(0.7, 1.2), o: thick }); b.m.material.color.setRGB(...colour.map(v => (v / 255 * 0.55 + 0.4) * l * 1.5 * (this.dim ?? 1)), T.SRGBColorSpace); b.m.material.rotation = a; b.m.visible = true; } }
  spray(cx, cy, n, spread, push = 1, cold = false) { const c = new T.Color(); n = Math.floor(n * Math.min(1.5, this.many) + Math.random()); if (!n) return; this.sparks.visible = true; for (let i = 0; i < n; i++) { const k = this.nextSpark++ % SPARKS, b = this.lit[k], a = rand(0, 6.283); this.paint.world(Math.max(1, Math.min(W - 1, cx + Math.cos(a) * spread * Math.random())), Math.max(1, Math.min(H - 1, cy + Math.sin(a) * spread * Math.random())), b.p); b.p.z += 0.02; b.v.set(Math.cos(a) * rand(0.6, 3) * push, Math.sin(a) * rand(0.6, 2.4) * push + 0.8, rand(0.8, 3.4) * push); b.t = 0; b.l = rand(0.16, 0.5); this.sparks.setColorAt(k, cold ? c.setHSL(rand(0.52, 0.62), 0.9, rand(0.7, 0.95)) : c.setHSL(rand(0.05, 0.14), 1, rand(0.5, 0.8))); } this.sparks.instanceColor.needsUpdate = true; }
  shine(p, size, colour, k) { this.glow.position.copy(p); this.glow.scale.setScalar(size); this.glow.material.color.set(colour); this.hot = Math.max(this.hot, k); }
  debris(dt, hooks) {
    const { o } = this, eye = hooks.eye; let loud = 0;
    for (const k of this.lumps) { if (!k.live) { k.m.visible = false; continue; }
      k.all.forEach((b, i) => { if (!b.on) return; b.t += dt; const left = b.l - b.t; if (left <= 0) { b.on = false; k.live--; o.scale.setScalar(0); o.updateMatrix(); k.m.setMatrixAt(i, o.matrix); return; }
        if (this.pull) { const d = o.position.subVectors(this.pull, b.p), l = d.length(); if (l < 0.2) b.t = b.l; else { b.rest = false; b.v.addScaledVector(d, dt * 60 / (l * l + 0.2)); } }
        if (!b.rest) { b.v.y -= 8.5 * dt; b.p.addScaledVector(b.v, dt); b.r.x += b.w.x * dt; b.r.y += b.w.y * dt; b.r.z += b.w.z * dt;
          if (b.p.z < 0) { if (Math.abs(b.p.x) > WIDE / 2 - 0.04) { b.p.x = Math.sign(b.p.x) * (WIDE / 2 - 0.04); b.v.x *= -0.35; } if (this.paint.solid(b.p.x, Math.max(0.02, b.p.y), b.p.z - 0.01)) { b.p.z += 0.05; b.v.z = Math.abs(b.v.z) * 0.4 + 0.3; } }
          if (b.p.y < b.d * 0.6 + 0.004) { b.p.y = b.d * 0.6 + 0.004; const hard = -b.v.y; loud = Math.max(loud, Math.min(1, hard / 5) * Math.min(1, b.s * 5)); if (hard > 1.1) { b.v.y = hard * 0.28; b.v.x *= 0.55; b.v.z *= 0.55; b.w.multiplyScalar(0.5); } else { b.rest = true; b.r.set(-Math.PI / 2 + rand(-0.12, 0.12), rand(-0.12, 0.12), b.r.z); } } }
        const near = eye ? Math.max(0, Math.min(1, (b.p.distanceTo(eye) - 0.3) / 0.6)) : 1, s = Math.min(1, left * 3) * near; o.position.copy(b.p); o.rotation.copy(b.r); o.scale.set(b.s * s, b.s * s, b.d * s); o.updateMatrix(); k.m.setMatrixAt(i, o.matrix); }); k.m.instanceMatrix.needsUpdate = true; }
    if (loud > 0.08) hooks.land?.(loud);
    if (this.sparks.visible) { let any = false; const ahead = this.ahead ??= new T.Vector3(); this.lit.forEach((b, i) => { if (b.t >= b.l) return; b.t += dt; any = true; b.v.y -= 7 * dt; b.p.addScaledVector(b.v, dt); const s = b.t >= b.l ? 0 : 1 - b.t / b.l; o.position.copy(b.p); o.lookAt(ahead.copy(b.p).add(b.v)); o.scale.set(s, s, s * Math.min(2.4, 0.4 + b.v.length() * 0.35)); o.updateMatrix(); this.sparks.setMatrixAt(i, o.matrix); }); this.sparks.instanceMatrix.needsUpdate = true; this.sparks.visible = any; }
    for (const b of this.dust) { if (!b.m.visible) continue; b.t += dt; const u = b.t / b.l; if (u >= 1) { b.m.visible = false; continue; } b.v.multiplyScalar(1 - 2.6 * dt); b.m.position.addScaledVector(b.v, dt); const near = eye ? Math.max(0, Math.min(1, (b.m.position.distanceTo(eye) - 0.25) / 0.7)) : 1; b.m.scale.setScalar(b.r * (0.7 + 1.9 * Math.sqrt(u))); b.m.material.opacity = b.o * Math.min(1, u * 9) * (1 - u) ** 1.4 * near; }
    this.hot = Math.max(0, this.hot - dt * 5); this.glow.visible = this.hot > 0.01; this.glow.material.opacity = this.hot * rand(0.85, 1);
  }
  clear() { const z = new T.Matrix4().makeScale(0, 0, 0); for (let i = 0; i < MAX; i++) this.mesh.setMatrixAt(i, z); this.mesh.instanceMatrix.needsUpdate = true; this.live.clear(); for (const s of [...this.money, ...this.jet]) this.scene.remove(s.m); this.money = []; this.jet = []; for (const d of this.drops) d.on = false; this.flood.visible = false; for (const k of this.lumps) { for (const b of k.all) b.on = false; k.live = 0; for (let i = 0; i < LUMPS; i++) k.m.setMatrixAt(i, z); k.m.visible = false; } for (const b of this.lit) b.t = b.l; for (const b of this.dust) b.m.visible = false; this.hot = 0; }

  // n flakes from a wall position in cells. keep: the share of them that ends up in what you are carrying
  landed = 0;
  many = 1; // how much of it there is, from the settings
  flakes(cx, cy, n, spread, colour, size = 1, push = 1, keep = 0) { n = Math.min(1600, n * this.many); n = Math.floor(n) + (Math.random() < n % 1 ? 1 : 0);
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

  // The dog pays: one piece on its way from him to you. They all fly the same straight line, one behind the other, and the line stays on you when you walk.
  // kind: coin, bill or bundle. late: how long ago it left. i: which one. worth: dollars, for the readout. far: how far along the payment it is, 0 to 1.
  drop(from, kind, v, { late = 0, i = 0, worth = 0, far = 0, last = false, reach = 1.5 }) { const k = kind === 'coin' ? C.cash.coin() : C.cash[kind](v), m = new T.Mesh(k.g, k.m); m.scale.setScalar(0.001); this.scene.add(m); this.jet.push({ m, from: from.clone(), t: late, l: Math.max(0.34, Math.min(0.6, reach / 3.1)) * (last ? 1.25 : 1), kind, i, worth, far, last, size: last ? 1.9 : kind === 'coin' ? 1.15 : 1 }); }
  fly(dt, hooks) { const { o } = this; for (const c of this.jet) { c.t += dt; const u = c.t / c.l, p = c.m.position; if (u >= 1) { c.dead = true; this.scene.remove(c.m); hooks.pocketed?.(c); continue; }
      p.lerpVectors(c.from, hooks.lap, u); p.y += Math.sin(u * Math.PI) * 0.05; c.m.scale.setScalar(c.size * Math.min(1, 0.25 + u * 6)); o.position.copy(p); o.up.set(0, 1, 0); o.lookAt(hooks.eye); c.m.quaternion.copy(o.quaternion); // facing you, all doing the same thing a moment apart, so a wave runs down the line
      if (c.kind === 'coin') { c.m.rotateY(c.t * 11); c.m.rotateX(Math.PI / 2); } else if (c.kind === 'bill') { c.m.rotateX(-0.55 + Math.sin(c.t * 17) * 0.3); c.m.rotateZ(Math.sin(c.i * 1.3) * 0.12); } else { c.m.rotateX(0.95 + Math.sin(c.t * 13) * 0.22); c.m.rotateY(Math.sin(c.i * 1.7) * 0.16); } }
    this.jet = this.jet.filter(c => !c.dead); }
  poof(p, dir, n, size, colour, thick = 0.5) { for (let i = 0; i < n; i++) { const b = this.dust[this.nextDust++ % this.dust.length]; b.m.position.copy(p); b.v.copy(dir).multiplyScalar(rand(0.3, 1)).add(this.o.position.set(rand(-0.25, 0.25), rand(-0.1, 0.35), rand(-0.25, 0.25))); Object.assign(b, { t: 0, l: rand(0.45, 0.9), r: size * rand(0.7, 1.2), o: thick }); b.m.material.color.set(colour); b.m.material.rotation = rand(0, 6); b.m.visible = true; } } // a small cloud. Hold your breath

  // Coins and bills that jump out of the wall and into your pocket.
  cash(from, amount, dir, big) {
    const bill = C.cash.bill(C.billFor(amount)), coin = C.cash.coin();
    const coins = amount < 20 ? Math.max(1, Math.min(9, Math.round(amount))) : 4, bills = (amount < 20 ? 0 : Math.min(16, Math.round(1 + Math.log10(amount) * 2.2))) + (big ? 12 : 0); for (let i = 0; i < coins + bills; i++) { const q = i < coins ? coin : bill, m = new T.Mesh(q.g, q.m); m.scale.setScalar(0.62); m.position.copy(from); this.scene.add(m); this.money.push({ m, t: -i * 0.018, v: dir.clone().multiplyScalar(rand(0.9, 1.9)).add(new T.Vector3(rand(-0.55, 0.55), rand(0.9, 1.9), rand(-0.55, 0.55)).multiplyScalar(big ? 1.7 : 1)), w: new T.Vector3(rand(-9, 9), rand(-9, 9), rand(-9, 9)) }); }
  }

  can(from, dir) { const m = C.makeCan(); m.position.copy(from).addScaledVector(dir, 0.35); m.position.y -= 0.12; this.scene.add(m); this.cans.push({ m, v: dir.clone().multiplyScalar(8.5).add(new T.Vector3(0, 1.3, 0)), t: 0 }); }

  update(dt, hooks) {
    this.stream(dt, hooks); this.debris(dt, hooks); this.fly(dt, hooks); const { o } = this; let moved = false;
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
