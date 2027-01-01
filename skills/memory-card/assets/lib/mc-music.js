// mc-music.js: the band. Every tune here was written for this skill: chords and melodies are typed out below, bar by bar, and then played by small
// synthesised instruments through 2001-sized sample memory. compose() works out the notes (print them with describe()); perform() plays them.
import { SR, TAU, hz, dB, rng, white, filt, sweep, osc, modes, envelope, curve, Bus, Clip, reverbSteps, slowly, loudness } from './mc-synth.js';

/* ---------- instruments: (hertz, seconds held, touch 0 to 1, random) => samples, mono or [left, right] ---------- */
const hold = (d, a, rel, n = Math.ceil((d + rel) * SR)) => { const o = new Float32Array(n), A = a * SR, D = d * SR; for (let i = 0; i < n; i++) { const up = i < A ? 0.5 - 0.5 * Math.cos(Math.PI * i / A) : 1, off = i > D ? Math.exp(-4.5 * (i - D) / (rel * SR)) * Math.min(1, (n - i) / 400) : 1; o[i] = up * off; } return o; };
const damp = (x, d, rel = 0.12) => { const D = Math.round(d * SR), k = Math.exp(-5 / (rel * SR)); let g = 1; for (let i = D; i < x.length; i++) { g *= k; x[i] *= g; } return x; };
const mul = (x, e) => { for (let i = 0; i < x.length; i++) x[i] *= e[i]; return x; };
// several slightly mistuned oscillators, different ones left and right: width without a chorus pedal
const choirOf = (wave, f, n, r, cents, amps = 1) => [0, 1].map((s) => { const x = new Float32Array(n); cents.forEach((c, i) => osc(x, wave, f * 2 ** ((c * (s ? -1 : 1) + (r() - 0.5) * 2) / 1200), amps / cents.length, { phase: r(), vib: [0.13 + r() * 0.2, 0.0009, 0] })); return x; });
// a plucked string: one period of the string's shape going round a loop that dulls it a little each time
function pluck(f, len, r, { t60 = 2.4, dull = 0.4, pick = 0.18, noise = 0.25, top = 16, bright = 1 }) {
  const T = SR / f, M = Math.floor(T - dull - 0.2), eta = T - dull - M, c = (1 - eta) / (1 + eta), g = 10 ** (-3 * T / (SR * t60)), D = new Float32Array(M), n = Math.ceil(len * SR), o = new Float32Array(n);
  for (let k = 1; k <= top && k * f < 11000; k++) { const a = Math.sin(Math.PI * k * pick) / k ** (1.25 - 0.45 * bright); for (let i = 0; i < M; i++) D[i] += a * Math.sin(TAU * k * i / M); }
  const w = filt(white(M, r), [['lp', 2500 + 4500 * bright]]); let mean = 0; for (let i = 0; i < M; i++) { D[i] += w[i] * noise * 2; mean += D[i]; } for (let i = 0; i < M; i++) D[i] -= mean / M;
  let p = 0, last = 0, ax = 0, ay = 0; for (let i = 0; i < n; i++) { const v = D[p], lp = (1 - dull) * v + dull * last; last = v; const y = c * lp + ax - c * ay; ax = lp; ay = y; D[p] = y * g; o[i] = v; if (++p >= M) p = 0; } return o;
}
const I = {
  // glassy pad: pure tones far apart, each breathing on its own
  glass(f, d, v, r) { const n = Math.ceil((d + 2.4) * SR), e = hold(d, Math.min(1.1, d * 0.45), 2.4, n); return [0, 1].map(() => { const x = new Float32Array(n); [[1, 0.6], [2.003, 0.3], [3.007, 0.13], [4.98, 0.045], [0.5, 0.16]].forEach(([k, a]) => { const y = new Float32Array(n); osc(y, 'sine', f * k * (1 + (r() - 0.5) * 0.003), a, { phase: r() }); const w = TAU * (0.11 + r() * 0.25) / SR, p = r() * 6; for (let i = 0; i < n; i++) x[i] += y[i] * (0.7 + 0.3 * Math.sin(w * i + p)); }); return mul(x, e); }); },
  // soft strings: an ensemble of saws behind a curtain
  strings(f, d, v, r) { const n = Math.ceil((d + 0.6) * SR), e = hold(d, Math.min(0.32, d * 0.4), 0.6, n); return choirOf('saw', f, n, r, [-11, 1, 9], 1).map((x) => mul(filt(x, [['lp', 1500 + 1500 * v], ['lp', 4200], ['hp', 160], ['pk', 420, 0.8, 2]]), e)); },
  // airy pad: saws opening slowly, with breath on top
  air(f, d, v, r) { const n = Math.ceil((d + 1.6) * SR), e = hold(d, Math.min(0.7, d * 0.4), 1.6, n), w = TAU * 0.12 / SR, p = r() * 6; return choirOf('saw', f, n, r, [-14, -4, 6, 13], 1).map((x) => { const h = filt(white(n, r), [['bp', Math.min(7000, f * 8), 3]]); for (let i = 0; i < n; i++) x[i] += h[i] * 0.1; sweep(x, (i) => 700 + 700 * v + 420 * Math.sin(w * i + p), 0.8); return mul(filt(x, [['hp', 180]]), e); }); },
  // a warm analogue pad, for the ground under other things
  warm(f, d, v, r) { const n = Math.ceil((d + 1.2) * SR), e = hold(d, Math.min(0.5, d * 0.35), 1.2, n); return choirOf('tri', f, n, r, [-6, 5], 1).map((x) => { const y = new Float32Array(n); osc(y, 'saw', f * 1.002, 0.35, { phase: r() }); filt(y, [['lp', 900]]); for (let i = 0; i < n; i++) x[i] += y[i]; return mul(x, e); }); },
  // voices saying "ooh", nobody in particular
  choir(f, d, v, r) { const n = Math.ceil((d + 0.7) * SR), e = hold(d, Math.min(0.25, d * 0.4), 0.7, n); return choirOf('saw', f, n, r, [-9, 0, 8], 1).map((x) => { const o = new Float32Array(n); for (const [F, Q, a] of [[430, 3, 1], [860, 4, 0.55], [2450, 6, 0.16]]) { const y = filt(x.slice(), [['bp', F, Q]]); for (let i = 0; i < n; i++) o[i] += y[i] * a; } const h = filt(white(n, r), [['bp', 2600, 1]]); for (let i = 0; i < n; i++) o[i] += h[i] * 0.012; return mul(o, e); }); },
  // struck glass, two strikes a hair out of tune
  bell(f, d, v, r) { const x = new Float32Array(Math.ceil(4.2 * SR)); modes(x, f, [[1, 0.6, 1.1], [1.0035, 0.4, 1], [2.0, 0.24, 0.6], [2.76, 0.16 * v, 0.35], [4.07, 0.1 * v, 0.2], [5.43, 0.07 * v, 0.09], [8.2, 0.03 * v, 0.04]], 1, { soft: 0.0015, r }); return x; },
  // electric piano: a tine and a tone bar, more bark the harder it is hit
  rhodes(f, d, v, r) { const n = Math.ceil((d + 0.35) * SR), x = new Float32Array(n), t = 1.7 * (330 / f) ** 0.45; osc(x, 'sine', f, 1, { fm: [1, 0.35 + 1.5 * v * v, 0.55] }); const e = new Float32Array(n); for (let i = 0; i < n; i++) e[i] = Math.exp(-i / SR / t) * Math.min(1, i / 90); mul(x, e); modes(x, f, [[1, 0.15, t], [4.02, 0.05, 0.3], [13.8, 0.09 * v, 0.05]], 1); return damp(filt(x, [['lp', 5200], ['pk', 220, 0.8, 1.5]]), d, 0.16); },
  nylon(f, d, v, r) { return damp(filt(pluck(f, Math.min(3, d + 0.5), r, { t60: Math.min(3.2, 2.6 * (220 / f) ** 0.3), dull: 0.42, pick: 0.21, noise: 0.16, bright: 0.25 + 0.6 * v }), [['pk', 112, 1.2, 4], ['pk', 228, 1.2, 3], ['lp', 4800], ['hp', 80]]), d, 0.22); },
  // a clean electric guitar, for chopping chords
  guitar(f, d, v, r) { return damp(filt(pluck(f, Math.min(2, d + 0.3), r, { t60: 1.8, dull: 0.25, pick: 0.12, noise: 0.3, bright: 0.55 + 0.4 * v }), [['hp', 260], ['pk', 1700, 0.8, 3], ['lp', 5200]]), d, 0.045); },
  harp(f, d, v, r) { return damp(filt(pluck(f, 2.6, r, { t60: 2.6, dull: 0.35, pick: 0.4, noise: 0.05, bright: 0.35 + 0.4 * v }), [['lp', 5200], ['hp', 120]]), Math.max(d, 1.6), 0.4); },
  // piano: a dozen stretched partials per note, the high ones first to go, and the thump of the hammer
  piano(f, d, v, r) { const n = Math.ceil((Math.min(d, 5) + 0.5) * SR), x = new Float32Array(n), t = 2.1 * (262 / f) ** 0.55, L = []; for (let k = 1; k <= 14; k++) { const a = Math.abs(Math.sin(Math.PI * k / 7.6)) / k ** (1.75 - 0.6 * v), F = k * Math.sqrt(1 + 0.0004 * k * k); L.push([F, a * 0.62, t / (1 + 0.42 * (k - 1)) * 0.42], [F * 1.0006, a * 0.4, t / (1 + 0.3 * (k - 1)) * 1.3]); } modes(x, f, L, 1, { soft: 0.0025, r }); const h = envelope([0.001, 0.004, 0.05]), w = filt(white(h.length, r), [['lp', 700]]); for (let i = 0; i < h.length && i < n; i++) x[i] += w[i] * h[i] * 0.35; return damp(filt(x, [['lp', 3800]]), d, 0.25); },
  marimba(f, d, v, r) { const x = new Float32Array(Math.ceil(1.5 * SR)), t = 0.34 * (300 / f) ** 0.5; modes(x, f, [[1, 1, t], [3.93, 0.2 + 0.12 * v, t * 0.28], [9.6, 0.09 * v, t * 0.08]], 1, { soft: 0.0015, r }); const h = envelope([0.001, 0.001, 0.018]), w = filt(white(h.length, r), [['bp', 900, 1]]); for (let i = 0; i < h.length; i++) x[i] += w[i] * h[i] * 0.35; return x; },
  vibes(f, d, v, r) { const n = Math.ceil(Math.min(3, d + 0.7) * SR), x = new Float32Array(n), p = r() * 6; modes(x, f, [[1, 1, 1.3], [4, 0.16 * v + 0.05, 0.4], [10, 0.05 * v, 0.06]], 1, { soft: 0.002, r }); for (let i = 0; i < n; i++) x[i] *= 0.82 + 0.18 * Math.sin(TAU * 4.6 * i / SR + p); return damp(x, d, 0.4); },
  musicbox(f, d, v, r) { const x = new Float32Array(Math.ceil(2.2 * SR)); modes(x, f, [[1, 0.7, 0.55], [1.004, 0.3, 0.45], [2.01, 0.12, 0.25], [3.03, 0.09, 0.14], [6.27, 0.1 * v, 0.03]], 1, { soft: 0.001, r }); return x; },
  // a breathy flute that finds its vibrato late
  flute(f, d, v, r) { const n = Math.ceil((d + 0.14) * SR), x = new Float32Array(n), e = hold(d, Math.min(0.06, d * 0.3), 0.14, n), g = curve([[0, f * 0.982], [0.07, f]], n), vib = [5.1, 0.0065, 0.22]; for (const [k, a] of [[1, 0.8], [2, 0.2], [3, 0.09], [4, 0.025]]) { const h = g.map((q) => q * k); osc(x, 'sine', h, a, { vib }); } const h = filt(white(n, r), [['bp', Math.min(5000, f * 2.2), 1.6]]); for (let i = 0; i < n; i++) x[i] += h[i] * (0.09 + 0.2 * Math.exp(-i / SR / 0.05)); return mul(filt(x, [['lp', 5200]]), e); },
  clarinet(f, d, v, r) { const n = Math.ceil((d + 0.09) * SR), x = new Float32Array(n), e = hold(d, Math.min(0.03, d * 0.3), 0.09, n); osc(x, 'square', curve([[0, f * 0.988], [0.04, f]], n), 0.7, { vib: [4.7, 0.004, 0.3], phase: r() }); return mul(filt(x, [['lp', Math.min(3000, f * 3.6)], ['lp', 2800], ['hp', 120]]), e); },
  // a round, slightly nasal keyboard lead with a slide into each note
  lead(f, d, v, r) { const n = Math.ceil((d + 0.13) * SR), x = new Float32Array(n), e = hold(d, 0.012, 0.13, n), g = curve([[0, f * 0.965], [0.045, f]], n), vib = [5.4, 0.0075, 0.25]; osc(x, 'pulse', g, 0.5, { vib, phase: r() }); osc(x, 'saw', g.map((q) => q * 1.004), 0.28, { vib, phase: r() }); sweep(x, (i) => 1300 + 900 * v + 1700 * Math.exp(-i / SR / 0.14), 1.1); return mul(filt(x, [['lp', 5200], ['hp', 170]]), e); },
  pizz(f, d, v, r) { const x = pluck(f, 0.7, r, { t60: 0.55 * (300 / f) ** 0.4, dull: 0.48, pick: 0.28, noise: 0.18, bright: 0.2 + 0.5 * v }); return filt(x, [['pk', 290, 1.4, 4], ['pk', 640, 1.5, 2], ['lp', 3400], ['hp', 90]]); },
  /* basses */
  sub(f, d, v, r) { const n = Math.ceil((d + 0.07) * SR), x = new Float32Array(n); osc(x, 'sine', curve([[0, f * 1.06], [0.03, f]], n), 1); for (let i = 0; i < n; i++) x[i] = Math.tanh(x[i] * 1.5) * 0.8; return mul(x, hold(d, 0.008, 0.07, n)); },
  finger(f, d, v, r) { const n = Math.ceil((d + 0.07) * SR), x = new Float32Array(n), y = new Float32Array(n), e = hold(d, 0.004, 0.07, n); osc(x, 'saw', f, 0.55, { phase: r() }); sweep(x, (i) => f * 2.4 + f * (5 + 7 * v) * Math.exp(-i / SR / 0.09), 0.9); osc(y, 'sine', f, 0.7); for (let i = 0; i < n; i++) x[i] = (x[i] + y[i]) * Math.exp(-i / SR / 1.4); return mul(x, e); },
  upright(f, d, v, r) { const x = new Float32Array(Math.ceil((d + 0.15) * SR)); modes(x, f, [[1, 0.9, 0.75], [2.005, 0.5, 0.45], [3.01, 0.24, 0.25], [4.03, 0.13 * v, 0.14], [5.05, 0.07 * v, 0.09]], 1, { soft: 0.004, r }); const h = envelope([0.001, 0.003, 0.05]), w = filt(white(h.length, r), [['bp', 420, 0.8]]); for (let i = 0; i < h.length && i < x.length; i++) x[i] += w[i] * h[i] * 0.4; return damp(x, d, 0.09); },
  synthbass(f, d, v, r) { const n = Math.ceil((d + 0.05) * SR), x = new Float32Array(n), e = hold(d, 0.003, 0.05, n); osc(x, 'saw', f, 0.5, { phase: r() }); osc(x, 'square', f * 1.003, 0.3, { phase: r() }); osc(x, 'sine', f, 0.4); sweep(x, (i) => 170 + 1500 * v * Math.exp(-i / SR / 0.1), 1.6); return mul(x, e); },
};
/* ---------- drums: (random, touch) => samples ---------- */
const METAL = [1, 1.342, 1.2312, 1.6532, 1.9523, 2.1523].map((k) => k * 380);
const tin = (sec, r) => { const x = new Float32Array(Math.ceil(sec * SR)); for (const f of METAL) osc(x, 'square', f * (0.99 + r() * 0.02), 0.16, { phase: r() }); const w = white(x.length, r); for (let i = 0; i < x.length; i++) x[i] += w[i] * 0.45; return x; };
const D = {
  kick: (r) => new Clip(0.34, r).tone(0, [[0, 150], [0.018, 88], [0.12, 52], [0.3, 46]], [0.001, 0.03, 0.25], 1).burst(0, [0.0005, 0.002, 0.016], 0.5, ['lp', 3400]).x,
  thud: (r) => new Clip(0.26, r).tone(0, [[0, 128], [0.03, 74], [0.2, 58]], [0.002, 0.02, 0.17], 1).burst(0, [0.001, 0.003, 0.03], 0.55, ['bp', 900, 0.7]).x,
  snare: (r, v) => new Clip(0.26, r).tone(0, [[0, 236], [0.03, 188]], [0.0008, 0.008, 0.1], 0.6).tone(0, [[0, 372], [0.03, 331]], [0.0008, 0.004, 0.06], 0.3).burst(0, [0.0006, 0.012, 0.07 + 0.1 * v], 0.75, ['hp', 1100], ['lp', 6800], ['pk', 2100, 0.8, 3]).x,
  rim: (r) => new Clip(0.09, r).ring(0, 820, [[1, 0.6, 0.012], [2.13, 0.7, 0.009], [3.3, 0.2, 0.006]], 1, 0.0003).burst(0, [0.0003, 0.001, 0.01], 0.4, ['bp', 3200, 1]).x,
  hat: (r, v) => { const x = tin(0.07, r); return mul(filt(x, [['hp', 6200], ['lp', 11000]]), envelope([0.0005, 0.003, 0.028 + 0.03 * v], x.length)); },
  open: (r) => { const x = tin(0.36, r); return mul(filt(x, [['hp', 5600], ['lp', 10500]]), envelope([0.001, 0.03, 0.3], x.length)); },
  ride: (r, v) => { const x = tin(0.8, r); filt(x, [['hp', 4600], ['lp', 9500]]); mul(x, envelope([0.001, 0.005, 0.7], x.length)); for (let i = 0; i < x.length; i++) x[i] *= 0.3; return modes(x, 2950, [[1, 0.16 * v, 0.09], [1.47, 0.09, 0.12], [1.83, 0.05, 0.08]], 1, { r }); },
  crash: (r) => { const x = tin(1.9, r); return mul(filt(x, [['hp', 3000], ['lp', 9000]]), envelope([0.002, 0.03, 1.8], x.length)); },
  shaker: (r) => new Clip(0.1, r).burst(0, [0.022, 0.006, 0.05], 1, ['bp', 6300, 1.1]).x,
  clap: (r) => { const c = new Clip(0.24, r); [0, 0.011, 0.021].forEach((t) => c.burst(t, [0.0005, 0.002, 0.01], 0.8, ['bp', 1250, 1.1])); return c.burst(0.03, [0.001, 0.01, 0.17], 0.7, ['bp', 1350, 0.9]).x; },
  brush: (r) => new Clip(0.22, r).burst(0, [0.03, 0.02, 0.14], 0.8, ['bp', 2600, 0.6], ['lp', 5200]).x,
  conga: (r) => new Clip(0.3, r).tone(0, [[0, 272], [0.02, 236]], [0.001, 0.015, 0.22], 0.9).burst(0, [0.0005, 0.002, 0.012], 0.3, ['bp', 1500, 1]).x,
  tumba: (r) => new Clip(0.36, r).tone(0, [[0, 196], [0.025, 171]], [0.001, 0.02, 0.28], 0.9).burst(0, [0.0005, 0.002, 0.012], 0.2, ['bp', 1100, 1]).x,
  triangle: (r) => new Clip(0.9, r).ring(0, 4100, [[1, 0.5, 0.25], [1.62, 0.4, 0.18], [2.3, 0.2, 0.1]], 0.5).x,
  timp: (r) => new Clip(1.1, r).ring(0, 73, [[1, 0.9, 0.4], [1.5, 0.45, 0.28], [1.98, 0.3, 0.2], [2.44, 0.15, 0.13]], 1, 0.004).burst(0, [0.001, 0.004, 0.04], 0.3, ['lp', 500]).x,
  block: (r) => new Clip(0.12, r).ring(0, 1050, [[1, 0.8, 0.02], [2.6, 0.25, 0.01]], 1, 0.0005).x,
};
// how much louder or softer each is made so that they all sit at one level before the mix (measured: work/sound/levels.mjs)
const LEVEL = { glass: 0.341, strings: 0.23, air: 0.341, warm: 0.163, choir: 0.438, bell: 0.179, rhodes: 0.143, nylon: 0.179, guitar: 0.186, harp: 0.164, piano: 0.251, marimba: 0.185, vibes: 0.17, musicbox: 0.187, flute: 0.16, clarinet: 0.144, lead: 0.164, pizz: 0.282, sub: 0.208, finger: 0.182, upright: 0.182, synthbass: 0.2, kick: 0.455, thud: 0.456, snare: 0.506, rim: 0.438, hat: 0.922, open: 0.327, ride: 0.285, crash: 0.189, shaker: 0.241, clap: 0.827, brush: 0.337, conga: 0.239, tumba: 0.215, triangle: 0.109, timp: 0.21, block: 0.338 };
export const setLevels = (o) => Object.assign(LEVEL, o);
export const INSTRUMENTS = I, DRUMS = D;

/* ---------- harmony ---------- */
const NOTE = { C: 0, D: 2, E: 4, F: 5, G: 7, A: 9, B: 11 }, NAMES = ['C', 'Db', 'D', 'Eb', 'E', 'F', 'F#', 'G', 'Ab', 'A', 'Bb', 'B'];
export const noteName = (m) => NAMES[((m % 12) + 12) % 12] + (Math.floor(m / 12) - 1);
const pcOf = (s) => (NOTE[s[0]] + (s[1] === '#' ? 1 : s[1] === 'b' ? 11 : 0)) % 12;
const QUAL = { '': [0, 4, 7], add9: [0, 4, 7, 14], maj7: [0, 4, 7, 11], maj9: [0, 4, 7, 11, 14], 'maj7#11': [0, 4, 7, 11, 18], 6: [0, 4, 7, 9], 69: [0, 4, 7, 9, 14], m: [0, 3, 7], madd9: [0, 3, 7, 14], m7: [0, 3, 7, 10], m9: [0, 3, 7, 10, 14], m11: [0, 3, 7, 10, 14, 17], m6: [0, 3, 7, 9], 7: [0, 4, 7, 10], 13: [0, 4, 7, 10, 14, 21], '7b9': [0, 4, 7, 10, 13], '9sus': [0, 5, 7, 10, 14], '13sus': [0, 5, 7, 10, 14, 21], dim7: [0, 3, 6, 9] };
const STEP = { 0: 0, 3: 2, 4: 2, 5: 3, 6: 4, 7: 4, 9: 5, 10: 6, 11: 6, 13: 1, 14: 1, 17: 3, 18: 3, 21: 5 };
const SCALE = { major: [0, 2, 4, 5, 7, 9, 11], minor: [0, 2, 3, 5, 7, 8, 10] };
// chords are typed as if the tune were in C (or C minor) and moved to its key here
function chord(sym, tonic, scale) {
  const m = /^([A-G][#b]?)([^/]*)(?:\/([A-G][#b]?))?$/.exec(sym); if (!m || !QUAL[m[2]]) throw new Error('memory card: cannot read the chord ' + sym);
  const root = (pcOf(m[1]) + tonic) % 12, iv = QUAL[m[2]], pcs = iv.map((i) => (root + i) % 12), bass = m[3] ? (pcOf(m[3]) + tonic) % 12 : root;
  // the hands play the colour: leave out the root, then the fifth, down to four notes
  let hand = iv.slice(); if (hand.length > 4) hand = hand.filter((i) => i !== 0); if (hand.length > 4) hand = hand.filter((i) => i !== 7); if (hand.length > 4) hand = hand.filter((i) => i !== 14);
  // the scale that fits this chord: the key's own, with every chord note taking the place of the note with its letter (over D7, F becomes F sharp)
  const out = SCALE[scale].map((i) => (i + tonic) % 12), letter = 'CDEFGAB'.indexOf(sym[0]); iv.forEach((i, k) => { out[(letter + (m[2] === 'dim7' && i === 9 ? 6 : STEP[i])) % 7] = pcs[k]; });
  const minor = iv[1] === 3, sus = iv[1] === 5, tens = m[2] === '7b9' || m[2] === 'dim7' ? [] : minor ? [2, 5] : sus ? [2, 9] : iv[3] === 11 ? [2, 6, 9] : [2, 9];
  return { sym, name: NAMES[root] + m[2] + (m[3] ? '/' + NAMES[bass] : ''), root, bass, pcs, hand: hand.map((i) => (root + i) % 12), scale: out, ok: new Set([...pcs, ...tens.map((i) => (root + i) % 12)]) };
}
// all sensible ways to hold a chord, then the way round the whole loop that moves the fingers least (it must also lead back to the start)
function voiceLead(chords, centre = 64) {
  const cand = chords.map((c) => {
    const all = []; const go = (i, v) => { if (i === c.hand.length) { const s = v.slice().sort((a, b) => a - b); let semi = 0; for (let k = 1; k < s.length; k++) { const g = s[k] - s[k - 1]; if (g < 1 || g > 9 || (g < 3 && s[k - 1] < 55) || (g === 1 && k === s.length - 1)) return; if (g === 1) semi++; } if (semi > 1 || s[s.length - 1] - s[0] > 19) return; all.push({ v: s, c: Math.abs(s.reduce((a, b) => a + b) / s.length - centre) * 0.45 }); return; } for (let m = centre - 13; m <= centre + 13; m++) if (((m % 12) + 12) % 12 === c.hand[i]) go(i + 1, [...v, m]); }; go(0, []);
    return all.sort((a, b) => a.c - b.c).slice(0, 26);
  });
  const move = (a, b) => { const n = Math.max(a.length, b.length); let s = 0; for (let i = 0; i < n; i++) { const d = Math.abs(a[Math.min(i, a.length - 1)] - b[Math.min(i, b.length - 1)]); s += d + (d > 4 ? (d - 4) * 1.5 : 0); } return s; };
  let best = null; for (const first of cand[0]) { let row = cand[0].map((q) => (q === first ? { cost: q.c, way: [q] } : { cost: Infinity, way: [] })); for (let i = 1; i < cand.length; i++) row = cand[i].map((q) => { let b = { cost: Infinity }; for (const p of row) { if (p.cost === Infinity) continue; const c = p.cost + move(p.way[p.way.length - 1].v, q.v) + q.c; if (c < b.cost) b = { cost: c, from: p }; } return { cost: b.cost, way: [...b.from.way, q] }; }); for (const p of row) { const c = p.cost + (p.way.length > 1 ? move(p.way[p.way.length - 1].v, first.v) : 0); if (!best || c < best.cost) best = { cost: c, way: p.way }; } }
  return best.way.map((q) => q.v);
}

/* ---------- the tunes ---------- */
// bpm: [ideal, slowest, fastest]: the tempo bends inside this so whole bars fill the film. meter: beats in a bar (a beat is four steps).
// A, A2, B: four bars of chords each ("|" between bars, two chords share a bar). tune: the melody over them, "degree:steps", "-" is a rest,
// 1 is the key note, 8 the one above. More than one tune: the seed picks, and any other seed writes a new one from the same rhythms.
// parts: who plays what. steps are [step, length, touch]. vol is in dB. send: how much goes to reverb and echo.
export const MUSIC = {
  memory: { note: 'a system menu at 2 am: glass pads, slow bells', key: 'D', scale: 'major', bpm: [58, 46, 70], meter: 4, natural: 16, lufs: -17.8,
    A: 'Cmaj9 | Ebmaj9 | Abmaj7#11 | Bb69', A2: 'Cmaj9 | Ebmaj9 | Fmaj9 | G9sus', B: 'Fmaj9 | Dm11 | Ebmaj7#11 | G9sus',
    tune: { A: '5:4 9:4 7:8 | -:4 5:4 9:8 | 5:4 8:4 9:8 | -:4 8:4 5:8', A2: '5:4 9:4 7:8 | -:4 5:4 9:8 | 10:4 9:4 8:8 | -:4 9:4 5:8', B: '10:4 9:2 8:2 5:8 | 9:4 8:2 6:2 5:8 | 9:4 5:4 6:8 | 8:4 9:4 5:8' },
    lead: { in: 'bell', oct: 1, vol: -4.8, verb: 0.55, echo: 0.5, pan: 0.15 },
    parts: [{ in: 'glass', play: 'pad', vol: -12.2, verb: 0.5 }, { in: 'choir', play: 'pad', vol: -13.2, verb: 0.6, top: 2, oct: 1 }, { in: 'warm', play: 'bass', steps: [[0, 15, 'r', 0.7]], vol: -9, verb: 0.1 }, { in: 'musicbox', play: 'arp', every: 4, off: 2, order: [3, 1, 2, 0], oct: 1, vol: -12.4, verb: 0.6, echo: 0.6, pan: -0.45 }],
    echo: [3, 0.45], verb: { rt: 4.2, size: 1.25, damp: 0.3, hi: 7500 }, tape: 5, bits: 9, top: 11000 },
  summer: { note: 'nylon guitar, electric piano, an easy breakbeat', key: 'G', scale: 'major', bpm: [88, 78, 100], meter: 4, natural: 16, swing: 0.14,
    A: 'Fmaj9 | Em7 Am9 | Dm9 G13sus | Cmaj9', A2: 'Fmaj9 | Em7 Am9 | Dm9 G13sus | C69', B: 'Bbmaj9 | Am9 | Dm9 | G13sus',
    tune: { A: '-:2 5:2 8:2 10:4 9:2 8:4 | -:2 5:2 7:2 9:4 8:2 7:2 5:2 | -:2 4:2 6:2 8:4 6:2 5:4 | 10:3 9:3 5:8 -:2', A2: '-:2 5:2 8:2 10:4 9:2 8:4 | -:2 5:2 7:2 9:4 8:2 7:2 5:2 | -:2 4:2 6:2 8:4 9:2 10:4 | 9:3 8:3 5:8 -:2', B: '9:6 8:2 6:4 5:4 | 8:6 7:2 5:4 3:4 | 4:2 6:2 8:2 10:6 9:4 | 8:4 9:4 5:6 -:2' },
    lead: { in: 'nylon', oct: 0, vol: -2.7, verb: 0.2, echo: 0.12, pan: 0.12 },
    parts: [{ in: 'rhodes', play: 'comp', steps: [[0, 6, 0.6], [7, 3, 0.35], [10, 5, 0.5]], alt: [[0, 7, 0.6], [10, 2, 0.4], [13, 3, 0.45]], vol: -14.4, verb: 0.22, pan: -0.2, roll: 0.012 }, { in: 'finger', play: 'bass', steps: [[0, 5, 'r', 0.9], [6, 1.5, 'r', 0.5], [8, 5, '5', 0.7], [14, 2, 'a', 0.6]], vol: -5.6 },
      { in: 'warm', play: 'pad', vol: -17.5, verb: 0.4, on: 'B' }, { play: 'beat', vol: -7.2, verb: 0.08, thud: 'X.....x...x.....', snare: '....X..o.o..X..o', hat: 'x.o.x.o.x.o.x.o.', shaker: 'o.x.o.x.o.x.o.x.', fill: { thud: 'X.....x...x..x..', snare: '....X..o.o..x.xo' } }],
    echo: [3, 0.3], verb: { rt: 1.5, size: 0.8 }, drums: 1.6, tape: 4, bits: 8, top: 9000 },
  liquid: { note: 'atmospheric drum and bass: airy pads, a chopped break, sub', key: 'F', scale: 'minor', bpm: [169, 158, 177], meter: 4, natural: 32,
    A: 'Cm9 | Cm9 | Abmaj9 | Abmaj9', A2: 'Fm9 | Fm9 | Gm7 | Bb9sus', B: 'Ebmaj9 | Ebmaj9 | Abmaj9 | Bb9sus',
    tune: { A: '5:6 7:2 9:8 | 8:4 7:4 5:8 | 5:6 7:2 8:8 | 7:4 5:4 3:8', A2: '5:6 6:2 8:8 | 7:4 6:4 5:8 | 5:6 7:2 9:8 | 8:4 7:4 4:8', B: '10:6 9:2 7:8 | -:4 5:4 7:4 9:4 | 10:6 9:2 8:8 | 7:4 8:4 4:8' },
    lead: { in: 'rhodes', oct: 1, vol: -6.6, verb: 0.4, echo: 0.45, pan: 0.1 },
    parts: [{ in: 'air', play: 'pad', vol: -14.2, verb: 0.4 }, { in: 'choir', play: 'comp', steps: [[6, 3, 0.7]], alt: [[3, 2, 0.5], [6, 4, 0.7]], oct: 1, top: 2, vol: -11, verb: 0.5, echo: 0.5, pan: -0.3 }, { in: 'sub', play: 'bass', steps: [[0, 9, 'r', 0.9], [10, 5, 'r', 0.8]], alt: [[0, 6, 'r', 0.9], [7, 2, '8', 0.5], [10, 6, '5', 0.8]], vol: -11 },
      { play: 'beat', vol: -8.9, verb: 0.07, bars: [{ kick: 'X.........x.....', snare: '....X..o.o..X..o', ride: 'x.x.x.x.x.x.x.x.', hat: '..o...o...o..o..' }, { kick: 'X.x.......x.....', snare: '....X..o.o....X.', ride: 'x.x.x.x.x.x.x.x.', hat: '.o....o..o....o.' }, { kick: 'X.........x.....', snare: '....X..o.o..X.oo', ride: 'x.x.x.x.x.x.x.x.', hat: '..o...o...o..o..' }, { kick: 'X.....x...x..x..', snare: '....X..ooo..x.xX', ride: 'x.x.x.x.x.......', hat: '..o...o.........' }] }],
    echo: [6, 0.45], verb: { rt: 3.2, size: 1.2, damp: 0.28 }, drums: 2.6, tape: 3, bits: 8, top: 10500 },
  plaza: { note: 'bossa for an empty shopping arcade', key: 'Bb', scale: 'major', bpm: [130, 114, 146], meter: 4, natural: 16,
    A: 'Cmaj9 | A7b9 | Dm9 | G13', A2: 'Em7 | A7b9 | Dm9 G13 | C69', B: 'Fmaj9 | Fm6 | Em7 A7b9 | Dm9 G13',
    tune: { A: '10:6 9:6 7:4 | 6:6 8:6 10:4 | 9:6 8:6 6:4 | 5:4 7:4 9:8', A2: '10:6 9:6 7:4 | 6:6 8:6 10:4 | 9:4 8:4 7:4 9:4 | 8:10 -:6', B: '8:6 10:2 8:4 6:4 | 8:6 9:2 8:4 6:4 | 7:6 9:2 8:4 6:4 | 6:6 8:2 7:4 5:4' },
    lead: { in: 'vibes', oct: 0, vol: -5.3, verb: 0.3, echo: 0.1, pan: 0.18 },
    parts: [{ in: 'nylon', play: 'comp', steps: [[0, 3, 0.6], [6, 3, 0.55], [12, 3, 0.5]], alt: [[2, 3, 0.55], [8, 3, 0.55], [14, 2, 0.5]], vol: -11.6, verb: 0.18, pan: -0.3, roll: 0.008 }, { in: 'upright', play: 'bass', steps: [[0, 5.5, 'r', 0.9], [6, 1.6, '5', 0.5], [8, 5.5, '5', 0.8], [14, 1.6, 'r', 0.5]], vol: -7.8 },
      { in: 'strings', play: 'pad', vol: -17.6, verb: 0.4, on: 'B' }, { play: 'beat', vol: -8.6, verb: 0.15, rim: 'x.....x.....x...', brush: '..o...o...o...o.', shaker: 'x.o.x.o.x.o.x.o.', thud: 'o.....o.o.....o.', alt: { rim: '....x.....x.....' } }],
    echo: [6, 0.25], verb: { rt: 1.9, size: 1 }, tape: 7, bits: 8, top: 8500 },
  'water-level': { note: 'a floating waltz: marimba ripples under long strings', key: 'Eb', scale: 'major', bpm: [100, 86, 116], meter: 3, natural: 16,
    A: 'Cmaj9 | Em7 | Fmaj9 | Fm6', A2: 'Cmaj9 | Em7 | Fmaj9 | G9sus', B: 'Abmaj9 | Ebmaj9 | Dm9 | G9sus',
    tune: { A: '5:4 10:8 | 9:4 7:8 | 6:4 10:8 | 9:4 8:8', A2: '5:4 10:8 | 9:4 7:8 | 8:4 10:4 12:4 | 9:12', B: '8:4 10:8 | 9:4 7:8 | 8:4 6:8 | 9:4 5:8' },
    lead: { in: 'flute', oct: 0, vol: -6.8, verb: 0.4, echo: 0.25, pan: 0.1 },
    parts: [{ in: 'marimba', play: 'arp', every: 2, order: [0, 1, 2, 3, 2, 1], vol: -8, verb: 0.35, echo: 0.3, pan: -0.25 }, { in: 'strings', play: 'pad', vol: -15.4, verb: 0.45 }, { in: 'sub', play: 'bass', steps: [[0, 10, 'r', 0.6]], vol: -10.3 }, { in: 'bell', play: 'comp', steps: [[8, 4, 0.3]], alt: [], top: 1, oct: 1, vol: -11.7, verb: 0.6, pan: 0.5 }, { play: 'beat', vol: -5.1, verb: 0.3, triangle: 'o...........', alt: { triangle: '............' }, shaker: '..o.o...o.o.' }],
    echo: [6, 0.42], verb: { rt: 3.4, size: 1.2, damp: 0.42, hi: 5200 }, tape: 9, bits: 8, top: 8500 },
  rooftop: { note: 'breezy city pop with the whole town below', key: 'E', scale: 'major', bpm: [108, 96, 120], meter: 4, natural: 16,
    A: 'Fmaj9 | G/F | Em7 | Am9', A2: 'Fmaj9 | G/F | Em7 A7b9 | Dm9 G13sus', B: 'Bbmaj9 | Am9 | Abmaj7#11 | G13sus',
    tune: { A: '-:2 5:2 8:2 9:2 10:4 8:4 | -:2 5:2 7:2 9:6 7:4 | -:2 5:2 7:2 9:2 10:4 7:4 | 8:3 7:3 5:6 -:4', A2: '-:2 5:2 8:2 9:2 10:4 8:4 | -:2 5:2 7:2 9:6 7:4 | 10:3 9:3 7:2 8:4 6:4 | 8:3 6:3 4:2 5:6 -:2', B: '9:4 8:4 6:6 5:2 | 8:4 7:4 5:6 3:2 | 8:4 5:4 9:8 | 8:4 9:4 10:6 -:2' },
    lead: { in: 'lead', oct: 0, vol: -5, verb: 0.22, echo: 0.22, pan: 0.05 },
    parts: [{ in: 'rhodes', play: 'comp', steps: [[0, 3, 0.7], [3, 4, 0.5], [10, 5, 0.6]], alt: [[0, 5, 0.65], [6, 3, 0.5], [11, 4, 0.55]], vol: -14.4, verb: 0.2, pan: -0.25 }, { in: 'guitar', play: 'comp', steps: [[2, 0.6, 0.4], [4, 0.9, 0.7], [7, 0.6, 0.45], [10, 0.6, 0.4], [12, 0.9, 0.7], [14, 0.6, 0.4], [15, 0.6, 0.35]], oct: 1, top: 3, vol: -14.3, verb: 0.12, pan: 0.45, roll: 0.004 },
      { in: 'finger', play: 'bass', steps: [[0, 3, 'r', 1], [4, 1.2, '8', 0.6], [6, 2, 'r', 0.7], [8, 2.6, 'r', 0.9], [11, 1, '5', 0.55], [12, 1.4, '8', 0.65], [14, 1.8, 'a', 0.7]], vol: -6.9 }, { in: 'strings', play: 'pad', vol: -15.9, oct: 1, top: 2, verb: 0.3, on: 'B' },
      { play: 'beat', vol: -7.7, verb: 0.08, kick: 'X.....x.X.......', snare: '....X.......X..o', clap: '....o.......o...', hat: 'x.oox.oox.oox.o.', open: '..............o.', fill: { kick: 'X.....x.X.x.....', snare: '....X.......XoxX' } }],
    echo: [3, 0.35], verb: { rt: 1.5, size: 0.9 }, drums: 1.5, tape: 3, bits: 8, top: 10000 },
  lonely: { note: 'a piano in a big empty room, on old tape', key: 'A', scale: 'minor', bpm: [62, 50, 74], meter: 4, natural: 16, lufs: -18.5, air: 1,
    A: 'Cmadd9 | Abmaj7 | Fm9 | Gm7', A2: 'Cmadd9 | Abmaj7 | Ebmaj9 | Bb/D', B: 'Ebmaj9 | Bb/D | Cm9 | Abmaj7',
    tune: { A: '5:8 9:4 8:4 | 7:6 5:2 3:8 | 3:4 4:4 5:8 | 4:4 2:12', A2: '5:8 9:4 8:4 | 7:6 5:2 8:8 | 7:4 9:4 10:8 | 9:4 7:12', B: '10:8 9:4 7:4 | 9:8 7:4 4:4 | 8:8 7:4 5:4 | 5:4 3:4 1:8' },
    lead: { in: 'piano', oct: 1, vol: 0.1, verb: 0.5, echo: 0, pan: 0.1, touch: 0.55 },
    parts: [{ in: 'piano', play: 'arp', every: 2, order: [0, 2, 1, 3, 2, 1, 2, 1], skip: 0.25, oct: 0, vol: -8.9, verb: 0.45, pan: -0.15, touch: 0.3, sus: 6 }, { in: 'piano', play: 'bass', steps: [[0, 15, 'r', 0.45]], oct: 1, vol: -3.6, verb: 0.35 }, { in: 'warm', play: 'pad', vol: -20.1, verb: 0.6 }],
    echo: [6, 0.2], verb: { rt: 4, size: 1.3, damp: 0.45, hi: 4200 }, tape: 11, bits: 8, top: 6500, hiss: 0.0022 },
  'night-drive': { note: 'sodium lights going by: pulsing bass, soft lead', key: 'F#', scale: 'minor', bpm: [102, 92, 114], meter: 4, natural: 16,
    A: 'Abmaj9 | Bb6 | Cm9 | Cm9', A2: 'Abmaj9 | Bb6 | Gm7 | Cm9', B: 'Fm9 | Gm7 | Abmaj9 | Bb9sus',
    tune: { A: '-:4 3:4 5:4 8:4 | 9:6 7:2 5:8 | -:4 5:4 7:4 9:4 | 8:6 7:2 5:8', A2: '-:4 3:4 5:4 8:4 | 9:6 7:2 5:4 7:4 | 9:6 7:2 5:8 | 3:4 5:4 8:8', B: '8:12 7:4 | 7:12 5:4 | 5:4 7:4 8:4 10:4 | 8:6 7:2 4:8' },
    lead: { in: 'lead', oct: 0, vol: -5.6, verb: 0.3, echo: 0.4, pan: 0 },
    parts: [{ in: 'air', play: 'pad', vol: -14, verb: 0.35 }, { in: 'synthbass', play: 'bass', steps: [0, 2, 4, 6, 8, 10, 12, 14].map((s) => [s, 1.5, s === 6 || s === 14 ? '8' : 'r', s % 8 ? 0.6 : 0.9]), vol: -7.3 }, { in: 'rhodes', play: 'arp', every: 3, order: [3, 1, 2, 0, 2], oct: 1, vol: -15.7, verb: 0.35, echo: 0.55, pan: 0.35 },
      { play: 'beat', vol: -8.3, verb: 0.14, kick: 'X.......X.....o.', snare: '....X.......X...', rim: '..........o.....', hat: 'o.x.o.x.o.x.o.xo', open: '......o.........', fill: { snare: '....X.......X.oo' } }],
    echo: [3, 0.45], verb: { rt: 2.4, size: 1.1 }, drums: 1.7, tape: 4, bits: 8, top: 9500 },
  title: { note: 'press start: a hopeful theme for strings, harp and flute', key: 'D', scale: 'major', bpm: [92, 80, 106], meter: 4, natural: 16,
    A: 'Cadd9 | G/B | Am7 | Fmaj9', A2: 'Cadd9 | Em7 | Fmaj9 | G9sus', B: 'Fmaj9 | Em7 | Abmaj9 | Bb6',
    tune: { A: '5:6 8:2 9:4 10:4 | 9:8 7:4 5:4 | 8:6 10:2 12:4 10:4 | 9:4 8:12', A2: '5:6 8:2 9:4 10:4 | 9:8 7:4 9:4 | 10:6 9:2 8:4 6:4 | 8:4 9:12', B: '13:6 12:2 10:8 | 12:6 10:2 9:8 | 12:6 10:2 8:8 | 9:6 8:2 9:8' },
    lead: { in: 'flute', oct: 0, vol: -6.3, verb: 0.35, echo: 0.08, pan: 0.08, also: { in: 'strings', oct: 0, vol: -11.8, verb: 0.35, pan: -0.1 } },
    parts: [{ in: 'strings', play: 'pad', vol: -15, verb: 0.4 }, { in: 'harp', play: 'arp', every: 2, order: [0, 1, 2, 3, 4, 3, 2, 1], oct: 0, vol: -8.5, verb: 0.35, pan: -0.35 }, { in: 'upright', play: 'bass', steps: [[0, 8, 'r', 0.8], [8, 7, '5', 0.6]], vol: -7.2, verb: 0.15 }, { in: 'choir', play: 'pad', vol: -18.4, oct: 0, verb: 0.5, on: 'B' },
      { play: 'beat', vol: -13.7, verb: 0.35, timp: 'x...............', alt: { timp: '................' }, triangle: 'o.......o.......', fill: { timp: 'x.......o.o.x...' } }],
    echo: [6, 0.2], verb: { rt: 2.8, size: 1.25 }, tape: 2, bits: 9, top: 10500 },
  credits: { note: 'the long walk home: piano, nylon and strings in three', key: 'F', scale: 'major', bpm: [88, 76, 102], meter: 3, natural: 16,
    A: 'Fmaj9 | C/E | Dm9 | G9sus', A2: 'Am9 | Em7 | Fmaj9 | G9sus', B: 'Dm9 | Em7 | Fmaj9 | Fm6',
    tune: { A: '10:6 9:2 8:4 | 5:8 8:4 | 9:6 8:2 6:4 | 5:12', A2: '8:6 7:2 8:4 | 5:8 7:4 | 6:6 8:2 10:4 | 9:12', B: '4:4 6:4 8:4 | 10:6 9:2 7:4 | 8:4 10:4 12:4 | 13:8 8:4' },
    lead: { in: 'piano', oct: 0, vol: -0.9, verb: 0.3, echo: 0, pan: 0.1, touch: 0.6, also: { in: 'strings', oct: 0, vol: -12.7, verb: 0.4, pan: -0.1 } },
    parts: [{ in: 'nylon', play: 'arp', every: 2, order: [0, 1, 2, 3, 2, 1], vol: -8.3, verb: 0.25, pan: -0.35 }, { in: 'strings', play: 'pad', vol: -16.3, verb: 0.4 }, { in: 'upright', play: 'bass', steps: [[0, 10, 'r', 0.75]], vol: -5.5, verb: 0.1 }, { play: 'beat', vol: -8.8, verb: 0.2, brush: '....o...o...', thud: 'o...........' }],
    echo: [6, 0.2], verb: { rt: 2.4, size: 1.1 }, tape: 5, bits: 8, top: 8500 },
  'boss-is-asleep': { note: 'tiptoe: plucked strings and a clarinet, trying not to wake it', key: 'C', scale: 'minor', bpm: [108, 96, 122], meter: 4, natural: 16, lufs: -18.5, swing: 0.1,
    A: 'Cm6 | Cm6 | D7b9 | G7', A2: 'Cm6 | Cm6 | D7b9 G7 | Cm6', B: 'Fm6 | Cm6 | Ab7 | G7',
    tune: { A: '1:2 -:2 3:2 -:2 5:2 4:2 3:2 -:2 | 6:2 -:2 5:2 -:2 3:4 -:4 | 4:2 -:2 6:2 -:2 8:2 6:2 4:2 -:2 | 5:2 -:2 7:2 -:2 5:4 -:4', A2: '1:2 -:2 3:2 -:2 5:2 4:2 3:2 -:2 | 6:2 -:2 5:2 -:2 3:4 -:4 | 4:2 6:2 8:2 -:2 9:2 7:2 5:2 -:2 | 8:2 -:6 1:2 -:6', B: '8:6 6:2 4:4 -:4 | 5:6 3:2 1:4 -:4 | 8:6 10:2 8:4 -:4 | 7:2 -:2 9:2 -:2 5:4 -:4' },
    lead: { in: 'clarinet', oct: 0, vol: -2.7, verb: 0.2, echo: 0, pan: 0.15, gate: 0.7 },
    parts: [{ in: 'pizz', play: 'comp', steps: [[4, 1, 0.6], [12, 1, 0.6]], alt: [[4, 1, 0.6], [12, 1, 0.55], [14, 1, 0.35]], vol: -12.1, verb: 0.22, pan: -0.25, roll: 0.006 }, { in: 'pizz', play: 'bass', steps: [[0, 2, 'r', 0.9], [8, 2, '5', 0.8]], oct: 1, vol: -6.9, verb: 0.18 }, { in: 'marimba', play: 'lead', oct: 1, vol: -15.1, verb: 0.3, pan: 0.4, gate: 0.4 },
      { play: 'beat', vol: -3.3, verb: 0.25, block: '..o...o...o...o.', triangle: '............o...', brush: '....o.......o...', fill: { block: '..o...o...o.ooo.' } }],
    echo: [4, 0.2], verb: { rt: 1.3, size: 0.8 }, tape: 3, bits: 8, top: 8500 },
  'save-room': { note: 'safe here: a music box over warm chords', key: 'Ab', scale: 'major', bpm: [72, 60, 84], meter: 4, natural: 16, lufs: -18.5,
    A: 'Fmaj9 | C/E | Dm9 | Cmaj9', A2: 'Fmaj9 | Em7 | Abmaj9 | Bb69', B: 'Dm9 | Am9 | Fmaj9 | G9sus',
    tune: { A: '12:4 10:4 8:4 9:4 | 10:12 -:4 | 9:4 8:4 6:4 8:4 | 7:4 5:12', A2: '12:4 10:4 8:4 9:4 | 7:12 -:4 | 10:4 9:4 8:4 5:4 | 8:4 9:12', B: '4:4 6:4 8:4 10:4 | 9:4 7:4 5:8 | 6:4 8:4 10:4 12:4 | 9:12 -:4' },
    lead: { in: 'musicbox', oct: 1, vol: -3.5, verb: 0.4, echo: 0.2, pan: 0.12 },
    parts: [{ in: 'warm', play: 'pad', vol: -11.4, verb: 0.4 }, { in: 'rhodes', play: 'arp', every: 4, order: [0, 2, 1, 3], vol: -9.8, verb: 0.35, echo: 0.2, pan: -0.25, touch: 0.35 }, { in: 'sub', play: 'bass', steps: [[0, 14, 'r', 0.6]], vol: -10.3 }],
    echo: [6, 0.35], verb: { rt: 2.8, size: 1.1, hi: 5500 }, tape: 9, bits: 8, top: 8000 },
};

/* ---------- compose: chords, voicings and melody as a list of notes ---------- */
const bars = (s) => s.split('|').map((b) => b.trim());
const line = (s) => bars(s).map((b) => { let at = 0; return b.split(/\s+/).map((q) => { const [d, n] = q.split(':'), e = { at, n: +n, deg: d === '-' ? null : +d }; at += +n; return e; }).filter((e) => e.deg != null); });
// how many bars fill `len` seconds best: near the ideal tempo, and in fours if it can
export function fit(M, len, tempo) {
  const [want, lo, hi] = tempo ? [tempo, tempo * 0.9, tempo * 1.1] : M.bpm, C = []; for (let b = 1; b <= len * hi / 60 / M.meter + 1; b++) { const bpm = b * M.meter * 60 / len; C.push({ bars: b, bpm, cost: (Math.log(bpm / want) / 0.07) ** 2 + (b % 4 === 0 ? 0 : b % 2 === 0 ? 0.35 : 1.6) + (bpm < lo || bpm > hi ? 100 : 0) }); }
  return C.sort((a, b) => a.cost - b.cost)[0];
}
export function keyOf(key, scale) { const m = /^([A-Ga-g])([#b]?)(m?)$/.exec(key ?? ''); if (!m) throw new Error(`memory card: no key "${key}". Write C, F#, Bb, or Am for a minor one`); let t = pcOf(m[1].toUpperCase() + m[2]); if (m[3] && scale === 'major') t = (t + 3) % 12; return t; }   // Am asked of a tune in major: its relative, C
// a new tune from the old one's rhythms: an idea, the idea moved, something else, and a long note to rest on
function write(M, r) {
  const src = Object.values(M.tune).flatMap(line), steps = M.meter * 4, pick = (l) => l[Math.floor(r() * l.length)], busy = src.filter((b) => b.length >= 3), calm = src.filter((b) => b.length <= 3 && b.some((e) => e.n >= steps / 2));
  const shape = (rh, from, dir) => { let d = from, way = dir; return rh.map((e, i) => { if (i) { const leap = r() < 0.28; d += way * (leap ? 2 + Math.floor(r() * 2) : 1); if (leap || d > 11 || d < 3) way = d > 11 ? -1 : d < 3 ? 1 : -way; } return { ...e, deg: d }; }); }, move = (b, k) => b.map((e) => ({ ...e, deg: e.deg + k })), rest = (d) => pick(calm.length ? calm : src).map((e, i, l) => ({ ...e, deg: d + (l.length - 1 - i) }));
  const a = shape(pick(busy.length ? busy : src), 5 + Math.floor(r() * 4), r() < 0.6 ? 1 : -1), b = shape(pick(src), 8 + Math.floor(r() * 3), -1), c = shape(pick(busy.length ? busy : src), 9 + Math.floor(r() * 3), -1), k = r() < 0.6 ? -1 : 1;
  return { A: [a, move(a, k), b, rest(5)], A2: [a, move(a, k), b, rest(8)], B: [c, move(c, -1), move(a, 2), rest(9)] };
}
export function compose(name, { len = 14, key, tempo, seed, natural = false } = {}) {
  const M = MUSIC[name], tonic = keyOf(key ?? M.key, M.scale), r = rng('tune ' + name + (seed ?? '')), steps = M.meter * 4, F = natural ? { bars: M.natural, bpm: tempo ?? M.bpm[0] } : fit(M, len, tempo), step = 60 / F.bpm / 4, n = F.bars;
  // the form: phrases of four bars, the tune coming home after something different; spare bars at the end are a short tag
  const q = Math.floor(n / 4), form = [[], ['A'], ['A', 'A2'], ['A', 'B', 'A2'], ['A', 'A2', 'B', 'A2']][Math.min(q, 4)].slice(); for (let i = 4; i < q; i++) form.push(['A', 'A2', 'B', 'A2'][i % 4]); if (q > 4 && q % 4 === 3) form[q - 1] = 'A2';
  const plan = form.flatMap((s) => [0, 1, 2, 3].map((b) => ({ s, b }))), spare = n - q * 4; plan.push(...[[], [3], [2, 3], [1, 2, 3]][spare].map((b) => ({ s: 'A2', b, tag: q > 0 }))); if (!q) plan.splice(0, 9, ...[[], [0], [0, 3], [0, 1, 3]][n].map((b) => ({ s: 'A', b })));
  const tune = seed == null || seed === 1 ? Object.fromEntries(Object.entries(M.tune).map(([k, v]) => [k, line(v)])) : write(M, r), CH = [];
  plan.forEach((p, bar) => { const l = bars(M[p.s])[p.b].split(/\s+/); l.forEach((sym, i) => { const c = chord(sym, tonic, M.scale), at = bar * steps + i * steps / l.length, last = CH[CH.length - 1]; if (last && last.sym === sym) last.n += steps / l.length; else CH.push({ ...c, at, n: steps / l.length, sec: p.s }); }); });
  let low = null; for (const c of CH) { const o = [28, 40].flatMap((b) => [b + ((c.bass - b) % 12 + 12) % 12]).filter((m) => m <= 46); c.low = o.reduce((a, m) => { const k = (m) => (low == null ? 0 : Math.abs(m - low)) + Math.abs(m - 36) * 0.6; return k(m) < k(a) ? m : a; }); low = c.low; }
  const at = (s) => CH.find((c) => s >= c.at && s < c.at + c.n) ?? CH[0], base = 60 + (tonic > 6 ? tonic - 12 : tonic), tonicSc = SCALE[M.scale], notes = [];
  plan.forEach((p, bar) => { for (const e of tune[p.s][p.b]) { if (e.at >= steps) continue; const s = bar * steps + e.at, c = at(s), n0 = Math.min(e.n, steps - e.at), d = e.deg - 1, o = Math.floor(d / 7), i = ((d % 7) + 7) % 7; let m = base + tonicSc[i] + 12 * o; const want = c.scale[i]; m += ((want - m) % 12 + 18) % 12 - 6;
    if (n0 >= 4 && !c.ok.has(((m % 12) + 12) % 12)) m += [-1, 1, -2, 2].find((k) => c.ok.has((((m + k) % 12) + 12) % 12)) ?? 0;                                     // a note that is held must belong
    notes.push({ s, n: n0, m, tag: !!p.tag, c, sec: p.s, bar }); } });
  // the chords make room for the tune: where a held note would grind a semitone against a chord note, that chord note moves to the sixth or the root
  for (const e of notes) if (e.n >= 4) for (let i = 0; i < e.c.hand.length; i++) if ((((e.m - e.c.hand[i]) % 12) + 12) % 12 === 1) { const pc = (((e.m % 12) + 12) % 12), h = e.c.hand, maj7 = (h[i] - e.c.root + 12) % 12 === 11; h[i] = [maj7 ? (e.c.root + 9) % 12 : e.c.root, e.c.pcs[2], pc, e.c.root].find((q) => !h.includes(q) && (pc - q + 12) % 12 !== 1 && (q - pc + 12) % 12 !== 1 || q === pc && !h.includes(q)) ?? h[i]; }
  const V = voiceLead(CH); CH.forEach((c, i) => { c.voicing = V[i]; });
  return { name, M, len: n * steps * step, bpm: F.bpm, bars: n, meter: M.meter, step, steps, plan, chords: CH, notes, tonic, major: M.scale === 'major' ? tonic : (tonic + 3) % 12, at };
}
export function describe(S) {
  const nm = (m) => noteName(m); let o = `${S.name}: key ${NAMES[S.tonic]} ${S.M.scale}, ${S.bars} bars of ${S.meter} at ${S.bpm.toFixed(1)} bpm = ${S.len.toFixed(3)} s, form ${S.plan.filter((p, i) => p.b === 0 || i === 0 || p.tag).map((p) => p.s + (p.tag ? 'tag' : '')).join(' ')}\n`;
  for (let b = 0; b < S.bars; b++) o += `  ${String(b + 1).padStart(2)} ${S.plan[b].s.padEnd(2)} ${S.chords.filter((c) => c.at < (b + 1) * S.steps && c.at + c.n > b * S.steps).map((c) => `${c.name} [${nm(c.low)} | ${c.voicing.map(nm).join(' ')}]`).join('  ').padEnd(58)} ${S.notes.filter((e) => e.bar === b).map((e) => nm(e.m) + ':' + e.n).join(' ')}\n`; return o;
}

/* ---------- perform ---------- */
const HIT = { X: 1, x: 0.75, o: 0.36 };
// S from compose(); n: samples in the loop. wait(): let the page breathe between notes. only: play one part (tests)
// tap(event): do not play, only say what would be played (mc-machine.js arranges that for chips). via(name, midi, seconds, touch, r, make): another way to make each note and drum. clean: no 2001 grit at the end. verb: how much of the reverb
export async function perform(S, n, { seed = 1, wait = () => {}, only = null, tap = null, via = null, clean = false, verb = 1 } = {}) {
  const { M } = S, r = rng('band ' + S.name + seed), dry = new Bus(n), drums = new Bus(n), wet = new Bus(n), eko = new Bus(n), cache = new Map(), st = S.step * (n / SR) / S.len, swing = (s) => (Math.floor(s) % 2 ? (M.swing ?? 0) : 0);
  const sound = (kind, k, make) => { const id = kind + '|' + k; if (!cache.has(id)) cache.set(id, make()); return cache.get(id); };
  const place = (x, P, s, g, late = 0) => { const t = (s + swing(s)) * st + late + (r() - 0.5) * (P.play === 'beat' ? 0.004 : 0.011), v = g * dB(P.vol) * (0.92 + r() * 0.16); (P.play === 'beat' ? drums : dry).put(x, t, v, P.pan ?? 0); if (P.verb) wet.put(x, t, v * P.verb, (P.pan ?? 0) * 0.6); if (P.echo) eko.put(x, t, v * P.echo, 0); };
  const note = (P, s, m, d, v, late) => { m += 12 * (P.oct ?? 0); if (tap) { tap({ i: parts.indexOf(P), play: P.play, in: P.in, s, m, d, v }); return; } const sec = Math.max(0.05, Math.round(d * st * 40) / 40), q = Math.max(1, Math.min(4, Math.round(v * 4))) / 4; const x = sound(P.in, `${m}|${sec}|${q}`, () => (via ? via(P.in, m, sec, q, r, I[P.in]) : I[P.in](hz(m), sec, q, r))); place(x, P, s, (LEVEL[P.in] ?? 1) * (0.35 + 0.65 * v), late); };
  const parts = [...M.parts, { ...M.lead, play: 'lead' }, ...(M.lead.also ? [{ ...M.lead.also, play: 'lead' }] : [])];
  for (let pi = 0; pi < parts.length; pi++) {
    const P = parts[pi]; if (only != null && only !== pi) continue; const on = (sec) => !P.on || P.on === sec;
    if (P.play === 'pad') for (const c of S.chords) { if (!on(c.sec)) continue; for (const m of c.voicing.slice(-(P.top ?? 4))) { note(P, c.at, m, c.n * 0.97, 0.6); await wait(); } }
    else if (P.play === 'lead') for (let i = 0; i < S.notes.length; i++) { const e = S.notes[i], beat = e.s % 4 === 0 ? 1 : 0.86, v = (P.touch ?? 0.72) * beat * (e.tag ? 0.7 : 1); note(P, e.s, e.m, e.n * (P.gate ?? 0.94), v, 0.004); await wait(); }
    else if (P.play === 'comp') for (let b = 0; b < S.bars; b++) { for (const [s, d, v] of b % 2 && P.alt ? P.alt : P.steps) { const c = S.at(b * S.steps + s); if (!on(c.sec)) continue; let k = 0; for (const m of c.voicing.slice(-(P.top ?? 4))) note(P, b * S.steps + s, m, d, v * (0.9 + r() * 0.2), (P.roll ?? 0) * k++); await wait(); } }
    else if (P.play === 'arp') { let k = 0; for (let s = P.off ?? 0; s < S.bars * S.steps; s += P.every, k++) { const c = S.at(s), u = (s % S.steps) / P.every | 0, v = c.voicing, i = P.order[(M.meter === 3 || S.steps / P.every % 1 ? k : u) % P.order.length]; if (P.skip && r() < P.skip && u) continue; note(P, s, i < v.length ? v[i] : v[0] + 12, P.sus ?? P.every * 1.6, (P.touch ?? 0.5) * (u % 2 ? 0.8 : 1)); await wait(); } }
    else if (P.play === 'bass') for (let b = 0; b < S.bars; b++) for (const [s, d, what, v] of b % 2 && P.alt ? P.alt : P.steps) {
      const g = b * S.steps + s, c = S.at(g), nx = S.chords[(S.chords.indexOf(c) + 1) % S.chords.length], end = c.at + c.n, half = c.n < S.steps && g === c.at + 0; if (P.steps.length === 1 && c.n >= S.steps && g !== b * S.steps) continue;
      let m = c.low; const fifth = c.pcs[2] ?? c.pcs[0], five = m + ((fifth - m) % 12 + 12) % 12; if (!half) { if (what === '5') m = five > 45 ? five - 12 : five; else if (what === '8') m += 12; else if (what === 'a') m = nx === c || end - g > 3 ? (five > 45 ? five - 12 : five) : nx.low + (c.low > nx.low ? 2 : -1) * (c.low === nx.low ? 0 : 1); }
      if (what === 'a' && !c.scale.includes(((m % 12) + 12) % 12) && nx !== c) m = nx.low + (c.low > nx.low ? 1 : -1); note(P, g, m, Math.min(d, end - g), v); await wait();
      if (P.steps.length === 1 && c.n < S.steps) { const c2 = S.at(g + S.steps / 2); if (c2 !== c) note(P, g + S.steps / 2, c2.low, d / 2, v); }
    }
    else if (P.play === 'beat') for (let b = 0; b < S.bars; b++) { const set = P.bars ? P.bars[(b + (seed === 1 ? 0 : 0)) % P.bars.length] : { ...P, ...(b % 2 ? P.alt : null), ...((b % 4 === 3 || b === S.bars - 1) && S.bars > 1 ? P.fill : null) }; for (const [k, pat] of Object.entries(set)) { if (!D[k]) continue; for (let s = 0; s < S.steps; s++) { const v = HIT[pat[s]]; if (!v) continue; if (tap) { tap({ play: 'beat', drum: k, s: b * S.steps + s, v }); continue; } const x = sound(k, (s * 7 + b) % 3 + '|' + v, () => (via ? via(k, null, 0, v, r, D[k]) : D[k](r, v))); place(x, { ...P, pan: { hat: 0.22, open: 0.22, ride: -0.28, shaker: -0.35, rim: 0.2, conga: -0.3, tumba: -0.15, triangle: 0.4, block: 0.35, brush: -0.1 }[k] ?? 0 }, b * S.steps + s, v * (LEVEL[k] ?? 1)); } } await wait(); }
  }
  if (tap) return null;
  if (M.drums) { drums.drive(M.drums); drums.gain(0.62); } dry.add(drums); await wait(true);
  if (M.lead.echo || M.parts.some((p) => p.echo)) { const e = eko.echo(M.echo[0] * st, M.echo[1], 5); dry.add(e, 1.2); wet.add(e, 0.3); await wait(true); }
  dry.add(await slowly(reverbSteps(wet, { ...M.verb, lo: 220 }), wait), 0.8 * verb); await wait(true);
  if (M.hiss) { const h = filt(white(n, r), [['bp', 3200, 0.4]], true), h2 = h.slice().reverse(); for (let i = 0; i < n; i++) { dry.L[i] += h[i] * M.hiss; dry.R[i] += h2[i] * M.hiss; } }
  if (M.tape) await slowly(dry.wobbleSteps(M.tape, 0.45, r), wait); await wait(true);
  await slowly(dry.filtSteps([['hp', 32], ['pk', 300, 0.7, -1.2], ['hs', 4200, 0.7, M.air ?? 3.5]]), wait); if (only != null) return dry;                    // one part, at its own level: for checking the balance
  const w = M.width ?? 0.8, a = (1 + w) / 2, c = (1 - w) / 2; for (let i = 0; i < n; i++) { const l = dry.L[i], q = dry.R[i]; dry.L[i] = l * a + q * c; dry.R[i] = q * a + l * c; }       // a little narrower: it has to survive a phone's one speaker
  const g = dB((M.lufs ?? -17) - loudness(dry)); if (Number.isFinite(g)) dry.gain(g); if (!clean) dry.crunch(M.bits, M.top); return dry;
}
