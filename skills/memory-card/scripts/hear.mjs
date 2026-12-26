// Check the sound without ears.  node hear.mjs <project>
// Prints the score, everything timed and the loudness of each second, and writes <project>/frames/sound.wav
import fs from 'node:fs';
import path from 'node:path';
import { launch, ready } from './chrome.mjs';
import { serve } from './serve.mjs';
const dir = process.argv[2]; if (!dir || !fs.existsSync(path.join(dir, 'scene.js'))) { console.error('usage: node hear.mjs <project>'); process.exit(2); }
const { server, port } = await serve(dir), c = await launch({ width: 640, height: 360 });
try {
  await c.go(`http://127.0.0.1:${port}/?hold=1`); await ready(c);
  console.log(await c.run(`(async () => {
    const X = __mc.sound; if (!X) return 'This scene has no sound yet. See references/sound.md'; const P = X.plan, b = await X.buffer(), { loudness } = await import('./lib/mc-synth.js'), n = b.sampleRate;
    const lufs = (from, to) => loudness([0, 1].map((k) => b.getChannelData(k).slice(from, to))).toFixed(1);
    const timed = [...P.cues.map((q) => [q.at, q.name]), ...P.voices.map((q) => [q.at, q.voice + ' says ' + q.text])].sort((p, q) => p[0] - q[0]);
    return [X.describe(), ...timed.map((q) => q[0].toFixed(2) + '  ' + q[1]), 'whole film ' + lufs(0, b.length) + ' LUFS',
      'each second ' + Array.from({ length: Math.floor(b.duration) }, (_, i) => lufs(i * n, (i + 1) * n)).join(' ')].join('\\n'); })()`));
  if (await c.run('!!__mc.sound')) { fs.mkdirSync(path.join(dir, 'frames'), { recursive: true }); await c.run('__mc.sound.wav().then((u) => { window.__w = u; return 1; })'); fs.writeFileSync(path.join(dir, 'frames', 'sound.wav'), await c.pull('__w')); }
} finally { await c.close(); server.close(); }
