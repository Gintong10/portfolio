// Doing less work for the same picture, so that the game runs on slow computers.
{
const C = globalThis.Coats, T = THREE;

// A light that is off, out of range or behind a surface adds nothing, so do not work out how much nothing it is. Shadows are looked up nine times and more for each pixel.
{ const RE = 'RE_Direct( directLight, geometryPosition, geometryNormal, geometryViewDir, geometryClearcoatNormal, material, reflectedLight );', lit = 'if ( directLight.visible && dot( geometryNormal, directLight.direction ) > 0.0 ) ', SUN = 'directLight.color *= ( directLight.visible && receiveShadow ) ? getShadow( directionalShadowMap';
  T.ShaderChunk.lights_fragment_begin = T.ShaderChunk.lights_fragment_begin.replaceAll(RE, lit + RE).replace(SUN, lit + SUN); }

// ---- welding: pieces of a model that never move against each other become one thing to draw. A dog is a hundred balls, and each one used to be sent to the graphics card on its own, twice.
// Colour, roughness and shine go into the shape, so pieces of different colours can share one material.
const shared = {}, plain = m => m.isMeshStandardMaterial && !m.isMeshPhysicalMaterial && !m.map && !m.emissiveMap && !m.alphaTest && !m.polygonOffset && !m.vertexColors && !m.flatShading && !m.emissive.getHex() && m.fog && m.depthWrite && m.depthTest;
const shine = s => { s.vertexShader = s.vertexShader.replace('#include <common>', '#include <common>\nattribute vec2 shine; varying vec2 vShine;').replace('#include <begin_vertex>', '#include <begin_vertex>\nvShine = shine;'); s.fragmentShader = s.fragmentShader.replace('#include <common>', '#include <common>\nvarying vec2 vShine;').replace('#include <roughnessmap_fragment>', 'float roughnessFactor = vShine.x;').replace('#include <metalnessmap_fragment>', 'float metalnessFactor = vShine.y;'); };
const coat = m => shared[`${m.side},${m.shadowSide}`] ??= Object.assign(new T.MeshStandardMaterial({ vertexColors: true, side: m.side, shadowSide: m.shadowSide }), { onBeforeCompile: shine });
const done = new WeakSet(), V = new T.Vector3(), N = new T.Matrix3();

function join(list, mixed) {
  let points = 0, corners = 0; for (const { o } of list) { const g = o.geometry; points += g.attributes.position.count; corners += g.index ? g.index.count : g.attributes.position.count; }
  const pos = new Float32Array(points * 3), nor = new Float32Array(points * 3), uv = mixed ? null : new Float32Array(points * 2), col = mixed && new Float32Array(points * 3), shiny = mixed && new Float32Array(points * 2), idx = points > 65535 ? new Uint32Array(corners) : new Uint16Array(corners); let p = 0, i = 0;
  for (const { o, m } of list) { const g = o.geometry, a = g.attributes, n = a.position.count, k = o.material; N.getNormalMatrix(m);
    for (let j = 0; j < n; j++) { const q = p + j; V.fromBufferAttribute(a.position, j).applyMatrix4(m).toArray(pos, q * 3); V.fromBufferAttribute(a.normal, j).applyMatrix3(N).normalize().toArray(nor, q * 3); if (mixed) { k.color.toArray(col, q * 3); shiny[q * 2] = k.roughness; shiny[q * 2 + 1] = k.metalness; } else if (a.uv) { uv[q * 2] = a.uv.getX(j); uv[q * 2 + 1] = a.uv.getY(j); } }
    const c = g.index ? g.index.count : n, at = j => p + (g.index ? g.index.getX(j) : j), flip = m.determinant() < 0; for (let j = 0; j < c; j += 3) { idx[i++] = at(j); idx[i++] = at(j + (flip ? 2 : 1)); idx[i++] = at(j + (flip ? 1 : 2)); } p += n; }
  const g = new T.BufferGeometry(); g.setAttribute('position', new T.BufferAttribute(pos, 3)); g.setAttribute('normal', new T.BufferAttribute(nor, 3)); if (uv) g.setAttribute('uv', new T.BufferAttribute(uv, 2)); if (mixed) { g.setAttribute('color', new T.BufferAttribute(col, 3)); g.setAttribute('shine', new T.BufferAttribute(shiny, 2)); } g.setIndex(new T.BufferAttribute(idx, 1)); return g;
}

// moves: everything under root that the game moves, hides or replaces, and materials that change colour. Each of those is welded on its own.
C.weld = (root, moves = []) => {
  const keep = new Set(moves.flat(3).filter(Boolean)), piles = new Map(), empty = []; done.add(root);
  const visit = (node, base) => { for (const o of [...node.children]) {
    if (keep.has(o)) { if (!done.has(o)) C.weld(o, moves); continue; } o.updateMatrix(); const m = base.clone().multiply(o.matrix);
    if (o.isMesh) { const k = o.material; if (o.isInstancedMesh || o.children.length || !o.visible || k.transparent || !k.visible) continue; const mixed = plain(k) && !keep.has(k), key = [mixed ? coat(k).uuid : k.uuid, o.castShadow, o.receiveShadow, o.renderOrder].join(); if (!piles.has(key)) piles.set(key, { mixed, list: [] }); piles.get(key).list.push({ o, m, node }); }
    else if (o.type === 'Group' && o.visible) { visit(o, m); empty.push(o); } } };
  visit(root, new T.Matrix4());
  for (const { mixed, list } of piles.values()) { if (list.length < 2) continue; const { o } = list[0], one = new T.Mesh(join(list, mixed), mixed ? coat(o.material) : o.material); one.castShadow = o.castShadow; one.receiveShadow = o.receiveShadow; one.renderOrder = o.renderOrder; for (const q of list) q.node.remove(q.o); root.add(one); }
  for (const g of empty) if (!g.children.length) g.removeFromParent(); return root;
};

// ---- one of everything that only turns up later: money, strips, other dogs. The graphics card takes a moment to get ready for each new kind of thing, and that moment used to be in the middle of play.
// They are kept for as long as the game runs, because what nobody uses any more is forgotten.
C.rehearse = (scene, loot) => {
  const g = new T.Group(), map = C.picture(4, 4, c => c.fillRect(0, 0, 4, 4)), flat = new T.PlaneGeometry(0.01, 0.01), all = [], add = (m, cast, get, geo = flat, o = new T.Mesh(geo, m)) => { o.castShadow = cast; o.receiveShadow = get; o.frustumCulled = false; o.position.set(0, 0.5, 3); all.push(o); return o; };
  const money = [{ v: 1 }, { k: C.CURIOS[0].id }].map(l => Object.assign(l, { x: 320, y: 200, a: 0, d: 0 })); for (const l of money) { loot.bury(l); all.push(loot.buried.get(l)); loot.buried.delete(l); loot.loose(l); all.push(loot.found.pop().m); }
  for (const side of [T.FrontSide, T.BackSide, T.DoubleSide]) for (const get of [true, false]) { add(C.std('#ffffff', 0.5, { side }), true, get); add(C.std('#ffffff', 0.5, { side, map }), true, get); add(C.std('#ffffff', 0.5, { side, transparent: true }), false, get); add(C.std('#ffffff', 0.5, { side, map, transparent: true }), false, get);
    const m = coat({ side, shadowSide: null }); add(m, true, get, join([{ o: new T.Mesh(flat, C.std('#ffffff', 0.5)), m: new T.Matrix4() }], true)); }
  for (const o of [{}, { map }]) for (const side of [T.FrontSide, T.DoubleSide]) add(new T.MeshBasicMaterial({ ...o, side, transparent: true, depthWrite: false }), false, false);
  add(null, true, true, flat, new T.InstancedMesh(flat, C.std('#ffffff', 0.5), 1)); C.kept = all; for (const o of all) { o.frustumCulled = false; g.add(o); } scene.add(g); return () => scene.remove(g);
};

// ---- the sun's shadows. They are drawn again only when something that casts one has changed, and its shadow could fall somewhere in the picture. Otherwise the last ones are still right.
C.Shade = class Shade {
  constructor(gl, sun) { Object.assign(this, { gl, sun, known: new Map(), turn: 0, rest: 1, skipped: 0, view: new T.Frustum(), mat: new T.Matrix4(), dir: new T.Vector3(), end: new T.Vector3(), ball: new T.Sphere() }); gl.shadowMap.autoUpdate = false; }
  // Could the shadow of a ball be seen? It runs from the ball, along the light, until it is through the floor or the far wall.
  falls(c, r) { const d = this.dir; r += 0.05; const far = Math.max(0, Math.min(14, (c.y + r) / -d.y, (c.x + r + 2.9) / -d.x)), e = this.end.copy(c).addScaledVector(d, far); for (const p of this.view.planes) if (p.distanceToPoint(c) < -r && p.distanceToPoint(e) < -r) return false; return true; }
  look(scene, cam) {
    const { sun, known, ball } = this, map = this.gl.shadowMap; if (!sun.castShadow) { known.clear(); return; }
    if (!sun.shadow.map) known.clear(); sun.shadow.updateMatrices(sun); const light = sun.shadow.getFrustum(); this.dir.setFromMatrixPosition(sun.target.matrixWorld).sub(this.end.setFromMatrixPosition(sun.matrixWorld)).normalize(); this.view.setFromProjectionMatrix(this.mat.multiplyMatrices(cam.projectionMatrix, cam.matrixWorldInverse));
    let need = !sun.shadow.map; const turn = ++this.turn, now = this.now ??= []; now.length = 0;
    scene.traverseVisible(o => { if (!o.isMesh || !o.castShadow) return; const g = o.geometry, own = o.userData.ball; if (own) ball.copy(own); else if (!o.isInstancedMesh) { if (!g.boundingSphere) g.computeBoundingSphere(); ball.copy(g.boundingSphere).applyMatrix4(o.matrixWorld); } if (!o.isInstancedMesh && !light.intersectsSphere(ball)) return;
      const was = known.get(o), e = o.matrixWorld.elements, v = g.attributes.position.version, n = o.isInstancedMesh ? o.count : 1; now.push(o); let same = was && was.v === v && was.n === n; if (same) for (let i = 0; i < 16; i++) if (was.e[i] !== e[i]) { same = false; break; } if (was) was.turn = turn;
      if (!same && !need) need = o.isInstancedMesh || this.falls(ball.center, ball.radius) || (was && this.falls(was.c, was.r)); });
    if (!need) for (const was of known.values()) if (was.turn !== turn && this.falls(was.c, was.r)) { need = true; break; } // something has gone
    if (!need || (sun.shadow.map && ++this.skipped < this.rest)) return; this.skipped = 0; map.needsUpdate = true;
    for (const o of now) { let k = known.get(o); if (!k) known.set(o, k = { e: new Float64Array(16), c: new T.Vector3() }); const own = o.userData.ball; if (own) ball.copy(own); else if (!o.isInstancedMesh) ball.copy(o.geometry.boundingSphere).applyMatrix4(o.matrixWorld); k.e.set(o.matrixWorld.elements); k.v = o.geometry.attributes.position.version; k.n = o.isInstancedMesh ? o.count : 1; k.c.copy(ball.center); k.r = ball.radius; k.turn = turn; }
    for (const [o, k] of known) if (k.turn !== turn) known.delete(o);
  }
};
}
