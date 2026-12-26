// Look at everybody before they go into a scene.  Needs only Node 22+ and Chrome, Edge or Chromium.
//
//   node lineup.mjs <project folder> [--photo pic.jpg@u,v,w,h=Name ...] [--only Name,Name] [--times] [--time night] [--console ps1] [--out file.jpg]
//
// Makes ONE picture, <project>/frames/lineup.jpg. A row for every person and animal in scene.js: front, three-quarter, side, back and a close-up of
// the face, standing still, in the scene's own light and look. Above them all, everybody side by side at one scale. scene.js is not changed.
//   --photo   a picture to hold beside someone. u,v,w,h is the part to show, in shares of the picture from the top left; leave it out for all of it
//   --only    just these, larger
//   --times   the same head and shoulders at all six times of day instead: does the hair keep its colour?
// The small squares are the colours that were asked for. They never go through the light, so compare hues and not brightness.
import fs from 'node:fs';
import path from 'node:path';
import { serve } from './serve.mjs';
import { launch, ready, project } from './chrome.mjs';

const args = process.argv.slice(2), opt = {}, photos = [], fail = (m) => { console.error(m); process.exit(2); }, MIME = { '.jpg': 'jpeg', '.jpeg': 'jpeg', '.png': 'png', '.webp': 'webp' }; let dir = null;
for (let i = 0; i < args.length; i++) { const a = args[i]; if (!a.startsWith('--')) { if (dir) fail(`One project at a time: "${a}" was not expected. A name with spaces needs quotes.`); dir = a; continue; } const k = a.slice(2); if (!['photo', 'only', 'times', 'time', 'console', 'out', 'at'].includes(k)) fail(`Unknown option ${a}. Options: --photo, --only, --times, --time, --console, --at, --out.`); if (k === 'times') { opt.times = true; continue; } const v = args[++i]; if (v == null) fail(`${a} needs something after it.`); k === 'photo' ? photos.push(v) : (opt[k] = v); }
if (!dir) fail('usage: node lineup.mjs <project folder> [--photo pic.jpg@u,v,w,h=Name ...] [--only Name] [--times] [--time night] [--console ps1]');
const refs = photos.map((p) => { const m = /^(.+?\.(?:jpe?g|png|webp))(?:@([\d.]+),([\d.]+),([\d.]+),([\d.]+))?(?:=(.+))?$/i.exec(p); if (!m) fail(`--photo "${p}" should look like pic.jpg@0.1,0.2,0.3,0.5=Name (a JPEG, PNG or WebP; the four numbers are left, top, width and height in shares of the picture).`); if (!fs.existsSync(m[1])) fail('No picture at ' + m[1]); const crop = m[2] ? m.slice(2, 6).map(Number) : [0, 0, 1, 1]; if (crop[0] >= 1 || crop[1] >= 1 || !(crop[2] > 0) || !(crop[3] > 0) || crop.some((v) => v > 1)) fail(`--photo "${p}": left, top, width and height run from 0 to 1.`); return { name: m[6] ?? null, crop, src: `data:image/${MIME[path.extname(m[1]).toLowerCase()]};base64,${fs.readFileSync(m[1]).toString('base64')}` }; });
try { project(dir); } catch (e) { fail(e.message); }
const file = path.resolve(opt.out ?? path.join(dir, 'frames', opt.times ? 'lineup-times.jpg' : 'lineup.jpg')); if (!/\.jpe?g$/i.test(file)) fail('--out should end in .jpg');

/* everything below runs in the page: it has the finished scene in window.__mc */
async function lineup({ refs, only, times, at }) {
  const s = window.__mc, T = s.THREE, D = Math.PI / 180, V = (x, y, z) => new T.Vector3(x, y, z), sq = (n) => n.toLowerCase().replace(/[^a-z0-9]+/g, ''), wait = () => new Promise((r) => setTimeout(r, 0));
  if (s.hasFilm) s.use('film'); s.seek(at);
  // everybody once: seven gulls that are the same gull are one row
  const all = [], names = {}; for (const w of s.actors) { const c = w.userData.card ?? {}, k = JSON.stringify([c.type, c.kind, c.opts]), twin = all.find((q) => q.k === k); if (twin) { twin.n++; continue; } const base = w.name || c.kind || c.type; names[base] = (names[base] ?? 0) + 1; all.push({ w, k, n: 1, name: names[base] > 1 ? base + ' ' + names[base] : base }); }
  if (!all.length) throw new Error('Nobody in this scene yet. Add a person() or an animal() with s.add().');
  const has = () => 'In this scene: ' + all.map((q) => q.name).join(', '), find = (n) => { const q = all.filter((a) => sq(a.name) === sq(n)); return q.length ? q : all.filter((a) => sq(a.name).startsWith(sq(n))); };
  const want = only ? only.split(',').flatMap((n) => { const q = find(n); if (!q.length) throw new Error(`Nobody called "${n.trim()}". ${has()}`); return q; }) : all, cast = all.filter((q) => want.includes(q));
  refs.forEach((r) => { const q = r.name ? find(r.name) : cast.length === 1 ? cast : []; if (!q.length) throw new Error(r.name ? `--photo: nobody called "${r.name}". ${has()}` : `--photo: say who it is, pic.jpg=Name. ${has()}`); q[0].ref ??= r; }); for (const r of refs) { r.im = new Image(); r.im.src = r.src; await r.im.decode(); }

  // the set goes out of the picture, but not out of the light: nothing else is drawn, and whoever stands in the shade of it stays in the shade
  const mine = new Set(), others = []; for (const w of s.actors) w.traverse((o) => { if (o.material) mine.add(o.material); }); s.scene.traverse((o) => { if (o.isLight || o === s.scene) return; let a = o; while (a && !s.actors.includes(a)) a = a.parent; if (!a && (o.isMesh || o.isPoints || o.isSprite || o.isLine)) others.push(o); });
  for (const o of others) { o.layers.disableAll(); } s.waters.length = 0; s.overlays.length = 0; s.drawHud = null; s.scene.background = new T.Color().setRGB(...(s.night > 0.5 ? [0.045, 0.052, 0.07] : [0.2, 0.21, 0.22])); s.mode = 'shot'; s.view = Object.keys(s.shots)[0]; for (const w of s.actors) w.visible = false;
  const cam = s.camera, sunPower = s.sun.intensity, box = new T.Box3(), v = V(0, 0, 0);

  function measure(q) {                                                    // how big they are, and where the head is, from the triangles themselves
    const b = new T.Box3(), hd = new T.Box3(); q.w.updateMatrixWorld(true); q.w.traverse((m) => { if (!m.isSkinnedMesh) return; const P = m.geometry.attributes.position, SI = m.geometry.attributes.skinIndex, SW = m.geometry.attributes.skinWeight, H = m.skeleton.bones.map((x) => /^(head|ear[LR]|jaw)$/.test(x.name)); for (let i = 0; i < P.count; i++) { m.getVertexPosition(i, v).applyMatrix4(m.matrixWorld); b.expandByPoint(v); let k = 0; for (let j = 0; j < 4; j++) if (H[SI.getComponent(i, j)]) k += SW.getComponent(i, j); if (k > 0.6) hd.expandByPoint(v); } }); if (b.isEmpty()) b.setFromObject(q.w); if (hd.isEmpty()) hd.copy(b); return { b, hd };
  }
  const put = (q, turn, t) => { q.w.steer(t, s, { p: q.p, h: q.az + turn * D, move: 'idle', d: 0, v: 0.3, since: 0, still: true, o: { on: true } }, 9); q.w.updateMatrixWorld(true); };   // on: feet level, whatever they stand on in the scene
  for (const q of cast) {
    const at3 = q.w.whereAt?.(at)?.p ?? q.w.position; q.p = at3.clone(); const chest = q.p.clone().add(V(0, 0.6 * (q.w.rig?.eye ?? 0.4) * q.w.scale.x, 0)); q.az = 0;
    const aim = () => { const S = s.U.uSunDir.value, hit = s.bvh && s.bvh.raycastFirst(new T.Ray(chest, S.clone()), T.DoubleSide); q.sun = !hit; let d = q.sun ? S : null; if (!d) { let top = 0; for (const l of s.lamps) { const g = l.at.clone().sub(chest), k = l.power * (l.night ? s.night : 1) / (1 + g.lengthSq() / l.reach ** 2); if (k > top) { top = k; d = g; } } } q.az = d ? Math.atan2(d.x, d.z) + 36 * D : 0; }; q.aim = aim; aim();        // the light comes over the camera's shoulder
    q.t = at; let best = -1; for (let i = 0; i < 8; i++) { put(q, 0, at + i * 0.23); const o = q.w.eyes?.open ?? 1; if (o > best + 0.01) { best = o; q.t = at + i * 0.23; } }                     // not in the middle of a blink
    put(q, 0, q.t); const m = measure(q); q.size = m.b.getSize(V(0, 0, 0)); q.up = q.p.y - m.b.min.y; q.tall = q.size.y; const k = q.w.userData.card ?? {}, r = q.w.rig; q.high = r?.d?.H ? r.d.H * (r.size ?? 1) : m.b.max.y - m.b.min.y;
    // the longest way they reach, whichever way they are turned
    q.wide = 0; for (const a of [0, 45, 90]) { put(q, -a, q.t); const e = measure(q).b, c = Math.cos(q.az), n = Math.sin(q.az); let lo = 0, hi = 0; for (const x of [e.min.x, e.max.x]) for (const z of [e.min.z, e.max.z]) { const u = (x - q.p.x) * c - (z - q.p.z) * n; lo = Math.min(lo, u); hi = Math.max(hi, u); } q.wide = Math.max(q.wide, a === 45 ? 0 : 2 * Math.max(-lo, hi)); } q.person = k.type === 'person';
  }
  /* shoot(who, turn, w, h, frame): frame 'body' | 'face' | metres, a height that is the same for everybody */
  function shoot(q, turn, w, h, frame) {
    q.w.visible = true; s.sun.intensity = q.sun ? s.light?.power ?? sunPower : 0; put(q, turn, q.t); const { b, hd } = measure(q), lens = 14; let to, tall;
    if (frame === 'face') { const z = hd.getSize(V(0, 0, 0)); to = hd.getCenter(V(0, 0, 0)); tall = Math.max(z.y, Math.max(z.x, z.z) * 0.8 * h / w) * (q.person ? 1.12 : 1.18); } else if (typeof frame === 'number') { tall = frame; to = V(q.p.x, b.min.y + tall / 2 - tall * 0.03, q.p.z); } else { tall = Math.max(q.tall * 1.07, q.wide * 1.04 * h / w); to = V(q.p.x, b.min.y + (tall === q.tall * 1.07 ? q.tall / 2 : q.tall / 2), q.p.z); }
    const far = tall / 2 / Math.tan(lens / 2 * D) + (typeof frame === 'number' ? Math.hypot(b.max.x - b.min.x, b.max.z - b.min.z) / 2 : 0), up = frame === 'face' ? 0.02 : 0.05; if (s.size[0] !== w || s.size[1] !== h) s.resize(w, h, true); cam.position.set(to.x + Math.sin(q.az) * far, to.y + far * up, to.z + Math.cos(q.az) * far); cam.up.set(0, 1, 0); cam.lookAt(to); cam.fov = lens; cam.aspect = w / h; cam.near = 0.05; cam.updateProjectionMatrix(); cam.updateMatrixWorld();
    const f = s.scene.fog.near; s.scene.fog.near = 1e4; s.scene.fog.far = 2e4; s.sun.target.position.copy(q.p); s.sun.position.copy(q.p).addScaledVector(s.U.uSunDir.value, 14); const c = s.sun.shadow.camera; c.left = c.bottom = -3; c.right = c.top = 3; c.near = 1; c.far = 30; c.updateProjectionMatrix(); s.sun.target.updateMatrixWorld(); s.sun.updateMatrixWorld(); s.render(); q.w.visible = false; return s.renderer.domElement;
  }
  const pad = 8, head = 30, cv = document.createElement('canvas'), g = cv.getContext('2d'), BG = '#10142c', put2 = (im, x, y, w, h) => { g.imageSmoothingEnabled = im.width > w; g.imageSmoothingQuality = 'high'; g.drawImage(im, x, y, w, h); }, say = (t, x, y, px, col = '#fff', bold = true) => { g.font = `${bold ? 'bold ' : ''}${px}px system-ui`; g.textBaseline = 'middle'; g.fillStyle = col; g.fillText(t, x, y); return g.measureText(t).width; };
  const fit = (t, w, px) => { g.font = `${px}px system-ui`; if (g.measureText(t).width <= w) return t; while (t.length > 2 && g.measureText(t + '…').width > w) t = t.slice(0, -1); return t + '…'; };
  const about = (q) => { const c = q.w.userData.card ?? {}, o = c.opts ?? {}; return [q.person ? [o.age, o.build, o.hair?.style ?? o.hair, o.beard && 'beard'].filter((x) => typeof x === 'string').join(', ') : [c.kind, o.breed, typeof o.coat === 'object' ? o.coat.kind : o.coat].filter(Boolean).join(', '), q.high.toFixed(2) + ' m', q.n > 1 && 'x' + q.n, q.sun ? null : 'in the shade'].filter(Boolean).join(' · '); };
  const label = (q, x, y) => { let e = x + say(q.name, x, y + head / 2, 19) + 12; e += say(about(q), e, y + head / 2, 14, '#b9c4ea', false) + 14; for (const [n, c] of Object.entries(q.w.colours ?? {})) { g.fillStyle = c; g.fillRect(e, y + 7, 16, 16); g.strokeStyle = '#ffffff66'; g.lineWidth = 1; g.strokeRect(e + 0.5, y + 7.5, 15, 15); e += 20; e += say(n, e, y + head / 2, 12, '#8f9cc8', false) + 9; } };
  if (times) {
    const H = Object.keys((await import(new URL('lib/mc-core.js', location.href).href)).TIMES), was = s.timeName, w = Math.max(200, Math.min(300, Math.floor(1800 / H.length) - pad)); cv.width = pad + H.length * (w + pad); cv.height = cast.length * (head + w + pad) + pad; g.fillStyle = BG; g.fillRect(0, 0, cv.width, cv.height); cast.forEach((q, j) => label(q, pad, pad + j * (head + w + pad)));
    for (const [i, n] of H.entries()) { s.setTime(n); s.scene.background.setRGB(...(s.night > 0.5 ? [0.045, 0.052, 0.07] : [0.2, 0.21, 0.22])); for (const [j, q] of cast.entries()) { q.aim(); const x = pad + i * (w + pad), y = pad + j * (head + w + pad) + head; put2(shoot(q, -28, 540, 540, 'face'), x, y, w, w); g.fillStyle = '#080a1eb0'; g.fillRect(x, y, 78, 22); say(n, x + 6, y + 11, 13); } await wait(); } s.setTime(was);
  } else {
    // rows: 5 people fit one column; more go into two. An animal's row is lower: it is wide, not tall
    const any = cast.some((q) => q.ref), big = cast.length <= 2, cols = cast.length > 6 ? 2 : 1, P = big ? 520 : cols > 1 ? 330 : 380, A = Math.round(P * 0.62), dims = (q) => (q.tall > q.wide * 1.25 ? [Math.round(P * 0.5), P] : [Math.round(A * 1.12), A]), rowW = Math.max(...cast.map((q) => { const [w, h] = dims(q); return 4 * (w + pad) + h + pad + (any ? h + pad : 0); }));
    const rows = Array.from({ length: cols }, () => []), sum = (r) => r.reduce((a, q) => a + dims(q)[1] + head + pad, 0); for (const q of cast) rows.reduce((a, b) => (sum(b) < sum(a) ? b : a)).push(q);
    const W = cols * rowW + (cols + 1) * pad, scale = Math.max(...cast.map((q) => q.tall)) * 1.05, stripW = cast.map((q) => Math.max(q.person ? 0.62 : 0.2, q.size.x * 1.15)), total = stripW.reduce((a, b) => a + b, 0), sH = cast.length > 1 ? Math.min(230, Math.floor((W - 2 * pad) / total * scale)) : 0, top = sH ? sH + 22 + pad : 0; cv.width = W; cv.height = pad + top + Math.max(...rows.map(sum)); g.fillStyle = BG; g.fillRect(0, 0, cv.width, cv.height);
    if (sH) { let x = pad; for (const [i, q] of cast.entries()) { const w = Math.round(stripW[i] / scale * sH), k = 540 / Math.min(w, sH); put2(shoot(q, 0, Math.round(w * k), Math.round(sH * k), scale), x, pad, w, sH); say(fit(q.name + (w > 90 ? ' ' + q.high.toFixed(2) : ''), w - 5, 12), x + 3, pad + sH + 11, 12, '#b9c4ea', false); x += w; } await wait(); }
    for (const [c, R] of rows.entries()) { let y = pad + top; for (const q of R) { let x = pad + c * (rowW + pad); const [w, h] = dims(q), k = 540 / Math.min(w, h); label(q, x, y); y += head; for (const [n, a] of [['front', 0], ['3/4', -42], ['side', -90], ['back', 180]]) { put2(shoot(q, a, Math.round(w * k), Math.round(h * k), 'body'), x, y, w, h); say(n, x + 6, y + h - 11, 11, '#ffffffa0', false); x += w + pad; } put2(shoot(q, -14, 540, 540, 'face'), x, y, h, h); x += h + pad;
      if (q.ref) { const [a, b, u, v2] = q.ref.crop, im = q.ref.im, sw = Math.min(u, 1 - a) * im.width, sh = Math.min(v2, 1 - b) * im.height, z = Math.min(h / sw, h / sh); g.imageSmoothingEnabled = true; g.drawImage(im, a * im.width, b * im.height, sw, sh, x + (h - sw * z) / 2, y + (h - sh * z) / 2, sw * z, sh * z); say('photo', x + 6, y + h - 11, 11, '#ffffffa0', false); } y += h + pad; await wait(); } }
  }
  return { url: cv.toDataURL('image/jpeg', 0.92), size: [cv.width, cv.height], people: cast.map((q) => ({ name: q.name, about: about(q), triangles: q.w.triangles })), look: `${s.consoleName}, ${s.timeName}` };
}

const { server, port } = await serve(dir); let chrome, code = 0;
try {
  chrome = await launch({ width: 1280, height: 720 }); const q = new URLSearchParams({ hold: 1, size: '960x540' }); for (const k of ['time', 'console']) if (opt[k]) q.set(k, opt[k]);
  await chrome.go(`http://127.0.0.1:${port}/?${q}`); await ready(chrome, { seconds: 180 });
  const r = await chrome.run(`(${lineup})(${JSON.stringify({ refs, only: opt.only ?? null, times: !!opt.times, at: Number(opt.at ?? 1) })})`);
  fs.mkdirSync(path.dirname(file), { recursive: true }); fs.writeFileSync(file, Buffer.from(r.url.split(',')[1], 'base64')); for (const p of r.people) console.log(`${p.name}: ${p.about}, ${p.triangles} triangles`); console.log(`saved ${file} (${r.size.join('x')}, ${r.look})`); if (r.people.length > 9 && !opt.times) console.log('That is a crowd. --only Name,Name shows a few of them larger.');
  if (chrome.errors.length) { console.error([...new Set(chrome.errors)].slice(0, 5).join('\n')); code = 1; }
} catch (e) { console.error(String(e.message ?? e).split('\n    at ')[0].replace(/^Error: /, '')); code = 1; } finally { await chrome?.close(); server.close(); }
process.exit(code);
