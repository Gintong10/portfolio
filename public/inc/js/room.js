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

C.Room = class Room {
  constructor(scene) { this.scene = scene; this.blocks = []; this.shell(); this.props(); C.weld(scene, [this.bulb]); this.trolley = this.makeTrolley(); this.lights(); }

  shell() {
    const s = this.scene, wall = std('#e6e3da', 0.92, { shadowSide: T.FrontSide }), white = std('#f4efe4', 0.7, { shadowSide: T.FrontSide }), { x: X, z: Z, y: Y } = ROOM, side = X - WIDE / 2;
    // wall being scraped: everything around the taped patch
    for (const k of [-1, 1]) { box(s, side + 0.57, Y + 0.6, 0.3, wall, k * (X - side / 2 + 0.315), Y / 2 + 0.3, -0.15); box(s, 0.03, Y + 0.6, 0.004, wall, k * (WIDE / 2 + 0.015), Y / 2 + 0.3, -0.002); }
    box(s, WIDE + 0.06, Y - TALL + 0.57, 0.3, wall, 0, (Y + TALL) / 2 + 0.315, -0.15); box(s, WIDE + 0.06, 0.03, 0.004, wall, 0, TALL + 0.015, -0.002); // thick so no sun leaks in, with a thin lip so it never shares a plane with the tunnel
    const tape = std('#2b6fb3', 0.85); for (const sx of [-1, 1]) box(s, 0.055, TALL + 0.09, 0.006, tape, sx * (WIDE / 2 + 0.026), TALL / 2 + 0.03, 0.003, false); box(s, WIDE + 0.2, 0.055, 0.006, tape, 0.02, TALL + 0.026, 0.005, false);
    box(s, 0.1, Y + 0.6, Z + 1, wall, -X - 0.05, Y / 2 + 0.3, Z / 2); box(s, X * 2 + 1, Y + 0.6, 0.1, wall, 0, Y / 2 + 0.3, Z + 0.05); box(s, X * 2 + 1.4, 0.5, Z + 1.4, std('#f7f5ef', 1, { shadowSide: T.FrontSide }), 0, Y + 0.25, Z / 2);
    // right wall with a window
    const [z0, z1, y0, y1] = [1.15, 2.75, 0.95, 2.3]; this.window = { z: (z0 + z1) / 2, y: (y0 + y1) / 2 };
    box(s, 0.1, Y + 0.6, z0 + 0.5, wall, X + 0.05, Y / 2 + 0.3, z0 / 2 - 0.25); box(s, 0.1, Y + 0.6, Z - z1 + 0.5, wall, X + 0.05, Y / 2 + 0.3, (Z + z1) / 2 + 0.25); box(s, 0.1, y0, z1 - z0, wall, X + 0.05, y0 / 2, (z0 + z1) / 2); box(s, 0.1, Y - y1 + 0.6, z1 - z0, wall, X + 0.05, (Y + y1) / 2 + 0.3, (z0 + z1) / 2);
    const zc = (z0 + z1) / 2, yc = (y0 + y1) / 2; box(s, 0.05, y1 - y0, 0.04, white, X, yc, zc); box(s, 0.05, 0.04, z1 - z0, white, X, yc, zc);
    for (const z of [z0, z1]) box(s, 0.06, y1 - y0 + 0.16, 0.08, white, X - 0.02, yc, z); for (const y of [y0, y1]) box(s, 0.06, 0.08, z1 - z0 + 0.16, white, X - 0.02, y, zc); box(s, 0.16, 0.04, z1 - z0 + 0.26, white, X - 0.06, y0 - 0.05, zc);
    const sky = new T.Mesh(new T.PlaneGeometry(5, 4), new T.MeshBasicMaterial({ map: picture(512, 400, (g, w, h) => { const k = g.createLinearGradient(0, 0, 0, h); k.addColorStop(0, '#7fb6e6'); k.addColorStop(1, '#fbe9c8'); g.fillStyle = k; g.fillRect(0, 0, w, h);
      for (let i = 0; i < 9; i++) { const x = i * 62 - 10, t = 190 + (i * 53) % 90; g.fillStyle = ['#8d6a5c', '#a98272', '#6f6473'][i % 3]; g.fillRect(x, t, 58, h); g.fillStyle = '#ffe9a8'; for (let r = 0; r < 6; r++) for (let c = 0; c < 3; c++) if ((i * 7 + r * 3 + c) % 4 === 0) g.fillRect(x + 9 + c * 16, t + 14 + r * 26, 8, 13); } }) }));
    sky.rotation.y = -Math.PI / 2; sky.position.set(X + 1.6, 1.7, zc); s.add(sky);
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
    // sad mattress
    box(s, 1.0, 0.2, 1.95, std('#e4ddd0', 0.95), -2.12, 0.1, 4.35); box(s, 1.03, 0.07, 1.2, std('#46597a', 1), -2.12, 0.22, 4.7); box(s, 0.62, 0.12, 0.36, std('#f4f0e6', 1), -2.12, 0.26, 3.62).rotation.y = 0.12; block(-2.12, 4.35, 1.05, 2);
    // moving boxes
    const card = t => std('#ffffff', 0.95, { map: picture(256, 256, (g, w, h) => { g.fillStyle = '#b98a58'; g.fillRect(0, 0, w, h); g.fillStyle = '#d9c08f'; g.fillRect(0, 108, w, 34); g.fillStyle = '#3a2513'; g.font = `700 44px ${FONT}`; g.textAlign = 'center'; g.fillText(t, w / 2, 84); }) });
    box(s, 0.52, 0.44, 0.44, card('KITCHEN'), 2.3, 0.22, 4.7).rotation.y = 0.15; box(s, 0.42, 0.36, 0.4, card('MISC'), 2.32, 0.62, 4.72).rotation.y = -0.2; box(s, 0.46, 0.4, 0.42, card('MISC 2'), 2.28, 0.2, 4.12).rotation.y = -0.1; block(2.3, 4.45, 0.7, 1.1);
    // radiator
    const rad = std('#e6e0d2', 0.5); for (let i = 0; i < 11; i++) box(s, 0.09, 0.56, 0.075, rad, 2.6, 0.38, 1.45 + i * 0.1); block(2.6, 1.95, 0.25, 1.2);
    // bulb
    cyl(s, 0.006, 0.006, 0.62, std('#222'), 0.2, ROOM.y - 0.31, 2.7, 6); cyl(s, 0.022, 0.028, 0.07, std('#2a2623'), 0.2, ROOM.y - 0.64, 2.7, 12); this.bulb = add(s, new T.SphereGeometry(0.05, 20, 14), new T.MeshBasicMaterial({ color: '#fff0c4' }), 0.2, ROOM.y - 0.71, 2.7, false);
    // The tunnel. Every two metres somebody has propped up the ceiling and hung a lamp.
    const many = (geo, mat, n, at) => { const o = new T.InstancedMesh(geo, mat, n), m = new T.Matrix4(); for (let i = 0; i < n; i++) o.setMatrixAt(i, at(m, i)); o.count = 0; o.frustumCulled = false; o.castShadow = o.receiveShadow = true; s.add(o); return o; }, wood = std('#ffffff', 0.85, { map: picture(64, 512, (g, w, h) => { g.fillStyle = '#a9743f'; g.fillRect(0, 0, w, h); for (let i = 0; i < 46; i++) { g.strokeStyle = i % 2 ? '#8f5d2e88' : '#c28c5288'; g.lineWidth = rand(0.6, 2.4); const x = rand(0, w); g.beginPath(); g.moveTo(x, 0); g.bezierCurveTo(x + rand(-7, 7), h * 0.3, x + rand(-7, 7), h * 0.7, x + rand(-5, 5), h); g.stroke(); } g.fillStyle = '#5d3a1b'; for (let i = 0; i < 3; i++) { g.beginPath(); g.ellipse(rand(12, 52), rand(30, h - 30), 5, 9, 0, 0, 7); g.fill(); } }) }), z = i => -0.8 - i * 2;
    this.frames = [many(new T.BoxGeometry(0.1, TALL - 0.1, 0.12), wood, 100, (m, i) => m.makeRotationZ((i * 37 % 9 - 4) * 0.004).setPosition((i % 2 ? 1 : -1) * (WIDE / 2 - 0.05), TALL / 2 - 0.05, z(i >> 1))), many(new T.BoxGeometry(0.11, WIDE, 0.13), wood, 50, (m, i) => m.makeRotationZ(Math.PI / 2 + (i * 53 % 7 - 3) * 0.003).setPosition(0, TALL - 0.055, z(i)))]; this.frames[0].per = 2;
    this.string = many(new T.SphereGeometry(0.04, 14, 10), new T.MeshBasicMaterial({ color: '#ffe3a0' }), 50, (m, i) => m.makeTranslation(WIDE / 2 - 0.42, TALL - 0.24, z(i))); this.string.castShadow = false; const cord = many(new T.CylinderGeometry(0.005, 0.005, 0.12, 6), std('#241a12'), 50, (m, i) => m.makeTranslation(WIDE / 2 - 0.42, TALL - 0.16, z(i))); this.frames.push(cord, this.string);
    // A tape measure that starts at the wall. It was not this long when it was new.
    const tape = picture(1024, 128, (g, w, h) => { g.fillStyle = '#ffd21f'; g.fillRect(0, 0, w, h); g.fillStyle = '#1c1712'; for (let i = 0; i < 100; i++) g.fillRect(i * w / 100, 0, i % 10 ? 1.6 : 4, i % 10 === 0 ? h : i % 5 ? 22 : 40); g.textAlign = 'left'; g.font = `700 68px ${FONT}`; for (let i = 1; i < 10; i++) g.fillText(i * 10, i * w / 10 + 9, 112); g.fillStyle = '#d8322a'; g.fillRect(0, 0, 14, h); }); tape.wrapS = T.RepeatWrapping; tape.repeat.set(100.5, 1);
    const line = add(s, new T.PlaneGeometry(100.5, 0.12), std('#ffffff', 0.5, { map: tape }), WIDE / 2 - 0.13, 0.017, -50.25, false); line.rotation.set(-Math.PI / 2, 0, Math.PI / 2); const roll = new T.Group(); roll.position.set(WIDE / 2 - 0.13, 0, 0.09); s.add(roll); cyl(roll, 0.085, 0.085, 0.13, std('#2a2724', 0.45), 0, 0.087, 0, 28).rotation.z = Math.PI / 2; cyl(roll, 0.06, 0.06, 0.136, std('#ffd21f', 0.5), 0, 0.087, 0, 28).rotation.z = Math.PI / 2;
    this.signs = [...Array.from({ length: 10 }, (_, i) => i + 1), 12, 15, ...Array.from({ length: 17 }, (_, i) => 20 + i * 5 - (i === 16 ? 1 : 0))].map(m => ({ m })); // painted on when the wall gets there
  }

  lights() {
    const s = this.scene, sun = this.sun = new T.DirectionalLight('#ffdfae', 3.4), w = this.window; sun.position.set(ROOM.x + 2.6, w.y + 1.55, w.z + 3.3); sun.target.position.set(ROOM.x, w.y, w.z); s.add(sun, sun.target); sun.castShadow = true; sun.shadow.mapSize.set(2048, 2048); sun.shadow.bias = -0.0006; sun.shadow.normalBias = 0.012; Object.assign(sun.shadow.camera, { left: -4, right: 4, top: 4, bottom: -4, near: 0.5, far: 14 });
    this.hemi = new T.HemisphereLight('#fbfbff', '#f0e6d8', 2.9); s.add(this.hemi); const bulb = new T.PointLight('#ffdc9e', 1.6, 9, 1.4); bulb.position.set(0.2, 1.95, 2.7); s.add(bulb);
  }

  // ---- shop
  makeTrolley() {
    const t = new T.Group(); t.rotation.y = Math.PI / 2; t.position.set(-2.42, 0, 2.55); this.scene.add(t); this.home = t.position.clone();
    const steel = std('#5a4632', 0.6), metal = std('#9aa4a8', 0.35, { metalness: 0.7 }), rubber = std('#1d1b1a', 0.9);
    box(t, 2.75, 0.06, 0.42, steel, 0.3, 0.2, 0); box(t, 2.75, 0.05, 0.42, steel, 0.3, 0.8, 0); for (const x of [-1.03, 1.63]) for (const z of [-0.17, 0.17]) { box(t, 0.05, 0.72, 0.05, steel, x, 0.46, z); const w = cyl(t, 0.075, 0.075, 0.04, rubber, x, 0.09, z); w.rotation.x = Math.PI / 2; }
    const peg = picture(1024, 612, (g, w, h) => { g.fillStyle = '#c69a66'; g.fillRect(0, 0, w, h); for (let y = 13; y < h; y += 26) for (let x = 13; x < w; x += 26) { g.fillStyle = '#e0bb88'; g.beginPath(); g.arc(x + 1, y + 1.4, 4.4, 0, 7); g.fill(); g.fillStyle = '#42280f'; g.beginPath(); g.arc(x, y, 3.8, 0, 7); g.fill(); } });
    box(t, 2.2, 1.32, 0.03, steel, 0, 1.492, -0.15); add(t, new T.PlaneGeometry(2.17, 1.29), std('#ffffff', 0.85, { map: peg }), 0, 1.492, -0.13, false);
    // cards
    this.cards = [{ id: 'tool', colour: '#2b6fb3' }, ...C.UPGRADES].map((u, i) => {
      const tex = picture(448, 336, () => {}), m = add(t, new T.PlaneGeometry(0.418, 0.3135), std('#ffffff', 0.75, { map: tex, emissive: '#ffffff', emissiveMap: tex, emissiveIntensity: 0.1 }), -0.858 + (i % 5) * 0.429, 1.97 - (i / 5 | 0) * 0.3195, -0.1, true); m.userData = { id: u.id, u, tex, z: -0.1 }; return m; });
    // small loose things on the shelf
    [['#2b6fb3', -0.85], ['#c4674c', -0.66]].forEach(([c, x]) => { const r = add(t, new T.TorusGeometry(0.045, 0.02, 10, 22), std(c, 0.7), x, 0.845, 0.08); r.rotation.x = Math.PI / 2; }); cyl(t, 0.04, 0.034, 0.1, std('#f4f0e6', 0.4), 0.72, 0.875, 0.06); box(t, 0.5, 0.26, 0.3, std('#8c3b22', 0.7), -0.6, 0.36, 0);
    const r = this.radio = new T.Group(); r.position.set(0.32, 0.225, 0.06); r.visible = false; t.add(r); box(r, 0.46, 0.2, 0.12, std('#c9ced2', 0.35, { metalness: 0.4 }), 0, 0.1, 0); box(r, 0.2, 0.05, 0.004, std('#1b1d20', 0.4), 0, 0.15, 0.062); this.cones = [-1, 1].map(k => { cyl(r, 0.07, 0.07, 0.008, std('#26292d', 0.6), k * 0.15, 0.085, 0.062, 28).rotation.x = Math.PI / 2; const c = cyl(r, 0.05, 0.03, 0.014, std('#5a6066', 0.5), k * 0.15, 0.085, 0.068, 24); c.rotation.x = Math.PI / 2; return c; }); this.bars = Array.from({ length: 9 }, (_, i) => box(r, 0.014, 0.034, 0.003, new T.MeshBasicMaterial({ color: i < 5 ? '#4be08a' : i < 7 ? '#ffd21f' : '#ff4a36' }), -0.076 + i * 0.019, 0.15, 0.065, false)); const ear = add(r, new T.TorusGeometry(0.16, 0.009, 8, 26, Math.PI), metal, 0, 0.2, 0); ear.scale.y = 0.42; cyl(r, 0.0025, 0.0025, 0.3, metal, 0.19, 0.33, -0.03, 6).rotation.z = -0.4;
    this.dog = new C.Dog(); this.dog.g.position.set(1.36, 0.825, 0); t.add(this.dog.g);
    // clamp lamp
    box(t, 0.025, 0.1, 0.025, metal, -0.2, 2.18, -0.12); const shade = cyl(t, 0.045, 0.1, 0.12, std('#d9a22b', 0.5, { side: T.DoubleSide }), -0.2, 2.215, -0.02, 20, true); shade.rotation.x = -0.5; this.lamp = new T.PointLight('#ffe6bd', 0.75, 8, 1.2); this.lamp.position.set(0.1, 2.1, 0.95); t.add(this.lamp);
    return C.weld(t, [this.cards, this.radio, this.cones, this.bars, this.dog.g]);
  }

  sign(m) { // stencilled on the tunnel wall, one a metre at first
    const say = { 3: 'mind the dog', 7: 'still paint', 12: 'nice', 20: 'who did this', 35: 'warmer', 50: 'halfway lol', 65: 'hello?', 80: 'keep going', 95: 'shh' }[m], t = picture(512, 320, (g, w, h) => { g.fillStyle = '#fff8ea'; g.textAlign = 'center'; g.font = '700 200px "Stardos Stencil", serif'; g.fillText(`${m} m`, w / 2 + 12, 196); g.fillRect(6, 18, 12, h - 36); if (say) { g.font = '700 58px Kalam, cursive'; g.fillText(say, w / 2 + 12, 284); } g.globalCompositeOperation = 'destination-out'; for (let i = 0; i < 260; i++) { g.globalAlpha = rand(0.1, 0.7); g.beginPath(); g.arc(rand(0, w), rand(0, h), rand(0.6, 3.4), 0, 7); g.fill(); } });
    const o = add(this.scene, new T.PlaneGeometry(0.56, 0.35), std('#ffffff', 0.9, { map: t, transparent: true, depthWrite: false, polygonOffset: true, polygonOffsetFactor: -1 }), -WIDE / 2 + 0.004, 1.42, -m - 0.28 + 0.02, false); o.rotation.y = Math.PI / 2; return o; }

  drawCard(card, sim, hover) {
    const { id, u, tex } = card.userData, g = tex.g, W = 448, H = 336, cost = sim.cost(id), done = cost === Infinity, can = sim.money >= cost, level = sim.levels[id], next = C.TOOLS[Math.min(C.TOOLS.length - 1, sim.tool + 1)];
    const visible = id === 'tool' ? true : level > 0 || u.show(sim), key = [visible, done, can, level, sim.tool, hover, C.key?.('throw'), C.key?.('radio')].join(); card.visible = visible; if (card.userData.key === key) return; card.userData.key = key;
    g.fillStyle = can || done ? '#fffdf8' : '#e6dcc9'; g.fillRect(0, 0, W, H); g.fillStyle = u.colour; g.fillRect(0, 0, W, 78); g.textBaseline = 'alphabetic'; g.textAlign = 'left'; g.fillStyle = '#ffffff'; g.font = `600 34px ${FONT}`; g.fillText(id === 'tool' ? 'Next tool' : id === 'bucket' ? 'Carry it in' : level ? `Level ${level}` : 'New', 22, 51); if (id === 'tool') { g.textAlign = 'right'; g.fillText(`${C.short(C.needles(C.TOOLS.indexOf(next)))} needles`, W - 20, 51); g.textAlign = 'left'; }
    g.fillStyle = '#241a12'; const name = id === 'tool' ? next.name : u.title?.(Math.min(u.max, level + 1)) ?? u.name; g.font = `700 ${name.length > 14 ? 54 : id === 'tool' ? 66 : 60}px ${FONT}`; g.fillText(name, 20, 143); g.font = `600 40px ${FONT}`; g.fillStyle = '#403325';
    let line = '', y = 192; for (const w of (id === 'tool' ? next.blurb : u.text(done ? level : level + 1)).split(' ')) { if (g.measureText(line + w).width > W - 44) { g.fillText(line, 22, y); y += 42; line = ''; } line += w + ' '; } g.fillText(line, 22, y); const joke = id === 'tool' || done ? '' : u.say[level % u.say.length];
    const price = done ? 'Sold out' : C.money(cost); g.font = `700 50px ${FONT}`; const pw = g.measureText(price).width + 36; g.fillStyle = done ? '#e6dcc9' : can ? '#2b6fb3' : '#cdbd9f'; g.beginPath(); g.roundRect(W - pw - 18, H - 80, pw, 62, 8); g.fill(); g.fillStyle = can && !done ? '#fff' : '#4d3f31'; g.fillText(price, W - pw, H - 32);
    if (joke) { g.font = `italic 600 33px ${FONT}`; g.fillStyle = '#5f4b36'; const rows = ['']; for (const w of joke.split(' ')) { if (g.measureText(rows.at(-1) + w).width > W - pw - 58) rows.push(''); rows[rows.length - 1] += w + ' '; } rows.slice(0, 3).forEach((r, i, a) => g.fillText(r, 22, H - 26 - (a.length - 1 - i) * 31)); }
    if (hover) { g.strokeStyle = can ? '#2b6fb3' : '#8a7a62'; g.lineWidth = 12; g.strokeRect(6, 6, W - 12, H - 12); } tex.needsUpdate = true;
  }

  update(dt, sim, hover, eye) {
    for (const c of this.cards) { this.drawCard(c, sim, hover === c); const z = c.userData.z + (hover === c ? 0.03 : 0); c.position.z += (z - c.position.z) * Math.min(1, dt * 16); }
    this.dog.update(dt, sim, eye, hover === this.dog.hit);
    // Roll forward once the left side of the tunnel is clear.
    this.check = (this.check ?? 0) - dt; if (this.check <= 0) { this.check = 0.3; let least = Infinity, all = Infinity; for (let y = 6; y < C.H; y += 24) for (let x = 6; x < C.W; x += 24) { const d = sim.depth[y * C.W + x]; if (d < all) all = d; if (x < 150 && d < least) least = d; }
      const free = C.deep(least); this.clear = C.deep(all); this.goal = free > 5.2 ? -(free - 3.3) : null; }
    const n = Math.max(0, Math.floor(((this.clear ?? 0) - 1.15) / 2) + 1); for (const f of this.frames) f.count = Math.min(f.instanceMatrix.count, n * (f.per ?? 1)); for (const g of this.signs) { if (!g.mesh && this.clear > g.m + 0.12) g.mesh = this.sign(g.m); if (g.mesh) g.mesh.visible = this.clear > g.m + 0.12; }
    const p = this.trolley.position, tx = this.goal === null ? this.home.x : -1.52, tz = this.goal ?? this.home.z; this.moving = false;
    if (this.goal !== null && p.x < -1.6 && p.z > 1.7) p.x = Math.min(-1.52, p.x + dt * 1.2); // clear the door jamb first
    else if (Math.abs(tz - p.z) > 0.02) { p.z += Math.sign(tz - p.z) * Math.min(Math.abs(tz - p.z), dt * Math.max(2.4, Math.abs(tz - p.z))); this.moving = true; } else p.x = tx;
  }
};
}
