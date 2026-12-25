// Strips of paint: the loose corner at the edge of the wall, the strip you pull off it, and the heap on the floor afterwards.
{
const C = globalThis.Coats, T = THREE, { W, H } = C, N = 15, COLS = 6, ROWS = 34, CRACK = 15;
const clamp = (v, a, b) => Math.max(a, Math.min(b, v)), smooth = (a, b, v) => { const t = clamp((v - a) / (b - a), 0, 1); return t * t * (3 - 2 * t); }, jag = (a, s) => Math.sin(a * 0.37 + s) * 1.8 + Math.sin(a * 0.91 + s * 3) * 1.5; // torn, not cut
const A = new T.Vector3(), B = new T.Vector3(), D = new T.Vector3(), E = new T.Vector3(), CREAM = new T.Color(1, 0.93, 0.82);

const LINE = COLS + ROWS * 2, INK = [0.07, 0.035, 0.02], PALE = [1, 1, 1], CALM = new T.Color('#fff8e6'), KEEN = new T.Color('#ffd84a'), TEAR = 230;
// A mesh for lines that change all the time. Every piece is drawn twice: dark and wide, then pale and narrow, so it shows on any colour of paint.
const lines = (pieces, extra) => { const g = new T.BufferGeometry(), n = pieces * 8, c = new Float32Array(n * 3), idx = []; g.setAttribute('position', new T.BufferAttribute(new Float32Array(n * 3), 3)); for (let k = 0; k < n; k++) c.set(k < n / 2 ? INK : PALE, k * 3); g.setAttribute('color', new T.BufferAttribute(c, 3)); for (let k = 0; k < pieces * 2; k++) { const a = k * 4; idx.push(a, a + 1, a + 2, a + 2, a + 1, a + 3); } g.setIndex(idx); const m = new T.Mesh(g, new T.MeshBasicMaterial({ vertexColors: true, transparent: true, side: T.DoubleSide, depthWrite: false, toneMapped: false, fog: false, ...extra })); m.frustumCulled = false; return m; };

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
    this.rim = lines(LINE); this.rim.renderOrder = 2; this.rest = lines(TEAR, { polygonOffset: true, polygonOffsetFactor: -3, polygonOffsetUnits: -3 }); this.rest.visible = false; this.rest.renderOrder = 1; this.shown = 0; this.march = 0; this.group.add(this.rim, this.rest);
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
  // The edge of the paper, drawn as a line that is about as thick on the screen wherever you stand. lit: 0 to 1, brighter and thicker when you can take hold of it.
  edge(eye, lit) {
    const src = this.geo.attributes.position, out = this.rim.geometry.attributes.position, W1 = COLS + 1, spot = k => (k <= ROWS ? k * W1 : k <= ROWS + COLS ? ROWS * W1 + k - ROWS : (LINE - k) * W1 + COLS); this.rim.material.color.lerpColors(CALM, KEEN, lit); let old = null;
    for (let k = 0; k <= LINE; k++) { A.fromBufferAttribute(src, spot(k)); B.fromBufferAttribute(src, spot(Math.min(LINE, k + 1))).sub(D.fromBufferAttribute(src, spot(Math.max(0, k - 1)))); D.copy(eye).sub(A); const far = D.length(); E.crossVectors(B, D).normalize(); if (old && E.dot(old) < 0) E.negate(); (old ??= new T.Vector3()).copy(E); D.multiplyScalar(1 / far);
      for (const [layer, w, up] of [[0, 0.0052, 0.003], [1, 0.0026, 0.005]]) { const o = far * w * (1 + lit * 0.5), x = A.x + D.x * up, y = A.y + D.y * up, z = A.z + D.z * up; for (const side of [0, 1]) { const q = side ? o : -o, base = layer * LINE * 4; if (k < LINE) out.setXYZ(base + k * 4 + side, x + E.x * q, y + E.y * q, z + E.z * q); if (k) out.setXYZ(base + (k - 1) * 4 + 2 + side, x + E.x * q, y + E.y * q, z + E.z * q); } } }
    out.needsUpdate = true;
  }
  // What is still stuck, as dashes on the wall. They run the way it wants to be pulled.
  dashes(dt, on, held) {
    this.shown += ((on ? 1 : 0) - this.shown) * Math.min(1, dt * 10); const see = this.rest.visible = this.on && this.shown > 0.02; if (!see) return; const { s, sim } = this, out = this.rest.geometry.attributes.position, step = 4, a0 = s.at + 3; this.march = (this.march + dt * (held ? 70 : 34)) % 20; this.rest.material.opacity = this.shown; this.rest.material.color.copy(KEEN); let n = 0;
    const put = (at, a, o, t) => { for (const e of [0, 1]) { const w = o + (e ? t : -t), x = clamp(s.x0 + s.ux * a - s.uy * w, 0, W - 1), y = clamp(s.y0 + s.uy * a + s.ux * w, 0, H - 1); out.setXYZ(at + e, x * C.cell - C.wide / 2, C.tall - y * C.cell, -C.deep(sim.depthAt(x, y)) + 0.006); } };
    for (const side of [-1, 1]) for (let a = a0; a < s.len && n < TEAR; a += step) { if ((a - this.march + 400) % 20 > 11) continue; const b = Math.min(s.len, a + step), p = C.stripWide(s, a) * side, q = C.stripWide(s, b) * side; for (const [layer, t] of [[0, 2.5], [1, 1.25]]) { const base = (layer * TEAR + n) * 4; put(base, a, p, t); put(base + 2, b, q, t); } n++; }
    for (let k = n; k < (this.had ?? TEAR); k++) for (const layer of [0, 1]) for (let e = 0; e < 4; e++) out.setXYZ((layer * TEAR + k) * 4 + e, 0, -9, 0); this.had = n; out.needsUpdate = true;
  }
  drop() { this.scene.remove(this.group); this.geo.dispose(); this.crackGeo.dispose(); this.rim.geometry.dispose(); this.rest.geometry.dispose(); this.tex.dispose(); this.group.traverse(o => o.material?.dispose()); }
}

// The little hand. It takes hold of the loose end and drags it off, the way the strip wants to go, with a ghost of the paper behind it.
const palm = shut => C.picture(192, 192, g => {
  g.scale(1.5, 1.5); g.lineCap = g.lineJoin = 'round'; const fingers = shut ? [[46, 61, 46, 74], [59, 56, 59, 72], [72, 56, 72, 72], [85, 62, 85, 74]] : [[47, 68, 38, 33], [60, 64, 57, 22], [73, 65, 77, 24], [85, 72, 96, 40]], thumb = shut ? [38, 82, 62, 85] : [46, 90, 21, 69], body = shut ? [[44, 70], [87, 70], [83, 103], [51, 103]] : [[47, 72], [85, 74], [80, 106], [54, 106]];
  for (const [ink, more] of [['#1d120b', 11], ['#fffaf0', 0]]) { g.strokeStyle = g.fillStyle = ink; g.lineWidth = 15 + more; for (const [a, b, c, d] of fingers) { g.beginPath(); g.moveTo(a, b); g.lineTo(c, d); g.stroke(); } g.beginPath(); body.forEach(p => g.lineTo(...p)); g.closePath(); g.fill(); g.stroke(); if (!shut) { g.beginPath(); g.moveTo(thumb[0], thumb[1]); g.lineTo(thumb[2], thumb[3]); g.stroke(); } }
  g.strokeStyle = '#1d120b'; g.lineWidth = 3.4; if (shut) { for (const x of [52.5, 65.5, 78.5]) { g.beginPath(); g.moveTo(x, 54); g.lineTo(x, 75); g.stroke(); } for (const [ink, w] of [['#1d120b', 21], ['#fffaf0', 14]]) { g.strokeStyle = ink; g.lineWidth = w; g.beginPath(); g.moveTo(thumb[0], thumb[1]); g.lineTo(thumb[2], thumb[3]); g.stroke(); } }
});
class Guide {
  constructor(scene) {
    const look = { transparent: true, opacity: 0, depthTest: false, depthWrite: false, toneMapped: false, fog: false }; this.maps = [palm(false), palm(true)]; this.hand = new T.Sprite(new T.SpriteMaterial({ map: this.maps[0], ...look })); this.hand.renderOrder = 12; this.t = 0; this.shown = 0; this.lost = 9; this.p = new T.Vector3();
    this.tail = new T.Mesh(new T.PlaneGeometry(1, 1), new T.MeshBasicMaterial({ side: T.DoubleSide, ...look, map: C.picture(512, 128, (g, w, h) => { // paper: as wide as the strip where it is still stuck, bunched up where the hand has it
      const k = g.createLinearGradient(0, 0, w, 0); k.addColorStop(0, 'rgba(255,250,240,.12)'); k.addColorStop(0.5, 'rgba(255,250,240,.6)'); k.addColorStop(1, 'rgba(255,250,240,.96)'); g.beginPath(); g.moveTo(0, 5); g.bezierCurveTo(w * 0.45, 5, w * 0.6, h * 0.36, w - 4, h * 0.38); g.lineTo(w - 4, h * 0.62); g.bezierCurveTo(w * 0.6, h * 0.64, w * 0.45, h - 5, 0, h - 5); g.closePath(); g.fillStyle = k; g.fill(); const i = g.createLinearGradient(0, 0, w, 0); i.addColorStop(0, 'rgba(29,18,11,0)'); i.addColorStop(0.4, 'rgba(29,18,11,.8)'); g.strokeStyle = i; g.lineWidth = 6; g.stroke();
      g.lineWidth = 3; g.globalAlpha = 0.4; for (const y of [0.3, 0.5, 0.7]) { g.beginPath(); g.moveTo(w * 0.42, h * y); g.quadraticCurveTo(w * 0.7, h * (0.5 + (y - 0.5) * 0.5), w - 14, h * (0.5 + (y - 0.5) * 0.4)); g.stroke(); } }) })); this.tail.renderOrder = 11; this.hand.visible = this.tail.visible = false; scene.add(this.hand, this.tail);
  }
  // strip: the one to show it on. near: is the crosshair on it? grab: the one you have hold of. used: how many have come off already. It goes away while you pull the right way, and comes back when you are stuck.
  update(dt, strip, near, grab, eye, used, sim) {
    const s = strip?.s; if (s !== this.s) { this.s = s ?? this.s; if (s) { this.t = 0; this.lost = 9; } } if (!!grab !== this.held) { this.held = !!grab; this.t = 0; this.lost = 9; } const now = this.s, going = grab && C.going(grab); if (grab) { this.lost = going || grab.strain > this.best + 0.02 ? 0 : this.lost + dt; if (going || !this.lost) this.best = grab.strain; } else this.best = 0;
    const want = s && !going && (!grab || this.lost > (used < 3 ? 0.25 : 0.7)) ? 1 : 0; this.shown += (want - this.shown) * Math.min(1, dt * (want ? 12 : 18)); this.hand.visible = this.shown > 0.02; this.tail.visible = false; if (!this.hand.visible || !now) return;
    const secs = grab ? 1.25 : 1.9, rest = grab ? 0 : near ? 0.15 : used < 4 ? 0.5 : 2.2; this.t = (this.t + dt) % (secs + rest); const u = Math.min(1, this.t / secs), shut = grab || u > 0.24; // open hand, takes hold, a small tug, and off it goes
    const tug = grab ? 0 : smooth(0.24, 0.31, u) * (1 - smooth(0.31, 0.38, u)) * 9, ease = smooth(grab ? 0.04 : 0.34, 0.84, u), left = now.len - now.at, long = Math.min(300, Math.max(90, left * 0.78)), a0 = now.at - (grab ? 0 : 12), a = a0 + tug + long * ease, fade = smooth(0, 0.07, u) * (1 - smooth(0.88, 1, u));
    if (sim.spots.includes(now)) { let top = Infinity; for (let i = 0; i <= 6; i++) { const k = a0 + long * i / 6; top = Math.min(top, sim.depthAt(clamp(now.x0 + now.ux * k, 0, W - 1), clamp(now.y0 + now.uy * k, 0, H - 1))); } this.z = -C.deep(top) + 0.03; } // in front of whatever paint is on its way
    const at = (k, v) => v.set((now.x0 + now.ux * k) * C.cell - C.wide / 2, C.tall - (now.y0 + now.uy * k) * C.cell, this.z ?? 0), front = grab || near; this.hand.material.depthTest = this.tail.material.depthTest = !front; // from further off, things that stand in the way hide it
    at(a, this.p); const far = this.p.distanceTo(eye), size = far * 0.2 * (shut && !grab && u < 0.3 ? 0.9 : 1); if (!front) { this.p.lerp(eye, 0.12); } this.hand.position.copy(this.p); this.hand.scale.setScalar(front ? size : size * 0.88); this.hand.material.map = this.maps[shut ? 1 : 0]; this.hand.material.rotation = (now.ux > 0 ? -1 : 1) * 0.3 * ease * Math.abs(now.ux); this.hand.material.opacity = this.shown * fade;
    if (ease > 0.03) { const w = long * ease * C.cell; this.tail.visible = true; at((a0 + a) / 2, this.tail.position); this.tail.rotation.set(0, 0, Math.atan2(-now.uy, now.ux)); this.tail.scale.set(w, C.stripWide(now, now.at + 20) * 1.7 * C.cell, 1); this.tail.material.opacity = this.shown * fade * 0.85; }
  }
}

C.Strips = class Strips {
  constructor(scene, paint, sim, fx) { Object.assign(this, { scene, paint, sim, fx, live: new Map(), loose: [], guide: new Guide(scene) }); }
  clear() { for (const m of [...this.live.values(), ...this.loose]) m.drop(); this.live.clear(); this.loose = []; }
  end(s) { return this.live.get(s)?.end ?? null; }
  edges(s, a) { const w = C.stripWide(s, a); return [-1, 1].map(k => [s.x0 + s.ux * a - s.uy * w * k, s.y0 + s.uy * a + s.ux * w * k]); } // both torn edges, in cells
  closest(eye) { let best = null, near = 1.6 + 2.6 * C.span; for (const [s, m] of this.live) { if (!m.on || !this.sim.spots.includes(s)) continue; const d = m.foot.distanceTo(eye); if (d < near) { near = d; best = s; } } return best; } // nobody has seen it yet, so it waves
  update(dt, hover, grab, hand, tension, thud, eye) {
    const mine = grab ?? (hover?.kind === 'corner' ? hover : null);
    for (const s of this.sim.spots) { if (s.kind !== 'corner') continue; let m = this.live.get(s); if (!m) this.live.set(s, m = new Strip(s, this.scene, this.paint, this.sim)); if (m.looks !== s.looks) m.wear(); m.near += ((hover === s ? 1 : 0) - m.near) * Math.min(1, dt * 12); m.move(dt, grab === s ? hand : null, grab === s ? tension : 0); m.edge(eye, grab === s ? 1 : m.near); m.dashes(dt, mine === s && !C.going(s), grab === s); }
    const shown = mine ?? this.closest(eye); this.guide.update(dt, shown && this.live.get(shown), !!mine, grab, eye, this.sim.stats.rips, this.sim); for (const [s, m] of this.live) if (!this.sim.spots.includes(s)) { this.live.delete(s); m.on = false; m.hold = s.held ? 0.32 : 0; this.loose.push(m); if (s.held) m.p.forEach((v, i) => m.q[i].copy(v).sub(A.copy(hand ?? v).sub(m.p[0]).normalize().multiplyScalar(0.034 * (1 - i / N))).add(B.set(0, -0.006 * Math.random(), 0))); } // the far end whips back at you
    for (const m of this.loose) { const was = m.down; m.hold -= dt; m.move(dt, m.hold > 0 ? hand : null, 0); m.edge(eye, 0); m.dashes(dt, false); if (!was && m.down) { thud(); this.fx.flakes(clamp((m.p[7].x + C.wide / 2) / C.cell, 2, W - 2), H - 14, 26, 60, m.rgb, 1.7, 0.6); }
      if (m.down > 2.6) { m.gone = true; m.drop(); for (const i of [2, 6, 10, 13]) this.fx.puff(m.p[i], 11, m.rgb); } }
    this.loose = this.loose.filter(m => !m.gone); while (this.loose.length > 4) this.loose.shift().drop();
  }
};
}
