// Every sound in the game. The recordings are in ../snd and are made by ../../sound (see bake.py there). Nothing plays until the first press.
// Tools can run for two hours, so they follow three rules: nothing sharp or whining in them, no loop you could learn, and the longer you hold one the further it sinks into the background.
{
const C = (globalThis.Coats ??= {});

// ---- reading the files in snd/. They are scripts, so they also load when the game is opened straight from the disk
const tapes = {}, asked = {}, RATE = { radio: 24000 }; // a small radio does not need more, and its songs are long
C.tape = (name, about, text) => { tapes[name] = { about, text }; };
const tape = name => (asked[name] ??= new Promise((ok, no) => { const s = document.createElement('script'); s.src = `snd/${name}.js`; s.onload = ok; s.onerror = () => no(new Error('not found')); document.head.append(s); s.remove(); }).then(async () => {
  const t = tapes[name], raw = Uint8Array.from(atob(t.text), c => c.charCodeAt(0)); t.text = null; t.buffer = await new OfflineAudioContext(1, 1, RATE[name.split('-')[0]] ?? 44100).decodeAudioData(raw.buffer); t.shift = 0;
  if (name === 'shots') { const d = t.buffer.getChannelData(0), r = t.buffer.sampleRate; let i = 0; while (i < r * 0.4 && Math.abs(d[i]) < 0.3) i++; t.shift = i < r * 0.4 ? i / r - 0.1 : 0; } // there is a click at 0.1 s. Browsers disagree by a few hundredths about where it ends up
  return t; }).catch(e => { console.warn('no sound', name, e.message); setTimeout(() => { delete asked[name]; }, 5000); return null; }));
const drop = name => { delete asked[name]; delete tapes[name]; };

// ---- what each tool sounds like. bed: its texture, if it borrows one. vol, low: how loud, and how bright it may get in Hz. motor: it revs up and winds down
const TOOL = {
  needle: { vol: 0.3, low: 4200 }, pick: { vol: 0.32, low: 3800 }, fork: { vol: 0.33, low: 3800 }, hand: { vol: 0.34, low: 3400 }, card: { vol: 0.35, low: 3600 }, chisel: { vol: 0.36, low: 3600 }, grater: { vol: 0.36, low: 3400 }, shovel: { vol: 0.42, low: 3000 },
  brush: { vol: 0.36, low: 2600, motor: 1 }, heat: { vol: 0.4, low: 3200 }, sander: { vol: 0.42, low: 2600, motor: 1 }, chainsaw: { vol: 0.44, low: 2200, motor: 1 }, goose: { vol: 0.3, low: 3000 }, blaster: { vol: 0.44, low: 2800 }, mower: { vol: 0.46, low: 2000, motor: 1 },
  hammer: { vol: 0.34, low: 2200 }, digger: { vol: 0.4, low: 1800, motor: 1 }, harvester: { vol: 0.58, low: 1700, motor: 1, bed: 'mower' }, ball: { vol: 0.34, low: 2000 }, piano: { vol: 0.26, low: 1500, bed: 'ball' }, rex: { vol: 0.44, low: 1600 }, borer: { vol: 0.54, low: 1800, motor: 1 }, train: { vol: 0.44, low: 1900 }, tornado: { vol: 0.56, low: 1300, motor: 1, bed: 'blaster' }, rocket: { vol: 0.56, low: 1500, motor: 1, bed: 'sun' }, meteor: { vol: 0.4, low: 1500, bed: 'heat' },
  ufo: { vol: 0.5, low: 1500, bed: 'hole' }, sun: { vol: 0.54, low: 2000 }, hole: { vol: 0.6, low: 1600 }, godly: { vol: 0.5, low: 2600, bed: 'needle2' }, dog: { vol: 0.5, low: 1900, motor: 1, bed: 'sander' },
};
const NICE = i => 12 * Math.floor(i / 5) + [0, 2, 4, 7, 9][((i % 5) + 5) % 5]; // five notes that go with anything, going up. Everything with a pitch is in C, like the radio
const TUNE = [0, 7, 4, 9, 7, 12, 9, 4, 2, 9, 7, 14, 12, 7, 9, 2]; // the coins the dog pays you while he eats play this
const ODE = [4, 4, 5, 7, 7, 5, 4, 2, 0, 0, 2, 4, 4, 2, 2, 4, 4, 5, 7, 7, 5, 4, 2, 0, 0, 2, 4, 2, 0, 0, 2, 2, 4, 0, 2, 5, 4, 0, 2, 5, 4, 2, 0, 2, -5, 4, 4, 5, 7, 7, 5, 4, 2, 0, 0, 2, 4, 2, 0, 0]; // what the piano plays, one note for every wall it hits. It is the only thing it knows
const glide = (p, to, t, tau) => { if (p.tau === tau && Math.abs(p.to - to) <= Math.abs(to) * 0.012) return; p.to = to; p.tau = tau; p.setTargetAtTime(to, t, tau); }; // asked sixty times a second, so small steps are skipped

C.Sound = class Sound {
  level = { master: 1, effects: 1, dog: 1, music: 0.9 };
  ready = tape('shots'); last = {};
  prepare(...names) { this.keep = true; return Promise.all([this.ready, ...names.map(tape)]); } // for the trailer: read these now, and never put one away
  start() {
    if (this.ctx) { if (this.ctx.state !== 'running') this.ctx.resume().catch(() => {}); return; }
    const A = window.AudioContext || window.webkitAudioContext; if (!A) return; const ctx = this.ctx = new A(), gain = v => { const g = ctx.createGain(); g.gain.value = v; return g; }, filter = (type, f) => { const n = ctx.createBiquadFilter(); n.type = type; n.frequency.value = f; n.Q.value = 0.5; return n; };
    this.bed = this.song = this.ripping = this.creaking = null; this.on = undefined; this.tired = 0; this.last = {}; this.then = ctx.currentTime;
    // The last thing before the speakers catches pile-ups, so a big moment is big and never cracks. The browser turns this effect up by itself, and 0.9 turns it back down.
    const guard = ctx.createDynamicsCompressor(); guard.threshold.value = -9; guard.knee.value = 9; guard.ratio.value = 10; guard.attack.value = 0.002; guard.release.value = 0.14; this.all = gain(1); this.all.connect(guard).connect(gain(0.9)).connect(ctx.destination);
    this.bus = {}; for (const k of ['effects', 'dog', 'music', 'tool']) { this.bus[k] = gain(1); this.bus[k].connect(this.all); } this.out = this.bus.effects; this.rest = gain(1); this.rest.connect(this.bus.tool); for (const k in this.level) this.volume(k, this.level[k]);
    // A small room around everything, and a long tunnel that answers more the deeper you are. Tools get little of it, or it turns to soup.
    const send = gain(1), space = (secs, die, dark, early) => { const n = ctx.sampleRate * secs | 0, b = ctx.createBuffer(2, n, ctx.sampleRate); for (const c of [0, 1]) { const h = b.getChannelData(c); let a = 0, z = 0; for (let i = early * ctx.sampleRate | 0; i < n; i++) { const t = i / ctx.sampleRate, k = dark * Math.exp(-t * 1.4) + 0.03; a += ((Math.random() * 2 - 1) - a) * k; z += (a - z) * Math.min(1, k * 2); h[i] = z * Math.exp(-t * die) * Math.min(1, (t - early) * 260); } for (let j = 0; j < 7; j++) h[(early + 0.004 + Math.random() ** 1.6 * 0.05) * ctx.sampleRate | 0] += (Math.random() < 0.5 ? -1 : 1) * 0.12 * (1 - j / 9); } const v = ctx.createConvolver(); v.buffer = b; return v; };
    this.wet = gain(0); send.connect(space(0.42, 15, 0.42, 0.004)).connect(gain(0.2)).connect(this.all); send.connect(space(2.3, 2.9, 0.3, 0.02)).connect(this.wet).connect(this.all); for (const [k, v] of [['effects', 1], ['dog', 1], ['tool', 0.3], ['music', 0.22]]) this.bus[k].connect(gain(v)).connect(send);
    this.air = gain(0); this.air.connect(filter('highpass', 150)).connect(filter('lowpass', 6500)).connect(this.bus.music);
  }
  volume(k, v) { this.level[k] = v; const set = (g, x) => g?.gain.setTargetAtTime(x, this.ctx.currentTime, 0.02); if (!this.ctx) return; if (k === 'master') return set(this.all, this.hush ? 0 : v * v); set(this.bus[k], v * v); if (k === 'effects') set(this.bus.tool, v * v); } // squared, so the middle of the slider sounds like the middle
  mute(on) { this.hush = on; this.volume('master', this.level.master); }
  space(k) { if (this.wet) glide(this.wet.gain, k * 0.75, this.ctx.currentTime, 0.2); } // 0 in the room, 1 deep in the wall

  // ---- playing one sound. Never the same take twice in a row, and never at quite the same pitch
  play(name, vol = 1, { rate = 1, vary = 0.06, when = 0, pan = 0, secs = 0, low = 0, out = this.out } = {}) {
    const t = tapes.shots; if (!this.ctx || !t?.buffer || vol < 0.004) return; const list = t.about[name], was = this.last[name] ?? -1; let i = Math.random() * list.length | 0; if (i === was) i = (i + 1) % list.length; this.last[name] = i;
    const [at, len] = list[i], ctx = this.ctx, s = ctx.createBufferSource(), g = ctx.createGain(), go = ctx.currentTime + when, r = rate * 2 ** ((Math.random() * 2 - 1) * vary); s.buffer = t.buffer; s.playbackRate.value = r; vol *= vary ? 0.88 + Math.random() * 0.24 : 1; g.gain.value = vol;
    if (secs && secs < len / r) { g.gain.setValueAtTime(vol, go + secs * 0.7); g.gain.linearRampToValueAtTime(0, go + secs); } let end = s; if (low) { const f = ctx.createBiquadFilter(); f.frequency.value = low; f.Q.value = 0.3; end = end.connect(f); } end = end.connect(g); if (pan) { const p = ctx.createStereoPanner(); p.pan.value = pan; end = end.connect(p); } end.connect(out); s.start(go, at + t.shift, secs ? Math.min(len, secs * r) : len);
  }
  tuned(name, semis, vol, when = 0, out) { this.play(name, vol, { rate: 2 ** (semis / 12), vary: 0, when, out }); }
  key(n, vol, when, out) { const o = n < -5 ? 4 : n > 9 ? 6 : 5; this.tuned(`kal${o}`, n - (o - 5) * 12, vol, when, out); } // a thumb piano. n: semitones above the C in the middle of it
  bell(n, vol, when, out) { const o = n > 9 ? 6 : 5; this.tuned(`glass${o}`, n - (o - 5) * 12, vol, when, out); }
  often(name, secs) { const t = this.ctx?.currentTime ?? 0, k = `${name}?`, gap = t - (this.last[k] ?? -9); this.last[k] = t; return gap >= secs ? 1 : 0.45 + 0.55 * Math.max(0, gap / secs); } // things that come thick and fast get quieter

  // ---- the tool in your hand. speed: 0 to 1. phase: where it is in its sweep. force: needle power
  scrape(tool, speed, on, phase = 0, quick = 1, force = 1) { // quick: how fast it swings, where 1 is a brisk human
    if (!this.ctx) return; const g = C.TOOLS[tool], v = TOOL[g.id], t = this.ctx.currentTime, dt = Math.min(0.1, Math.max(0, t - this.then)); this.then = t; this.might = Math.min(1, Math.log10(Math.max(1, force)) / 9);
    this.tired = Math.max(0, Math.min(1, this.tired + (on ? dt / 14 : -dt / 5))); glide(this.rest.gain, 1 - 0.4 * this.tired, t, 0.3); // you stop noticing it, on purpose
    if (this.bed?.id !== g.id) this.lay(g.id, C.TOOLS[tool + 1]?.id); const b = this.bed; if (!b.src) return;
    const push = Math.abs(Math.cos(phase)), side = Math.cos(phase) > 0, strokes = 13.8 * quick / Math.PI, deep = g.powered ? 0.12 : Math.max(0.22, Math.min(0.92, 1.02 - strokes / 11)); if (b.side !== side) { b.side = side; b.this = 0.86 + Math.random() * 0.14; b.pitch = 0.97 + Math.random() * 0.06; } // every stroke is a little different. When they come too fast to tell apart, they melt into one sound
    const level = on ? Math.max(g.powered ? 0.75 : 0, speed) * (1 - deep + deep * push ** 0.8) * (g.powered ? 1 : b.this) * (0.88 + 0.5 * this.might) : 0;
    glide(b.gain.gain, v.vol * level, t, on ? (v.motor ? 0.07 : 0.022) : v.motor ? 0.2 : 0.045); if (!on && !b.live) return; b.live = on || b.gain.gain.value > 0.001;
    glide(b.tone.frequency, v.low * (0.55 + 0.45 * push) * (side || g.powered ? 1 : 0.84) * (1 - 0.3 * this.tired) * (on ? 1 : 0.6), t, 0.03); glide(b.src.playbackRate, v.motor ? (on ? 0.93 + 0.1 * speed : 0.6) : b.pitch * (0.94 + 0.08 * speed), t, v.motor ? (on ? 0.16 : 0.4) : 0.05); if (b.pan) glide(b.pan.pan, g.powered ? 0 : Math.round(Math.sin(phase) * 8) * 0.02, t, 0.05);
  }
  lay(id, next) { // put another texture under the needle
    const ctx = this.ctx, was = this.bed, now = this.bed = { id }; if (was?.src) { was.gain.gain.cancelScheduledValues(ctx.currentTime); was.gain.gain.setTargetAtTime(0, ctx.currentTime, 0.06); was.src.stop(ctx.currentTime + 0.5); }
    const on = TOOL[id].bed ?? id; next = next && (TOOL[next].bed ?? next); tape(`bed-${on}`).then(k => { if (this.bed !== now || this.ctx !== ctx) return; if (!k) { this.bed = null; return; } Object.assign(now, this.loop(k, this.rest), { pitch: 1, this: 1 }); if (next) tape(`bed-${next}`); if (!this.keep) for (const n in tapes) if (n.startsWith('bed-') && ![`bed-${on}`, `bed-${next}`, 'bed-rip', 'bed-creak'].includes(n)) drop(n); });
  }
  loop(k, out) { const ctx = this.ctx, src = ctx.createBufferSource(), tone = ctx.createBiquadFilter(), gain = ctx.createGain(), pan = ctx.createStereoPanner(), L = k.about.loop; src.buffer = k.buffer; src.loop = true; src.loopStart = 0.15; src.loopEnd = 0.15 + L; tone.Q.value = 0.3; tone.frequency.value = 2000; gain.gain.value = 0; src.connect(tone).connect(gain).connect(pan).connect(out); src.start(0, 0.15 + Math.random() * L); return { src, tone, gain, pan }; }

  // One blow of a tool that hits. k: how hard, about 0.15 for a beak and 1 for a wrecking ball. Some land ten times a second, so they are low, short and never twice the same.
  blow(id, k) {
    if (!this.ctx) return; const m = Math.min(1.5, k), out = this.rest, big = 0.8 + 0.45 * (this.might ?? 0), hit = (n, v, o) => this.play(n, v * big, { out, ...o }); this.blows = (this.blows ?? 0) + 1;
    if (id === 'goose') hit('peck', 0.16 + m * 0.6, { rate: 0.86, vary: 0.13, low: 2600 }); else if (id === 'hammer') { hit('jack', 0.12 + m * 0.7, { rate: 1.1, vary: 0.14, secs: 0.13, low: 1500 }); if (this.blows % 2) hit('thump', 0.05 + m * 0.55, { rate: 1.2, vary: 0.1, secs: 0.12 }); }
    else if (id === 'digger') { hit('dig', 0.12 + m * 0.42, { vary: 0.1, low: 2600 }); hit('deep', m * 0.4, { vary: 0.08 }); } else if (id === 'ball') { hit('boom', 0.1 + m * 0.42, { rate: 0.95, vary: 0.1, low: 2400 }); hit('deep', m * 0.42, { vary: 0.08 }); }
    else if (id === 'rex') { hit('chomp', 0.1 + m * 0.42, { rate: 0.86, vary: 0.12, low: 2400 }); hit('thump', m * 0.55, { rate: 0.85, vary: 0.08 }); } else if (id === 'train') { const a = this.blows % 4 === 1 ? 1 : 0.68; hit('chuff', (0.1 + m * 0.36) * a, { rate: a === 1 ? 0.82 : 0.92, vary: 0.05, low: 1700 }); hit('thump', m * 0.34 * a, { rate: 0.95 }); }
    else if (id === 'piano') { const n = ODE[(this.bar = (this.bar ?? -1) + 1) % ODE.length], v = 0.09 + m * 0.13; hit('boom', m * 0.26, { rate: 1.05, vary: 0.08, low: 1500 }); hit('thump', 0.06 + m * 0.34, { rate: 0.9 }); this.key(n, v, 0.012, out); this.key(n - 12, v * 0.8, 0.012, out); this.key(n + (n % 12 === 2 || n % 12 === 7 ? -7 : -5), v * 0.4, 0.03, out); }
    else if (id === 'meteor') { hit('boom', 0.08 + m * 0.28, { rate: 0.72, vary: 0.08, low: 1700 }); hit('deep', m * 0.36, { rate: 0.85, vary: 0.06 }); if (this.blows % 2) hit('dig', m * 0.14, { rate: 0.7, vary: 0.1, low: 1400 }); }
    else if (id === 'godly') { const n = TUNE[this.blows % TUNE.length]; hit('deep', 0.1 + m * 0.36, { vary: 0.05 }); hit('boom', m * 0.22, { rate: 0.8, vary: 0.05, low: 1200 }); this.bell(n, 0.1, 0.01, out); this.bell(n + 12, 0.03, 0.09, out); } else { hit('thump', 0.1 + m * 0.5); hit('chunk', m * 0.3, { rate: 0.8, low: 2600 }); }
    if (m > 0.5) for (let i = 0; i < 1 + m * 2; i++) this.play('land', 0.07 + Math.random() * 0.12 * m, { rate: 0.7 + Math.random() * 0.4, when: 0.12 + Math.random() * 0.5, pan: Math.random() - 0.5, low: 2200, out });
  }
  swallow() { this.play('gulp', 0.2, { rate: 0.85, vary: 0.1, out: this.rest }); } // the dog, when it has all piled up in his neck
  land(k) { this.play('land', (0.08 + k * 0.26) * this.often('land', 0.22), { rate: 1.12 - k * 0.4, vary: 0.14, pan: (Math.random() - 0.5) * 0.9, low: 2600, out: this.rest }); } // a lump hits the floor
  leap(k) { this.play('swell', 0.2 + k * 0.2, { vary: 0 }); this.play('thump', 0.6 + k * 0.5, { rate: 1.1 - k * 0.25 }); if (k > 0.2) this.play('boom', 0.2 + k * 0.65, { rate: 1.05 - k * 0.2 }); [0, 4, 7, 12].forEach((n, i) => this.key(n, 0.2, 0.05 + i * 0.065)); if (k > 0.5) this.bell(12, 0.12, 0.3); } // the first bite with a new tool
  chunk() { const k = this.often('chunk', 0.5); this.play('chunk', 0.34 * k, { rate: 0.82, vary: 0.16, pan: (Math.random() - 0.5) * 0.3, low: 3800, out: this.rest }); this.play('thump', 0.16 * k, { rate: 1.5, vary: 0.12, secs: 0.12, out: this.rest }); }
  patter(k, full = 0) { if (Math.random() < 0.25 + k * 0.45) this.play('flake', 0.1 + k * 0.14, { rate: 0.72 + full * 0.5, vary: 0.13, when: Math.random() * 0.07, pan: (Math.random() - 0.5) * 0.5, low: 3800, out: this.rest }); } // flakes landing in the bucket. It climbs in pitch as the bucket fills, like a glass under a tap

  // ---- loose strips. strain: 0 to 1, how close it is to giving. speed: 0 to 1, how fast it is coming off.
  pull(strain, speed) {
    this.strain = Math.max(strain, speed); if (!this.ctx) return; const t = this.ctx.currentTime, go = speed > 0, want = (key, name) => { if (this[key] || !this.strain) return this[key]?.src ? this[key] : null; const ctx = this.ctx, now = this[key] = {}; tape(name).then(k => { if (k && this.ctx === ctx) Object.assign(now, this.loop(k, this.bus.effects)); else this[key] = null; }); return null; }, r = want('ripping', 'bed-rip'), c = want('creaking', 'bed-creak');
    if (r) { glide(r.gain.gain, go ? 0.75 + speed * 0.5 : strain ** 1.6 * 0.3, t, go ? 0.01 : 0.03); glide(r.src.playbackRate, go ? 0.75 + speed * 0.5 : 0.5 + strain * 0.3, t, 0.04); glide(r.tone.frequency, go ? 2600 + speed * 2600 : 1200 + strain * 1400, t, 0.04); }
    if (c) { glide(c.gain.gain, go || strain < 0.02 ? 0 : 0.12 + strain * 0.55, t, go ? 0.01 : 0.05); glide(c.src.playbackRate, 0.6 + strain ** 1.5 * 0.75, t, 0.05); glide(c.tone.frequency, 900 + strain * 2200, t, 0.05); }
  }
  grip() { this.play('crinkle', 0.5, { low: 2400 }); }
  give(n) { this.play('rip', 0.72 + n * 0.08, { rate: 0.82 + n * 0.07, low: 4600 }); this.play('thump', 0.32 + n * 0.08, { rate: 0.9 + n * 0.1 }); }
  torn() { this.play('ripbig', 1.1, { vary: 0.05 }); this.play('thump', 0.9, { rate: 0.8, when: 0.05 }); this.play('flop', 0.45, { when: 0.55 }); [0, 7, 12, 16].forEach((n, i) => this.key(n, 0.22, 0.2 + i * 0.06)); this.bark(0.62); }
  pop() { this.play('blister', 0.55, { vary: 0.14 }); for (let i = 0; i < 6; i++) this.play('flake', 0.16, { when: 0.05 + Math.random() * 0.4, vary: 0.25, pan: Math.random() - 0.5, low: 4200 }); }
  splash() { this.play('splash', 0.7, { low: 2800 }); this.play('thump', 0.4); }
  toss() { this.play('swell', 0.5, { rate: 1.7, low: 1800 }); }
  release() { this.play('slide', 0.95, { vary: 0.03 }); this.play('deep', 0.7); this.play('deep', 0.4, { when: 0.7, rate: 0.9 }); for (let i = 0; i < 5; i++) this.play('chunk', 0.25, { when: 0.1 + Math.random() * 1.2, rate: 0.75, pan: Math.random() - 0.5, low: 3000 }); } // the whole wall lets go

  // ---- finding things, and money
  found(rank) { const n = 3 + Math.min(7, Math.max(0, rank)); this.play('note', 0.4); this.play('note', 0.28, { when: 0.1 }); for (let i = 0; i < n; i++) this.key(NICE(i + 1), 0.26, 0.05 + i * 0.062); if (rank > 2) this.bell(NICE(n), 0.12, 0.05 + n * 0.062); }
  curio() { this.play('crinkle', 0.3); [0, 7, 12, 16, 19].forEach((n, i) => this.key(n, 0.24, i * 0.085)); this.bell(12, 0.14, 0.42); this.bell(19, 0.09, 0.55); }
  jackpot() { this.play('note', 0.5); this.play('pour', 0.6, { when: 0.12 }); for (let i = 0; i < 9; i++) this.key(NICE(i), 0.27, 0.08 + i * 0.075); for (const n of [0, 4, 7]) this.tuned('pad4', n, 0.12, 0.5); this.bell(12, 0.16, 0.76); this.bell(16, 0.12, 0.86); this.coins(14); this.bark(0.95); }
  coins(n) { const many = Math.min(20, n); for (let i = 0; i < many; i++) this.tuned('coin', NICE(i % 9) - 9, 0.17 * (1 - 0.5 * i / many), 0.28 + i * 0.052 + Math.random() * 0.012); if (n > 15) this.play('pour', 0.3, { when: 0.34, low: 3400 }); }
  // The dog pays. spill: the whole stream, for as long as it lasts. rank: 0 for small change, 1 for a hundred million. plop: one piece leaves him. pocket: one reaches you. far: 0 for the first and 1 for the last, and the notes climb with it. The last one rings the till.
  spill(secs, rank) { this.play('pour', 0.3 + rank * 0.45, { secs: Math.max(0.5, secs + 0.35), rate: 1.12 - rank * 0.2, vary: 0.04 }); }
  plop(last, rank) { if (!this.ctx) return; const t = this.ctx.currentTime; if (last) { this.play('blister', 0.75, { rate: 0.62, vary: 0.04 }); this.play('thump', 0.4 + rank * 0.4, { rate: 0.9 }); return; } if (t - (this.last.plop ?? -9) < 0.045) return; this.last.plop = t; this.play('blister', 0.2, { rate: 1.25, vary: 0.2, secs: 0.09, low: 3000 }); }
  pocket(kind, far, last, rank) {
    if (!this.ctx) return; const t = this.ctx.currentTime, gap = t - (this.last.pocket ?? -9); if (gap < 0.04 && !last) return; this.last.pocket = t; const k = Math.min(1, 0.62 + gap * 5), paper = kind !== 'coin'; this.pays = (this.pays ?? 0) + 1; // the faster they come, the softer each one
    if (paper) this.play('note', (kind === 'bundle' ? 0.34 : 0.28) * k, { rate: (kind === 'bundle' ? 0.8 : 0.95) + far * 0.3, vary: 0.05, pan: (Math.random() - 0.5) * 0.4 }); if (!paper || this.pays % 2) this.tuned('coin', NICE(Math.round(far * 10)) - 7, (paper ? 0.26 : 0.42) * k); if (kind === 'bundle' && this.pays % 2) this.play('thump', 0.2 * k, { rate: 1.4, vary: 0.1, secs: 0.12 });
    if (last) { const k = this.often('till', 1.5); this.play('till', (0.62 + rank * 0.35) * k, { when: 0.05, vary: 0.02 }); [0, 7, 12, 16, 19].slice(0, 2 + Math.round(rank * 5)).forEach((n, j) => this.key(n, 0.24 * k, 0.07 + j * 0.06)); if (rank > 0.3) this.bell(12, 0.14 * k, 0.3); if (rank > 0.6) { this.bell(19, 0.11 * k, 0.4); this.play('deep', 0.5 * k, { when: 0.05 }); } }
  }
  tip() { this.tips = (this.tips ?? 0) + 1; this.tuned('coin', TUNE[this.tips % TUNE.length] - 5, 0.15); } // he pays while he eats, one note for every bite
  pick(k) { this.play('tick', 0.2, { vary: 0.02 }); this.key(NICE(Math.round(k * 9)), 0.13, 0.012); this.play('swell', 0.14, { rate: 2.2, low: 2400, secs: 0.2 }); } // another tool from the belt. k: how far along it, 0 to 1
  buy(big) { this.play('till', big ? 0.5 : 0.34, { vary: 0.03 }); (big ? [0, 4, 7, 12] : [7, 12]).forEach((n, i) => this.key(n, 0.24, 0.05 + i * 0.07)); if (big) { this.play('thump', 0.45, { rate: 0.9 }); this.bell(12, 0.13, 0.3); for (const n of [0, 7]) this.tuned('pad4', n, 0.09, 0.05); } }
  fanfare() { this.play('fanfare', 0.75, { vary: 0, when: 0.35 }); }
  feat() { [0, 4, 7, 12].forEach((n, i) => this.key(n, 0.22, i * 0.09)); this.bell(19, 0.12, 0.36); this.bark(0.5); }
  reveal(era) { // chords darken with depth
    this.play('deep', 0.6); if (era >= C.ERAS.length - 1) { [0, 4, 7, 12, 16, 19].forEach((n, i) => { this.key(n, 0.24, 0.9 + i * 0.13); if (i > 2) this.bell(n, 0.1, 0.9 + i * 0.13); }); for (const n of [0, 4, 7]) this.tuned('pad4', n, 0.16, 0.8); return; } // the cheerful one
    const low = -5 - era, chord = era < 8 ? [0, 4, 7, 12] : era < 13 ? [0, 3, 7, 12] : [0, 3, 6, 10]; chord.forEach((n, i) => { const s = low + n; this.tuned(s < -6 ? 'pad3' : 'pad4', s < -6 ? s + 12 : s, 0.3, i * 0.11); this.bell(s + 12, 0.1, 0.25 + i * 0.16); });
  }

  // ---- the dog. These have their own volume, see the end of the file
  bark(when = 0) { const twice = Math.random() < 0.5; this.play('bark', 0.5, { when, vary: 0.05 }); if (twice) this.play('bark', 0.42, { when: when + 0.24, vary: 0.05 }); }
  whine() { this.play('whine', 0.5, { rate: 1.85, vary: 0.12 }); }
  munch(secs = 0.45, heft = 0) { this.play('munch', 0.5 + heft * 0.25, { when: 0.1, secs: secs + 0.25, rate: 1.06 - heft * 0.16 }); for (let i = 0; i < heft * 26; i++) this.play('flake', 0.1 + heft * 0.1, { when: 0.1 + Math.random() * secs, vary: 0.3, pan: Math.random() * 0.8 - 0.4, low: 4000 }); this.play('gulp', 0.35 + heft * 0.35, { when: 0.34 + secs, rate: 1.1 - heft * 0.3 }); } // bites, the rattle of flakes, and one big swallow
  burp(heft = 0) { this.play('burp', 0.66 + heft * 0.24, { rate: 1.14 - heft * 0.3, vary: 0.09 }); }
  bigBurp() { this.play('bigburp', 1.05, { rate: 0.95 }); this.play('deep', 0.3); this.boing(0.12); }
  boing(when = 0) { this.play('boing', 0.3, { when }); }
  snore() { this.play('snore', 0.3); }
  sneeze() { this.play('sneeze', 0.45); }
  howl() { this.play('howl', 0.3); }
  lick() { this.play('lick', 0.3, { when: 0.15 }); }

  // ---- animals that work here. The first time you meet one it says so properly. After that it mumbles to itself
  meet(name) { const m = (this.met ??= {}); if (m[name]) return false; return (m[name] = true); }
  honk() { this.play('honk', 0.42, { vary: 0.09 }); this.play('honk', 0.34, { when: 0.24, vary: 0.09 }); }
  mutter() { if (this.meet('goose')) return this.honk(); this.play(Math.random() < 0.12 ? 'honk' : 'mutter', 0.15, { rate: 0.8, vary: 0.12, low: 1500 }); if (Math.random() < 0.4) this.play('mutter', 0.1, { rate: 0.85, vary: 0.12, when: 0.3, low: 1300 }); }
  roar() { this.play('roar', 0.8, { rate: 0.92 }); }
  grumble() { if (this.meet('rex')) return this.roar(); this.play('grumble', 0.26, { rate: 0.95, vary: 0.12 }); }
  toot() { this.play('toot', this.meet('train') ? 0.36 : 0.12, { rate: 0.8, vary: 0.02, low: 2200 }); }
  coo() { this.play('coo', 0.13); }
  flap() { this.play('flap', 0.24); }
  tock() { this.play('drum', 0.15 * this.often('drum', 4), { rate: 0.85, vary: 0.1, pan: (Math.random() - 0.5) * 0.8, low: 2600 }); }
  hoof() { this.play('hoof', 0.5, { vary: 0.03 }); this.play('bleat', 0.24, { when: 0.1, vary: 0.08 }); }
  bonk() { this.play('bonk', 0.85, { rate: 0.8 }); this.play('thump', 1, { rate: 0.8 }); for (let i = 0; i < 4; i++) this.play('land', 0.16, { when: 0.15 + Math.random() * 0.5, vary: 0.2, pan: Math.random() - 0.5 }); this.bell(9, 0.06, 0.12); this.bell(7, 0.05, 0.28); }

  // ---- everything else
  step(tunnel) { this.foot = !this.foot; this.play(tunnel ? 'grit' : 'wood', tunnel ? 0.16 : 0.24, { rate: 0.95, vary: 0.1, pan: this.foot ? 0.12 : -0.12, low: 3000 }); }
  clunk() { this.play('clunk', 0.5, { rate: 0.85, vary: 0.05 }); }
  thud() { this.play('flop', 0.5); this.play('thump', 0.3, { rate: 0.8 }); }
  scribble() { this.play('pen', 0.2, { vary: 0.12 }); }
  stamp() { this.play('stamp', 1, { rate: 0.9 }); this.play('deep', 0.8); }
  buzz() { this.play('phone', 0.34, { vary: 0.02 }); }
  move() { this.play('tick', 0.2, { vary: 0.02 }); }
  select() { this.play('tick', 0.16, { vary: 0 }); this.key(0, 0.15, 0.01); this.key(7, 0.15, 0.065); }
  back() { this.play('tick', 0.13, { rate: 0.75, vary: 0 }); this.key(0, 0.13, 0.01); this.key(-5, 0.13, 0.065); }
  think() { this.key(NICE(Math.random() * 9 | 0), 0.18); }

  // ---- the radio. station: 0 is off. near: 0 to 1, how close you are. It carries on where it was. Gives back how loud the music is right now, for the lights
  radio(station, near) {
    if (!this.ctx) return; const ctx = this.ctx, t = ctx.currentTime; glide(this.air.gain, station ? (0.065 + near * 0.36) * (1 - (this.strain ?? 0) * 0.75) : 0, t, 0.12); // the radio holds its breath with you
    if (this.on !== station) { this.on = station; const was = this.song; if (was?.src) { (this.spots ??= {})[was.station] = this.heard(was); was.gain.gain.setTargetAtTime(0, t, 0.05); was.src.stop(t + 0.4); } this.song = null; if (station) { const now = this.song = { station }, name = `radio-${station}`; tape(name).then(k => { if (!k) { if (this.song === now) this.on = undefined; return; } if (this.song !== now || this.ctx !== ctx) return; if (!this.keep) for (const n in tapes) if (n.startsWith('radio-') && n !== name) drop(n);
      const src = ctx.createBufferSource(), gain = ctx.createGain(), from = this.spots?.[station] ?? 0; src.buffer = k.buffer; src.loop = true; src.connect(gain).connect(this.air); src.start(0, from); Object.assign(now, { src, gain, k, from, since: ctx.currentTime }); }); } }
    const s = this.song; if (!station || !s?.src) return (this.vu = (this.vu ?? 0) * 0.86); const { vu } = s.k.about, i = this.heard(s) * 20 | 0; return (this.vu = Math.max((this.vu ?? 0) * 0.86, (vu.charCodeAt(i % vu.length) - 48) / 9));
  }
  // ---- the tune: silly, and it goes round and round. It is there from the start, and makes way for the radio. on: whether it should be playing
  tune(on) {
    if (!this.ctx) return; const ctx = this.ctx, t = ctx.currentTime; let n = this.ditty; if (n && n.ctx !== ctx) n = this.ditty = null;
    if (!n) { if (!on) return; const now = n = this.ditty = { ctx }; tape('tune').then(k => { if (this.ditty !== now) return; if (!k) { this.ditty = null; return; } const src = ctx.createBufferSource(), gain = ctx.createGain(); src.buffer = k.buffer; src.loop = true; src.loopStart = k.about.from; src.loopEnd = k.about.to; gain.gain.value = 0; src.connect(gain).connect(this.bus.music); src.start(); Object.assign(now, { src, gain, k, since: ctx.currentTime, from: 0 }); }); }
    if (!n.src) return; if (on && n.rest) { const s = ctx.createBufferSource(); s.buffer = n.k.buffer; s.loop = true; s.loopStart = n.k.about.from; s.loopEnd = n.k.about.to; s.connect(n.gain); s.start(0, n.from); Object.assign(n, { src: s, rest: false, since: t, done: 0 }); } // it carries on where it was
    glide(n.gain.gain, on ? 0.26 * (1 - (this.strain ?? 0) * 0.75) : 0, t, on ? 0.25 : 0.12); if (on) n.done = 0; else if (!n.rest) { n.done ||= t + 1; if (t > n.done) { const { from, to } = n.k.about, at = n.from + t - n.since; n.from = at < to ? at : from + (at - from) % (to - from); n.rest = true; n.src.stop(); } }
  }
  heard(s) { return (s.from + this.ctx.currentTime - s.since) % s.k.buffer.duration; }
};
for (const k of ['bark', 'whine', 'munch', 'plop', 'burp', 'bigBurp', 'snore', 'sneeze', 'howl', 'lick']) { const f = C.Sound.prototype[k]; C.Sound.prototype[k] = function (...a) { if (!this.ctx) return; const was = this.out; this.out = this.bus.dog; try { f.apply(this, a); } finally { this.out = was; } }; } // these have their own volume
}
