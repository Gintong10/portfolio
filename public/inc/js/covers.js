// The pictures hidden in the wall. Each is drawn when its era is about to start.
{
const C = (globalThis.Coats ??= {});
const CW = 1280, CH = 800, TAU = Math.PI * 2;
C.CW = CW; C.CH = CH;
const HAND = 'Kalam,"Bradley Hand","Segoe Print",cursive';
const SERIF = 'Gelasio,Georgia,"Times New Roman",serif';

let g, seed;
const rnd = () => ((seed = (Math.imul(seed, 1664525) + 1013904223) >>> 0) / 4294967296);
const range = (a, b) => a + rnd() * (b - a);
const fill = (c, x = 0, y = 0, w = CW, h = CH) => { g.fillStyle = c; g.fillRect(x, y, w, h); };
const blob = (x, y, rx, ry = rx, rot = 0) => { g.beginPath(); g.ellipse(x, y, rx, ry, rot, 0, TAU); };
const at = (x, y, rot, scale, draw) => { g.save(); g.translate(x, y); g.rotate(rot); g.scale(scale, scale); draw(); g.restore(); };
const line = (pts, c, w) => {
  g.strokeStyle = c; g.lineWidth = w; g.lineCap = g.lineJoin = 'round';
  g.beginPath(); pts.forEach(([x, y], i) => (i ? g.lineTo(x, y) : g.moveTo(x, y))); g.stroke();
};
const words = (t, x, y, size, c, font = HAND, align = 'left', weight = '') => {
  g.fillStyle = c; g.font = `${weight} ${size}px ${font}`; g.textAlign = align; g.textBaseline = 'alphabetic'; g.fillText(t, x, y);
};
const wear = (n, c, max) => { for (let i = 0; i < n; i++) { g.fillStyle = c; g.globalAlpha = range(0.02, 0.09); blob(range(0, CW), range(0, CH), range(10, max), range(8, max)); g.fill(); } g.globalAlpha = 1; };
// A shape that has been painted over: same colour, just a lit edge and a shaded edge.
const bump = (path, base, depth = 3) => {
  g.save(); g.shadowColor = 'rgba(40,36,28,.5)'; g.shadowBlur = depth * 3; g.shadowOffsetX = depth; g.shadowOffsetY = depth * 1.4;
  g.fillStyle = base; path(); g.fill(); g.restore();
  g.strokeStyle = 'rgba(255,255,255,.75)'; g.lineWidth = 1.5; path(); g.stroke();
};
const box = (x, y, w, h, r) => () => { g.beginPath(); g.roundRect(x, y, w, h, r); };

function rental() {
  const base = '#f4f1e8'; fill(base);
  for (let i = 0; i < 5000; i++) { g.fillStyle = i % 2 ? 'rgba(255,255,255,.25)' : 'rgba(120,110,90,.035)'; blob(range(0, CW), range(0, CH), range(1, 5)); g.fill(); }
  const outlet = (x, y) => { // the outlet, painted shut
    bump(box(x, y, 78, 122, 9), base, 4);
    for (const oy of [16, 66]) { bump(box(x + 18, y + oy, 42, 40, 14), base, 2);
      g.fillStyle = 'rgba(70,62,50,.45)'; g.fillRect(x + 30, y + oy + 11, 4, 12); g.fillRect(x + 44, y + oy + 11, 4, 12); }
    bump(box(x + 52, y + 118, 7, 34, 3.5), base, 2); // a dried drip
  };
  outlet(980, 610); outlet(190, 625);
  bump(box(1090, 300, 74, 118, 8), base, 4); bump(box(1118, 338, 18, 40, 4), base, 3); // light switch
  bump(box(600, 170, 26, 60, 12), base, 3); bump(() => blob(613, 222, 8), base, 2);     // sad adhesive hook
  for (const [x, y] of [[330, 210], [460, 205], [780, 240], [850, 420], [250, 400]]) bump(() => blob(x, y, 6), base, 2); // filled nail holes
  at(720, 520, 0.5, 1, () => { // a moth that did not move in time
    bump(() => blob(-13, 0, 15, 9, 0.5), base, 2); bump(() => blob(13, 0, 15, 9, -0.5), base, 2); bump(() => blob(0, 0, 4, 13), base, 2);
  });
  line([[40, 90], [180, 84], [300, 96], [380, 92]], 'rgba(90,80,64,.18)', 2);
}

function bedroom() {
  fill('#8b78c9'); fill('#7b67bd', 0, 560, CW, 240);
  const shapes = ['#ffd84d', '#ff6fa1', '#46d3c4', '#ffffff', '#2f2a56'];
  for (let i = 0; i < 46; i++) { // squiggles and shapes from a 90s cup
    const c = shapes[i % 5]; const x = (i % 9) * 150 + range(0, 90), y = (i / 9 | 0) * 145 + range(20, 110);
    if (x > 60 && x < 350 && y > 40 || x > 200 && x < 1070 && y > 50 && y < 240 || x > 480 && x < 860 && y > 380 && y < 520) continue; // keep the writing readable
    at(x, y, range(0, TAU), range(0.8, 1.3), () => {
      if (i % 4 === 0) line([[-28, 0], [-14, -14], [0, 0], [14, -14], [28, 0]], c, 7);
      else if (i % 4 === 1) { g.fillStyle = c; g.beginPath(); g.moveTo(0, -17); g.lineTo(16, 12); g.lineTo(-16, 12); g.fill(); }
      else if (i % 4 === 2) { g.strokeStyle = c; g.lineWidth = 6; blob(0, 0, 13); g.stroke(); }
      else { g.fillStyle = c; for (let k = 0; k < 6; k++) { blob((k % 3) * 11 - 11, (k / 3 | 0) * 11, 3.2); g.fill(); } }
    });
  }
  fill('#f4efe2', 96, 60, 104, 700); // height chart
  for (let i = 0; i <= 34; i++) fill('#4a3f7a', 96, 740 - i * 19, i % 5 ? 20 : 44, 3);
  [['4', 640], ['5', 585], ['6', 532], ['7', 486], ['8', 440], ['9', 398], ['10', 352], ['11', 300]].forEach(([age, y], i) => {
    line([[112, y], [192, y + 1]], '#d2336a', 4); words(`age ${age}`, 214, y + 9, 27, i === 7 ? '#ffffff' : '#fff6d0'); });
  at(700, 150, -0.03, 1, () => { words("MAYA'S ROOM", 0, 0, 92, '#2f2a56', HAND, 'center', 'bold'); words("MAYA'S ROOM", -5, -6, 92, '#ffd84d', HAND, 'center', 'bold'); words('no brothers (this means you Dan)', 0, 48, 31, '#ffffff', HAND, 'center'); });
  at(990, 470, 0.045, 1, () => { // band poster
    fill('rgba(30,20,60,.35)', -118, -158, 250, 336); fill('#1d1830', -125, -168, 250, 336); fill('#ff6fa1', -125, 40, 250, 128);
    g.fillStyle = '#ffd84d'; blob(0, -40, 74); g.fill(); words('DAMP', 0, -21, 50, '#1d1830', 'Anton,Impact,"Arial Black",sans-serif', 'center'); words('WALLS', 0, 104, 66, '#1d1830', 'Anton,Impact,"Arial Black",sans-serif', 'center'); words('LIVE 1994', 0, 146, 28, '#1d1830', 'Anton,Impact,"Arial Black",sans-serif', 'center');
    for (const [x, y] of [[-112, -160], [112, -160], [-112, 158], [112, 158]]) { g.fillStyle = 'rgba(255,250,220,.8)'; at(x, y, 0.7, 1, () => g.fillRect(-18, -8, 36, 16)); }
  });
  for (let i = 0; i < 22; i++) at(i % 2 ? range(330, 1240) : range(1090, 1250), i % 2 ? range(14, 62) : range(40, 290), range(0, 1), range(0.6, 1.2), () => { // glow stars
    g.fillStyle = '#e4ffb8'; g.beginPath(); for (let k = 0; k < 10; k++) { const r = k % 2 ? 6 : 15, a = k * TAU / 10; g.lineTo(Math.cos(a) * r, Math.sin(a) * r); } g.fill(); });
  at(520, 440, -0.08, 1, () => { words('D+', 0, 0, 40, '#fff'); words('math is a conspiracy', 0, 44, 32, '#fff6d0'); });
}

function flowers() {
  fill('#f0d9a4');
  const flower = (x, y, s, [a, b, c, d]) => at(x, y, 0.2, s, () => {
    for (const [r, n, col, w] of [[78, 8, a, 40], [54, 8, b, 29], [32, 8, c, 18]]) { g.fillStyle = col; for (let i = 0; i < n; i++) { const t = i * TAU / n; blob(Math.cos(t) * r * 0.72, Math.sin(t) * r * 0.72, w, w * 0.72, t); g.fill(); } }
    g.fillStyle = d; blob(0, 0, 17); g.fill();
  });
  const sets = [['#c9541e', '#e98a2b', '#f7d27a', '#6b3a1c'], ['#6b3a1c', '#c9541e', '#f0a63a', '#fff0c9'], ['#77853a', '#b0b24a', '#f3dc92', '#c9541e']];
  for (let c = 0; c < 8; c++) for (let r = -1; r < 6; r++) {
    const x = 60 + c * 176, y = 70 + r * 176 + (c % 2) * 88;
    line([[x, y + 60], [x + 8, y + 176]], '#77853a', 9);
    for (const s of [-1, 1]) { g.fillStyle = '#77853a'; blob(x + 6 + s * 24, y + 122, 25, 10, s * -0.6); g.fill(); }
    flower(x, y, 1, sets[(c + r + 30) % 3]);
  }
  g.save(); g.globalAlpha = 0.5; g.fillStyle = '#fff1c4'; // the ghost of a sunburst clock
  at(860, 300, 0, 1, () => { blob(0, 0, 74); g.fill(); for (let i = 0; i < 16; i++) { g.save(); g.rotate(i * TAU / 16); g.beginPath(); g.moveTo(-9, 70); g.lineTo(0, i % 2 ? 125 : 160); g.lineTo(9, 70); g.fill(); g.restore(); } }); g.restore();
  at(236, 640, -0.1, 1, () => { g.fillStyle = '#f0d9a4'; blob(0, 0, 92, 46); g.fill(); words('G + L', 0, 10, 46, '#6b3a1c', HAND, 'center', 'bold'); words('Aug 1973', 0, 36, 22, '#6b3a1c', HAND, 'center'); });
}

function blackout() {
  fill('#aebb98'); fill('#5a6a4e', 0, 520, CW, 280); fill('#2c352a', 0, 512, CW, 12);
  wear(60, '#3d4736', 120);
  const stencil = '"Stardos Stencil",Stencil,Impact,sans-serif';
  words('BLACKOUT 9.40', 84, 154, 92, '#2c352a', stencil); words('CURTAINS FIRST. THEN THE LAMP.', 88, 204, 31, '#2c352a', stencil);
  let n = 0; // tally marks
  for (let r = 0; r < 5; r++) for (let c = 0; c < 13; c++) {
    const x = 88 + c * 58, y = 262 + r * 48, last = r === 4; if (last && c > 4) break;
    const k = last && c === 4 ? 3 : 4;
    for (let i = 0; i < k; i++) { line([[x + i * 9 + range(-1, 1), y], [x + i * 9 + range(-2, 2), y + 32]], '#33402f', 3.4); n++; }
    if (k === 4) { line([[x - 6, y + 25], [x + 34, y + 7]], '#33402f', 3.4); n++; }
  }
  const swallow = (x, y, s, r) => at(x, y, r, s, () => { g.fillStyle = '#26333c';
    g.beginPath(); g.moveTo(66, -4); g.quadraticCurveTo(38, -20, 12, -12); g.quadraticCurveTo(-20, -72, -86, -92); g.quadraticCurveTo(-46, -40, -30, -4);
    g.quadraticCurveTo(-60, 4, -112, -8); g.quadraticCurveTo(-72, 10, -108, 30); g.quadraticCurveTo(-50, 24, -14, 16); g.quadraticCurveTo(-6, 58, -30, 96); g.quadraticCurveTo(28, 52, 32, 10); g.quadraticCurveTo(54, 8, 66, -4); g.fill();
    g.fillStyle = '#b4532f'; blob(44, 0, 11, 7); g.fill(); });
  swallow(1010, 170, 1, -0.35); swallow(1150, 300, 0.72, -0.25); swallow(950, 350, 0.55, -0.3);
  words('Home by spring, he said.', 700, 640, 52, '#dfe3c8', HAND); words('He did not say which.', 760, 700, 40, '#dfe3c8', HAND);
  at(330, 660, -0.05, 1, () => { fill('rgba(20,26,18,.4)', -166, -82, 340, 176); fill('#e4d6ae', -172, -90, 340, 176); words('TELEGRAM', 0, -52, 30, '#4a3a22', SERIF, 'center', 'bold'); fill('#4a3a22', -150, -40, 296, 2);
    words('TRAIN DELAYED STOP', -148, -4, 23, '#4a3a22', 'Courier New,monospace'); words('KEEP THE LAMP OFF STOP', -148, 28, 21, '#4a3a22', 'Courier New,monospace'); words('LEAVE THE DOOR STOP', -148, 60, 23, '#4a3a22', 'Courier New,monospace'); });
}

function victorian() {
  fill('#1d4a3b');
  const motif = (x, y) => at(x, y, 0, 1, () => {
    for (const s of [-1, 1]) { g.save(); g.scale(s, 1);
      g.fillStyle = '#2f6b55'; g.beginPath(); g.moveTo(0, 84); g.bezierCurveTo(64, 62, 68, 4, 26, -10); g.bezierCurveTo(52, 16, 34, 44, 0, 44); g.fill();
      g.beginPath(); g.moveTo(0, -84); g.bezierCurveTo(44, -62, 42, -26, 0, -14); g.fill();
      g.strokeStyle = '#b9995a'; g.lineWidth = 3; g.beginPath(); g.moveTo(0, 100); g.bezierCurveTo(88, 78, 88, -26, 28, -22); g.stroke();
      g.fillStyle = '#b9995a'; blob(28, -22, 5); g.fill(); blob(64, 40, 6, 13, -0.4); g.fill(); g.restore(); }
    g.fillStyle = '#7f2a2c'; blob(0, -44, 11, 19); g.fill(); g.fillStyle = '#b9995a'; blob(0, 14, 7, 15); g.fill();
  });
  for (let c = -1; c < 9; c++) for (let r = -1; r < 6; r++) motif(c * 164 + 40, r * 212 + (c & 1) * 106 + 40);
  const oval = (x, y, s) => at(x, y, 0, s, () => { // sitters painted out
    g.fillStyle = 'rgba(0,0,0,.35)'; blob(8, 12, 92, 118); g.fill(); g.fillStyle = '#a8853f'; blob(0, 0, 90, 116); g.fill(); g.fillStyle = '#e0c47c'; blob(-3, -4, 82, 108); g.fill(); g.fillStyle = '#d9ccae'; blob(0, 0, 72, 97); g.fill();
    g.fillStyle = '#2a2624'; blob(0, -18, 27, 34); g.fill(); g.beginPath(); g.moveTo(-54, 64); g.quadraticCurveTo(-46, 14, 0, 16); g.quadraticCurveTo(46, 14, 54, 64); g.quadraticCurveTo(0, 104, -54, 64); g.fill(); });
  oval(210, 270, 1.1); oval(400, 210, 0.72);
  // the door
  fill('rgba(0,0,0,.4)', 706, 96, 356, 704); fill('#5b2b1f', 690, 84, 356, 716); fill('#74392a', 704, 98, 328, 702); fill('#3a1810', 728, 122, 280, 678); fill('#64301f', 736, 130, 264, 670);
  for (const [x, y, w, h] of [[760, 160, 98, 250], [878, 160, 98, 250], [760, 470, 98, 260], [878, 470, 98, 260]]) { fill('#40190f', x, y, w, h); fill('#7d412d', x + 7, y + 8, w - 7, h - 8); fill('#572717', x + 12, y + 14, w - 20, h - 22); }
  g.fillStyle = '#d6b25c'; blob(975, 440, 17); g.fill(); g.fillStyle = '#fbe6a4'; blob(970, 434, 6); g.fill();
  fill('#d6b25c', 965, 474, 20, 40); g.fillStyle = '#0a0504'; blob(975, 487, 5); g.fill(); g.fillRect(973, 488, 4, 16);
  words('1891', 868, 72, 46, '#d6b25c', SERIF, 'center', 'bold');
}

function warning() {
  fill('#d9cdb2'); wear(110, '#8a734d', 150); wear(60, '#ffffff', 120);
  for (let i = 0; i < 26; i++) { let x = range(0, CW), y = range(0, CH); const p = [[x, y]]; for (let k = 0; k < 7; k++) p.push([x += range(-34, 34), y += range(8, 40)]); line(p, 'rgba(90,70,44,.28)', range(1, 2.5)); }
  const red = '#7a1c16';
  words('STOP HERE', 640, 330, 172, red, SERIF, 'center', 'bold');
  words('We painted it shut. We painted it again.', 640, 420, 47, red, SERIF, 'center', 'italic');
  words('Every year we add a coat. So must you.', 640, 480, 47, red, SERIF, 'center', 'italic');
  words('1702', 640, 600, 82, red, SERIF, 'center');
  for (const x of [452, 510, 690, 742, 838]) { const l = range(12, 38); line([[x, 332], [x + range(-2, 2), 332 + l]], red, 5); g.fillStyle = red; blob(x, 332 + l, 5, 8); g.fill(); }
  for (const s of [-1, 1]) at(640 + s * 330, 575, 0, 1, () => { g.strokeStyle = red; g.lineWidth = 8; blob(0, 0, 54); g.stroke(); for (let i = 0; i < 6; i++) { g.beginPath(); g.arc(Math.cos(i * TAU / 6) * 54, Math.sin(i * TAU / 6) * 54, 54, i * TAU / 6 + 2.09, i * TAU / 6 + 4.19); g.lineWidth = 4; g.stroke(); } }); // hex marks
  g.strokeStyle = red; g.lineWidth = 9; g.strokeRect(46, 46, CW - 92, CH - 92); g.lineWidth = 3; g.strokeRect(64, 64, CW - 128, CH - 128);
}

function hands() {
  const bg = g.createRadialGradient(640, 420, 60, 640, 420, 800);
  bg.addColorStop(0, '#d69a55'); bg.addColorStop(0.5, '#a5673a'); bg.addColorStop(1, '#3f2216'); fill(bg);
  wear(160, '#e8b878', 110); wear(160, '#3a1e12', 120);
  const hand = (x, y, rot, s, c, flip = 1) => at(x, y, rot, s, () => { g.scale(flip, 1); g.fillStyle = c;
    g.beginPath(); g.roundRect(-34, -30, 68, 76, 26); g.fill();
    for (const [x0, y0, x1, y1, w] of [[-24, -16, -36, -80, 17], [-8, -20, -11, -100, 18], [9, -20, 14, -95, 18], [24, -14, 36, -74, 15], [-28, 22, -70, -14, 19]]) line([[x0, y0], [x1, y1]], c, w); });
  const spray = (x, y, r, c) => { for (let i = 0; i < 520; i++) { const a = rnd() * TAU, d = r * Math.sqrt(rnd()) * 1.12; g.globalAlpha = Math.max(0, 0.5 * (1 - d / (r * 1.15))); g.fillStyle = c; blob(x + Math.cos(a) * d, y + Math.sin(a) * d, range(2, 9)); g.fill(); } g.globalAlpha = 1; };
  const beast = (x, y, s, f) => at(x, y, 0, s, () => { g.scale(f, 1); g.fillStyle = 'rgba(46,20,12,.85)'; g.beginPath(); g.moveTo(-130, 6); g.quadraticCurveTo(-96, -58, -20, -46); g.quadraticCurveTo(50, -70, 96, -40); g.lineTo(150, -22); g.lineTo(146, 2); g.lineTo(104, 8); g.quadraticCurveTo(86, 40, 40, 34); g.quadraticCurveTo(-50, 48, -104, 28); g.fill();
    for (const [a, b, k] of [[-100, 20, -14], [-76, 24, 6], [44, 24, -8], [70, 20, 12]]) line([[a, b], [a + k, 92]], 'rgba(46,20,12,.85)', 13);
    line([[104, -42], [128, -84], [156, -92]], 'rgba(46,20,12,.85)', 8); line([[92, -44], [104, -90], [128, -106]], 'rgba(46,20,12,.85)', 8); });
  beast(270, 150, 0.95, 1); beast(1010, 165, 0.8, -1); beast(1080, 660, 0.7, -1);
  [[170, 390, -0.3, 1.1], [330, 560, 0.2, 0.95], [150, 640, 0.1, 0.85], [450, 330, -0.15, 0.8], [880, 330, 0.25, 0.85], [1090, 420, 0.3, 1.1], [870, 610, -0.1, 0.95], [470, 690, 0.35, 0.8], [700, 170, 0.05, 0.75]]
    .forEach(([x, y, r, s], i) => { spray(x, y - 20 * s, 120 * s, i % 3 ? '#5e2013' : '#2a1510'); hand(x, y, r, s, i % 2 ? '#c98c50' : '#d49a5c', i % 2 ? 1 : -1); });
  // one hand is new
  g.save(); g.shadowColor = 'rgba(255,90,50,.65)'; g.shadowBlur = 50; hand(640, 460, 0.03, 1.75, '#b3140f'); g.restore();
  for (const [x, l] of [[602, 70], [640, 118], [668, 52]]) { line([[x, 520], [x, 530 + l]], '#b3140f', 9); g.fillStyle = '#b3140f'; blob(x, 532 + l, 7, 11); g.fill(); }
  line([[618, 330], [616, 300]], 'rgba(255,190,170,.75)', 6); line([[667, 338], [671, 312]], 'rgba(255,190,170,.6)', 5); g.fillStyle = 'rgba(255,190,170,.4)'; blob(618, 440, 11, 26, 0.3); g.fill();
}

function painters() { // everyone who ever added a coat, and one who takes them off
  const sky = g.createLinearGradient(0, 0, 0, CH); sky.addColorStop(0, '#0d1733'); sky.addColorStop(1, '#27406b'); fill(sky); wear(90, '#4a6aa0', 140);
  fill('#0a1020', 0, 690, CW, 110);
  const person = (x, s, c, tool, flip) => at(x, 690, 0, s, () => { g.scale(flip ? -1 : 1, 1); g.fillStyle = c;
    blob(0, -205, 25, 30); g.fill(); g.beginPath(); g.moveTo(-34, -168); g.quadraticCurveTo(0, -184, 34, -168); g.lineTo(28, -78); g.lineTo(-28, -78); g.fill();
    line([[-14, -80], [-18, 0]], c, 22); line([[14, -80], [20, 0]], c, 22); line([[24, -156], [62, -178], [88, -226]], c, 15); line([[-24, -156], [-44, -112], [-38, -76]], c, 14);
    if (tool === 'brush') { line([[88, -226], [96, -256]], '#caa15a', 7); g.fillStyle = '#e8eef8'; g.fillRect(82, -296, 34, 42); }
    else { line([[88, -226], [98, -262]], '#c0392b', 11); g.fillStyle = '#eef2f4'; g.beginPath(); g.moveTo(88, -262); g.lineTo(110, -266); g.lineTo(130, -312); g.lineTo(84, -304); g.fill(); } });
  const coats = ['#e4dfd2', '#8b78c9', '#c9541e', '#7c8a6a', '#1d4a3b', '#d9cdb2', '#a5673a'];
  coats.forEach((c, i) => { const x = 60 + i * 138; g.fillStyle = c; g.beginPath(); g.moveTo(x + 78, 690); for (let y = 690; y >= 150 + i * 14; y -= 18) g.lineTo(x + 78 + range(-5, 5), y); g.lineTo(x + 128, 150 + i * 14); g.lineTo(x + 128, 690); g.fill(); });
  coats.forEach((c, i) => person(66 + i * 138, 0.98 + (i % 3) * 0.05, ['#05070f', '#0b0f1d'][i % 2], 'brush'));
  g.save(); g.shadowColor = 'rgba(255,240,200,.8)'; g.shadowBlur = 40; person(1170, 1.12, '#fff3d6', 'scraper', true); g.restore();
}

function application() { // the thing under a million coats of paint
  fill('#b9b2a6'); wear(120, '#8d8578', 130); wear(60, '#ffffff', 90);
  const ink = '#1b1d22', pen = '#1f3d9a', body = 'Barlow,Arial,sans-serif';
  g.save(); g.translate(CW / 2, CH / 2); g.rotate(-0.006); g.translate(-CW / 2, -CH / 2);
  g.save(); g.shadowColor = 'rgba(30,20,10,.55)'; g.shadowBlur = 34; g.shadowOffsetY = 14; fill('#fdfcf7', 40, 26, 1200, 748); g.restore();
  words('JOB APPLICATION', 76, 112, 74, ink, body, 'left', '900'); words('Please print clearly. Do not leave any coats blank.', 80, 142, 19, '#555a63', body);
  g.fillStyle = ink; g.fillRect(76, 158, 1128, 5);
  const field = (label, value, x, y, w) => { words(label, x, y, 17, '#555a63', body, 'left', 'bold'); g.fillStyle = ink; g.fillRect(x, y + 44, w, 2); if (value) words(value, x + 8, y + 36, 32, pen, HAND, 'left', 'bold'); };
  g.fillStyle = '#fff2a8'; g.fillRect(76, 198, 540, 46); field('Full name', '', 76, 192, 540); words('whatever they call you', 330, 234, 20, '#7d5c00', body, 'left', 'italic');
  field('Position applied for', 'Painter', 650, 192, 260); field('Start date', 'Before dates', 944, 192, 260);
  field('Address', 'Inside the wall, 100 metres in', 76, 268, 540); field('Desired salary', 'Flakes', 650, 268, 260); field('Phone', 'Just knock', 944, 268, 260);
  words('Employment history', 76, 364, 25, ink, body, 'left', '900');
  const rows = [['Dates', 'Employer', 'Position', 'Reason for leaving'], ['Ice Age', 'This wall', 'A Gary', 'Did not leave'], ['1340', 'This wall', 'A Gary', 'Snails'], ['1973', 'This wall', 'A Gary', 'Small cafe'], ['2026 to', 'This wall', '', '']];
  const cols = [76, 256, 416, 540, 772]; rows.forEach((r, i) => { const y = 380 + i * 43; if (!i) fill('#e4e6ea', 76, y, 696, 43); g.strokeStyle = ink; g.lineWidth = 1.5; r.forEach((t, k) => { g.strokeRect(cols[k], y, cols[k + 1] - cols[k], 43); i ? words(t, cols[k] + 10, y + 31, 26, pen, HAND, 'left', 'bold') : words(t, cols[k] + 10, y + 28, 18, ink, body, 'left', 'bold'); }); });
  words('Tell us about yourself', 806, 364, 25, ink, body, 'left', '900');
  [['Experience: 1,000,000 coats', 1], ['Own a scraper', 1], ['Comfortable in enclosed paint', 1], ['Can explain the 66-million-year gap', 0], ['Has a dog, or a dog has them', 1]].forEach(([t, on], i) => { const y = 386 + i * 43; g.strokeStyle = ink; g.lineWidth = 2.5; g.strokeRect(808, y, 25, 25); words(t, 848, y + 21, 22, ink, body); if (on) line([[812, y + 12], [820, y + 22], [840, y - 8]], pen, 5); });
  words('Why do you want to work here?', 76, 636, 19, '#555a63', body, 'left', 'bold'); words('I have already removed everything else.', 84, 676, 34, pen, HAND, 'left', 'bold'); g.fillStyle = ink; g.fillRect(76, 686, 640, 2); g.fillRect(76, 730, 640, 2);
  words('Signature', 806, 624, 19, '#555a63', body, 'left', 'bold'); g.strokeStyle = ink; g.lineWidth = 2; g.strokeRect(806, 634, 398, 116);
  words('sign here', 1005, 702, 30, '#c9ccd2', body, 'center', 'italic');
  g.restore();
}

// ---- the dog, as every artist has seen him: eyes that disagree, teeth on the outside
C.drawDog = (c, x, y, size, o = {}) => {
  const e = (px, py, rx, ry, col, a = 0) => { c.fillStyle = col; c.beginPath(); c.ellipse(px, py, rx, ry, a, 0, TAU); c.fill(); }, fur = o.fur ?? '#f1e4cb', patch = o.patch ?? '#a9683c', ink = o.ink ?? '#1d1918';
  c.save(); c.translate(x, y); c.scale(size / 100, size / 100); c.lineCap = c.lineJoin = 'round';
  if (o.body !== false) { e(0, 96, 46, 44, fur); c.fillStyle = o.collar ?? '#2b6fb3'; c.fillRect(-36, 52, 72, 12); }
  c.save(); c.rotate(o.tilt ?? 0.09); e(-46, -34, 12, 27, patch, -0.75); e(45, 6, 13, 31, patch, -0.25); // one ear up, one down
  e(0, 0, 42, 46, fur); e(21, -16, 21, 25, patch, 0.2); e(-2, 30, 31, 20, o.muzzle ?? '#e2d2b4'); e(-4, 38, 25, 12, '#6b2a2e'); c.fillStyle = '#fffdf2'; for (const [tx, h] of [[-19, 13], [-8, 9], [9, 15]]) { c.beginPath(); c.moveTo(tx - 5, 46); c.lineTo(tx + 5, 46); c.lineTo(tx + 1, 46 - h); c.fill(); }
  e(16, 52, 9, 19, '#e8808a', -0.25); e(-1, 19, 12, 8, ink); e(-18, -14, 16, 17, '#fff'); e(20, -10, 12, 12, '#fff'); e(-25, -9, 6, 6.5, ink); e(25, -16, 5, 5, ink); c.restore(); c.restore();
};
const title = (t, x, y, z, c, f, a = 'center', k = '700') => words(t, x, y, z, c, f, a, k), COND = '"Barlow Condensed","Arial Narrow",sans-serif', BLACK = 'Anton,Impact,"Arial Black",sans-serif';

function stay() { // a short let with opinions
  fill('#e9e6df'); wear(90, '#c9c3b6', 120); fill('#a9b9a8', 0, 540, CW, 260); fill('#fff', 0, 532, CW, 9);
  at(330, 270, 0, 1, () => { line([[-250, 90], [250, 90]], '#8a6a48', 14); title('good vibes only', 0, 40, 86, '#3a3f40', HAND); title('(quiet hours 7pm to 7pm)', 0, 78, 26, '#6f7674', HAND); });
  g.save(); g.shadowColor = 'rgba(0,0,0,.3)'; g.shadowBlur = 18; g.shadowOffsetY = 8; fill('#2f3437', 720, 90, 470, 330); g.restore(); g.strokeStyle = '#a07c54'; g.lineWidth = 12; g.strokeRect(720, 90, 470, 330);
  ['WELCOME HOME, GUEST', 'wifi: PaintedOver_5G', 'password: ask the moth', 'cleaning fee: yes', 'please strip the bed', 'please strip the wall'].forEach((t, i) => title(t, 955, 148 + i * 48, i ? 34 : 38, i === 5 ? '#ffd98a' : '#f4f1e8', HAND));
  for (const [x, h] of [[150, 190], [560, 240], [1120, 170]]) { line([[x, 760], [x, 760 - h * 0.4]], '#6b513a', 9); for (let i = 0; i < 11; i++) { const a = -Math.PI / 2 + (i - 5) * 0.28; line([[x, 760 - h * 0.4], [x + Math.cos(a) * h * 0.6, 760 - h * 0.4 + Math.sin(a) * h * 0.75]], i % 2 ? '#4d6f57' : '#6a8f70', 13); } g.fillStyle = '#d8b9a5'; g.beginPath(); g.roundRect(x - 44, 720, 88, 80, 8); g.fill(); }
  for (let i = 0; i < 5; i++) at(800 + i * 62, 620, 0, 1, () => { g.fillStyle = i < 1 ? '#e2a13a' : '#ffffff66'; g.beginPath(); for (let k = 0; k < 10; k++) { const a = k * Math.PI / 5 - Math.PI / 2, q = k % 2 ? 12 : 27; g.lineTo(Math.cos(a) * q, Math.sin(a) * q); } g.fill(); }); title('"smelled of paint"', 925, 690, 36, '#fff', HAND);
}
function studio() { // 1986
  fill('#ffd9ec'); for (let i = 0; i < 90; i++) { const x = range(0, CW), y = range(0, CH), c = ['#2ec4d6', '#ff5fa2', '#7b4bd1', '#ffd23f', '#5de0a0'][i % 5], a = range(0, 6); at(x, y, a, range(0.6, 1.3), () => { if (i % 4 === 0) line([[-30, 0], [-15, -16], [0, 0], [15, -16], [30, 0]], c, 8); else if (i % 4 === 1) { g.strokeStyle = c; g.lineWidth = 7; blob(0, 0, 18); g.stroke(); } else if (i % 4 === 2) { g.fillStyle = c; g.beginPath(); g.moveTo(0, -20); g.lineTo(18, 14); g.lineTo(-18, 14); g.fill(); } else fill(c, -14, -4, 28, 8); }); }
  at(CW / 2, 150, -0.04, 1, () => { fill('#1f2a5c', -470, -86, 940, 150); title('FEEL THE BURN', 0, 30, 118, '#ffd23f', BLACK); }); title('(it is the paint fumes)', CW / 2, 270, 42, '#7b4bd1', HAND);
  const person = (x, y, c, k) => at(x, y, 0, 1, () => { line([[0, 0], [-60 * k, -120]], '#e8b08c', 30); line([[0, 0], [70 * k, -100]], '#e8b08c', 30); line([[0, 0], [0, 130]], c, 70); line([[-10, 130], [-80, 250]], '#7b4bd1', 34); line([[10, 130], [100, 210]], '#7b4bd1', 34); line([[-62, 218], [-80, 250]], '#ffd23f', 44); g.fillStyle = '#e8b08c'; blob(0, -70, 42, 48); g.fill(); g.fillStyle = '#5b3a24'; blob(0, -104, 62, 40); g.fill(); fill('#ff5fa2', -44, -92, 88, 14); g.fillStyle = '#241a12'; blob(-14, -66, 4); g.fill(); blob(14, -66, 4); g.fill(); line([[-14, -46], [14, -46]], '#a03a4a', 5); });
  person(260, 480, '#2ec4d6', 1); person(1020, 480, '#ff8a3d', -1); at(640, 540, 0, 1, () => { C.drawDog(g, 0, 0, 190, { collar: '#ff5fa2' }); fill('#2ec4d6', -78, -104, 150, 22); }); title('Class of one. Mostly dog.', 640, 776, 30, '#1f2a5c', HAND);
}
function shelter() { // 1962
  fill('#8a988c'); wear(160, '#4d5a50', 120); for (let y = 0; y < 8; y++) for (let x = 0; x < 11; x++) { g.strokeStyle = 'rgba(30,38,32,.28)'; g.lineWidth = 3; g.strokeRect(x * 128 - (y % 2) * 64, y * 100, 128, 100); }
  g.save(); g.shadowColor = 'rgba(0,0,0,.4)'; g.shadowBlur = 16; g.shadowOffsetY = 8; fill('#f2e2b0', 90, 80, 420, 590); g.restore(); title('IN CASE OF', 300, 150, 50, '#b0301f', BLACK); title('ANYTHING', 300, 222, 82, '#b0301f', BLACK); at(300, 400, 0, 1, () => { C.drawDog(g, 0, 0, 150); line([[-120, 86], [120, 86]], '#6b4a2a', 18); line([[-104, 90], [-104, 190]], '#6b4a2a', 14); line([[104, 90], [104, 190]], '#6b4a2a', 14); }); title('GET UNDER', 300, 634, 46, '#26303a', BLACK); title('a table, a dog, whatever is closest', 300, 660, 20, '#26303a', COND);
  for (const y of [300, 490, 680]) { fill('#5a4632', 580, y, 620, 20); for (let i = 0; i < 10; i++) { const x = 594 + i * 60, dog = i === 7 && y === 490; fill('#b9c2c6', x, y - 96, 50, 96); fill(dog ? '#c98f5a' : '#5c7a3d', x, y - 78, 50, 58); title(dog ? 'DOG' : 'PEAS', x + 25, y - 42, 20, '#f3efd8', COND); if (dog) title('(for)', x + 25, y - 26, 13, '#f3efd8', COND); } }
  g.fillStyle = '#e2b23a'; blob(1060, 120, 74); g.fill(); g.fillStyle = '#1d1f1c'; for (const a of [0, 2.094, 4.189]) { g.beginPath(); g.moveTo(1060, 120); g.arc(1060, 120, 62, a - 1.05 - 0.52, a - 1.05 + 0.52); g.fill(); } g.fillStyle = '#e2b23a'; blob(1060, 120, 17); g.fill(); g.fillStyle = '#1d1f1c'; blob(1060, 120, 11); g.fill(); title('TOILET: SEE BUCKET', 700, 160, 38, '#26303a', COND);
}
function speakeasy() { // 1929
  fill('#12382f'); for (let y = -1; y < 9; y++) for (let x = -1; x < 14; x++) at(x * 100 + (y % 2 ? 50 : 0), y * 100 + 50, 0, 1, () => { for (const q of [48, 38, 28, 18]) { g.strokeStyle = q % 20 ? '#d4af5a' : '#8a6b2f'; g.lineWidth = 3; g.beginPath(); g.arc(0, 46, q, Math.PI, TAU); g.stroke(); } });
  g.save(); g.shadowColor = '#000'; g.shadowBlur = 40; fill('#1a1416', 210, 80, 860, 560); g.restore(); g.strokeStyle = '#d4af5a'; g.lineWidth = 9; g.strokeRect(226, 96, 828, 528); g.lineWidth = 3; g.strokeRect(242, 112, 796, 496);
  title('THE LIBRARY', 640, 210, 96, '#d4af5a', SERIF); title('absolutely no drinks are served in this library', 640, 256, 27, '#efe3c4', SERIF, 'center', 'italic');
  for (let i = 0; i < 9; i++) at(330 + i * 77, 470, 0, 1, () => { const c = ['#7d1f2d', '#254a63', '#b87a3d', '#3b1f3a', '#0f5c55'][i % 5]; if (i === 4) { fill('#2f6b46', -20, -120, 40, 130); fill('#2f6b46', -9, -168, 18, 50); fill('#efe3c4', -20, -90, 40, 50); title('BOOK', 0, -58, 16, '#1a1416', COND); } else { fill(c, -30, -150 + (i * 31) % 30, 60, 160 - (i * 31) % 30); fill('#d4af5a', -30, -120, 60, 6); fill('#d4af5a', -30, -20, 60, 6); } }); fill('#6b4a2a', 280, 480, 720, 24); title('IF POLICE: read a book, quickly', 640, 566, 32, '#efe3c4', HAND);
  at(1140, 700, 0, 1, () => C.drawDog(g, 0, -30, 100, { collar: '#1a1416' })); at(150, 690, -0.05, 1, () => { fill('#efe3c4', -100, -54, 200, 108); title('Doorman: Gary', 0, -8, 27, '#1a1416', HAND); title('knows nothing', 0, 26, 25, '#7d1f2d', HAND); });
}
function master() { // 1503, and he would not sit still
  const sky = g.createLinearGradient(0, 0, 0, CH); sky.addColorStop(0, '#7f9079'); sky.addColorStop(0.55, '#a89a63'); sky.addColorStop(1, '#4a3a22'); fill(sky); g.globalAlpha = 0.6;
  for (let k = 0; k < 6; k++) { g.fillStyle = ['#5f7568', '#54695a', '#6b6a45', '#5c5534', '#4b4327', '#3d331d'][k]; g.beginPath(); g.moveTo(0, CH); for (let x = 0; x <= CW; x += 20) g.lineTo(x, 300 + k * 55 + Math.sin(x * 0.008 + k * 2) * 46 + Math.sin(x * 0.021 + k) * 20); g.lineTo(CW, CH); g.fill(); } g.globalAlpha = 1; line([[180, 420], [260, 470], [200, 540], [320, 620]], '#b9a876', 16); line([[1100, 380], [1010, 450], [1090, 520]], '#8a9a8c', 14);
  g.fillStyle = '#2a1d12'; blob(640, 470, 190, 250); g.fill(); g.fillStyle = '#32271a'; g.beginPath(); g.moveTo(330, 800); g.quadraticCurveTo(400, 520, 640, 520); g.quadraticCurveTo(880, 520, 950, 800); g.fill(); g.fillStyle = '#d9b987'; blob(640, 545, 92, 66); g.fill();
  C.drawDog(g, 640, 360, 290, { body: false, fur: '#e6cf9f', patch: '#8a5a33', muzzle: '#d8bd8b', tilt: 0.05 }); g.fillStyle = '#e6cf9f'; blob(560, 730, 95, 34, 0.15); g.fill(); blob(705, 716, 95, 34, -0.2); g.fill(); for (const x of [490, 520, 640, 668]) line([[x, 728], [x - 6, 748]], '#8a5a33', 5);
  g.globalAlpha = 0.25; g.strokeStyle = '#2a1d12'; g.lineWidth = 1.4; for (let i = 0; i < 260; i++) { const x = range(0, CW), y = range(0, CH); g.beginPath(); g.moveTo(x, y); g.lineTo(x + range(-26, 26), y + range(-26, 26)); g.lineTo(x + range(-40, 40), y + range(-40, 40)); g.stroke(); } g.globalAlpha = 1; words('G.', 1190, 770, 44, '#2a1d12', SERIF, 'left', 'italic');
}
function manuscript() { // 1340
  fill('#e6d5ab'); wear(170, '#a8874a', 120); g.strokeStyle = '#2340a0'; g.lineWidth = 34; g.strokeRect(46, 46, CW - 92, CH - 92); g.strokeStyle = '#d3a62c'; g.lineWidth = 7; g.strokeRect(74, 74, CW - 148, CH - 148); for (let i = 0; i < 40; i++) { const t = i / 40, x = t < 0.5 ? 46 + t * 2 * (CW - 92) : 46 + (t - 0.5) * 2 * (CW - 92), y = t < 0.5 ? 46 : CH - 46; g.fillStyle = i % 2 ? '#b52a24' : '#d3a62c'; blob(x, y, 11); g.fill(); }
  fill('#b52a24', 110, 110, 170, 180); title('O', 195, 262, 190, '#e8d39a', SERIF); C.drawDog(g, 195, 192, 52, { body: false });
  ['n the first day the wall was plain,', 'and Brother Garius said: one coat.', 'And it was good, so he sent the bill.', 'On the second day he painted it again.'].forEach((t, i) => words(t, 306, 158 + i * 48, 38, '#2a1c12', SERIF)); words('(this goes on for some time)', 306, 344, 26, '#b52a24', SERIF, 'left', 'italic');
  fill('#2f6b3a', 110, 690, 1060, 22); for (let i = 0; i < 40; i++) line([[120 + i * 27, 692], [124 + i * 27 + range(-8, 8), 672]], '#2f6b3a', 5);
  at(400, 560, 0, 1, () => { line([[0, 130], [0, 40]], '#8f979a', 48); line([[-14, 130], [-24, 132]], '#5c6468', 18); line([[14, 130], [30, 132]], '#5c6468', 18); g.fillStyle = '#a9b1b4'; blob(0, 0, 40, 46); g.fill(); fill('#2a2c2e', -30, -8, 62, 11); line([[-10, -44], [-34, -84]], '#b52a24', 15); line([[20, 60], [120, 30]], '#8f979a', 20); line([[120, 60], [150, -90]], '#d8dee0', 10); line([[-20, 56], [-60, 90]], '#8f979a', 18); });
  at(850, 560, 0, 1, () => { line([[-190, 118], [150, 122]], '#d8c48a', 52); line([[-180, 112], [-206, 10]], '#d8c48a', 34); line([[-200, 14], [-230, -46]], '#d8c48a', 9); line([[-210, 14], [-190, -50]], '#d8c48a', 9); g.fillStyle = '#a0522d'; blob(20, 10, 128, 118); g.fill(); for (const q of [100, 74, 48, 22]) { g.strokeStyle = '#e8b27a'; g.lineWidth = 11; g.beginPath(); g.arc(20, 10, q, 0.3, 5.7); g.stroke(); } line([[-150, 90], [-290, 0]], '#d8dee0', 11); g.fillStyle = '#1e1a18'; blob(-233, -50, 7); g.fill(); blob(-187, -54, 7); g.fill(); }); title('SNAIL 9, KNIGHT 0', 640, 440, 36, '#b52a24', SERIF);
}
function mosaic() { // cave canem
  fill('#cfc3ab'); const cv = document.createElement('canvas'); cv.width = 128; cv.height = 80; const m = cv.getContext('2d'); m.fillStyle = '#e9dfc9'; m.fillRect(0, 0, 128, 80); m.strokeStyle = '#1f1c1b'; m.lineWidth = 3; m.strokeRect(3, 3, 122, 74); m.strokeStyle = '#a83226'; m.lineWidth = 2; m.strokeRect(7, 7, 114, 66);
  C.drawDog(m, 64, 30, 39, { fur: '#3a3432', patch: '#1f1c1b', muzzle: '#57504c', collar: '#a83226', ink: '#0d0c0c' }); m.fillStyle = '#e9dfc9'; m.fillRect(9, 57, 110, 15); m.fillStyle = '#1f1c1b'; m.font = '700 15px Barlow,Arial,sans-serif'; m.textAlign = 'center'; m.fillText('CAVE CANEM', 64, 70); const d = m.getImageData(0, 0, 128, 80).data;
  for (let y = 0; y < 80; y++) for (let x = 0; x < 128; x++) { const i = (y * 128 + x) * 4; if (rnd() < 0.006) continue; const k = range(0.86, 1.1); g.fillStyle = `rgb(${d[i] * k | 0},${d[i + 1] * k | 0},${d[i + 2] * k | 0})`; const j = () => range(-0.7, 0.7); g.beginPath(); g.moveTo(x * 10 + 0.8 + j(), y * 10 + 0.8 + j()); g.lineTo(x * 10 + 9.2 + j(), y * 10 + 0.8 + j()); g.lineTo(x * 10 + 9.2 + j(), y * 10 + 9.2 + j()); g.lineTo(x * 10 + 0.8 + j(), y * 10 + 9.2 + j()); g.fill(); }
}
function tomb() { // 1250 BC
  fill('#e3c285'); wear(200, '#a87a3c', 130); fill('#1f7f8c', 0, 0, CW, 40); fill('#b9502f', 0, 40, CW, 14); fill('#1f7f8c', 0, 746, CW, 54); fill('#b9502f', 0, 732, CW, 14);
  const glyphs = [() => { g.strokeStyle = '#2d2620'; g.lineWidth = 6; blob(0, 0, 20, 11); g.stroke(); g.fillStyle = '#2d2620'; blob(0, 0, 7); g.fill(); line([[-8, 14], [-14, 30]], '#2d2620', 5); }, () => line([[-24, 4], [-14, -8], [-4, 4], [6, -8], [16, 4], [26, -8]], '#22418f', 7), () => { g.strokeStyle = '#b9502f'; g.lineWidth = 6; blob(0, -10, 10, 13); g.stroke(); line([[0, 4], [0, 32]], '#b9502f', 7); line([[-14, 10], [14, 10]], '#b9502f', 7); }, () => C.drawDog(g, 0, 0, 34, { body: false, fur: '#2d2620', patch: '#1f1a16', muzzle: '#4a4038' }), () => { fill('#2d2620', -5, 0, 10, 32); fill('#b9502f', -16, -24, 32, 26); }, () => { g.fillStyle = '#d9a441'; blob(0, 0, 17); g.fill(); g.fillStyle = '#b9502f'; blob(0, 0, 6); g.fill(); }];
  for (const x of [70, 1210]) for (let i = 0; i < 9; i++) at(x, 110 + i * 70, 0, 1, glyphs[(i * 5 + (x > 600 ? 2 : 0)) % 6]); for (let i = 0; i < 14; i++) at(190 + i * 69, 104, 0, 0.9, glyphs[(i * 7 + 1) % 6]);
  const man = (x, c, tool) => at(x, 420, 0, 1, () => { line([[0, 60], [-50, 270]], '#a85a32', 34); line([[0, 60], [60, 270]], '#a85a32', 34); line([[60, 276], [98, 276]], '#a85a32', 18); line([[-50, 276], [-12, 276]], '#a85a32', 18); g.fillStyle = '#fbf3df'; g.beginPath(); g.moveTo(-44, 40); g.lineTo(44, 40); g.lineTo(74, 160); g.lineTo(-54, 160); g.fill(); g.fillStyle = '#a85a32'; g.beginPath(); g.moveTo(-76, -70); g.lineTo(76, -70); g.lineTo(38, 50); g.lineTo(-38, 50); g.fill(); line([[70, -62], [130, -10], [150, -110]], '#a85a32', 24); line([[-70, -62], [-104, 20], [-60, 60]], '#a85a32', 24); g.fillStyle = '#a85a32'; blob(10, -118, 34, 40); g.fill(); g.fillStyle = c; g.beginPath(); g.moveTo(26, -164); g.lineTo(-34, -160); g.lineTo(-46, -64); g.lineTo(-16, -72); g.lineTo(-6, -130); g.fill(); g.strokeStyle = '#2d2620'; g.lineWidth = 5; blob(22, -122, 11, 6); g.stroke(); tool(); });
  const roll = () => { line([[150, -110], [158, -190]], '#6b4a2a', 9); fill('#1f7f8c', 118, -226, 84, 36); }; man(330, '#2d2620', roll); man(610, '#22418f', roll); at(960, 470, 0, 1, () => { line([[-60, 90], [-60, 224]], '#2d2620', 26); line([[60, 90], [60, 224]], '#2d2620', 26); fill('#2d2620', -90, 20, 190, 90); line([[96, 40], [170, -40]], '#2d2620', 13); C.drawDog(g, -90, -40, 130, { body: false, fur: '#2d2620', patch: '#17120e', muzzle: '#4a4038' }); fill('#d9a441', -104, 26, 40, 22); }); title('SECOND COAT. GOD KNOWS WHY.', 640, 790, 36, '#f0dcaa', COND);
}
function dinosaurs() { // 66 million BC, a Tuesday
  const sky = g.createLinearGradient(0, 0, 0, 560); sky.addColorStop(0, '#3b2a4a'); sky.addColorStop(0.6, '#d9713a'); sky.addColorStop(1, '#f7c56a'); fill(sky); g.fillStyle = '#fff1b8'; blob(1040, 130, 46); g.fill(); g.globalAlpha = 0.5; line([[1070, 100], [1280, -40]], '#ffd98a', 60); line([[1060, 110], [1240, 0]], '#fff1b8', 26); g.globalAlpha = 1; g.fillStyle = '#4b3b3a'; g.beginPath(); g.moveTo(60, 560); g.lineTo(250, 260); g.lineTo(310, 262); g.lineTo(500, 560); g.fill(); line([[262, 262], [280, 330], [300, 262]], '#f0683a', 18); fill('#3f5a35', 0, 550, CW, 250); wear(80, '#26381f', 120);
  fill('#e8dcc0', 560, 250, 470, 330); g.strokeStyle = '#6b513a'; g.lineWidth = 14; g.strokeRect(560, 250, 470, 330); fill('#c96f3a', 567, 440, 456, 133); for (let i = 0; i < 11; i++) line([[580 + i * 42, 440], [580 + i * 42, 440 + range(-26, 6)]], '#c96f3a', 30); title('unreachable', 795, 340, 44, '#a99b7a', HAND); line([[795, 356], [795, 408]], '#a99b7a', 5);
  const rex = (x, y, s, c, f) => at(x, y, 0, s, () => { g.scale(f, 1); line([[-60, 60], [-240, 120]], c, 60); line([[-200, 112], [-330, 84]], c, 28); g.fillStyle = c; blob(0, 40, 120, 92, -0.4); g.fill(); line([[60, -10], [100, -120]], c, 78); blob(140, -160, 104, 56, 0.08); g.fill(); fill('#7a2226', 130, -146, 106, 12); for (let i = 0; i < 6; i++) { g.fillStyle = '#fff'; g.beginPath(); g.moveTo(140 + i * 16, -146); g.lineTo(152 + i * 16, -146); g.lineTo(146 + i * 16, -132); g.fill(); } g.fillStyle = '#fff'; blob(116, -186, 17); g.fill(); g.fillStyle = '#111'; blob(122, -182, 7); g.fill(); line([[-20, 100], [-34, 190], [10, 200]], c, 42); line([[50, 90], [64, 190], [108, 200]], c, 42); line([[96, 0], [132, 8], [140, -8]], c, 15); line([[140, -8], [146, -34]], '#6b4a2a', 6); fill('#c96f3a', 136, -52, 22, 20); });
  rex(390, 540, 0.95, '#5f8f3a', 1); rex(1150, 590, 0.72, '#7b4a63', -1); C.drawDog(g, 800, 690, 84); title('We are nearly done, Gary', 640, 90, 54, '#f7e3b0', HAND);
}
function waiting() { // HR, after dates
  fill('#cfd3cb'); wear(80, '#a4aaa0', 130); for (let i = 0; i < 5; i++) { fill('#f7fbff', 60 + i * 250, 0, 170, 34); g.globalAlpha = 0.18; g.fillStyle = '#fff'; g.beginPath(); g.moveTo(60 + i * 250, 34); g.lineTo(230 + i * 250, 34); g.lineTo(300 + i * 250, 420); g.lineTo(-10 + i * 250, 420); g.fill(); g.globalAlpha = 1; } fill('#8d9298', 0, 610, CW, 190); for (let i = 0; i < 14; i++) line([[i * 110 - 60, 800], [i * 92, 610]], '#7f848a', 3);
  g.save(); g.shadowColor = 'rgba(0,0,0,.35)'; g.shadowBlur = 16; fill('#16181b', 440, 80, 400, 170); g.restore(); title('NOW SERVING', 640, 130, 36, '#d6d9dd', COND); title('0,000,003', 640, 220, 88, '#ff4a36', COND);
  const poster = (x, t, u, f) => { fill('#fffdf6', x, 90, 230, 290); fill('#2b6fb3', x, 90, 230, 60); title(t, x + 115, 132, 34, '#fff', COND); f(x + 115, 250); title(u, x + 115, 362, 22, '#241a12', COND); }; poster(120, 'TEAMWORK', 'someone else will do it', (x, y) => { C.drawDog(g, x, y, 84, { body: false }); }); g.save(); g.translate(-20, -46); poster(930, 'HANG IN THERE', 'the wall is counting on you', (x, y) => { line([[x - 80, y - 60], [x + 80, y - 60]], '#6b4a2a', 10); g.fillStyle = '#e9e2d2'; blob(x, y + 10, 30, 56); g.fill(); line([[x - 14, y - 30], [x - 22, y - 62]], '#e9e2d2', 14); line([[x + 14, y - 30], [x + 22, y - 62]], '#e9e2d2', 14); g.fillStyle = '#111'; blob(x - 9, y - 12, 4); g.fill(); blob(x + 9, y - 12, 4); g.fill(); }); g.restore();
  for (let i = 0; i < 6; i++) at(150 + i * 130, 560, 0, 1, () => { fill('#3f6fb5', -50, -110, 100, 100); fill('#345d99', -54, -6, 108, 22); line([[-44, 16], [-48, 90]], '#4a4f55', 8); line([[44, 16], [48, 90]], '#4a4f55', 8); if (i === 1 || i === 4) { line([[0, -20], [0, -90]], '#eceae0', 20); for (let k = 0; k < 4; k++) line([[-24, -84 + k * 17], [24, -84 + k * 17]], '#eceae0', 7); g.fillStyle = '#eceae0'; blob(0, -126, 28, 32); g.fill(); g.fillStyle = '#26282b'; blob(-10, -128, 7, 8); g.fill(); blob(10, -128, 7, 8); g.fill(); line([[-8, -108], [8, -108]], '#26282b', 3); line([[-10, 8], [-14, 88]], '#eceae0', 13); line([[12, 8], [16, 88]], '#eceae0', 13); fill('#f7f4ea', 18, -50, 34, 44); title(i === 1 ? '4' : '5', 35, -18, 26, '#c4312a', COND); } });
  fill('#b59f7f', 960, 480, 320, 240); fill('#8f7a5c', 940, 462, 340, 26); title('RECEPTION', 1110, 580, 46, '#fffdf6', COND); title('back in 5 minutes', 1110, 620, 26, '#fffdf6', HAND); C.drawDog(g, 1110, 400, 92, { collar: '#c4312a' });
}

// By era, then the thing at the bottom.
const DRAWINGS = { rental, stay, bedroom, studio, flowers, shelter, blackout, speakeasy, victorian, warning, master, manuscript, mosaic, tomb, hands, dinosaurs, painters, waiting, application };
// Your signature, and what happens next. ink: x, y pairs in cells, with null between strokes.
C.drawInk = (c, ink, from = 0) => { c.save(); c.strokeStyle = '#1f3d9a'; c.lineWidth = 6; c.lineCap = c.lineJoin = 'round'; c.beginPath(); let down = false; for (let i = from; i < ink.length; i += 2) { if (ink[i] === null) { down = false; continue; } c[down ? 'lineTo' : 'moveTo'](ink[i] * 2, ink[i + 1] * 2); down = true; } c.stroke(); c.restore(); };
C.drawHired = c => {
  c.save(); c.translate(900, 420); c.rotate(-0.2); c.globalAlpha = 0.86; c.strokeStyle = c.fillStyle = '#c4231a'; c.lineWidth = 15; c.strokeRect(-262, -96, 524, 192); c.lineWidth = 5; c.strokeRect(-242, -76, 484, 152); c.textAlign = 'center'; c.font = '900 150px Anton,Impact,"Arial Black",sans-serif'; c.fillText('HIRED', 0, 56); c.restore();
  c.save(); c.translate(1096, 706); c.rotate(0.24); c.fillStyle = '#2a1d14'; const e = (x, y, a, b) => { c.beginPath(); c.ellipse(x, y, a, b, 0, 0, TAU); c.fill(); }; e(0, 16, 30, 24); e(-34, -14, 12, 16); e(-12, -30, 12, 17); e(13, -30, 12, 17); e(35, -13, 12, 16); c.restore();
};
C.artOf = i => C.ERAS[i]?.art ?? 'application';
C.drawCover = (i, scale = 1.6) => {
  const c = document.createElement('canvas'); c.width = CW * scale; c.height = CH * scale;
  g = c.getContext('2d'); g.scale(scale, scale); seed = 77 + i * 991; DRAWINGS[C.artOf(i)](); return c;
};
}
