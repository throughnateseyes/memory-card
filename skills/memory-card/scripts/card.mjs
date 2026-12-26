// The memory card: characters and places that outlive any one project.
//   node card.mjs list                                   who and what is on it
//   node card.mjs save <project> <name>                  put somebody from that project on it, by the name they have in the scene
//   node card.mjs save <project> <name> --json '{...}'   or from the JSON that describe(who) gives
//   node card.mjs code <name>                            the line that brings them into a scene
//   node card.mjs delete <name>
// It is ~/.memory-card/card.json, or the folder in MEMORY_CARD. Outside the skill, so an update never loses anybody.
import fs from 'node:fs';
import os from 'node:os';
import path from 'node:path';
import { pathToFileURL } from 'node:url';
const dir = () => process.env.MEMORY_CARD || path.join(os.homedir(), '.memory-card'), file = () => path.join(dir(), 'card.json');
export const slug = (s) => String(s ?? '').trim().toLowerCase().normalize('NFD').replace(/[\u0300-\u036f]/g, '').replace(/[^a-z0-9]+/g, '-').replace(/^-+|-+$/g, '');
export function read() { try { const d = JSON.parse(fs.readFileSync(file(), 'utf8')); return Array.isArray(d) ? d : []; } catch (e) { if (e.code === 'ENOENT') return []; throw new Error(`${file()} is damaged (${e.message}). It was left alone.`); } }
export function write(items) { fs.mkdirSync(dir(), { recursive: true }); const f = file(), t = f + '.new'; fs.writeFileSync(t, JSON.stringify(items, null, 1)); fs.renameSync(t, f); }
export function put(item) { if (!item || typeof item !== 'object' || !slug(item.name)) throw new Error('an item needs a name'); const id = item.id || slug(item.name), all = read().filter((x) => x.id !== id), it = { kind: 'character', date: new Date().toISOString().slice(0, 10), ...item, id }; write([...all, it]); return it; }
export const drop = (id) => { const all = read(), left = all.filter((x) => x.id !== id); if (left.length === all.length) return false; write(left); return true; };
// open the project and ask the scene who that is
async function ask(project, name) {
  const { launch, ready } = await import('./chrome.mjs'), { serve } = await import('./serve.mjs'), { server, port } = await serve(project); let c;
  try { c = await launch({ width: 320, height: 180 }); await c.go(`http://127.0.0.1:${port}/?hold=1&size=320x180`); await ready(c);
    const r = await c.run(`import(new URL('lib/mc-cast.js', location.href).href).then((m) => { const who = __mc.actors.filter((w) => w.userData.card), q = ${JSON.stringify(slug(name))}, f = who.find((w) => (w.name || '').toLowerCase() === ${JSON.stringify(String(name).toLowerCase())}) ?? who.find((w) => (w.name || '').toLowerCase().replace(/[^a-z0-9]+/g, '-') === q); return f ? m.describe(f) : { none: who.map((w) => w.name).filter(Boolean) }; })`);
    if (r.none) throw new Error(`Nobody called "${name}" in ${project}. There are: ${r.none.join(', ') || 'none with a name'}`); return r; } finally { await c?.close(); server.close(); }
}
async function main() {
  const [verb, a, b] = process.argv.slice(2), j = process.argv.indexOf('--json'), stop = (m) => { console.error(m); process.exit(2); };
  try { if (verb === 'list') { const all = read(); if (!all.length) console.log(`Nobody on the memory card yet (${file()}).`); for (const x of all) console.log(`${x.id.padEnd(16)} ${x.kind.padEnd(10)} ${x.name}  ${x.date}`); }
    else if (verb === 'save') { if (!a || !b) stop('usage: node card.mjs save <project> <name>'); const data = j < 0 ? await ask(a, b) : JSON.parse(process.argv[j + 1]), it = put({ name: data.name ?? b, data }); console.log(`saved ${it.name} as ${it.id}`); }
    else if (verb === 'code') { const x = read().find((q) => q.id === slug(a)); if (!x) stop(`Nobody called "${a}" on the card. There are: ${read().map((q) => q.id).join(', ') || 'none'}`); console.log(`import { fromCard } from './lib/mc-cast.js';\nconst ${x.id.replace(/-(\w)/g, (_, c) => c.toUpperCase())} = fromCard(${JSON.stringify(x.data)}, { at: [0, 0, 0], rot: 0 });   // stand them where you want them`); }
    else if (verb === 'delete') console.log(drop(slug(a)) ? 'deleted ' + a : `Nobody called "${a}" on the card.`); else stop('usage: node card.mjs list | save <project> <name> | code <name> | delete <name>'); } catch (e) { stop(e.message); } }
// not awaited here: serve.mjs imports this file, and would wait for it for ever
if (process.argv[1] && import.meta.url === pathToFileURL(process.argv[1]).href) main();
