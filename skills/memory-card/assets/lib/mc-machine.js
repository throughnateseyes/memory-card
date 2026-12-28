// mc-machine.js: the sound belongs to the machine. The picture's console (stage.options.console) picks one of these, and mc-sound.js asks it three things:
// how the scene's own score is played (the band as it is, the band from short low-rate samples, or four chip channels), what happens to ambience,
// cues and voices (a crunchy sample channel, noise that follows the sea), and what the speaker does at the end (mono, a ceiling, a tiny speaker, an echo).
// Consoles that are not listed here (pixel, ps2, cube, dream, and any name this file has never heard of) are left exactly as they were.
// Nothing here is a real machine's music or a real game's tune: it is the scene's own score, played with an era's means.
import { SR, TAU, hz, dB, filt, Bus, reverb, loudness } from './mc-synth.js';

const FR = SR / 60, CPU = 1789773;                                   // chips change volume and pitch sixty times a second
const clamp = (v, a, b) => Math.max(a, Math.min(b, v)), near = (list, v) => list.reduce((a, b) => (Math.abs(Math.log(b / v)) < Math.abs(Math.log(a / v)) ? b : a));
const four = (f) => [['lp', f, 0.54], ['lp', f, 1.31]], fourUp = (f) => [['hp', f, 0.54], ['hp', f, 1.31]];   // steep: a ceiling, a floor
const TRI = Array.from({ length: 32 }, (_, i) => (i < 16 ? 15 - i : i - 16) / 7.5 - 1);                         // a triangle in sixteen steps
const WAVE = Array.from({ length: 32 }, (_, i) => { const a = TAU * (i + 0.5) / 32; return Math.round(7.5 + 6.6 * (0.62 * Math.sin(a) + 0.3 * Math.sin(2 * a) + 0.14 * Math.sin(3 * a) + 0.06 * Math.sin(4 * a))) / 7.5 - 1; });   // a coarse wave with some edge, so a bass is still heard on a speaker with no bass

/* ---------- the machines ---------- */
// music: 'chip' four channels | 'samples' the band from short low-rate samples | 'clean' the band without its 2001 grit | (nothing) the band as it is
// sample: what ambience, cues and voices are stored as (hertz, bits). all: the same, done to the whole mix. out: filters at the very end.
export const MACHINES = {
  '8bit': { music: 'chip', dry: true, mono: true, sample: { rate: 12000, bits: 5 }, out: [['hp', 60, 0.6], ['ls', 260, 0.7, -3.5], ...four(11500), ...four(12000)],
    chip: { pulse: (f) => CPU / (16 * (clamp(Math.round(CPU / (16 * f) - 1), 8, 2047) + 1)), low: (f) => CPU / (32 * (clamp(Math.round(CPU / (32 * f) - 1), 2, 2047) + 1)), table: TRI, floor: 36, duties: [0.125, 0.25, 0.5],
      rates: [4, 8, 16, 32, 64, 96, 128, 160, 202, 254, 380, 508, 762, 1016, 2034, 4068].map((p) => CPU / p), turn: 93, kick: [196, 131, 87, 65, 52], lead: 14, second: 8, mix: { pulse: 1, low: 0.62, noise: 0.85 } } },
  handheld: { music: 'chip', dry: true, mono: true, sample: { rate: 8000, bits: 5 }, out: [...fourUp(300), ['pk', 2100, 0.9, 5], ...four(6800), ...four(7400)],
    chip: { pulse: (f) => 131072 / (2048 - clamp(Math.round(2048 - 131072 / f), 0, 2047)), low: (f) => 65536 / (2048 - clamp(Math.round(2048 - 65536 / f), 0, 2047)), table: WAVE, floor: 43, up: 12, duties: [0.25, 0.5], steps: true,
      rates: [0.5, 1, 2, 3, 4, 5, 6, 7].flatMap((r) => Array.from({ length: 12 }, (_, s) => 524288 / r / 2 ** (s + 1))), turn: 93, kick: [392, 262, 175, 131], lead: 12, second: 7, soft: 0.75, mix: { pulse: 1, low: 0.85, noise: 0.65 } } },
  '16bit': { music: 'samples', sample: { rate: 16000, bits: 8 }, all: { rate: 32000, bits: 10 }, out: [['lp', 11000, 0.6], ...four(14500)], verb: 0.4, echo: [0.128, 0.42, 4, 0.34], per: 48, lo: 11000, hi: 32000, drums: 22000 },
  ps1: { all: { rate: 22050, bits: 8 }, out: four(7400) },
  n64: { all: { rate: 16000, bits: 8 }, out: four(5200), room: { rt: 1.9, size: 1.15, damp: 0.5, hi: 3600, lo: 200, wet: 0.17 } },
  hd: { music: 'clean' },
};
export const machineOf = (name) => (typeof name === 'string' && Object.hasOwn(MACHINES, name) ? MACHINES[name] : null);

/* ---------- sample memory: a lower rate held between its samples, and few bits ---------- */
export function crush(x, { rate = SR, bits = 0 } = {}, ring = false) {
  const n = x.length; if (rate < SR) { filt(x, four(rate * 0.45), ring); const step = rate / SR; let ph = 1, held = 0; for (let i = 0; i < n; i++) { ph += step; if (ph >= 1) { ph -= 1; held = x[i]; } x[i] = held; } }
  if (bits) { const q = 2 ** bits; for (let i = 0; i < n; i++) { const v = x[i], a = Math.round(Math.sqrt(Math.abs(v)) * q) / q; x[i] = v < 0 ? -a * a : a * a; } }       // grain that comes and goes with the sound, as in Bus.crunch
  return x;
}
// a cue or a voice (mono, or [left, right]) as this machine would have stored it. A copy: the caller's sound is left alone
export const stored = (x, K) => (K?.sample ? (Array.isArray(x) ? x.map((c) => crush(c.slice(), K.sample)) : crush(x.slice(), K.sample)) : x);

/* ---------- the end of the chain: what the machine's output and speaker do to everything. In place. short: a single cue, not a film ---------- */
function chain(bus, K, { ring = true, short = false } = {}) {
  if (!K || !(K.mono || K.all || K.room || K.out)) return []; const n = bus.n, loud = () => (short ? loudness(bus, { win: 0.1, most: true }) : loudness(bus)); let was = 0;
  return [() => { was = loud(); }, K.mono && (() => { for (let i = 0; i < n; i++) bus.L[i] = bus.R[i] = (bus.L[i] + bus.R[i]) / 2; }), K.all && (() => crush(bus.L, K.all, ring)), K.all && (() => crush(bus.R, K.all, ring)), K.room && (() => bus.add(reverb(bus, { ...K.room, ring }), K.room.wet)),
    K.out && (() => filt(bus.L, K.out, ring)), K.out && (() => filt(bus.R, K.out, ring)), () => { const g = was - loud(); if (was > -70 && Number.isFinite(g)) bus.gain(dB(clamp(g, -6, 6))); }].filter(Boolean);       // last: as loud as it was. A machine changes the colour, not the level
}
export function colour(bus, K, o) { for (const f of chain(bus, K, o)) f(); return bus; }
// the same in small steps with a breath between them (wait), so a long film does not hold up the picture
export async function colourSlowly(bus, K, wait, o) { for (const f of chain(bus, K, o)) { f(); await wait(); } return bus; }

/* ---------- 16-bit: every note is a short sample kept at a low rate and played faster or slower, through a soft four-point curve ---------- */
const one = (x) => { if (!Array.isArray(x)) return x; const o = new Float32Array(x[0].length); for (let i = 0; i < o.length; i++) o[i] = (x[0][i] + x[1][i]) / 2; return o; };
function replay(x, fs, k) {
  filt(x, four(fs * 0.42)); const st = SR / fs, L = Math.floor(x.length / st), s = new Float32Array(L + 3); for (let i = 0; i < L; i++) { const u = i * st, j = u | 0, f = u - j; s[i + 1] = x[j] * (1 - f) + (x[j + 1] ?? 0) * f; }
  const step = k / st, n = Math.max(1, Math.floor((L - 1) / step)), o = new Float32Array(n);
  for (let i = 0; i < n; i++) { const u = i * step, j = u | 0, t = u - j, t2 = t * t, t3 = t2 * t; o[i] = (s[j] * (1 - 3 * t + 3 * t2 - t3) + s[j + 1] * (3 * t3 - 6 * t2 + 4) + s[j + 2] * (-3 * t3 + 3 * t2 + 3 * t + 1) + s[j + 3] * t3) / 6; }
  return o;
}
// for perform({ via }): one sample an octave, moved up to a tritone either way; drums at one rate
export const sampler = (K) => (name, m, sec, q, r, make) => {
  if (m == null) return replay(one(make(r, q)), K.drums, 1);
  const ref = 12 * Math.round(m / 12), k = 2 ** ((m - ref) / 12); return replay(one(make(hz(ref), sec * k, q, r)), clamp(hz(ref) * K.per, K.lo, K.hi), k);
};

/* ---------- chips ---------- */
// how each of the band's instruments is spoken by a pulse wave: [how much of the wave is up, frames to die away (0: it holds), frames to rise]
const TIMBRE = { nylon: [0.125, 16], guitar: [0.125, 11], harp: [0.25, 22], pizz: [0.125, 6], marimba: [0.5, 9], vibes: [0.5, 30], musicbox: [0.25, 18], bell: [0.25, 34], piano: [0.25, 24], rhodes: [0.5, 22],
  flute: [0.5, 0, 2], clarinet: [0.5, 0, 1], lead: [0.25, 0, 1], strings: [0.25, 0, 4], choir: [0.5, 0, 4], glass: [0.5, 0, 5], air: [0.25, 0, 5], warm: [0.5, 0, 4] };
// drums on the noise channel: [hertz the noise is clocked at, loudness of 15, frames to die away, 1: the short buzzing loop, tuned to this pitch]. low: the bass channel drops under it
const DRUM = { kick: [1760, 9, 2], thud: [1760, 6, 2], timp: [880, 5, 6], snare: [8800, 13, 8], clap: [14000, 11, 6], rim: [18600, 8, 2], brush: [9400, 5, 11], hat: [56000, 6, 2], shaker: [28000, 4, 3], open: [56000, 6, 14], ride: [112000, 4, 16], crash: [28000, 10, 36],
  conga: [200, 7, 4, 1], tumba: [150, 7, 5, 1], block: [600, 6, 2, 1], triangle: [4800, 4, 12, 1] };
const FIRST = { snare: 5, clap: 5, kick: 4, thud: 4, crash: 4, timp: 3, open: 3, rim: 3, conga: 3, tumba: 3, block: 3, brush: 2, ride: 2, hat: 1, shaker: 1, triangle: 1 }, LOW = { kick: 1, thud: 1, timp: 1 };
const blep = (p, dt) => { if (p < dt) { const t = p / dt; return t + t - t * t - 1; } if (p > 1 - dt) { const t = (p - 1) / dt; return t * t + t + t + 1; } return 0; };

// one note on one channel, written round the ring. o: { f(frame) hertz, vol(frame) 0 to 15, duty(frame) | table, gain }
function tone(x, at, sec, o) {
  const n = x.length, N = Math.max(1, Math.round(sec * SR)), T = N + 200; let j = ((Math.round(at * SR) % n) + n) % n, p = 0, a = 0, g = 0, dt = 0, d = 0.5;
  for (let i = 0; i < T; i++, j++) {
    if (j >= n) j -= n; if (i % FR === 0 && i < N) { const k = i / FR; g = o.vol(k) / 15; dt = o.f(k) / SR; if (o.duty) d = o.duty(k); } if (i === N) g = 0;
    a += (g - a) * 0.03;                                                                                                  // a step, but not a click
    x[j] += (o.table ? o.table[(p * 32) | 0] : (p < d ? 1 : -1) + blep(p, dt) - blep((p - d + 1) % 1, dt) - (2 * d - 1)) * a * o.gain; p += dt; if (p >= 1) p -= 1;
  }
}
// noise: a shift register clocked at `rate`. st carries the register from hit to hit, as the chip does
function hiss(x, at, sec, o, st) {
  const n = x.length, N = Math.max(1, Math.round(sec * SR)), T = N + 200, step = o.rate / SR, tap = o.short ? 6 : 1; let j = ((Math.round(at * SR) % n) + n) % n, a = 0, g = 0;
  for (let i = 0; i < T; i++, j++) {
    if (j >= n) j -= n; if (i % FR === 0 && i < N) g = o.vol(i / FR) / 15; if (i === N) g = 0; a += (g - a) * 0.03;
    st.ph += step; while (st.ph >= 1) { st.ph -= 1; const b = (st.l ^ (st.l >> tap)) & 1; st.l = (st.l >> 1) | (b << 14); st.v = st.l & 1 ? 1 : -1; } x[j] += st.v * a * o.gain;
  }
}

// arrange(S, E, K): the band's notes (E, from perform({ tap })) shared out over four channels. What does not fit is dropped or becomes an arpeggio.
// Returns { lead, second, low, noise } with times in seconds: notes are { at, sec, m | notes, in, v, kind }
export function arrange(S, E, K) {
  const M = S.M, C = K.chip, total = S.bars * S.steps, st = S.len / total, sw = M.swing ?? 0, T = (s) => (s + (Math.floor(s) % 2 ? sw : 0)) * st, main = M.parts.length;
  // one at a time: a note ends where the next begins, and the last one where the first comes round again
  const mono = (list) => { const o = []; for (const e of [...list].sort((a, b) => a.s - b.s || b.m - a.m)) { const p = o[o.length - 1]; if (p && e.s < p.s + 0.01) continue; if (p && p.s + p.d > e.s) p.d = e.s - p.s; o.push({ ...e }); } if (o.length) { const z = o[o.length - 1]; z.d = Math.min(z.d, total + o[0].s - z.s); } return o; };
  const lead = mono(E.filter((e) => e.i === main && e.m != null));
  const bassPart = M.parts.findIndex((p) => p.play === 'bass'), low = mono(bassPart < 0 ? S.chords.map((c) => ({ s: c.at, d: c.n, m: c.low, v: 0.7, in: 'warm' })) : E.filter((e) => e.i === bassPart));
  for (const e of low) { e.m += C.up ?? 0; while (e.m < C.floor) e.m += 12; }
  // the second pulse: an arpeggio part as written, else chords chopped small, else long chords spread out. Whoever comes first keeps the channel
  const H = [], rank = { arp: 0, comp: 1, pad: 2 };
  for (const [i, P] of M.parts.map((p, i) => [i, p]).filter(([, p]) => p.play in rank).sort((a, b) => rank[a[1].play] - rank[b[1].play])) {
    const G = new Map(); for (const e of E) if (e.i === i) { const g = G.get(e.s) ?? { s: e.s, d: 0, notes: [], in: e.in, v: e.v, kind: P.play }; g.d = Math.max(g.d, e.d); if (!g.notes.includes(e.m)) g.notes.push(e.m); G.set(e.s, g); }
    for (const g of mono([...G.values()].map((g) => ({ ...g, m: 0 })))) {
      let a = g.s, b = g.s + g.d, ok = true; for (const h of H) { if (h.s <= a + 0.01 && h.s + h.d > a + 0.01) { if (g.kind === 'pad') a = h.s + h.d; else ok = false; } } for (const h of H) if (h.s > a && h.s < b) b = h.s;
      if (ok && b - a >= 1) H.push({ ...g, s: a, d: b - a, notes: g.notes.sort((p, q) => p - q) });
    }
  }
  H.sort((a, b) => a.s - b.s); const second = [], step = near([1, 2, 4], 0.21 / st);
  for (const g of H) {
    if (g.kind === 'pad' && g.notes.length > 1) { const N = g.notes.slice(-4), pat = [...N.keys(), ...[...N.keys()].slice(1, -1).reverse()]; for (let k = 0; k * step < g.d - 0.5; k++) second.push({ s: g.s + k * step, d: Math.min(step, g.d - k * step), m: N[pat[k % pat.length]], in: 'harp', v: g.v, kind: 'spread' }); }
    else if (g.notes.length > 1) second.push({ ...g, notes: g.notes.slice(-3), kind: 'chop' }); else second.push({ ...g, m: g.notes[0], notes: null, kind: 'note' });
  }
  if (!second.length) for (const e of lead) second.push({ ...e, s: e.s + 0.17 / st, v: e.v * 0.5, kind: 'echo' });       // nobody to play chords: the tune again, a moment later and softer
  second.sort((a, b) => a.s - b.s); for (let i = second.length - 1; i > 0; i--) { const p = second[i - 1], e = second[i]; if (e.s < p.s + 0.01) second.splice(i, 1); else if (p.s + p.d > e.s) p.d = e.s - p.s; }                  // one channel: one thing at a time
  const hits = []; for (const e of [...E.filter((q) => q.drum && DRUM[q.drum])].sort((a, b) => a.s - b.s || FIRST[b.drum] - FIRST[a.drum])) { const p = hits[hits.length - 1]; if (p && e.s < p.s + 0.01) { if (LOW[e.drum] && !p.low) p.low = e.drum; continue; } hits.push({ ...e, low: LOW[e.drum] ? e.drum : null }); }
  const sec = (l) => l.map((e) => ({ ...e, at: T(e.s), sec: Math.max(0.02, e.d * st) }));
  return { lead: sec(lead), second: sec(second), low: sec(low), noise: hits.map((e, i) => ({ ...e, at: T(e.s), sec: Math.min(DRUM[e.drum][2] / 60, hits[i + 1] ? T(hits[i + 1].s) - T(e.s) : 9) })), len: S.len };
}
// how many channels sound at once, forty times a second: [most, mean]
export function sounding(ch) { const n = Math.ceil(ch.len * 40), c = new Uint8Array(n); for (const l of [ch.lead, ch.second, ch.low, ch.noise]) { const on = new Uint8Array(n); for (const e of l) for (let k = Math.floor(e.at * 40); k < (e.at + e.sec) * 40; k++) on[k % n] = 1; for (let k = 0; k < n; k++) c[k] += on[k]; } return [Math.max(...c), c.reduce((a, b) => a + b, 0) / n]; }

// chipMusic(S, E, n, K): the score on two pulses, a bass channel and noise => a Bus, mono, as loud as the band would have been. only: one channel at its own level, 'lead' | 'second' | 'low' | 'noise' (tests)
export async function chipMusic(S, E, n, K, wait = () => {}, only = null) {
  const C = K.chip, ch = arrange(S, E, K); if (only) for (const c of ['lead', 'second', 'low', 'noise']) if (c !== only && !(c === 'noise' && only === 'low')) ch[c] = []; const k = (n / SR) / S.len, x = new Float32Array(n), soft = C.soft ?? 1;
  const env = (name, top, frames) => {
    const [duty, tau = 0, rise = 1] = TIMBRE[name] ?? [0.25, 0, 1], d = near(C.duties, duty), thin = near(C.duties, duty / 2);
    return tau ? { vol: (f) => Math.max(Math.min(2, top), Math.round(top * Math.exp(-f / tau))), duty: (f) => (f < 2 ? thin : d), vib: 0 }
      : { vol: (f) => Math.round(top * Math.min(1, (f + 1) / (rise * (C.soft ? 1.5 : 1))) * (f < rise + 3 ? 1 : 0.84) * clamp((frames - f) / 3, 0.34, 1)), duty: () => d, vib: frames > 26 ? 14 : 0 };
  };
  const pulse = (e, top) => {
    const frames = Math.ceil(e.sec * k * 60), v = Math.round(clamp(top * (0.45 + 0.75 * e.v), 2, 15)), f0 = hz(clamp(e.m ?? 60, 33, 100));
    if (e.kind === 'chop') { const F = e.notes.map((m) => C.pulse(hz(clamp(m, 33, 100)))), q = env(TIMBRE[e.in]?.[1] ? e.in : 'rhodes', v, frames); return tone(x, e.at * k, e.sec * k, { f: (f) => F[Math.floor(f / 3) % F.length], vol: q.vol, duty: q.duty, gain: C.mix.pulse }); }   // a chord on one channel: its notes in turn, twenty a second
    const q = env(e.in, v, frames); tone(x, e.at * k, e.sec * k, { f: (f) => C.pulse(f0 * (q.vib && f > q.vib ? 1 + 0.0055 * Math.min(1, (f - q.vib) / 10) * Math.sin(TAU * 5.8 * f / 60) : 1)), vol: q.vol, duty: q.duty, gain: C.mix.pulse });
  };
  for (const e of ch.lead) pulse(e, C.lead); await wait(); for (const e of ch.second) pulse(e, e.kind === 'echo' ? C.second * 0.8 : C.second); await wait();
  // the bass channel has one loudness (or three coarse ones), and steps aside for five frames when a drum needs its thump
  const W = C.kick.length / 60, drops = ch.noise.filter((h) => h.low).map((h) => ({ at: h.at, drum: h.low, v: h.v })), parts = [];
  for (const e of ch.low) { let a = e.at, b = e.at + e.sec; for (const d of drops) { if (d.at + W <= a || d.at >= b) continue; if (d.at > a + 0.02) parts.push({ ...e, at: a, sec: d.at - a }); a = d.at + W; } if (b - a > 0.02) parts.push({ ...e, at: a, sec: b - a }); }
  const lv = (v) => (C.steps ? (v > 0.55 ? 15 : 7.5) : 15);
  for (const e of parts) { const f = C.low(hz(e.m)); tone(x, e.at * k, e.sec * k, { f: () => f, vol: () => lv(e.v), table: C.table, gain: C.mix.low }); }
  for (const d of drops) { const K2 = d.drum === 'timp' ? C.kick.map((f) => f * 0.56) : C.kick; tone(x, d.at * k, W * k, { f: (f) => C.low(K2[Math.min(f, K2.length - 1)]), vol: () => (d.drum === 'thud' && C.steps ? 7.5 : 15), table: C.table, gain: C.mix.low * (d.drum === 'kick' ? 1 : 0.8) }); } await wait();
  const reg = { l: 1, ph: 0, v: 1 }; if (only !== 'low') for (const h of ch.noise) { const [f, top, dec, short] = DRUM[h.drum], v = top * (0.4 + 0.6 * h.v) * soft; hiss(x, h.at * k, h.sec * k, { rate: near(C.rates, short ? f * C.turn : f), short, vol: (q) => Math.round(v * Math.max(0, 1 - q / dec)), gain: C.mix.noise }, reg); } await wait();
  const out = new Bus(n); out.L.set(x); out.R.set(x); if (only) return out; const g = dB((S.M.lufs ?? -17) - loudness(out)); if (Number.isFinite(g)) out.gain(g); return out;
}

// the weather on a chip: noise that follows how loud the sea, the rain or the crickets are, sixty times a second in sixteen steps of loudness. Four noises, clocked slow for
// the rumble and fast for the hiss (a liberty: the chips had one), over what is left of the real thing after a few bits of sample memory. A => a new Bus, mono, as loud as A was
export async function noiseBed(A, K, wait = () => {}) {
  const n = A.n, C = K.chip, m = new Float32Array(n), out = new Bus(n), was = loudness(A); if (was < -80) return out; for (let i = 0; i < n; i++) m[i] = (A.L[i] + A.R[i]) / 2;
  const F = Math.ceil(n / FR), x = out.L, edge = [250, 1200, 5000], bands = [0, 1, 2, 3].map((q) => filt(m.slice(), [...(q ? fourUp(edge[q - 1]) : []), ...(q < 3 ? four(edge[q]) : [])], true));
  const env = (y) => { const e = new Float32Array(F); for (let f = 0; f < F; f++) { let s = 0, c = 0; for (let i = f * FR; i < Math.min(n, (f + 1) * FR); i++, c++) s += y[i] * y[i]; e[f] = Math.sqrt(s / Math.max(1, c)); } return e.map((_, f) => (e[(f + F - 1) % F] + 2 * e[f] + e[(f + 1) % F]) / 4); };
  const E = bands.map(env), top = E.flatMap((e) => [...e]).sort((a, b) => a - b)[Math.floor(F * E.length * 0.985)] || 1e-9, lvl = (v) => Math.round(15 * Math.min(1, v / top)) / 15 * top;
  const KEEP = [[['lp', 500]], [['lp', 2400]], [['hp', 600], ['lp', 10000]], [['hp', 2500]]];                              // each noise kept to its own part of the range, so a rumble stays a rumble
  for (const [q, e] of E.entries()) { await wait(); let l = 1 + q * 977, ph = 0, v = 1, g = lvl(e[F - 1]), a = g, pw = 0, ew = 0; const step = near(C.rates, [440, 1760, 8900, 56000][q]) / SR, y = new Float32Array(n); for (let i = 0; i < n; i++) { if (i % FR === 0) g = lvl(e[i / FR]); a += (g - a) * 0.01; ph += step; while (ph >= 1) { ph -= 1; const b = (l ^ (l >> 1)) & 1; l = (l >> 1) | (b << 14); v = l & 1 ? 1 : -1; } y[i] = v * a; ew += a * a; }
    filt(y, KEEP[q], true); for (let i = 0; i < n; i++) pw += y[i] * y[i]; const k = pw > 0 ? Math.sqrt(ew / pw) : 0; for (let i = 0; i < n; i++) x[i] += y[i] * k; }
  await wait();
  crush(m, K.sample, true); for (let i = 0; i < n; i++) x[i] += m[i] * 0.5; out.R.set(x); const g = was - loudness(out); if (Number.isFinite(g)) out.gain(dB(clamp(g, -12, 12))); return out;
}
// ambience for the machines that keep everything as samples: the same bed out of sample memory. A copy
export async function storedBed(A, K, wait = () => {}) { const out = new Bus(A.n); out.L.set(A.L); out.R.set(A.R); if (K.sample) { const was = loudness(A); await wait(); crush(out.L, K.sample, true); await wait(); crush(out.R, K.sample, true); await wait(); const g = was - loudness(out); if (was > -80 && Number.isFinite(g)) out.gain(dB(clamp(g, -6, 6))); } return out; }
