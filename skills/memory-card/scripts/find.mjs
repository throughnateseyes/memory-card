// Look something up instead of reading the guides. Nothing is stored: every answer is read from the library and the guides as they are now.
//
//   node find.mjs washing machine          what there is for it: props, people, sounds, surfaces, camera moves, acting, with options and defaults
//   node find.mjs sofa lamp rug            several things at once (or with commas: "street lamp, fog, a ringing phone")
//   node find.mjs --list                   everything there is, by kind, names only        --list furniture | town | sounds | acts | ...
//   node find.mjs --sections [guide]       the sections of every guide (or one), with their sizes
//   node find.mjs --section home light     print ONE section of a guide, not the file
//   node find.mjs sofa --all               do not shorten the answer
// A thing that is not there is said plainly, with the nearest names: then build it from shapes, do not guess a name.
import fs from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';

const HERE = path.dirname(fileURLToPath(import.meta.url)), SKILL = path.join(HERE, '..'), LIB = path.join(SKILL, 'assets', 'lib');
const read = (f) => { try { return fs.readFileSync(f, 'utf8'); } catch { return ''; } };

// ---------- reading the library's source (it cannot be imported outside a page) ----------

// from the "{" at i: every top-level key with the text of its value
export function keysAt(text, i) { const out = []; let d = 0, key = null, start = 0, q = null;
  const push = (end) => { if (key != null) out.push([key, text.slice(start, end).trim()]); key = null; };
  for (let p = i; p < text.length; p++) { const c = text[p];
    if (q) { if (c === '\\') p++; else if (c === q) q = null; continue; }
    if (c === '/' && text[p + 1] === '/') { p = text.indexOf('\n', p); if (p < 0) break; if (key == null) start = p + 1; continue; }
    if (c === '/' && text[p + 1] === '*') { p = text.indexOf('*/', p) + 1; if (p < 1) break; if (key == null) start = p + 1; continue; }
    if (c === "'" || c === '"' || c === '`') { q = c; continue; }
    if (c === '{' || c === '[' || c === '(') { d++; if (d === 1) start = p + 1; continue; }
    if (c === '}' || c === ']' || c === ')') { d--; if (d === 0) { push(p); return out; } continue; }
    if (d !== 1) continue;
    if (c === ',') { push(p); start = p + 1; continue; }
    if (key == null) { const m = /^\s*(?:'([^']+)'|"([^"]+)"|([A-Za-z_$][\w$]*))\s*(:|\(|(?=[,}=]))/.exec(text.slice(p)); if (m && !/\S/.test(text.slice(start, p))) { key = m[1] ?? m[2] ?? m[3]; p += m[0].length - 1; start = p + 1; if (m[4] === '(') { p--; start = p + 1; } } } }
  push(text.length); return out; }
const table = (text, name) => { const m = new RegExp('(?:^|[\\s;,])(?:export\\s+)?(?:const\\s+)?' + name + '\\s*=\\s*(?=[{\\[])').exec(text); return m ? keysAt(text, m.index + m[0].length) : []; };
const list = (text, name) => { const m = new RegExp('const\\s+' + name + '\\s*=\\s*\\[([^\\]]*)\\]').exec(text); return m ? [...m[1].matchAll(/'([^']+)'/g)].map((q) => q[1]) : []; };
const strings = (raw) => [...raw.matchAll(/'((?:[^'\\]|\\.)*)'|"((?:[^"\\]|\\.)*)"/g)].map((m) => m[1] ?? m[2]);
// a function's options and their defaults: the first "const { ... } = o" after its start
const params = (text, name) => { const at = text.search(new RegExp('export (?:async )?function ' + name + '\\(')); if (at < 0) return ''; let d = 0, p = text.indexOf('(', at); const a = p; for (; p < text.length; p++) { if ('([{'.includes(text[p])) d++; if (')]}'.includes(text[p]) && !--d) break; } return text.slice(a + 1, p); };
const defaults = (text, name) => { const at = text.search(new RegExp('export (?:async )?function ' + name + '\\(')); if (at < 0) return null; const par = params(text, name), inPar = par.indexOf('{'), body = inPar >= 0 && !/^\s*o\s*=\s*\{\s*\}\s*$/.test(par) ? par.slice(inPar) : text.slice(at, at + 2600), m = inPar >= 0 && body === par.slice(inPar) ? { index: 0, 0: '' } : /const\s*(?=\{)/.exec(body); if (!m || m.index > 160) return [];
  return keysAt(body, m.index + m[0].length).map(([k, v]) => { const d = /=\s*([\s\S]+)$/.exec(v.replace(/^[\w$]+\s*(?==)/, '')); return [k, d ? d[1].trim() : null]; }); };
const short = (v) => (v == null ? '' : v.length > 22 || /[?(]|=>/.test(v) ? '' : ' ' + v);

// every name a library file gives out, following "export * from"
export function exportsOf(lib, file, seen = new Set()) { if (seen.has(file)) return new Set(); seen.add(file); const t = read(path.join(lib, file)), out = new Set();
  for (const m of t.matchAll(/export\s+(?:async\s+)?(?:function\*?|const|let|class)\s+([\w$]+)/g)) out.add(m[1]);
  for (const m of t.matchAll(/export\s+const\s+[^;\n]*?;/g)) for (const k of m[0].matchAll(/,\s*([A-Z][\w$]*)\s*=/g)) out.add(k[1]);
  for (const m of t.matchAll(/export\s*\{([^}]*)\}/g)) for (const k of m[1].split(',')) { const n = k.trim().split(/\s+as\s+/).pop(); if (n) out.add(n); }
  for (const m of t.matchAll(/export\s*\*\s*from\s*['"]\.\/([^'"]+)['"]/g)) for (const n of exportsOf(lib, m[1], seen)) out.add(n);
  if (/export\s+default/.test(t)) out.add('default'); return out; }

// ---------- words ----------
const STOP = new Set('a an the of on in at for with and or to my our some any is are it its that this from into by as be how what which do does can i we you there make made want need one like'.split(' '));
// what people call things -> what to look for. Only a way in: the answer still comes from the library as it is.
const ALSO = { kiosk: 'marketStall shopFront', toast: 'breakfast', couch: '=sofa', settee: '=sofa', loveseat: '=sofa', washer: '=washer laundry', 'washing machine': '=washer laundry', laundromat: 'washer laundry', laundrette: 'washer laundry', dryer: 'washer laundry', telly: '=tv', television: '=tv crt', monitor: 'computer crt', pc: '=computer', laptop: 'computer',
  'street light': '=streetLamp', streetlight: '=streetLamp', lamppost: '=streetLamp', 'lamp post': '=streetLamp', lantern: 'lamp', light: 'lamp bulb', lights: 'lamp stringLights', 'fairy lights': 'stringLights', refrigerator: '=fridge', icebox: 'fridge', stove: 'cooker kitchen', oven: 'cooker kitchen', hob: 'cooker kitchen', sink: 'kitchen basin', tap: 'basin sink',
  bike: '=bicycle', moped: 'scooter', vespa: 'scooter', motorbike: 'scooter', taxi: 'car', cab: 'car', bus: 'busStop', metro: 'train', subway: 'train platform', railway: 'train track', streetcar: '=tram', trolley: 'tram', boat: '=rowingBoat', dinghy: 'rowingBoat', pier: '=jetty', dock: 'jetty', quay: 'jetty harbour',
  pajamas: '=pyjamas', pjs: '=pyjamas', nightwear: 'pyjamas', jumper: '=sweater', pullover: '=sweater', jacket: 'puffer hoodie raincoat', coat: 'puffer raincoat coat', trousers: 'jeans slacks cargo', pants: 'jeans slacks cargo', dress: 'sundress', hat: 'cap beanie bucketHat strawHat', trainers: '=sneakers shoes', specs: '=glasses', bag: 'backpack satchel', rucksack: '=backpack',
  puppy: '=dog', kitten: '=cat', kitty: '=cat', bunny: '=rabbit', seagull: '=gull', bird: 'gull crow duck', goldfish: 'fish koi', tortoise: '=turtle', poodle: '=doodle', labradoodle: '=doodle', goldendoodle: '=doodle', lab: '=labrador', 'german shepherd': '=shepherd', alsatian: '=shepherd', 'golden retriever': '=retriever', 'sausage dog': '=dachshund', staffy: '=pitbull', 'maine coon': '=mainecoon', 'orange cat': '=ginger',
  fog: 'fog', mist: 'fog', haze: 'fog', smoke: 'fog motes', snowfall: 'snow', snowing: 'snow', raining: 'rain', drizzle: 'rain', storm: 'rain thunder wind', lightning: 'thunder', puddles: 'puddle', pond: 'water lilyPads', lake: 'water', ocean: 'sea water', sea: 'sea water', river: 'water', waterfall: 'fall waterfall', pool: 'pool water',
  mobile: '=phone', cellphone: '=phone', telephone: 'phone phoneBox', payphone: '=phoneBox', 'phone booth': '=phoneBox', ringing: 'phone', ring: 'ring', radio: 'stereo boombox', hifi: 'stereo', speaker: 'stereo boombox', record: 'stereo', cd: 'cdStack discCase', console: 'gameConsole console', 'game boy': 'handheld', gameboy: 'handheld', arcade: 'atrium crt', 'vending machine': '=vendingMachine',
  'birthday cake': '=cake', candles: 'candle cake', gift: '=present', gifts: '=presents', 'christmas tree': '=xmasTree', christmas: 'xmasTree garland stocking present', xmas: 'xmasTree garland stocking present', birthday: 'cake balloons bunting', party: 'balloons bunting cake',
  cupboard: 'wardrobe kitchen', closet: '=wardrobe', dresser: '=drawers', 'chest of drawers': '=drawers', nightstand: '=bedside', 'bedside table': '=bedside', bookshelf: '=bookcase shelf', carpet: 'rug carpet', mat: 'rug', mirror: '=wallMirror', clock: 'wallClock platformClock', painting: 'framed', picture: 'framed poster picture', plant: 'houseplant pottedPlant', stairs: 'stairs staircase stoneSteps', steps: 'stairs stoneSteps steps', bin: '=wasteBin', trash: '=wasteBin', toy: 'toys teddy', bear: '=teddy', duvet: 'bed blanketCave', blanket: 'blanketCave bed throw',
  shop: 'shopFront konbini marketStall', store: 'shopFront konbini', 'corner shop': '=konbini', 'convenience store': '=konbini', stall: 'marketStall', building: 'house apartment tower', skyscraper: 'tower skyline', flats: 'apartment', city: 'skyline city', window: 'window casement', door: 'door doorway frenchDoor', gate: 'ticketGate', fence: 'chainFence railing balustrade', sign: 'sign neonSign stationSign billboard', neon: '=neonSign', pole: 'powerPole', wires: 'powerLine overheadWires', traffic: 'trafficLight trafficCone car',
  walk: 'walk', 'walk to': 'walk', walking: 'walk', running: 'run', sitting: 'sit', sleeping: 'sleep', asleep: 'sleep asleep', waving: 'wave', dancing: 'dance', swimming: 'swim', flying: 'fly', jumping: 'jump', talk: 'say', speak: 'say voice', dialogue: 'say', subtitle: 'subtitles', caption: 'narrate subtitles',
  zoom: 'pushIn pullBack', 'zoom in': '=pushIn', 'zoom out': '=pullBack', dolly: 'pushIn drift', track: 'follow track', tracking: 'follow', handheld: 'hand handheld', shake: 'hand shake', 'camera move': 'drift pushIn orbit', moves: 'drift pushIn pullBack orbit crane pan', footsteps: '=steps', music: 'music', song: 'music', tune: 'music', crickets: 'night cicadas', birdsong: 'forest meadow chirp',
  brick: 'brick', bricks: 'brick', tile: 'tiles', tiled: 'tiles', wooden: 'wood', floorboards: 'wood planks', wallpaper: 'paper', pavement: 'cobble asphalt', road: 'asphalt', tarmac: 'asphalt', lawn: 'grass grassPatch', rocks: 'rock blob', stones: 'stone blob', dusk: 'dusk', sunset: 'golden dusk', sunrise: 'morning', midnight: 'night', evening: 'dusk golden' };
// asked for by name and not here: what comes nearest, said straight. [what to say, names to show]
const WASH = ["The nearest is a unit of the kitchen: kitchen({ run: 'washer', over: null, tiles: null }) is one front-loading machine, run: 'washer washer washer' a row of them, as in a laundromat", 'kitchen laundry'];
const NOT = { washer: WASH, 'washing machine': WASH, dryer: WASH, 'tumble dryer': WASH, laundromat: WASH, laundrette: WASH, launderette: WASH,
  kiosk: ['The nearest is marketStall, or shopFront. The beach example builds a kiosk with a shutter from shapes: new.mjs --from beach, "the kiosk"', 'marketStall shopFront'], bucket: ['Only its sound is here. The corridor example builds one from shapes: new.mjs --from corridor, "the bucket"', 'bucket'],
  toast: ["The nearest is breakfast. A slice to hold is box([0.13, 0.03, 0.13], { color: '#e8a850' }), as in the kitchen example. A toaster stands on some counters of kitchen()", 'breakfast'], toaster: ['The nearest is the one that stands on some counters of kitchen()', 'kitchen'], apron: ['There is none among the clothes either (top, bottom, outfit, extras). The nearest is a vest in one plain colour', 'vest'] };
const stem = (w) => { w = w.toLowerCase(); if (w.length > 4 && w.endsWith('ies')) return w.slice(0, -3) + 'y'; if (w.length > 4 && /(ches|shes|sses|xes)$/.test(w)) return w.slice(0, -2); if (w.length > 3 && w.endsWith('s') && !w.endsWith('ss')) return w.slice(0, -1); return w; };
const parts = (name) => name.replace(/([a-z0-9])([A-Z])/g, '$1 $2').replace(/[-_]/g, ' ').toLowerCase().split(/\s+/).filter(Boolean);
const flat = (name) => name.replace(/[-_\s]/g, '').toLowerCase();
const words = (text) => new Set((text.toLowerCase().match(/[a-z0-9]+/g) ?? []).flatMap((w) => [w, stem(w)]));
function near(a, b) { if (Math.abs(a.length - b.length) > 2) return 9; const d = Array.from({ length: a.length + 1 }, (_, i) => [i]); for (let j = 1; j <= b.length; j++) d[0][j] = j;
  for (let i = 1; i <= a.length; i++) for (let j = 1; j <= b.length; j++) d[i][j] = Math.min(d[i - 1][j] + 1, d[i][j - 1] + 1, d[i - 1][j - 1] + (a[i - 1] === b[j - 1] ? 0 : 1)); return d[a.length][b.length]; }
// the nearest names to a wrong one, for "did you mean"
export function nearest(word, names, n = 4) { const w = flat(word), S = [], wp = parts(word).filter((q) => q.length > 2).map(stem), aka = [parts(word).join(' '), w, ...parts(word)].flatMap((k) => (ALSO[k] ?? '').replace(/=/g, '').split(' ')).filter((k) => k && names.includes(k));
  for (const k of names) { const f = flat(k); let s = near(w, f); if (s > Math.max(1, Math.floor(w.length / 3))) s = f.includes(w) || w.includes(f) && f.length > 2 || parts(k).some((p) => p === stem(w) || near(p, stem(w)) < 2 && p.length > 3) ? 3 : parts(k).some((q) => wp.includes(stem(q))) ? 4 : 9; if (s < 9) S.push([s, k]); }
  for (const k of aka) S.push([-1, k]);
  return S.sort((a, b) => a[0] - b[0] || a[1].length - b[1].length).map((q) => q[1]).filter((v, i, a) => a.indexOf(v) === i).slice(0, n); }

// ---------- the guides ----------
export function guides(skill = SKILL) { const files = [path.join(skill, 'SKILL.md'), ...(fs.existsSync(path.join(skill, 'references')) ? fs.readdirSync(path.join(skill, 'references')).filter((n) => n.endsWith('.md')).sort().map((n) => path.join(skill, 'references', n)) : [])];
  return files.filter((f) => fs.existsSync(f)).map((f) => { const text = read(f), L = text.split('\n'), secs = [], chunks = []; let h2 = '', h3 = '', code = false, head0 = null, inTable = false;
    L.forEach((l, i) => { if (/^```/.test(l)) { code = !code; return; } const h = !code && /^(#{1,3})\s+(.*)$/.exec(l);
      if (h) { const lv = h[1].length; if (lv < 3) { h2 = lv === 1 ? '' : h[2]; h3 = ''; } else h3 = h[2]; secs.push({ lv, name: h[2], line: i }); if (lv > 1) chunks.push({ file: path.basename(f), h: h[2], line: i + 1, head: true, text: h[2], names: [] }); inTable = false; return; }
      const row = !code && /^\|/.test(l); if (!row) inTable = false; if (!l.trim() || /^\|[\s:|-]+\|$/.test(l) || /^<!--/.test(l)) return; const cells = row ? l.split(/(?<!\\)\|/).slice(1, -1).map((c) => c.trim()) : null;
      if (row && !inTable) { inTable = true; head0 = cells[0]; return; } if (row && /^(section|you are about to|round)$/i.test(head0 ?? '')) return;                                                // a table's first row is its header
      chunks.push({ file: path.basename(f), h: h3 || h2, line: i + 1, code, row, cells, head0: row ? head0 : null, text: l.trim(), names: row ? [...cells[0].matchAll(/`([\w$.-]+)/g)].map((m) => m[1]) : [] }); });
    secs.forEach((s, k) => { const e = secs.slice(k + 1).find((q) => q.lv <= s.lv); s.end = e ? e.line : L.length; s.chars = L.slice(s.line, s.end).join('\n').length; });
    return { file: path.basename(f), full: f, text, L, secs, chunks }; }); }

// ---------- the index ----------
export function index(skill = SKILL) { const lib = path.join(skill, 'assets', 'lib'), G = guides(skill), E = [], src = Object.fromEntries(fs.readdirSync(lib).filter((n) => n.endsWith('.js')).map((n) => [n, read(path.join(lib, n))]));
  const all = G.flatMap((g) => g.chunks), rows = all.filter((c) => c.row), esc = (n) => n.replace(/[$-]/g, '\\$&');
  // the row that describes a name: a catalogue of props first, then a row that begins with it
  const rowOf = (k, want) => { const R = rows.filter((r) => r.names.includes(k)); return R.find((r) => want && want.test(r.file) && r.names[0] === k) ?? R.find((r) => want && want.test(r.file)) ?? R.find((r) => /^prop$/i.test(r.head0)) ?? R.find((r) => r.names[0] === k) ?? R[0]; };
  const mention = (k, want) => { const re = new RegExp('(^|[^\\w.])' + esc(k) + '(\\(|`)'), ok = (c) => c.h && re.test(c.text) && !/find\.mjs/.test(c.text), F = want ? all.filter((c) => want.test(c.file)) : all; return F.find((c) => c.head && ok(c)) ?? F.find((c) => !c.code && ok(c)) ?? all.find((c) => !c.code && ok(c)) ?? F.find(ok) ?? all.find(ok); };
  const add = (e) => { E.push(e); return e; }, where = (c) => (c ? c.file + ' "' + c.h + '"' : '');
  const FILES = ['mc-plants.js', 'mc-props-town.js', 'mc-props-home.js', 'mc-props.js', 'mc-shapes.js', 'mc-core.js', 'mc-textures.js', 'mc-cast.js', 'mc-story.js', 'mc-sound.js', 'mc-album.js', 'mc-letters.js'].filter((f) => src[f]);
  const fnOf = Object.fromEntries(FILES.map((f) => [f, [...src[f].matchAll(/export (?:(?:async )?function ([\w$]+)\(|const ([a-z][\w$]*) = (?:async )?\()/g)].map((m) => m[1] ?? m[2])]));
  const sig = (file, k) => { const m = new RegExp('export const ' + esc(k) + ' = (?:async )?(?=\\()').exec(src[file]); if (!m) { const q = params(src[file], k).replace(/\{[\s\S]*\}(\s*=\s*\{\})?/, 'options').trim(); return q && !/^o(\s*=\s*\{\})?$/.test(q) ? k + '(' + q.replace(/(\w+) = options/, '$1') + ')' : ''; } let d = 0, p = m.index + m[0].length; const a = p; for (; p < src[file].length; p++) { if ('([{'.includes(src[file][p])) d++; if (')]}'.includes(src[file][p]) && !--d) break; } return k + src[file].slice(a, p + 1); };
  const opts = (file, k) => { const d = defaults(src[file], k); return d?.length ? d.filter(([q]) => !['seed', 'at', 'rot', 'scale'].includes(q)).map(([q, v]) => q + short(v)).join(', ') : ''; };
  // props: the registries say what is a prop and how big it is; the guides say what the options mean
  const PROP = /^(scene|home|props|rooms)\.md$/;
  for (const [file, reg] of [['mc-plants.js', 'PLANTS'], ['mc-props-town.js', 'TOWN'], ['mc-props-home.js', 'HOME'], ['mc-props.js', 'PROPS']]) for (const [k, raw] of table(src[file] ?? '', reg)) { if (!/^[\w$]+$/.test(k) || E.some((e) => e.name === k && e.kind === 'prop')) continue;
    const size = /\[([\d.,\s]+)\]/.exec(raw)?.[1].split(',').map(Number), said = raw.replace(/Object\.keys\((\w+)\)\.join\('([^']*)'\)/g, (_, n, sep) => "'" + table(src[file], n).map((q) => q[0]).join(sep) + "'"), home = Object.keys(fnOf).find((f) => fnOf[f].includes(k)) ?? file, r = rowOf(k, PROP), c = r ?? mention(k, PROP);
    add({ name: k, kind: 'prop', from: 'mc-props.js', group: c ? c.h : 'Props no guide lists yet (' + home + ')', size, said: strings(said.slice(said.indexOf(']') + 1)).join(''), opts: opts(home, k), row: r, line: r ? null : c, call: k + '({ at: [x, 0, z] })' }); }
  // plurals and helpers the props files give out besides (palms, streetLamps, skyline ...)
  for (const f of ['mc-plants.js', 'mc-props-town.js', 'mc-props-home.js', 'mc-props.js']) for (const k of fnOf[f] ?? []) if (!E.some((e) => e.name === k)) { const r = rowOf(k, PROP), c = r ?? mention(k, PROP); if (c) add({ name: k, kind: 'prop helper', from: 'mc-props.js', group: 'Many of one thing, and helpers', opts: '', row: r, line: r ? null : c }); }
  const KIND = { 'mc-shapes.js': ['shape', 'Shapes, water and air', /^scene/], 'mc-core.js': ['camera or stage', 'Camera moves and stage helpers', /^(scene|photo)/], 'mc-textures.js': ['texture', 'Surfaces and textures', /^scene/], 'mc-cast.js': ['cast', 'People and animals', /^characters/], 'mc-story.js': ['story', 'Story', /^(story|words)/], 'mc-sound.js': ['sound', 'Sound', /^sound/], 'mc-album.js': ['album', 'Albums', /^album/], 'mc-letters.js': ['words', 'Words', /^words/] };
  for (const [f, [kind, group, want]] of Object.entries(KIND)) for (const k of fnOf[f] ?? []) { const r = rowOf(k, want), c = r ?? mention(k, want); if (!c) continue;       // a helper no guide speaks of is not for scenes
    add({ name: k, kind, from: f, group, sig: sig(f, k), opts: opts(f, k), row: r, line: r ? null : c }); }
  // surfaces: tex: 'name'
  const texLine = all.find((c) => !c.code && /^`?tex`? is one of/.test(c.text)) ?? mention('tex');
  for (const [k, raw] of table(src['mc-textures.js'] ?? '', 'SURFACES')) { const m = /^\s*\(\s*(?=\{)/.exec(raw), d = m ? keysAt(raw, m[0].length).map(([a, v]) => a + short(/=\s*([\s\S]+)$/.exec(v)?.[1]?.trim())).filter((q) => !/^(seed|m)\b/.test(q)) : [];
    add({ name: k, kind: 'surface', group: 'Surfaces (tex)', opts: d.join(', '), call: "tex: '" + k + "', color, texo: { ... }", line: texLine, quiet: true }); }
  // sound
  const S = src['mc-sound.js'] ?? '', note = (raw) => /note:\s*'((?:[^'\\]|\\.)*)'/.exec(raw)?.[1] ?? '', sline = (k, h) => { const ok = (c) => c.file === 'sound.md' && !c.code && c.text.includes('`' + k + '`'); return all.find((c) => ok(c) && h.test(c.h)) ?? all.find(ok); };
  for (const [k, raw] of table(S, 'AMBIENCES')) add({ name: k, kind: 'ambience', group: 'Sound: ambience', said: note(raw), call: ".ambience('" + k + "')", line: sline(k, /Ambience/), phrase: true });
  for (const [k, raw] of table(src['mc-music.js'] ?? '', 'MUSIC')) add({ name: k, kind: 'music', group: 'Sound: music', said: note(raw), call: ".music('" + k + "')", line: sline(k, /Music/), phrase: true });
  for (const [k] of table(S, 'CUES')) add({ name: k, kind: 'cue', group: 'Sound: cues', call: ".cue(seconds, '" + k + "')", line: sline(k, /Cues/), phrase: true });
  for (const [k] of table(S, 'SPACES')) add({ name: k, kind: 'echo', group: 'Sound: spaces (echo)', call: "sound(s, { space: '" + k + "' })", line: sline('space', /calls/), quiet: true });
  for (const [k] of table(src['mc-voice.js'] ?? '', 'VOICES')) add({ name: k, kind: 'voice', group: 'Sound: voices', call: "person({ voice: { voice: '" + k + "' } })", line: sline(k, /Voices/), phrase: true });
  for (const k of list(src['mc-voice.js'] ?? '', 'STYLES')) add({ name: k, kind: 'voice style', group: 'Sound: voice styles', call: "voice: { style: '" + k + "' }", line: sline(k, /Voices/), phrase: true });
  // people and animals: every list of choices, so that a wrong word is found before the page throws
  const C = src['mc-cast.js'] ?? '', keys = (n) => table(C, n).map((q) => q[0]), chars = (q) => q.file === 'characters.md', who = (c) => rows.find((q) => chars(q) && q.names[0] === c) ?? rows.find((q) => chars(q) && q.names.includes(c));
  const choice = (opt, vals, call) => { const line = who(opt.split(' ')[0]) ?? all.find((q) => chars(q) && q.h === 'person()'); for (const v of vals) add({ name: v, kind: opt, group: 'People: ' + opt, choice: true, call: call(v), of: vals, line }); };
  choice('age', keys('AGES'), (v) => `person({ age: '${v}' })`); choice('build', keys('BUILDS'), (v) => `person({ build: '${v}' })`); choice('skin', keys('SKINS'), (v) => `person({ skin: '${v}' })`); choice('hair', list(C, 'HAIR_STYLES'), (v) => `person({ hair: '${v}' })`); choice('hairColor', keys('HAIRS'), (v) => `person({ hairColor: '${v}' })`);
  choice('face', keys('FACES'), (v) => `person({ face: '${v}' })`); choice('mood', keys('MOODS'), (v) => `person({ mood: '${v}' }), or { at: 3, mood: '${v}' } in an act`); choice('outfit', keys('OUTFITS'), (v) => `person({ outfit: '${v}' })`); choice('top', keys('TOPS'), (v) => `person({ top: '${v}' }) or top: { kind: '${v}', color }`); choice('bottom', keys('BOTTOMS'), (v) => `person({ bottom: '${v}' })`);
  choice('shoes', keys('SHOES'), (v) => `person({ shoes: '${v}' })`); choice('extras', list(C, 'EXTRAS'), (v) => `person({ extras: ['${v}'] })`); choice('beard', list(C, 'BEARDS'), (v) => `person({ beard: '${v}' })`); choice('print (on a tee)', keys('PRINTS'), (v) => `top: { kind: 'tee', print: '${v}' }`); choice('pattern (clothes)', keys('PATTERNS'), (v) => `top: { kind: 'shirt', pattern: '${v}', accent }`);
  const inner = (n) => Object.fromEntries(table(C, n).map(([k, raw]) => [k, keysAt(raw, raw.indexOf('{')).map((q) => q[0])])), coats = inner('COATS'), breeds = inner('BREEDS'), pet = all.find((q) => chars(q) && /own pet/.test(q.h));
  for (const k of keys('ANIMALS')) add({ name: k, kind: 'animal', group: 'Animals', from: 'mc-cast.js', call: `animal('${k}', { coat, at: [x, 0, z] })`, said: 'coats: ' + (coats[k] ?? []).join(', ') + (breeds[k] ? ' · breeds: ' + breeds[k].join(', ') : ''), line: rows.find((q) => chars(q) && q.names[0] === k && /animal/.test(q.h)) ?? mention('animal', /^characters/), quiet: true });
  for (const [a, L] of Object.entries(coats)) for (const v of L) add({ name: v, kind: a + ' coat', group: 'Animals: ' + a + ' coats', choice: true, call: `animal('${a}', { coat: '${v}' })`, of: L, line: mention('animal', /^characters/) });
  for (const [a, L] of Object.entries(breeds)) for (const v of L) add({ name: v, kind: a + ' breed', group: 'Animals: ' + a + ' breeds', choice: true, call: `animal('${a}', { breed: '${v}' })`, of: L, line: pet });
  const how = all.find((q) => chars(q) && /^Options: `to`/.test(q.text)) ?? all.find((q) => chars(q) && q.h === 'Acting'), stand = (k) => rows.find((q) => chars(q) && q.names.includes(k) && /^act$/i.test(q.head0 ?? ''));
  for (const [who2, base, over] of [['people', 'PEOPLE_BASE', 'PEOPLE_OVER'], ['four legs', 'QUAD_BASE', 'QUAD_OVER'], ['birds', 'BIRD_BASE', 'BIRD_OVER'], ['fish', 'FISH_BASE', null], ['butterflies', 'FLY_BASE', null]]) for (const [T, last] of [[base, true], [over, false]]) if (T) for (const k of keys(T)) {
    const e = E.find((q) => q.kind === 'act' && q.name === k) ?? add({ name: k, kind: 'act', group: 'Acting (do: ...)', whos: [], call: `{ at: 2, do: '${k}' } in act: [...], or in a beat's do`, row: stand(k), line: how, both: true }); e.whos.push(who2 + (last ? '' : ' (once, on top)')); }
  // story and words
  const Y = src['mc-story.js'] ?? ''; for (const [k, raw] of table(Y, 'MOVES')) add({ name: k, kind: 'beat move', group: 'Story: camera moves by name', said: strings(raw)[0] ?? '', call: `{ shot: 'wide', move: '${k}' }`, line: all.find((q) => q.file === 'story.md' && /^\*\*Moves\*\*/.test(q.text)), quiet: true });
  for (const [k, raw] of table(Y, 'SHAPES')) add({ name: k, kind: 'story shape', group: 'Story: shapes', said: /line:\s*'((?:[^'\\]|\\.)*)'/.exec(raw)?.[1] ?? '', line: all.find((q) => q.file === 'story.md' && /shapes/i.test(q.h)), quiet: true });
  for (const [k] of table(src['mc-words.js'] ?? '', 'EMOTES')) add({ name: k, kind: 'feeling', group: 'Story: feelings over a head', choice: true, call: `feel: { Name: '${k}' } on a beat`, line: rowOf('feel') });
  for (const [k] of table(src['mc-words.js'] ?? '', 'WORDS')) add({ name: k, kind: 'words style', group: 'Words: styles', call: `--words ${k}`, row: rows.find((q) => q.file === 'words.md' && q.names.includes(k)), line: all.find((q) => q.file === 'words.md' && /styles/i.test(q.h)) });
  const K = src['mc-core.js'] ?? ''; for (const [k] of table(K, 'TIMES')) add({ name: k, kind: 'time of day', group: 'Settings: time', call: `settings.time: '${k}'`, line: all.find((q) => q.file === 'scene.md' && /^- `time`/.test(q.text)), quiet: true });
  for (const [k] of table(K, 'CONSOLES')) add({ name: k, kind: 'console', group: 'Settings: console (the machine)', call: `settings.console: '${k}'`, row: rows.find((q) => q.file === 'look.md' && q.names.includes(k)) });
  // what only the guides know: every other table row that names something (settings, room options, beat fields, calls), and bullets that begin with a name
  const known = new Set(E.filter((e) => !e.choice).map((e) => e.name)), only = (n, r) => { const k = n.replace(/^[\w$]+\./, '').replace(/^\./, ''); if (!k || known.has(k) || /^\d/.test(k) || k.length < 3 || STOP.has(k) || /^item$/i.test(r.head0 ?? '')) return; known.add(k); add({ name: k, kind: 'in ' + r.file, group: r.file.replace('.md', '') + ': ' + r.h, row: r.row ? r : null, line: r.row ? null : r, guideOnly: true }); };
  for (const r of rows) for (const n of r.names) only(n, r);
  for (const c of all) if (!c.row && !c.code && !c.head) { const m = /^[-*]\s+\**`([\w$.]+)[`(]/.exec(c.text); if (m) only(m[1], c); }
  for (const e of E) { e.where = where(e.row ?? e.line); e.words = words([e.name, parts(e.name).join(' '), e.said ?? '', e.row?.text ?? '', e.guideOnly && e.line ? e.line.text : ''].join(' ')); }
  return { E, G, all, lib }; }

// ---------- asking ----------
const cut = (s, n = 230) => (s.length > n ? s.slice(0, n - 1).replace(/\s+\S*$/, '') + ' …' : s), tidy = (s) => s.replace(/\\\|/g, '|').replace(/\s*\|\s*$/, '');
// in a line that lists many names, the words that belong to this one
const phraseOf0 = (text, k) => { const i = text.indexOf('`' + k + '`'); if (i < 0) return ''; let r = text.slice(i + k.length + 2); if (/^\s*\(/.test(r)) { let d = 0, p = r.indexOf('('); for (; p < r.length; p++) { if (r[p] === '(') d++; if (r[p] === ')' && !--d) break; } return r.slice(r.indexOf('(') + 1, p).trim(); } const m = /^(?:\s+`[\w-]+`)*\s*,?\s*([^`.]*?)(?:\.|\s`|$)/.exec(r); return (m?.[1] ?? '').trim(); };
const phraseOf = (text, k) => { const p = phraseOf0(text, k); return p.split(/\s+/).length > 1 && !/^(and|are|or|is)\b/.test(p) ? p : ''; };
function show(e, full) { const L = [], n = full ? 2000 : 230;
  if (e.choice) return [`${e.name}  ${e.kind} · ${e.call}` + (e.where ? ' · more: ' + e.where : '')];
  L.push(`${e.name}  ${e.kind}${e.whos ? ' for ' + e.whos.join(', ') : ''}${e.from ? ' · import from ./lib/' + e.from : ''}${e.size ? ' · ' + e.size.join(' x ') + ' m' : ''}${e.sig ? ' · ' + cut(e.sig, 90) : ''}${e.call && e.kind !== 'prop' ? ' · ' + e.call : ''}`);
  const row = e.row ? tidy(e.row.cells.slice(1).filter((c) => c && !/^[\d.]+( x [\d.]+){2}$/.test(c)).join(' · ')) : '';
  if (e.opts) L.push('  options (defaults): ' + cut(e.opts, n));
  if (row) L.push('  ' + cut(row, n)); else if (e.said && (e.kind !== 'prop' || !e.opts)) L.push('  ' + cut(e.said, n));
  if (e.line && (!row || e.both) && !e.quiet) { const t = e.phrase ? (e.said ? '' : phraseOf(e.line.text, e.name)) : e.line.head ? '' : e.line.row ? 'see ' + tidy(e.line.cells.filter((c) => c && !/^[\d.]+( x [\d.]+){2}$/.test(c)).join(' · ')) : e.line.text.replace(/^[-*]\s+/, ''); if (t && t !== e.said) L.push('  ' + cut(t, n)); }
  if (e.where) L.push('  more: ' + e.where); return L; }
function ask(X, topic, { all: full = false } = {}) { const { E, all } = X, raw = topic.toLowerCase().trim(), toks = (raw.match(/[a-z0-9'-]+/g) ?? []).map((w) => w.replace(/'s$/, '')).filter((w) => !STOP.has(w)); if (!toks.length) return null;
  const phrase = toks.join(' '), alts = [[toks, 1, null]], seen = new Set([phrase]); for (const [k, w] of [[raw, 0.92], [phrase, 0.92], ...toks.flatMap((t) => [[t, toks.length > 1 ? 0.55 : 0.92], [stem(t), toks.length > 1 ? 0.55 : 0.92]])]) if (ALSO[k]) for (const [n, a0] of ALSO[k].split(' ').entries()) { const same = a0[0] === '=', a = a0.replace('=', ''); if (!seen.has(a.toLowerCase())) { seen.add(a.toLowerCase()); alts.push([[a.toLowerCase()], w * (same && !n ? 1 : 0.64), a, same && !n]); } }
  const hits = new Map(), vars = toks.map((t) => [stem(t), ...(ALSO[t] ?? ALSO[stem(t)] ?? '').replace(/=/g, '').toLowerCase().split(' ').filter(Boolean)]);
  for (const [T, k, via, same] of alts) { const j = T.join(''), st = T.map(stem), put = (e, s, v) => { const o = hits.get(e); if (!o || o.s < s) hits.set(e, { s, via: v, same, name: named }); }; let named = true;
    for (const e of E) { const f = flat(e.name), P = parts(e.name), base = e.guideOnly ? 0.8 : 1; named = true;
      if (f === j || f === st.join('') || (T.length === 1 && stem(f) === st[0])) put(e, 100 * k * base, via);
      else if (st.every((t) => P.some((p) => p === t || stem(p) === t))) put(e, (T.length > 1 ? 88 : 72 - P.length) * k * base, via);
      else if ((named = false, st.every((t) => e.words.has(t)) || (!via && T.length > 1 && vars.every((V) => V.some((v) => e.words.has(v)))))) put(e, (!via && T.length > 1 ? (e.row?.text.toLowerCase().includes(raw) ? 80 : (e.row?.names.length > 1 ? 44 : 62) + (st.some((t) => f === t) ? 20 : 0)) : e.choice ? 30 : same ? 70 : 46) * (via ? k : 1) * base, via);
      else if ((named = true, !via && T.length === 1 && j.length > 3 && (f.startsWith(j) || (j.length > 4 && f.includes(j))))) put(e, 40 * base, via);
      else if (!via && T.length > 1 && st.some((t) => f === t || stem(f) === t)) put(e, 38 * base, via); } }
  const R = [...hits].sort((a, b) => b[1].s - a[1].s || a[0].name.length - b[0].name.length), st = toks.map(stem);
  const lines = toks.length > 1 || !R.some(([, h]) => h.s >= 60) ? all.filter((c) => !c.code && !c.row && !c.text.includes('find.mjs') && st.every((t) => words(c.text).has(t))).sort((a, b) => a.text.length - b.text.length).slice(0, full ? 12 : 2) : [];
  const no = NOT[phrase] ?? NOT[toks.map(stem).join(' ')]; return { no, topic: topic.trim(), R, lines, toks, direct: R.some(([, h]) => !h.via && h.s >= 60), none: !R.some(([, h]) => h.s >= 36) && !lines.length }; }
function print(X, r, full) { const out = [], cap = full ? 60 : 6; if (!r) return out;
  const names = [...new Set(X.E.filter((e) => !e.guideOnly).map((e) => e.name))], close = () => r.toks.flatMap((t) => nearest(t, names, 3)).filter((v, i, a) => a.indexOf(v) === i).slice(0, 5), TAIL = '  If none of these is it, build it from shapes (node find.mjs --section scene shapes). Do not guess a name.';
  if (r.no) { out.push(`"${r.topic}": there is no such prop. ${r.no[0]}.`); for (const n of r.no[1].split(' ')) { const e = X.E.find((q) => q.name === n); if (e) out.push(...show(e, full)); } out.push(TAIL); return out; }
  if (r.none) { const n = close(); out.push(`"${r.topic}": nothing in the library by that name or about it.` + (n.length ? ' Nearest names: ' + n.join(', ') + '.' : ''), '  Do not guess a name. Build it from shapes (box, lathe, tube, column, blob: node find.mjs --section scene shapes), or look through node find.mjs --list.'); return out; }
  const top = r.R[0]?.[1].s ?? 0, floor = Math.max(36, top - (top >= 90 ? 32 : top >= 60 ? 18 : 45)), strong = r.R.filter(([, h]) => h.s >= floor), shown = strong.slice(0, cap), is = !r.direct && shown[0]?.[1].same ? shown[0][0].name : null, tight = !full && shown.length > 3;
  if (is) out.push(`"${r.topic}" is ${shown[0][1].name ? is : 'part of ' + is} here:`); else if (!r.direct && shown.some(([e, h]) => e.guideOnly && !h.via) && !shown.some(([e, h]) => h.name && /^prop/.test(e.kind))) { out.push(`"${r.topic}" is not a thing to add. It is a setting, or something the guides explain:`); shown.sort((a, b) => !!b[0].guideOnly - !!a[0].guideOnly); } else if (!r.direct && shown.length) out.push(`"${r.topic}": nothing is called that. The nearest there is:`);
  for (const [e] of shown) { let L = show(e, full); if (tight && L.length > 2) L = [L[0] + (e.where ? ' · ' + e.where : ''), L.find((l) => !l.startsWith('  options (defaults)') && l !== L[0] && !l.startsWith('  more:')) ?? L[1]]; out.push(...L); }
  const rest = [...strong.slice(cap), ...r.R.filter(([e, h]) => h.s < floor && h.s >= 36 && h.name && !e.guideOnly)].map(([e]) => e.name).filter((v, i, a) => a.indexOf(v) === i && !shown.some(([e]) => e.name === v)); if (rest.length) out.push('  also: ' + cut(rest.join(', '), full ? 4000 : 160));
  for (const c of r.lines) if (!shown.some(([e]) => e.line === c)) out.push(`  ${c.file} "${c.h}": ` + cut(c.text.replace(/^[-*]\s+/, ''), full ? 2000 : 250));
  for (const t of r.toks.map(stem)) { const of = X.E.filter((e) => !e.guideOnly && stem(e.kind.split(' ')[0].toLowerCase()) === t && e.name !== t); if (of.length > 1 && r.toks.length === 1) out.push(`  every ${of[0].kind}: ` + cut([...new Set(of.map((e) => e.name))].join(' '), full ? 4000 : 420)); }
  if (!r.direct && !shown.length) out.unshift(`"${r.topic}": no prop, option or sound is called that. What the guides say:`);
  if (!r.direct && !is && (!shown.length || shown.every(([e]) => /^prop/.test(e.kind)))) out.push(TAIL);
  return out; }

function sections(X, which) { const out = []; for (const g of X.G) { if (which && !flat(g.file).includes(flat(which))) continue; out.push(`${g.file === 'SKILL.md' ? g.file : 'references/' + g.file}  ${g.text.length} characters`); for (const s of g.secs) if (s.lv > 1) out.push(`${s.lv === 3 ? '      ' : '   '}${s.name}  (${s.chars}, line ${s.line + 1})`); } return out; }
function section(X, guide, want) { const g = X.G.find((q) => flat(q.file.replace('.md', '')) === flat(guide)) ?? X.G.find((q) => flat(q.file).includes(flat(guide))); if (!g) return [`No guide called "${guide}". There are: ${X.G.map((q) => q.file.replace('.md', '')).join(', ')}`];
  const T = (want.toLowerCase().match(/[a-z0-9]+/g) ?? []).map(stem), score = (s) => { const W = words(s.name); return T.filter((t) => W.has(t)).length * 10 + (flat(s.name) === flat(want) ? 50 : 0) + (flat(s.name).includes(flat(want)) ? 5 : 0) - s.lv; };
  const S = g.secs.filter((s) => s.lv > 1).map((s) => [score(s), s]).sort((a, b) => b[0] - a[0])[0]; if (!S || S[0] <= 0) return [`No section like "${want}" in ${g.file}. Its sections:`, ...sections(X, g.file).slice(1)];
  return [`${g.file}, "${S[1].name}" (lines ${S[1].line + 1} to ${S[1].end}):`, ...g.L.slice(S[1].line, S[1].end)]; }
function listing(X, want) { const groups = new Map(); for (const e of X.E) { if (e.guideOnly) continue; if (!groups.has(e.group)) groups.set(e.group, { names: [], where: e.where }); const g = groups.get(e.group); if (!g.names.includes(e.name)) g.names.push(e.name); }
  let G = [...groups]; if (want) { const t = (want.toLowerCase().match(/[a-z0-9]+/g) ?? []).map(stem), alt = { furniture: 'furniture', sounds: 'sound', sound: 'sound', props: 'prop', people: 'people', person: 'people', animals: 'animal', pets: 'animal', acts: 'acting', verbs: 'acting', acting: 'acting', textures: 'surface', surfaces: 'surface', cameras: 'camera', moves: 'move', plants: 'plant', indoor: 'room', indoors: 'room', home: 'room', lights: 'somebody', lamps: 'somebody' }[want.toLowerCase()];
    const m = G.filter(([g]) => t.every((q) => words(g).has(q)) || (alt && g.toLowerCase().includes(alt))); G = m.length ? m : G.filter(([g, v]) => g.toLowerCase().includes(want.toLowerCase()) || v.where.toLowerCase().includes(want.toLowerCase())); if (!G.length) return [`No kind called "${want}". The kinds: ${[...groups.keys()].join(' · ')}`]; }
  return G.map(([g, v]) => `${g}${v.where && !g.includes(':') ? ' (' + v.where.split(' "')[0] + ')' : ''}: ${v.names.join(' ')}`); }

// a scene's imports against the library it will run on: a wrong name is caught here, with the nearest right ones.
// Only a name that is nowhere in that file (or the files it passes on) counts as wrong, so a right scene is never stopped.
const wordIn = (lib, file, name, seen = new Set()) => { if (seen.has(file)) return false; seen.add(file); const t = read(path.join(lib, file)); return new RegExp('(^|[^\\w$])' + name.replace(/\$/g, '\\$') + '([^\\w$]|$)').test(t) || [...t.matchAll(/export\s*(?:\*|\{[^}]*\})\s*from\s*['"]\.\/([^'"]+)['"]/g)].some((m) => wordIn(lib, m[1], name, seen)); };
export function checkImports(sceneFile, lib) { const t = read(sceneFile), bad = [];
  for (const m of t.matchAll(/import\s*\{([^}]*)\}\s*from\s*['"]\.\/lib\/([\w.-]+\.js)['"]/g)) { if (!fs.existsSync(path.join(lib, m[2]))) continue; const has = exportsOf(lib, m[2]);
    for (const k of m[1].split(',')) { const n = k.trim().split(/\s+as\s+/)[0].trim(); if (n && !has.has(n) && !wordIn(lib, m[2], n)) { const d = nearest(n, [...has].filter((q) => /^[a-z]/.test(q))); bad.push(`scene.js imports "${n}" from ${m[2]}, and there is no such thing.` + (d.length ? ` Did you mean: ${d.join(', ')}?` : '') + ` Look it up: node find.mjs ${parts(n).join(' ')}. If nothing fits, build it from shapes.`); } } }
  return bad; }

if (process.argv[1] && path.resolve(process.argv[1]) === fileURLToPath(import.meta.url)) { const a = process.argv.slice(2), flag = (n) => { const i = a.indexOf('--' + n); if (i < 0) return null; const v = []; a.splice(i, 1); while (a[i] && !a[i].startsWith('--') && (n === 'section' || !v.length) && n !== 'all') v.push(a.splice(i, 1)[0]); return v; };
  const full = !!flag('all'), sec = flag('section'), secs = flag('sections'), lst = flag('list'), X = index(), out = [];
  if (secs) out.push(...sections(X, secs[0]));
  else if (sec) out.push(...(sec.length < 2 ? ['usage: node find.mjs --section <guide> <words of the heading>, e.g. --section home light', ...sections(X, sec[0])] : section(X, sec[0], sec.slice(1).join(' '))));
  else if (lst) out.push(...listing(X, lst[0]));
  else if (!a.length) out.push('usage: node find.mjs <what you are looking for> | --list [kind] | --sections [guide] | --section <guide> <heading>');
  else { const q = a.join(' '); let R;
    if (q.includes(',')) R = q.split(',').map((t) => ask(X, t, { all: full })).filter(Boolean);
    else { const one = ask(X, q, { all: full }), n = one?.toks.length ?? 0; R = [one];
      if (n > 1 && !one.R.some(([, h]) => h.s >= 60) && one.toks.every((t) => ask(X, t).direct)) R = one.toks.map((t) => ask(X, t, { all: full }));        // "sofa lamp rug": three things, not one
    }
    R.filter(Boolean).forEach((r, i) => { if (i) out.push(''); out.push(...print(X, r, full)); }); }
  console.log(out.join('\n')); }
