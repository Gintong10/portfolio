// The wall, the bucket and the money. No drawing here, so tools/balance.js can run it in Node.
{
const C = globalThis.Coats, { W, H } = C, N = W * H, TILE = 40, ACROSS = W / TILE, DOWN = H / TILE, CLEAR_AT = 0.88, RELEASE_TIME = 1.6;
// There used to be more levels of everything, and each did less. What a save has is changed into the fewest new levels that do at least as much, so nobody ends up weaker.
const up = (now, step) => Math.ceil(Math.log(now) / Math.log(step) - 0.02), some = (l, each) => Math.ceil(l / each);
const STEPS = { sharp: l => up(1.25 ** l, C.RATE.sharp), wide: l => some(l * 0.08, C.RATE.wide), swing: (l, s) => Math.ceil(((s.v < 5 ? 1 + 0.1 * l : C.RATE.slow + 0.15 * l) - C.RATE.slow) / C.RATE.swing - 0.02), brittle: l => some(l, 2.4), crew: l => some(l, 1.25), dealer: l => up(1 + 0.15 * l, C.RATE.dealer), strip: l => some(l, 2), hose: l => some(l, 2), damp: l => some(l, 1.8), pecker: l => some(l, 1.5), termites: l => some(l, 1.6), nose: l => some(l, 1.75), goat: l => some(l, 1.4) };
// How sharp people usually are when they start on each room. The paint got harder at the same time as everything got stronger, so older saves are helped up to this.
const USUAL = [0, 2, 3, 5, 5, 6, 7, 7, 8, 9, 10, 11, 12, 12, 13, 13, 15, 16];
const GIVES = [0.07, 0.15, 0.27, 0.43, 1]; // how much of a strip is loose after each time it gives
const NEED = [45, 60, 78, 100]; // how far past the stuck edge you have to drag it before it gives, in cells
C.stretch = (s, hand) => Math.max(0, Math.min(1, (hand - s.at) / NEED[Math.min(3, s.gave)])); // 0 to 1, how close that is
C.going = s => s.at < s.len * GIVES[s.gave]; // it has given, and is still coming away
// Half the width of a strip, in cells, a cells from the edge of the wall. Narrow where it starts, then wide, then a ragged point.
C.stripWide = (s, a) => { const u = Math.max(0, Math.min(1, a / s.len)), e = Math.min(1, u * 1.9), t = Math.max(0, (u - 0.78) / 0.22); return s.half * (0.42 + 0.72 * e * (2 - e)) * Math.sqrt(1 - t * t) + Math.sin(a * 0.06 + s.seed) * 4 * (1 - t); };

// The wall is 3.6 metres wide, and an old room can be fifty metres thick. If every bump kept growing with the depth, the wall would turn into needles, so in thick rooms it holds its shape:
// a tool levels what it presses on, a hole gets no deeper than it is wide, and force that is left over brings down the paint that sticks out most. CALM: how bumpy a room may get, in metres. 0: thin enough to leave alone.
const CALM = C.ERAS.map(e => { const t = e.z1 - e.z0; return (t < 0.7 ? 0 : t < 1.2 ? 0.13 : 0.075) * C.SPAN[C.ERAS.indexOf(e)] ** 0.6; }), PLAIN = { amt: 0, rough: 1, pull: 0, mean: 0, lost: 0, dent: 0 };
// A tool digs a hole, not a tray: in thick paint the middle gets most of the force. u: how far from the middle, squared, 0 to 1. Over the whole cut both add up to one.
const PIT = [0.35, 2.6], GROOVE = [0.4, 1.31], READY = 0.8; // READY: how far a tool that hits is wound up before you press

// Smooth repeating noise, 0.5 to 1.5, so paint sticks unevenly and edges look torn.
function makeNoise(seed) {
  let s = seed >>> 0; const rnd = () => ((s = (Math.imul(s, 1664525) + 1013904223) >>> 0) / 4294967296);
  const out = new Float32Array(N), ease = t => t * t * (3 - 2 * t);
  for (const [cell, amp] of [[40, 0.45], [16, 0.33], [8, 0.22]]) {
    const gw = W / cell, gh = H / cell, g = Float32Array.from({ length: gw * gh }, rnd);
    for (let y = 0; y < H; y++) { const gy = y / cell, y0 = gy | 0, fy = ease(gy - y0), y1 = (y0 + 1) % gh;
      for (let x = 0; x < W; x++) { const gx = x / cell, x0 = gx | 0, fx = ease(gx - x0), x1 = (x0 + 1) % gw;
        out[y * W + x] += ((g[y0 * gw + x0] * (1 - fx) + g[y0 * gw + x1] * fx) * (1 - fy) + (g[y1 * gw + x0] * (1 - fx) + g[y1 * gw + x1] * fx) * fy) * amp; } }
  }
  let lo = Infinity, hi = -Infinity; for (const v of out) { if (v < lo) lo = v; if (v > hi) hi = v; }
  for (let i = 0; i < N; i++) out[i] = 0.5 + (out[i] - lo) / (hi - lo);
  return out;
}

C.Sim = class Sim {
  constructor(seed = (Math.random() * 2 ** 32) >>> 0) { this.noise = makeNoise(seed); this.depth = new Float32Array(N); this.moved = new Float32Array(ACROSS * DOWN).fill(Infinity); this.clean(); this.reset(); }

  // For the drawing. dirty: the whole wall is different. patch: only this part is. moved: the most any cell of each 40-cell tile has sunk since paint.js last looked.
  clean() { this.patch = { x0: W, y0: H, x1: -1, y1: -1 }; }
  took(removed, opened, x0, y0, x1, y1, most) { // the bookkeeping after every cut
    this.sum += removed; this.exposed += opened; const p = this.patch; if (x0 < p.x0) p.x0 = x0; if (y0 < p.y0) p.y0 = y0; if (x1 > p.x1) p.x1 = x1; if (y1 > p.y1) p.y1 = y1;
    for (let j = Math.max(0, (y0 - 1) / TILE | 0); j <= Math.min(DOWN - 1, (y1 + 1) / TILE | 0); j++) for (let i = Math.max(0, (x0 - 1) / TILE | 0); i <= Math.min(ACROSS - 1, (x1 + 1) / TILE | 0); i++) this.moved[j * ACROSS + i] += most;
    if (this.by) this.work[this.by] = (this.work[this.by] ?? 0) + removed; this.collect(removed); return removed;
  }

  reset() {
    this.depth.fill(0); this.sum = 0; this.exposed = 0; this.dirty = true;
    this.era = 0; this.phase = 'scrape'; // scrape, release, reveal, end
    this.money = 0; this.earned = 0; this.bucket = 0; this.time = 0; this.tool = this.best = 0; // tool: the one in your hand. best: the newest one you own
    this.levels = Object.fromEntries(C.UPGRADES.map(u => [u.id, 0]));
    this.cooldown = 0; this.releaseT = 0; this.carry = 0; this.luck = 0; this.wind = READY; this.path = null; this.dir = [1, 0]; this.direct = this.pets = false; this.spare = this.fell = 0;
    this.splashes = []; this.crew = []; this.events = []; this.signed = false; this.ink = []; this.curios ??= []; this.sent = []; this.shifts ??= 0;
    this.stats = { fed: 0, pets: 0, rips: 0, bills: 0, cans: 0, chunks: 0, burps: 0, huge: 0 }; this.spots = []; this.nextSpot = 40; this.peckers = []; this.snails = []; this.work = {}; this.tips = 0; this.shed = 0; this.goat = { wait: 12, x: W / 2, warned: false }; this.bury();
  }

  // ---- money in the paint. x, y: cells. d: depth in coats. v: dollars. a: angle.
  // Deeper is worth more, and so is every new room. Together they are about a third of what you earn, and one in each room is a jackpot.
  bury() {
    const span = this.floor - this.start, r = Math.random; this.loot = [];
    if (!this.era) { [5, 5, 5, 20, 20, 20, 20, 100, 100].forEach((v, i) => this.hide({ v }, i / 9)); Object.assign(this.loot[0], { x: 285, y: 170, d: 1.1 }); Object.assign(this.loot[1], { x: 400, y: 215, d: 2.2 }); this.hide({ v: 100, big: 1 }, 0.9); } // two easy ones, near where you start
    else { const n = 10 + this.levels.nose * C.RATE.nose; for (let i = 0; i < n; i++) { const q = (i + r()) / n; this.hide({ v: this.bill(q) }, q); } this.hide({ v: this.bill(2.6), big: 1 }, 0.55 + r() * 0.4); }
    if (this.era === C.HUGE.era) this.loot.push({ v: C.HUGE.v, big: 1, huge: 1, x: W / 2 + (r() - 0.5) * 90, y: H / 2 + (r() - 0.5) * 70, d: this.start + span * 0.22, a: (r() - 0.5) * 0.2 });
    for (const q of C.CURIOS) if (q.era === this.era && !this.curios.includes(q.id)) this.hide({ k: q.id });
  }
  hide(l, q = Math.random()) { const span = this.floor - this.start, r = Math.random; let tries = 0; do Object.assign(l, { x: 30 + r() * (W - 60), y: 26 + r() * (H - 56), d: this.start + span * (0.05 + q * 0.87), a: (r() - 0.5) * 1.3 }); while (++tries < 40 && this.loot.some(o => Math.hypot(o.x - l.x, (o.y - l.y) * 1.5) < 62)); this.loot.push(l); return l; } // q: how deep in this room, 0 to 1
  bill(q) { const v = (this.floor - this.start) * 100 * this.value * 0.038 * (0.3 + 1.4 * q); return C.BILLS.reduce((a, b) => (Math.abs(Math.log(b / v)) < Math.abs(Math.log(a / v)) ? b : a)); } // the nearest real bill
  uncovered(l) { let n = 0; const c = Math.cos(l.a), s = Math.sin(l.a), z = l.k ? C.CURIO : l.huge ? C.HUGE : C.BILL, a = l.huge ? 6 : 3, b = l.huge ? 3 : 1; for (let i = -a; i <= a; i++) for (let j = -b; j <= b; j++) { const u = i / a * z.w * 0.45, v = j / b * z.h * 0.36; if (this.depthAt(l.x + u * c - v * s, l.y + u * s + v * c) >= l.d) n++; } return n / (2 * a + 1) / (2 * b + 1); }
  dig() { for (const l of [...this.loot]) { const open = this.uncovered(l); if (l.huge) { const n = open / 0.62 * 6 | 0; if (n > (l.n | 0) && n < 6) this.events.push({ type: 'peek', n, x: l.x, y: l.y, d: l.d }); l.n = Math.max(n, l.n | 0); } if (open >= 0.62) { this.loot.splice(this.loot.indexOf(l), 1); if (l.k) this.curios.push(l.k); else { this.pay(l.v); this.stats.bills += l.v; if (l.huge) this.stats.huge++; } this.events.push({ type: l.k ? 'curio' : 'found', ...l }); } } }

  get start() { return this.era ? C.ERAS[this.era - 1].end : 0; }
  get floor() { return C.ERAS[this.era].end; }
  get coats() { return this.sum / N; }
  // How hard the paint is right now, for one coat. The wall gets harder with every metre and never all at once: a room starts exactly as hard as the one before it ended, so nobody walks into a new room and finds that their tool has stopped working. Most of it comes late in the room, when you have had time to buy something.
  get hard() { const e = C.ERAS[this.era], a = this.start, k = Math.max(0, Math.min(1, (this.coats - a) / (e.end - a))); return e.hard * ((C.ERAS[this.era + 1]?.hard ?? C.HARDEST) / e.hard) ** (k * k) * (e.z1 - e.z0) / (e.end - a); }
  get layer() { const e = C.ERAS[this.era]; return (e.end - this.start) / e.bands * this.hard; } // force that gets through one colour
  get mercy() { return 1 + 3 * Math.max(0, Math.min(1, (this.cleared - 0.55) / 0.3)); } // the last scraps have nothing left to hold on to
  get cleared() { return this.exposed / N; }
  get gear() { return C.TOOLS[this.tool]; }
  get owned() { return Math.max(this.best, this.tool); }
  get top() { return C.TOOLS[this.owned]; } // your newest tool. The helpers go by this one, whatever you happen to be holding
  cuts(t) { return t.power * C.RATE.sharp ** this.levels.sharp * t.half * (1 + C.RATE.wide * this.levels.wide) / C.widened(t.half, this.levels.wide); } // how deep it cuts. A tool only gets so wide, and after that all of its strength goes into the hole
  get power() { return this.cuts(this.gear); }
  get half() { return C.widened(this.gear.half, this.levels.wide); }
  get help() { return this.cuts(this.top); }
  get helpHalf() { return C.widened(this.top.half, this.levels.wide); }
  get bite() { return this.power * this.speed * 7; } // what a powered tool takes off in a second, wherever you point it
  get beat() { return this.gear.beat ? this.gear.beat / Math.min(1.7, Math.max(0.7, (this.speed / 1.4) ** 0.5)) : 0; } // seconds between two hits, for the tools that hit
  get speed() { return (C.RATE.slow + C.RATE.swing * this.levels.swing) * (1 + C.RATE.radio * this.levels.radio); }
  forceOf(t) { return C.widened(t.half, this.levels.wide) * this.cuts(t) * this.speed * (t.teeth ? 0.56 + 0.44 * t.gap : 1) / (1.5 * 1.15 * C.RATE.slow); } // everything you have, in needles
  get force() { return this.forceOf(this.gear); }
  get topForce() { return this.forceOf(this.top); }
  get nextForce() { return this.forceOf(C.TOOLS[this.owned + 1] ?? this.top); } // the same, with the next tool
  // How fast it goes back and forth, in radians a second. Quick tools swing more often and press a little less each time, so quickness is something you feel and not a second kind of strength. Past about five strokes a second nobody can follow it, so then it swings no faster and cuts deeper instead.
  get sweep() { const r = 13.8 * this.speed * this.gear.quick; return r / Math.cbrt(1 + (r / 36) ** 3); }
  get press() { return 13.8 * this.speed / this.sweep; }
  get pace() { return Math.min(3600, 560 * this.speed * this.gear.quick); } // how fast the tool can follow you, in cells a second
  get value() { return C.RATE.dealer ** this.levels.dealer * C.RATE.hat ** this.levels.hat * (1 + C.RATE.curio * this.curios.length) * 1.16 ** Math.max(0, this.era - 10); } // very old paint is worth more
  get vessel() { return C.BUCKETS[this.levels.bucket]; }
  get capacity() { return this.vessel.holds; }
  get full() { return !this.fed && this.bucket >= this.capacity; }
  get fed() { return this.gear.id === 'dog'; } // he eats what comes off, on the spot
  get worth() { return this.bucket * this.value; } // what the bucket would sell for
  get canScrape() { return this.phase === 'scrape'; }
  get splashWait() { return 11; }

  // ---- money
  pay(dollars) { this.money += dollars; this.earned += dollars; }
  collect(removed) {
    const flakes = removed / N * 100; this.shed += flakes; let piped = this.direct || this.fed ? 1 : this.levels.hose * C.RATE.hose;
    if (this.pets && piped < 1) piped = 1 - Math.max(0, Math.min(1 - piped, (this.capacity * 0.95 - this.bucket) / flakes)); // pets and bots bring you what they scrape off. They never quite fill it, so they never stop you, and what does not fit is sold on the spot, so nothing is lost
    const paid = flakes * (piped + C.RATE.dogs * this.levels.dogs) * this.value; this.pay(paid); if (this.fed) this.tips += paid; // the other dogs lick up a share
    const to = this.bucket + flakes * (1 - piped); this.bucket = this.heap ? to : Math.max(this.bucket, Math.min(this.capacity, to)); // full is full: the rest lands on the floor. Only strips and bubbles pile up over the rim
  }
  pour() { const big = this.stats.fed > 5 && Math.random() < 0.07, got = this.worth * (big ? 3 : 1); this.pay(got); this.bucket = 0; this.stats.fed++; if (big) this.stats.burps++; return { got, big }; } // now and then, a big one

  // ---- removing paint
  // How to press here. amt: coats, wanted. r: half the width of the hole, in cells. w: the share of it a place gets, from -1 to 1 across the hole both ways.
  // dent: how much deeper than the rest the middle should be, in coats. Gives back the coats to take, how much of the bumpiness to keep, and how hard to pull towards the mean, so that what comes off adds up to the same. lost: what the hole was too deep for.
  plan(cx, cy, r, amt, w, free) {
    const R = CALM[this.era]; if (!R) return { ...PLAIN, amt }; const e = C.ERAS[this.era], per = (e.z1 - e.z0) / (e.end - this.start), { depth } = this; let m = 0, mw = 0, o = 0, on = 0, dent = 0;
    for (let j = -4; j <= 4; j++) for (let i = -4; i <= 4; i++) { const k = w(i / 4.5, j / 4.5); if (!k) continue; const x = cx + k.x | 0, y = cy + k.y | 0; if (x < 0 || y < 0 || x >= W || y >= H) continue; m += depth[y * W + x] * k.w; mw += k.w; }
    if (!mw) return { ...PLAIN, amt }; m /= mw; let take = amt;
    if (!free) { for (let i = 0; i < 24; i++) { const a = i * 2.39996, q = r * (1.35 + (i % 3) * 0.4), x = cx + Math.cos(a) * q | 0, y = cy + Math.sin(a) * q | 0; if (x < 0 || y < 0 || x >= W || y >= H) continue; o += depth[y * W + x]; on++; }
      const most = Math.min(0.75 * C.SPAN[this.era] ** 0.6, Math.max(0.03, r * C.CELL * C.SPAN[this.era] * 0.85)), left = Math.max(0, most - (on ? (m - o / on) * per : 0)) / per; take = Math.max(amt * 0.04, left ? left * (1 - Math.exp(-amt / left)) : 0); dent = most * 0.2 / per; }
    const t = take * per; return { amt: take, rough: R / (R + t), pull: 1 - Math.exp(-t / R), mean: m, lost: amt - take, dent };
  }

  // amt: coats. share: how much of that a cell gets, 0 to 1 and a little over. free: a hole as deep as you like
  carve(cx, cy, reach, amt, share, free) {
    const x0 = Math.max(0, Math.ceil(cx - reach)), x1 = Math.min(W - 1, Math.floor(cx + reach)), y0 = Math.max(0, Math.ceil(cy - reach)), y1 = Math.min(H - 1, Math.floor(cy + reach));
    if (x0 > x1 || y0 > y1) return 0;
    const { depth, noise, floor } = this, soft = this.mercy / this.hard, ox = this.era * 173, oy = this.era * 97, { amt: A, rough, pull, mean, lost, dent } = free === 'all' ? { ...PLAIN, amt } : this.plan(cx, cy, reach / 1.3, amt * soft, (u, v) => { const x = u * reach, y = v * reach, w = share(x, y, 1); return w > 0 ? { x, y, w } : null; }, free), round = 1.69 / (reach * reach);
    let removed = 0, opened = 0, l = W, r = -1, top = H, low = -1, most = 0, felt = 0;
    for (let y = y0; y <= y1; y++) { const row = y * W, nrow = ((y + oy) % H) * W;
      for (let x = x0; x <= x1; x++) {
        const d = depth[row + x]; if (d >= floor) continue; const n = noise[nrow + (x + ox) % W], w = share(x - cx, y - cy, n); if (!(w > 0)) continue; felt += w;
        let k = 1; if (dent) { const u = 1 - ((x - cx) ** 2 + (y - cy) ** 2) * round; k = u > 0 ? PIT[0] + PIT[1] * u * u * u : PIT[0]; }
        const a = w * A * k * (1 + (n - 1) * rough) + Math.min(1, w) * pull * (mean + dent * (k - 1) - d); if (!(a > 0)) continue;
        let to = d + a; if (to >= floor) { to = floor; opened++; }
        depth[row + x] = to; removed += depth[row + x] - d; if (to - d > most) most = to - d; if (x < l) l = x; if (x > r) r = x; if (y < top) top = y; low = y;
      } }
    this.spare += lost * felt; return removed ? this.took(removed, opened, l, top, r, low, most) : 0;
  }
  // The force that was left over. It goes to whatever sticks out most: the sides of the hole cave in, then the rest of the wall.
  crumble() {
    if (!CALM[this.era]) { this.spare = 0; return; } const e = C.ERAS[this.era], per = (e.z1 - e.z0) / (e.end - this.start), step = CALM[this.era] / per;
    for (let k = 0; k < 4 && this.spare > N * step * 0.004; k++) {
      let x = 0, y = 0, d = Infinity; for (let i = 0; i < 40; i++) { const a = Math.random() * W, b = Math.random() * H, q = this.depthAt(a, b); if (q < d) { d = q; x = a; y = b; } } if (d >= this.floor) { this.spare = 0; return; }
      const r = 38 + Math.random() * 52, area = r * r * 2.1, amt = Math.min(this.spare / area, Math.max(step, this.coats - d + step)), soft = this.mercy / this.hard, got = this.carve(x, y, r * 1.3, amt / soft, (dx, dy, n) => Math.min(1, (1 - Math.sqrt(dx * dx + dy * dy) / r - (n - 1) * 0.6) * 2.4), 'level');
      this.spare = Math.max(0, this.spare - Math.max(got, area * amt * 0.2)); if (got && this.time > this.fell) { this.fell = this.time + 0.16; this.events.push({ type: 'chunk', x, y, r: r * 0.8, d }); }
    }
  }

  // One press of a tool. The same sums as carve, written out for the two shapes that do nearly all the work, because a big tool covers a hundred thousand cells every frame.
  stamp(cx, cy, ux, uy, half, round, amt, teeth = 0, missing = -1, between = 0) {
    const drift = teeth ? Math.sin(this.time * 2.3) * 0.5 : 0, len = this.bladeLength(half), reach = round ? half : Math.hypot(half, len); // teeth drift, so the next stroke cuts what this one left. The blade fades along the stroke so overlapping presses add up to one even pass
    const x0 = Math.max(0, Math.ceil(cx - reach)), x1 = Math.min(W - 1, Math.floor(cx + reach)), y0 = Math.max(0, Math.ceil(cy - reach)), y1 = Math.min(H - 1, Math.floor(cy + reach)); if (x0 > x1 || y0 > y1) return 0;
    const { depth, noise, floor } = this, soft = this.mercy / this.hard, ox = this.era * 173, oy = this.era * 97, { amt: A, rough: bumps, pull, mean, lost, dent } = this.plan(cx, cy, half, amt * soft, (u, v) => { if (round) { const q = Math.sqrt(u * u + v * v); return q < 1 ? { x: u * half, y: v * half, w: Math.min(1, (1 - q) * 2.2) } : null; } return { x: u * len * ux - v * half * uy, y: u * len * uy + v * half * ux, w: 1 - Math.abs(u) }; }), steep = half > 25 ? half * 0.16 : half * 0.5, wide = half * 1.112, way = ux < 0 ? -1 : 1, whole = 1 - 1 / 2.2 - 1e-9, flat = 1 - 1 / steep - 1e-9; // big tools leave sloped edges. whole, flat: nearer the middle than this, the cut is at full depth, and that can be told without the slow sums
    let removed = 0, opened = 0, l = W, r = -1, top = H, low = -1, most = 0, felt = 0;
    for (let y = y0; y <= y1; y++) { const row = y * W, nrow = ((y + oy) % H) * W, dy = y - cy; let from = x0, to0 = x1; // from, to0: the part of the row the tool can reach
      if (round) { const q = (half * 1.151) ** 2 - dy * dy, k = q > 0 ? Math.sqrt(q) : 0; from = Math.max(from, Math.floor(cx - k)); to0 = Math.min(to0, Math.ceil(cx + k)); }
      else { if (Math.abs(ux) > 1e-3) { const m = -dy * uy / ux, k = Math.abs(len / ux); from = Math.max(from, Math.floor(cx + m - k)); to0 = Math.min(to0, Math.ceil(cx + m + k)); } if (Math.abs(uy) > 1e-3) { const m = dy * ux / uy, k = Math.abs(wide / uy); from = Math.max(from, Math.floor(cx + m - k)); to0 = Math.min(to0, Math.ceil(cx + m + k)); } }
      const yy = dy * dy, yu = dy * uy, yv = dy * ux; let first = -1, last = -1;
      for (let x = from, nx = (from + ox) % W; x <= to0; x++, nx = nx + 1 === W ? 0 : nx + 1) {
        const d = depth[row + x]; if (d >= floor) continue; const dx = x - cx, n = noise[nrow + nx]; let w = 1, k = 1;
        if (round) { const rough = (n - 1) * 0.3, sq = dx * dx + yy, in2 = (whole - rough) * half; if (sq >= in2 * in2) { const q = Math.sqrt(sq) / half + rough; if (q >= 1) continue; w = Math.min(1, (1 - q) * 2.2); } if (dent) { const u = 1 - sq / (half * half); k = u > 0 ? PIT[0] + PIT[1] * u * u * u : PIT[0]; } }
        else {
          const along = 1 - Math.abs(dx * ux + yu) / len; if (along <= 0) continue; const over = dx * uy - yv, rough = (n - 1) * 0.22; let side = 1, cut = 1; if (!(Math.abs(over) < (flat - rough) * half)) { side = (1 - Math.abs(over) / half - rough) * steep; if (side <= 0) continue; }
          if (teeth) { const q = (way * over / half * 0.5 + 0.5) * teeth; if (Math.floor(q) === missing) continue; const g = q + drift; cut = Math.abs(g - Math.floor(g) - 0.5) > 0.28 ? between : 1; }
          w = along * Math.min(1, side) * cut; if (dent) { const u = 1 - (over / half) ** 2; k = u > 0 ? GROOVE[0] + GROOVE[1] * u * u * u : GROOVE[0]; } }
        felt += w; const a = w * (A * k * (1 + (n - 1) * bumps) + pull * (mean + dent * (k - 1) - d)); if (!(a > 0)) continue; let to = d + a; if (to >= floor) { to = floor; opened++; }
        depth[row + x] = to; removed += depth[row + x] - d; if (to - d > most) most = to - d; if (first < 0) first = x; last = x;
      }
      if (first >= 0) { if (first < l) l = first; if (last > r) r = last; if (y < top) top = y; low = y; } }
    this.spare += lost * felt; return removed ? this.took(removed, opened, l, top, r, low, most) : 0;
  }
  bladeLength(half) { return Math.max(4.5, half * 0.45); }
  spacing(half, round) { return round ? half * 0.25 : this.bladeLength(half) / 3; }

  stroke(x0, y0, x1, y1) {
    const len = Math.hypot(x1 - x0, y1 - y0); if (!len || !this.canScrape) return 0;
    if (this.gear.powered) { this.path = [x0, y0]; this.dir = [(x1 - x0) / len, (y1 - y0) / len]; this.luck += len; return 0; } // hold does the work
    const round = !!this.gear.round, half = this.half, gap = this.spacing(half, round), ux = (x1 - x0) / len, uy = (y1 - y0) / len, push = this.power * this.press * (round ? 0.25 : 1 / 3);
    this.dir = [ux, uy]; let removed = 0, at = gap - this.carry;
    for (; at <= len; at += gap) { const x = x0 + ux * at, y = y0 + uy * at;
      removed += this.stamp(x, y, ux, uy, half, round, push, this.gear.teeth, this.gear.missing, this.gear.gap);
      this.luck += gap; if (this.luck >= 60) { this.luck -= 60; this.tryLuck(x, y, half); } }
    this.carry = gap - (at - len);
    return removed;
  }
  // One frame of swinging: the middle of the swing goes from one place to another while the swing goes on. In short pieces, so that a quick swing is still a curve when the frames are slow.
  swing(x0, y0, x1, y1, from, to) {
    const a = this.gear.swing, n = this.gear.powered ? 1 : Math.max(1, Math.ceil((to - from) / 0.4)), at = k => { const p = from + (to - from) * k; return [x0 + (x1 - x0) * k + Math.sin(p) * a, y0 + (y1 - y0) * k + Math.cos(p * 0.5) * a * 0.3]; }; let removed = 0, was = at(0);
    for (let i = 1; i <= n; i++) { const p = at(i / n); removed += this.stroke(...was, ...p); was = p; } return removed;
  }
  // Powered tools take off the same amount every second, spread along wherever they have been. Some save it up for one big hit instead.
  hold(x, y, dt) {
    const { gear } = this; if (!gear.powered || !this.canScrape) return 0; const [x0, y0] = this.path ?? [x, y], half = this.half; this.path = null;
    this.luck += dt * 150 * this.speed; if (this.luck >= 60) { this.luck %= 60; this.tryLuck(x, y, half); }
    if (gear.beat) { this.wind += dt / this.beat; if (this.wind < 1) return 0; this.wind = Math.min(0.5, this.wind - 1); return this.strike(x, y, half, this.bite * this.beat); }
    const dx = x - x0, dy = y - y0, n = Math.min(4, Math.max(1, Math.ceil(Math.hypot(dx, dy) / (half * 0.3)))); let removed = 0;
    for (let i = 1; i <= n; i++) removed += this.stamp(x0 + dx * i / n, y0 + dy * i / n, this.dir[0], this.dir[1], half, !!gear.round, this.bite * dt / n * (gear.round ? 1 : 2.1));
    return removed;
  }
  rest(dt = 9) { this.wind = Math.max(this.wind, Math.min(READY, this.wind + (this.beat ? dt / this.beat : 9))); this.path = null; } // not working: it winds up again by itself, so the first hit lands almost as soon as you press. Clicking fast gains nothing
  strike(x, y, half, amt) { // one hit: a crater with a broken edge
    const id = this.gear.id, d = this.depthAt(x, y), [sx, sy] = { digger: [0.86, 1.2], piano: [0.84, 1.24] }[id] ?? [1, 1], turn = Math.random() * 6.283, r = id === 'goose' ? half * (0.62 + Math.random() * 0.3) : half; if (id === 'goose') amt *= 2;
    const removed = this.carve(x, y, r * 1.35, amt, (dx, dy, n) => { const q = Math.sqrt(dx * dx * sx * sx + dy * dy * sy * sy) / r + (n - 1) * 0.34; if (q >= 1.08) return 0; let k = Math.min(1, (1.08 - q) * 2.4);
      if (id === 'rex') { const a = Math.atan2(dy, dx) * 9 + turn; k *= q > 0.62 ? 0.75 + 0.75 * Math.max(0, Math.sin(a)) : 1; } else if (id === 'piano') k *= Math.abs(dx / r * 7 % 1) < 0.2 ? 0.7 : 1.1; else if (id === 'meteor') k *= q > 0.5 ? 0.7 + 0.6 * Math.max(0, Math.sin(Math.atan2(dy, dx) * 11 + turn)) : 1.1; else if (id === 'godly') k *= q < 0.45 ? 1.5 : 0.85; return k; }); // teeth, keys, rays, and one very deep hole
    this.events.push({ type: 'hit', id, x, y, r, d, removed }); return removed;
  }

  tryLuck(x, y, half) {
    if (x < 0 || y < 0 || x >= W || y >= H) return;
    if (Math.random() < this.levels.brittle * C.RATE.brittle) { const a = Math.random() * Math.PI * 2; this.chunk(x + Math.cos(a) * half, y + Math.sin(a) * half, 10 + half * (0.7 + Math.random() * 0.5)); }
  }
  chunk(x, y, r) {
    const d = this.depthAt(x, y), amt = this.power * 2.4;
    if (this.carve(x, y, r * 1.35, amt, (dx, dy, n) => this.broken(Math.sqrt(dx * dx + dy * dy) / r + (n - 1) * 0.7))) this.events.push({ type: 'chunk', x, y, r, d });
  }

  broken(q) { return q >= 1 ? 0 : CALM[this.era] ? Math.min(1, (1 - q) * 3) : 1; } // the edge of a piece that comes off: clean in thin paint, sloping in thick

  splash(x, y) { // a thrown can has hit the wall
    this.stats.cans++; const r = 74 + this.levels.strip * 16; if (this.canScrape) this.splashes.push({ x, y, r, left: 1.7 }); this.events.push({ type: 'splash', x, y, r, d: this.depthAt(x, y) });
  }
  throwCan() { if (!this.levels.strip || this.cooldown > 0 || !this.canScrape) return false; this.cooldown = this.splashWait; return true; }

  // ---- bubbles pop. Corners are long strips that start at an edge of the wall.
  spawn(kind = Math.random() < 0.65 ? 'corner' : 'bubble') {
    const r = Math.random, L = this.levels, alone = (x, y, d) => this.spots.every(s => Math.hypot(s.x - x, s.y - y) > d);
    if (kind === 'bubble') { const [x, y] = this.thickest(5), cx = Math.max(70, Math.min(W - 70, x)), cy = Math.max(60, Math.min(H - 95, y)); if (alone(cx, cy, 110)) this.spots.push({ kind, x: cx, y: cy, age: 0 }); return; }
    let best = null, most = 0.1; const span = this.floor - this.start;
    for (let i = 0; i < 9; i++) { // left, right, top, or a top corner: whichever has the most paint left on it
      const side = i % 5, flip = side === 1 || side === 4, turn = side < 2 ? (r() - 0.5) * 0.5 : side === 2 ? Math.PI / 2 + (r() - 0.5) * 0.7 : 0.42 + r() * 0.34, ux = Math.cos(turn) * (flip ? -1 : 1), uy = Math.sin(turn), x0 = side === 2 ? 110 + r() * (W - 220) : flip ? W : 0, y0 = side < 2 ? 110 + r() * (H - 240) : 0, len = Math.min(side === 2 ? 290 : 400, 250 + r() * 110 + L.damp * 14);
      let left = 0; for (let k = 0; k < 7; k++) left += (this.floor - this.depthAt(x0 + ux * len * k / 7, y0 + uy * len * k / 7)) / span / 7;
      if (left > most && alone(x0, y0, 130)) { most = left; best = { kind, x0, y0, ux, uy, len, half: 46 + L.damp * 5, at: 0, v: 0, gave: 0, strain: 0, held: false, seed: r() * 100, age: 0, x: x0, y: y0 }; } }
    if (best) { this.look(best); this.tear(best, best.len * GIVES[0]); this.spots.push(best); }
  }
  // Remember the paint on a strip before it comes away: 9 depths across, 46 along.
  look(s) { const R = s.half * 1.25, from = s.looks ? s.at : -1; s.look ??= new Float32Array(9 * 46); for (let j = 0; j < 46; j++) { const a = s.len * j / 45; if (a > from) for (let i = 0; i < 9; i++) { const o = R * (i / 4 - 1); s.look[j * 9 + i] = this.depthAt(Math.max(0, Math.min(W - 1, s.x0 + s.ux * a - s.uy * o)), Math.max(0, Math.min(H - 1, s.y0 + s.uy * a + s.ux * o))); } } s.looks = (s.looks ?? 0) + 1; }
  get wrench() { const k = this.helpHalf * this.speed / 4.9; return Math.max(this.layer * 1.4, this.help * 7 * (k < 1 ? k : k ** 0.7) * (1 + 0.3 * this.levels.damp)); } // how much paint comes off with a corner or a bubble. It grows with how wide and how fast you are, or a strip would soon be worth less than the time it takes
  tear(s, to) { // free the strip from where it is to `to`. Every cell comes away once
    const from = s.at || -60, mid = (Math.max(0, from) + to) / 2, amt = this.wrench; this.heap = true;
    this.carve(s.x0 + s.ux * mid, s.y0 + s.uy * mid, Math.hypot(s.half * 1.3 + 10, (to - Math.max(0, from)) / 2 + 12), amt, (dx, dy, n) => { const a = dx * s.ux + dy * s.uy + mid + (n - 1) * 18; return a >= from && a < to ? this.broken((Math.abs(dy * s.ux - dx * s.uy) + (n - 1) * 15) / C.stripWide(s, a)) : 0; });
    this.heap = false; s.at = to; s.x = Math.max(0, Math.min(W - 1, s.x0 + s.ux * (to + 8))); s.y = Math.max(0, Math.min(H - 1, s.y0 + s.uy * (to + 8)));
  }
  // Pull. It stretches as far as you drag it, gives a little, then holds again, less each time, then goes. hand: where you have dragged the loose end to, in cells along the strip.
  pull(s, dt, hand) {
    if (!this.canScrape || !this.spots.includes(s)) return false; const goal = s.len * GIVES[s.gave];
    if (s.at < goal) { const last = s.gave === GIVES.length - 1; s.v = Math.max(190, s.v + dt * (last ? 640 : 300)); this.tear(s, Math.min(goal, s.at + s.v * dt)); if (s.at >= goal) { s.v = 0; if (last) this.off(s); } }
    else { const to = C.stretch(s, hand); s.strain += Math.max(-dt * 6, Math.min(dt * (5.5 - 0.7 * s.gave), to - s.strain)); if (s.strain > 0.999) { s.strain = 0; s.gave++; this.events.push({ type: 'gave', s, n: s.gave }); } } // even a flick of the wrist has to crack it first
    return true;
  }
  off(s) { this.spots.splice(this.spots.indexOf(s), 1); this.stats.rips++; this.events.push({ type: 'torn', s }); }
  rip(s) { // all at once: bubbles, and corners for the bot that measures the game
    if (!this.spots.includes(s) || !this.canScrape) return false; if (s.kind === 'corner') { this.tear(s, s.len); this.off(s); return true; }
    this.spots.splice(this.spots.indexOf(s), 1); this.stats.rips++; const { x, y } = s, amt = this.wrench, r = 56 + this.levels.damp * 9, d = this.depthAt(x, y); this.heap = true;
    this.carve(x, y, r * 1.3, amt * 1.5, (dx, dy, n) => { const q = Math.sqrt(dx * dx + dy * dy) / r + (n - 1) * 0.35; return q < 1 ? Math.min(1, (1 - q) * 3) : 0; }); this.events.push({ type: 'pop', x, y, r, d }); this.heap = false; return true;
  }
  helpers(dt) {
    const L = this.levels, near = (x, y, r, amt) => { const d = this.depthAt(x, y); if (this.carve(x, y, r * 1.3, amt, (dx, dy, n) => this.broken(Math.sqrt(dx * dx + dy * dy) / r + (n - 1) * 0.6))) this.stats.chunks++; return d; }; this.pets = true;
    this.spots = this.spots.filter(s => s.held || this.depthAt(s.x, s.y) < this.floor); for (const s of this.spots) { s.age += dt; if (s.strain && !s.held) s.strain = Math.max(0, s.strain - dt * 5); } if (this.stats.rips || this.coats > 0.15) this.nextSpot -= dt * (1 + C.RATE.damp * L.damp); if (this.nextSpot <= 0) { this.nextSpot = 32 + Math.random() * 36; if (this.spots.length < 3 + (L.damp >> 1)) this.spawn(); }
    while (this.peckers.length < L.pecker) this.peckers.push({ x: Math.random() * W, y: Math.random() * H * 0.8, wait: 1 + Math.random() * 2 });
    for (const p of this.peckers) if ((p.wait -= dt) <= 0) { p.wait = 2.6 + Math.random() * 0.8; const r = 24 + this.helpHalf * 0.42, d = near(p.x, p.y, r, this.help * 4.5); this.events.push({ type: 'peck', p, x: p.x, y: p.y, r, d }); if (Math.random() < 0.45) [p.x, p.y] = this.thickest(9, p); }
    if (L.termites) for (let n = L.termites * 16 * dt + Math.random(); n >= 1; n--) near(Math.random() * W, Math.random() * H, 15 + this.helpHalf * 0.05, this.help * 1.7);
    if (L.goat) { const g = this.goat; g.wait -= dt; if (g.wait < 1.3 && !g.warned) { g.warned = true; g.x = Math.max(70, Math.min(W - 70, this.thickest(6)[0])); this.events.push({ type: 'charge', x: g.x }); } if (g.wait <= 0) { g.warned = false; g.wait = C.butts(L.goat); const y = H - 110, r = 92 + L.goat * 14, d = near(g.x, y, r, Math.max(this.layer * 1.6, this.help * 17)); this.events.push({ type: 'bonk', x: g.x, y, r, d }); } }
    this.pets = false;
  }

  depthAt(x, y) { return this.depth[Math.max(0, Math.min(H - 1, y | 0)) * W + Math.max(0, Math.min(W - 1, x | 0))]; }
  thickest(tries, from) {
    let best = [W / 2, H / 2], score = -Infinity; const span = this.floor - this.start;
    for (let i = 0; i < tries; i++) { const x = Math.random() * W, y = Math.random() * H, left = (this.floor - this.depthAt(x, y)) / span; if (left <= 0) continue;
      const s = left - (from ? Math.hypot(x - from.x, y - from.y) / 1600 : 0); if (s > score) { score = s; best = [x, y]; } }
    return best;
  }

  moveCrew(dt) {
    while (this.crew.length < this.levels.crew) this.crew.push({ x: Math.random() * W, y: H * Math.random(), tx: W / 2, ty: H / 2, ux: 1, uy: 0, carry: 0 });
    const half = 9 + this.helpHalf * 0.5, amt = this.help * C.RATE.crew / 3; this.pets = true;
    for (const a of this.crew) {
      let dx = a.tx - a.x, dy = a.ty - a.y, dist = Math.hypot(dx, dy);
      if (dist < 6) { [a.tx, a.ty] = this.thickest(26, a); const ex = a.tx - a.x, ey = a.ty - a.y, e = Math.hypot(ex, ey) || 1;
        a.tx = Math.max(12, Math.min(W - 12, a.tx + ex / e * 50)); a.ty = Math.max(12, Math.min(H - 12, a.ty + ey / e * 50)); dx = a.tx - a.x; dy = a.ty - a.y; dist = Math.hypot(dx, dy) || 1; }
      a.ux = dx / dist; a.uy = dy / dist; const step = Math.min(dist, 240 * dt), gap = this.spacing(half, false); let at = gap - a.carry;
      for (; at <= step; at += gap) this.stamp(a.x + a.ux * at, a.y + a.uy * at, a.ux, a.uy, half, false, amt);
      a.carry = gap - (at - step); a.x += a.ux * step; a.y += a.uy * step;
    }
    this.pets = false;
  }

  // Snails. They eat a wide road through the paint, and they never stop. New ones start at the edge.
  crawl(dt) {
    while (this.snails.length < this.levels.snail) this.snails.push({ x: Math.random() * W, y: H - 20, tx: W / 2, ty: H / 2, a: -1.5, carry: 0 });
    const half = 11 + this.helpHalf * 0.5, amt = this.help * 0.95, gap = this.spacing(half, false); this.pets = true;
    for (const b of this.snails) { let dx = b.tx - b.x, dy = b.ty - b.y; if (Math.hypot(dx, dy) < 14) { [b.tx, b.ty] = this.thickest(14, b); dx = b.tx - b.x; dy = b.ty - b.y; }
      let turn = Math.atan2(dy, dx) - b.a; turn = Math.atan2(Math.sin(turn), Math.cos(turn)); b.a += Math.max(-1.3 * dt, Math.min(1.3 * dt, turn)); const step = 46 * dt, ux = Math.cos(b.a), uy = Math.sin(b.a); b.x = Math.max(6, Math.min(W - 6, b.x + ux * step)); b.y = Math.max(6, Math.min(H - 6, b.y + uy * step)); b.carry += step;
      if (b.carry >= gap) { b.carry %= gap; this.stamp(b.x, b.y, ux, uy, half, false, amt); } }
    this.pets = false;
  }

  tick(dt) {
    if (this.phase === 'release') { this.release(dt); return this.dig(); }
    if (!this.canScrape) return;
    this.time += dt; this.cooldown = Math.max(0, this.cooldown - dt); this.moveCrew(dt); this.crawl(dt); this.helpers(dt); this.pets = true; this.crumble(); this.pets = false; this.dig();
    for (const s of this.splashes) { const step = Math.min(dt, s.left), amt = this.help * (4 + this.levels.strip * C.RATE.splash) * step / 1.7; s.left -= dt;
      this.carve(s.x, s.y, s.r * 1.2, amt, (dx, dy, n) => { const r = Math.sqrt(dx * dx + dy * dy) / s.r + (n - 1) * 0.5; return r >= 1 ? 0 : Math.min(1, (1 - r) * 3); }); }
    this.splashes = this.splashes.filter(s => s.left > 0);
    if (this.cleared >= CLEAR_AT) { this.phase = 'release'; this.releaseT = 0; this.splashes = []; this.spots = []; this.events.push({ type: 'release' }); }
  }
  release(dt) { // the last scraps lose their grip, weakest first
    this.releaseT += dt; const cut = 1.5 - this.releaseT / RELEASE_TIME; this.direct = true;
    this.carve(W / 2, H / 2, W, 1e9, (dx, dy, n) => (n >= cut ? 1 : 0), 'all'); this.direct = false;
    if (this.releaseT < RELEASE_TIME + 0.1) return;
    this.depth.fill(this.floor); this.sum = this.floor * N; this.exposed = N; this.dirty = true;
    this.phase = this.era === C.ERAS.length - 1 ? 'end' : 'reveal'; this.events.push({ type: this.phase });
  }
  nextEra() { if (this.phase !== 'reveal') return false; this.era++; this.exposed = 0; this.spare = 0; this.phase = 'scrape'; this.bury(); return true; }

  cost(id) {
    if (id === 'tool') return C.TOOLS[this.owned + 1]?.cost ?? Infinity; if (this.fed && (id === 'bucket' || id === 'hose')) return Infinity; // nothing left to carry
    const u = C.UPGRADES.find(u => u.id === id), l = this.levels[id]; return l >= u.max ? Infinity : u.price(l);
  }
  buy(id) { const cost = this.cost(id); if (this.money < cost) return false; this.money -= cost; if (id === 'tool') this.take(this.owned + 1, true); else { this.levels[id]++; if (id === 'nose' && this.canScrape) for (let i = 0; i < C.RATE.nose; i++) this.hide({ v: this.bill(0.5 + 0.3 * i) }, 0.4 + Math.random() * 0.6); } return true; }

  // Pick up another tool you own. The dog eats whatever you were carrying.
  take(i, bought) { if (i === this.tool || !C.TOOLS[i] || (!bought && i > this.owned)) return false; this.best = Math.max(this.owned, i); this.tool = i; this.carry = 0; this.wind = READY; this.path = null; if (this.fed) { this.pay(this.worth); this.bucket = 0; } return true; }

  // Saves from before the wall held its shape. Bring in the needles and the shafts, and keep the same number of coats.
  settle() {
    const R = CALM[this.era]; if (!R) return; const e = C.ERAS[this.era], per = (e.z1 - e.z0) / (e.end - this.start), { depth, floor } = this, mean = this.coats, B = 40, w = W / B, h = H / B, big = new Float64Array(w * h); let far = 0;
    for (let i = 0; i < N; i++) { big[((i / W | 0) / B | 0) * w + (i % W / B | 0)] += depth[i] / B / B; if (Math.abs(depth[i] - mean) * per > 1.3) far++; } if (far < N * 0.01) return;
    const hold = (v, most) => Math.tanh(v / most) * most, at = (x, y) => big[Math.max(0, Math.min(h - 1, y)) * w + Math.max(0, Math.min(w - 1, x))]; let sum = 0;
    for (let y = 0; y < H; y++) { const gy = (y + 0.5) / B - 0.5, j = Math.floor(gy), v = gy - j; for (let x = 0; x < W; x++) { const gx = (x + 0.5) / B - 0.5, i = Math.floor(gx), u = gx - i, near = (at(i, j) * (1 - u) + at(i + 1, j) * u) * (1 - v) + (at(i, j + 1) * (1 - u) + at(i + 1, j + 1) * u) * v, k = y * W + x; sum += depth[k] = mean + (hold((near - mean) * per, 0.4) + hold((depth[k] - near) * per * 0.25, R)) / per; } }
    const off = mean - sum / N; this.sum = 0; this.exposed = 0; for (let i = 0; i < N; i++) { depth[i] = Math.max(this.start, Math.min(floor, depth[i] + off)); this.sum += depth[i]; if (depth[i] >= floor) this.exposed++; } this.dirty = true;
  }

  // Depth as 16 bits within the current era. packing() takes a copy at once, then each call of next() packs a little of the wall, so saving never holds up a frame.
  save() { const p = this.packing(); let r; do r = p.next(); while (!r.done); return r.value; }
  packing() {
    const a = this.start, floor = this.floor, span = floor - a, wall = this.depth.slice(), { era, phase, money, earned, bucket, time, levels } = this, PIECE = 24000; // a whole number of letters
    const rest = JSON.stringify({ v: 7, held: 1, era, phase, money, earned, bucket, time, tool: this.gear.id, best: this.top.id, vessel: this.vessel.id, levels, loot: this.loot, curios: this.curios, sent: this.sent, stats: this.stats, shifts: this.shifts, signed: this.signed, ink: this.ink });
    return (function* () { let text = '';
      for (let at = 0; at < N; at += PIECE) { const q = new Uint16Array(Math.min(PIECE, N - at)); for (let i = 0; i < q.length; i++) { const d = wall[at + i]; q[i] = d >= floor ? 65535 : Math.min(65534, Math.round((d - a) / span * 65535)); }
        const bytes = new Uint8Array(q.buffer); let bin = ''; for (let i = 0; i < bytes.length; i += 8192) bin += String.fromCharCode.apply(null, bytes.subarray(i, i + 8192)); text += btoa(bin); if (at + PIECE < N) yield; }
      return `${rest.slice(0, -1)},"wall":"${text}"}`; })();
  }
  load(text) {
    const s = JSON.parse(text); if (s.v === 1) s.tool = ['hand', 'chisel', 'shovel', 'heat', 'sander', 'blaster', 'hammer', 'borer'][s.tool]; // saves from before the needle
    s.tool = { nails: 'hand', knife: 'chisel', putty: 'shovel', needle2: 'dog' }[s.tool] ?? s.tool;
    if (s.v < 4) s.era = [0, 2, 4, 6, 8, 9, 14, 16][s.era]; // the wall used to have eight rooms
    const tool = C.TOOLS.findIndex(t => t.id === s.tool); if (!(s.v >= 1 && s.v <= 7) || !C.ERAS[s.era] || tool < 0) throw new Error('unknown save');
    const bin = atob(s.wall); if (bin.length !== N * 2) throw new Error('bad wall');
    this.reset(); Object.assign(this, { era: s.era, tool, best: Math.max(tool, C.TOOLS.findIndex(t => t.id === s.best)), money: +s.money || 0, earned: +s.earned || 0, bucket: +s.bucket || 0, time: +s.time || 0 });
    const had = { ...s.levels }; if (s.v < 6) for (const k in STEPS) had[k] = STEPS[k](s.levels?.[k] | 0, s);
    for (const u of C.UPGRADES) this.levels[u.id] = Math.max(0, Math.min(u.max, had[u.id] | 0));
    if (s.v < 7) this.levels.sharp = Math.max(this.levels.sharp, USUAL[this.era] ?? 0);
    for (let l = Math.min(12, s.levels?.peel | 0); l-- > 0;) this.money += Math.round(2400 * 2.5 ** l); // an upgrade that is gone, paid back
    const old = ['thimble', 'egg', 'teacup', 'can', 'bucket', 'bin', 'tub', 'skip', 'pool', 'silo', 'moon', 'box'], was = s.levels?.bucket | 0; this.levels.bucket = Math.max(0, C.BUCKETS.findIndex(b => b.id === (s.vessel ?? (s.v === 3 ? old[was] : old[Math.min(11, 4 + (was >> 1))]))));
    this.curios = (s.curios ?? []).filter(id => C.CURIOS.some(q => q.id === id)); this.sent = (s.sent ?? []).filter(Number.isInteger); if (s.v < 4) this.sent = C.TEXTS.map((m, i) => (m.c < this.start ? i : -1)).filter(i => i >= 0); for (const k in this.stats) this.stats[k] = +s.stats?.[k] || 0; this.shifts = s.shifts | 0; this.signed = !!s.signed; this.ink = Array.isArray(s.ink) ? s.ink.slice(0, 4000) : []; if (this.ink.length && this.ink.at(-1) !== null) this.ink.push(null, null); // saved with the pen down: the next line starts somewhere else
    if (!(s.v >= 5)) this.bucket = Math.min(this.bucket, this.capacity);
    if (this.fed && this.bucket) { this.pay(this.worth); this.bucket = 0; } // saved while holding the last needle, which is the dog now
    const whole = s.phase === 'reveal' || s.phase === 'end', a = this.start, span = this.floor - a;
    for (let i = 0; i < N; i++) { const b = whole ? 65535 : bin.charCodeAt(i * 2) | bin.charCodeAt(i * 2 + 1) << 8, d = b === 65535 ? this.floor : a + b / 65535 * span; this.depth[i] = d; this.sum += this.depth[i]; if (b === 65535) this.exposed++; }
    if (!whole && !s.held) this.settle(); // held: saved by a game in which the wall holds its shape, so it comes back exactly as it was
    if (whole) this.loot = []; else if (Array.isArray(s.loot)) this.loot = s.loot.filter(l => (C.BILLS.includes(l?.v) || C.CURIOS.some(q => q.id === l?.k)) && [l.x, l.y, l.d, l.a].every(Number.isFinite)); else { this.bury(); this.loot = this.loot.filter(l => this.uncovered(l) < 0.3); } // older saves get theirs now
    if (whole) this.phase = this.era === C.ERAS.length - 1 ? 'end' : 'reveal';
  }
};
}
