// Start a memory card project.  node new.mjs <folder> [--from courtyard | rooftop | night | ...]
import fs from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';

const dest = process.argv[2], k = process.argv.indexOf('--from'), from = k > 0 ? process.argv[k + 1] ?? '' : 'blank';
const assets = path.join(path.dirname(fileURLToPath(import.meta.url)), '..', 'assets'), names = (d) => (fs.existsSync(path.join(assets, d)) ? fs.readdirSync(path.join(assets, d)).filter((n) => n.endsWith('.js')).map((n) => n.slice(0, -3)) : []);
if (!dest || dest.startsWith('--')) { console.error(`usage: node new.mjs <folder> [--from ${[...names('starters'), ...names('examples')].join(' | ')}]`); process.exit(2); }
if (fs.existsSync(path.join(dest, 'scene.js'))) { console.error('There is already a scene.js in ' + dest); process.exit(1); }
let src = null; if (from != null) { src = ['starters', 'examples'].map((d) => path.join(assets, d, from + '.js')).find((f) => fs.existsSync(f)); if (!src) { console.error(`No scene called "${from}". There are: ${[...names('starters'), ...names('examples')].join(', ')}`); process.exit(1); } }
fs.cpSync(path.join(assets, 'template'), dest, { recursive: true }); fs.cpSync(path.join(assets, 'lib'), path.join(dest, 'lib'), { recursive: true, dereference: true }); if (src) fs.writeFileSync(path.join(dest, 'scene.js'), fs.readFileSync(src, 'utf8').replace(/words: 'menu'/, "words: 'off'"));   // films are wordless until somebody asks
console.log(`Memory card project ready in ${dest}. Change scene.js; leave lib/ and index.html alone.`);
