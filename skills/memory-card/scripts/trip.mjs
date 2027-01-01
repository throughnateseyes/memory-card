// Join finished places into one trip: a map, a few seconds of train between them, something to bring home from each, and a shelf for it at the end. One HTML file.
//   node trip.mjs trip.json out.html [--no-pictures] [--again]
//     --no-pictures   leave the real pictures of taken() at home: the copy to share
//     --again         film the train rides afresh (they are kept in .trip beside trip.json)
// trip.json (folders are relative to it):
//   { "title": "Island week", "people": ["mira", "tom"],                              two saved characters who ride along (card.mjs list), or leave it out
//     "asleep": false,                                                                  on the train the second one sleeps on the first one's shoulder; this keeps both awake
//     "places": [ { "dir": "harbour", "title": "The harbour", "hour": "noon", "land": "coast", "still": 1.5, "keepsake": { "id": "shell", "title": "A shell" } }, ... ],
//     "ride": false, "shelf": false }                                                    leave out the train, or the shelf
//   hour: morning noon golden dusk night. land: country coast city. Both are what passes the window on the way there. still: the second of its film shown on the map
// The train is never in a place. It is a small film between two of them, and one key or tap skips it. See references/trip.md.
import fs from 'node:fs';
import os from 'node:os';
import path from 'node:path';
import zlib from 'node:zlib';
import crypto from 'node:crypto';
import { spawnSync } from 'node:child_process';
import { fileURLToPath } from 'node:url';

const HERE = path.dirname(fileURLToPath(import.meta.url)), ASSETS = path.join(HERE, '..', 'assets'), args = process.argv.slice(2), flag = (n) => { const i = args.indexOf(n); if (i < 0) return false; args.splice(i, 1); return true; }, bare = flag('--no-pictures'), again = flag('--again'), [file, out = 'trip.html'] = args;
const stop = (m) => { console.error(m); process.exit(2); };
if (!file) stop('usage: node trip.mjs trip.json [out.html] [--no-pictures]');
let T; try { T = JSON.parse(fs.readFileSync(file, 'utf8')); } catch (e) { stop(`${file}: ${e.message}`); }
const base = path.dirname(path.resolve(file)), at = (p) => path.resolve(base, p), HOURS = ['morning', 'noon', 'golden', 'dusk', 'night'], LANDS = ['country', 'coast', 'city'];
if (!Array.isArray(T.places) || T.places.length < 2) stop('A trip needs at least two places. One place on its own is packed with bundle.mjs.');
const ids = new Set(); for (const p of T.places) {
  if (!p.dir || !fs.existsSync(path.join(at(p.dir), 'scene.js'))) stop(`There is no scene.js in ${p.dir}`); p.id = p.id ?? path.basename(at(p.dir)); if (!/^[\w-]+$/.test(p.id) || ids.has(p.id) || p.id === 'shelf') stop(`Every place needs an id of its own (letters, numbers, dashes): "${p.id}"`); ids.add(p.id); p.title = p.title ?? p.id; p.hour = p.hour ?? 'golden'; p.land = p.land ?? 'country';
  if (!HOURS.includes(p.hour)) stop(`${p.id}: no hour "${p.hour}". Choose from: ${HOURS.join(', ')}`); if (!LANDS.includes(p.land)) stop(`${p.id}: no land "${p.land}". Choose from: ${LANDS.join(', ')}`);
  const lib = path.join(at(p.dir), 'lib', 'mc-memories.js'), src = fs.readFileSync(path.join(at(p.dir), 'scene.js'), 'utf8'); if (!fs.existsSync(lib)) stop(`${p.id}: its lib folder is older than trips. Copy the skill's assets/lib into it, look at it once, and try again.`);
  if (p.keepsake && !new RegExp(`id:\\s*['"]${p.keepsake.id}['"]`).test(src)) console.warn(`note: ${p.id}: there is no keepsake('${p.keepsake.id}') in its scene.js, so the shelf can never be full`); if (!p.keepsake) console.warn(`note: ${p.id} has nothing to bring home`);
}
const keep = path.join(base, '.trip'), tmp = fs.mkdtempSync(path.join(os.tmpdir(), 'mc-trip-')); fs.mkdirSync(keep, { recursive: true });
const run = (script, ...a) => { const r = spawnSync(process.execPath, [path.join(HERE, script), ...a], { encoding: 'utf8', maxBuffer: 1 << 26 }); if (r.status) { fs.rmSync(tmp, { recursive: true, force: true }); stop(`${script} ${a.join(' ')}\n${r.stdout}\n${r.stderr}`); } return r.stdout + r.stderr; };
const pack = (t) => zlib.gzipSync(Buffer.from(t), { level: 9 }).toString('base64'), safe = (v) => JSON.stringify(v).replace(/[<>&\u2028\u2029]/g, (c) => '\\u' + c.charCodeAt(0).toString(16).padStart(4, '0')), hash = (...a) => crypto.createHash('sha1').update(a.join('\0')).digest('hex').slice(0, 12);
const before = (html, js) => html.replace(/<script type="importmap">/, (m) => `<script>${js}</script>\n${m}`);                        // said before anything of the level runs
// a ride or a shelf of the skill's own has no library beside it: it gets the skill's
const whole = (dir, name) => { const d = path.join(tmp, name); fs.cpSync(dir, d, { recursive: true, filter: (q) => !/\/(frames|post)$/.test(q) }); if (!fs.existsSync(path.join(d, 'lib'))) fs.cpSync(path.join(ASSETS, 'lib'), path.join(d, 'lib'), { recursive: true }); if (!fs.existsSync(path.join(d, 'index.html'))) fs.copyFileSync(path.join(ASSETS, 'template', 'index.html'), path.join(d, 'index.html')); return d; };
const newest = (dir) => { let m = 0; for (const f of fs.readdirSync(dir, { withFileTypes: true })) { if (/^(frames|post)$/.test(f.name)) continue; const q = path.join(dir, f.name); m = Math.max(m, f.isDirectory() ? newest(q) : fs.statSync(q).mtimeMs); } return m; };

/* ---------- the places ---------- */
const data = { title: T.title ?? 'Trip', key: 'mc-trip-' + hash(T.title ?? '', ...ids), places: [], shelf: false }, blobs = [];
for (const p of T.places) {
  const html = path.join(tmp, p.id + '.html'), jpg = path.join(keep, `${p.id}.jpg`), said = run('bundle.mjs', at(p.dir), html, '--light', ...(bare ? ['--no-pictures'] : [])); if (/note: the light was not/.test(said)) console.warn(`note: ${p.id}: its light could not be worked out beforehand, so it takes longer to open`); if (/note: \d+ real/.test(said)) data.real = (data.real ?? 0) + +said.match(/note: (\d+) real/)[1];
  if (again || !fs.existsSync(jpg) || fs.statSync(jpg).mtimeMs < newest(at(p.dir))) run('capture.mjs', at(p.dir), `still=${p.still ?? 1}`, '--size', '640x400', '--out', jpg);
  blobs.push([`level-${p.id}`, pack(before(fs.readFileSync(html, 'utf8'), `globalThis.__trip = parent.mcTrip?.(${JSON.stringify(p.id)})`))]);
  data.places.push({ id: p.id, title: p.title, keepsake: p.keepsake ?? null, art: 'data:image/jpeg;base64,' + fs.readFileSync(jpg).toString('base64'), ride: null }); console.log(`${p.title}: packed`);
}

/* ---------- the train: one small film for every hour and land that is needed ---------- */
const rideDir = typeof T.ride === 'string' ? at(T.ride) : path.join(ASSETS, 'trip', 'ride');
if (T.ride !== false) {
  let people = null; if (T.people?.length) { const f = path.join(process.env.MEMORY_CARD || path.join(os.homedir(), '.memory-card'), 'card.json'), all = fs.existsSync(f) ? JSON.parse(fs.readFileSync(f, 'utf8')) : []; people = T.people.map((n) => (typeof n === 'object' ? n : all.find((q) => q.id === n || q.name === n)?.data) ?? stop(`There is nobody called "${n}" on the memory card. node card.mjs list shows who is.`)); }
  const made = new Map(); for (const [i, p] of T.places.entries()) {
    const ride = { hour: p.hour, land: p.land, ...(people && { people }), ...(T.asleep === false && { asleep: false }) }, name = `ride-${p.hour}-${p.land}-${hash(JSON.stringify(ride), String(newest(rideDir)))}`, mp4 = path.join(keep, name + '.mp4');
    if (again && !made.has(name) || !fs.existsSync(mp4)) { const d = whole(rideDir, name), h = path.join(d, 'index.html'); fs.writeFileSync(h, before(fs.readFileSync(h, 'utf8'), `globalThis.__ride = ${safe(ride)}`)); run('capture.mjs', d, 'clip', '--size', '960x540', '--out', mp4); console.log(`the ride to ${p.title}: filmed`); }
    if (!made.has(name)) { made.set(name, name); blobs.push([name, fs.readFileSync(mp4).toString('base64')]); } data.places[i].ride = name;
  }
}

/* ---------- the shelf ---------- */
const shelfDir = typeof T.shelf === 'string' ? at(T.shelf) : path.join(ASSETS, 'trip', 'shelf');
if (T.shelf !== false && T.places.some((p) => p.keepsake)) { const h = path.join(tmp, 'shelf.html'), d = whole(shelfDir, 'shelf'), list = T.places.filter((p) => p.keepsake).map((p) => ({ ...p.keepsake, got: false })), jpg = path.join(keep, `shelf-${hash(JSON.stringify(list), String(newest(shelfDir)))}.jpg`); run('bundle.mjs', d, h);
  if (again || !fs.existsSync(jpg)) { const q = path.join(d, 'index.html'), was = fs.readFileSync(q, 'utf8'); fs.writeFileSync(q, before(was, `globalThis.__shelf = ${safe(list)}`)); run('capture.mjs', d, 'still=1', '--size', '640x400', '--out', jpg); }   // its picture on the map: the board, with an empty place for each thing
  blobs.push(['level-shelf', pack(before(fs.readFileSync(h, 'utf8'), `globalThis.__trip = parent.mcTrip?.('shelf'); globalThis.__shelf = __trip?.shelf()`))]); data.shelf = { art: 'data:image/jpeg;base64,' + fs.readFileSync(jpg).toString('base64') }; }

/* ---------- the map in front of it all ---------- */
const shell = path.join(tmp, 'shell'); fs.mkdirSync(path.join(shell, 'lib'), { recursive: true }); fs.copyFileSync(path.join(ASSETS, 'trip', 'trip.html'), path.join(shell, 'index.html')); fs.copyFileSync(path.join(ASSETS, 'lib', 'mc-type.js'), path.join(shell, 'lib', 'mc-type.js')); run('bundle.mjs', shell, path.join(tmp, 'map.html'));
const esc = (t) => t.replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;'), html = fs.readFileSync(path.join(tmp, 'map.html'), 'utf8').replace(/<title>[\s\S]*?<\/title>/, () => `<title>${esc(data.title)}</title>`).replace('<script type="module">', () => `<script type="application/json" id="trip">${safe(data)}</script>\n${blobs.map(([id, b]) => `<script type="text/plain" id="${id}">${b}</script>`).join('\n')}\n<script type="module">`);
fs.mkdirSync(path.dirname(path.resolve(out)), { recursive: true }); fs.writeFileSync(out, html); fs.rmSync(tmp, { recursive: true, force: true });
console.log(`saved ${out} (${(html.length / 1048576).toFixed(1)} MB): ${data.places.length} places${T.ride === false ? '' : ', a train ride to each'}${data.shelf ? ', a shelf' : ''}`); if (data.real) console.log(`note: ${data.real} real picture${data.real > 1 ? 's travel' : ' travels'} inside this file. For a copy to share, add --no-pictures.`);
