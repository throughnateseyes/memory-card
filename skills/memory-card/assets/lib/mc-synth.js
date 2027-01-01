// mc-synth.js: the sound chip. Plain arithmetic on arrays of samples: no recordings, no Web Audio nodes, so it gives the same samples in every
// browser (and in node, where it is tested). Everything as long as the film is a RING: a note that runs past the end is written on at the start,
// filters and reverbs are warmed up on the end before they begin, wobbles turn whole circles. That is why a film loops with no seam at all.
export const SR = 48000, TAU = Math.PI * 2;
export const hz = (m) => 440 * 2 ** ((m - 69) / 12);
export const dB = (d) => 10 ** (d / 20);
export function rng(seed = 1) {
  let h = 1779033703;
  for (const ch of String(seed)) h = Math.imul(h ^ ch.charCodeAt(0), 3432918353), h = (h << 13) | (h >>> 19);
  return () => { h = (h + 0x6d2b79f5) | 0; let x = Math.imul(h ^ (h >>> 15), 1 | h); x = (x + Math.imul(x ^ (x >>> 7), 61 | x)) ^ x; return ((x ^ (x >>> 14)) >>> 0) / 4294967296; };
}
export function white(n, r) { const d = new Float32Array(n); let s = Math.floor(r() * 4294967295) | 1; for (let i = 0; i < n; i++) { s ^= s << 13; s ^= s >>> 17; s ^= s << 5; d[i] = s / 2147483648; } return d; }

/* ---------- filters ---------- */
// one stage as [b0, b1, b2, a1, a2]. type: lp hp bp (peak 1) pk ls hs (these three take a gain in dB)
export function biquad(type, f, Q = 0.707, db = 0) {
  const w = TAU * Math.min(f, SR * 0.48) / SR, c = Math.cos(w), s = Math.sin(w), al = s / (2 * Q), A = 10 ** (db / 40), q = 2 * Math.sqrt(A) * al; let b;
  if (type === 'lp') b = [(1 - c) / 2, 1 - c, (1 - c) / 2, 1 + al, -2 * c, 1 - al];
  else if (type === 'hp') b = [(1 + c) / 2, -1 - c, (1 + c) / 2, 1 + al, -2 * c, 1 - al];
  else if (type === 'bp') b = [al, 0, -al, 1 + al, -2 * c, 1 - al];
  else if (type === 'pk') b = [1 + al * A, -2 * c, 1 - al * A, 1 + al / A, -2 * c, 1 - al / A];
  else if (type === 'ls') b = [A * (A + 1 - (A - 1) * c + q), 2 * A * (A - 1 - (A + 1) * c), A * (A + 1 - (A - 1) * c - q), A + 1 + (A - 1) * c + q, -2 * (A - 1 + (A + 1) * c), A + 1 + (A - 1) * c - q];
  else if (type === 'hs') b = [A * (A + 1 + (A - 1) * c + q), -2 * A * (A - 1 + (A + 1) * c), A * (A + 1 + (A - 1) * c - q), A + 1 - (A - 1) * c + q, 2 * (A - 1 - (A + 1) * c), A + 1 - (A - 1) * c - q];
  else throw new Error('memory card: no filter ' + type);
  return [b[0] / b[3], b[1] / b[3], b[2] / b[3], b[4] / b[3], b[5] / b[3]];
}
// The long jobs are written as steps: run() does all of them at once, slowly() lets the page draw in between. The sound is the same to the last sample
const run = (g) => { for (;;) { const q = g.next(); if (q.done) return q.value; } }, PART = 32768;
export async function slowly(g, wait) { for (;;) { const q = g.next(); if (q.done) return q.value; await wait(); } }
// run x through stages, in place. ring: x is a loop, so warm up on its end first
export const filt = (x, stages, ring = false) => run(filtSteps(x, stages, ring));
export function* filtSteps(x, stages, ring = false) {
  const n = x.length;
  for (const st of stages) {
    const [b0, b1, b2, a1, a2] = typeof st[0] === 'string' ? biquad(...st) : st; let p = 0, q = 0;
    if (ring) for (let i = Math.max(0, n - SR / 2 | 0); i < n; i++) { const v = x[i], y = b0 * v + p; p = b1 * v - a1 * y + q; q = b2 * v - a2 * y; }
    for (let e = 0; e < n;) { const i0 = e; e = Math.min(n, e + PART * 4); for (let i = i0; i < e; i++) { const v = x[i], y = b0 * v + p; p = b1 * v - a1 * y + q; q = b2 * v - a2 * y; x[i] = y; } yield; }
  }
  return x;
}
// a filter that moves. f: samples of cutoff in hertz, or a function of the sample number. mode: lp bp hp
export function sweep(x, f, Q = 0.7, mode = 'lp', ring = false) {
  const n = x.length, k = 1 / Q, at = typeof f === 'function' ? f : (i) => f[i], m = mode === 'lp' ? 0 : mode === 'bp' ? 1 : 2; let a1 = 0, a2 = 0, a3 = 0, s1 = 0, s2 = 0;
  const go = (i, put) => {
    if (i % 24 === 0 || !a1) { const g = Math.tan(Math.PI * Math.min(0.45, Math.max(8, at(i)) / SR)); a1 = 1 / (1 + g * (g + k)); a2 = g * a1; a3 = g * a2; }
    const v = x[i], v3 = v - s2, v1 = a1 * s1 + a2 * v3, v2 = s2 + a2 * s1 + a3 * v3; s1 = 2 * v1 - s1; s2 = 2 * v2 - s2; if (put) x[i] = m === 0 ? v2 : m === 1 ? v1 * k : v - k * v1 - v2;
  };
  if (ring) for (let i = Math.max(0, n - SR / 4 | 0); i < n; i++) go(i, false);
  for (let i = 0; i < n; i++) go(i, true); return x;
}

/* ---------- a stereo track as long as the film ---------- */
export class Bus {
  constructor(n) { this.n = n; this.L = new Float32Array(n); this.R = new Float32Array(n); }
  // write a sound (mono, or [left, right]) at second `at`; what runs past the end goes round to the start. ring false: it is cut off instead
  put(x, at, gain = 1, pan = 0, ring = true) {
    const st = Array.isArray(x), l = st ? x[0] : x, rr = st ? x[1] : x, n = this.n, p = Math.max(-1, Math.min(1, pan)), a = (p + 1) * Math.PI / 4, gl = gain * Math.cos(a) * Math.SQRT2, gr = gain * Math.sin(a) * Math.SQRT2, L = this.L, R = this.R;
    let j = Math.round(at * SR); if (ring) j = ((j % n) + n) % n;
    for (let i = 0, m = l.length; i < m; i++, j++) { if (j >= n) { if (!ring) break; j -= n; } if (j < 0) continue; L[j] += l[i] * gl; R[j] += rr[i] * gr; } return this;
  }
  add(b, g = 1, env = null) { for (const c of ['L', 'R']) { const d = this[c], s = b[c]; if (env) for (let i = 0; i < this.n; i++) d[i] += s[i] * g * env[i]; else for (let i = 0; i < this.n; i++) d[i] += s[i] * g; } return this; }
  gain(g) { for (const d of [this.L, this.R]) for (let i = 0; i < this.n; i++) d[i] *= g; return this; }
  filt(stages, ring = true) { return run(this.filtSteps(stages, ring)); }
  * filtSteps(stages, ring = true) { yield* filtSteps(this.L, stages, ring); yield* filtSteps(this.R, stages, ring); return this; }
  drive(k) { const t = 1 / Math.tanh(k); for (const d of [this.L, this.R]) for (let i = 0; i < this.n; i++) d[i] = Math.tanh(d[i] * k) * t / 1; return this; }
  // repeats every `sec`, each `fb` as loud as the last, a little darker, bouncing left and right
  echo(sec, fb = 0.4, times = 6) {
    const n = this.n, d = Math.max(1, Math.round(sec * SR)), out = new Bus(n); let l = this.L.slice(), r = this.R.slice(), g = 1;
    for (let k = 1; k <= times; k++) { g *= fb; filt(l, [['lp', 3600, 0.6]], true); filt(r, [['lp', 3600, 0.6]], true); const o = (d * k) % n, a = k % 2 ? l : r, b = k % 2 ? r : l; for (let i = 0, j = o; i < n; i++, j++) { if (j >= n) j -= n; const m = (a[i] + b[i]) * 0.5; out.L[j] += (a[i] * 0.35 + m * (k % 2 ? 0.75 : 0.3)) * g; out.R[j] += (b[i] * 0.35 + m * (k % 2 ? 0.3 : 0.75)) * g; } }
    return out;
  }
  // tape: the pitch leans to and fro by `cents`, `rate` times a second (rounded to whole turns of the loop)
  wobble(cents, rate = 0.5, r = Math.random) { return run(this.wobbleSteps(cents, rate, r)); }
  * wobbleSteps(cents, rate = 0.5, r = Math.random) {
    const n = this.n, len = n / SR, parts = [[rate, 1], [rate * 2.7, 0.35], [6.3, 0.07]].map(([f, a]) => { const k = Math.max(1, Math.round(f * len)), w = TAU * k / n; return [w, a * (2 ** (cents / 1200) - 1) / w * 0.8, r() * TAU]; });
    const base = parts.reduce((s, p) => s + Math.abs(p[1]), 2);
    for (const c of ['L', 'R']) { const s = this[c], o = new Float32Array(n); for (let i = 0; i < n; i++) { if (!(i % PART)) yield; let d = base; for (const [w, a, p] of parts) d += a * Math.sin(w * i + p); let x = i - d; x = ((x % n) + n) % n; const j = Math.floor(x), f = x - j; o[i] = s[j % n] * (1 - f) + s[(j + 1) % n] * f; } this[c] = o; } return this;
  }
  // sample memory was dear in 2001: half the sample rate, few bits. A quiet grain that comes and goes with the sound
  crunch(bits = 8, top = 9500) {
    this.filt([['lp', top, 0.6], ['lp', top * 1.05, 0.9]]); const q = 2 ** bits, n = this.n;
    for (const d of [this.L, this.R]) { for (let i = 0; i < n; i += 2) { const v = d[i], a = Math.round(Math.sqrt(Math.abs(v)) * q) / q; d[i] = v < 0 ? -a * a : a * a; } for (let i = 1; i < n; i += 2) d[i] = (d[i - 1] + d[i + 1 < n ? i + 1 : 0]) / 2; } return this;
  }
}

/* ---------- reverb: eight echoes feeding each other ---------- */
// rt: seconds to die away. size: 0.4 a bathroom, 1 a hall, 1.6 a cave. lo, hi: what gets into it. damp: how fast the brightness goes, 0 to 1. Returns only the reverb.
export const reverb = (bus, o) => run(reverbSteps(bus, o));
export function* reverbSteps(bus, { rt = 1.6, size = 1, lo = 160, hi = 6500, damp = 0.35, pre = 0.012, ring = true } = {}) {
  const n = bus.n, out = new Bus(n), a = bus.L.slice(), b = bus.R.slice(); for (const x of [a, b]) yield* filtSteps(x, [['hp', lo], ['lp', hi]], ring);
  const LEN = [1123, 1367, 1543, 1789, 1999, 2203, 2503, 2791].map((v) => Math.max(64, Math.round(v * size) | 1)), D = LEN.map((v) => new Float32Array(v)), G = LEN.map((v) => 10 ** (-3 * v / (SR * rt))), P = new Int32Array(8), S = new Float64Array(8), Y = new Float64Array(8);
  const AP = [142, 379, 107, 277].map((v) => new Float32Array(Math.round(v * (0.6 + 0.4 * size)))), ap = new Int32Array(4), pd = Math.round(pre * SR), k = 1 - damp;
  const go = (i, put) => {
    let j = i - pd; if (j < 0) j = ring ? ((j % n) + n) % n : -1; let l = j < 0 ? 0 : a[j], r = j < 0 ? 0 : b[j];
    for (let q = 0; q < 4; q++) { const B = AP[q], p = ap[q], x = q < 2 ? l : r, v = B[p], w = x - v * 0.6; B[p] = w; if (++ap[q] >= B.length) ap[q] = 0; if (q < 2) l = v + w * 0.6; else r = v + w * 0.6; }
    for (let q = 0; q < 8; q++) { const v = D[q][P[q]] * G[q]; S[q] += (v - S[q]) * k; Y[q] = S[q]; }
    if (put) { out.L[i] = (Y[0] - Y[2] + Y[4] - Y[6]) * 0.5; out.R[i] = (Y[1] - Y[3] + Y[5] - Y[7]) * 0.5; }
    for (let s = 1; s < 8; s <<= 1) for (let q = 0; q < 8; q++) if (!(q & s)) { const u = Y[q], v = Y[q | s]; Y[q] = u + v; Y[q | s] = u - v; }       // a Hadamard shuffle: every echo feeds all the others
    for (let q = 0; q < 8; q++) { D[q][P[q]] = Y[q] * 0.35355339 + (q % 2 ? r : l) * 0.5; if (++P[q] >= LEN[q]) P[q] = 0; }
  };
  if (ring) { const warm = Math.round(Math.min(rt * 2.2, 12) * SR); for (let i = -warm; i < 0; i++) { if (!(i % PART)) yield; go(((i % n) + n) % n, false); } }
  for (let i = 0; i < n; i++) { if (!(i % PART)) yield; go(i, true); } return out;
}

/* ---------- loudness, and a ceiling ---------- */
const KW = [[1.53512485958697, -2.69169618940638, 1.19839281085285, -1.69065929318241, 0.73248077421585], [1, -2, 1, -1.99004745483398, 0.99007225036621]];
// loudness as broadcasters measure it (LUFS), with the pauses left out. win: seconds per block; `most` gives the loudest block instead
export function loudness(b, { win = 0.4, most = false } = {}) {
  const ch = Array.isArray(b) ? b : b.L ? [b.L, b.R] : [b, b], w = Math.max(1, Math.round(win * SR)), hop = Math.max(1, w >> 2), n = ch[0].length, sq = new Float64Array(Math.ceil(n / hop));
  for (const c of ch) { const x = filt(c.slice(), KW); for (let i = 0; i < n; i++) sq[i / hop | 0] += x[i] * x[i]; }
  const e = []; for (let i = 0; i < sq.length; i++) { let s = 0; for (let k = 0; k < 4; k++) s += i + k < sq.length ? sq[i + k] : 0; if (i + 4 <= sq.length || i === 0) e.push(s / w); }
  const lk = (v) => -0.691 + 10 * Math.log10(v + 1e-12); if (most) return lk(Math.max(...e));
  const g1 = e.filter((v) => lk(v) > -70); if (!g1.length) return -99; const mean = (l) => l.reduce((s, v) => s + v, 0) / l.length, gate = lk(mean(g1)) - 10; return lk(mean(g1.filter((v) => lk(v) > gate)));
}
export const peak = (b) => { let m = 0; for (const c of Array.isArray(b) ? b : b.L ? [b.L, b.R] : [b]) for (let i = 0; i < c.length; i++) { const v = Math.abs(c[i]); if (v > m) m = v; } return m; };
// turn down only around the peaks, looking ahead, round the ring. Nothing gets past `top`
export function limit(b, top = 0.8) {
  const B = 64, n = b.n, m = Math.ceil(n / B), need = new Float32Array(m).fill(1);
  for (let i = 0; i < n; i++) { const v = Math.max(Math.abs(b.L[i]), Math.abs(b.R[i])); if (v > top) { const k = i / B | 0; if (top / v < need[k]) need[k] = top / v; } }
  if (need.every((v) => v === 1)) return b;
  const at = (a, i) => a[((i % m) + m) % m], W = 8, hold = need.map((_, i) => { let v = 1; for (let k = -W - 6; k <= W; k++) v = Math.min(v, at(need, i + k)); return v; }), g = hold.map((_, i) => { let s = 0; for (let k = -W + 1; k < W; k++) s += at(hold, i + k); return s / (2 * W - 1); });
  for (let i = 0; i < n; i++) { const u = i / B, k = u | 0, f = u - k, v = g[k] * (1 - f) + at(g, k + 1) * f; b.L[i] *= v; b.R[i] *= v; } return b;
}

/* ---------- one short sound ---------- */
// a line through [[seconds, value], ...], bending like an ear does (equal ratios), as samples
export function curve(pts, n) {
  if (typeof pts === 'number') return new Float32Array(n).fill(pts); const o = new Float32Array(n); let i = 0, v = pts[0][1];
  for (let k = 1; k < pts.length; k++) { const a = pts[k - 1], b = pts[k], from = Math.round(a[0] * SR), to = Math.round(b[0] * SR), q = (b[1] / a[1]) ** (1 / Math.max(1, to - from)); for (; i < Math.min(n, from); i++) o[i] = a[1]; v = a[1]; for (; i < Math.min(n, to); i++) { o[i] = v; v *= q; } }
  for (v = pts[pts.length - 1][1]; i < n; i++) o[i] = v; return o;
}
// rise, hold, die away: [attack, hold, decay] in seconds
export function envelope([a, h, d], n = Math.ceil((a + h + d) * SR)) { const o = new Float32Array(n), A = Math.max(1, a * SR), H = A + h * SR, k = Math.exp(-6.2 / Math.max(1, d * SR)), end = Math.min(200, n / 4); let v = 1; for (let i = 0; i < n; i++) { if (i < A) o[i] = i / A; else if (i < H) o[i] = 1; else { o[i] = v; v *= k; } if (n - i < end) o[i] *= (n - i) / end; } return o; }
const blep = (p, dt) => { if (p < dt) { const t = p / dt; return t + t - t * t - 1; } if (p > 1 - dt) { const t = (p - 1) / dt; return t * t + t + t + 1; } return 0; };
export const WAVES = {
  sine: (p) => Math.sin(TAU * p), saw: (p, dt) => 2 * p - 1 - blep(p, dt), tri: (p) => (p < 0.5 ? 4 * p - 1 : 3 - 4 * p),
  square: (p, dt) => (p < 0.5 ? 1 : -1) + blep(p, dt) - blep((p + 0.5) % 1, dt), pulse: (p, dt) => (p < 0.28 ? 1 : -1) + blep(p, dt) - blep((p + 0.72) % 1, dt) + 0.44,
};
// add an oscillator to x: f is hertz or samples of hertz
export function osc(x, wave, f, amp = 1, { from = 0, n = x.length - from, env = null, phase = 0, vib = null, fm = null } = {}) {
  const w = WAVES[wave], arr = typeof f !== 'number'; let p = phase % 1, q = 0; n = Math.min(n, x.length - from);
  for (let i = 0; i < n; i++) {
    let F = arr ? f[i] : f; if (vib) { const t = i / SR, g = vib[2] ? Math.min(1, Math.max(0, (t - vib[2]) / 0.3)) : 1; F *= 1 + vib[1] * g * Math.sin(TAU * vib[0] * t); }
    const dt = F / SR; let ph = p; if (fm) { q += dt * fm[0]; if (q >= 1) q -= Math.floor(q); ph = p + fm[1] * Math.exp(-i / SR / fm[2]) * Math.sin(TAU * q) / TAU; ph -= Math.floor(ph); }
    x[from + i] += w(ph, dt) * amp * (env ? env[i] : 1); p += dt; if (p >= 1) p -= 1;
  } return x;
}
// ringing parts, each a pure tone dying away: [[times the pitch, loudness, seconds to a third], ...]. Bells, bars, strings struck by hammers
export function modes(x, f, list, amp = 1, { from = 0, soft = 0.001, r = null } = {}) {
  const A = Math.max(1, soft * SR), n = x.length - from;
  for (const [k, a, tau] of list) { const F = f * k; if (F > 15000 || F < 15) continue; const w = TAU * F / SR, g = Math.exp(-1 / (tau * SR)), c = 2 * g * Math.cos(w), g2 = g * g, m = Math.min(n, Math.ceil(tau * 7.5 * SR)); let y1 = 0, y2 = -Math.sin(w) / g * a * amp; if (r) { const ph = r() * 0.6; y1 = Math.sin(ph) * a * amp; y2 = Math.sin(ph - w) / g * a * amp; } for (let i = 0; i < m; i++) { const y = c * y1 - g2 * y2; y2 = y1; y1 = y; x[from + i] += i < A ? y * i / A : y; } } return x;
}
export class Clip {
  constructor(sec, r) { this.r = r; this.x = new Float32Array(Math.ceil(sec * SR)); }
  // at: seconds. pts: hertz, or [[s, hertz], ...]. env: [attack, hold, decay]. o: { type, vib: [rate, depth, delay], fm: [ratio, index, decay] }
  tone(at, pts, env, amp = 1, { type = 'sine', ...o } = {}) { const n = Math.ceil((env[0] + env[1] + env[2]) * SR); osc(this.x, type, typeof pts === 'number' ? pts : curve(pts, n), amp, { from: Math.round(at * SR), n, env: envelope(env, n), phase: type === 'sine' ? 0 : this.r(), ...o }); return this; }
  // hiss through filters: ['lp' | 'hp' | 'bp', hertz or [[s, hertz], ...], Q]
  burst(at, env, amp, ...stages) { const n = Math.ceil((env[0] + env[1] + env[2]) * SR), x = white(n, this.r), e = envelope(env, n), from = Math.round(at * SR); for (const s of stages) typeof s[1] === 'number' ? filt(x, [s]) : sweep(x, curve(s[1], n), s[2] ?? 0.7, s[0]); for (let i = 0; i < n && from + i < this.x.length; i++) this.x[from + i] += x[i] * e[i] * amp; return this; }
  ring(at, f, list, amp = 1, soft = 0.001) { modes(this.x, f, list, amp, { from: Math.round(at * SR), soft, r: this.r }); return this; }
  // a throat: a buzz (or a rasp) through resonances that move. formants: [[pts, Q, loudness], ...]
  throat(at, pts, env, amp, formants, { breath = 0.05, rough = 0, vib = null, type = 'saw' } = {}) {
    const n = Math.ceil((env[0] + env[1] + env[2]) * SR), src = new Float32Array(n), e = envelope(env, n), w = white(n, this.r), f = curve(pts, n), from = Math.round(at * SR); if (rough) { let s = 0; for (let i = 0; i < n; i++) { s += (w[i] - s) * 0.004; f[i] *= 1 + s * rough * 6; } }
    osc(src, type, f, 1, { vib, phase: this.r() }); for (let i = 0; i < n; i++) src[i] = (src[i] * (1 - breath) + w[i] * breath) * e[i];
    for (const [p, Q, a] of formants) { const y = sweep(src.slice(), curve(p, n), Q, 'bp'); for (let i = 0; i < n && from + i < this.x.length; i++) this.x[from + i] += y[i] * a * amp; } return this;
  }
  filt(...stages) { filt(this.x, stages); return this; }
  put(x, at, g = 1) { const o = Math.round(at * SR); for (let i = 0; i < x.length && o + i < this.x.length; i++) this.x[o + i] += x[i] * g; return this; }
}
// samples as a WAV file (16 bit), for tests and for saving
export function wav(L, R) { const n = L.length, b = new DataView(new ArrayBuffer(44 + n * 4)), s = (o, t) => [...t].forEach((c, i) => b.setUint8(o + i, c.charCodeAt(0))); s(0, 'RIFF'); b.setUint32(4, 36 + n * 4, true); s(8, 'WAVEfmt '); b.setUint32(16, 16, true); b.setUint16(20, 1, true); b.setUint16(22, 2, true); b.setUint32(24, SR, true); b.setUint32(28, SR * 4, true); b.setUint16(32, 4, true); b.setUint16(34, 16, true); s(36, 'data'); b.setUint32(40, n * 4, true); for (let i = 0; i < n; i++) { b.setInt16(44 + i * 4, Math.round(Math.max(-1, Math.min(1, L[i])) * 32767), true); b.setInt16(46 + i * 4, Math.round(Math.max(-1, Math.min(1, R[i])) * 32767), true); } return new Uint8Array(b.buffer); }
