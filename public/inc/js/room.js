// The rental room and the shop trolley.
{
const C = globalThis.Coats, T = THREE, { WIDE, TALL } = C, ROOM = C.ROOM = { x: 2.7, z: 5.4, y: 2.75 };
const FONT = '"Barlow Condensed","Avenir Next Condensed","Arial Narrow",sans-serif';
const std = C.std = (color, roughness = 0.8, extra = {}) => new T.MeshStandardMaterial({ color, roughness, ...extra });
const add = C.add = (parent, geo, mat, x = 0, y = 0, z = 0, cast = true) => { const m = new T.Mesh(geo, mat); m.position.set(x, y, z); m.castShadow = cast; m.receiveShadow = true; parent.add(m); return m; };
const box = C.box = (parent, w, h, d, mat, x, y, z, cast) => add(parent, new T.BoxGeometry(w, h, d), mat, x, y, z, cast);
const cyl = C.cyl = (parent, r1, r2, h, mat, x, y, z, seg = 24, open = false) => add(parent, new T.CylinderGeometry(r1, r2, h, seg, 1, open), mat, x, y, z);
const picture = C.picture = (w, h, draw) => { const c = document.createElement('canvas'); c.width = w; c.height = h; const g = c.getContext('2d'); draw(g, w, h); const t = new T.CanvasTexture(c); t.colorSpace = T.SRGBColorSpace; t.anisotropy = 8; t.g = g; return t; };
const rand = (a, b) => a + Math.random() * (b - a);

const BOARD = -0.14, REAR = 1.47; // BOARD: the middle of the price board, along the trolley. REAR: how far the trolley reaches back from its own middle
C.REAR = REAR;
C.Room = class Room {
  constructor(scene) { this.scene = scene; this.blocks = []; this.shell(); this.props(); C.weld(scene); this.trolley = this.makeTrolley(); this.pets = this.makePets(); this.showcase(); this.lights(); this.outside = new C.Outside(scene, this.window, ROOM.x); }

  shell() {
    const s = this.scene, wall = std('#e6e3da', 0.92, { shadowSide: T.FrontSide }), white = std('#f4efe4', 0.7, { shadowSide: T.FrontSide }), { x: X, z: Z, y: Y } = ROOM, side = X - WIDE / 2;
    // wall being scraped: everything around the taped patch
    for (const k of [-1, 1]) { box(s, side + 0.57, Y + 0.6, 0.3, wall, k * (X - side / 2 + 0.315), Y / 2 + 0.3, -0.15); box(s, 0.03, Y + 0.6, 0.004, wall, k * (WIDE / 2 + 0.015), Y / 2 + 0.3, -0.002); }
    box(s, WIDE + 0.06, Y - TALL + 0.57, 0.3, wall, 0, (Y + TALL) / 2 + 0.315, -0.15); box(s, WIDE + 0.06, 0.03, 0.004, wall, 0, TALL + 0.015, -0.002); // thick so no sun leaks in, with a thin lip so it never shares a plane with the tunnel
    const tape = std('#2b6fb3', 0.85); for (const sx of [-1, 1]) box(s, 0.055, TALL + 0.09, 0.006, tape, sx * (WIDE / 2 + 0.026), TALL / 2 + 0.03, 0.003, false); box(s, WIDE + 0.2, 0.055, 0.006, tape, 0.02, TALL + 0.026, 0.005, false);
    box(s, 0.1, Y + 0.6, Z + 1, wall, -X - 0.05, Y / 2 + 0.3, Z / 2); box(s, X * 2 + 1, Y + 0.6, 0.1, wall, 0, Y / 2 + 0.3, Z + 0.05); box(s, X * 2 + 1.4, 0.5, Z + 1.4, std('#f7f5ef', 1, { shadowSide: T.FrontSide }), 0, Y + 0.25, Z / 2);
    // right wall with a window
    const [z0, z1, y0, y1] = [1.15, 2.75, 0.95, 2.3]; this.window = { z: (z0 + z1) / 2, y: (y0 + y1) / 2, z0, z1, y0 };
    box(s, 0.1, Y + 0.6, z0 + 0.5, wall, X + 0.05, Y / 2 + 0.3, z0 / 2 - 0.25); box(s, 0.1, Y + 0.6, Z - z1 + 0.5, wall, X + 0.05, Y / 2 + 0.3, (Z + z1) / 2 + 0.25); box(s, 0.1, y0, z1 - z0, wall, X + 0.05, y0 / 2, (z0 + z1) / 2); box(s, 0.1, Y - y1 + 0.6, z1 - z0, wall, X + 0.05, (Y + y1) / 2 + 0.3, (z0 + z1) / 2);
    const zc = (z0 + z1) / 2, yc = (y0 + y1) / 2; box(s, 0.05, y1 - y0, 0.04, white, X, yc, zc); box(s, 0.05, 0.04, z1 - z0, white, X, yc, zc);
    for (const z of [z0, z1]) box(s, 0.06, y1 - y0 + 0.16, 0.08, white, X - 0.02, yc, z); for (const y of [y0, y1]) box(s, 0.06, 0.08, z1 - z0 + 0.16, white, X - 0.02, y, zc); box(s, 0.16, 0.04, z1 - z0 + 0.26, white, X - 0.06, y0 - 0.05, zc);
    // floorboards
    const boards = picture(1024, 1024, (g, w, h) => { for (let i = 0; i < 9; i++) { const x = i * w / 9; for (let j = -1; j < 3; j++) { const y = j * 420 + (i * 197) % 420, l = rand(29, 38); g.fillStyle = `hsl(${rand(22, 28)} 40% ${l}%)`; g.fillRect(x, y, w / 9, 420); g.strokeStyle = `hsl(24 45% ${l - 6}%)`; g.lineWidth = 1.5; for (let k = 0; k < 7; k++) { const gx = x + rand(8, w / 9 - 8); g.beginPath(); g.moveTo(gx, y); g.bezierCurveTo(gx + 9, y + 140, gx - 9, y + 280, gx + 3, y + 420); g.stroke(); } g.fillStyle = '#1d0f07'; g.fillRect(x, y, w / 9, 3); } g.fillStyle = '#1d0f07'; g.fillRect(x, 0, 3, h); } });
    boards.wrapS = boards.wrapT = T.RepeatWrapping; boards.repeat.set(1.6, 1.6); const floor = add(s, new T.PlaneGeometry(X * 2, Z), std('#ffffff', 0.55, { map: boards }), 0, 0, Z / 2, false); floor.rotation.x = -Math.PI / 2;
    // skirting, soft dark corners
    for (const sx of [-1, 1]) box(s, 0.025, 0.13, Z, white, sx * (X - 0.012), 0.065, Z / 2); box(s, X * 2, 0.13, 0.025, white, 0, 0.065, Z - 0.012); for (const sx of [-1, 1]) box(s, side - 0.05, 0.13, 0.025, white, sx * (X - side / 2 + 0.02), 0.065, 0.012);
    const shade = new T.MeshBasicMaterial({ map: picture(8, 64, (g, w, h) => { const k = g.createLinearGradient(0, 0, 0, h); k.addColorStop(0, 'rgba(12,6,2,0)'); k.addColorStop(1, 'rgba(12,6,2,.5)'); g.fillStyle = k; g.fillRect(0, 0, w, h); }), transparent: true, depthWrite: false });
    const strip = (len, x, z, ry) => { const p = new T.Mesh(new T.PlaneGeometry(len, 0.5), shade); p.rotation.set(-Math.PI / 2, 0, ry); p.position.set(x, 0.004, z); s.add(p); };
    strip(Z, -X + 0.25, Z / 2, -Math.PI / 2); strip(Z, X - 0.25, Z / 2, Math.PI / 2); strip(X * 2, 0, Z - 0.25, 0);
    // door you came in by
    const door = std('#cfc6b2', 0.6); box(s, 0.98, 2.12, 0.05, white, 1.2, 1.06, Z - 0.02); box(s, 0.86, 2.04, 0.05, door, 1.2, 1.02, Z - 0.045); for (const y of [0.55, 1.45]) for (const x of [1, 1.4]) box(s, 0.29, 0.68, 0.02, white, x, y, Z - 0.075); add(s, new T.SphereGeometry(0.035, 16, 12), std('#c9a84c', 0.3, { metalness: 0.7 }), 0.86, 1, Z - 0.11);
  }

  props() {
    const s = this.scene, block = (x, z, w, d) => this.blocks.push({ x, z, w: w / 2, d: d / 2 });
    const cloth = picture(1024, 420, (g, w, h) => { g.fillStyle = '#d8cdb4'; g.fillRect(0, 0, w, h); const c = C.ERAS.flatMap(e => e.paints.map(p => p[0])); for (let i = 0; i < 420; i++) { g.fillStyle = i % 3 ? '#cabd9f' : c[i % c.length]; g.beginPath(); g.ellipse(rand(0, w), rand(0, h), rand(1, i % 3 ? 26 : 7), rand(1, i % 3 ? 9 : 7), rand(0, 3), 0, 7); g.fill(); } });
    const c = add(s, new T.PlaneGeometry(3.5, 1.35, 30, 12), std('#ffffff', 1, { map: cloth }), 0.1, 0.012, 0.82, false); c.rotation.x = -Math.PI / 2; const p = c.geometry.attributes.position; for (let i = 0; i < p.count; i++) p.setZ(i, Math.abs(Math.sin(p.getX(i) * 7) * Math.cos(p.getY(i) * 9 + p.getX(i) * 3)) * 0.014); c.geometry.computeVertexNormals();
    // paint cans
    const metal = std('#aeb6ba', 0.35, { metalness: 0.75 }), can = (x, y, z, col) => { cyl(s, 0.085, 0.085, 0.2, metal, x, y + 0.1, z); cyl(s, 0.087, 0.087, 0.12, std(col, 0.6), x, y + 0.1, z); cyl(s, 0.078, 0.078, 0.012, std('#f0ece2', 0.3), x, y + 0.2, z); };
    [['#c4674c', 2.42, 0, 0.32], ['#4f7c84', 2.2, 0, 0.26], ['#d9e04e', 2.32, 0, 0.52], ['#e8648f', 2.34, 0.2, 0.34], ['#2a9d9b', -2.45, 0, 0.3]].forEach(([k, x, y, z]) => can(x, y, z, k)); block(2.32, 0.38, 0.5, 0.5);
    // moving boxes
    const card = t => std('#ffffff', 0.95, { map: picture(256, 256, (g, w, h) => { g.fillStyle = '#b98a58'; g.fillRect(0, 0, w, h); g.fillStyle = '#d9c08f'; g.fillRect(0, 108, w, 34); g.fillStyle = '#3a2513'; g.font = `700 44px ${FONT}`; g.textAlign = 'center'; g.fillText(t, w / 2, 84); }) });
    box(s, 0.52, 0.44, 0.44, card('KITCHEN'), 2.36, 0.22, 5.08).rotation.y = 0.1; box(s, 0.46, 0.4, 0.42, card('MISC 2'), 2.37, 0.64, 5.1).rotation.y = -0.14; box(s, 0.42, 0.36, 0.4, card('MISC'), 2.35, 1.02, 5.09).rotation.y = 0.2; block(2.36, 5.09, 0.6, 0.56);
    // radiator
    const rad = std('#e6e0d2', 0.5); for (let i = 0; i < 11; i++) box(s, 0.09, 0.56, 0.075, rad, 2.6, 0.38, 1.45 + i * 0.1); block(2.6, 1.95, 0.25, 1.2);
    C.decorate(s, this.blocks);
    // The tunnel. Every two metres somebody has propped up the ceiling and hung a lamp.
    const many = (geo, mat, n, at) => { const o = new T.InstancedMesh(geo, C.within(mat), n); o.count = 0; o.frustumCulled = false; o.castShadow = o.receiveShadow = true; s.add(o); return Object.assign(o, { at }); }, wood = std('#ffffff', 0.85, { map: picture(64, 512, (g, w, h) => { g.fillStyle = '#a9743f'; g.fillRect(0, 0, w, h); for (let i = 0; i < 46; i++) { g.strokeStyle = i % 2 ? '#8f5d2e88' : '#c28c5288'; g.lineWidth = rand(0.6, 2.4); const x = rand(0, w); g.beginPath(); g.moveTo(x, 0); g.bezierCurveTo(x + rand(-7, 7), h * 0.3, x + rand(-7, 7), h * 0.7, x + rand(-5, 5), h); g.stroke(); } g.fillStyle = '#5d3a1b'; for (let i = 0; i < 3; i++) { g.beginPath(); g.ellipse(rand(12, 52), rand(30, h - 30), 5, 9, 0, 0, 7); g.fill(); } }) });
    // at: where number i goes, how it leans and how it is stretched. s: how wide the tunnel is there. t: how thick the wood is
    this.frames = [many(new T.BoxGeometry(0.1, 1, 0.12), wood, 300, (i, s, t) => [(i % 2 ? 1 : -1) * (WIDE / 2 * s - 0.05 * t), (TALL * s - 0.1 * t) / 2, i >> 1, (i * 37 % 9 - 4) * 0.004 / s, t, TALL * s - 0.1 * t, t]), many(new T.BoxGeometry(0.11, 1, 0.13), wood, 150, (i, s, t) => [0, TALL * s - 0.055 * t, i, Math.PI / 2 + (i * 53 % 7 - 3) * 0.003 / s, t, WIDE * s, t])]; this.frames[0].per = 2;
    this.string = many(new T.SphereGeometry(0.04, 14, 10), new T.MeshBasicMaterial({ color: '#ffe3a0' }), 150, (i, s, t) => [WIDE / 2 * s - 0.42 * t, TALL * s - 0.24 * t, i, 0, t, t, t]); this.string.castShadow = false; this.frames.push(many(new T.CylinderGeometry(0.005, 0.005, 0.12, 6), std('#241a12'), 150, (i, s, t) => [WIDE / 2 * s - 0.42 * t, TALL * s - 0.16 * t, i, 0, t, t, t]), this.string); this.fit();
    // A tape measure that starts at the wall. It was not this long when it was new.
    const tape = picture(1024, 128, (g, w, h) => { g.fillStyle = '#ffd21f'; g.fillRect(0, 0, w, h); g.fillStyle = '#1c1712'; for (let i = 0; i < 100; i++) g.fillRect(i * w / 100, 0, i % 10 ? 1.6 : 4, i % 10 === 0 ? h : i % 5 ? 22 : 40); g.textAlign = 'left'; g.font = `700 68px ${FONT}`; for (let i = 1; i < 10; i++) g.fillText(i * 10, i * w / 10 + 9, 112); g.fillStyle = '#d8322a'; g.fillRect(0, 0, 14, h); }); tape.wrapS = T.RepeatWrapping; tape.repeat.set(300.5, 1);
    const line = add(s, new T.PlaneGeometry(300.5, 0.12), std('#ffffff', 0.5, { map: tape }), WIDE / 2 - 0.13, 0.017, -150.25, false); line.rotation.set(-Math.PI / 2, 0, Math.PI / 2); const roll = new T.Group(); roll.position.set(WIDE / 2 - 0.13, 0, 0.09); s.add(roll); cyl(roll, 0.085, 0.085, 0.13, std('#2a2724', 0.45), 0, 0.087, 0, 28).rotation.z = Math.PI / 2; cyl(roll, 0.06, 0.06, 0.136, std('#ffd21f', 0.5), 0, 0.087, 0, 28).rotation.z = Math.PI / 2;
    this.signs = [...Array.from({ length: 10 }, (_, i) => i + 1), 12, 15, 20, 25, 30, ...Array.from({ length: 26 }, (_, i) => 40 + i * 10), 299].map(m => ({ m })); // painted on when the wall gets there
  }

  // Put the posts and the lamps against the sides of the tunnel, wherever those are now.
  fit() {
    const o = new T.Object3D(), z = i => { const d = 0.8 + i * 2, near = C.CUTS.find(c => c.z && c.era <= C.fitted && Math.abs(c.z - d) < 0.2); return near ? near.z + 0.2 : d; };
    for (const f of this.frames) { for (let i = 0; i < f.instanceMatrix.count; i++) { const d = z(f.per ? i >> 1 : i), s = C.spanAt(d), [x, y, , lean, a, b, c] = f.at(i, s, s ** 0.6); o.position.set(x, y, -d); o.rotation.set(0, 0, lean); o.scale.set(a, b, c); o.updateMatrix(); f.setMatrixAt(i, o.matrix); } f.instanceMatrix.needsUpdate = true; }
    for (const g of this.signs ?? []) if (g.mesh) this.hang(g.mesh, g.m);
  }
  hang(o, m) { const s = C.spanAt(m + 0.26); o.position.set(-WIDE / 2 * s + 0.004, 1.42 * s ** 0.5, -m - 0.26); o.scale.setScalar(s ** 0.7); }

  lights() {
    const s = this.scene, sun = this.sun = new T.DirectionalLight('#ffdfae', 3.4), w = this.window; sun.position.set(ROOM.x + 2.6, w.y + 1.55, w.z + 3.3); sun.target.position.set(ROOM.x, w.y, w.z); s.add(sun, sun.target); sun.castShadow = true; sun.shadow.mapSize.set(2048, 2048); sun.shadow.bias = -0.0006; sun.shadow.normalBias = 0.012; Object.assign(sun.shadow.camera, { left: -4, right: 4, top: 4, bottom: -4, near: 0.5, far: 14 });
    this.hemi = new T.HemisphereLight('#fbfbff', '#f0e6d8', 2.9); s.add(this.hemi); const bulb = new T.PointLight('#ffdc9e', 1.6, 9, 1.4); bulb.position.set(0.2, 1.95, 2.7); s.add(bulb);
  }

  // ---- shop
  makeTrolley() {
    const t = new T.Group(); t.rotation.y = Math.PI / 2; t.position.set(-2.42, 0, 2.55); this.scene.add(t); this.home = t.position.clone();
    const steel = std('#5a4632', 0.6), metal = std('#9aa4a8', 0.35, { metalness: 0.7 }), rubber = std('#1d1b1a', 0.9);
    box(t, 3.02, 0.06, 0.42, steel, 0.165, 0.2, 0); box(t, 3.02, 0.05, 0.42, steel, 0.165, 0.8, 0); for (const x of [-1.3, 1.63]) for (const z of [-0.17, 0.17]) { box(t, 0.05, 0.72, 0.05, steel, x, 0.46, z); const w = cyl(t, 0.075, 0.075, 0.04, rubber, x, 0.09, z); w.rotation.x = Math.PI / 2; }
    const peg = picture(1144, 612, (g, w, h) => { g.fillStyle = '#c69a66'; g.fillRect(0, 0, w, h); for (let y = 13; y < h; y += 26) for (let x = 13; x < w; x += 26) { g.fillStyle = '#e0bb88'; g.beginPath(); g.arc(x + 1, y + 1.4, 4.4, 0, 7); g.fill(); g.fillStyle = '#42280f'; g.beginPath(); g.arc(x, y, 3.8, 0, 7); g.fill(); } });
    box(t, 2.44, 1.32, 0.03, steel, BOARD, 1.492, -0.15); add(t, new T.PlaneGeometry(2.41, 1.29), std('#ffffff', 0.85, { map: peg }), BOARD, 1.492, -0.13, false);
    // cards
    const own = this.cards = this.pin(t, [{ id: 'tool', colour: '#2b6fb3' }, ...C.UPGRADES.filter(u => !u.pet)], 5, 0.478, 0.4, 1.91, BOARD);
    // small loose things on the shelf
    [['#2b6fb3', -0.85], ['#c4674c', -0.66]].forEach(([c, x]) => { const r = add(t, new T.TorusGeometry(0.045, 0.02, 10, 22), std(c, 0.7), x, 0.845, 0.08); r.rotation.x = Math.PI / 2; }); cyl(t, 0.04, 0.034, 0.1, std('#f4f0e6', 0.4), 0.72, 0.875, 0.06); box(t, 0.5, 0.26, 0.3, std('#8c3b22', 0.7), -0.6, 0.36, 0);
    const r = this.radio = new T.Group(); r.position.set(0.32, 0.225, 0.06); r.visible = false; t.add(r); box(r, 0.46, 0.2, 0.12, std('#c9ced2', 0.35, { metalness: 0.4 }), 0, 0.1, 0); box(r, 0.2, 0.05, 0.004, std('#1b1d20', 0.4), 0, 0.15, 0.062); this.cones = [-1, 1].map(k => { cyl(r, 0.07, 0.07, 0.008, std('#26292d', 0.6), k * 0.15, 0.085, 0.062, 28).rotation.x = Math.PI / 2; const c = cyl(r, 0.05, 0.03, 0.014, std('#5a6066', 0.5), k * 0.15, 0.085, 0.068, 24); c.rotation.x = Math.PI / 2; return c; }); this.bars = Array.from({ length: 9 }, (_, i) => box(r, 0.014, 0.034, 0.003, new T.MeshBasicMaterial({ color: i < 5 ? '#4be08a' : i < 7 ? '#ffd21f' : '#ff4a36' }), -0.076 + i * 0.019, 0.15, 0.065, false)); const ear = add(r, new T.TorusGeometry(0.16, 0.009, 8, 26, Math.PI), metal, 0, 0.2, 0); ear.scale.y = 0.42; cyl(r, 0.0025, 0.0025, 0.3, metal, 0.19, 0.33, -0.03, 6).rotation.z = -0.4;
    this.dog = new C.Dog(); this.dog.g.position.set(1.36, 0.825, 0); t.add(this.dog.g);
    C.hoard(t);
    C.clampLamp(t, BOARD - 1.22, 1.92, -0.15); this.lamp = new T.PointLight('#ffe6bd', 0.75, 8, 1.2); this.lamp.position.set(0.1, 2.1, 0.95); t.add(this.lamp);
    { const g = this.away = new T.Group(); g.position.set(1.36, 0.825, 0); g.visible = false; t.add(g); cyl(g, 0.23, 0.24, 0.055, std('#2b6fb3', 0.95), 0, 0.028, 0, 32).scale.z = 0.86; const n = add(g, new T.PlaneGeometry(0.34, 0.24), std('#ffffff', 0.9, { side: T.DoubleSide, map: picture(340, 240, (k, w, h) => { k.fillStyle = '#fffdf6'; k.fillRect(0, 0, w, h); k.fillStyle = '#c4312a'; k.fillRect(0, 0, w, 56); k.textAlign = 'center'; k.fillStyle = '#fff'; k.font = `700 40px ${FONT}`; k.fillText('OUT', w / 2, 42); k.fillStyle = '#241a12'; k.font = '700 40px Kalam,"Bradley Hand",cursive'; k.fillText('eating at', w / 2, 122); k.fillText('the wall', w / 2, 172); k.font = '700 24px Kalam,"Bradley Hand",cursive'; k.fillText('(paw print)', w / 2, 216); }) }), 0, 0.17, 0.02); n.rotation.x = -0.18; } // he has gone to work
    return C.weld(t, [own, this.radio, this.cones, this.bars, this.dog.g, this.away]);
  }
  // Cards on a board: this many across, so far apart, starting at the top left.
  pin(t, list, across, dx, dy, top, mid = 0) {
    return list.map((u, i) => { const tex = picture(448, 336, () => {}), m = add(t, new T.PlaneGeometry(dx * 0.965, dx * 0.965 * 0.75), std('#ffffff', 0.75, { map: tex, emissive: '#ffffff', emissiveMap: tex, emissiveIntensity: 0.1 }), mid + (i % across - (across - 1) / 2) * dx, top - (i / across | 0) * dy, -0.1, true); m.userData = { id: u.id, u, tex, z: -0.1 }; return m; });
  }

  // The pet shop. It stands by the door, and moves into the tunnel when the tunnel is long enough, on the other side.
  makePets() {
    const t = new T.Group(); t.rotation.y = Math.PI; t.position.set(-0.62, 0, ROOM.z - 0.3); this.scene.add(t); this.petHome = t.position.clone(); this.inside = false; this.petWait = 0; const wood = std('#8a5a34', 0.8), pale = std('#c79a62', 0.8), red = std('#d8452e', 0.8), cream = std('#fff4dc', 0.85), wire = std('#c9d1d5', 0.3, { metalness: 0.7 }), rubber = std('#1d1b1a', 0.9);
    box(t, 2.25, 0.05, 0.42, wood, -0.175, 0.8, 0); box(t, 2.25, 0.05, 0.42, wood, -0.175, 0.2, 0); for (const x of [-1.24, 0.89]) for (const z of [-0.17, 0.17]) { box(t, 0.05, 0.72, 0.05, wood, x, 0.46, z); cyl(t, 0.075, 0.075, 0.04, rubber, x, 0.09, z).rotation.x = Math.PI / 2; } box(t, 1.9, 0.86, 0.03, wood, 0, 1.26, -0.15); box(t, 1.86, 0.82, 0.006, pale, 0, 1.26, -0.132);
    for (const x of [-0.93, 0.93]) box(t, 0.05, 1.32, 0.05, wood, x, 1.48, -0.15); for (let i = 0; i < 12; i++) { const c = i % 2 ? cream : red, x = -0.99 + i * 0.18; const a = box(t, 0.18, 0.012, 0.5, c, x, 2.115, 0.07); a.rotation.x = 0.32; const f = cyl(t, 0.09, 0.09, 0.012, c, x, 2.036, 0.306, 20); f.rotation.x = Math.PI / 2; f.scale.z = 0.8; box(t, 0.18, 0.085, 0.013, c, x, 2.066, 0.306); }
    const board = add(t, new T.PlaneGeometry(1.5, 0.27), new T.MeshBasicMaterial({ color: '#e8e8e8', map: picture(1500, 270, (g, w, h) => { g.fillStyle = '#1f7f8c'; g.fillRect(0, 0, w, h); g.strokeStyle = '#ffd21f'; g.lineWidth = 12; g.strokeRect(14, 14, w - 28, h - 28); g.textAlign = 'center'; g.fillStyle = '#fff4dc'; g.font = `400 176px Anton,${FONT}`; g.fillText('PET SHOP', w / 2, 196); g.font = '700 38px Kalam,"Bradley Hand",cursive'; g.fillStyle = '#ffd21f'; g.save(); g.translate(1310, 150); g.rotate(-0.16); g.fillText('no returns', 0, -14); g.fillText('they return', 0, 30); g.restore(); C.drawDog(g, 175, 150, 92, { body: false, tilt: 0.15 }); }) }), 0, 1.835, -0.12, false); board.castShadow = false;
    const own = this.pin(t, C.UPGRADES.filter(u => u.pet), 4, 0.452, 0.352, 1.45); this.cards.push(...own);
    // the cashier
    const tank = this.cashier = new T.Group(); tank.position.set(-1.11, 0.825, 0.03); t.add(tank); const glass = std('#dff4ff', 0.05, { transparent: true, opacity: 0.28, depthWrite: false }); add(tank, new T.SphereGeometry(0.125, 28, 20, 0, 6.2832, 0.62, 2.1), glass, 0, 0.112, 0, false); const water = add(tank, new T.SphereGeometry(0.117, 28, 18, 0, 6.2832, 1.12, 1.6), std('#5fc4e0', 0.1, { transparent: true, opacity: 0.45, depthWrite: false }), 0, 0.112, 0, false); water.renderOrder = 1; cyl(tank, 0.1, 0.09, 0.02, std('#d9b98a', 1), 0, 0.02, 0, 24);
    const f = this.fish = new T.Group(), orange = std('#ff8a2a', 0.5), black = std('#171313', 0.3), white = std('#ffffff', 0.2); f.position.y = 0.11; tank.add(f); const lump = (r, m, x, y, z, a, b, c) => { const o = add(f, new T.SphereGeometry(r, 16, 12), m, x, y, z, false); o.scale.set(a, b, c); return o; }; lump(0.036, orange, 0, 0, 0, 0.8, 1, 1.35); lump(0.026, orange, 0, 0.008, -0.062, 0.25, 1.35, 0.8); lump(0.018, orange, 0, 0.036, -0.004, 0.25, 0.9, 1.4); for (const k of [-1, 1]) { lump(0.0125, white, k * 0.022, 0.012, 0.03, 1, 1, 1); lump(0.006, black, k * 0.0305, 0.012 + k * 0.003, 0.036, 1, 1, 1); } for (const k of [-1, 1]) { const b = add(f, new T.ConeGeometry(0.011, 0.02, 4), std('#c4312a', 0.7), k * 0.011, -0.03, 0.03, false); b.rotation.z = k * Math.PI / 2; } C.weld(f);
    const tag = add(t, new T.PlaneGeometry(0.2, 0.075), std('#ffffff', 0.9, { map: picture(400, 150, (g, w, h) => { g.fillStyle = '#fffdf6'; g.fillRect(0, 0, w, h); g.fillStyle = '#241a12'; g.textAlign = 'center'; g.font = `700 62px ${FONT}`; g.fillText('CASHIER', w / 2, 68); g.font = '700 36px Kalam,"Bradley Hand",cursive'; g.fillText('exact change only', w / 2, 120); }) }), -1.11, 0.79, 0.216, false); tag.castShadow = false;
    // under the counter: food, a cage and what was in it
    for (const [x, c, a] of [[-0.98, '#c4674c', 0.12], [-0.72, '#3f6fb5', -0.1]]) { const b = box(t, 0.23, 0.36, 0.14, std(c, 0.9), x, 0.405, 0.02); b.rotation.y = a; const l = add(t, new T.PlaneGeometry(0.19, 0.2), std('#ffffff', 0.9, { map: picture(190, 200, (g, w, h) => { g.fillStyle = '#fff4dc'; g.fillRect(0, 0, w, h); g.textAlign = 'center'; g.fillStyle = '#241a12'; g.font = `700 42px ${FONT}`; g.fillText('PAINT', w / 2, 60); g.font = `600 26px ${FONT}`; g.fillText(a > 0 ? 'chicken flavour' : 'paint flavour', w / 2, 100); C.drawDog(g, w / 2, 150, 34, { body: false }); }) }), x + Math.sin(a) * 0.073, 0.41, 0.02 + Math.cos(a) * 0.0725, false); l.rotation.y = a; }
    for (let i = 0; i < 9; i++) for (const z of [-0.12, 0.16]) if (z < 0 || i < 5) cyl(t, 0.003, 0.003, 0.3, wire, -0.42 + i * 0.055, 0.385, z, 5); for (const y of [0.24, 0.53]) for (const z of [-0.12, 0.16]) box(t, 0.46, 0.008, 0.008, wire, -0.2, y, z); const door = box(t, 0.2, 0.27, 0.006, wire, 0.09, 0.385, 0.25); door.rotation.y = -1.1; const gone = add(t, new T.PlaneGeometry(0.19, 0.1), std('#ffffff', 0.9, { side: T.DoubleSide, map: picture(380, 200, (g, w, h) => { g.fillStyle = '#ffd21f'; g.fillRect(0, 0, w, h); g.fillStyle = '#241a12'; g.textAlign = 'center'; g.font = `700 60px ${FONT}`; g.fillText('HAMSTER', w / 2, 80); g.font = '700 50px Kalam,"Bradley Hand",cursive'; g.fillText('(was)', w / 2, 150); }) }), -0.28, 0.4, 0.168, false); gone.rotation.z = 0.05;
    add(t, new T.SphereGeometry(0.065, 20, 14), std('#35b487', 0.4), 0.38, 0.29, 0.05); for (const k of [-1, 1]) for (const q of [-1, 1]) add(t, new T.SphereGeometry(0.026, 12, 9), cream, 0.66 + k * 0.085, 0.255, 0.08 + q * 0.02); cyl(t, 0.018, 0.018, 0.17, cream, 0.66, 0.255, 0.08, 10).rotation.z = Math.PI / 2;
    this.petBlock = { x: 0, z: 0, w: 0, d: 0 }; this.blocks.push(this.petBlock); return C.weld(t, [own, tank, f]);
  }

  // The glass case. It stands by the window until the tunnel is long enough, and then behind the pet shop.
  showcase() { this.cabinet = new C.Cabinet(this.scene); const g = this.cabinet.g, { wide, deep } = this.cabinet; g.rotation.y = -Math.PI / 2; g.position.set(ROOM.x - deep / 2 - 0.03, 0, 4.03); this.caseHome = g.position.clone(); this.deeper = false; this.caseWait = 0; this.caseBlock = { x: 0, z: 0, w: deep / 2 + 0.03, d: wide / 2 + 0.03 }; this.blocks.push(this.caseBlock); }
  behind(z = this.pets.position.z) { return z + 1.79; } // where the case goes when the pet shop is at z
  carry() { const g = this.cabinet.g.position; this.deeper = true; g.z = this.behind(); g.x = this.beside(g.z); }
  beside(z) { return this.lane(z, 0.7) - this.off(z) - 0.02; }

  sign(m) { // stencilled on the tunnel wall, one a metre at first
    const say = { 3: 'mind the dog', 7: 'still paint', 12: 'nice', 20: 'who did this', 40: 'warmer', 70: 'halfway lol', 100: 'hello?', 150: 'ok NOW halfway', 200: 'keep going', 250: 'why', 299: 'shh' }[m], t = picture(512, 320, (g, w, h) => { g.fillStyle = '#fff8ea'; g.textAlign = 'center'; g.font = '700 200px "Stardos Stencil", serif'; g.fillText(`${m} m`, w / 2 + 12, 196); g.fillRect(6, 18, 12, h - 36); if (say) { g.font = '700 58px Kalam, cursive'; g.fillText(say, w / 2 + 12, 284); } g.globalCompositeOperation = 'destination-out'; for (let i = 0; i < 260; i++) { g.globalAlpha = rand(0.1, 0.7); g.beginPath(); g.arc(rand(0, w), rand(0, h), rand(0.6, 3.4), 0, 7); g.fill(); } });
    const o = add(this.scene, new T.PlaneGeometry(0.56, 0.35), std('#ffffff', 0.9, { map: t, transparent: true, depthWrite: false, polygonOffset: true, polygonOffsetFactor: -1 }), 0, 0, 0, false); C.within(o.material); o.rotation.y = Math.PI / 2; this.hang(o, m); return o; }

  drawCard(card, sim, hover) {
    const { id, u, tex } = card.userData, g = tex.g, W = 448, H = 336, cost = sim.cost(id), done = cost === Infinity, can = sim.money >= cost, level = sim.levels[id], next = C.TOOLS[Math.min(C.TOOLS.length - 1, sim.owned + 1)];
    const visible = id === 'tool' ? true : level > 0 || u.show(sim); card.visible = visible; if (!visible) return;
    const tool = id === 'tool', was = tool ? C.power(sim.topForce) : u.at(level, sim), will = done ? '' : tool ? C.power(sim.nextForce) : u.at(level + 1, sim), label = tool ? 'Needle power' : u.label.call ? u.label() : u.label, key = [done, can, level, sim.owned, hover, label, was, will].join(); if (card.userData.key === key) return; card.userData.key = key;
    g.fillStyle = can || done ? '#fffdf8' : '#e6dcc9'; g.fillRect(0, 0, W, H); g.fillStyle = u.colour; g.fillRect(0, 0, W, 70); g.textBaseline = 'alphabetic'; g.textAlign = 'left'; g.fillStyle = '#ffffff'; g.font = `600 34px ${FONT}`; g.fillText(tool ? 'Next tool' : id === 'bucket' ? 'Carry it in' : level ? `Level ${level}` : 'New', 22, 47); if (tool && !done) { g.textAlign = 'right'; g.fillText(`${+(sim.nextForce / sim.topForce).toFixed(1)}x stronger`, W - 20, 47); g.textAlign = 'left'; }
    const fit = (text, x, y, big, wide, bold = 700) => { do g.font = `${bold} ${big}px ${FONT}`; while (g.measureText(text).width > wide && (big -= 2) > 20); g.fillText(text, x, y); return g.measureText(text).width; };
    g.fillStyle = '#241a12'; fit(tool ? next.name : u.title?.(Math.min(u.max, level + 1)) ?? u.name, 20, 129, 60, W - 40); g.fillStyle = '#5f4b36'; fit(label, 22, 169, 34, W - 44, 600);
    g.font = `700 58px ${FONT}`; const all = done ? was : `${was} → ${will}`, k = Math.min(1, (W - 44) / g.measureText(all).width); g.save(); g.translate(21, 224); g.scale(k, k); g.fillStyle = done ? '#241a12' : '#8a755b'; g.fillText(done ? was : `${was} →`, 0, 0); if (!done) { const x = g.measureText(`${was} → `).width; g.fillStyle = '#1d7a4c'; g.fillText(will, x, 0); } g.restore(); // what you have, and what you are buying
    const joke = done ? '' : tool ? next.blurb ?? '' : u.say[level % u.say.length], price = done ? 'Sold out' : C.money(cost); g.font = `700 50px ${FONT}`; const pw = g.measureText(price).width + 36; g.fillStyle = done ? '#e6dcc9' : can ? '#2b6fb3' : '#cdbd9f'; g.beginPath(); g.roundRect(W - pw - 18, H - 80, pw, 62, 8); g.fill(); g.fillStyle = can && !done ? '#fff' : '#4d3f31'; g.fillText(price, W - pw, H - 32);
    if (joke) { let big = 32, rows; do { g.font = `italic 600 ${big}px ${FONT}`; rows = ['']; for (const w of joke.split(' ')) { if (g.measureText(rows.at(-1) + w).width > W - pw - 58) rows.push(''); rows[rows.length - 1] += w + ' '; } } while (rows.length > 2 && (big -= 2) > 20); g.fillStyle = '#5f4b36'; rows.forEach((r, i, a) => g.fillText(r, 22, H - 26 - (a.length - 1 - i) * (big - 1))); }
    if (hover) { g.strokeStyle = can ? '#2b6fb3' : '#8a7a62'; g.lineWidth = 12; g.strokeRect(6, 6, W - 12, H - 12); } tex.needsUpdate = true;
  }

  update(dt, sim, hover, eye) {
    for (const c of this.cards) { this.drawCard(c, sim, hover === c); const z = c.userData.z + (hover === c ? 0.03 : 0); c.position.z += (z - c.position.z) * Math.min(1, dt * 16); }
    this.dog.update(dt, sim, eye, hover === this.dog.hit); this.outside.update(dt, sim, eye);
    this.dog.g.visible = !sim.fed || !!this.dog.load; this.away.visible = !this.dog.g.visible; this.t = (this.t ?? 0) + dt; this.fish.rotation.y = Math.sin(this.t * 0.7) * 1.4 + Math.sin(this.t * 0.31) * 1.2; this.fish.position.set(Math.sin(this.fish.rotation.y) * 0.035, 0.108 + Math.sin(this.t * 1.3) * 0.012, Math.cos(this.fish.rotation.y) * 0.035); this.fish.rotation.z = Math.sin(this.t * 6) * 0.06;
    { const g = this.cabinet.g.position, d = Math.hypot(eye.x - g.x, eye.z - g.z); this.cabinet.update(dt, sim, d < 5.5 && (!this.sees || this.sees(g))); }
    this.check = (this.check ?? 0) - dt; if (this.check <= 0) { this.check = 0.3; this.measure(sim); }
    const n = Math.max(0, Math.floor(((this.clear ?? 0) - 1.15) / 2) + 1); for (const f of this.frames) f.count = Math.min(f.instanceMatrix.count, n * (f.per ?? 1)); for (const g of this.signs) { if (!g.mesh && this.clear > g.m + 0.12) g.mesh = this.sign(g.m); if (g.mesh) g.mesh.visible = this.clear > g.m + 0.12; }
    // Both shops roll forward once the tunnel is clear, one along each side.
    const p = this.trolley.position, goal = this.goal, roll = q => { q.z += Math.sign(goal - q.z) * Math.min(Math.abs(goal - q.z), dt * Math.max(2.4, Math.abs(goal - q.z))); }; this.moving = false;
    if (goal === null) { p.copy(this.home); this.leave(); }
    else { if (p.x < -1.6 && p.z > 1.7) p.x = Math.min(-1.52, p.x + dt * 1.2); // clear the door jamb first
      else if (Math.abs(goal - p.z) > 0.02) { roll(p); this.moving = true; } if (p.z < 1.7) { const x = this.off(p.z) - this.lane(p.z, REAR); p.x += Math.max(-dt, Math.min(dt * 3, x - p.x)); }
      const q = this.pets.position; if (!this.inside) { this.petWait += dt; if (this.petWait > 30 || (this.sees && !this.sees(q) && !this.sees(this.spot.set(1.5, 0, goal)) && Math.hypot(eye.x - 1.5, eye.z - goal) > 1.6)) this.enter(); } // it does not like to be watched
      else { const x = this.lane(q.z, 0.95) - this.off(q.z); if (Math.abs(goal - q.z) > 0.02 && !(Math.abs(eye.x - q.x) < 0.6 && eye.z < q.z && eye.z > q.z - 1.9)) roll(q); q.x += Math.max(-dt * 3, Math.min(dt, x - q.x)); }
      const g = this.cabinet.g.position, to = this.behind(), far = to - g.z; if (!this.deeper) { if (this.inside && to < -1 && Math.abs(goal - q.z) < 0.1) { this.caseWait += dt; const x = this.beside(to); if (this.caseWait > 30 || (this.sees && !this.sees(g) && !this.sees(this.spot.set(x, 0, to)) && Math.hypot(eye.x - x, eye.z - to) > 1.3)) this.carry(); } }
      else { if (Math.abs(far) > 0.02 && !(Math.abs(eye.x - g.x) < 0.6 && eye.z < g.z && eye.z > g.z - 1.5)) g.z += Math.sign(far) * Math.min(Math.abs(far), dt * Math.max(2.4, Math.abs(far))); g.x += Math.max(-dt * 3, Math.min(dt, this.beside(g.z) - g.x)); } }
    const q = this.pets.position, b = this.petBlock; if (this.inside) Object.assign(b, { x: q.x, z: q.z - 0.175, w: 0.22, d: 1.125 }); else Object.assign(b, { x: q.x + 0.175, z: q.z, w: 1.125, d: 0.22 }); this.caseBlock.x = this.cabinet.g.position.x; this.caseBlock.z = this.cabinet.g.position.z;
  }
  spot = new T.Vector3();
  lane(z, back) { return WIDE / 2 * C.spanAt(Math.max(0, -z - back)); } // from the middle to the side of the tunnel, for something that reaches this far back
  off(z) { return 0.14 + 0.14 * C.spanAt(-z) ** 0.6; } // how far a shop stands from the side: the posts get thicker as the tunnel gets wider
  measure(sim) { let least = Infinity, all = Infinity; for (let y = 6; y < C.H; y += 24) for (let x = 6; x < C.W; x += 24) { const d = sim.depth[y * C.W + x]; if (d < all) all = d; if (x < 150 && d < least) least = d; } const free = C.deep(least); this.clear = C.deep(all); this.goal = free > 5.2 ? -(free - 3.3 - (C.span - 1) * 0.9) : null; }
  enter() { this.inside = true; const q = this.pets.position; q.z = this.goal; q.x = this.lane(q.z, 0.95) - this.off(q.z); this.pets.rotation.y = -Math.PI / 2; }
  leave() { this.inside = false; this.petWait = 0; this.pets.position.copy(this.petHome); this.pets.rotation.y = Math.PI; this.deeper = false; this.caseWait = 0; this.cabinet.g.position.copy(this.caseHome); }
  settle(sim) { this.measure(sim); const p = this.trolley.position; if (this.goal === null) { p.copy(this.home); this.leave(); return; } p.z = this.goal; p.x = this.off(p.z) - this.lane(p.z, REAR); this.enter(); if (this.behind() < -1) this.carry(); } // after loading: everything is already where it should be
};
}
