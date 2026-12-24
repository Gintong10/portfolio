// The paint: a wall face that sinks as it is scraped, and the tunnel sides that show every layer passed.
{
const C = globalThis.Coats, { W, H, WIDE, TALL } = C, T = THREE, ERA_N = C.ERAS.length;
const DIR = new T.Vector3(), BOX = new T.Box3(), VIEW = new T.Frustum(), MAT = new T.Matrix4();
const hex = h => [1, 3, 5].map(i => parseInt(h.slice(i, i + 2), 16)), rgb = C.ERAS.map(e => e.paints.map(p => hex(p[0])));

const COMMON = `
#define ERA_N ${ERA_N}
uniform highp sampler2D depthMap, paints, coverA, coverB;
uniform float ends[ERA_N], bandN[ERA_N], metres[ERA_N], cellM, wideM, tallM; uniform vec3 avg[ERA_N]; uniform int era; uniform vec4 goo[4]; uniform float time;
float startOf(int k){ return k>0 ? ends[k-1] : 0.; }
float metresTo(int k){ return k>0 ? metres[k-1] : 0.; }
float perCoat(int k){ return (metres[k]-metresTo(k))/(ends[k]-startOf(k)); } // metres in one coat of this era
const vec2 GRID = vec2(${W}., ${H}.);
float pHash(vec2 v){ return fract(sin(dot(v, vec2(127.1,311.7)))*43758.5453); }
float pNoise(vec2 v){ vec2 i=floor(v), f=fract(v); f=f*f*(3.-2.*f); return mix(mix(pHash(i),pHash(i+vec2(1,0)),f.x), mix(pHash(i+vec2(0,1)),pHash(i+vec2(1,1)),f.x), f.y); }
float cell(ivec2 i){ return texelFetch(depthMap, clamp(i, ivec2(0), ivec2(GRID)-1), 0).r; }
// Smoothed depth and its slope per cell, from the nine nearest cells.
vec3 smoothDepth(vec2 p){ ivec2 c=ivec2(floor(p)); vec2 t=p-floor(p)-.5;
  vec2 w[3]=vec2[3](.5*(.5-t)*(.5-t), .75-t*t, .5*(.5+t)*(.5+t)), g[3]=vec2[3](t-.5, -2.*t, t+.5); vec3 r=vec3(0.);
  for(int y=0;y<3;y++) for(int x=0;x<3;x++){ float d=cell(c+ivec2(x-1,y-1)); r+=d*vec3(w[x].x*w[y].y, g[x].x*w[y].y, w[x].x*g[y].y); } return r; }
// Layers are not perfectly flat, so their edges wander a little. Pinned at both ends of an era.
float wander(float b, float n, vec2 p){ return b + (pNoise(p*.021)+pNoise(p*.06+9.)-1.)*.55*smoothstep(0.,1.5,b)*smoothstep(0.,1.5,n-b); }
vec3 stripe(int k, float bi, vec2 p){ int i=int(bi)-1; vec4 c=texelFetch(paints, ivec2(((i%11)+11)%11, k), 0); int pat=int(c.a*255.+.5); vec2 px=p*2.;
  if(pat==1) c.rgb*=1.-.13*step(.5,fract(px.x/56.));
  if(pat==2) c.rgb=mix(c.rgb, c.rgb*1.18+.03, 1.-smoothstep(11.,13.,length(mod(px+vec2(0.,32.)*mod(floor(px.x/64.),2.),64.)-32.)));
  if(pat==3){ vec2 q=abs(mod(px,72.)-36.); c.rgb*=1.-.15*(1.-smoothstep(20.,21.5,q.x+q.y)); }
  return c.rgb; }
vec3 lin(vec3 c){ return pow(max(c,0.), vec3(2.2)); }
`;
// The tunnel gets wider than the room, so parts of it could be seen from the window, sticking out of the house. From inside the room you may only look in through the hole in the wall.
const PEEK = `if(cameraPosition.z > 0. && vGo.z < 0.) { vec3 by = mix(cameraPosition, vGo, cameraPosition.z/(cameraPosition.z-vGo.z)); if(abs(by.x) > ${WIDE / 2 + 0.04} || by.y > ${TALL + 0.04}) discard; }`, GO = `\n#ifdef USE_INSTANCING\nvGo = (modelMatrix*instanceMatrix*vec4(transformed,1.)).xyz;\n#else\nvGo = (modelMatrix*vec4(transformed,1.)).xyz;\n#endif\n`;
C.within = m => { m.onBeforeCompile = s => { s.vertexShader = s.vertexShader.replace('#include <common>', '#include <common>\nvarying vec3 vGo;').replace('#include <begin_vertex>', '#include <begin_vertex>' + GO); s.fragmentShader = s.fragmentShader.replace('#include <common>', '#include <common>\nvarying vec3 vGo;').replace('#include <map_fragment>', PEEK + '\n#include <map_fragment>'); }; m.customProgramCacheKey = () => 'within'; return m; };

// The wall face is drawn in square tiles, so the ones out of sight can be left out, and each one can use as few triangles as look the same.
// All of these keep every point along the edge of the tile, so neighbours always meet exactly.
const TILE = 40, ACROSS = W / TILE, DOWN = H / TILE, TILES = ACROSS * DOWN, SKIP = [1, 2, 4, 8]; 
function patch(s) { // a tile that keeps only every s-th point inside
  const at = (x, y) => y * (TILE + 1) + x, idx = [], n = TILE / s, starts = [];
  for (let j = 0; j < n; j++) for (let i = 0; i < n; i++) { starts.push(idx.length);
    const x = i * s, y = j * s, l = i === 0, r = i === n - 1, t = j === 0, b = j === n - 1; if (s === 1 || !(l || r || t || b)) { idx.push(at(x, y), at(x, y + s), at(x + s, y), at(x, y + s), at(x + s, y + s), at(x + s, y)); continue; }
    const ring = [], walk = (x0, y0, dx, dy, fine) => { for (let k = 0; k < s; k += fine ? 1 : s) ring.push([x0 + dx * k, y0 + dy * k]); }; walk(x, y, 0, 1, l); walk(x, y + s, 1, 0, b); walk(x + s, y + s, 0, -1, r); walk(x + s, y, -1, 0, t);
    const from = ring.findIndex(q => q[0] === (r ? x : x + s) && q[1] === (b ? y : y + s)), p = k => at(...ring[(from + k) % ring.length]); for (let k = 1; k < ring.length - 1; k++) idx.push(p(0), p(k), p(k + 1)); }
  starts.push(idx.length); return Object.assign(new T.BufferAttribute(new Uint16Array(idx), 1), { starts }); // starts: where the triangles of each square begin
}

C.Paint = class Paint {
  constructor(sim) {
    this.sim = sim;
    const f = (data, w, h, format, type) => { const t = new T.DataTexture(data, w, h, format, type); t.needsUpdate = true; return t; };
    this.depth = f(sim.depth, W, H, T.RedFormat, T.FloatType);
    const pal = new Uint8Array(C.ERAS.flatMap(e => e.paints.flatMap(p => [...hex(p[0]), p[2] || 0])));
    this.u = { depthMap: { value: this.depth }, paints: { value: f(pal, 11, ERA_N, T.RGBAFormat, T.UnsignedByteType) }, coverA: { value: null }, coverB: { value: null },
      ends: { value: C.ERAS.map(e => e.end) }, bandN: { value: C.ERAS.map(e => e.bands) }, metres: { value: C.ERAS.map(e => e.z1) }, era: { value: 0 }, time: { value: 0 }, cellM: { value: C.cell }, wideM: { value: C.wide }, tallM: { value: C.tall }, goo: { value: [0, 1, 2, 3].map(() => new T.Vector4()) },
      avg: { value: rgb.map(r => new T.Vector3(...[0, 1, 2].map(i => (r.reduce((s, c) => s + (c[i] / 255) ** 2.2, 0) / r.length) ** (1 / 2.2)))) } };
    this.covers = []; this.group = new T.Group(); this.group.add(...this.face(), ...this.sides()); this.setEra();
  }

  cover(i) {
    if (!this.covers[i]) { const c = C.drawCover(i), t = new T.CanvasTexture(c); t.flipY = false; t.anisotropy = 8; t.colorSpace = T.NoColorSpace;
      const s = document.createElement('canvas'); s.width = 160; s.height = 100; const g = s.getContext('2d', { willReadFrequently: true }); g.drawImage(c, 0, 0, 160, 100); this.covers[i] = { t, small: g.getImageData(0, 0, 160, 100).data }; }
    return this.covers[i];
  }
  // open: how far a wider room has opened up, 0 to 1
  setEra(open = 1) { // only the picture being scraped and the one underneath are kept
    const k = this.sim.era; this.fit(k, open); this.u.era.value = k; this.u.coverA.value = this.cover(k).t; this.u.coverB.value = this.cover(k + 1).t;
    this.covers.forEach((c, i) => { if (c && i !== k && i !== k + 1) { c.t.dispose(); delete this.covers[i]; } });
  }

  fit(era, open) { C.fit(era, open); this.u.cellM.value = C.cell; this.u.wideM.value = C.wide; this.u.tallM.value = C.tall; this.lay(); this.onFit?.(); }

  // For the title screen: a pretend tunnel, dug evenly to one depth, away from the real room. pose(null) puts things back.
  pose(coats, x = 60) {
    this.posed?.forEach(t => t.dispose()); this.posed = null; this.flat = coats ?? undefined; this.group.position.x = coats === null ? 0 : x; if (coats === null) { this.u.depthMap.value = this.depth; this.setEra(); return; } this.fit(0, 1);
    const d = new Float32Array(W * H); for (let i = 0; i < d.length; i++) d[i] = coats; const t = new T.DataTexture(d, W, H, T.RedFormat, T.FloatType); t.needsUpdate = true; const k = C.ERAS.findIndex(e => e.end > coats), pics = [k, k + 1].map(i => { const c = new T.CanvasTexture(C.drawCover(i)); c.flipY = false; c.anisotropy = 8; c.colorSpace = T.NoColorSpace; return c; });
    this.posed = [t, ...pics]; this.u.depthMap.value = t; this.u.era.value = k; this.u.coverA.value = pics[0]; this.u.coverB.value = pics[1];
  }

  face() {
    const pos = new Float32Array((TILE + 1) ** 2 * 3); for (let y = 0, n = 0; y <= TILE; y++) for (let x = 0; x <= TILE; x++, n += 3) { pos[n] = x; pos[n + 1] = y; } const spots = new T.BufferAttribute(pos, 3); // in cells, from the corner of a tile
    const m = new T.MeshStandardMaterial({ roughness: 0.78, side: T.DoubleSide });
    m.onBeforeCompile = s => { Object.assign(s.uniforms, this.u);
      s.vertexShader = s.vertexShader.replace('#include <common>', `#include <common>\n${COMMON}\nattribute vec2 tile; varying vec2 vCell; varying vec3 vGo;`).replace('#include <beginnormal_vertex>', 'vec3 objectNormal = vec3(0., 0., 1.);')
        .replace('#include <begin_vertex>', `vCell = position.xy + tile; ivec2 at = ivec2(vCell); float sunk = .25*(cell(at)+cell(at-ivec2(1,0))+cell(at-ivec2(0,1))+cell(at-1)); // what smoothDepth comes to on the corner of a cell
          vec3 transformed = vec3(vCell.x*cellM-wideM*.5, tallM-vCell.y*cellM, -(metresTo(era) + (sunk-startOf(era))*perCoat(era)));${GO}`);
      s.fragmentShader = s.fragmentShader.replace('#include <common>', `#include <common>\n${COMMON}\nvarying vec2 vCell; varying vec3 vGo;`)
        .replace('#include <map_fragment>', `${PEEK}
          vec3 sd = smoothDepth(vCell); float e0 = startOf(era), e1 = ends[era], bn = bandN[era], u = clamp((sd.x-e0)/(e1-e0), 0., 1.), rate = bn/(e1-e0);
          bool under = u > 1.-.35/bn; float b = under ? bn : min(wander(u*bn, bn, vCell), bn-.001), bi = floor(b+1e-4), f = max(b-bi,0.);
          vec2 cuv = vCell/GRID; vec3 picA = texture2D(coverA, cuv).rgb, picB = texture2D(coverB, cuv).rgb, col = under ? picB : bi < 1. ? picA : stripe(era, bi, vCell);
          float w = fwidth(b); if(!under && bi>=1.) col = mix(col, avg[era], smoothstep(.7,2.2,w));
          vec2 g = sd.yz*rate; float m = length(g)+1e-5; vec2 dir = g/m; float lit = dot(dir, normalize(vec2(.75,-.65)));
          float thin = clamp(.004/((e1-e0)*perCoat(era)/bn), .0, 1.), edge = smoothstep(.004,.03,m)*(1.-smoothstep(1.5,5.,m))*mix(.35,1.,thin);
          col *= 1. - edge*(.14+.40*max(-lit,0.))*(1.-smoothstep(0.,2.4,f/m));
          col += edge*(.04+.24*max(lit,0.))*(1.-smoothstep(0.,.8,(1.-f)/m))*(col+.12);
          col *= 1. + (pNoise(vec2(vCell.x*.03, vCell.y*1.3)+pHash(vec2(bi,3.))*50.)-.5)*.05 + (pHash(floor(vCell*3.))-.5)*.02;
          for(int i=0;i<4;i++) if(goo[i].w>0.) { float r = length(vCell-goo[i].xy)/max(goo[i].z,1.) + (pNoise(vCell*.09+float(i))-.5)*.5; col = mix(col, vec3(.95,.36,.60)+.25*pNoise(vCell*.25+time*3.), (1.-smoothstep(.85,.95,r))*goo[i].w); }
          diffuseColor.rgb = lin(col);`)
        .replace('#include <normal_fragment_maps>', `
          vec2 slope = vec2(sd.y,-sd.z)*perCoat(era)/cellM + vec2(g.x,-g.y)*thin*.55/(1.+m*.6);
          slope += (vec2(pNoise(vCell*.8),pNoise(vCell*.8+40.))-.5)*.07;
          normal = normalize((viewMatrix*vec4(normalize(vec3(slope,1.)),0.)).xyz);`); };
    this.levels = SKIP.map(s => { const g = new T.InstancedBufferGeometry(), a = new T.InstancedBufferAttribute(new Float32Array(TILES * 2), 2); a.setUsage(T.DynamicDrawUsage); g.setAttribute('position', spots); g.setAttribute('tile', a); g.setIndex(patch(s)); g.instanceCount = 0; const mesh = new T.Mesh(g, m); mesh.frustumCulled = false; mesh.receiveShadow = true; mesh.renderOrder = 1; return Object.assign(mesh, { list: a, was: new Float32Array(TILES * 2) }); }); // after everything in front of it, so what is hidden costs nothing
    this.off = SKIP.map(() => new Float32Array(TILES)); this.near = new Float32Array(TILES); this.far = new Float32Array(TILES); this.fussy = new Float32Array(TILES); this.used = new Uint8Array(TILES); this.grid = new Float64Array((TILE + 1) ** 2); this.turn = 0; this.blur = 1; return this.levels; // blur: how far a point may be from where it should be, in pixels on the screen
  }

  // Measure a tile: its nearest and farthest depth, and how far out each simpler mesh would be at worst. All in coats.
  measure(t) {
    const n = TILE + 1, x0 = t % ACROSS * TILE, y0 = (t / ACROSS | 0) * TILE, d = this.sim.depth, v = this.grid; let lo = Infinity, hi = -Infinity, k = 0;
    for (let y = y0; y <= y0 + TILE; y++) { const a = Math.max(0, y - 1) * W, b = Math.min(H - 1, y) * W; let x = Math.max(0, x0 - 1), last = d[a + x] + d[b + x]; for (let i = 0; i < n; i++) { x = Math.min(W - 1, x0 + i); const now = d[a + x] + d[b + x], m = (last + now) * 0.25; last = now; v[k++] = m; if (m < lo) lo = m; if (m > hi) hi = m; } }
    this.near[t] = lo; this.far[t] = hi; this.sim.moved[t] = 0; let sum = 0; if (hi - lo < 1e-9 * hi) { for (let q = 1; q < SKIP.length; q++) this.off[q][t] = 0; return; }
    for (let q = 1; q < SKIP.length; q++) { const s = SKIP[q], h = s >> 1; let most = 0; // leaving out the points half way along each side and in the middle of a square. The errors add up from one mesh to the next
      for (let y = 0; y <= TILE; y += s) for (let x = 0; x <= TILE; x += s) { const a = y * n + x, right = x < TILE, down = y < TILE; let e; if (right && (e = Math.abs(v[a + h] - (v[a] + v[a + s]) * 0.5)) > most) most = e; if (down && (e = Math.abs(v[a + h * n] - (v[a] + v[a + s * n]) * 0.5)) > most) most = e; if (right && down && (e = Math.abs(v[a + h * n + h] - (v[a + s] + v[a + s * n]) * 0.5)) > most) most = e; }
      this.off[q][t] = sum += most; }
  }

  // Before each picture: which tiles can be seen, and how simply each can be drawn. high: how many pixels tall the picture is.
  see(cam, high) {
    const { sim, levels, near, far, fussy, off } = this, moved = sim.moved, flat = this.flat, k = this.u.era.value, e = C.ERAS[k], each = (e.z1 - e.z0) / (e.end - e.start), left = this.group.position.x - C.wide / 2, S = TILE * C.cell, half = S / 2, c = cam.position, f = cam.getWorldDirection(DIR), zoom = high / 2 * cam.projectionMatrix.elements[5], thin = 1 / Math.hypot(1, 1 / cam.projectionMatrix.elements[0], 1 / cam.projectionMatrix.elements[5]), late = performance.now() + 0.7;
    VIEW.setFromProjectionMatrix(MAT.multiplyMatrices(cam.projectionMatrix, cam.matrixWorldInverse)); for (const m of levels) m.count = 0;
    if (flat === undefined) this.mind(each); // things that lie almost flat on the paint need it to be exactly where it is
    for (let i = 0, from = this.turn; i < TILES; i++) {
      const t = (i + from) % TILES, tx = t % ACROSS, ty = t / ACROSS | 0; let slip = flat === undefined ? moved[t] : 0; if (slip === Infinity) { this.measure(t); slip = 0; }
      const x = left + tx * S, y = C.tall - ty * S, z0 = -C.deep(flat ?? near[t]), z1 = -C.deep(flat ?? Math.min(sim.floor, far[t] + slip)); BOX.min.set(x, y - S, z1); BOX.max.set(x + S, y, z0); if (!VIEW.intersectsBox(BOX)) continue;
      let use = SKIP.length - 1; if (flat === undefined) {
        const dx = x + half - c.x, dy = y - half - c.y, dz = (z0 + z1) / 2 - c.z, away = Math.max(BOX.distanceToPoint(c) * thin, dx * f.x + dy * f.y + dz * f.z - half * 1.42 - (z0 - z1) / 2, 0.03), may = Math.min(this.blur * away * away / (zoom * (Math.hypot(dx, dy) + half * 1.42)), fussy[t]) / each, pick = more => { let q = SKIP.length - 1; while (q && off[q][t] + more > may) q--; return q; };
        use = pick(slip); if (slip && use < SKIP.length - 1 && performance.now() < late) { this.measure(t); this.turn = (t + 1) % TILES; use = pick(0); } } // it has been scraped since it was measured, so be careful until it is measured again. They take turns
      this.used[t] = use; const m = levels[use]; m.list.array[m.count * 2] = tx * TILE; m.list.array[m.count++ * 2 + 1] = ty * TILE;
    }
    for (const m of levels) { m.visible = m.count > 0; m.geometry.instanceCount = m.count; let same = true; for (let i = 0; i < m.count * 2; i++) if (m.was[i] !== m.list.array[i]) { same = false; m.was[i] = m.list.array[i]; } if (!same) m.list.needsUpdate = true; }
  }
  // How much nearer (in metres) the wall is drawn here than it really is, because this tile is drawn with a simpler mesh. For small things that sit on the paint.
  lift(x, y) {
    const q = this.used[Math.min(DOWN - 1, y / TILE | 0) * ACROSS + Math.min(ACROSS - 1, x / TILE | 0)]; if (!q) return 0; const x0 = Math.min(ACROSS - 1, x / TILE | 0) * TILE, y0 = Math.min(DOWN - 1, y / TILE | 0) * TILE, d = this.sim.depth, n = TILE + 1;
    const sunk = i => { const a = x0 + i % n, b = y0 + (i / n | 0), l = Math.max(0, a - 1), r = Math.min(W - 1, a), t = Math.max(0, b - 1) * W, u = Math.min(H - 1, b) * W; return (d[t + l] + d[t + r] + d[u + l] + d[u + r]) / 4; };
    const drawn = level => { const s = SKIP[level], { array, starts } = this.levels[level].geometry.index, k = Math.min(TILE / s - 1, (y - y0) / s | 0) * (TILE / s) + Math.min(TILE / s - 1, (x - x0) / s | 0); let best = -1, out = 0;
      for (let i = starts[k]; i < starts[k + 1]; i += 3) { const [a, b, c] = [array[i], array[i + 1], array[i + 2]], ax = a % n, ay = a / n | 0, bx = b % n - ax, by = (b / n | 0) - ay, cx = c % n - ax, cy = (c / n | 0) - ay, px = x - x0 - ax, py = y - y0 - ay, area = bx * cy - by * cx, v = (px * cy - py * cx) / area, w = (bx * py - by * px) / area, inside = Math.min(v, w, 1 - v - w); if (inside > best) { best = inside; out = sunk(a) * (1 - v - w) + sunk(b) * v + sunk(c) * w; } }
      return out; };
    return C.deep(drawn(0)) - C.deep(drawn(q));
  }
  mind(each) {
    const { sim, fussy, far } = this, mark = (x, y, r, v, d = 0) => { for (let j = Math.max(0, (y - r) / TILE | 0); j <= Math.min(DOWN - 1, (y + r) / TILE | 0); j++) for (let i = Math.max(0, (x - r) / TILE | 0); i <= Math.min(ACROSS - 1, (x + r) / TILE | 0); i++) { const t = j * ACROSS + i; if (far[t] + sim.moved[t] >= d && fussy[t] > v) fussy[t] = v; } };
    fussy.fill(1); for (const l of sim.loot) if (l.huge) for (let i = -2; i < 3; i++) mark(l.x + i * 76, l.y, 92, 0.0016, l.d); else mark(l.x, l.y, 24, 0.0005, l.d); for (const s of sim.spots) if (s.kind === 'corner') for (let a = 0; a < s.at + 70; a += 25) mark(s.x0 + s.ux * a, s.y0 + s.uy * a, s.half * 1.3, 0.001); else mark(s.x, s.y, 30, 0.001);
  }

  sides() { // floor, ceiling and both walls of the tunnel, hidden behind the face until it recedes
    const m = new T.MeshStandardMaterial({ roughness: 0.42 }), LONG = C.deep(C.TOTAL) + 0.6;
    m.onBeforeCompile = s => { Object.assign(s.uniforms, this.u);
      s.vertexShader = s.vertexShader.replace('#include <common>', '#include <common>\nattribute vec2 spot; varying vec2 vSpot; varying vec3 vW;').replace('#include <begin_vertex>', '#include <begin_vertex>\nvW = (modelMatrix*vec4(position,1.)).xyz; vSpot = spot;');
      s.fragmentShader = s.fragmentShader.replace('#include <common>', `#include <common>\n${COMMON}\nvarying vec3 vW; varying vec2 vSpot;`)
        .replace('#include <map_fragment>', `
          float d = max(0., -vW.z), e0 = 0., e1 = metres[0], bn = bandN[0]; int k = 0;
          for(int i=0;i<ERA_N;i++){ e1=metres[i]; bn=bandN[i]; k=i; if(d<e1) break; if(i<ERA_N-1) e0=metres[i]; }
          vec2 at = vSpot; float raw = (d-e0)/(e1-e0)*bn, w = fwidth(vW.z)*bn/(e1-e0)+1e-4, along = at.x + at.y; vec3 col = avg[k]; // not of raw: that jumps where two rooms meet
          if(w < 1.5) { float b = clamp(wander(raw, bn, at), 0., bn), bi = floor(b), f = b-bi; col = mix(stripe(k, max(bi,1.), at), col, smoothstep(.45,1.5,w));
            col *= 1. - .35*(1.-smoothstep(0.,max(w*1.5,.05),min(f,1.-f)))*(1.-smoothstep(.2,.8,w)); } // farther than that, the coats blur into one colour
          col *= .93 + .14*pNoise(vec2(along*.09, raw*.6)); col = mix(vec3(dot(col, vec3(.3,.59,.11))), col, .55) * .9; diffuseColor.rgb = lin(col);`) // paler than the wall in front of you, so that you can see where the digging is
        .replace('#include <normal_fragment_maps>', `
          vec3 bump = vec3(pNoise(vec2(along*.05, vW.z*9.)), pNoise(vec2(along*.05+7., vW.z*9.+3.)), pNoise(vec2(along*.05+3., vW.z*14.)))-.5;
          normal = normalize(normal + (viewMatrix*vec4(bump*.28,0.)).xyz);`); };
    // Every stretch of the tunnel has a floor, a ceiling and two sides, and where a wider one begins, the step between them: left, right and above. at: which cells of the wall they line up with
    const plane = at => { const g = new T.PlaneGeometry(1, 1), p = g.attributes.position, a = new Float32Array(8); for (let i = 0; i < 4; i++) a.set(at(p.getX(i), p.getY(i)), i * 2); g.setAttribute('spot', new T.BufferAttribute(a, 2)); const o = new T.Mesh(g, m); o.receiveShadow = true; o.renderOrder = 2; o.visible = false; return o; };
    this.long = LONG; this.stretches = C.CUTS.map(() => ({ floor: plane(x => [(x + 0.5) * W, H]), top: plane(x => [(x + 0.5) * W, 0]), left: plane((x, y) => [0, (0.5 - y) * H]), right: plane((x, y) => [W, (0.5 - y) * H]), stepL: plane((x, y) => [x * 90, (0.5 - y) * H]), stepR: plane((x, y) => [x * 90 + 300, (0.5 - y) * H]), stepT: plane((x, y) => [(x + 0.5) * W, y * 90]) }));
    return this.stretches.flatMap(o => Object.values(o));
  }
  // Put every stretch where it belongs. For the title there is only the first one.
  lay() {
    const { long } = this, open = C.CUTS.filter(c => c.era <= C.fitted), put = (o, w, h, x, y, z, rx, ry) => { o.visible = w > 0.001 && h > 0.001; o.scale.set(w, h, 1); o.position.set(x, y, z); o.rotation.set(rx, ry, 0); }, q = Math.PI / 2;
    this.stretches?.forEach((o, i) => { const c = open[i]; if (!c) { for (const p of Object.values(o)) p.visible = false; return; }
      const s = C.spanAt(c.z), was = i ? open[i - 1].s : s, end = open[i + 1]?.z ?? long, len = end - c.z, mid = -(c.z + end) / 2, w = WIDE * s, h = TALL * s;
      put(o.floor, w, len, 0, 0, mid, -q, 0); put(o.top, w, len, 0, h, mid, q, 0); put(o.left, len, h, -w / 2, h / 2, mid, 0, q); put(o.right, len, h, w / 2, h / 2, mid, 0, -q);
      const side = (w - WIDE * was) / 2; put(o.stepL, side, h, -(WIDE * was + side) / 2, h / 2, -c.z, 0, Math.PI); put(o.stepR, side, h, (WIDE * was + side) / 2, h / 2, -c.z, 0, Math.PI); put(o.stepT, WIDE * was, h - TALL * was, 0, (h + TALL * was) / 2, -c.z, 0, Math.PI); });
  }

  update(dt) {
    this.u.time.value += dt; const s = this.sim, p = s.patch; if (s.dirty) { this.depth.needsUpdate = true; s.dirty = false; s.moved.fill(Infinity); } else if (p.x1 >= p.x0) this.send(p.x0, p.y0, p.x1, p.y1); s.clean();
    this.u.goo.value.forEach((v, i) => { const s = this.sim.splashes[i]; s ? v.set(s.x, s.y, s.r, Math.min(0.8, s.left)) : (v.w = 0); });
  }

  send(x0, y0, x1, y1) { // only the part of the wall that changed
    const c = this.gl?.getContext(), on = c && this.gl.properties.get(this.depth).__webglTexture; if (!on) { this.depth.needsUpdate = true; return; }
    this.gl.state.activeTexture(c.TEXTURE0); this.gl.state.bindTexture(c.TEXTURE_2D, on); c.pixelStorei(c.UNPACK_FLIP_Y_WEBGL, false); c.pixelStorei(c.UNPACK_PREMULTIPLY_ALPHA_WEBGL, false); c.pixelStorei(c.UNPACK_ALIGNMENT, 4); c.pixelStorei(c.UNPACK_ROW_LENGTH, W);
    c.texSubImage2D(c.TEXTURE_2D, 0, x0, y0, x1 - x0 + 1, y1 - y0 + 1, c.RED, c.FLOAT, this.sim.depth, y0 * W + x0); c.pixelStorei(c.UNPACK_ROW_LENGTH, 0);
  }

  // Colour (0-255) of the paint at a depth, for flakes.
  colourAt(d, x, y) {
    const k = this.sim.era, e0 = this.sim.start, e = C.ERAS[k], b = Math.floor((d - e0) / (e.end - e0) * e.bands + 1e-4);
    if (b >= 1 && b < e.bands) return rgb[k][(b - 1) % 11];
    const p = this.cover(b < 1 ? k : k + 1).small, i = (Math.max(0, Math.min(99, y / H * 100 | 0)) * 160 + Math.max(0, Math.min(159, x / W * 160 | 0))) * 4; return [p[i], p[i + 1], p[i + 2]];
  }
  paintName() { const s = this.sim, e = C.ERAS[s.era], b = Math.floor((s.coats - s.start) / (e.end - s.start) * e.bands); return b < 1 ? e.name : e.paints[(b - 1) % 11][1]; }

  // Where a ray meets the paint, in cells plus world position. Null if out of reach.
  hit(o, d, reach) {
    let last = null; const { wide, tall, cell } = C, step = 0.012 * Math.sqrt(C.span);
    for (let t = 0; t <= reach; t += step) { const x = o.x + d.x * t, y = o.y + d.y * t, z = o.z + d.z * t; if (z > 0.004) continue;
      const s = C.spanAt(-z); if (Math.abs(x) > WIDE / 2 * s || y < 0 || y > TALL * s) return z > -0.02 ? null : last; const cx = (x + wide / 2) / cell, cy = (tall - y) / cell; last = null;
      if (C.deep(this.sim.depthAt(cx, cy)) <= -z + 0.012) return { cx, cy, dist: t, p: new T.Vector3(x, y, z) }; }
    return null;
  }
  world(cx, cy, out = new T.Vector3()) { return out.set(cx * C.cell - C.wide / 2, C.tall - cy * C.cell, -C.deep(this.sim.depthAt(cx, cy))); }
  // Is there paint where a body would be? An upright cylinder, checked against every cell it touches, so that nothing thin slips past. A few stray cells do not count.
  blocked(x, z, r, y0, y1, few = 0.0018) {
    if (z - r >= 0) return false; const s = C.spanAt(Math.max(0, -z - r)), w = z > 0 ? Math.sqrt(r * r - z * z) : r; if (Math.abs(x) + w > C.WIDE / 2 * s || y1 > C.TALL * s) return true;
    const { sim } = this, e = C.ERAS[sim.era], per = (e.end - e.start) / (e.z1 - e.z0), { wide, tall, cell } = C, a = Math.max(0, Math.ceil((x - w + wide / 2) / cell)), b = Math.min(W - 1, Math.floor((x + w + wide / 2) / cell)), top = Math.max(0, Math.floor((tall - y1) / cell)), low = Math.min(H - 1, Math.ceil((tall - y0) / cell)), most = few / (cell * cell * 3); let n = 0;
    for (let i = a; i <= b; i++) { const d = (i + 0.5) * cell - wide / 2 - x, need = Math.sqrt(Math.max(0, r * r - d * d)) - z; if (need <= e.z0) continue; const c = Math.min(e.end, e.start + (need - e.z0) * per) - 1e-6; if (need > e.z1 + 0.001) return true; for (let j = top; j <= low; j += 3) if (sim.depth[j * W + i] < c && ++n > most) return true; }
    return false;
  }
  solid(x, y, z) { const s = z < 0 && C.spanAt(-z); return z < 0 && (Math.abs(x) > WIDE / 2 * s || y > TALL * s || -z > C.deep(this.sim.depthAt((x + C.wide / 2) / C.cell, (C.tall - y) / C.cell))); }
};
}
