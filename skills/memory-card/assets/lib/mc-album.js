// mc-album.js: many pictures, one memory. Several small places (chapters) in one film and one level.
//
//   import { chapter, way } from './lib/mc-album.js';
//   const mara = person({ ... }); s.add(mara);                 // the cast: made ONCE, before the chapters, so the same people are in all of them
//   chapter(s, 'lane', { time: 'morning', ref: 'refs/lane.jpg', start: { at: [0, 0, -3], face: 0 } }, (s) => {
//     s.add(floor(...)); s.shot('lane', matched({ ... }));      // build the place as in any scene.js: shots made here belong to this chapter
//     way(s, { at: [0, 0, -9], to: 'stop', prompt: 'Up to the tram stop' });   // in the level: a spot that takes you to another chapter
//   });
//   chapter(s, 'stop', { time: 'noon', ref: 'refs/stop.jpg' }, (s) => { ... });
//   beats(s, [{ shot: 'lane', seconds: 5 }, { shot: 'stop', seconds: 5 }]);    // ONE film: the place changes with the camera
//
// How it works: every chapter is built round the same middle, and only one is in sight at a time. Each keeps its own hour, sky, baked
// light, lamps, water and things to walk on. In the film the chapter is the one the cut's shot belongs to; in the level it is where the hero is.
// Nothing here runs in a scene that never calls chapter(), so old scenes are untouched.
import { THREE, TIMES, mat, seen } from './mc-core.js';

const cap = (s) => String(s).replace(/[-_]+/g, ' ').replace(/^./, (c) => c.toUpperCase());
const clamp01 = (v) => Math.max(0, Math.min(1, v));
const OPTS = ['bloom', 'flare', 'wind', 'lens', 'shadowAt', 'shadowReach', 'tint'];
const hash = (i, j) => { const v = Math.sin(i * 127.1 + j * 311.7) * 43758.5453; return v - Math.floor(v); };

/* album(stage, { join, seconds, seam }): the album of this stage, made the first time it is asked for.
   join: how the film goes from one chapter to the next: 'tiles' (squares of the coming sky sweep across), 'fade' (a dip to the coming sky) or 'cut'
   seconds: how long that takes in all (0.8)      seam: the same question where the film loops ('cut') */
export function album(stage, opts) {
  if (stage.album) { if (opts) Object.assign(stage.album.opts, opts); return stage.album; }
  const U = stage.U, opt = stage.options, url = new URLSearchParams(globalThis.location?.search ?? '');
  const wet = () => ({ y: U.uWaterY.value, on: U.uCausticOn.value, box: U.uCausticBox.value.clone() }), setWet = (w) => { U.uWaterY.value = w.y; U.uCausticOn.value = w.on; U.uCausticBox.value.copy(w.box); };
  const base = { time: opt.time, look: opt.look ?? null, water: wet(), lamps: stage.lamps, waters: stage.waters, overlays: stage.overlays, ...Object.fromEntries(OPTS.map((k) => [k, opt[k]])) };
  const A = stage.album = { chapters: [], now: null, here: null, building: null, baked: false, base, opts: { join: 'tiles', seconds: 0.8, seam: 'cut', ...opts }, timeOver: url.get('time') || null, quiet: false, warp: null, armed: true, byShot: new Map(), owner: new Map() };
  A.get = (name) => A.chapters.find((c) => c.name === name) ?? (A.building?.name === name ? A.building : null);
  A.of = (shot) => A.byShot.get(shot) ?? null;

  /* ---- the film: which chapter is on at second t, and from when to when each one runs ---- */
  let cutsOf = null, plan = null;
  const film = () => { const cuts = stage.cuts; if (cutsOf === cuts) return plan; cutsOf = cuts; const n = cuts.length, own = cuts.map((c) => A.of(c.shot));
    // a cut through a camera that belongs to no chapter stays in the chapter before it
    const at = own.map((c, i) => { for (let k = 0; k < n && !c; k++) c = own[(i - k + n) % n]; return c ?? A.chapters[0]; }), spans = new Map(), joins = [];
    cuts.forEach((c, i) => { const ch = at[i], s = spans.get(ch); if (!s) spans.set(ch, { from: c.from, to: c.from + c.seconds, open: true }); else if (s.open && at[i - 1] === ch) s.to = c.from + c.seconds; if (i && at[i - 1] !== ch) { spans.get(at[i - 1]).open = false; joins.push({ at: c.from, to: ch }); } });
    if (n && at[0] !== at[n - 1]) joins.push({ at: 0, to: at[0], seam: true });
    return (plan = { at, spans, joins }); };
  A.at = (t) => { const cuts = stage.cuts, p = film(); if (!cuts.length) return A.now ?? A.chapters[0]; const d = stage.duration, u = ((t % d) + d) % d; let i = cuts.findIndex((c) => u >= c.from && u < c.from + c.seconds); if (i < 0) i = cuts.length - 1; return p.at[i]; };
  /* span('lane') -> { from, to, seconds }: when that chapter is on in the film. For sound that belongs to one place: snd.ambience('sea', s.album.span('beach')) */
  A.span = (name) => { const c = typeof name === 'string' ? A.get(name) : name, s = c && stage.cuts.length ? film().spans.get(c) : null; return s ? { from: s.from, to: s.to, seconds: Math.round((s.to - s.from) * 1000) / 1000 } : null; };
  A.list = () => A.chapters.map((c) => ({ name: c.name, title: c.title, time: c.time, ref: c.ref, shot: c.shot, shots: Object.keys(c.shots), start: c.start, ways: c.spots.filter((q) => q.way).map((q) => q.way), ...(A.span(c) ?? {}) }));

  /* ---- one chapter in sight ---- */
  const put = (c, on) => { for (const o of c.things) { if (on) { o.visible = c.vis.get(o) ?? true; delete o.userData.away; } else { if (!o.userData.away) c.vis.set(o, o.visible); o.visible = false; o.userData.away = true; } } };
  const setTime0 = stage.setTime, aimSun0 = stage.aimSun, keyOf = (c) => { const n = A.timeOver ?? c.time; return n === c.time ? n : n + '!'; };
  // the sharp shadows go where this chapter's cameras look, not where every camera of the album looks
  const aim = (c) => { const all = stage.shots; stage.shots = c.shots; try { aimSun0(); } finally { stage.shots = all; } };
  function bake(c) { stage.bounds = null; stage.bvh = null; stage.bvhInfo = null; stage.bake(); c.bvh = stage.bvh; c.bvhInfo = stage.bvhInfo; c.bounds = stage.bounds; c.bakedAs = keyOf(c); c.baked = true; aim(c); }
  A.light = (c) => { const n = A.timeOver ?? c.time, r = stage.ready; stage.ready = false; try { setTime0(n, n === c.time ? c.sky ?? {} : {}); } finally { stage.ready = r; } };
  function tune(c) { A.light(c); aim(c); if (c.baked && c.bakedAs !== keyOf(c)) bake(c); }
  let lookOn = JSON.stringify(base.look);
  function show(c) {
    if (A.now && A.now !== c) put(A.now, false); for (const q of A.chapters) if (q !== c && q !== A.now) put(q, false); put(c, true); A.now = c;
    stage.lamps = c.lampsAll = [...base.lamps, ...c.lamps]; stage.waters = c.waters; stage.overlays = c.overlays; setWet(c.water ?? base.water);
    for (const k of OPTS) opt[k] = c.o[k] ?? base[k]; U.uWind.value = opt.wind ?? 1;
    if (c.baked) { stage.bvh = c.bvh; stage.bvhInfo = c.bvhInfo; stage.bounds = c.bounds; }
    const look = c.o.look ? { ...base.look, ...c.o.look } : base.look, key = JSON.stringify(look); opt.look = look ?? undefined;
    if (key !== lookOn) { lookOn = key; if (!stage.building) { stage.building = true; try { stage.resize(); } finally { stage.building = false; } } }
    tune(c); }
  // the first chapter is baked by the page as it always was; the others follow here, each under its own sun
  function bakeAll() { A.baked = true; const first = A.now ?? A.chapters[0]; Object.assign(first, { bvh: stage.bvh, bvhInfo: stage.bvhInfo, bounds: stage.bounds, bakedAs: keyOf(first), baked: true }); let ms = stage.bakeMs ?? 0;
    for (const c of A.chapters) if (c !== first) { show(c); for (const f of c.ticks) f(0, stage); bake(c); ms += stage.bakeMs ?? 0; } show(first); stage.bakeMs = ms;
    const h = A.chapters[0].start; if (h && stage.heroOptions?.start == null) stage.heroOptions = { start: h.at, face: h.face ?? 0, ...stage.heroOptions }; }
  const wanted = () => (stage.mode === 'play' ? A.here ??= A.chapters[0] : A.of(stage.current) ?? A.at(stage.t));
  stage.ticks.unshift(() => {
    if (!A.chapters.length || A.building) return;
    if (stage.building) { if (A.now !== A.chapters[0]) show(A.chapters[0]); return; }
    if (!A.baked) bakeAll(); if (stage.mode === 'play') walkOn();
    const c = wanted(); if (c !== A.now) show(c); });
  A.show = (name) => { const c = A.get(name); if (!c) throw new Error(`memory card: no chapter "${name}". Chapters: ${A.chapters.map((q) => q.name).join(', ')}`); show(c); return c; };

  /* ---- the hour: each chapter has its own. Asking for another one (the Look menu, capture.mjs times) puts every chapter at that hour until it is put back ---- */
  stage.setTime = (n, over) => { if (!TIMES[n] || !A.chapters.length) return setTime0(n, over); if (stage.building) return;   // a look saved from one chapter must not flatten the hours of the others
    A.timeOver = A.now && n === A.now.time ? null : n; if (A.now) tune(A.now); if (stage.ready) stage.seek(stage.t); };
  stage.aimSun = () => (A.now ? aim(A.now) : aimSun0());
  stage.sortOverlays = () => { const b = new THREE.Box3(), v = new THREE.Vector3(), free = stage.scene.children.filter((o) => !A.owner.has(o));
    for (const c of A.chapters) { if (!c.waters.length) continue; const y = Math.min(...c.waters.map((w) => w.getWorldPosition(v).y));
      for (const o of [...c.things, ...free]) { if (o.isLight || o === stage.sky || c.waters.includes(o) || c.overlays.includes(o) || o.userData.actor) continue; let n = 0, all = true; o.traverse((m) => { if (m.isMesh || m.isPoints || m.isSprite) { n++; if (!m.material.transparent || m.material.depthWrite) all = false; } }); if (n && all && b.setFromObject(o).max.y > y) c.overlays.push(o); } } };

  /* ---- through one camera (stage.use('lane')), the clock is that chapter's own: second 0 is where the chapter begins, and it loops there ---- */
  const local = (name) => { const c = A.chapters.length > 1 && stage.cuts.length ? A.of(name) : null; return c ? film().spans.get(c) : null; };
  const seek0 = stage.seek, pose0 = stage.pose;
  stage.seek = (t) => { const s = stage.mode === 'shot' ? local(stage.view ?? Object.keys(stage.shots)[0]) : null; if (!s) return seek0.call(stage, t); const d = s.to - s.from; try { seek0.call(stage, s.from + ((t % d) + d) % d); } finally { stage.t = t; } };
  stage.pose = (s, k, t, cut) => { const q = stage.mode === 'shot' && !cut ? local(stage.current) : null; if (q) { const d = q.to - q.from; k = (((t - q.from) % d) + d) % d / d; } return pose0.call(stage, s, k, t, cut); };

  /* ---- things to use: the ones made outside the chapters are everywhere, a chapter's own only there ---- */
  let spots0 = stage.spots ?? [];
  Object.defineProperty(stage, 'spots', { configurable: true, enumerable: true,
    get() { if (A.building) return A.building.spots; const c = A.now; return stage.building || !c || !c.spots.length ? spots0 : [...spots0, ...c.spots]; },
    set(v) { if (A.building) A.building.spots = [...A.building.spots.filter((q) => q.way && !(v ?? []).includes(q)), ...(v ?? [])]; else spots0 = v ?? []; } });

  /* ---- the level: go(name) puts the hero at the start of that chapter. A way() calls it; so does the Chapters page of the menu ---- */
  const startOf = (c) => { if (c.start) return c.start; const s = c.shots[c.shot]; if (s && Array.isArray(s.from) && Array.isArray(s.to)) { const dx = s.to[0] - s.from[0], dz = s.to[2] - s.from[2], l = Math.hypot(dx, dz) || 1; return { at: [s.from[0] + dx / l * 2.5, s.from[1] - 1.2, s.from[2] + dz / l * 2.5], face: Math.atan2(dx, dz) }; } return { at: [0, 0.3, 0], face: 0 }; };
  A.go = (name, api = stage.player, arrive = null) => { const c = A.get(name); if (!c) throw new Error(`memory card: no chapter "${name}" to go to. Chapters: ${A.chapters.map((q) => q.name).join(', ')}`);
    const st = arrive ?? startOf(c), was = A.now; A.here = c; A.warp = stage.clock; A.armed = false; show(c); api?.set?.({ at: st.at, face: st.face ?? 0, pals: true }); if (stage.mode !== 'play' && was && was !== c) show(was); return c; };
  // a way with auto: true is walked through, without a key
  function walkOn() { const h = stage.hero?.position, c = A.here; if (!h || !c || !stage.player) return; let inside = false;
    for (const q of c.spots) { if (!q.way || !q.auto || q.off) continue; if (Math.hypot(q.at[0] - h.x, q.at[2] - h.z) < (q.r ?? 1.3) * 0.75 && Math.abs(q.at[1] - h.y) < 2) { inside = true; if (A.armed) { A.go(q.way, stage.player, q.arrive); return; } } } if (!inside) A.armed = true; }

  /* ---- from one chapter to the next: squares of the coming sky sweep across the picture and away again ---- */
  const skyOf = (c) => { const n = A.timeOver ?? c.time, T = { ...TIMES[n], ...(n === c.time ? c.sky : null) }, m = new THREE.Color(T.mid); return ['#' + m.clone().lerp(new THREE.Color(T.low), 0.15).getHexString(), '#' + m.getHexString()]; };   // two tones of one colour: a loud pair reads as a fault, not as a page turning
  function tiles(g, W, H, k, opening, col) { const s = Math.ceil(Math.min(W, H) / 9), cols = Math.ceil(W / s), rows = Math.ceil(H / s);
    for (let j = 0; j < rows; j++) for (let i = 0; i < cols; i++) { const lead = Math.min(1, (i + (rows - 1 - j) * 0.55 + hash(i, j) * 0.3) / (cols + rows * 0.55)), a = clamp01(k * 1.7 - (opening ? 1 - lead : lead) * 0.7); if (a <= 0) continue; const q = s * a * a * (3 - 2 * a) + (a >= 1 ? 1 : 0); g.fillStyle = col[(i + j) % 2]; g.fillRect(i * s + (s - q) / 2, j * s + (s - q) / 2, q, q); } }
  function wipe(g, W, H, t) { let k = 0, opening = false, to = null, kind = A.opts.join;
    if (stage.mode === 'film' && !A.quiet && stage.cuts.length) { const d = stage.duration, u = ((t % d) + d) % d; for (const j of film().joins) { const how = j.seam ? A.opts.seam : j.to.o.join ?? A.opts.join, half = (j.to.o.joinSeconds ?? A.opts.seconds) / 2; if (how === 'cut' || !(half > 0)) continue; let v = u - j.at; if (v > d / 2) v -= d; if (v < -d / 2) v += d; if (Math.abs(v) < half) { k = 1 - Math.abs(v) / half; opening = v >= 0; to = j.to; kind = how; } } }
    else if (stage.mode === 'play' && A.warp != null && A.here && !A.quiet) { const v = stage.clock - A.warp; if (v >= 0 && v < 0.45) { k = 1 - v / 0.45; opening = true; to = A.here; kind = A.opts.join === 'cut' ? 'tiles' : A.opts.join; } }
    if (k <= 0 || !to) return false; const col = skyOf(to); if (kind === 'fade') { g.globalAlpha = k * k * (3 - 2 * k); g.fillStyle = col[1]; g.fillRect(0, 0, W, H); g.globalAlpha = 1; } else tiles(g, W, H, k, opening, col); return true; }
  const hud0 = stage.drawHud; stage.drawHud = (g, W, H, t, st) => { const used = hud0 ? hud0(g, W, H, t, st) !== false : false; g.save(); const mine = A.chapters.length > 1 && wipe(g, W, H, t); g.restore(); return mine || used; };

  /* ---- the Chapters page of the menu: jump to one. In the level the hero goes there; in the film, the film does ---- */
  A.jump = (name, ui = stage.ui) => { const c = A.get(name), play = ui?.base === 'play'; ui?.close?.(); if (play) { A.go(name); return; } if (ui && ui.base !== 'film' && stage.hasFilm) ui.mode('film'); else if (!ui && stage.hasFilm) stage.use('film'); const s = A.span(c); stage.clock = s?.from ?? 0; if (!stage.playing) stage.seek(stage.clock); };
  A.menu = (ui = stage.ui) => { const E = (tag, cls, text) => { const n = document.createElement(tag); if (cls) n.className = cls; if (text) n.textContent = text; return n; }, grid = E('div', 'mc-cams'), on = stage.mode === 'play' ? A.here : A.now;
    const cards = A.chapters.map((c, i) => { const b = E('button', 'mc-cam'); b.type = 'button'; b.append(E('span', '', `${i + 1}. ${c.title}`)); b.setAttribute('aria-pressed', String(c === on)); if (!i) b.setAttribute('data-first', ''); b.onclick = () => A.jump(c.name, ui); return b; }); grid.append(...cards);
    ui.dock('chapters', 'Chapters', [E('p', 'note', ui.base === 'play' ? 'Go to the start of a chapter.' : 'Play the film from a chapter.'), grid]);
    // their pictures, one a frame, without disturbing what is on
    let i = 0; const cv = E('canvas'); cv.width = 240; cv.height = 150; const next = () => { if (ui.screen !== 'chapters' || i >= cards.length) return; const c = A.chapters[i], m = [stage.mode, stage.view], S = stage.story, F = ui.F, q = A.quiet, t0 = stage.t; if (c.shot) { if (F) F.asleep = true; if (S) S.quiet = true; A.quiet = true; try { stage.mode = 'shot'; stage.view = c.shot; stage.seek(0.5); const a = stage.renderer.domElement, k = Math.max(240 / a.width, 150 / a.height); cv.getContext('2d').drawImage(a, 120 - a.width * k / 2, 75 - a.height * k / 2, a.width * k, a.height * k); cards[i].style.backgroundImage = `url(${cv.toDataURL('image/jpeg', 0.75)})`; } finally { [stage.mode, stage.view] = m; if (F) F.asleep = false; if (S) S.quiet = false; A.quiet = q; stage.seek(t0); } } i++; setTimeout(next, 30); }; setTimeout(next, 60); };

  /* ---- what an album can get wrong ---- */
  const audit0 = stage.audit; stage.audit = () => [...(audit0?.() ?? []), ...notes()];
  function notes() { const N = [], many = A.chapters.length > 1, hasFilm = stage.cuts.length > 0, names = A.chapters.map((c) => c.name).join(', '), top = (o) => { while (o.parent && o.parent !== stage.scene) o = o.parent; return o; };
    for (const c of A.chapters) { const shots = Object.keys(c.shots), s = A.span(c);
      if (!shots.length) N.push(`album: chapter "${c.name}" has no camera. Give it one inside its chapter: s.shot('${c.name}', ...)`); else if (hasFilm && !s) N.push(`album: chapter "${c.name}" is never in the film. Add a beat with one of its shots: ${shots.join(', ')}`);
      if (s && many && (s.seconds < 3 || s.seconds > 9)) N.push(`album: chapter "${c.name}" is on for ${s.seconds} s. 4 to 6 s a chapter reads best`);
      if (c.ref && c.shot && !c.shots[c.shot]) N.push(`album: chapter "${c.name}" names the shot "${c.shot}" for its picture, but has no such shot. Its shots: ${shots.join(', ') || 'none'}`);
      for (const q of c.spots) if (q.way && !A.get(q.way)) N.push(`album: a way in "${c.name}" leads to "${q.way}", which is not a chapter. Chapters: ${names}`);
      if (stage.hero && many) { if (!c.spots.some((q) => q.way)) N.push(`album: the level has no way out of "${c.name}". Add way(s, { at: [x, y, z], to: 'another chapter' }) inside it`); if (c !== A.chapters[0] && !A.chapters.some((d) => d !== c && d.spots.some((q) => q.way === c.name))) N.push(`album: no way leads to "${c.name}", so the level reaches it from the menu only. Add way(s, { at, to: '${c.name}' }) in the chapter before it`); if (!c.start && c !== A.chapters[0]) N.push(`album: chapter "${c.name}" has no start, so the hero arrives 2.5 m in front of its camera. Say where: start: { at: [x, y, z], face: 0 }`); } }
    const loose = stage.scene.children.filter((o) => o.userData.still && !A.owner.has(o)); if (many && loose.length) N.push(`album: ${loose.length} thing${loose.length > 1 ? 's that do' : ' that does'} not move ${loose.length > 1 ? 'were' : 'was'} added outside the chapters${loose.some((o) => o.name) ? ' (' + loose.map((o) => o.name).filter(Boolean).slice(0, 4).join(', ') + ')' : ''}. Its light is worked out for one chapter only: build it inside the chapter it belongs to`);
    const people = stage.actors.filter((a) => a.isObject3D); if (many && people.length && people.every((a) => A.owner.has(top(a)))) N.push('album: nobody is in every chapter. Make the people and pets once, before the first chapter, so the same ones go through all of them');
    return N; }
  return A;
}

/* chapter(stage, name, { time, sky, ref, shot, start, title, join, look, bloom, flare, wind, lens, shadowAt, shadowReach }, build)
   build(stage) makes the place exactly as a scene.js does. Everything it adds, its shots, lamps, water, ticks and spots belong to this chapter.
   time, sky: its hour ('morning', 'noon', 'golden', 'dusk', 'night' ...) and its own sky colours      ref: its picture, for capture.mjs compare      shot: the camera that matches the picture (the first one made, if not said)
   start: { at: [x, y, z], face } where the hero arrives in the level      title: its name in the menu      join: 'cut' | 'tiles' | 'fade', how the film comes into it
   Returns the chapter; when build is async, a promise of it: await chapter(...) */
export function chapter(stage, name, o, build) {
  if (typeof o === 'function') [o, build] = [{}, o]; o = { ...o }; const A = album(stage);
  if (typeof name !== 'string' || !name) throw new Error('memory card: chapter(stage, name, options, build) needs a name, such as "lane"'); if (A.get(name)) throw new Error(`memory card: two chapters are called "${name}". Give each its own name`); if (A.building) throw new Error(`memory card: chapter "${name}" is inside chapter "${A.building.name}". Chapters stand side by side`);
  if (typeof build !== 'function') throw new Error(`memory card: chapter "${name}" has nothing to build. The last thing it takes is a function: chapter(s, '${name}', { time: 'noon' }, (s) => { ... })`);
  const time = o.time ?? A.base.time; if (!TIMES[time]) throw new Error(`memory card: chapter "${name}" has no time "${time}". Times: ${Object.keys(TIMES).join(', ')}`);
  const c = { name, o, title: o.title ?? cap(name), time, sky: o.sky ?? null, ref: o.ref ?? null, shot: o.shot ?? null, start: o.start ?? null, things: [], vis: new Map(), ticks: [], lamps: [], waters: [], overlays: [], spots: [], shots: {}, baked: false };
  A.chapters.push(c); const r = into(stage, c, build); return r?.then ? r.then(() => c) : c;
}

// run some building with everything it makes going to one chapter
function into(stage, c, build) {
  const A = stage.album, U = stage.U, kids = new Set(stage.scene.children), had = new Set(stage.ticks), names = new Set(Object.keys(stage.shots)), shot0 = stage.shot, keep = [stage.lamps, stage.waters, stage.overlays], wet0 = [U.uWaterY.value, U.uCausticOn.value, U.uCausticBox.value.clone()], was = A.now;
  if (was && was !== c) A.show(c.name); A.building = c; stage.lamps = c.lamps; stage.waters = c.waters; stage.overlays = c.overlays; if (c.water) { U.uWaterY.value = c.water.y; U.uCausticOn.value = c.water.on; U.uCausticBox.value.copy(c.water.box); } else { U.uWaterY.value = A.base.water.y; U.uCausticOn.value = A.base.water.on; U.uCausticBox.value.copy(A.base.water.box); }
  if (!c.baked) A.light(c);      // what is built sees its own chapter's hour
  stage.shot = (n, s) => { if (stage.shots[n]) throw new Error(`memory card: there are two shots called "${n}" (the second one in chapter "${c.name}"). In an album every shot needs its own name: call this one "${c.name}", or "${c.name}-${n}"`); return shot0.call(stage, n, s); };
  const done = () => {
    for (const k of stage.scene.children) if (!kids.has(k)) { c.things.push(k); A.owner.set(k, c); }
    stage.ticks.forEach((f, i) => { if (!had.has(f)) { c.ticks.push(f); stage.ticks[i] = (t, st) => { if (A.now === c) f(t, st); }; } });
    for (const n of Object.keys(stage.shots)) if (!names.has(n)) { c.shots[n] = stage.shots[n]; A.byShot.set(n, c); } c.shot ??= Object.keys(c.shots)[0] ?? null; if (c.ref && c.shots[c.shot] && !c.shots[c.shot].ref) c.shots[c.shot].ref = c.ref;   // the picture goes with its camera: capture.mjs compare reads it there
    c.lamps = stage.lamps; c.waters = stage.waters; c.overlays = stage.overlays; c.water = { y: U.uWaterY.value, on: U.uCausticOn.value, box: U.uCausticBox.value.clone() };
    stage.shot = shot0; [stage.lamps, stage.waters, stage.overlays] = keep; U.uWaterY.value = wet0[0]; U.uCausticOn.value = wet0[1]; U.uCausticBox.value.copy(wet0[2]); A.building = null;
    if (was && was !== c) A.show(was.name); else if (!was) { for (const o of c.things) { if (!o.userData.away) c.vis.set(o, o.visible); o.visible = false; o.userData.away = true; } } };
  const fail = (e) => { stage.shot = shot0; [stage.lamps, stage.waters, stage.overlays] = keep; A.building = null; throw e; };
  let r; try { r = build(stage); } catch (e) { fail(e); } if (r?.then) return r.then(done, fail); done(); return null;
}

/* way(stage, { at: [x, y, z], to: 'chapter', prompt, r, auto, pad, arrive, from })
   A place in the level that leads to another chapter: stand there and press E (or, with auto: true, just walk into it). Write it inside the chapter it starts in, or say from: 'chapter'.
   pad: a ring of light on the ground marks it while you play (never in the film). pad: false when the scene has its own door, gate or path there.
   arrive: { at, face } to come out somewhere other than the other chapter's start */
export function way(stage, { at, to, from = null, prompt = null, r = 1.3, auto = false, pad = true, arrive = null, color = '#ffe9a0' } = {}) {
  const A = album(stage), c = from ? A.get(from) : A.building; if (!c) throw new Error(from ? `memory card: way(): no chapter "${from}"` : 'memory card: way() goes inside the chapter it starts in, or takes { from: "chapter" }');
  if (!Array.isArray(at) || at.length !== 3 || typeof to !== 'string') throw new Error('memory card: way(stage, { at: [x, y, z], to: "chapter" }) needs both the place and the chapter it leads to');
  const spot = { at, r, way: to, auto, arrive, get prompt() { return prompt ?? `Go to ${(A.get(to)?.title ?? cap(to)).replace(/^The /, 'the ')}`; }, use: (st, api) => A.go(to, api, arrive) };
  const make = () => { c.spots.push(spot); if (!pad) return; const g = new THREE.Group(), ring = (a, b) => { const q = new THREE.Mesh(new THREE.RingGeometry(a, b, 28), mat({ color, glow: 1.5, additive: true, unlit: true, twoSided: true })); q.rotation.x = -Math.PI / 2; q.castShadow = q.receiveShadow = false; q.userData.solid = false; return q; }, outer = ring(0.52, 0.6), inner = ring(0.52, 0.6), dot = ring(0, 0.07);
    g.add(outer, inner, dot); g.position.set(at[0], at[1] + 0.05, at[2]); g.name = 'way to ' + to; g.userData.solid = false; g.visible = false; stage.add(g, (t) => { g.visible = stage.mode === 'play'; inner.scale.setScalar(0.2 + 0.8 * ((t * 0.55) % 1)); }); spot.pad = g; };
  if (A.building === c) make(); else into(stage, c, make); return spot;
}

/* tie(anchor, shot, [[[uA, vA], [uB, vB]], ...]): two pictures of ONE place, each with a camera of its own, made to agree.
   Every pair is one spot ON THE GROUND that both pictures show: where it is in the anchor's picture, then where it is in this one (read both off their grids, 0 to 1).
   One pair moves this camera to where it must have stood. Two or more also turn it and set its height. No pairs: the shot comes back as it was.
   s.shot('b', { ...tie(s.shots.a, matched({ ... }), [[[0.31, 0.82], [0.64, 0.77]], [[0.7, 0.9], [0.9, 0.95]]]), ref: 'refs/b-1.jpg' });
   { scale: false } keeps its height, { turn: false } keeps its direction. shot.tied then says what was done: { turn (degrees), height, moved, miss (metres the pairs still disagree by) }
   { stay: true }: the camera stood where the anchor stood and only TURNED, as in frames of one clip that looks along a street. One pair is enough then, and nothing is moved or scaled */
export function tie(anchor, shot, pairs = [], { scale = true, turn = true, stay = false } = {}) {
  if (!pairs?.length) return shot; const flat = (q) => Array.isArray(q?.from) && Array.isArray(q?.to); if (!flat(anchor) || !flat(shot)) throw new Error('memory card: tie() takes two shots with from: [x, y, z] and to: [x, y, z], such as matched() and level() give');
  for (const p of pairs) if (!Array.isArray(p) || p.length !== 2 || p.flat().length !== 4 || p.flat().some((v) => !Number.isFinite(v))) throw new Error('memory card: tie() pairs look like [[uA, vA], [uB, vB]]: one spot on the ground, in the anchor\'s picture and in this one');
  if (stay) { const f = anchor.from, d = shot.to.map((v, i) => v - shot.from[i]), here = { ...shot, from: [...f], to: f.map((v, i) => v + d[i]) }, bear = (q) => Math.atan2(q[0] - f[0], f[2] - q[2]), P = pairs.map(([a]) => seen(anchor, a[0], a[1])), Q = pairs.map(([, b]) => seen(here, b[0], b[1]));
    const th = P.reduce((x, q, i) => { let v = bear(q) - bear(Q[i]); v -= Math.round(v / (2 * Math.PI)) * 2 * Math.PI; return x + v; }, 0) / P.length, spin = (q) => { const r = Math.hypot(q[0] - f[0], q[2] - f[2]), b = bear(q) + th; return [f[0] + r * Math.sin(b), q[1], f[2] - r * Math.cos(b)]; }, r3 = (q) => q.map((v) => Math.round(v * 1000) / 1000);
    const miss = Math.sqrt(Q.reduce((x, q, i) => { const m = spin(q); return x + (m[0] - P[i][0]) ** 2 + (m[2] - P[i][2]) ** 2; }, 0) / P.length), out = { ...here, to: r3(spin(here.to)) }; delete out.tallFrom; delete out.tallTo;
    out.tied = { turn: Math.round(th * 1800 / Math.PI) / 10, height: f[1], moved: [0, 0], miss: Math.round(miss * 100) / 100, stay: true }; return out; }
  const A = pairs.map(([a]) => seen(anchor, a[0], a[1])), B = pairs.map(([, b]) => seen(shot, b[0], b[1])), n = A.length, mean = (P, j) => P.reduce((x, p) => x + p[j], 0) / n, ca = [mean(A, 0), mean(A, 2)], cb = [mean(B, 0), mean(B, 2)]; let k = 1, th = 0;
  if (n > 1) { let dot = 0, crs = 0, aa = 0, bb = 0; for (let i = 0; i < n; i++) { const ax = A[i][0] - ca[0], az = A[i][2] - ca[1], bx = B[i][0] - cb[0], bz = B[i][2] - cb[1]; dot += bx * ax + bz * az; crs += bx * az - bz * ax; aa += ax * ax + az * az; bb += bx * bx + bz * bz; } if (turn) th = Math.atan2(crs, dot); if (scale && bb > 1e-9) k = Math.sqrt(aa / bb); }
  const c = Math.cos(th), s = Math.sin(th), map = (x, z) => [k * (c * x - s * z), k * (s * x + c * z)], m = map(cb[0], cb[1]), t = [ca[0] - m[0], ca[1] - m[1]], move = (p) => { const q = map(p[0], p[2]); return [q[0] + t[0], p[1] * k, q[1] + t[1]].map((v) => Math.round(v * 1000) / 1000); };
  const miss = Math.sqrt(B.reduce((x, b, i) => { const q = move(b); return x + (q[0] - A[i][0]) ** 2 + (q[2] - A[i][2]) ** 2; }, 0) / n), out = { ...shot, from: move(shot.from), to: move(shot.to), ...(flat({ from: shot.tallFrom, to: shot.tallTo }) && { tallFrom: move(shot.tallFrom), tallTo: move(shot.tallTo) }) };
  out.tied = { turn: Math.round(th * 1800 / Math.PI) / 10, height: out.from[1], moved: [out.from[0], out.from[2]], miss: Math.round(miss * 100) / 100 };
  if (k < 0.45 || k > 2.2) console.warn(`memory card: tie() would put this camera ${out.from[1]} m up. Is every pair really the same spot in both pictures, and on the ground?`);
  return out;
}

/* both(picture, other): ONE shot for a wide film and a tall one, when the picture is not the shape of the film.
   picture: the camera that matches the picture (level(), matched()), with aspect: when the picture is not 16:9      other: { from, to, lens } for frames of the other shape
   A tall picture's camera is used in tall frames (--size reel) and `other` in wide ones; a wide picture's the other way round. `compare` draws the picture's own shape, so it shows the picture's camera.
   The picture's camera stays on the shot as .picture: measure with that one.   const at = (u, v, o) => seen(s.shots.lane.picture, u, v, o) */
export function both(picture, other = {}) {
  const flat = (q) => Array.isArray(q?.from) && Array.isArray(q?.to); if (!flat(picture) || !flat(other)) throw new Error('memory card: both(picture, other) takes the picture\'s camera (level() or matched()) and { from: [x, y, z], to: [x, y, z], lens } for the other shape of frame');
  const pic = { from: picture.from, to: picture.to, lens: picture.lens, roll: picture.roll ?? 0, aspect: picture.aspect ?? 16 / 9 }, { aspect, ...rest } = picture, lens = other.lens ?? picture.lens;
  return pic.aspect < 1 ? { ...rest, from: other.from, to: other.to, lens, tallFrom: pic.from, tallTo: pic.to, tallLens: pic.lens, tallKeep: 1, picture: pic } : { ...picture, tallFrom: other.from, tallTo: other.to, tallLens: lens, tallKeep: 1, picture: pic };
}
