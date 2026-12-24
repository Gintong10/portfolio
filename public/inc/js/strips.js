// Strips of paint: the loose corner at the edge of the wall, the strip you pull off it, and the heap on the floor afterwards.
{
const C = globalThis.Coats, T = THREE, { W, H } = C, N = 15, COLS = 6, ROWS = 34, CRACK = 15;
const clamp = (v, a, b) => Math.max(a, Math.min(b, v)), smooth = (a, b, v) => { const t = clamp((v - a) / (b - a), 0, 1); return t * t * (3 - 2 * t); }, jag = (a, s) => Math.sin(a * 0.37 + s) * 1.8 + Math.sin(a * 0.91 + s * 3) * 1.5; // torn, not cut
const A = new T.Vector3(), B = new T.Vector3(), D = new T.Vector3(), E = new T.Vector3(), CREAM = new T.Color(1, 0.93, 0.82);

class Strip {
  constructor(s, scene, paint, sim) {
    Object.assign(this, { s, scene, paint, sim, t: Math.random() * 9, on: true, down: 0, near: 0, looks: 0, slip: 0 });
    this.p = Array.from({ length: N }, () => new T.Vector3()); this.q = this.p.map(v => v.clone()); this.along = new T.Vector3(s.ux, -s.uy, 0); this.across = new T.Vector3(-s.uy, -s.ux, 0); this.foot = new T.Vector3();
    const geo = this.geo = new T.PlaneGeometry(1, 1, COLS, ROWS), idx = []; for (let i = 0; i < ROWS; i++) for (let j = 0; j < COLS; j++) { const a = i * (COLS + 1) + j, c = a + COLS + 1; idx.push(a, c, a + 1, a + 1, c, c + 1); } geo.setIndex(idx);
    this.wide = 200; this.canvas = document.createElement('canvas'); this.canvas.width = this.wide; this.canvas.height = Math.round(this.wide * s.len / (s.half * 2.5)); this.tex = new T.CanvasTexture(this.canvas); this.tex.colorSpace = T.SRGBColorSpace; this.tex.anisotropy = 4;
    this.ball = new T.Sphere(); this.group = new T.Group(); const mesh = m => { const o = new T.Mesh(geo, m); o.frustumCulled = false; o.castShadow = o.receiveShadow = true; o.userData.ball = this.ball; this.group.add(o); return o; };
    mesh(C.std('#ffffff', 0.55, { map: this.tex, side: T.FrontSide })); this.under = mesh(C.std('#f3e9d6', 0.95, { side: T.BackSide })); this.under.castShadow = false;
    const cg = this.crackGeo = new T.BufferGeometry(); cg.setAttribute('position', new T.BufferAttribute(new Float32Array(CRACK * 4 * 3), 3)); const ci = []; for (const o of [0, CRACK * 2]) for (let i = 0; i < CRACK - 1; i++) { const a = o + i * 2; ci.push(a, a + 1, a + 2, a + 2, a + 1, a + 3); } cg.setIndex(ci);
    this.cracks = new T.Mesh(cg, new T.MeshBasicMaterial({ color: '#170d07', transparent: true, opacity: 0.82, side: T.DoubleSide, depthWrite: false, polygonOffset: true, polygonOffsetFactor: -2, polygonOffsetUnits: -2 })); this.cracks.frustumCulled = false; this.cracks.visible = false; this.group.add(this.cracks);
    scene.add(this.group); this.wear(); this.place(); this.p.forEach((v, i) => { v.copy(this.foot).addScaledVector(this.along, -i * this.seg); v.z += 0.02 * i; this.q[i].copy(v); });
  }

  // Wears the paint that was on the wall: the picture if nobody had scraped there, otherwise whichever coats were showing.
  wear() {
    const { s, sim, canvas: c, wide: cw } = this, ch = c.height, g = c.getContext('2d'), R = s.half * 1.25, era = C.ERAS[sim.era], band = (era.end - sim.start) / era.bands, sx = cw / (2 * R), sy = ch / s.len; this.looks = s.looks;
    g.setTransform(1, 0, 0, 1, 0, 0); g.fillStyle = '#e8dfcd'; g.fillRect(0, 0, cw, ch); g.setTransform(-sx * s.uy, sy * s.ux, sx * s.ux, sy * s.uy, cw / 2 + sx * (s.uy * s.x0 - s.ux * s.y0), -sy * (s.ux * s.x0 + s.uy * s.y0)); g.drawImage(this.paint.cover(sim.era).t.image, 0, 0, W, H); g.setTransform(1, 0, 0, 1, 0, 0);
    const w = 48, h = Math.round(48 * ch / cw), px = new ImageData(w, h); let any = false, sum = [0, 0, 0];
    for (let j = 0; j < h; j++) { const v = j / (h - 1) * 44.99, b = v | 0, q = v - b; for (let i = 0; i < w; i++) { const u = i / (w - 1) * 7.99, a = u | 0, p = u - a, L = s.look, k = b * 9 + a, d = (L[k] * (1 - p) + L[k + 1] * p) * (1 - q) + (L[k + 9] * (1 - p) + L[k + 10] * p) * q, n = (j * w + i) * 4, o = R * (i / (w - 1) * 2 - 1), l = s.len * j / (h - 1), col = this.paint.colourAt(d, clamp(s.x0 + s.ux * l - s.uy * o, 0, W - 1), clamp(s.y0 + s.uy * l + s.ux * o, 0, H - 1)); for (let e = 0; e < 3; e++) { px.data[n + e] = col[e]; sum[e] += col[e] / (w * h * 255); } if (d - sim.start >= band) { px.data[n + 3] = 255; any = true; } } }
    if (any) { const o = document.createElement('canvas'); o.width = w; o.height = h; o.getContext('2d').putImageData(px, 0, 0); g.imageSmoothingEnabled = true; g.drawImage(o, 0, 0, cw, ch); } this.tex.needsUpdate = true;
    this.under.material.color.setRGB(...sum, T.SRGBColorSpace).lerp(CREAM, 0.74); this.rgb = sum.map(v => v * 255);
  }

  // Where the strip is still stuck, and how long each link of it is.
  place() { const { s, sim } = this; let top = Infinity; const w = C.stripWide(s, s.at); for (const k of [-0.8, 0, 0.8]) for (const a of [-6, 5]) top = Math.min(top, sim.depthAt(s.x0 + s.ux * (s.at + a) - s.uy * w * k, s.y0 + s.uy * (s.at + a) + s.ux * w * k)); this.foot.set((s.x0 + s.ux * s.at) * C.cell - C.wide / 2, C.tall - (s.y0 + s.uy * s.at) * C.cell, -C.deep(top) + 0.005); this.seg = Math.max(8, s.at) * C.cell / (N - 1); }
  get end() { return this.p[N - 1]; }

  // hand: where the loose end is being pulled to, or null
  move(dt, hand, tension) {
    const { p, q, s } = this; this.t += dt; if (this.on) this.place(); const L = this.seg * (N - 1), t = this.t, n = 2, h = dt / n;
    const lively = this.near * 0.5 + 0.5 * Math.max(0, Math.sin(t * 0.9 + s.seed)) ** 6, stiff = hand ? 0 : this.on ? clamp(1.5 - L / 0.42, 0, 1) : 0, curl = 1.9 + this.near * 0.55 + Math.sin(t * 2.7) * 0.2 + Math.sin(t * 23) * 0.13 * lively; // a small flap keeps its curl and flutters. A long one hangs
    for (let k = 0; k < n; k++) {
      for (let i = this.on ? 1 : 0; i < N; i++) { const v = p[i], o = q[i]; A.copy(v).sub(o).multiplyScalar(this.down ? 0.86 : 0.975); o.copy(v); v.add(A); v.y -= (hand ? 5 : 9.8) * h * h; }
      if (stiff) { D.copy(this.foot); for (let i = 1; i < N; i++) { const a = 0.35 + curl * (i - 0.5) / N; D.addScaledVector(this.along, -Math.cos(a) * this.seg); D.z += Math.sin(a) * this.seg; p[i].lerp(D, stiff * 0.35); } }
      for (let r = 0; r < 9; r++) {
        if (this.on) { p[0].copy(this.foot); if (!stiff) { D.copy(this.foot).addScaledVector(this.along, -0.45 * this.seg); D.z += this.seg * 0.9; p[1].lerp(D, 0.4); } }
        if (hand) { D.copy(hand).sub(p[0]); const far = D.length(); if (this.on && far > L * 0.985) D.multiplyScalar(L * 0.985 / far); p[N - 1].copy(p[0]).add(D); }
        for (let i = 0; i < N - 1; i++) { const a = p[i], b = p[i + 1]; A.copy(b).sub(a); const l = A.length() || 1e-5, f = (l - this.seg) / l, fa = i === 0 && this.on ? 0 : i + 1 === N - 1 && hand ? 1 : 0.5; a.addScaledVector(A, f * fa); b.addScaledVector(A, -f * (1 - fa)); }
        for (let i = 0; i < N - 2; i++) { const a = p[i], b = p[i + 2]; A.copy(b).sub(a); const l = A.length() || 1e-5, least = this.seg * 1.45; if (l < least) { const f = (l - least) / l * 0.5; if (i || !this.on) a.addScaledVector(A, f); if (i + 2 < N - 1 || !hand) b.addScaledVector(A, -f); } } // paint will not fold flat
      }
      for (const v of p) { if (v.y < 0.014) { v.y = 0.014; const o = q[p.indexOf(v)]; o.x += (v.x - o.x) * 0.5; o.z += (v.z - o.z) * 0.5; if (!this.on && !this.down) { this.down = 1e-3; } } if (v.z < 0.3 && Math.abs(v.x) < C.wide / 2 && v.y < C.tall) { const z = -C.deep(this.sim.depthAt((v.x + C.wide / 2) / C.cell, (C.tall - v.y) / C.cell)) + 0.012; if (v.z < z) v.z = z; } if (v.z < 0) v.x = clamp(v.x, -C.wide / 2 + 0.02, C.wide / 2 - 0.02); }
    }
    if (this.down) this.down += dt; this.skin(tension, hand); this.split(tension);
  }

  skin(tension, hand) {
    const { p, s, geo } = this, pos = geo.attributes.position, uv = geo.attributes.uv, at = Math.max(8, s.at), R = s.half * 1.25; let k = 0;
    for (let i = 0; i <= ROWS; i++) {
      const v = i / ROWS, f = v * (N - 1), n = Math.min(N - 2, f | 0), u = f - n, a = p[Math.max(0, n - 1)], b = p[n], c = p[n + 1], d = p[Math.min(N - 1, n + 2)], u2 = u * u, u3 = u2 * u;
      A.set(0, 0, 0).addScaledVector(a, -0.5 * u3 + u2 - 0.5 * u).addScaledVector(b, 1.5 * u3 - 2.5 * u2 + 1).addScaledVector(c, -1.5 * u3 + 2 * u2 + 0.5 * u).addScaledVector(d, 0.5 * u3 - 0.5 * u2);
      B.set(0, 0, 0).addScaledVector(a, -1.5 * u2 + 2 * u - 0.5).addScaledVector(b, 4.5 * u2 - 5 * u).addScaledVector(c, -4.5 * u2 + 4 * u + 0.5).addScaledVector(d, 1.5 * u2 - u).normalize();
      D.copy(this.across).addScaledVector(B, -this.across.dot(B)); if (D.lengthSq() < 1e-4) D.copy(this.across); D.normalize(); E.crossVectors(B, D); // B along, D across, E out of the painted side
      const m = at * (1 - v), half = C.stripWide(s, m), grip = hand ? 1 - (1 - 0.38 / C.span ** 1.2) * smooth(0.55 - 0.12 * (C.span - 1), 1, v) : 1, // a wide strip is bunched up in your hand, or it would hide everything
         shiver = tension ? Math.sin(v * 31 + this.t * 97) * 0.0045 * tension * (1 - v * 0.6) : 0;
      for (let j = 0; j <= COLS; j++) { const x = j / COLS * 2 - 1, side = half * x + (Math.abs(x) === 1 ? jag(m, s.seed + x) : 0), o = side * C.cell * grip, lift = (x * x * 0.24 * half * C.cell * (1 - grip) + Math.sin(m * 0.09 + x * 2.6 + s.seed) * 0.005 * smooth(0, 0.2, v) + shiver);
        pos.setXYZ(k, A.x + D.x * o + E.x * lift, Math.max(0.008, A.y + D.y * o + E.y * lift), A.z + D.z * o + E.z * lift); uv.setXY(k++, clamp(side / (2 * R) + 0.5, 0, 1), 1 - m / s.len); }
    }
    pos.needsUpdate = uv.needsUpdate = true; geo.computeVertexNormals(); this.ball.set(p[N >> 1], this.seg * (N - 1) * 0.6 + s.half * 1.25 * C.cell + 0.1);
  }

  // Before it gives, the paint cracks ahead of itself down both edges.
  split(tension) {
    const { s, sim } = this, c = this.on && s.strain > 0.03 ? s.strain : 0; this.cracks.visible = c > 0; if (!c) return; const pos = this.crackGeo.attributes.position, far = c * (30 + s.gave * 13); let k = 0;
    for (const side of [-1, 1]) for (let i = 0; i < CRACK; i++) { const v = i / (CRACK - 1), a = s.at - 3 + far * v, w = C.stripWide(s, a) * side + jag(a * 1.7, s.seed + side) * 1.1 * side, thick = 1.15 * (1 - v) + 0.12; for (const e of [-1, 1]) { const o = w + e * thick, x = s.x0 + s.ux * a - s.uy * o, y = s.y0 + s.uy * a + s.ux * o; pos.setXYZ(k++, x * C.cell - C.wide / 2, C.tall - y * C.cell, -C.deep(sim.depthAt(x, y)) + 0.004); } }
    pos.needsUpdate = true;
  }
  drop() { this.scene.remove(this.group); this.geo.dispose(); this.crackGeo.dispose(); this.tex.dispose(); this.group.traverse(o => o.material?.dispose()); }
}

C.Strips = class Strips {
  constructor(scene, paint, sim, fx) { Object.assign(this, { scene, paint, sim, fx, live: new Map(), loose: [] }); }
  clear() { for (const m of [...this.live.values(), ...this.loose]) m.drop(); this.live.clear(); this.loose = []; }
  end(s) { return this.live.get(s)?.end ?? null; }
  edges(s, a) { const w = C.stripWide(s, a); return [-1, 1].map(k => [s.x0 + s.ux * a - s.uy * w * k, s.y0 + s.uy * a + s.ux * w * k]); } // both torn edges, in cells
  update(dt, hover, grab, hand, tension, thud) {
    for (const s of this.sim.spots) { if (s.kind !== 'corner') continue; let m = this.live.get(s); if (!m) this.live.set(s, m = new Strip(s, this.scene, this.paint, this.sim)); if (m.looks !== s.looks) m.wear(); m.near += ((hover === s ? 1 : 0) - m.near) * Math.min(1, dt * 12); m.move(dt, grab === s ? hand : null, grab === s ? tension : 0); }
    for (const [s, m] of this.live) if (!this.sim.spots.includes(s)) { this.live.delete(s); m.on = false; m.hold = s.held ? 0.32 : 0; this.loose.push(m); if (s.held) m.p.forEach((v, i) => m.q[i].copy(v).sub(A.copy(hand ?? v).sub(m.p[0]).normalize().multiplyScalar(0.034 * (1 - i / N))).add(B.set(0, -0.006 * Math.random(), 0))); } // the far end whips back at you
    for (const m of this.loose) { const was = m.down; m.hold -= dt; m.move(dt, m.hold > 0 ? hand : null, 0); if (!was && m.down) { thud(); this.fx.flakes(clamp((m.p[7].x + C.wide / 2) / C.cell, 2, W - 2), H - 14, 26, 60, m.rgb, 1.7, 0.6); }
      if (m.down > 2.6) { m.gone = true; m.drop(); for (const i of [2, 6, 10, 13]) this.fx.puff(m.p[i], 11, m.rgb); } }
    this.loose = this.loose.filter(m => !m.gone); while (this.loose.length > 4) this.loose.shift().drop();
  }
};
}
