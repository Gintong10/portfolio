// The glass case. Everything that was painted over and has been dug out again is on show in here, in the order it was found missing.
{
const C = globalThis.Coats, T = THREE, { std, add, box, cyl, picture } = C, HAND = 'Kalam,"Bradley Hand",cursive', FONT = '"Barlow Condensed","Arial Narrow",sans-serif';
const W = 1.32, D = 0.36, ACROSS = 6, DX = 0.203, DY = 0.222, FOOT = 0.45, ART = 192, LABEL = 40, SIZE = 0.162; // metres, and pixels in the picture that holds all of the objects. FOOT: where the lowest shelf is
const N = C.CURIOS.length, ROWS = Math.ceil(N / ACROSS), TOP = FOOT + ROWS * DY, spot = i => [(i % ACROSS - (ACROSS - 1) / 2) * DX, FOOT + (ROWS - 1 - (i / ACROSS | 0)) * DY + 0.012];
const EMPTY = ['?', 'soon', '?', '??', 'gone', '?', 'ask Gary'];

C.Cabinet = class Cabinet {
  constructor(scene) {
    const g = this.g = new T.Group(), wood = std('#6b3f22', 0.55), dark = std('#3d2413', 0.6), brass = std('#c9a84c', 0.3, { metalness: 0.7 }), rubber = std('#1d1b1a', 0.9), light = new T.MeshBasicMaterial({ color: '#ffeec4' }), tall = TOP - FOOT, mid = FOOT + tall / 2; scene.add(g);
    // a drawer at the bottom, a roof, and four posts to hold the glass
    box(g, W, FOOT - 0.09, D, wood, 0, 0.09 + (FOOT - 0.09) / 2, 0); box(g, W + 0.05, 0.03, D + 0.04, dark, 0, FOOT - 0.005, 0); box(g, W + 0.04, 0.03, D + 0.03, dark, 0, 0.105, 0); for (const x of [-1, 1]) for (const z of [-1, 1]) cyl(g, 0.045, 0.045, 0.035, rubber, x * (W / 2 - 0.09), 0.045, z * (D / 2 - 0.07)).rotation.z = Math.PI / 2;
    box(g, W - 0.16, 0.2, 0.014, dark, 0, 0.27, D / 2); box(g, W - 0.19, 0.17, 0.02, wood, 0, 0.27, D / 2 + 0.002); for (const x of [-0.5, 0.5]) add(g, new T.SphereGeometry(0.02, 14, 10), brass, x, 0.27, D / 2 + 0.026);
    box(g, W, 0.2, D, wood, 0, TOP + 0.1, 0); box(g, W + 0.06, 0.028, D + 0.05, dark, 0, TOP + 0.012, 0); box(g, W + 0.08, 0.034, D + 0.07, dark, 0, TOP + 0.21, 0); for (const x of [-1, 1]) for (const z of [-1, 1]) box(g, 0.026, tall, 0.026, brass, x * (W / 2 - 0.013), mid, z * (D / 2 - 0.013));
    const back = picture(8, 256, (c, w, h) => { for (let i = 0; i < ROWS; i++) { const k = c.createLinearGradient(0, i * h / ROWS, 0, (i + 1) * h / ROWS); k.addColorStop(0, '#a8434d'); k.addColorStop(0.45, '#7a2733'); k.addColorStop(1, '#4a141d'); c.fillStyle = k; c.fillRect(0, i * h / ROWS, w, h / ROWS); } }); add(g, new T.PlaneGeometry(W - 0.03, tall), std('#ffffff', 1, { map: back, emissive: '#ffffff', emissiveMap: back, emissiveIntensity: 0.35 }), 0, mid, -D / 2 + 0.016, false); box(g, W, tall, 0.014, dark, 0, mid, -D / 2 + 0.007);
    for (let r = 0; r < ROWS; r++) { const y = FOOT + r * DY; if (r) box(g, W - 0.03, 0.012, D - 0.05, wood, 0, y + 0.004, -0.006); box(g, W - 0.06, 0.007, 0.012, light, 0, y + DY - 0.006, D / 2 - 0.05, false); }
    for (let i = 0; i < N; i++) { const [x, y] = spot(i); box(g, 0.07, 0.011, 0.046, brass, x, y + 0.004, 0, false); }
    // Every object is flat, so they all come out of one picture and are drawn in one go. Behind each is a darker copy, which makes it a thick piece of card.
    this.sheet = picture(ACROSS * ART, ROWS * (ART + LABEL), () => {}); const look = std('#ffffff', 0.7, { map: this.sheet, alphaTest: 0.5, side: T.DoubleSide, emissive: '#ffffff', emissiveMap: this.sheet, emissiveIntensity: 0.3 }), geo = () => { const o = new T.BufferGeometry(), idx = []; o.setAttribute('position', new T.BufferAttribute(new Float32Array(N * 24), 3)); o.setAttribute('normal', new T.BufferAttribute(new Float32Array(N * 24).map((_, i) => (i % 3 === 2 ? 1 : 0)), 3)); o.setAttribute('uv', new T.BufferAttribute(new Float32Array(N * 16), 2)); for (let i = 0; i < N * 2; i++) idx.push(i * 4, i * 4 + 1, i * 4 + 2, i * 4 + 2, i * 4 + 1, i * 4 + 3); o.setIndex(idx); return o; };
    this.faces = add(g, geo(), look, 0, 0, 0, false); this.backs = add(g, geo(), std('#6a5038', 0.9, { map: this.sheet, alphaTest: 0.5, side: T.DoubleSide }), 0, 0, 0, false); for (const m of [this.faces, this.backs]) { m.frustumCulled = false; m.receiveShadow = false; const uv = m.geometry.attributes.uv, h = ROWS * (ART + LABEL); for (let i = 0; i < N; i++) { const c = i % ACROSS, y = (i / ACROSS | 0) * (ART + LABEL); for (const [k, a, b] of [[0, y, y + ART], [4, y + ART, y + ART + LABEL]]) for (const [j, u, v] of [[0, 0, b], [1, 1, b], [2, 0, a], [3, 1, a]]) uv.setXY(i * 8 + k + j, (c + u) / ACROSS, 1 - v / h); } }
    // the name of the place, and how many there are so far
    this.sign = picture(1200, 170, () => {}); add(g, new T.PlaneGeometry(1.2, 0.17), std('#ffffff', 0.6, { map: this.sign, emissive: '#ffffff', emissiveMap: this.sign, emissiveIntensity: 0.25 }), 0, TOP + 0.112, D / 2 + 0.003, false);
    const plea = add(g, new T.PlaneGeometry(0.4, 0.13), std('#ffffff', 0.9, { map: picture(480, 156, (c, w, h) => { c.fillStyle = '#fffdf6'; c.fillRect(0, 0, w, h); c.textAlign = 'center'; c.fillStyle = '#c4312a'; c.font = `700 56px ${FONT}`; c.fillText('PLEASE DO NOT LICK', w / 2, 66); c.fillStyle = '#1f3d9a'; c.font = `700 40px ${HAND}`; c.fillText('(too late)', w / 2, 122); }) }), 0, 0.272, D / 2 + 0.0145, false); plea.rotation.z = -0.02;
    // the glass
    const pane = new T.MeshBasicMaterial({ transparent: true, depthWrite: false, side: T.DoubleSide, map: picture(256, 256, (c, w, h) => { c.fillStyle = 'rgba(214,240,255,.05)'; c.fillRect(0, 0, w, h); for (const [x, wide, a] of [[70, 46, 0.12], [132, 14, 0.1], [214, 30, 0.07]]) { c.fillStyle = `rgba(255,255,255,${a})`; c.beginPath(); c.moveTo(x + 60, 0); c.lineTo(x + 60 + wide, 0); c.lineTo(x - 60 + wide, h); c.lineTo(x - 60, h); c.fill(); } }) });
    this.glass = add(g, new T.PlaneGeometry(W - 0.03, tall), pane, 0, mid, D / 2 - 0.004, false); for (const k of [-1, 1]) { const o = add(g, new T.PlaneGeometry(D - 0.03, tall), pane, k * (W / 2 - 0.006), mid, 0, false); o.rotation.y = Math.PI / 2; o.receiveShadow = false; } this.glass.renderOrder = 3; this.glass.receiveShadow = false;
    // a card that says what you are looking at
    this.words = picture(760, 236, () => {}); this.tag = add(g, new T.PlaneGeometry(0.5, 0.155), std('#ffffff', 0.9, { map: this.words, emissive: '#ffffff', emissiveMap: this.words, emissiveIntensity: 0.35 }), 0, 0, 0, false); this.tag.visible = false; this.tag.renderOrder = 4; this.tag.receiveShadow = false;
    this.has = Array(N).fill(null); this.pop = Array(N).fill(1); this.up = Array(N).fill(0); this.at = -1; this.said = -1; this.count = -1; this.wide = W; this.deep = D; C.weld(g, [this.faces, this.backs, this.tag, this.glass]);
  }

  paint(i, has) { // one object and its label, or the place where it should be
    const c = this.sheet.g, x = i % ACROSS * ART, y = (i / ACROSS | 0) * (ART + LABEL), q = C.CURIOS[i]; c.clearRect(x, y, ART, ART + LABEL); c.textAlign = 'center';
    if (has) c.drawImage(C.curioCanvas(q.id), x + 5, y + 5, ART - 10, ART - 6); else { c.save(); c.translate(x + ART / 2, y + ART - 38); c.rotate(((i * 37) % 7 - 3) * 0.025); c.fillStyle = '#e8dcc0'; c.fillRect(-46, -38, 92, 74); c.fillStyle = '#8a6a4a'; const t = EMPTY[(i * 5 + (i / ACROSS | 0)) % EMPTY.length]; c.font = `700 ${t.length > 4 ? 24 : t.length > 2 ? 32 : 58}px ${HAND}`; c.fillText(t, 0, t.length > 2 ? 10 : 20); c.restore(); }
    c.fillStyle = has ? '#e2bd62' : '#6f5630'; c.fillRect(x + 6, y + ART + 3, ART - 12, LABEL - 6); if (has) { let big = 27; c.fillStyle = '#33210a'; do c.font = `700 ${big}px ${FONT}`; while (c.measureText(q.name).width > ART - 24 && --big > 12); c.fillText(q.name, x + ART / 2, y + ART + 20 + big * 0.33); }
  }
  board(n) {
    const c = this.sign.g, w = 1200, h = 170; c.fillStyle = '#2c1a0d'; c.fillRect(0, 0, w, h); c.strokeStyle = '#c9a84c'; c.lineWidth = 7; c.strokeRect(9, 9, w - 18, h - 18); c.textAlign = 'left'; c.fillStyle = '#e9c569'; c.font = `400 118px Anton,${FONT}`; c.fillText('LOST PROPERTY', 40, 130);
    c.fillStyle = '#fffdf6'; c.save(); c.translate(1010, 86); c.rotate(-0.025); c.fillRect(-140, -52, 280, 104); c.fillStyle = '#241a12'; c.textAlign = 'center'; c.font = `700 74px ${FONT}`; c.fillText(n === N ? 'ALL OF IT' : `${n} of ${N}`, 0, 26); c.restore(); this.sign.needsUpdate = true;
  }
  say(i) {
    const c = this.words.g, w = 760, h = 236, q = C.CURIOS[i]; this.said = i; c.fillStyle = '#fffdf6'; c.fillRect(0, 0, w, h); c.fillStyle = '#c9a84c'; c.fillRect(0, 0, w, 12); c.textAlign = 'left'; c.fillStyle = '#241a12'; c.font = `700 66px ${FONT}`; c.fillText(q.name, 30, 82); let big = 44, rows;
    do { c.font = `700 ${big}px ${HAND}`; rows = ['']; for (const t of q.line.split(' ')) { if (c.measureText(rows.at(-1) + t).width > w - 60) rows.push(''); rows[rows.length - 1] += `${t} `; } } while (rows.length > 2 && (big -= 2) > 20); c.fillStyle = '#1f3d9a'; rows.forEach((r, k) => c.fillText(r, 30, 142 + k * (big + 6))); this.words.needsUpdate = true;
  }

  // Which object is at this place on the glass? null: you are looking somewhere else.
  point(p) { this.at = -1; if (!p) return; const q = this.g.worldToLocal(this.p.copy(p)), c = Math.floor(q.x / DX + ACROSS / 2), r = ROWS - 1 - Math.floor((q.y - FOOT) / DY), i = r * ACROSS + c; if (c >= 0 && c < ACROSS && r >= 0 && i < N && this.has[i]) this.at = i; }
  p = new T.Vector3();

  update(dt, sim, near) {
    const first = this.count < 0, n = sim.curios.length; let moved = first, fresh = false;
    if (first || n !== this.count) { this.count = n; C.CURIOS.forEach((q, i) => { const has = sim.curios.includes(q.id); if (this.has[i] === has) return; this.paint(i, has); this.pop[i] = has && !first ? 0 : 1; this.has[i] = has; fresh = true; }); this.board(n); if (fresh) this.sheet.needsUpdate = true; moved = true; }
    if (!near && !moved) return; // nobody is looking, so whatever is new waits until you are
    for (let i = 0; i < N; i++) { const want = i === this.at ? 1 : 0; if (near && this.pop[i] < 1) { this.pop[i] = Math.min(1, this.pop[i] + dt * 1.7); moved = true; } if (Math.abs(want - this.up[i]) > 0.004) { this.up[i] += (want - this.up[i]) * Math.min(1, dt * 14); moved = true; } }
    const { tag } = this; if (this.at >= 0) { if (this.said !== this.at) { this.say(this.at); tag.scale.setScalar(0.6); } const [x, y] = spot(this.at); tag.position.set(Math.max(-W / 2 + 0.26, Math.min(W / 2 - 0.26, x)), y - 0.105, D / 2 + 0.03); tag.visible = true; tag.scale.setScalar(Math.min(1, tag.scale.x + dt * 5)); } else { tag.visible = false; this.said = -1; }
    if (moved) this.lay();
  }
  lay() { // where the four corners of every object and every label are
    const a = this.faces.geometry.attributes.position, b = this.backs.geometry.attributes.position; for (let i = 0; i < N; i++) { const [x, y] = spot(i), t = this.pop[i], s = SIZE * (t < 1 ? Math.max(0.001, 1 + 2.2 * (t - 1) ** 3 + 1.2 * (t - 1) ** 2) : 1) * (1 + 0.14 * this.up[i]), z = 0.004 + this.up[i] * 0.05;
      for (const [j, u, v] of [[0, -0.5, 0], [1, 0.5, 0], [2, -0.5, 1], [3, 0.5, 1]]) { a.setXYZ(i * 8 + j, x + u * s, y + 0.006 + v * s, z - v * 0.022); b.setXYZ(i * 8 + j, x + u * s + 0.0025, y + 0.004 + v * s, z - v * 0.022 - 0.007); const ly = y - 0.026 + v * 0.031; a.setXYZ(i * 8 + 4 + j, x + u * 0.166, ly, D / 2 - 0.027); b.setXYZ(i * 8 + 4 + j, x + u * 0.166, ly, D / 2 - 0.03); } }
    a.needsUpdate = b.needsUpdate = true;
  }
};
}
