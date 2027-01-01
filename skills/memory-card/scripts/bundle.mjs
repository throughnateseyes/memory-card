// Pack a memory card project into one HTML file that opens anywhere (three.js still loads from its CDN).
//   node bundle.mjs <project folder> [out.html] [--page index.html]
// A gift: say who it is for, who it is from, or a short note, and the file opens on a cover, the card itself, with those words on it.
// One press or tap reads the card, plays the film once, and leaves them in the level. See references/gift.md.
//   node bundle.mjs <project folder> --to "Mum" --from "Nate" --note "Christmas 2026" --out gift.html
//     --art 4 | picture.jpg | none    the small picture on the card: a second of the film (it chooses one by itself), a picture of yours, or none
//     --no-pictures                 leave out the real pictures of taken({ picture }): the views still line up
//     --front front.jpg               also save a picture of the cover, to send beside the file
// --light: work the light and the sound out now and carry them inside the file, so the place opens in about half the time and does not stop to compose its music. Needs Chrome; about 1 to 3 MB more
import fs from 'node:fs';
import os from 'node:os';
import path from 'node:path';
import { fileURLToPath, pathToFileURL } from 'node:url';

const args = process.argv.slice(2), pages = args.indexOf('--page'), page = pages >= 0 ? args.splice(pages, 2)[1] : 'index.html';
const take = (n) => { const i = args.indexOf('--' + n); if (i < 0) return null; const v = args.splice(i, 2)[1]; if (v == null || /^--(to|from|note|art|front|out|page)$/.test(v)) { console.error(`--${n} needs something after it`); process.exit(2); } return v; }, tidy = (v) => (v ?? '').replace(/\s+/g, ' ').trim();
const gift = { to: tidy(take('to')), from: tidy(take('from')), note: tidy(take('note')) }, artArg = take('art'), front = take('front'), given = !!(gift.to || gift.from || gift.note);
if (!given && (artArg != null || front != null)) { console.error('--art and --front belong to a gift: add --to, --from or --note.'); process.exit(2); }
for (const [k, most] of [['to', 60], ['from', 60], ['note', 140]]) if ([...gift[k]].length > most) { console.error(`--${k} is written on a small card: keep it under ${most} letters (it has ${[...gift[k]].length}).`); process.exit(2); }
const lit = args.indexOf('--light'); if (lit >= 0) args.splice(lit, 1); const bare = args.indexOf('--no-pictures'); if (bare >= 0) args.splice(bare, 1); let real = 0;   // the real pictures of taken({ picture: '...' }) stay at home
const named = args.indexOf('--out'), outArg = named >= 0 ? args.splice(named, 2)[1] : null, [dir, out = outArg ?? 'scene.html'] = args;
if (!dir) { console.error('usage: node bundle.mjs <project folder> [out.html]'); process.exit(2); }

// Each local module becomes a function that returns its exports; imports from packages are lifted to the top once.
const modules = [], seen = new Map(), outside = new Map(), deep = [], wanted = new Map();
function load(file) {
  if (seen.has(file)) return seen.get(file);
  const id = 'm' + seen.size; seen.set(file, id);
  modules.push({ id, code: convert(fs.readFileSync(file, 'utf8'), path.dirname(file)) });
  return id;
}
function convert(src, from) {
  const names = [];
  // pictures the scene loads (photo('tex/wall.jpg')) travel inside the file
  src = src.replace(/(['"])((?:\.\/)?[\w\-./ ]+\.(?:jpe?g|png|webp))\1/gi, (all, _, f, at, whole) => { if (/\bref:\s*$/.test(whole.slice(Math.max(0, at - 12), at))) return all;      /* ref: 'refs/a-1.jpg' only says which picture a camera was matched to: the picture itself stays at home */ if (/\bpicture:\s*$/.test(whole.slice(Math.max(0, at - 14), at))) { if (bare >= 0) return 'null'; if (fs.existsSync(path.join(dir, f))) real++; } const p = path.join(dir, f); return fs.existsSync(p) ? `'data:image/${path.extname(f).slice(1).toLowerCase().replace('jpg', 'jpeg')};base64,${fs.readFileSync(p).toString('base64')}'` : all; });
  let code = src.replace(/^import\s+([\s\S]*?)\s+from\s+['"]([^'"]+)['"];?/gm, (_, what, spec) => {
    if (!spec.startsWith('.')) { const k = 'x' + (outside.get(spec) ?? (outside.set(spec, outside.size), outside.get(spec))); return bind(what, k, src); }
    return bind(what, load(path.resolve(from, spec)), src);
  });
  code = code.replace(/^export\s*(\*|\{[^}]*\})\s*from\s*['"](\.[^'"]+)['"];?/gm, (_, what, spec) => {                 // export * from, export { a } from
    const id = load(path.resolve(from, spec)); if (what === '*') names.push(`...${id}`); else for (const n of what.slice(1, -1).split(',').map((q) => q.trim()).filter(Boolean)) { const [x, y] = n.split(/\s+as\s+/); wanted.set(`${id} ${x}`, [id, x]); names.push(`${y ?? x}: ${id}.${x}`); }
    return `const _from_${id} = ${id};`; });
  code = code.replace(/import\(\s*['"](\.[^'"]+)['"]\s*\)/g, (_, spec) => `Promise.resolve(${load(path.resolve(from, spec))})`);   // modules loaded on demand
  code = code.replace(/^export\s+default\s+(async\s+)?function\s*(\w*)/gm, (_, a = '', n) => { const id = n || '_default'; names.push(`default: ${id}`); return `${a}function ${id}`; });
  const lists = code.match(/^export\s+(?:const|let)\s.*$/gm) ?? [];
  code = code.replace(/^export\s+((?:async\s+)?function\*?|const|let|class)\s+(\w+)/gm, (_, k, n) => { names.push(n); return `${k} ${n}`; });
  code = code.replace(/^export\s*\{([^}]*)\};?/gm, (_, list) => { list.split(',').map((s) => s.trim()).filter(Boolean).forEach((s) => { const [a, b] = s.split(/\s+as\s+/); names.push(b ? `${b}: ${a}` : a); }); return ''; });
  return { code, names, lists };
}
function bind(what, id, src) {
  const ns = what.match(/^\*\s+as\s+(\w+)$/);
  if (ns) { for (const [, n] of src.matchAll(new RegExp(`\\b${ns[1]}\\.(\\w+)`, 'g'))) if (!wanted.has(`${id} ${n}`)) wanted.set(`${id} ${n}`, [id, n, 'maybe']); return `const ${ns[1]} = ${id};`; }      // import * as S: whatever is asked of S, S.sign, is wanted too, but a miss is not an error
  const [, def, named] = what.match(/^(?:(\w+)\s*,?\s*)?(?:(\{[\s\S]*\}))?$/) ?? [];
  if (named) for (const n of named.slice(1, -1).split(',').map((s) => s.trim().split(/\s+as\s+/)[0]).filter(Boolean)) wanted.set(`${id} ${n}`, [id, n]);
  return `${def ? `const ${def} = ${id}.default;` : ''}${named ? `const ${named.replace(/\s+as\s+/g, ': ')} = ${id};` : ''}`;
}
let html = fs.readFileSync(path.join(dir, page), 'utf8');
html = html.replace(/<script type="module">([\s\S]*?)<\/script>/, (_, src) => {
  const main = convert(src, dir);
  // the second name of `export const A = 1, B = 2` is found by who asks for it, through any number of `export * from`
  const has = (id, n, test) => { const m = modules.find((q) => q.id === id); return !!m && (test(m, n) || m.code.names.some((x) => x.startsWith('...') && has(x.slice(3), n, test))); };
  const said = (m, n) => m.code.names.some((x) => x.split(':')[0] === n), second = (m, n) => { if (!m.code.lists.some((l) => new RegExp(`,\\s*${n}\\s*=[^=>]`).test(l))) return false; m.code.names.push(n); return true; };
  const find = (id, n) => has(id, n, said) || has(id, n, second);                       // names said outright first, or a variable of that name in another file could win
  for (const [id, n, maybe] of wanted.values()) if (id[0] === 'm' && !find(id, n) && !maybe) { console.error(`${[...seen].find(([, i]) => i === id)[0]} has no export called ${n}`); process.exit(1); }
  const head = [...outside].map(([spec, i]) => `import * as x${i} from '${spec}';`).join('\n');
  const body = modules.slice().reverse().sort((a, b) => depth(b.id) - depth(a.id)).map((m) => `const ${m.id} = (() => {\n${m.code.code}\nreturn { ${m.code.names.join(', ')} };\n})();`).join('\n');
  return `<script type="module">\n${head}\n${body}\n${main.code}\n</script>`;
});
// A module that others use must come first: order by how deep its users are.
function depth(id) { if (deep.includes(id)) { console.error('These modules import each other in a circle, so they cannot be packed into one file: ' + [...seen].filter(([, m]) => deep.slice(deep.indexOf(id)).includes(m)).map(([f]) => path.basename(f)).join(', ')); process.exit(1); } deep.push(id); try { const users = modules.filter((m) => m.id !== id && new RegExp(`= ${id}[.;]`).test(m.code.code)); return users.length ? 1 + Math.max(...users.map((u) => depth(u.id))) : 0; } finally { deep.pop(); } }
const edits = path.join(dir, 'director.json');                                        // the Director's and Edit mode's changes travel inside the file
if (fs.existsSync(edits)) {
  let saved = null; try { saved = JSON.stringify(JSON.parse(fs.readFileSync(edits, 'utf8'))).replace(/</g, '\\u003c'); } catch (e) { console.warn('director.json is not valid JSON, so it was left out: ' + e.message); }
  if (saved) html = html.replace('</body>', () => `<script type="application/json" id="mc-direction">${saved}</script>\n</body>`);   // a function, so a $ in a name stays a $
}
// textures the scene names in some other way, such as photo(`tex/${n}.png`), travel as a list that photo() looks in first
const texDir = path.join(dir, 'tex'), rest = {}; if (fs.existsSync(texDir)) for (const f of fs.readdirSync(texDir)) { const mime = { '.png': 'png', '.jpg': 'jpeg', '.jpeg': 'jpeg', '.webp': 'webp' }[path.extname(f).toLowerCase()]; if (!mime || /sheet\.jpg$/.test(f)) continue; const data = `data:image/${mime};base64,${fs.readFileSync(path.join(texDir, f)).toString('base64')}`; if (!html.includes(data)) rest['tex/' + f] = data; }
if (Object.keys(rest).length) html = html.replace('<script type="module">', () => `<script>globalThis.__mcFiles = ${JSON.stringify(rest)};</script>\n<script type="module">`);
if (lit >= 0) html = await withLight(html);
if (!given) { fs.writeFileSync(out, html); console.log(`saved ${out} (${Math.round(html.length / 1024)} KB)`); }
else await wrapped(html);
if (real) console.log(`note: ${real} real picture${real > 1 ? 's travel' : ' travels'} inside this file. To share it without, pack it with --no-pictures.`);

/* ---------- the light, worked out once: open the packed page, let it bake, and keep what it found ---------- */
async function withLight(page) {
  const { launch, ready } = await import('./chrome.mjs'), tmp = path.join(fs.mkdtempSync(path.join(os.tmpdir(), 'mc-light-')), 'scene.html'); let chrome = null;
  try { fs.writeFileSync(tmp, page.replace('<script type="module">', () => '<script>globalThis.__mcKeepLight = true;</script>\n<script type="module">')); chrome = await launch({ width: 1280, height: 720 }); await chrome.go(pathToFileURL(tmp).href + '?hold=1'); await ready(chrome, { seconds: 90 });
    const b64 = await chrome.run(`(async () => { const z = new Uint8Array(await new Response(new Blob([__mc.lightOut()]).stream().pipeThrough(new CompressionStream('gzip'))).arrayBuffer()); let s = ''; for (let i = 0; i < z.length; i += 32768) s += String.fromCharCode(...z.subarray(i, i + 32768)); return btoa(s); })()`);
    if (!/^[\w+/=]+$/.test(b64 ?? '')) throw new Error('the page gave no light back'); console.log(`light: ${Math.round(b64.length / 1024)} KB carried inside`);
    let heard = ''; try { heard = await chrome.run('__mc.sound?.keep ? __mc.sound.keep().then((k) => (Object.keys(k).length ? JSON.stringify(k) : "")) : ""') ?? ''; if (heard && !/^\{"[\w":{},+/=.-]+\}$/.test(heard)) throw new Error('the page gave no sound back'); if (heard) console.log(`sound: ${Math.round(heard.length / 1024)} KB carried inside`); } catch (e) { heard = ''; console.warn(`note: the sound was not worked out beforehand, so the place does it when it opens: ${String(e.message).split('\n')[0]}`); }
    return page.replace('<script type="module">', () => `<script type="text/plain" id="mc-light">${b64}</script>\n${heard && `<script type="text/plain" id="mc-sound">${heard}</script>\n`}<script type="module">`); }
  catch (e) { console.warn(`note: the light was not worked out beforehand, so the place does it when it opens: ${String(e.message).split('\n')[0]}`); return page; }
  finally { await chrome?.close(); fs.rmSync(path.dirname(tmp), { recursive: true, force: true }); }
}

/* ---------- a gift: the cover, its title, the picture on the card ---------- */
// The dedication is somebody's own words. It goes in as data (JSON with every <, > and & written as \u003c and so on) and as an escaped title; the cover puts it on the page as text.
function cover(page, data) {
  const code = fs.readFileSync(path.join(path.dirname(fileURLToPath(import.meta.url)), '..', 'assets', 'lib', 'mc-gift.js'), 'utf8'); if (/<\/script/i.test(code)) throw new Error('mc-gift.js must not contain a closing script tag');
  const esc = (t) => t.replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;').replace(/"/g, '&quot;'), json = JSON.stringify(data).replace(/[<>&\u2028\u2029]/g, (c) => '\\u' + c.charCodeAt(0).toString(16).padStart(4, '0'));
  // the title is all a chat shows of a file: "For Mum: Christmas 2026"
  const t = esc(data.to ? `For ${data.to}` + (data.note ? `: ${data.note}` : data.from ? `, from ${data.from}` : '') : data.note ? data.note + (data.from ? `, from ${data.from}` : '') : `From ${data.from}`), head = `<title>${t}</title>\n<meta property="og:title" content="${t}">`;
  page = /<title>[\s\S]*?<\/title>/.test(page) ? page.replace(/<title>[\s\S]*?<\/title>/, () => head) : page.replace('</head>', () => head + '\n</head>');
  if (!page.includes('<script type="module">')) throw new Error('This page has no module script to put the cover before.');
  return page.replace('<script type="module">', () => `<script type="application/json" id="mc-gift">${json}</script>\n<script>\n${code}</script>\n<script type="module">`);
}
async function wrapped(page) {
  const data = { ...Object.fromEntries(Object.entries(gift).filter(([, v]) => v)) }, save = () => { const h = cover(page, data); fs.writeFileSync(out, h); return h; }, url = pathToFileURL(path.resolve(out)).href;
  const file = artArg && artArg !== 'none' && !/^\d+(\.\d+)?$/.test(artArg) ? artArg : null; let chrome = null, pictured = false, size = save().length;
  if (file) { const mime = { '.png': 'png', '.jpg': 'jpeg', '.jpeg': 'jpeg', '.webp': 'webp' }[path.extname(file).toLowerCase()]; if (!mime || !fs.existsSync(file)) { console.error(`--art ${file}: there is no picture there (jpg, png or webp), a second of the film, or "none".`); process.exit(2); }
    const b = fs.readFileSync(file); if (b.length > 6e5) console.warn(`${file} is ${Math.round(b.length / 1024)} KB, and the card shows it about 300 pixels wide: a 640 x 400 picture is plenty.`); data.art = `data:image/${mime};base64,${b.toString('base64')}`; size = save().length; }
  try {
    if (artArg !== 'none' && !file || front) { const { launch, ready } = await import('./chrome.mjs'); chrome = await launch({ width: 540, height: 540 });
      if (artArg !== 'none' && !file) {                                               // a frame of the film, in the machine's own look, straight from the packed file
        await chrome.go(url + '?hold=1&size=640x400'); await ready(chrome, { seconds: 60 });
        // a third of the way in, unless that moment is nearly black or nearly blank (a fade, a wall): then the liveliest of four moments
        const got = await chrome.run(`(() => { const c = __mc.renderer.domElement, k = document.createElement('canvas'), g = k.getContext('2d', { willReadFrequently: true }); k.width = 64; k.height = 40;
          const at = (t) => { __mc.seek(t); const u = c.toDataURL('image/jpeg', 0.84); g.drawImage(c, 0, 0, 64, 40); const d = g.getImageData(0, 0, 64, 40).data; let m = 0, q = 0; for (let i = 0; i < d.length; i += 4) { const l = (d[i] * 0.3 + d[i + 1] * 0.59 + d[i + 2] * 0.11) / 255; m += l; q += l * l; } m /= 2560; return { u, mean: m, spread: Math.sqrt(Math.max(0, q / 2560 - m * m)) }; };
          const asked = ${artArg ?? 'null'}; if (asked != null) return at(asked).u; const D = __mc.duration, first = at(D * 0.3); if (first.mean > 0.07 && first.spread > 0.07) return first.u;
          return [first, ...[0.5, 0.15, 0.72].map((f) => at(D * f))].sort((a, b) => b.spread - a.spread)[0].u; })()`);
        if (/^data:image\/jpeg;base64,/.test(got ?? '')) { data.art = got; size = save().length; } }
      if (front) { const type = /\.png$/i.test(front) ? 'png' : 'jpeg'; await chrome.cdp('Emulation.setDeviceMetricsOverride', { width: 540, height: 540, deviceScaleFactor: 2, mobile: false });
        await chrome.go(url + '?front=1'); await ready(chrome, { seconds: 30 }).catch(() => {});                  // with the level loaded the card is in its own typeface; without, it is still a card
        await chrome.run(`Promise.race([document.fonts.ready, new Promise((r) => setTimeout(r, 3000))]).then(() => new Promise((r) => setTimeout(r, 400))).then(() => 1)`);
        const shot = await chrome.cdp('Page.captureScreenshot', { format: type, ...(type === 'jpeg' && { quality: 93 }) }); fs.mkdirSync(path.dirname(path.resolve(front)), { recursive: true }); fs.writeFileSync(front, Buffer.from(shot.data, 'base64')); pictured = true; } }
  } catch (e) { console.warn(`${data.art || artArg === 'none' ? 'The picture of the cover was not made' : 'The card has no picture on it'}: ${String(e.message).split('\n')[0]}\nThe gift itself is saved and works. Chrome and the internet are needed for the picture.`); }
  finally { await chrome?.close(); }
  console.log(`saved ${out} (${Math.round(size / 1024)} KB): it opens on a card${gift.to ? ' for ' + gift.to : ''}${gift.from ? ' from ' + gift.from : ''}${data.art ? ', with a picture of the place on it' : ''}` + (pictured ? `\nsaved ${front}: the front of the card. Open it and look.` : ''));
}
