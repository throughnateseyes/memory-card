// mc-memories.js: what turns a place into a memory. Everything here lives in the level and never shows in the film.
//   s.hero = him; s.heroOptions = { start: [0, 0, 1], with: snapper(her) };              // walk together: C swaps who you are, F asks for a picture
//   taken(s, { shot: 'path', picture: 'refs/path-1.jpg' });                               // stand where the picture was taken, and it fades in over the world
//   keepsake(s, { id: 'shell', title: 'A shell', at: [1, 0.9, 2], object: KEEPSAKES.shell() });   // something to pick up and take home
//   leave(s, { at: [0, 0, 6], prompt: 'Out of the door' });                                // in a trip: a way back to the map
// See references/memories.md.
import { THREE, mat } from './mc-core.js';
import { box, group, lathe } from './mc-shapes.js';

const V = (x = 0, y = 0, z = 0) => new THREE.Vector3(x, y, z), smooth = (k) => k * k * (3 - 2 * k), clamp01 = (v) => Math.max(0, Math.min(1, v));

/* ---------- somebody who takes your picture ---------- */
/* a small film camera, and a telephone: about life size, the lens (or the back) towards +z */
export function pocketCamera({ color = '#1d1c22', metal = '#c9ced6' } = {}) {
  const c = group(box([0.108, 0.042, 0.034], { color, skip: '' }), box([0.108, 0.02, 0.035], { color: metal, at: [0, 0.042, 0], skip: '' }), box([0.03, 0.013, 0.028], { color: metal, at: [0, 0.062, 0], skip: '' }),
    lathe([[0.025, 0], [0.025, 0.026], [0.018, 0.03]], { sides: 14, color: metal, at: [0, 0.027, 0.016], rot: [Math.PI / 2, 0, 0] }), lathe([[0.019, 0], [0.001, 0.003]], { sides: 14, color: '#141a2c', at: [0, 0.027, 0.045], rot: [Math.PI / 2, 0, 0] })); c.scale.setScalar(1.2); return c;
}
export const pocketPhone = ({ color = '#33343d' } = {}) => group(box([0.076, 0.155, 0.011], { color, skip: '' }), box([0.03, 0.03, 0.006], { color: '#14151a', at: [0.018, 0.115, 0.008], skip: '' }));
/* snapper(who, { with: 'phone' | 'camera', often }): this person can take pictures of the hero while they walk together. often: they also do it unasked, now and then. Returns who */
export function snapper(who, { with: kind = 'phone', often = true, color } = {}) {
  if (!who?.rig || who.rig.kind !== 'person') throw new Error('memory card: snapper() takes a person'); const d = who.rig.d, k = who.rig.size, cam = kind === 'camera', eye = d.chin + 0.45 * d.head, p = cam ? [0, eye + 0.05, d.hz + 0.4 * d.head + 0.045] : [-0.02, eye - 0.17, 0.44];
  const thing = cam ? pocketCamera({ color }) : pocketPhone({ color }), bone = cam ? who.rig.B.head : who, slot = new THREE.Object3D(); thing.position.set(p[0], p[1] - (cam ? 0.035 : 0.075), p[2]); if (cam) slot.position.copy(bone.rest).negate(); slot.add(thing); slot.visible = false; slot.traverse((q) => { q.userData.nobake = true; q.userData.solid = false; }); bone.add(slot);
  who.snap = { prop: slot, often, w: cam ? 0.17 : 0.1, at3: (M) => { const S = Math.sin(M.h), C = Math.cos(M.h), y = p[1] - (cam ? 0.08 : 0.03); return [M.p.x + (C * p[0] + S * p[2]) * k, M.p.y + y * k, M.p.z + (-S * p[0] + C * p[2]) * k]; } }; return who;
}

/* ---------- where the picture was taken ---------- */
const CSS = `.mm-look{position:fixed;inset:0;z-index:8;pointer-events:none}.mm-look i{position:absolute;background:#05060d}.mm-look img{position:absolute;image-rendering:auto}.mm-on .mc-hints,.mm-on .mp-near{display:none!important}.mm-look b{position:absolute;inset:0;background:#fff;opacity:0}
.mm-bar{position:absolute;left:50%;bottom:max(22px,env(safe-area-inset-bottom));transform:translateX(-50%);display:flex;align-items:center;gap:14px;padding:10px 18px;border-radius:24px;background:rgba(10,18,56,.82);border:1px solid rgba(190,215,255,.5);color:#eaf6ff;font:600 14px/1.2 system-ui,sans-serif;pointer-events:auto;white-space:nowrap}
.mm-bar input{width:min(260px,38vw);accent-color:#9fe0ff}.mm-bar button{appearance:none;border:0;border-radius:15px;padding:8px 14px;background:#fff;color:#141c46;font:inherit;cursor:pointer}.mm-bar button:focus-visible,.mm-bar input:focus-visible{outline:3px solid #fff3a8;outline-offset:2px}`;
let styled = false; const css = () => { if (styled) return; styled = true; const n = document.createElement('style'); n.textContent = CSS; document.head.append(n); };
// a spot of this file survives a later `s.spots = [...]`: it is put back when the scene is ready
function put(s, spot) { const c = s.album?.building; if (c) c.spots.push(spot); else s.spots = [...(s.spots ?? []), spot];
  s.ticks.push(() => { if (spot.kept) return; spot.kept = true; if (c) { if (!c.spots.includes(spot)) c.spots.push(spot); } else if (!(s.spots ?? []).includes(spot)) s.spots = [...(s.spots ?? []), spot]; }); }

/* a small empty print, standing in the air and turning: the sign of a place where a picture was taken */
function marker(s, at, color, size) {
  const g = new THREE.Group(), ring = (a, b, glow) => { const q = new THREE.Mesh(new THREE.RingGeometry(a, b, 28), mat({ color, glow, additive: true, unlit: true, twoSided: true })); q.rotation.x = -Math.PI / 2; q.position.y = 0.04; return q; }, print = group(box([0.2, 0.24, 0.012], { color: '#fbf8ef', skip: '' }), box([0.165, 0.15, 0.004], { color: '#5b7fb4', at: [0, 0.07, 0.008], skip: '' }), box([0.165, 0.05, 0.005], { color: '#e9b98a', at: [0, 0.07, 0.009], skip: '' }));
  const turn = new THREE.Group(); turn.add(print); g.add(ring(0.36, 0.42, 1.2), turn); g.position.set(...at); g.scale.setScalar(size); g.name = 'where a picture was taken'; g.traverse((q) => { q.userData.nobake = true; q.userData.solid = false; q.castShadow = false; }); g.visible = false;
  s.add(g, (t) => { g.visible = s.mode === 'play' && !g.userData.busy && !g.userData.gone; turn.position.y = 1.02 + 0.05 * Math.sin(t * 1.9); turn.rotation.y = t * 0.9; }, { moves: true, solid: false }); (s.signs ??= []).push(g); return g;
}

/* taken(stage, { shot, picture, second, aspect, at, r, prompt })
   shot: the camera that matches the picture. picture: the picture itself ('refs/a-1.jpg'); without one the view still lines up. at: where the player stands to use it (under that camera, if not said).
   size: of the sign, 0.6 in a small room.
   second: the moment of the film in which everybody stands as in the picture (in an album, counted from the start of that chapter).
   The picture is somebody's own: it travels inside the packed file, so only name one when they asked for it. bundle.mjs --no-pictures leaves them all out */
export function taken(s, { shot, picture, aspect = null, at = null, r = 0.8, prompt = 'Stand where it was taken', color = '#ffd98a', hold = 0.9, second = 0.5, size = 1 } = {}) {
  css(); const find = () => { const q = s.shots[shot]; if (!q) throw new Error(`memory card: taken(): there is no shot "${shot}". Shots: ${Object.keys(s.shots).join(', ')}`); return q.picture ? { ...q.picture } : q; }, img = picture ? Object.assign(new Image(), { src: picture, alt: 'The picture that was taken here' }) : null; let foot = at;
  if (!foot) { const f = find().from; if (!Array.isArray(f)) throw new Error('memory card: taken() needs at: [x, y, z], because that camera moves'); foot = [f[0], 0, f[2]]; }
  const sign = marker(s, foot, color, size), spot = { at: foot, r, prompt, taken: shot, use: (st, api) => open(api) }; put(s, spot);
  let on = null; function open(api) {
    if (on) return; api = s.player ?? api; const q = find(), c = s.camera, g = (v) => (typeof v === 'function' ? v(0, 0) : v), A = { p: c.position.clone(), q: c.quaternion.clone(), fov: c.fov }, eye = new THREE.PerspectiveCamera(); eye.position.set(...g(q.from)); eye.up.set(0, 1, 0); eye.lookAt(...g(q.to)); if (q.roll) eye.rotateZ(q.roll * Math.PI / 180);
    const asp = () => aspect ?? (img?.naturalWidth ? img.naturalWidth / img.naturalHeight : null) ?? q.aspect ?? 16 / 9, W = document.createElement('div'); W.className = 'mm-look'; const bars = [0, 1].map(() => W.appendChild(document.createElement('i'))); if (img) { img.style.opacity = 0; W.append(img); } const flash = W.appendChild(document.createElement('b'));
    const bar = W.appendChild(document.createElement('div')); bar.className = 'mm-bar'; bar.innerHTML = img ? '<span>Pixels</span><input type="range" min="0" max="100" value="0" aria-label="From the pixel world to the real picture"><span>Real</span><button type="button">Back</button>' : (picture === null ? '<span>The photo was left out of this copy</span>' : '') + '<button type="button">Back</button>'; const slide = bar.querySelector('input'), back = bar.querySelector('button');
    document.body.append(W); document.body.classList.add('mm-on'); const driver = s.driver, now = () => performance.now() / 1000, t0 = now(), folk = [s.hero, ...(api?.all ?? [])].filter(Boolean), was = folk.map((w) => w.visible); let moved = false, end = 0, posed = false, shown = 0, raf = 0; if (slide) slide.oninput = () => { moved = true; }; api?.pause?.(true); sign.userData.busy = true; s.sound?.live?.('menu-confirm');
    // the picture's own field of view, whatever the shape of the window
    const lens = () => { const a = c.aspect, p = asp(), v = (q.lens ?? s.options.lens) * Math.PI / 180; return 2 * Math.atan(Math.tan(v / 2) * (a >= p ? 1 : p / a)) * 180 / Math.PI; };
    const frame = () => { const b = s.canvas.getBoundingClientRect(), a = b.width / b.height, p = asp(), w = a >= p ? b.height * p : b.width, h = a >= p ? b.height : b.width / p, x = b.left + (b.width - w) / 2, y = b.top + (b.height - h) / 2; if (img) Object.assign(img.style, { left: x + 'px', top: y + 'px', width: w + 'px', height: h + 'px' }); const side = a >= p; bars.forEach((n, i) => Object.assign(n.style, side ? { left: (i ? x + w : 0) + 'px', top: 0, width: (i ? innerWidth - x - w : x) + 'px', height: '100%' } : { left: 0, top: (i ? y + h : 0) + 'px', width: '100%', height: (i ? innerHeight - y - h : y) + 'px' })); };
    const put2 = (e) => { c.position.copy(A.p).lerp(eye.position, e); c.quaternion.copy(A.q).slerp(eye.quaternion, e); c.fov = A.fov + (lens() - A.fov) * e; c.updateProjectionMatrix(); c.updateMatrixWorld(true); };
    // click: everybody stands as they did in the picture, and the world holds still
    const click = () => { posed = true; shown = now(); for (const w of s.actors) if (w.following) w.restAt = { p: w.position.clone(), h: w.rotation.y }; api?.stop?.(); folk.forEach((w, i) => { w.visible = was[i]; }); s.pause(); s.mode = 'shot'; s.view = shot; s.sound?.live?.('shutter'); still(); }, still = () => { s.seek(second); put2(1); s.render(); };
    s.driver = () => { const e = smooth(clamp01((now() - t0) / 1.1)); put2(e); folk.forEach((w) => { w.visible = e < 0.55; }); bars.forEach((n) => { n.style.opacity = e; }); };
    const step = () => { raf = requestAnimationFrame(step); frame(); if (!posed && !end && now() - t0 > 1.15) click(); if (!posed) return; if (s.playing) s.pause(); flash.style.opacity = end ? 0 : Math.max(0, 0.9 - (now() - shown) * 2.6); if (img) { const f = clamp01((now() - shown - 1) / 1.5); if (!moved) slide.value = smooth(f) * hold * 100; img.style.opacity = slide.value / 100; } if (end) { const k = clamp01((now() - end) / 0.35); W.style.opacity = 1; if (img) img.style.opacity = slide.value / 100 * (1 - k); if (k >= 1) shut(); } };
    const shut = () => { cancelAnimationFrame(raf); removeEventListener('keydown', keys, true); removeEventListener('resize', again); W.remove(); document.body.classList.remove('mm-on'); s.looking = null; s.driver = driver; if (posed) { s.view = null; api?.start?.(); if (!s.playing) s.play(); } else { folk.forEach((w, i) => { w.visible = was[i]; }); api?.pause?.(false); } sign.userData.busy = false; on = null; }, leave2 = () => { if (!end) { end = now(); s.sound?.live?.('menu-back'); bar.remove(); if (!posed) shut(); } }, again = () => { if (posed) still(); };
    const keys = (e) => { if (e.metaKey || e.ctrlKey || e.altKey || now() - t0 < 0.3) return; if (slide && /^Arrow(Left|Right)$/.test(e.key)) { moved = true; slide.value = +slide.value + (e.key === 'ArrowRight' ? 6 : -6); } else if (['Escape', 'e', 'E', 'Enter', 'Backspace'].includes(e.key)) { if (!e.repeat) leave2(); } else if (e.key === 'Tab') return; e.preventDefault(); e.stopImmediatePropagation(); };
    on = s.looking = { q, close: leave2 }; addEventListener('keydown', keys, true); addEventListener('resize', again); back.onclick = leave2; step(); }
  spot.open = open; spot.close = () => on?.close(); return spot;
}

/* ---------- things to take home ---------- */
/* keepsake(stage, { id, title, note, object, at, r, prompt }): one small thing in the level. Picked up once; in a trip it then stands on the shelf at the end. scale: they are shown a little larger than life */
export function keepsake(s, { id, title = id, note = null, object, at, r = 0.9, prompt = null, scale = 1.35, color = '#fff0b8' } = {}) {
  if (!id || !object?.isObject3D || !Array.isArray(at)) throw new Error('memory card: keepsake(stage, { id, title, object, at: [x, y, z] }) needs all four'); const g = new THREE.Group(), glint = new THREE.Mesh(new THREE.RingGeometry(0.1, 0.115, 20), mat({ color, glow: 1.6, additive: true, unlit: true, twoSided: true })), T = globalThis.__trip;
  glint.rotation.x = -Math.PI / 2; g.add(object, glint); object.scale.multiplyScalar(scale); g.position.set(...at); g.name = 'keepsake ' + id; g.traverse((q) => { q.userData.nobake = true; q.userData.solid = false; }); g.visible = false; let got = !!T?.has?.(id), gone = 0;
  const spot = { at, r, keepsake: id, prompt: prompt ?? 'Take the ' + title.toLowerCase(), do: 'pickup', get off() { return got; }, use: () => { if (got) return; got = true; gone = s.clock; s.sound?.live?.('item-get'); const more = T ? T.got?.({ id, title }) : null; s.ui?.toast?.(more ? `${title}. ${more}` : title); } };
  s.add(g, (t) => { const u = got && gone ? (s.clock - gone) / 0.55 : 0; g.visible = s.mode === 'play' && (!got || (gone > 0 && u < 1)); object.rotation.y = t * 0.8 + u * 9; object.position.y = 0.025 + 0.02 * Math.sin(t * 2.1) + u * 0.5; glint.scale.setScalar(0.7 + 0.9 * ((t * 0.6) % 1)); glint.visible = !got; }, { moves: true, solid: false });
  put(s, spot); return spot;
}

/* leave(stage, { at, prompt }): only in a trip (scripts/trip.mjs), a place where one leaves for another: the front door, the park gate. It opens the map */
export function leave(s, { at, r = 1.1, prompt = 'Leave' } = {}) { const T = globalThis.__trip; if (!T) return null; const spot = { at, r, prompt, leave: true, use: () => T.map() }; put(s, spot); return spot; }
