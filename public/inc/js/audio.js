// All sound is synthesised. Nothing plays until the first press.
{
const C = (globalThis.Coats ??= {});
const glide = (param, to, t, tau) => { if (param.to !== to || param.tau !== tau) { param.to = to; param.tau = tau; param.setTargetAtTime(to, t, tau); } }; // asking again for where it is already going changes nothing, and it was asked sixty times a second
// Scraping tone per tool: filter frequency, sharpness, volume, motor hum in Hz.
const VOICE = { needle: [7400, 9, 0.07, 0], pick: [5400, 6, 0.07, 0], fork: [4300, 4, 0.08, 0], hand: [3400, 1.1, 0.10, 0], card: [3000, 2.6, 0.11, 0], chisel: [2700, 2.2, 0.11, 0], grater: [3600, 1.4, 0.13, 0], shovel: [1700, 1.1, 0.16, 0], brush: [5200, 1.2, 0.05, 148], heat: [900, 0.5, 0.13, 0], sander: [1300, 0.8, 0.13, 92], chainsaw: [2600, 0.8, 0.14, 118], goose: [2400, 1, 0.10, 0], digger: [360, 0.6, 0.32, 41], rex: [620, 0.9, 0.26, 0], train: [480, 0.5, 0.3, 30], blaster: [4200, 0.4, 0.14, 0], mower: [700, 0.6, 0.18, 47], hammer: [420, 0.7, 0.30, 26], ball: [260, 0.7, 0.42, 0], borer: [520, 0.5, 0.30, 58], sun: [340, 0.4, 0.3, 110], hole: [150, 0.5, 0.55, 34], needle2: [7400, 5, 0.12, 74] };
// Radio stations. Each plays one step of its tune: s sound, b beat so far, t when, d length of a step.
const hz = (n, root = 131) => root * 2 ** (n / 12), pickOf = (a, i) => a[((i % a.length) + a.length) % a.length];
const PLAY = [null,
  (s, b, t, d) => { const bar = b >> 4, k = b & 15, c = pickOf([[0, 4, 7, 11], [9, 12, 16, 19], [2, 5, 9, 12], [7, 11, 14, 17]], bar); if (k === 0 || k === 6 || k === 8 || k === 14) s.tone(hz(c[0], 65.4), t, d * 2.4, 0.4, 'triangle'); if ([3, 6, 10, 13].includes(k)) for (const n of c.slice(1)) s.tone(hz(n, 262), t, d * 1.3, 0.055, 'sine'); s.hit(t, 0.03, k % 4 === 2 ? 0.05 : 0.022, 7000); // hold music
    const m = pickOf([[11, 0, 12, 11, 7, 0, 4, 0, 0, 0, 7, 0, 9, 0, 11, 0], [12, 0, 0, 11, 9, 0, 7, 0, 4, 0, 0, 0, 0, 0, 0, 0]], bar)[k]; if (m) s.tone(hz(m, 523), t, d * 3, 0.09, 'triangle'); if (bar % 12 === 11 && k === 0) { s.tone(1047, t, 0.7, 0.2, 'sine'); s.tone(784, t + 0.35, 0.8, 0.2, 'sine'); } },
  (s, b, t, d) => { const bar = b >> 3, k = b & 7, r = pickOf([0, 0, 7, 0, 5, 0, 7, 0], bar), tune = pickOf([[12, 16, 19, 16, 12, 16, 19, 24], [23, 19, 14, 19, 23, 19, 26, 23], [24, 21, 17, 21, 24, 21, 17, 12], [19, 17, 16, 14, 12, 0, 12, 0]], bar); if (k % 4 === 0) s.tone(hz(r + (k ? 7 : 0), 65.4), t, d * 1.8, 0.55, 'sawtooth', 420); if (k % 4 === 2) { for (const n of [0, 4, 7]) s.tone(hz(r + n, 262), t, d * 0.9, 0.05, 'square', 1500); s.hit(t, 0.06, 0.16, 2500); } if (tune[k]) for (const u of [1, 1.008]) s.tone(hz(tune[k], 262) * u, t, d * 1.25, 0.06, 'sawtooth', 2600); }, // polka
  (s, b, t, d) => { const bar = b >> 3, k = b & 7, c = pickOf([[0, 3, 7, 10], [5, 8, 12, 15], [0, 3, 7, 10], [7, 11, 14, 17]], bar); if (k % 2 === 0) s.tone(hz(pickOf([c[0], c[1], c[2], c[0] + 11], k >> 1), 65.4), t, d * 2.2, 0.5, 'triangle'); s.hit(t, 0.09, k % 4 === 2 ? 0.09 : 0.035, 5200); if (k === 3 && bar % 2) for (const n of c.slice(1)) s.tone(hz(n, 262), t, d * 5, 0.045, 'sine'); if (Math.random() < 0.42 && bar % 4 !== 3) s.tone(hz(pickOf([0, 3, 5, 6, 7, 10, 12, 15], Math.random() * 8 | 0), 523), t, d * (1 + Math.random() * 3), 0.08, 'sawtooth', 1100); }, // jazz
  (s, b, t, d) => { const bar = b >> 4, k = b & 15, r = pickOf([0, 0, -4, -2], bar); s.tone(hz(r, k % 2 ? 131 : 65.4), t, d * 0.9, 0.3, 'sawtooth', 500 + Math.sin(b * 0.05) * 300); s.tone(hz(r + pickOf([0, 7, 12, 15, 19, 15, 12, 7], b), 262), t, d * 1.6, 0.065, 'square', 2600); if (k % 4 === 0) { const o = 0.12; s.tone(52, t, o + 0.08, 0.95, 'sine'); s.hit(t, 0.02, 0.2, 900, 'lowpass'); } if (k === 4 || k === 12) s.hit(t, 0.19, 0.32, 1400); if (k % 4 === 2) s.hit(t, 0.04, 0.12, 8000); if (bar % 8 === 7 && k > 11) s.tone(1700 - k * 80, t, d, 0.05, 'sawtooth'); }, // lasers
  (s, b, t, d) => { const bar = b >> 3, k = b & 7, r = pickOf([0, 0, 7, 0, 5, 0, 7, 0], bar), m = pickOf([[0, 0, 4, 0, 7, 0, 4, 0], [0, 2, 4, 2, 0, 0, 0, 0], [7, 0, 5, 0, 4, 0, 2, 0], [0, 0, -5, 0, 0, 0, 0, 0]], bar), sung = pickOf([[1, 0, 1, 0, 1, 0, 1, 0], [1, 1, 1, 1, 1, 0, 0, 0], [1, 0, 1, 0, 1, 0, 1, 0], [1, 0, 1, 0, 1, 0, 0, 0]], bar); if (k % 4 === 0) s.tone(hz(r, 65.4), t, d * 1.8, 0.5, 'triangle'); if (k % 4 === 2) s.hit(t, 0.05, 0.14, 3000); if (sung[k]) s.yap(hz(m[k], 330), t, d * 1.25); }]; // all barks
C.Sound = class Sound {
  level = { master: 1, effects: 1, dog: 1, music: 0.9 };
  start() {
    if (this.ctx) { if (this.ctx.state === 'suspended') this.ctx.resume().catch(() => {}); return; }
    const A = window.AudioContext || window.webkitAudioContext; if (!A) return;
    const ctx = this.ctx = new A();
    this.all = ctx.createGain(); this.all.connect(ctx.destination); this.bus = {}; for (const k of ['effects', 'dog', 'music']) { this.bus[k] = ctx.createGain(); this.bus[k].connect(this.all); } this.out = this.bus.effects; for (const k in this.level) this.volume(k, this.level[k]);
    this.buf = ctx.createBuffer(1, ctx.sampleRate * 2, ctx.sampleRate);
    const d = this.buf.getChannelData(0); let slow = 0;
    for (let i = 0; i < d.length; i++) { if (i % 90 === 0) slow = 0.35 + Math.random() * 0.65; d[i] = (Math.random() * 2 - 1) * slow; } // uneven, like grit
    const src = ctx.createBufferSource(); src.buffer = this.buf; src.loop = true;
    this.band = ctx.createBiquadFilter(); this.band.type = 'bandpass'; this.gain = ctx.createGain(); this.gain.gain.value = 0;
    src.connect(this.band).connect(this.gain).connect(this.out); src.start();
    this.hum = ctx.createOscillator(); this.hum.type = 'sawtooth'; this.humGain = ctx.createGain(); this.humGain.gain.value = 0;
    const soft = ctx.createBiquadFilter(); soft.frequency.value = 500; this.hum.connect(soft).connect(this.humGain).connect(this.out); this.hum.start();
    // Tearing: thousands of tiny snaps in a loop. Slow, it crackles. Fast, it rips.
    const rate = ctx.sampleRate, loop = (buffer, ...to) => { const s = ctx.createBufferSource(); s.buffer = buffer; s.loop = true; to.reduce((a, b) => a.connect(b), s); s.start(); return s; }, filter = (type, f, q) => { const n = ctx.createBiquadFilter(); n.type = type; n.frequency.value = f; n.Q.value = q; return n; }, gain = v => { const g = ctx.createGain(); g.gain.value = v; return g; };
    this.snaps = ctx.createBuffer(1, rate * 1.7 | 0, rate); const e = this.snaps.getChannelData(0); for (let i = 0; i < e.length; i += Math.ceil(rate * (0.0005 + Math.random() ** 3 * 0.02))) { const loud = 0.15 + 0.85 * Math.random() ** 2.4, len = rate * (0.0006 + Math.random() * 0.0042); for (let k = 0; k < len * 4 && i + k < e.length; k++) e[i + k] += (Math.random() * 2 - 1) * loud * Math.exp(-k / len); }
    this.ripTone = filter('bandpass', 1500, 0.5); this.ripGain = gain(0); this.ripper = loop(this.snaps, this.ripTone, this.ripGain, this.out);
    this.creak = ctx.createOscillator(); this.creak.type = 'sawtooth'; this.creak.frequency.value = 18; this.creakTone = filter('bandpass', 700, 5); this.creakGain = gain(0); this.creak.connect(this.creakTone).connect(this.creakGain).connect(this.out); this.creak.start();
    // The tunnel answers back.
    const hall = ctx.createBuffer(2, rate * 2.1 | 0, rate); for (const c of [0, 1]) { const h = hall.getChannelData(c); let low = 0; for (let i = 0; i < h.length; i++) { const t = i / rate; low += ((Math.random() * 2 - 1) - low) * (0.5 * Math.exp(-t * 1.6) + 0.06); h[i] = t < 0.018 ? 0 : low * Math.exp(-t * 2.9); } } const reverb = ctx.createConvolver(); reverb.buffer = hall; this.wet = gain(0); for (const k of ['effects', 'dog']) this.bus[k].connect(reverb); reverb.connect(this.wet).connect(this.all);
  }
  space(k) { if (this.wet) glide(this.wet.gain, k * 1.5, this.ctx.currentTime, 0.2); } // 0 in the room, 1 deep in the wall
  // While you pull on a strip. strain: 0 to 1, how close it is to giving. speed: 0 to 1, how fast it is coming off.
  pull(strain, speed) {
    this.strain = Math.max(strain, speed); if (!this.ctx) return; const t = this.ctx.currentTime, go = speed > 0;
    this.ripGain.gain.setTargetAtTime(go ? 0.85 + speed * 0.75 : strain ** 1.6 * 0.42, t, go ? 0.008 : 0.03); this.ripper.playbackRate.setTargetAtTime(go ? 0.62 + speed * 0.62 : 0.3 + strain * 0.35, t, 0.03); this.ripTone.frequency.setTargetAtTime(go ? 1100 + speed * 1500 : 1300 + strain * 900, t, 0.03);
    this.creak.frequency.setTargetAtTime(13 + strain ** 1.7 * 62 + Math.random() * 7, t, 0.03); this.creakTone.frequency.setTargetAtTime(420 + strain * 1250, t, 0.04); this.creakGain.gain.setTargetAtTime(go || strain < 0.02 ? 0 : 0.16 + strain * 0.95, t, go ? 0.006 : 0.05);
  }
  tearing(length, vol, from, to = from * 1.5) { if (!this.ctx) return; const t = this.ctx.currentTime, s = this.ctx.createBufferSource(), f = this.ctx.createBiquadFilter(), g = this.ctx.createGain(); s.buffer = this.snaps; s.loop = true; s.playbackRate.setValueAtTime(from, t); s.playbackRate.linearRampToValueAtTime(to, t + length); f.type = 'bandpass'; f.frequency.value = 1900; f.Q.value = 0.35; g.gain.setValueAtTime(0.001, t); g.gain.linearRampToValueAtTime(vol, t + Math.min(0.02, length * 0.2)); g.gain.setValueAtTime(vol, t + length * 0.8); g.gain.linearRampToValueAtTime(0.0008, t + length); s.connect(f).connect(g).connect(this.out); s.start(t, Math.random()); s.stop(t + length + 0.02); }
  grip() { this.burst(1900, 0.05, 0.22); this.note(196, 0, 0.07, 0.07, 'square'); }
  give(n) { this.tearing(0.1 + n * 0.03, 0.75 + n * 0.16, 0.55 + n * 0.1); this.note(62 + n * 14, 0, 0.16, 0.2 + n * 0.05, 'sine'); }
  torn() { this.tearing(0.36, 1.05, 0.95, 1.6); this.tearing(0.5, 0.8, 0.42, 0.7); this.burst(820, 0.16, 0.45, 'lowpass'); this.burst(5200, 0.07, 0.2, 'highpass'); this.slide(190, 44, 0.5, 0.36, 'sine', 900); [0, 7, 12, 16].forEach((n, i) => this.note(523 * 2 ** (n / 12), 0.16 + i * 0.055, 0.5, 0.06)); this.later(() => this.bark(), 620); }
  jackpot() { [0, 4, 7, 12, 16, 19, 24].forEach((n, i) => { for (const k of [1, 1.5]) this.note(392 * k * 2 ** (n / 12), 0.1 + i * 0.075, i === 6 ? 1.5 : 0.3, 0.05, 'sawtooth'); }); this.coins(14); this.later(() => this.bark(), 900); }
  volume(k, v) { this.level[k] = v; const g = k === 'master' ? this.all : this.bus?.[k]; if (g) g.gain.setTargetAtTime(k === 'master' && this.hush ? 0 : v * v, this.ctx.currentTime, 0.02); } // squared, so the middle of the slider sounds like the middle
  mute(on) { this.hush = on; this.volume('master', this.level.master); }
  later(f, ms) { if (!this.ctx) return; const to = this.out; setTimeout(() => { const was = this.out; this.out = to; try { f(); } finally { this.out = was; } }, ms); } // keeps going to the volume it started on
  scrape(tool, speed, on) { // speed 0..1
    if (!this.ctx) return;
    const [f, q, v, hum] = VOICE[C.TOOLS[tool].id], t = this.ctx.currentTime, level = on ? Math.max(C.TOOLS[tool].powered ? 0.6 : 0, speed) : 0;
    glide(this.band.frequency, f * (0.75 + speed * 0.5), t, 0.03); if (this.voice !== tool || this.voiced !== this.band) { this.voice = tool; this.voiced = this.band; this.band.Q.value = q; this.hum.frequency.value = hum || 60; }
    glide(this.gain.gain, v * level, t, 0.035); glide(this.humGain.gain, hum && on ? 0.035 : 0, t, 0.05);
  }
  burst(freq, length, vol, type = 'bandpass') {
    if (!this.ctx) return;
    const t = this.ctx.currentTime, s = this.ctx.createBufferSource(), f = this.ctx.createBiquadFilter(), g = this.ctx.createGain();
    s.buffer = this.buf; f.type = type; f.frequency.setValueAtTime(freq, t); f.frequency.exponentialRampToValueAtTime(freq * 0.4, t + length);
    g.gain.setValueAtTime(vol, t); g.gain.exponentialRampToValueAtTime(0.0008, t + length);
    s.connect(f).connect(g).connect(this.out); s.start(t, Math.random()); s.stop(t + length);
  }
  note(freq, when = 0, length = 0.5, vol = 0.09, type = 'triangle') {
    if (!this.ctx) return;
    const t = this.ctx.currentTime + when, o = this.ctx.createOscillator(), g = this.ctx.createGain();
    o.type = type; o.frequency.value = freq; g.gain.setValueAtTime(0, t); g.gain.linearRampToValueAtTime(vol, t + 0.012); g.gain.exponentialRampToValueAtTime(0.0008, t + length);
    o.connect(g).connect(this.out); o.start(t); o.stop(t + length + 0.05);
  }
  buzz() { for (const w of [0, 0.24]) { this.slide(172, 168, 0.17, 0.09, 'square', 420, w); this.note(1568, w, 0.12, 0.018, 'sine'); } }
  honk() { const f = 300 + Math.random() * 90; this.slide(f, f * 0.82, 0.2, 0.2, 'sawtooth', 1500); this.slide(f * 1.51, f * 1.2, 0.18, 0.1, 'square', 1900, 0.01); }
  roar() { this.slide(92, 46, 1.3, 0.34, 'sawtooth', 760, 0, 11); this.slide(410, 190, 1, 0.12, 'sawtooth', 1500, 0.04, 34); this.burst(420, 1.1, 0.25, 'lowpass'); }
  toot() { for (const f of [311, 370, 466]) this.slide(f * 0.97, f, 0.75, 0.09, 'square', 1700); this.burst(3400, 0.8, 0.07); }
  snore() { this.slide(62, 88, 1, 0.12, 'sawtooth', 380, 0, 7); this.slide(720, 980, 0.6, 0.02, 'sine', 3000, 1.15); }
  sneeze() { this.slide(300, 620, 0.4, 0.07, 'sawtooth', 1600); this.later(() => { this.burst(3600, 0.22, 0.4); this.slide(620, 180, 0.16, 0.2, 'sawtooth', 1700); }, 520); }
  howl() { this.slide(310, 640, 0.5, 0.12, 'triangle', 1600); this.slide(640, 520, 0.75, 0.12, 'triangle', 1600, 0.48, 9); this.slide(520, 250, 0.4, 0.09, 'triangle', 1500, 1.2); }
  lick() { for (let i = 0; i < 4; i++) this.later(() => this.burst(700 + i * 160, 0.12, 0.08), 200 + i * 420); }
  boing() { this.slide(150, 560, 0.5, 0.16, 'triangle', 2400, 0, 26); }
  bigBurp() { this.slide(150, 52, 1.15, 0.5, 'sawtooth', 700, 0, 17); this.burst(240, 1, 0.24, 'lowpass'); this.later(() => this.boing(), 120); }
  patter(k) { this.burst(2000 + Math.random() * 2800, 0.05, 0.03 + k * 0.1, 'highpass'); if (Math.random() < k) this.burst(520, 0.05, 0.06, 'lowpass'); } // flakes landing in the bucket
  pop() { this.slide(210, 940, 0.08, 0.35, 'sine', 5000); this.burst(2300, 0.3, 0.26); this.burst(700, 0.2, 0.22); }
  tock() { for (let i = 0; i < 5; i++) this.later(() => { this.burst(1900, 0.028, 0.13); this.note(780, 0, 0.03, 0.035, 'square'); }, i * 66); }
  hoof() { for (let i = 0; i < 9; i++) this.later(() => this.burst(480, 0.05, 0.05 + i * 0.022, 'lowpass'), 330 + i * 105); this.slide(420, 380, 0.5, 0.08, 'sawtooth', 1300, 0, 34); }
  bonk() { this.note(98, 0, 0.35, 0.4, 'sine'); this.burst(380, 0.4, 0.5, 'lowpass'); this.note(1319, 0.08, 0.5, 0.05, 'sine'); this.note(1175, 0.24, 0.5, 0.04, 'sine'); }
  curio() { [0, 7, 12, 16, 19, 24].forEach((n, i) => this.note(523 * 2 ** (n / 12), i * 0.08, 0.9, 0.06)); this.burst(5200, 0.2, 0.1, 'highpass'); }
  scribble() { this.burst(3800 + Math.random() * 1500, 0.05, 0.05); }
  stamp() { this.note(70, 0, 0.5, 0.5, 'sine'); this.burst(300, 0.35, 0.7, 'lowpass'); this.burst(2600, 0.1, 0.25); }
  fanfare() { [[0, 0], [0, 0.14], [0, 0.28], [4, 0.42], [7, 0.62], [4, 0.82], [7, 1], [12, 1.2]].forEach(([n, w]) => { for (const k of [1, 1.5, 2]) this.note(262 * k * 2 ** (n / 12), 0.4 + w, w > 1.1 ? 1.8 : 0.22, 0.05, 'sawtooth'); }); }

  // ---- the radio. station: 0 is off. near: 0 to 1, how close you are. Notes are booked a little ahead.
  radio(station, near) {
    if (!this.ctx) return; const t = this.ctx.currentTime; if (!this.air) { this.air = this.ctx.createGain(); this.air.gain.value = 0; const f = this.ctx.createBiquadFilter(); f.type = 'highpass'; f.frequency.value = 170; this.air.connect(f).connect(this.bus.music); }
    glide(this.air.gain, station ? (0.09 + near * 0.5) * (1 - (this.strain ?? 0) * 0.75) : 0, t, 0.12); // the radio holds its breath with you
    if (this.on !== station) { this.on = station; this.beat = 0; this.at = t + 0.12; if (station) this.burst(2600, 0.14, 0.05); } if (!station) return 0; if (this.at < t - 0.5) this.at = t + 0.05;
    while (this.at < t + 0.16) { const step = [0, 0.156, 0.114, 0.17, 0.136, 0.15][station]; PLAY[station](this, this.beat, this.at, step); this.at += station === 3 && this.beat % 2 === 0 ? step * 1.3 : station === 3 ? step * 0.7 : step; this.beat++; this.vu = 1; } return (this.vu = (this.vu ?? 0) * 0.86);
  }
  tone(freq, at, len, vol, type = 'triangle', cut = 0) { const o = this.ctx.createOscillator(), g = this.ctx.createGain(); o.type = type; o.frequency.value = freq; g.gain.setValueAtTime(0.0001, at); g.gain.linearRampToValueAtTime(vol, at + 0.01); g.gain.exponentialRampToValueAtTime(0.0005, at + len); if (cut) { const f = this.ctx.createBiquadFilter(); f.frequency.value = cut; o.connect(f).connect(g); } else o.connect(g); g.connect(this.air); o.start(at); o.stop(at + len + 0.03); }
  hit(at, len, vol, freq, type = 'highpass') { const s = this.ctx.createBufferSource(), f = this.ctx.createBiquadFilter(), g = this.ctx.createGain(); s.buffer = this.buf; f.type = type; f.frequency.value = freq; g.gain.setValueAtTime(vol, at); g.gain.exponentialRampToValueAtTime(0.0005, at + len); s.connect(f).connect(g).connect(this.air); s.start(at, Math.random()); s.stop(at + len); }
  yap(freq, at, len) { const o = this.ctx.createOscillator(), f = this.ctx.createBiquadFilter(), g = this.ctx.createGain(); o.type = 'sawtooth'; o.frequency.setValueAtTime(freq * 1.35, at); o.frequency.exponentialRampToValueAtTime(freq * 0.94, at + len * 0.6); f.type = 'bandpass'; f.frequency.value = 1050; f.Q.value = 1.1; g.gain.setValueAtTime(0.0005, at); g.gain.exponentialRampToValueAtTime(0.75, at + 0.016); g.gain.exponentialRampToValueAtTime(0.0005, at + len); o.connect(f).connect(g).connect(this.air); o.start(at); o.stop(at + len + 0.02); }
  chunk() { this.burst(700 + Math.random() * 500, 0.13, 0.3); this.note(120 + Math.random() * 40, 0, 0.1, 0.12, 'sine'); }
  slide(from, to, length, vol, type = 'sawtooth', cut = 1200, when = 0, wobble = 0) { // a pitch that moves: barks, burps, whines
    if (!this.ctx) return;
    const t = this.ctx.currentTime + when, o = this.ctx.createOscillator(), f = this.ctx.createBiquadFilter(), g = this.ctx.createGain(); o.type = type; f.frequency.value = cut;
    if (wobble) for (let i = 0; i <= 14; i++) o.frequency.linearRampToValueAtTime(from + (to - from) * i / 14 + (i % 2 ? wobble : -wobble), t + length * i / 14); else { o.frequency.setValueAtTime(from, t); o.frequency.exponentialRampToValueAtTime(to, t + length); }
    g.gain.setValueAtTime(0.0008, t); g.gain.exponentialRampToValueAtTime(vol, t + length * 0.15); g.gain.exponentialRampToValueAtTime(0.0008, t + length); o.connect(f).connect(g).connect(this.out); o.start(t); o.stop(t + length + 0.02);
  }
  bark() { for (const w of [0, 0.2]) { this.slide(430, 190, 0.13, 0.26, 'sawtooth', 1500, w); this.later(() => this.burst(1100, 0.08, 0.16), w * 1000); } }
  found(rank) { this.burst(5200, 0.16, 0.12, 'highpass'); this.later(() => this.burst(4200, 0.12, 0.1, 'highpass'), 90); for (let i = 0; i < 3 + rank; i++) this.note(659 * 2 ** ([0, 4, 7, 12, 16, 19, 24, 28, 31, 36, 40][i] / 12), 0.05 + i * 0.065, 0.45, 0.07); }
  whine() { this.slide(620, 980, 0.28, 0.05, 'sine', 3000); this.slide(980, 700, 0.22, 0.04, 'sine', 3000, 0.27); }
  munch(secs = 0.45, heft = 0) { for (let i = 0; i < 6 + (secs - 0.45) / 0.105; i++) this.later(() => { this.burst(1500 + Math.random() * 900, 0.055, 0.26 + heft * 0.1); this.burst(380, 0.06, 0.2 + heft * 0.12, 'lowpass'); if (heft) this.burst(2600 + Math.random() * 2200, 0.16, 0.03 + heft * 0.13, 'highpass'); }, 130 + i * 105); if (heft > 0.15) this.later(() => this.slide(230, 80, 0.17, 0.16 + heft * 0.2, 'sine', 900), 300 + secs * 1000); } // bites, the rattle of flakes, and one big swallow
  burp(heft = 0) { this.slide(128 - heft * 34, 74 - heft * 18, 0.46 + heft * 0.4, 0.34 + heft * 0.08, 'sawtooth', 620, 0, 13); this.burst(300, 0.3 + heft * 0.3, 0.1, 'lowpass'); }
  coins(n) { for (let i = 0; i < n; i++) this.note(1180 * [1, 1.125, 1.25, 1.5][i % 4] * (i > 7 ? 1.5 : 1), 0.3 + i * 0.05, 0.2, 0.055); }
  step(tunnel) { this.burst(tunnel ? 300 : 210, 0.09, 0.09, 'lowpass'); }
  clunk() { this.note(150, 0, 0.09, 0.12, 'square'); this.burst(900, 0.06, 0.12); }
  thud() { this.burst(260, 0.28, 0.35, 'lowpass'); this.burst(1800, 0.2, 0.12); }
  toss() { this.burst(700, 0.18, 0.08); }
  splash() { this.burst(5200, 1.5, 0.12, 'highpass'); this.burst(420, 0.25, 0.3); }
  buy(big) { this.note(523, 0, 0.18); this.note(big ? 1047 : 784, 0.07, big ? 0.5 : 0.25); if (big) this.note(784, 0.14, 0.5); }
  release() { for (let i = 0; i < 9; i++) this.later(() => this.chunk(), i * 130 + Math.random() * 60); this.burst(1500, 1.6, 0.25); }
  reveal(era) { // chords darken with depth
    if (era >= C.ERAS.length - 1) { [0, 4, 7, 12, 16].forEach((n, i) => this.note(262 * 2 ** (n / 12), 0.9 + i * 0.13, 1.4, 0.07)); return; } // the cheerful one
    const root = 392 * 0.945 ** era, chord = era < 8 ? [1, 1.25, 1.5, 2] : era < 13 ? [1, 1.189, 1.5, 2] : [1, 1.06, 1.414, 2];
    chord.forEach((r, i) => this.note(root * r, i * 0.11, 2.2, 0.075, 'sine'));
  }
  // ---- the menu
  move() { this.burst(3200, 0.03, 0.05); this.note(330, 0, 0.05, 0.03, 'square'); }
  select() { this.burst(2400, 0.09, 0.14); this.note(523, 0, 0.12, 0.05); this.note(784, 0.05, 0.16, 0.05); }
  back() { this.burst(1500, 0.08, 0.1); this.note(392, 0, 0.12, 0.05); this.note(262, 0.05, 0.16, 0.05); }
  think() { this.note(880 + Math.random() * 500, 0, 0.09, 0.03, 'sine'); }
  feat() { [0, 4, 7, 12].forEach((n, i) => this.note(392 * 2 ** (n / 12), i * 0.09, 0.5, 0.06)); this.bark(); }
};
for (const k of ['bark', 'whine', 'munch', 'burp', 'bigBurp', 'snore', 'sneeze', 'howl', 'lick']) { const f = C.Sound.prototype[k]; C.Sound.prototype[k] = function (...a) { if (!this.ctx) return; const was = this.out; this.out = this.bus.dog; f.apply(this, a); this.out = was; }; } // these have their own volume
}
