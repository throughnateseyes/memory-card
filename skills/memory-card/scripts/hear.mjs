// Check the sound without ears.
//   node hear.mjs <project>                        the score, the ambiences and when they play, everything timed, loudness by the second, and the numbers below. Writes <project>/frames/sound.wav
//   node hear.mjs <project> --machines             the same film on every machine, side by side: clean (how pixel, ps2, cube and dream sound), then 8bit, handheld, 16bit, ps1, n64, hd
//   node hear.mjs <project> --machine 8bit,n64     only these (clean is always measured first, to compare with)
//   ... --picture                                  also ONE picture, frames/sound-machines.jpg: what each one looks like, low notes at the bottom, time left to right. Open it.
// With machines it writes frames/sound-NAME.wav for each. For every machine: loudness (LUFS) and how far that is from clean, the highest peak, how the energy is shared
// between low and high, where the top is, how wide the stereo is, and how many notes of music sound at once.
import fs from 'node:fs';
import path from 'node:path';
import { launch, ready } from './chrome.mjs';
import { serve } from './serve.mjs';
const args = process.argv.slice(2), flag = (k) => { const i = args.indexOf('--' + k); return i < 0 ? null : args[i + 1] && !args[i + 1].startsWith('--') ? args[i + 1] : true; };
const dir = args.find((a, i) => !a.startsWith('--') && !(i && ['--machine'].includes(args[i - 1]))); if (!dir || !fs.existsSync(path.join(dir, 'scene.js'))) { console.error('usage: node hear.mjs <project> [--machines | --machine 8bit,handheld] [--picture]'); process.exit(2); }

// runs in the page. name: 'scene' (as the scene is set), 'clean' (no machine), or a machine. Returns numbers, and leaves the samples on window.__w and a picture strip on window.__pics
async function measure(name, picture) {
  const X = window.__mc.sound; X.machine = name === 'scene' ? true : name === 'clean' ? false : name; const b = await X.buffer(), { loudness, peak, wav } = await import('./lib/mc-synth.js'), sr = b.sampleRate, L = b.getChannelData(0), R = b.getChannelData(1), n = L.length;
  const lufs = (from, to) => +loudness([L.slice(from, to), R.slice(from, to)]).toFixed(1), o = { name, machine: X.machine, lufs: lufs(0, n), seconds: Array.from({ length: Math.floor(b.duration) }, (_, i) => lufs(i * sr, (i + 1) * sr)), peak: +peak([L, R]).toFixed(3) };
  let mid = 0, side = 0; const m = new Float32Array(n); for (let i = 0; i < n; i++) { m[i] = (L[i] + R[i]) / 2; mid += m[i] * m[i]; side += ((L[i] - R[i]) / 2) ** 2; } o.width = Math.round(100 * Math.sqrt(side / (mid + 1e-20)));
  // a small FFT, and the long-term spectrum from it
  const N = 2048, rev = new Uint32Array(N), cs = new Float64Array(N / 2), sn = new Float64Array(N / 2), win = new Float64Array(N); for (let i = 0; i < N; i++) { let r = 0; for (let k = 0; k < 11; k++) r |= ((i >> k) & 1) << (10 - k); rev[i] = r; win[i] = 0.5 - 0.5 * Math.cos(2 * Math.PI * i / N); if (i < N / 2) { cs[i] = Math.cos(2 * Math.PI * i / N); sn[i] = Math.sin(2 * Math.PI * i / N); } }
  const re = new Float64Array(N), im = new Float64Array(N), power = (at, out) => { for (let i = 0; i < N; i++) { re[rev[i]] = (m[at + i] ?? 0) * win[i]; im[rev[i]] = 0; } for (let s = 2; s <= N; s <<= 1) { const h = s >> 1, q = N / s; for (let i = 0; i < N; i += s) for (let k = 0; k < h; k++) { const c = cs[k * q], d = -sn[k * q], a = i + k, e = a + h, x = re[e] * c - im[e] * d, y = re[e] * d + im[e] * c; re[e] = re[a] - x; im[e] = im[a] - y; re[a] += x; im[a] += y; } } for (let i = 0; i < N / 2; i++) out[i] = re[i] * re[i] + im[i] * im[i]; return out; };
  const sum = new Float64Array(N / 2), one = new Float64Array(N / 2); let frames = 0; for (let at = 0; at + N <= n; at += N / 2, frames++) { power(at, one); for (let i = 0; i < N / 2; i++) sum[i] += one[i]; }
  const hzOf = (i) => i * sr / N, all = sum.reduce((a, v) => a + v, 0) + 1e-30, share = (lo, hi) => Math.round(100 * sum.reduce((a, v, i) => (hzOf(i) >= lo && hzOf(i) < hi ? a + v : a), 0) / all);
  o.bands = [[0, 150], [150, 600], [600, 2400], [2400, 6000], [6000, 12000], [12000, 24001]].map(([a, c]) => share(a, c));
  let run = 0, r99 = 0; for (let i = 0; i < N / 2; i++) { run += sum[i]; if (run >= all * 0.99) { r99 = hzOf(i); break; } } o.under = Math.round(r99);
  const sm = sum.map((_, i) => { let s = 0, c = 0; for (let k = -4; k <= 4; k++) if (sum[i + k] != null) { s += sum[i + k]; c++; } return s / c; }), top = Math.max(...sm); let hi = 0; for (let i = 0; i < N / 2; i++) if (sm[i] > top * 1e-4) hi = i; o.top = Math.round(hzOf(hi));   // the brightest frequency within 40 dB of the strongest
  // how many notes of music sound at once
  const t = X.plan.music; if (t) { const { compose, perform } = await import('./lib/mc-music.js'), K = (await import('./lib/mc-machine.js')), S = compose(t.name, { len: window.__mc.duration, key: t.key, tempo: t.tempo, seed: t.seed }), E = []; await perform(S, n, { tap: (e) => E.push(e) });
    const chip = K.machineOf(o.machine)?.music === 'chip'; if (chip) { const [most, mean] = K.sounding(K.arrange(S, E, K.machineOf(o.machine))); o.voices = [most, +mean.toFixed(1), 'chip channels']; }
    else { const st = S.len / (S.bars * S.steps), G = Math.ceil(S.len * 40), c = new Uint16Array(G); for (const e of E) for (let k = Math.floor(e.s * st * 40); k < (e.s + (e.d ?? 1)) * st * 40; k++) c[k % G]++; o.voices = [Math.max(...c), +(c.reduce((a, v) => a + v, 0) / G).toFixed(1), 'notes and drums of the band']; } }
  window.__w = wav(L, R);
  if (picture) { // a strip: time across, 0 to 24 kHz up, brightness in dB
    const W = 420, H = 512, cv = document.createElement('canvas'); cv.width = W; cv.height = H + 26; const g = cv.getContext('2d'), img = g.createImageData(W, H), hop = Math.max(1, Math.floor((n - N) / W));
    for (let x = 0; x < W; x++) { power(x * hop, one); for (let y = 0; y < H; y++) { const v = Math.max(one[2 * (H - 1 - y)], one[2 * (H - 1 - y) + 1]), d = Math.max(0, Math.min(1, (10 * Math.log10(v / (N * N / 16) + 1e-12) + 84) / 64)), k = (y * W + x) * 4; img.data[k] = 255 * Math.min(1, d * 2.2) ** 1.4; img.data[k + 1] = 255 * Math.max(0, d * 1.7 - 0.55) ** 1.2; img.data[k + 2] = 255 * (d < 0.5 ? d * 1.5 : Math.max(0.1, 1.6 * d - 0.6)) * (d < 0.7 ? 1 : 0.9); img.data[k + 3] = 255; } }
    g.fillStyle = '#000'; g.fillRect(0, 0, W, H + 26); g.putImageData(img, 0, 26); g.font = 'bold 15px system-ui'; g.fillStyle = '#fff'; g.fillText(name + '   ' + o.lufs + ' LUFS', 8, 18); g.font = '11px system-ui'; for (const f of [2, 4, 8, 12, 16, 20]) { const y = 26 + H - f * 1000 / (sr / 2) * H; g.fillStyle = 'rgba(255,255,255,.35)'; g.fillRect(0, y, 10, 1); g.fillStyle = '#fff'; g.fillText(f + 'k', 12, y + 4); }
    (window.__pics ??= []).push(cv); }
  return o;
}
const sheet = `(() => { const P = window.__pics, gap = 6, c = document.createElement('canvas'); cols = P.length > 5 ? Math.ceil(P.length / 2) : P.length, w = P[0].width + gap, h = P[0].height + gap; c.width = cols * w + gap; c.height = Math.ceil(P.length / cols) * h + gap; const g = c.getContext('2d'); g.fillStyle = '#10142c'; g.fillRect(0, 0, c.width, c.height); P.forEach((p, i) => g.drawImage(p, gap + (i % cols) * w, gap + Math.floor(i / cols) * h)); return c.toDataURL('image/jpeg', 0.92); })()`;

const { server, port } = await serve(dir), c = await launch({ width: 640, height: 360 });
try {
  await c.go(`http://127.0.0.1:${port}/?hold=1`); await ready(c);
  if (!(await c.run('!!__mc.sound'))) throw new Error('This scene has no sound yet. See references/sound.md');
  const all = await c.run('__mc.sound.machines ?? []'), want = flag('machines') ? ['clean', ...all] : flag('machine') ? ['clean', ...String(flag('machine')).split(',').filter((k) => k !== 'clean')] : ['scene'], picture = !!flag('picture'), out = path.join(dir, 'frames'); fs.mkdirSync(out, { recursive: true });
  for (const k of want) if (!['scene', 'clean', ...all].includes(k)) { console.error(`No sound machine "${k}". There are: clean, ${all.join(', ')}`); process.exit(2); }
  console.log(await c.run(`(() => { const X = __mc.sound, P = X.plan; const timed = [...P.cues.map((q) => [q.at, q.name]), ...P.voices.map((q) => [q.at, q.voice + ' says ' + q.text])].sort((p, q) => p[0] - q[0]); const on = P.ambience.map((q) => 'ambience  ' + q.name + '  ' + (q.from == null && q.to == null ? 'the whole film' : (q.from ?? 0).toFixed(2) + ' to ' + (q.to ?? __mc.duration).toFixed(2) + ' s') + (q.gain === 1 ? '' : ', gain ' + q.gain)); return [X.describe(), ...(on.length ? on : ['ambience  none']), ...timed.map((q) => q[0].toFixed(2) + '  ' + q[1])].join('\\n'); })()`));
  let clean = null; const kHz = (f) => (f / 1000).toFixed(1) + ' kHz';
  for (const k of want) {
    const o = await c.run(`(${measure.toString()})(${JSON.stringify(k)}, ${picture})`); if (k === 'clean') clean = o; const file = path.join(out, k === 'scene' ? 'sound.wav' : `sound-${k}.wav`); fs.writeFileSync(file, await c.pull('__w'));
    if (want.length > 1) console.log(`\n== ${k}${k === 'clean' ? ' (pixel, ps2, cube, dream)' : ''}`); else console.log('machine ' + (o.machine === false ? 'off' : o.machine) + (o.machine === 'clean' ? ' (this console has no sound of its own)' : ''));
    console.log('whole film ' + o.lufs.toFixed(1) + ' LUFS' + (clean && clean !== o ? ` (${(o.lufs - clean.lufs >= 0 ? '+' : '') + (o.lufs - clean.lufs).toFixed(1)} from clean)` : '') + `, peak ${o.peak} of 1, stereo width ${o.width}%`);
    console.log('each second ' + o.seconds.map((v) => v.toFixed(1)).join(' '));
    console.log(`energy  under 150 Hz ${o.bands[0]}%, to 600 ${o.bands[1]}%, to 2.4 kHz ${o.bands[2]}%, to 6 kHz ${o.bands[3]}%, to 12 kHz ${o.bands[4]}%, above ${o.bands[5]}%`);
    console.log(`top     99% of the energy is under ${kHz(o.under)}; nothing real above ${kHz(o.top)}`);
    if (o.voices) console.log(`voices  ${o.voices[0]} at most, ${o.voices[1]} on average (${o.voices[2]})`);
    const flags = []; if (o.peak > 0.99) flags.push('it clips'); if (o.seconds.some((v) => v < -60)) flags.push('a second of it is silent'); if (clean && clean !== o && Math.abs(o.lufs - clean.lufs) > 1.5) flags.push('more than 1.5 from clean'); if (flags.length) console.log('CHECK   ' + flags.join('; '));
  }
  if (picture) { const f = path.join(out, 'sound-machines.jpg'); fs.writeFileSync(f, Buffer.from((await c.run(sheet)).split(',')[1], 'base64')); console.log('\nsaved ' + f + '  (time left to right, 0 to 24 kHz bottom to top)'); }
  if (c.errors.length) { console.error(c.errors.join('\n')); process.exitCode = 1; }
} catch (e) { console.error(e.message); process.exitCode = 1; } finally { await c.close(); server.close(); }
