// mc-voice.js: how people talk in a memory card world. Never words, never a recording: either soft blips, one a syllable, tuned to the music, or a
// babble, a made-up language spoken by a small throat worked out sample by sample. The text gives the syllables, their weight and the tune of the sentence.
import { SR, TAU, rng, filt, osc, modes, envelope, white } from './mc-synth.js';

// pitch: hertz. size: 1 a grown-up's mouth, 1.3 a child's, 0.8 something big. air: breath. shake: an old voice. lilt: how far it sings
export const VOICES = {
  girl: { pitch: 268, size: 1.2, lilt: 1.15, air: 0.12 }, boy: { pitch: 232, size: 1.16, lilt: 1, air: 0.1 }, child: { pitch: 330, size: 1.34, lilt: 1.25, air: 0.12 }, woman: { pitch: 208, size: 1.1, lilt: 1, air: 0.14 }, man: { pitch: 122, size: 0.96, lilt: 0.8, air: 0.1 },
  old: { pitch: 168, size: 1.02, lilt: 0.9, air: 0.24, shake: 0.02 }, big: { pitch: 84, size: 0.8, lilt: 0.6, air: 0.14 }, spirit: { pitch: 300, size: 1.15, lilt: 0.7, air: 0.5, shake: 0.012 }, tiny: { pitch: 470, size: 1.5, lilt: 1.4, air: 0.08 },
};
export const STYLES = ['blip', 'babble', 'mumble', 'chime', 'robot'];
const F = { a: [760, 1250, 2600], e: [500, 1850, 2550], i: [310, 2250, 2950], o: [480, 880, 2450], u: [340, 900, 2300] };
const C = { m: [270, 1000, 1, 0], n: [280, 1500, 1, 0], l: [360, 1200, 0.75, 0], r: [400, 1250, 0.7, 0], w: [310, 750, 0.7, 0], y: [290, 2150, 0.7, 0], b: [260, 850, 0.12, 0.1, 900], d: [300, 1600, 0.12, 0.14, 3300], g: [290, 1800, 0.12, 0.12, 1900], p: [300, 850, 0, 0.18, 1100], t: [300, 1650, 0, 0.12, 3400], k: [300, 1800, 0, 0.12, 2000], s: [300, 1700, 0, 0.13, 5200], h: [500, 1500, 0.1, 0.12, 1500], f: [300, 1200, 0, 0.08, 3400], v: [280, 1100, 0.5, 0.05, 3000], z: [290, 1700, 0.5, 0.08, 4800] };
const SOFT = { c: 'k', q: 'k', x: 's', j: 'd' };

// charTimes(text, seconds): when each letter appears if the typewriter runs evenly. A text box with its own timing passes its own list as `times`.
export const charTimes = (text, seconds) => { const c = [...text]; return c.map((_, i) => seconds * i / Math.max(1, c.length)); };
// syllables(text, times): [{ at, n, on, vowel, first, last, end }]: where each starts in seconds, how long, its opening sound, and how its sentence ends
export function syllables(text, seconds, times = charTimes(text, seconds)) {
  const ch = [...text.toLowerCase()], out = [], isV = (c) => 'aeiouyáéíóúäöüあいうえお'.includes(c), isL = (c) => c && /\p{L}|\p{N}/u.test(c); let i = 0, fresh = true, line = [];
  const close = (mark, j) => { if (line.length) { line[line.length - 1].last = true; line.forEach((s, k) => { s.end = mark; s.u = line.length > 1 ? k / (line.length - 1) : 1; }); line = []; } };
  while (i < ch.length) {
    if (!isL(ch[i])) { if ('.!?…,;:。！？、\n'.includes(ch[i])) close({ '！': '!', '？': '?' }[ch[i]] ?? ch[i], i); fresh = true; i++; continue; }
    const s = i, latin = /[a-zà-ÿ0-9]/.test(ch[i]); if (!latin) i++; else { while (isL(ch[i]) && !isV(ch[i])) i++; while (isL(ch[i]) && isV(ch[i])) i++; let k = i; while (isL(ch[k]) && !isV(ch[k])) k++; if (!isL(ch[k]) || k - i > 1) i = isL(ch[k]) ? i + 1 : k; if (!fresh && !isL(ch[i]) && /^[^aeiouy]?e$/.test(ch.slice(s, i).join(''))) continue; }      // consonants, vowels, a tail if the word ends or two consonants meet; a silent e is silent
    const word = ch.slice(s, i).join(''), v = [...word].find((c) => 'aeiou'.includes(c)) ?? 'aeiou'[ch[s].codePointAt(0) % 5], c0 = SOFT[word[0]] ?? word[0], syl = { at: times[s] ?? 0, until: times[i] ?? seconds, on: C[c0] ? c0 : null, vowel: v, first: fresh, last: false, end: '.', u: 0 };
    out.push(syl); line.push(syl); fresh = false;
  }
  close('.', ch.length); return out;
}
// the tune of a sentence, as a step of semitones: it starts up, drifts down, lifts for a question
const tune = (s, v, r) => { const up = s.first ? 2 + r() * 2 : r() * 2.4 - 1.2; let p = (up + 2.2 - 4 * s.u) * v.lilt; if (s.last) p = s.end === '?' ? 5 * v.lilt : s.end === '!' ? 2.5 * v.lilt : s.end === ',' || s.end === '…' ? 0.5 : -4 * v.lilt; else if (s.end === '!') p += 1.5; return p; };

// speak(text, seconds, { voice, style, pitch, times, scale, tonic }) => mono samples, a little longer than `seconds`. Pure: the same line always sounds the same.
export function speak(text, seconds, { voice = 'girl', style = 'blip', pitch = 1, times, scale = [0, 2, 4, 7, 9], tonic = 0 } = {}) {
  const V = typeof voice === 'string' ? VOICES[voice] : { ...VOICES.girl, ...voice }; if (!V) throw new Error(`memory card: no voice "${voice}". Voices: ${Object.keys(VOICES).join(', ')}`); if (!STYLES.includes(style)) throw new Error(`memory card: no voice style "${style}". Styles: ${STYLES.join(', ')}`);
  const r = rng('say ' + text), S = syllables(text, seconds, times), out = new Float32Array(Math.ceil((seconds + 0.35) * SR)), base = 69 + 12 * Math.log2(V.pitch * pitch / 440);
  const inKey = (m) => { let b = Math.round(m), e = 99; for (let q = Math.floor(m) - 3; q <= m + 3; q++) if (scale.includes((((q - tonic) % 12) + 12) % 12) && Math.abs(q - m) < e) { e = Math.abs(q - m); b = q; } return b; };
  if (style === 'babble' || style === 'mumble') return babble(S, seconds, V, base, style === 'mumble', r, out);
  let last = -1; for (const s of S) {
    if (s.at - last < 0.055) continue; last = s.at;                                                                                                                       // fast text: skip a blip, do not machine-gun
    const m = inKey(base + 5 + tune(s, V, r) * 1.3), f = 440 * 2 ** ((m - 69) / 12), at = Math.round(s.at * SR), v = (s.first ? 1 : 0.72) * (s.last ? 0.9 : 1);
    if (style === 'chime') modes(out, f * 2, [[1, 0.6, 0.11], [2.76, 0.14, 0.05], [5.4, 0.05, 0.015]], v, { from: at, soft: 0.002 });
    else { const n = Math.ceil((style === 'robot' ? 0.06 : 0.085) * SR), e = envelope(style === 'robot' ? [0.002, 0.04, 0.012] : [0.004, 0.014, 0.062], n), x = new Float32Array(n), w = F[s.vowel]; osc(x, style === 'robot' ? 'square' : 'tri', f, 0.7); if (style === 'blip') osc(x, 'saw', f, 0.35); filt(x, style === 'robot' ? [['lp', 2600]] : [['pk', w[0] * V.size, 2, 7], ['pk', w[1] * V.size, 3, 5], ['lp', 3000]]); for (let i = 0; i < n && at + i < out.length; i++) out[at + i] += x[i] * e[i] * v; }
  }
  return level(out);
}
function babble(S, seconds, V, base, mumble, r, out) {
  const n = out.length, st = [0, 0, 0, 0, 0, 0, 0, 0], co = new Float64Array(12), B = 32; let k = 0, ph = 0, pitch = 0, amp = 0, hiss = 0, tilt = 0, lp = 0, f = [500, 1500, 2500], nb = 3000;
  const set = (i, F0, bw) => { const c = -Math.exp(-TAU * bw / SR), b = 2 * Math.exp(-Math.PI * bw / SR) * Math.cos(TAU * Math.min(F0, 9000) / SR); co[i * 3] = 1 - b - c; co[i * 3 + 1] = b; co[i * 3 + 2] = c; }, run = (i, x) => { const y = co[i * 3] * x + co[i * 3 + 1] * st[i * 2] + co[i * 3 + 2] * st[i * 2 + 1]; st[i * 2 + 1] = st[i * 2]; st[i * 2] = y; return y; };
  const P = S.map((s) => base + tune(s, V, r)), noise = white(n, r); let ta = 0, th = 0, aim = base, tf = f; pitch = P[0] ?? base; const q = (sec) => 1 - Math.exp(-B / SR / sec);
  for (let i = 0; i < n; i++) {
    if (i % B === 0) {
      const t = i / SR; while (k < S.length - 1 && t >= S[k + 1].at) k++; const s = S[k], on = s && t >= s.at;
      const next = S[k + 1]?.at ?? s?.at + 0.3, len = s ? Math.min(0.26, Math.max(0.07, next - s.at)) * (s.last ? 1.25 : 1) : 1, u = on ? (t - s.at) / len : 2, c = s && C[s.on], cons = c ? Math.min(0.055, len * 0.35) / len : 0;
      if (!on || u > 1) { ta = 0; th = 0; } else if (u < cons) { ta = c[2] * 0.8; th = c[3] * (c[2] < 0.2 && u < cons * 0.5 ? 0 : 1); tf = [c[0], c[1], 2450]; nb = c[4] ?? 3000; } else { const w = (u - cons) / (1 - cons); ta = (s.first ? 1 : 0.82) * (1 - 0.35 * w) * (w > 0.8 ? (1 - w) / 0.2 : 1); th = 0; tf = F[s.vowel]; }
      if (on && s) aim = P[k] + (s.last ? (s.end === '?' ? 4 : s.end === '!' ? -1 : -3) * Math.min(1, u) * V.lilt : -0.7 * Math.min(1, u)); pitch += (aim - pitch) * q(0.028); amp += (ta - amp) * q(0.009); hiss += (th - hiss) * q(0.004);
      for (let j = 0; j < 3; j++) { f[j] += (tf[j] * V.size * (mumble ? 0.8 : 1) - f[j]) * q(0.02); set(j, f[j], [90, 120, 190][j] * V.size); } set(3, nb, nb * 0.4);
    }
    const hzv = 440 * 2 ** ((pitch - 69) / 12) * (1 + (V.shake ?? 0) * Math.sin(TAU * 5.3 * i / SR) + 0.004 * Math.sin(TAU * 4.1 * i / SR)); ph += hzv / SR; if (ph >= 1) ph -= 1;
    let g = ph < 0.44 ? Math.sin(Math.PI * ph / 0.44) : ph < 0.62 ? -Math.sin(Math.PI * (ph - 0.44) / 0.18) * 1.6 : 0; tilt += (g - tilt) * 0.32; const w = noise[i], src = (tilt * (1 - V.air) + w * V.air * (ph < 0.6 ? 0.5 : 0.15)) * amp;
    const y = run(2, run(1, run(0, src))) + src * 0.04 + run(3, w * hiss) * (mumble ? 0.2 : 1.1); lp += (y - lp) * (mumble ? 0.12 : 0.55); out[i] = lp;
  }
  return level(filt(out, [['hp', 95]]));
}
// even loudness for the sounding parts, a soft ceiling, clean ends
function level(x) { const W = 960, p = []; let pk = 1e-6; for (let i = 0; i + W <= x.length; i += W) { let s = 0; for (let j = i; j < i + W; j++) { s += x[j] * x[j]; pk = Math.max(pk, Math.abs(x[j])); } p.push(s / W); } const top = Math.max(...p, 1e-12), on = p.filter((v) => v > top * 0.08), g = Math.min(0.16 / Math.sqrt(on.reduce((a, b) => a + b, 0) / Math.max(1, on.length)), 1.2 / pk); for (let i = 0; i < x.length; i++) x[i] = Math.tanh(x[i] * g) * Math.min(1, i / 60, (x.length - i) / 400); return x; }
