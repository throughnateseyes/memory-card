// Many pictures, one memory. Point the skill at several pictures (or clips) and it starts ONE project out of all of them.
//
//   node album.mjs <project> lane.jpg stop.jpg pool.jpg         different places: a chapter for each, in this order, in one film and one level
//   node album.mjs <project> a.jpg b.jpg c.jpg --same           the same place seen three times: one scene, one camera for each picture
//   node album.mjs <project> lane1.jpg+lane2.jpg pool.jpg       a + joins pictures of the same place inside one chapter
//   --names lane,stop,pool    what to call them: shots, chapters and the files in refs/ (short, letters and digits)
//   --times morning,noon,dusk the hour of each chapter, when the day should move on (or 'keep' for what the picture shows)
//   --chapters                they are different places, whatever they look like          --title "A day somewhere warm"
// With neither --same nor --chapters it guesses from colours and light, and says what it guessed. Look at the pictures yourself: you see more than it does.
//
// Every picture is measured as from.mjs measures one, into <project>/refs: NAME-grid.jpg (look at these), NAME-1.jpg, NAME.json.
// Writes the first scene.js when there is none. An existing scene.js is never touched: what it would have written goes to refs/album-scene.js.
// Nothing leaves this computer. How to go on from here: references/album.md
import fs from 'node:fs';
import path from 'node:path';
import { spawnSync } from 'node:child_process';
import { fileURLToPath } from 'node:url';
import { matchedText } from './match.mjs';

const FLAGS = new Set(['same', 'chapters']), A = process.argv.slice(2), opt = {}, args = []; for (let i = 0; i < A.length; i++) A[i].startsWith('--') ? (opt[A[i].slice(2)] = FLAGS.has(A[i].slice(2)) || A[++i]) : args.push(A[i]);
const stop = (m, c = 1) => { console.error(m); process.exit(c); }, here = path.dirname(fileURLToPath(import.meta.url)), q = (x) => (/[^\w@%+=:,./-]/.test(x) ? `"${x}"` : x), r1 = (x, d = 1) => +(+x).toFixed(d);
const dir = args.shift(); if (!dir || !args.length) stop('usage: node album.mjs <project> <picture or clip> <picture or clip> ... [--same | --chapters] [--names a,b,c] [--times morning,noon,dusk] [--title "..."]', 2);
if (opt.same === true && opt.chapters === true) stop('--same and --chapters cannot both be true. Pictures of one place inside a chapter are joined with +: a.jpg+b.jpg c.jpg', 2);
// the groups as given: a+b is one place
let groups = args.map((a) => (fs.existsSync(a) ? [a] : a.split('+'))); const files = groups.flat(), joined = groups.some((g) => g.length > 1);
for (const f of files) if (!fs.existsSync(f) || !fs.statSync(f).isFile()) stop('No file ' + f, 2);
if (files.length < 2) stop(`One picture is a job for from.mjs:  node from.mjs ${q(dir)} ${q(files[0])}`, 2); if (files.length > 12) stop('That is ' + files.length + ' pictures. An album holds up to 12, and reads best with 3 to 5: choose the ones that tell it.', 2);
if (joined && (opt.same === true || opt.chapters === true)) stop('Pictures joined with + already say which place is which: leave out --same and --chapters.', 2);

/* ---------- names ---------- */
const COUNT = ['one', 'two', 'three', 'four', 'five', 'six', 'seven', 'eight', 'nine', 'ten', 'eleven', 'twelve'], okName = (n) => /^[a-z][a-z0-9]{0,15}$/.test(n) && n !== 'film';
let names = typeof opt.names === 'string' ? opt.names.split(',').map((n) => n.trim()) : files.map((f) => path.basename(f, path.extname(f)).toLowerCase().replace(/[^a-z0-9]+/g, ''));
if (typeof opt.names === 'string') { if (names.length !== files.length) stop(`--names has ${names.length} name${names.length === 1 ? '' : 's'} for ${files.length} pictures. One each, in the same order.`, 2); const bad = names.find((n) => !okName(n)); if (bad != null) stop(`"${bad}" will not do as a name: a letter first, then letters and digits, 16 at most, and not "film".`, 2); if (new Set(names).size < names.length) stop('--names: every picture needs a name of its own.', 2); }
else if (names.some((n) => !okName(n) || n.length > 12) || new Set(names).size < names.length) names = files.map((_, i) => COUNT[i]);
const times = typeof opt.times === 'string' ? opt.times.split(',').map((t) => t.trim()) : null, TIMES = (() => { try { const src = fs.readFileSync(path.join(here, '..', 'assets', 'lib', 'mc-core.js'), 'utf8'), k = src.slice(src.indexOf('export const TIMES')).split('\n};')[0].match(/^ {2}(\w+): \{/gm); if (k?.length) return k.map((x) => x.trim().split(':')[0]); } catch { /* fall through */ } return ['morning', 'noon', 'golden', 'dusk', 'night', 'overcast']; })();

/* ---------- the project, and every picture measured ---------- */
const scenePath = path.join(dir, 'scene.js'), fresh = !fs.existsSync(scenePath);
if (fresh) { const r = spawnSync(process.execPath, [path.join(here, 'new.mjs'), dir], { encoding: 'utf8' }); if (r.status) stop(r.stderr || r.stdout); }
const P = [];
for (const [i, f] of files.entries()) {
  const r = spawnSync(process.execPath, [path.join(here, 'from.mjs'), dir, f, '--as', names[i]], { encoding: 'utf8' }); if (r.status) stop(`${path.basename(f)}: ${(r.stderr || r.stdout).trim()}`);
  const R = JSON.parse(fs.readFileSync(path.join(dir, 'refs', names[i] + '.json'), 'utf8')), k = R.shots.reduce((a, s, j) => (s.to - s.from > R.shots[a].to - R.shots[a].from ? j : a), 0), S = R.shots[k], fr = R.frames.find((x) => x.shot === k) ?? R.frames[0];
  P.push({ name: names[i], file: f, R, S, aspect: R.size[0] / R.size[1], ref: fr.file, grid: `refs/${names[i]}-grid.jpg`, video: R.seconds > 0, group: groups.findIndex((g) => g.includes(f)) });
  console.log(`${String(i + 1).padStart(2)}  ${names[i].padEnd(10)} ${path.basename(f)}  ${R.size.join('x')}${R.seconds ? `, ${R.seconds} s` : ''}  ${S.time}, ${S.cam ? `camera ${Math.round(S.sure * 100)}% sure` : 'camera a guess'}, eye line ${Math.round(S.horizon * 100)}% down, lens ${S.lens}°`);
}

/* ---------- one place or several? ---------- */
const rgb = (x) => [1, 3, 5].map((i) => parseInt(x.slice(i, i + 2), 16)), far = (a, b) => Math.hypot(a[0] - b[0], a[1] - b[1], a[2] - b[2]) / 441;
const pal = (s) => s.colours.map((c) => ({ c: rgb(c.hex), w: c.share / 100 })), one = (X, Y) => X.reduce((sum, p) => sum + p.w * Math.min(...Y.map((y) => far(p.c, y.c))), 0) / Math.max(0.01, X.reduce((sum, p) => sum + p.w, 0));
// 0: the same colours in the same light. Two pictures of one place come out under 0.1, two places seldom do
const apart = (a, b) => (one(pal(a.S), pal(b.S)) + one(pal(b.S), pal(a.S))) / 2 + Math.abs(a.S.brightness - b.S.brightness) * 0.4 + Math.abs(a.S.warmth - b.S.warmth) * 0.5 + Math.abs(a.S.saturation - b.S.saturation) * 0.3 + (Math.abs(Math.log(a.aspect / b.aspect)) > 0.2 ? 0.03 : 0);
let why = '';
if (!joined) {
  let worst = 0; for (let i = 0; i < P.length; i++) for (let j = i + 1; j < P.length; j++) worst = Math.max(worst, apart(P[i], P[j]));
  const same = opt.same === true ? true : opt.chapters === true ? false : worst < 0.1;
  why = opt.same === true || opt.chapters === true ? 'as you said' : `a guess: their colours and light are ${same ? 'alike' : 'not alike'} (${r1(worst, 2)} apart; one place stays under 0.1)`;
  groups = same ? [files] : files.map((f) => [f]); for (const p of P) p.group = groups.findIndex((g) => g.includes(p.file));
}
const G = groups.map((g, i) => { const pics = P.filter((p) => p.group === i); return { name: pics[0].name, pics }; }), album = G.length > 1;
if (times) { if (!album) stop('--times is for chapters. One place has one hour: set time in settings.', 2); if (times.length !== G.length) stop(`--times has ${times.length} for ${G.length} chapters. One each, in order.`, 2); const bad = times.find((t) => t !== 'keep' && !TIMES.includes(t)); if (bad) stop(`No time "${bad}". Times: ${TIMES.join(', ')} (or keep).`, 2); }
G.forEach((g, i) => { g.time = times && times[i] !== 'keep' ? times[i] : g.pics[0].S.time; g.own = g.time === g.pics[0].S.time; });

/* ---------- the first scene.js ---------- */
const isSky = (s) => { const [a, , b] = rgb(s.sky[0]), [r2, g2, b2] = rgb(s.sky[1]), l = (r2 * 0.3 + g2 * 0.59 + b2 * 0.11) / 255; return s.edge > 0.22 && (b >= a - 4 || l > 0.8 || l < 0.18); };
const S0 = P[0].S, mean = (k) => P.reduce((a, p) => a + p.S[k], 0) / P.length, con = mean('saturation') > 0.45 && mean('brightness') > 0.4 ? 'cube' : mean('brightness') < 0.42 || mean('saturation') < 0.24 ? 'ps2' : 'pixel', vib = (s) => r1(s.saturation > 0.45 ? 1.5 : s.saturation > 0.25 ? 1.35 : 1.15, 2);
const cam = (p) => (p.S.cam ? matchedText(p.S.cam) : `level(1.6, ${p.S.horizon}, ${p.S.lens})`), shape = (p) => (p.S.cam ? '' : `, aspect: ${r1(p.aspect, 3)}`), more = (p) => `, ref: '${p.ref}', move: ${p.S.move ? `asFilmed(${JSON.stringify(p.S.move.keys)}, { size: 1, back: true${p.S.move.track ? `, track: ${p.S.move.track}` : ''} })` : 'sway(4, 0.5)'}`;
const tallNote = (p, pad) => (p.aspect < 0.9 ? `\n${pad}// This picture is tall. In a wide film its camera looks steeply up: both(this camera, { from, to, lens }) keeps it for tall frames and gives wide ones their own (references/album.md)` : '');
const shot = (p, anchor, pad) => `${pad}s.shot('${p.name}', { ...${anchor ? `tie(s.shots.${anchor.name}, ${p.S.cam ? cam(p) : `{ ...${cam(p)}${shape(p)} }`}, [ /* [[0.3, 0.8], [0.6, 0.75]], */ ])` : cam(p) + shape(p)}${more(p)} });${tallNote(p, pad)}`;
const sure = (p) => (p.S.cam ? `worked out from the edges in the picture (${Math.round(p.S.sure * 100)}% sure), its height a guess` : 'a guess: level(eye height, how far down the eye line is, lens)');
const ahead = (p, m) => { const a = (p.S.cam?.yaw ?? 0) * Math.PI / 180; return [r1(Math.sin(a) * m, 2), 0, r1(-Math.cos(a) * m, 2)]; }, facing = (p) => { const a = (p.S.cam?.yaw ?? 0) * Math.PI / 180; return r1(Math.atan2(Math.sin(a), -Math.cos(a)), 2); };
const secs = (p) => (p.video ? Math.max(4, Math.min(6, r1(p.S.to - p.S.from))) : 5), uses = (k) => P.some(k), imp = `import { ${uses((p) => p.S.cam) ? 'matched, ' : ''}${uses((p) => !p.S.cam) ? 'level, ' : ''}sway, ${uses((p) => p.S.move) ? 'asFilmed, ' : ''}seen, seenBox } from './lib/mc-core.js';\nimport { floor, motes } from './lib/mc-shapes.js';`;
const title = typeof opt.title === 'string' ? opt.title.replace(/'/g, '\u2019') : album ? 'Untitled day' : 'Untitled place', list = P.map((p) => path.basename(p.file)).join(', ');
const tieNote = (pad) => `${pad}// The other pictures of this place: tie each camera to the first by spots ON THE GROUND that both pictures show,\n${pad}// [[across, down in '${'ANCHOR'}'], [across, down in this one]], read off the two grids. One pair moves the camera to where it stood; two also turn it and set its height.\n${pad}// Frames of one clip in which the camera only turned: add { stay: true } after the pairs, and one pair is enough.`;
let text;
if (!album) {
  const [a, ...rest] = G[0].pics;
  text = `// Built from ${P.length} pictures of one place: ${list}. One scene, and one camera for each picture.
// Look at the grids (${P.map((p) => p.grid).join(', ')}), make the cameras exact and agree, then build the place once: references/album.md
${imp}
import { tie } from './lib/mc-album.js';

export const settings = {
  title: '${title}', time: '${S0.time}', console: '${con}', lens: ${S0.lens},
${isSky(S0) ? `  sky: { top: '${S0.sky[0]}', mid: '${S0.sky[1]}', low: '${S0.sky[2]}' },          // read above the horizon line of ${a.name}: clean it up by eye\n` : ''}  look: { vib: ${vib(S0)} },
};

export default function scene(s) {
  // ${a.name} is the anchor: the place is built in its space. Its camera was ${sure(a)}. Make it exact first: node match.mjs ... ${a.name} (references/photo.md)
${shot(a, null, '  ')}
${tieNote('  ').replace('ANCHOR', a.name)}
${rest.map((p) => shot(p, a, '  ')).join('\n')}
  // the ground under a spot of a picture, read off that picture's grid: at.${a.name}(0.4, 0.7)
  const at = { ${P.map((p) => `${p.name}: (u, v, o = {}) => seen(s.shots.${p.name}, u, v, o)`).join(', ')} };

  s.add(floor([120, 120], { tex: 'concrete', color: '${S0.ground}' }));
  // s.add(palm({ at: at.${a.name}(0.7, 0.62) }));     // one place, built once: every camera must find it where its picture has it
  motes(s, { kind: 'dust', n: 40 });
  s.film([${P.map((p) => `{ shot: '${p.name}', seconds: ${secs(p)} }`).join(', ')}]);
}
`;
} else {
  const block = (g, i) => { const [a, ...rest] = g.pics, next = G[(i + 1) % G.length], S = a.S;
    return `  // ---- ${i + 1}. ${g.name}: ${g.pics.map((p) => p.grid).join(', ')}. Its camera was ${sure(a)}
  chapter(s, '${g.name}', { time: '${g.time}', ${g.own && isSky(S) ? `sky: { top: '${S.sky[0]}', mid: '${S.sky[1]}', low: '${S.sky[2]}' }, ` : ''}lens: ${S.lens}, start: { at: [${ahead(a, 2.5).join(', ')}], face: ${facing(a)} } }, (s) => {
${shot(a, null, '    ')}
${rest.length ? tieNote('    ').replace('ANCHOR', a.name) + '\n' + rest.map((p) => shot(p, a, '    ')).join('\n') + '\n' : ''}    const at = ${g.pics.length > 1 ? `{ ${g.pics.map((p) => `${p.name}: (u, v, o = {}) => seen(s.shots.${p.name}, u, v, o)`).join(', ')} };      // at.${a.name}(0.4, 0.7): the ground under that spot of that picture` : `(u, v, o = {}) => seen(s.shots.${a.name}, u, v, o);      // at(0.4, 0.7): the ground under that spot of this picture, read off its grid`}
    s.add(floor([120, 120], { tex: 'concrete', color: '${S.ground}' }));
    // ... rebuild this place here, as for one picture (references/photo.md). What is added here is seen in this chapter only
    motes(s, { kind: 'dust', n: 30 });
    way(s, { at: [${ahead(a, 6).join(', ')}], to: '${next.name}' });      // in the level: where this place leads on. Move it to a door, a gate, the end of a path
  });`; };
  text = `// An album: ${P.length} pictures, ${G.length} places, one memory. Built from ${list}.
// Each chapter is one picture's place, with its own hour. The same people go through all of them, and one film runs from the first to the last.
// Look at the grids in refs/, then plan the story before you build: references/album.md
${imp}
import { beats } from './lib/mc-story.js';
import { chapter, way${P.length > G.length ? ', tie' : ''} } from './lib/mc-album.js';

export const settings = { title: '${title}', console: '${con}', look: { vib: ${vib({ saturation: mean('saturation') })} } };

export default function scene(s) {
  // ---- the cast: made ONCE, here, before the chapters, so the same people and pets are in every one of them (references/characters.md)
  // const mara = person({ name: 'Mara', ... }); s.add(mara);

${G.map(block).join('\n\n')}

  // ---- the film: every chapter in order, 4 to 6 seconds each. The place changes with the camera; the people carry the story across
  beats(s, [
${G.map((g) => `    { shot: '${g.name}', seconds: ${secs(g.pics[0])} },`).join('\n')}
  ]);
  // s.hero = mara;      // and it is a level too: walk from chapter to chapter, or jump from the menu
}
`;
}
const outPath = fresh ? scenePath : path.join(dir, 'refs', 'album-scene.js'); fs.writeFileSync(outPath, text);
fs.writeFileSync(path.join(dir, 'refs', 'album.json'), JSON.stringify({ kind: album ? 'chapters' : 'same', why, places: G.map((g) => ({ name: g.name, time: g.time, pictures: g.pics.map((p) => ({ name: p.name, file: path.basename(p.file), ref: p.ref, grid: p.grid, sure: p.S.sure, measured: p.S.time })) })) }, null, 1));

/* ---------- say it ---------- */
console.log(`\n${album ? `${G.length} places, so ${G.length} chapters: ${G.map((g) => `${g.name} (${g.time})`).join(' -> ')}` : `ONE place seen ${P.length} times: one scene, a camera for each picture`}${why ? '   [' + why + ']' : ''}`);
if (!joined && opt.same !== true && opt.chapters !== true) console.log(`Look at the pictures. If that is wrong, start again in a new folder with ${album ? '--same' : '--chapters'}.`);
if (album && !times && new Set(G.map((g) => g.time)).size === 1) console.log(`Every picture reads as ${G[0].time}. For a day that moves on, set time: in each chapter (or start again with --times morning,noon,dusk).`);
console.log(`\nlook at  ${P.map((p) => path.join(dir, p.grid)).join('\n         ')}`);
console.log(`\n${fresh ? 'Wrote ' + scenePath : 'scene.js was there already and was left as it is. Wrote ' + outPath + ' instead: take from it what you need'}: every camera, hour and ground, nothing built yet.`);
console.log(`\nNext (references/album.md):\n  1. each camera exact:   node match.mjs ${q(dir)} ${P[0].name} z=u,v:u,v x=u,v:u,v tall.door=FOOT:TOP@2.05     (and so on for ${P.slice(1).map((p) => p.name).join(', ')})\n  2. ${album ? 'plan the story: who goes through all of it, what they carry, how the end answers the beginning. Then build chapter by chapter' : 'tie the cameras together with spots on the ground both pictures show, then build the place once'}\n  3. every picture beside its camera:   node capture.mjs ${q(dir)} compare`);
