// Start a memory card project.  node new.mjs <folder> [--from courtyard | rooftop | night | ...]
//                                node new.mjs --list      every finished scene there is to start from, read from assets/examples, with a line on each
import fs from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';

const dest = process.argv[2], k = process.argv.indexOf('--from'), from = k > 0 ? process.argv[k + 1] ?? '' : 'blank';
const assets = path.join(path.dirname(fileURLToPath(import.meta.url)), '..', 'assets'), names = (d) => (fs.existsSync(path.join(assets, d)) ? fs.readdirSync(path.join(assets, d)).filter((n) => n.endsWith('.js')).map((n) => n.slice(0, -3)) : []);
// what each scene is: its first comment line, and its hour, machine and length
const about = (d, n) => { const t = fs.readFileSync(path.join(assets, d, n + '.js'), 'utf8'), say = /^\s*\/\/\s*(.+)$/m.exec(t.slice(0, 600))?.[1] ?? '', set = /export const settings\s*=\s*\{([^\n]*)/.exec(t)?.[1] ?? '', get = (k) => new RegExp(k + ":\\s*'?([\\w.-]+)").exec(set)?.[1], cast = [/\bperson\(/.test(t) && 'people', /\banimal\(/.test(t) && 'animals', /\broom\(/.test(t) && 'indoors', /\bbeats\(/.test(t) && 'a story', /\bsound\(/.test(t) && 'sound'].filter(Boolean);
  return `  ${n.padEnd(11)} ${say}\n  ${''.padEnd(11)} ${[get('time'), get('console'), get('seconds') && get('seconds') + ' s', ...cast].filter(Boolean).join(', ')} (${Math.round(t.length / 100) / 10}k characters)`; };
const listing = () => ['Finished scenes to start from (--from NAME):', ...names('examples').map((n) => about('examples', n)), 'Bare ground to build over:', ...names('starters').map((n) => about('starters', n))].join('\n');
if (dest === '--list') { console.log(listing()); process.exit(0); }
if (!dest || dest.startsWith('--')) { console.error(`usage: node new.mjs <folder> [--from ${[...names('starters'), ...names('examples')].join(' | ')}]`); process.exit(2); }
if (fs.existsSync(path.join(dest, 'scene.js'))) { console.error('There is already a scene.js in ' + dest); process.exit(1); }
let src = null; if (from != null) { src = ['starters', 'examples'].map((d) => path.join(assets, d, from + '.js')).find((f) => fs.existsSync(f)); if (!src) { console.error(`No scene called "${from}". There are: ${[...names('starters'), ...names('examples')].join(', ')}`); console.error(listing()); process.exit(1); } }
fs.cpSync(path.join(assets, 'template'), dest, { recursive: true }); fs.cpSync(path.join(assets, 'lib'), path.join(dest, 'lib'), { recursive: true, dereference: true }); if (src) fs.writeFileSync(path.join(dest, 'scene.js'), fs.readFileSync(src, 'utf8').replace(/words: 'menu'/, "words: 'off'"));   // films are wordless until somebody asks
console.log(`Memory card project ready in ${dest}. Change scene.js; leave lib/ and index.html alone.`);
