// mc-play.js: walk around in it. The hero is moved by keys, a gamepad or a thumb; the camera follows from behind and never goes through a wall.
//   const player = play(stage, hero, { start: [0, 0, 4], camera: { distance: 3.6 } });   player.start()
//   const player = walker(stage, { start: [0, 0, 4] });                                   nobody to follow: seen through your own eyes
//   stage.spots = [{ at: [2, 0, 1], r: 1.2, prompt: 'Buy a drink', use(stage) { ... } }]    the nearest one in reach is stage.near; E, gamepad A or a tap uses it
// This is the one part of the kit that remembers what happened a moment ago. The film never reads any of it.
import { THREE, clamp01, lerp } from './mc-core.js';
const gamepads = () => { try { return navigator.getGamepads?.() ?? []; } catch { return []; } };   // a page inside another page may not be allowed to ask

const V = (x = 0, y = 0, z = 0) => new THREE.Vector3(x, y, z), D = Math.PI / 180, clamp = (x, a, b) => Math.min(b, Math.max(a, x)), hypot = Math.hypot, wrap = (a) => a - Math.PI * 2 * Math.round(a / (Math.PI * 2)), UP = V(0, 1, 0);
const KEYS = { KeyW: 'f', ArrowUp: 'f', KeyS: 'b', ArrowDown: 'b', KeyA: 'l', ArrowLeft: 'l', KeyD: 'r', ArrowRight: 'r', ShiftLeft: 'run', ShiftRight: 'run', Space: 'jump', KeyE: 'use', Enter: 'use', KeyQ: 'cl', KeyR: 'cr', KeyC: 'swap', KeyF: 'ask' };
const CSS = `.mp-fade{position:fixed;inset:0;background:#05060d;opacity:0;pointer-events:none;transition:opacity .28s;z-index:6}
.mp-near{position:fixed;left:50%;bottom:max(13vh,calc(env(safe-area-inset-bottom) + 84px));transform:translateX(-50%);display:flex;gap:10px;align-items:center;max-width:84vw;padding:9px 16px 9px 10px;border-radius:7px;background:rgba(14,20,58,.8);border:1px solid rgba(190,215,255,.55);color:#fff;font:600 16px/1.2 system-ui,sans-serif;z-index:7;cursor:pointer}
.mp-print{position:fixed;right:22px;bottom:24px;width:210px;padding:9px 9px 30px;background:#f7f4ec;box-shadow:0 10px 30px rgba(0,0,20,.45);transform:rotate(3deg);z-index:7;pointer-events:none;animation:mp-print 3.6s ease-in-out both}.mp-print canvas{display:block;width:100%}@keyframes mp-print{0%{transform:translateY(130%) rotate(-5deg)}14%,84%{transform:rotate(3deg)}100%{transform:translateY(140%) rotate(6deg)}}@media (prefers-reduced-motion:reduce){.mp-print{animation:none}}
.mp-near[hidden],.mp-stick[hidden],.mp-jump[hidden]{display:none}.mp-near b{min-width:24px;padding:3px 7px;border-radius:5px;background:#fff;color:#141c46;text-align:center;font-weight:700}
.mp-stick{position:fixed;width:112px;height:112px;margin:-56px 0 0 -56px;border-radius:50%;border:2px solid rgba(255,255,255,.5);background:rgba(20,30,80,.22);pointer-events:none;z-index:6}.mp-stick i{position:absolute;left:50%;top:50%;width:46px;height:46px;margin:-23px 0 0 -23px;border-radius:50%;background:rgba(255,255,255,.72)}
.mp-jump{position:fixed;right:max(22px,env(safe-area-inset-right));bottom:max(30px,calc(env(safe-area-inset-bottom) + 18px));width:72px;height:72px;border-radius:50%;border:2px solid rgba(255,255,255,.6);background:rgba(20,30,80,.32);color:#fff;font:600 14px system-ui,sans-serif;z-index:6;touch-action:none}`;
let styled = false; const css = () => { if (styled) return; styled = true; const n = document.createElement('style'); n.textContent = CSS; document.head.append(n); };
const node = (tag, cls, html = '') => { const n = document.createElement(tag); n.className = cls; n.innerHTML = html; return n; };

/* ---------- what is solid ---------- */
function world(stage) {
  const ray = new THREE.Ray(), box = new THREE.Box3(), seg = new THREE.Line3(), a = V(), b = V(), n = V(), from = V();
  const solid = (tri) => { const I = stage.bvhInfo; return !I || I.tint[I.of[tri]].solid; };
  // the first solid thing along a ray, stepping through anything that is only for show
  function hit(o, d, far) { from.copy(o); let gone = 0; for (let i = 0; i < 6 && stage.bvh; i++) { ray.origin.copy(from); ray.direction.copy(d); const h = stage.bvh.raycastFirst(ray, THREE.DoubleSide); if (!h || gone + h.distance > far) return null; gone += h.distance; if (solid(h.faceIndex)) return { point: h.point, distance: gone, normal: h.face.normal }; from.copy(h.point).addScaledVector(d, 0.004); gone += 0.004; } return null; }
  const DOWN = V(0, -1, 0), o = V();
  // the floor under a small circle, so that an edge is not a hole. step: how far up it may reach
  function floor(p, step, deep, r = 0) { let best = null; for (const [x, z] of r ? [[0, 0], [r, 0], [-r, 0], [0, r], [0, -r]] : [[0, 0]]) { const h = hit(o.set(p.x + x, p.y + step, p.z + z), DOWN, step + deep); if (h && (!best || h.point.y > best.y)) best = { y: h.point.y, slope: Math.abs(h.normal.y), mid: !x && !z }; } return best; }
  // a standing capsule is pushed out of every wall it touches
  function push(p, r, low, high) {
    if (!stage.bvh) return false; let touched = false;
    for (let pass = 0; pass < 3; pass++) { seg.start.set(p.x, p.y + low + r, p.z); seg.end.set(p.x, p.y + Math.max(high - r, low + r + 0.01), p.z); box.makeEmpty().expandByPoint(seg.start).expandByPoint(seg.end); box.min.addScalar(-r); box.max.addScalar(r); let moved = false;
      stage.bvh.shapecast({ intersectsBounds: (q) => q.intersectsBox(box), intersectsTriangle: (tri, i) => { if (!solid(i)) return false; const d = tri.closestPointToSegment(seg, a, b); if (d >= r) return false; n.copy(b).sub(a); n.y = 0; let l = n.length(); if (l < 1e-5) { tri.getNormal(n); n.y = 0; l = n.length(); if (l < 0.3) return false; } n.multiplyScalar((r - d) / l); if (n.length() > r) n.setLength(r); p.add(n); seg.start.add(n); seg.end.add(n); moved = touched = true; return false; } }); if (!moved) break; }
    return touched;
  }
  const pools = new Map(); const pool = (w) => { if (!pools.has(w)) pools.set(w, new THREE.Box3().setFromObject(w)); return pools.get(w); };
  const water = (p) => { let y = null; for (const w of stage.waters) { const q = pool(w), l = w.getWorldPosition(o).y; if (p.x > q.min.x && p.x < q.max.x && p.z > q.min.z && p.z < q.max.z && p.y < l + 1.2 && (y == null || l > y)) y = l; } return y; };
  // is this point inside a thing? Undersides are often left out, so only the sides are asked
  const inside = (p) => [0.3, 0.8].some((y) => { let n = 0; for (const [x, z] of [[1, 0], [-1, 0], [0, 1], [0, -1]]) { ray.origin.set(p.x, p.y + y, p.z); ray.direction.set(x, 0, z); const h = stage.bvh?.raycastFirst(ray, THREE.DoubleSide); if (h && solid(h.faceIndex) && h.face.normal.x * x + h.face.normal.z * z > 0.1) n++; } return n > 2; });
  // a spot in the middle of a counter: how far from it, in 16 directions, is the first place where somebody can stand? null when the spot itself will do
  function edges(q, r, tall, step) { const free = (x, z) => { const p = o2.set(x, q.y, z), f = floor(p, step, 2.4); if (!f) return false; p.y = f.y; if (inside(p)) return false; const a = p.clone(); push(p, r, step, tall); return a.distanceTo(p) < 0.03; }; if (!stage.bvh || free(q.x, q.z)) return null;
    const e = Array.from({ length: 16 }, (_, i) => { const a = i / 16 * Math.PI * 2; for (let d = 0.1; d < 5; d += 0.1) if (free(q.x + Math.sin(a) * d, q.z + Math.cos(a) * d)) return d; return 0; }); return e.some((d) => d) ? e : null; }
  const o2 = V();
  // small things (a pot, a post, a chair) never push the camera in: it looks past them, and they fade. Each baked piece knows the biggest small thing it belongs to
  let small = null, smallOf = null; function pieces() { if (small && smallOf === stage.bvhInfo) return small; smallOf = stage.bvhInfo; small = []; const list = []; stage.scene.updateMatrixWorld(true); const walk = (o) => { if (o.userData.nobake || o.userData.away) return; if (o.isMesh && o.material?.userData?.mc && !o.isSkinnedMesh && o.geometry.attributes.bake) list.push(o); o.children.forEach(walk); }; stage.scene.children.forEach(walk);
    const size = new Map(), fits = (o) => { if (!size.has(o)) { const b = new THREE.Box3().setFromObject(o); size.set(o, Math.max(b.max.x - b.min.x, b.max.z - b.min.z) < 1.35 && b.max.y - b.min.y < 4.5 ? b : null); } return size.get(o); };
    for (const o of list) { const see = o.material.transparent || (o.material.alphaTest > 0 && !o.userData.shade); if (see) continue; let top = null; if (!o.isInstancedMesh) for (let q = o; q && q !== stage.scene && fits(q); q = q.parent) top = q; for (let i = o.isInstancedMesh ? (o.count * (o.geometry.index?.count ?? 0) < 90000 ? o.count : 0) : 1; i > 0; i--) small.push(top && { top, box: size.get(top) }); }
    if (small.length !== stage.bvhInfo?.tint.length) small = Array(stage.bvhInfo?.tint.length ?? 0).fill(null); return small; }
  /* past(o, d, far, seen): how far the camera may go. Small things are put in seen and passed, unless they are part of something you cannot see round */
  const from2 = V(), sd = V(), o3 = V(); function past(p, d, far, seen) { const L = pieces(); from2.copy(p); let gone = 0; for (let i = 0; i < 14 && stage.bvh; i++) { ray.origin.copy(from2); ray.direction.copy(d); const h = stage.bvh.raycastFirst(ray, THREE.DoubleSide); if (!h || gone + h.distance > far) return null; gone += h.distance; const q = stage.bvhInfo && L[stage.bvhInfo.of[h.faceIndex]], at = h.point.clone(); if (solid(h.faceIndex)) { let wall = !q; if (q && !seen.has(q.top)) { sd.set(d.z, 0, -d.x).normalize(); const w = Math.max(q.box.max.x - q.box.min.x, q.box.max.z - q.box.min.z) * 0.5 + 0.3; wall = [-w, w].every((x) => hit(o3.copy(p).addScaledVector(sd, x), d, Math.min(far, gone + 0.6))); } if (wall) return { distance: gone }; seen.add(q.top); } from2.copy(at).addScaledVector(d, 0.004); gone += 0.004; } return null; }
  return { hit, floor, push, water, edges, past };
}

/* ---------- keys, sticks and thumbs, all boiled down to { x, z, run, jump, use, cx, cy } ---------- */
function controls(stage) {
  const down = new Set(), once = new Set(), c = stage.canvas, drag = new Map(); let live = false, stick = null, seen = 0, look = [0, 0], padUsed = {};
  const ring = node('div', 'mp-stick', '<i></i>'), jump = node('button', 'mp-jump', 'Jump'); ring.hidden = jump.hidden = true; jump.type = 'button'; const typing = (e) => /^(INPUT|TEXTAREA|SELECT)$/.test(e.target?.tagName ?? '') || e.target?.isContentEditable;
  const kd = (e) => { const k = KEYS[e.code]; if (!live || !k || typing(e) || e.metaKey || e.ctrlKey || e.altKey) return; if (e.code === 'Enter' && e.target?.tagName === 'BUTTON') return; if (k !== 'run') e.preventDefault(); if (!e.repeat) { down.add(e.code); once.add(k); } seen = performance.now(); }, ku = (e) => { down.delete(e.code); };
  const pd = (e) => { if (!live || (e.pointerType === 'mouse' && e.button)) return; seen = performance.now(); const left = e.pointerType === 'touch' && e.clientX < innerWidth * 0.45 && !stick; if (e.pointerType === 'touch') jump.hidden = false; drag.set(e.pointerId, { x: e.clientX, y: e.clientY, x0: e.clientX, y0: e.clientY, t: performance.now(), stick: left }); if (left) { stick = { x: 0, y: 0 }; ring.hidden = false; ring.style.left = e.clientX + 'px'; ring.style.top = e.clientY + 'px'; ring.firstChild.style.transform = ''; } try { c.setPointerCapture(e.pointerId); } catch { /* already gone */ } };
  const pm = (e) => { const d = drag.get(e.pointerId); if (!d) return; seen = performance.now(); if (d.stick) { let x = (e.clientX - d.x0) / 48, y = (e.clientY - d.y0) / 48; const l = Math.hypot(x, y); if (l > 1) { x /= l; y /= l; } stick = { x, y }; ring.firstChild.style.transform = `translate(${x * 40}px,${y * 40}px)`; } else { const k = e.pointerType === 'touch' ? 0.0075 : 0.005; look[0] -= (e.clientX - d.x) * k; look[1] += (e.clientY - d.y) * k; } d.x = e.clientX; d.y = e.clientY; };
  const pu = (e) => { const d = drag.get(e.pointerId); if (!d) return; drag.delete(e.pointerId); if (d.stick) { stick = null; ring.hidden = true; } if (e.type === 'pointerup' && performance.now() - d.t < 260 && Math.hypot(e.clientX - d.x0, e.clientY - d.y0) < 9) once.add('use'); }, blur = () => { down.clear(); drag.clear(); stick = null; ring.hidden = true; };
  const jd = (e) => { e.preventDefault(); seen = performance.now(); once.add('jump'); }; jump.addEventListener('pointerdown', jd); jump.addEventListener('click', (e) => { if (!e.detail) jd(e); });
  addEventListener('keydown', kd); addEventListener('keyup', ku); addEventListener('blur', blur); c.addEventListener('pointerdown', pd); c.addEventListener('pointermove', pm); c.addEventListener('pointerup', pu); c.addEventListener('pointercancel', pu);
  const dead = (v) => (Math.abs(v) < 0.16 ? 0 : (v - Math.sign(v) * 0.16) / 0.84);
  return {
    read(dt) {
      const h = (k) => [...down].some((q) => KEYS[q] === k); let x = (h('r') ? 1 : 0) - (h('l') ? 1 : 0), z = (h('b') ? 1 : 0) - (h('f') ? 1 : 0), run = h('run'); if (stick) { x += stick.x; z += stick.y; run ||= Math.hypot(stick.x, stick.y) > 0.92; } look[0] += ((h('cl') ? 1 : 0) - (h('cr') ? 1 : 0)) * 2.2 * dt;
      for (const p of gamepads() ?? []) { if (!p?.connected) continue; const ax = p.axes.map(dead), B = (i) => p.buttons[i]?.pressed, tap = (i, k) => { if (B(i) && !padUsed[i]) once.add(k); padUsed[i] = B(i); if (B(i)) seen = performance.now(); }; x += (ax[0] ?? 0) + (B(15) ? 1 : 0) - (B(14) ? 1 : 0); z += (ax[1] ?? 0) + (B(13) ? 1 : 0) - (B(12) ? 1 : 0); look[0] -= (ax[2] ?? 0) * 2.6 * dt; look[1] += (ax[3] ?? 0) * 1.8 * dt; run ||= B(7) || B(2) || B(10); if (B(0) && !padUsed[0] && !stage.near) once.add('jump'); tap(0, 'use'); tap(1, 'jump'); if (ax.some((v) => v)) seen = performance.now(); break; }
      const l = Math.hypot(x, z); if (l > 1) { x /= l; z /= l; } if (l > 0 || h('cl') || h('cr')) seen = performance.now(); const r = { x, z, run, jump: once.has('jump'), use: once.has('use'), swap: once.has('swap'), ask: once.has('ask'), cx: look[0], cy: look[1], turning: look[0] !== 0 || look[1] !== 0 }; once.clear(); look = [0, 0]; return r;
    },
    idle: () => (performance.now() - seen) / 1000, touch: () => { seen = performance.now(); },
    live(v) { if (v && !live) { document.body.append(ring, jump); seen = performance.now(); } live = v; if (!v) { blur(); once.clear(); ring.remove(); jump.remove(); jump.hidden = true; } },
  };
}

const FIDGETS = { person: ['watch', 'kick', 'yawn', 'stretch', 'lookUp', 'think'], cat: ['yawn', 'flick', 'shake', 'meow', 'slowblink'], dog: ['wag', 'yawn', 'shake', 'bark', 'tilt'], duck: ['preen', 'flap', 'shake', 'call'], gull: ['preen', 'flap', 'call'], crow: ['preen', 'call', 'tilt'] };

/* play(stage, hero, { start, face, speed, camera: { distance, height, pitch, yaw, lens }, jump, prompt }) -> { start, stop, pause, set, hero, hints, state } */
export function play(stage, hero, o = {}) { const L = [o.with ?? []].flat().filter((w) => w && w !== hero); return hero && L.length ? party(stage, [hero, ...L], o) : alone(stage, hero, o); }
function alone(stage, hero, { start = null, face = null, speed = 1, camera = {}, jump = 1, prompt = true, party: P = null } = {}) {
  if (!hero) return walker(stage, { start, face, speed, camera, prompt }); if (!hero.steer) throw new Error('memory card: play() needs a hero made by person() or animal(), or none at all for walker(stage)');
  if (!hero.parent) stage.add(hero); const rig = hero.rig, k = rig.size, eye = rig.eye * k, man = rig.kind === 'person', fishy = rig.grounded === false, tall = eye * 1.1, R = man ? 0.24 * (tall / 1.7) ** 0.5 : clamp(eye * 0.42, 0.06, 0.32), stepUp = man ? 0.42 * Math.min(1, tall / 1.5) : clamp(eye * 0.95, 0.24, 0.42), G = 15;
  const cam = { distance: clamp(1.1 + eye * 1.75, 1.15, 4.2), height: eye * (man ? 0.96 : 1.35), pitch: 12, yaw: null, lens: 46, ...camera }, base = rig.base, run = base.run ? 'run' : rig.mover, walk = base.walk ? 'walk' : rig.mover;
  const top = { walk: Math.max(hero.gaitSpeed(walk) * (man ? 1.4 : 1.7), 0.5) * speed, run: Math.max(hero.gaitSpeed(run) * (man ? 1.15 : 1.3), 0.9) * speed, swim: Math.max(hero.gaitSpeed('swim') * 1.25, 0.45) * speed };
  return engine(stage, { hero, R, tall, stepUp, G, cam, top, jump: jump * (man ? 5.2 : clamp(3 + eye * 2.4, 3.2, 4.6)), start, face, prompt, fishy, names: { walk, run }, eye, P, swimAt: man ? rig.d.chin * k * 0.97 : tall * 0.72 });
}

/* walker(stage, { start, face, speed }): first person, for a scene with nobody in it */
export function walker(stage, { start = null, face = null, speed = 1, camera = {}, prompt = true } = {}) {
  return engine(stage, { hero: null, R: 0.26, tall: 1.7, stepUp: 0.42, G: 15, cam: { distance: 0, height: 1.56, pitch: 3, yaw: null, lens: 52, ...camera }, top: { walk: 1.7 * speed, run: 3.7 * speed, swim: 1.1 * speed }, jump: 4.6, start, face, prompt, names: {}, eye: 1.56, swimAt: 1.35 });
}

// things in front of the hero go thin, and come back. The surface is copied once, and the real one is put back as soon as it is whole again
function veils() {
  const on = new Map(), thin = (m) => { const u = m.userData; m.userData = {}; const c = m.clone(); m.userData = u; c.userData = u; c.defines = { ...m.defines }; c.onBeforeCompile = m.onBeforeCompile; c.customProgramCacheKey = () => m.customProgramCacheKey() + 'thin'; c.transparent = true; return c; };
  const take = (o) => { const L = []; o.traverse((q) => { if (q.isMesh && !Array.isArray(q.material) && !q.material.transparent) { const m = q.material, c = thin(m); q.material = c; L.push([q, m, c]); } }); return { k: 0, L }; };
  const back = (o, e) => { for (const [q, m, c] of e.L) { if (q.material === c) q.material = m; c.dispose(); } on.delete(o); };
  return { show(set, dt) { for (const o of set) if (!on.has(o)) on.set(o, take(o)); for (const [o, e] of [...on]) { e.k += ((set.has(o) ? 1 : 0) - e.k) * (1 - Math.exp(-(set.has(o) ? 14 : 7) * Math.max(dt, 0.001))); if (!set.has(o) && e.k < 0.03) back(o, e); else for (const [, , c] of e.L) c.opacity = 1 - 0.74 * e.k; } }, clear() { for (const [o, e] of [...on]) back(o, e); } };
}

/* ---------- somebody who comes along ---------- */
// walks where the hero walked, comes to rest beside them and out of the camera's way, sits when nothing happens, and catches up unseen when left behind
function companion(stage, W, who, hero) {
  const rig = who.rig, k = rig.size, eye = rig.eye * k, man = rig.kind === 'person', B = rig.base, tall = eye * 1.1, r = man ? 0.2 : clamp(eye * 0.35, 0.05, 0.25), gap = who.gap ?? (man ? 0.95 : 0.5 + eye * 0.7), air = rig.grounded === false, walk = B.walk ? 'walk' : rig.mover, run = B.run ? 'run' : rig.mover, vW = who.gaitSpeed(walk) * (man ? 1.2 : 1.5), vR = who.gaitSpeed(run) * 1.3, opt = who.playOptions ?? {};
  const M = { p: V(), y: 0, v: 0, h: 0, d: 0, real: 0, move: 'idle', since: 0, over: [], still: 0, going: false, side: 1, lost: 0, wet: false, errand: null, shot: stage.clock ?? 0, look: null, looked: 0 }, trail = [], say = (m) => { if (M.move !== m) { M.move = m; M.since = stage.clock; } }, goal = V(), t0 = V();
  const stand = (x, y, z) => { const f = W.floor(t0.set(x, y, z), 0.6, 2.5), w = W.water(t0); return f && (w == null || w - f.y < tall * 0.7) ? f.y : w != null && (B.swim || B.float) ? w : f ? f.y : null; }, clear = (a, b) => { const d = V(b.x - a.x, 0, b.z - a.z), l = d.length(); if (l < 0.05) return true; d.divideScalar(l); return !W.hit(V(a.x, a.y + Math.max(0.12, eye * 0.6), a.z), d, l) && [0.25, 0.5, 0.75].every((u) => { const y = stand(lerp(a.x, b.x, u), Math.max(a.y, b.y), lerp(a.z, b.z, u)); return y != null && Math.abs(y - lerp(a.y, b.y, u)) < 0.4; }); };
  const place = (p, h) => { M.p.copy(p); const y = stand(p.x, p.y + 0.3, p.z); if (y != null) M.p.y = y; M.y = M.p.y; if (h != null) M.h = h; trail.length = 0; M.lost = 0; M.v = 0; };
  return { M, who, place,
    begin() { const w = who.restAt ?? who.whereAt(0), q = who.restAt ? null : opt.at; if (who.restAt) opt.rot = null; who.restAt = null; place(q ? V(...q) : w.p, opt.rot ?? w.h); who.release(); who.driven = () => { if (stage.mode === 'play') who.steer(stage.clock, stage, { p: V(M.p.x, M.y, M.p.z), h: M.h, move: M.move, d: M.d, v: M.real, since: M.since, over: M.over, o: { free: true }, look: M.look ?? hero ?? 'camera' }, Math.max(0.001, stage.dt ?? 0.016)); }; }, end() { who.release(); if (who.snap) who.snap.prop.visible = false; },
    /* ask(): they walk round in front of the hero, turn, and take a picture. false when there is no room for it */
    ask(H) { if (!who.snap || !who.visible || M.errand || air) return false; for (const a of [0, 0.5, -0.5, 1, -1, 1.6, -1.6]) for (const far of [2.1, 1.6]) { const g = V(H.p.x + Math.sin(H.h + a) * far, H.p.y, H.p.z + Math.cos(H.h + a) * far), y = stand(g.x, H.p.y + 0.3, g.z); if (y == null || Math.abs(y - H.p.y) > 0.5 || !clear(H.p, g)) continue; g.y = y; const b = g.clone(); W.push(b, r, 0.4, tall); if (b.distanceTo(g) > 0.05) continue; M.errand = { goal: g, from: H.p.clone(), at: 0, t0: stage.clock }; M.shot = stage.clock; M.going = true; return true; } return false; },
    step(dt, H, C, busy) {
      const last = trail[trail.length - 1] ?? M.p; if (!busy && H.ground !== false && Math.hypot(H.p.x - last.x, H.p.z - last.z) > 0.22) { trail.push(H.p.clone()); if (trail.length > 160) trail.shift(); }
      const away = Math.hypot(H.p.x - M.p.x, H.p.z - M.p.z), rx = Math.cos(C.yaw), rz = -Math.sin(C.yaw), resting = (s) => goal.set(H.p.x + (rx * s * gap) - Math.sin(C.yaw) * 0.18, H.p.y, H.p.z + (rz * s * gap) - Math.cos(C.yaw) * 0.18); const lat = (M.p.x - H.p.x) * rx + (M.p.z - H.p.z) * rz; if (Math.abs(lat) > gap * 0.4 && !M.going) M.side = Math.sign(lat);
      // beside the hero if there is room there, on the other side if not, else just near enough
      let ok = false; for (const s of [M.side, -M.side]) { resting(s); const y = stand(goal.x, H.p.y + 0.3, goal.z); if (y != null && Math.abs(y - H.p.y) < 0.45 && clear(H.p, goal)) { goal.y = y; ok = true; M.side = s; break; } } if (!ok) goal.copy(H.p);
      const E = M.errand; if (E) { ok = true; goal.copy(E.goal); if (busy || H.p.distanceTo(E.from) > 0.9 || stage.clock - E.t0 > 9) { M.errand = null; if (who.snap) who.snap.prop.visible = false; M.over = []; } }
      const off = Math.hypot(goal.x - M.p.x, goal.z - M.p.z), stop = ok ? 0.14 : gap, posing = !!M.errand && off < 0.3, moving = (H.real ?? 0) > 0.3; if (!M.going && !busy && (off > (moving ? 0.5 : gap * 0.9) + stop)) M.going = true; if (M.going && off < stop + (moving ? 0 : 0.05)) M.going = false;
      let aim = goal; if (M.going) { while (trail.length > 1 && Math.hypot(trail[0].x - M.p.x, trail[0].z - M.p.z) < 0.3) trail.shift(); if (off > 1 && !clear(M.p, goal) && trail.length > 1) aim = trail[0]; else if (off < 1) trail.length = 0; }
      const want = !M.going || busy ? 0 : clamp(off * 1.9, vW * 0.6, off > 5 ? vR * 1.4 : Math.max(vR, 0)), dx = aim.x - M.p.x, dz = aim.z - M.p.z, l = Math.hypot(dx, dz) || 1; M.v = lerp(M.v, want, 1 - Math.exp(-8 * dt)); const old = M.p.clone();
      if (M.v > 0.05 && M.going) { M.h = wrap(M.h + wrap(Math.atan2(dx, dz) - M.h) * (1 - Math.exp(-9 * dt))); const go = Math.min(l, M.v * dt); M.p.x += dx / l * go; M.p.z += dz / l * go; W.push(M.p, r, man ? 0.4 : clamp(eye * 0.95, 0.24, 0.42), tall); const y = stand(M.p.x, M.p.y, M.p.z); if (y == null) M.p.copy(old); else M.p.y = y; }
      const moved = Math.hypot(M.p.x - old.x, M.p.z - old.z); M.d += moved; M.real = lerp(M.real, moved / Math.max(dt, 1e-4), 1 - Math.exp(-12 * dt)); const dy = M.p.y - M.y; M.y = Math.abs(dy) > 3 ? M.p.y : M.y + dy * (1 - Math.exp(-(Math.abs(dy) > 0.3 ? 9 : 16) * dt));
      const lv = W.water(M.p), bed = W.floor(M.p, 0.6, 30); M.wet = lv != null && Math.abs(M.p.y - lv) < 0.02 && (!bed || lv - bed.y > tall * 0.5);
      // left behind, or stuck: they are simply there again, coming from behind the camera
      M.lost = !busy && (away > 13 || (M.going && M.real < 0.12 && away > gap * 2)) ? M.lost + dt : 0; if (M.lost > (away > 13 ? 0.6 : 2.2)) { const c = stage.camera.position, y = stand(c.x, H.p.y + 0.4, c.z), b = V(c.x + Math.sin(C.yaw) * 0.6, H.p.y + 0.4, c.z + Math.cos(C.yaw) * 0.6); if (y != null && Math.abs(y - H.p.y) < 1 && clear(H.p, b)) place(b, C.yaw + Math.PI); else if (away > 13 || M.lost > 5) place(H.p, C.yaw + Math.PI); }
      const on = M.real > 0.12; M.still = on ? 0 : M.still + dt;
      // in front of the hero with a camera: up it goes, click, and down again
      if (M.errand && posing && !on) { const Q = M.errand, S = who.snap, h = Math.atan2(H.p.x - M.p.x, H.p.z - M.p.z); M.h = wrap(M.h + wrap(h - M.h) * (1 - Math.exp(-9 * dt))); M.still = 0.2; if (!Q.at && Math.abs(wrap(h - M.h)) < 0.25) { Q.at = stage.clock; M.over = [{ do: 'grip', at: stage.clock, seconds: 2.3, at3: S.at3(M), w: S.w }]; H.over?.push?.({ do: hero?.pose ?? 'cheer', at: stage.clock + 0.35, seconds: 1.6 }); } if (Q.at) { const u = stage.clock - Q.at; S.prop.visible = u > 0.22 && u < 2.1; if (u > 1.05 && !Q.done) { Q.done = true; snapped(stage, who, hero); } if (u > 2.3) { M.errand = null; M.over = []; M.still = 0; M.shot = stage.clock; } } }
      else if (!M.errand && who.snap && !busy && H.real < 0.1 && M.still > 2 && M.still < 6 && stage.clock - M.shot > 28 && who.snap.often) this.ask(H);
      // standing about, they look at what there is to look at, and back at the hero
      if (on || M.errand) M.look = null; else if (stage.clock > M.looked) { M.looked = stage.clock + 2.6 + (M.n = ((M.n ?? 0) * 7 + 3) % 5) * 0.6; const near = [...(stage.spots ?? []).filter((q) => !q.off && !q.way).map((q) => (typeof q.at === 'function' ? q.at(stage.t) : q.at)), ...stage.actors.filter((w) => w !== who && w !== hero && w.visible).map((w) => V(w.position.x, w.position.y + (w.rig?.eye ?? 1) * (w.rig?.size ?? 1), w.position.z))].map((q) => (q.isVector3 ? q.toArray() : [...q])).filter((q) => { const d = Math.hypot(q[0] - M.p.x, q[2] - M.p.z); return d > 0.5 && d < 5; }); M.look = M.n % 2 && near.length ? near[(M.n + Math.floor(stage.clock)) % near.length] : null; }
      M.over = M.over.filter((q) => stage.clock - q.at < q.seconds); if (air) say(on || !B.idle ? rig.mover : 'idle'); else if (M.wet) say(on && B.swim ? 'swim' : B.tread ? 'tread' : B.float ? 'float' : 'idle'); else if (Math.abs(dy) > 0.3 && B.jump) say('jump'); else if (on) say(M.real > (vW + vR) * 0.42 ? run : walk); else if (M.still > (man ? (who.snap ? 16 : 7) : 2) && (man ? B.sitFloor : B.sit)) say(man ? 'sitFloor' : 'sit'); else if (M.still > 0.1 && !['sit', 'sitFloor'].includes(M.move)) say('idle');
      if (!on && M.still > 0.5 && M.still < 1.6 && ['idle', 'sit'].includes(M.move)) { const h = Math.atan2(H.p.x - M.p.x, H.p.z - M.p.z); M.h = wrap(M.h + clamp(wrap(h - M.h), -0.7, 0.7) * (1 - Math.exp(-3 * dt))); }
    } };
}

// what they saw through the viewfinder: drawn from where they stand, on this machine, kept in stage.pics, and shown for a moment as a print
function snapped(stage, who, hero) {
  const c = stage.camera, keep = [c.position.clone(), c.quaternion.clone(), c.fov], k = who.rig.size, from = who.position.clone(); from.y += who.rig.eye * k; const seen = [who.visible, hero.visible], at = hero.position.clone(); at.y += hero.rig.eye * hero.rig.size * 0.84;
  const cv = document.createElement('canvas'); cv.width = 480; cv.height = 360; const signs = (stage.signs ?? []).filter((q) => q.visible);   // what only the player sees is not in the picture
  try { const d = at.clone().sub(from).normalize(); c.position.copy(from).addScaledVector(d, 0.3); c.up.copy(UP); c.lookAt(at); c.fov = c.aspect < 1 ? 74 : 44; c.updateProjectionMatrix(); c.updateMatrixWorld(true); who.visible = false; hero.visible = true; for (const q of signs) q.visible = false; stage.render(); const a = stage.renderer.domElement, z = Math.max(480 / a.width, 360 / a.height); cv.getContext('2d').drawImage(a, 240 - a.width * z / 2, 180 - a.height * z / 2, a.width * z, a.height * z); }
  finally { [who.visible, hero.visible] = seen; for (const q of signs) q.visible = true; c.position.copy(keep[0]); c.quaternion.copy(keep[1]); c.fov = keep[2]; c.updateProjectionMatrix(); c.updateMatrixWorld(true); }
  (stage.pics ??= []).push({ canvas: cv, by: who.name, of: hero.name, place: stage.album?.here?.title ?? null }); if (stage.pics.length > 24) stage.pics.shift(); stage.sound?.live?.('shutter'); document.querySelector('.mp-print')?.remove(); const show = document.createElement('canvas'); show.width = 480; show.height = 360; show.getContext('2d').drawImage(cv, 0, 0); const n = node('div', 'mp-print'); n.append(show); document.body.append(n); setTimeout(() => n.remove(), 3700); stage.onPicture?.(stage.pics.at(-1)); globalThis.__trip?.picture?.(cv);
}

/* a party: two (or more) who walk together. One is steered, the others come along, and swap() changes who. Made by play(stage, hero, { with: her }) */
function party(stage, all, { with: _, start = null, face = null, ...rest }) {
  let i = 0; const made = new Map(), before = new Map(all.map((w) => [w, w.following])), name = (w) => (w.name && w.name.length < 14 ? w.name : 'the other one');
  const get = (w) => made.get(w) ?? (made.set(w, alone(stage, w, { ...rest, ...(w === all[0] && { start, face }), party: P })), made.get(w)), cur = () => get(all[i]), line = () => all.forEach((w, j) => { w.following = j === i ? null : all[i]; }), next = () => all[(i + 1) % all.length];
  const P = {
    all, get hero() { return all[i]; }, get state() { return cur().state; }, get next() { return next(); }, get hints() { return [...cur().hints, [['C'], 'Be ' + name(next())], ...(next().snap ? [[['F'], 'Ask for a picture']] : [])]; },
    set(o) { cur().set(o); return P; }, act(...a) { cur().act(...a); return P; }, ride(...a) { cur().ride(...a); return P; }, respawn() { cur().respawn(); }, ask() { return cur().ask(); }, asker: () => cur().asker(),
    start() { line(); cur().start(); return P; }, stop() { cur().stop(); for (const w of all) w.following = before.get(w); return P; }, pause(v) { cur().pause(v); return P; },
    /* swap(): the other one is steered now, from where they stand. The first one comes along */
    swap() { const A = cur(), a = all[i], B = next(), to = { at: B.position.clone(), face: B.rotation.y }, view = A.view(); if (A.busy()) return P; a.restAt = { p: a.position.clone(), h: a.rotation.y }; A.stop(); i = (i + 1) % all.length; line(); const N = cur(); N.start(); N.set(to); N.view(view); stage.sound?.live?.('menu-move'); stage.ui?.tell?.(); return P; },
  }; return P;
}

function engine(stage, o) {
  const { hero, R, tall, stepUp, G, cam, top, names, eye } = o, W = world(stage), I = controls(stage), M = { p: V(), v: V(), h: 0, d: 0, move: 'idle', since: 0, ground: true, wet: false, air: 0, over: [], y: 0, bob: 0 }, C = { yaw: 0, pitch: cam.pitch * D, dist: cam.distance, at: V(), free: 0 }, safe = V(), fade = node('div', 'mp-fade'), tip = node('button', 'mp-near', '<b>E</b><span></span>'); tip.type = 'button'; tip.hidden = true;
  let on = false, held = false, begun = false, coyote = 0, want = 0, falling = 0, dying = 0, fidget = 0, bored = false, before = null, driver = null, mine = null, safeAt = 0, useNow = false, dt0 = 0; tip.onclick = () => { useNow = true; I.touch(); };
  const say = (move) => { if (M.move !== move) { M.move = move; M.since = stage.clock; } };
  /* put the hero somewhere: at [x, y, z], facing h */
  function set({ at, face: h, yaw, pitch, distance, pals: all } = {}) { if (at) { M.p.set(...(at.isVector3 ? at.toArray() : at)); const f = W.floor(M.p, 1, 3); if (f && !o.fishy) M.p.y = Math.max(f.y, M.p.y - 3); M.v.set(0, 0, 0); M.y = M.p.y; safe.copy(M.p); C.at.copy(M.p); C.at.y += cam.height; } if (h != null) { M.h = h; C.yaw = h + Math.PI; } if (yaw != null) C.yaw = yaw; if (pitch != null) C.pitch = pitch * D; if (distance != null) cam.distance = distance; if (all && at) for (const q of pals) q.place(V(M.p.x + Math.cos(M.h) * 0.5, M.p.y, M.p.z - Math.sin(M.h) * 0.5), M.h);   /* pals: true brings whoever follows along (another chapter of an album) */ return api; }
  /* ride(points, { seconds, do, arms, then }): carried along, sitting, from the first point to the last. The points are where the seat is. Then the player has the hero back */
  let trip = null; function ride(points, { seconds, do: pose = 'ride', arms, then } = {}) { if (!Array.isArray(points) || points.length < 2) throw new Error('memory card: ride() needs at least two points, [[x, y, z], [x, y, z]]'); const c = new THREE.CatmullRomCurve3(points.map((p) => (p.isVector3 ? p.clone() : V(...p))), false, 'centripetal'), len = c.getLength(), B = hero?.rig.base ?? {}; trip = { c, len, T: seconds ?? Math.max(1, len / 3.4), u: 0, then, pose: B[pose] ? pose : B.sit ? 'sit' : 'idle', o: { free: true, arms: arms ?? 'up', tilt: 0 } }; M.v.set(0, 0, 0); fidget = 0; return api; }
  function carried(dt) { const q = trip, was = M.p.clone(); q.u += dt; const k = clamp01(q.u / q.T), e = k * (0.5 + 0.5 * k), p = q.c.getPointAt(e), d = q.c.getTangentAt(clamp(e, 0.001, 0.999)); M.p.copy(p); M.y = p.y; if (hypot(d.x, d.z) > 0.05) M.h = wrap(M.h + wrap(Math.atan2(d.x, d.z) - M.h) * (1 - Math.exp(-12 * dt))); q.o.tilt = -Math.asin(clamp(d.y, -1, 1)) / (Math.PI / 180); M.real = was.distanceTo(p) / Math.max(dt, 1e-4); M.d += was.distanceTo(p); M.ground = true; say(q.pose); if (k >= 1) { trip = null; const v = q.len / q.T * 1.4; M.v.set(d.x * v, Math.min(0, d.y * v), d.z * v); M.ground = false; falling = 0; coyote = 0; q.then?.(stage, api); } }
  function respawn() { trip = null; if (dying) return; dying = 1; fade.style.opacity = 1; }

  function walkStep(dt, inp) {
    const f = V(-Math.sin(C.yaw), 0, -Math.cos(C.yaw)), r = V(-f.z, 0, f.x), go = f.multiplyScalar(-inp.z).add(r.multiplyScalar(inp.x)), l = go.length(), level = W.water(M.p), was = M.wet; if (l > 1) go.divideScalar(l);
    // deep enough to swim? In a little sooner than out, so that nobody flickers at the shore
    const bed = W.floor(M.p, stepUp, 60), deep = level == null ? -1 : level - (bed ? bed.y : -1e3); M.wet = !o.fishy && level != null && deep > o.swimAt * (was ? 0.9 : 1) && M.p.y < level - (was ? -0.3 : tall * 0.55); if (o.fishy && level != null) M.p.y = Math.min(M.p.y, level - 0.12);
    const sp = M.wet ? top.swim : inp.run ? top.run : top.walk, acc = M.ground || M.wet || o.fishy ? 11 : 3.5, e = 1 - Math.exp(-acc * dt); M.v.x = lerp(M.v.x, go.x * sp, e); M.v.z = lerp(M.v.z, go.z * sp, e); if (l > 0.05 && hero) M.h = wrap(M.h + wrap(Math.atan2(go.x, go.z) - M.h) * (1 - Math.exp(-(M.wet ? 5 : 11) * dt))); if (!hero) M.h = C.yaw + Math.PI;
    if (inp.jump) want = 0.14; want -= dt; coyote = M.ground ? 0.1 : coyote - dt; const old = M.p.clone();
    M.p.x += M.v.x * dt; M.p.z += M.v.z * dt; const wall = W.push(M.p, R, M.ground ? stepUp : 0.08, tall);
    // no floor and no water that way: the edge of the world is a wall you cannot see
    if (!W.floor(M.p, stepUp, 14) && W.water(M.p) == null && W.floor(old, stepUp + 1, 14)) { const pz = M.p.z; M.p.z = old.z; if (!W.floor(M.p, stepUp, 14)) { M.p.x = old.x; M.p.z = pz; if (!W.floor(M.p, stepUp, 14)) M.p.z = old.z; } if (M.p.x === old.x) M.v.x = 0; if (M.p.z === old.z) M.v.z = 0; }
    if (o.fishy) { const b = W.floor(M.p, 0.5, 3); if (b) M.p.y = Math.max(M.p.y, b.y + 0.25); M.y = M.p.y; }
    else if (M.wet) { M.p.y = lerp(M.p.y, level, 1 - Math.exp(-5 * dt)); M.v.y = 0; M.ground = false; falling = 0; if (want > 0 && l > 0.05) { M.v.y = o.jump * 0.8; M.wet = false; M.p.y += 0.05; want = 0; }
      // swimming at a low edge is asking to get out
      else if (wall && l > 0.05) { const n = go.clone().normalize(), g = W.floor(V(M.p.x + n.x * (R + 0.14), M.p.y, M.p.z + n.z * (R + 0.14)), stepUp + 0.06, 0.3), up = g ? g.y - M.p.y : -1; if (up > 0.02 && !W.hit(V(M.p.x, M.p.y + 0.1, M.p.z), UP, tall)) { M.v.y = Math.sqrt(2 * G * (up + 0.14)); M.wet = false; } } }
    else {
      if (want > 0 && coyote > 0) { M.v.y = o.jump; M.ground = false; coyote = want = 0; M.jumped = stage.clock; } M.v.y = Math.max(-22, M.v.y - G * dt * (M.v.y < 0 ? 1.25 : 1));
      const g = W.floor(M.p, stepUp, M.ground ? stepUp * 0.75 : 0.02 + Math.max(0, -M.v.y * dt), R * 0.55); if (M.v.y > 0) { M.ground = false; M.p.y += M.v.y * dt; if (W.hit(V(M.p.x, M.p.y + tall * 0.5, M.p.z), UP, tall * 0.55)) { M.v.y = 0; } }
      else if (g && g.y - M.p.y < stepUp + 0.01 && !(g.slope < 0.5 && g.y > M.p.y + 0.02 && !g.mid)) { if (g.slope < 0.62 && g.y > old.y + 0.03 && M.ground) { M.p.x = old.x; M.p.z = old.z; } else { if (!M.ground && M.v.y < -3) M.bob = Math.min(1, -M.v.y / 9); M.p.y = g.y; } M.v.y = 0; M.ground = true; falling = 0; }
      else { M.ground = false; M.p.y += M.v.y * dt; falling += dt; }
    }
    const moved = Math.hypot(M.p.x - old.x, M.p.z - old.z); M.d += moved; const real = moved / Math.max(dt, 1e-4); if (wall) { M.v.x = lerp(M.v.x, (M.p.x - old.x) / dt, 0.5); M.v.z = lerp(M.v.z, (M.p.z - old.z) / dt, 0.5); } M.real = lerp(M.real ?? 0, real, 1 - Math.exp(-14 * dt));
    if (M.ground && stage.clock - safeAt > 0.4 && W.floor(M.p, 0.3, 0.4) && W.floor(V(M.p.x + 0.3, M.p.y, M.p.z), 0.5, 0.8) && W.floor(V(M.p.x - 0.3, M.p.y, M.p.z), 0.5, 0.8)) { safe.copy(M.p); safeAt = stage.clock; }
    if (falling > 2.4 || M.p.y < (stage.bounds?.min.y ?? -20) - 4 || !Number.isFinite(M.p.x + M.p.y + M.p.z)) respawn();
  }

  let pals = [];
  function tick(dt) {
    before?.(dt); if (!on || stage.mode !== 'play') return; dt0 = dt; const inp = held ? { x: 0, z: 0 } : I.read(dt); if (useNow) { inp.use = true; useNow = false; }
    if (dying) { dying += dt; if (dying > 1.32) { M.p.copy(safe); M.v.set(0, 0, 0); M.ground = true; M.y = safe.y; falling = 0; C.at.copy(safe); C.at.y += cam.height; dying = 0; fade.style.opacity = 0; } inp.x = inp.z = 0; }
    if (inp.turning) C.free = 1.6; C.free -= dt; C.yaw += inp.cx ?? 0; C.pitch = clamp(C.pitch + (inp.cy ?? 0), hero ? -0.32 : -1.2, 1.2);
    const n = Math.max(1, Math.ceil(dt / 0.0167)); if (trip) { carried(dt); inp.jump = inp.use = false; } else for (let i = 0; i < n; i++) { walkStep(dt / n, inp); inp.jump = false; }
    M.y = M.ground ? lerp(M.y, M.p.y, 1 - Math.exp(-18 * dt)) : M.p.y; if (Math.abs(M.y - M.p.y) > 0.6) M.y = M.p.y; M.bob *= Math.exp(-7 * dt); const going = M.real > 0.12;
    // what the body does about it
    const B = hero?.rig.base ?? {}; if (trip) { /* sitting */ } else if (o.fishy) say(going || !B.idle ? hero.rig.mover : 'idle'); else if (M.wet) say(going ? (B.swim ? 'swim' : names.walk) : B.tread ? 'tread' : B.float ? 'float' : B.swim ? 'swim' : 'idle'); else if (!M.ground && (M.v.y > 0 || falling > 0.12)) say(falling > 0.75 && B.fall ? 'fall' : B.jump ? 'jump' : 'idle'); else if (going) say(M.real > lerp(top.walk, top.run, 0.4) ? names.run : names.walk); else if (M.move !== 'idle' && !(M.sat && M.move === M.sat)) say('idle');
    // left alone: first a fidget, then the game shows itself off
    const quiet = I.idle(); if (going || !M.ground || quiet < 5) { M.sat = null; fidget = 0; if (M.over.length && going) M.over = M.over.map((q) => (q.idle && stage.clock - q.at < q.seconds - 0.3 ? { ...q, at: stage.clock - q.seconds + 0.3 } : q)); } else if (hero && !held && quiet > 6 + fidget * 7) { const has = (q) => hero.rig.over[q], L = (FIDGETS[hero.rig.kind] ?? Object.keys(hero.rig.over)).filter(has); if (B.sit && hero.rig.kind !== 'person' && fidget === 1) { M.sat = 'sit'; say('sit'); } else if (L.length) act(L[fidget % L.length], { idle: true }); fidget++; } if (quiet > 40 && !bored && !held) { bored = true; stage.onIdle?.(); } if (quiet < 40) bored = false;
    M.over = M.over.filter((q) => stage.clock - q.at < q.seconds);
    for (const q of pals) q.step(dt, M, C, !!trip || !!dying);
    // something to use
    let near = null, best = 1e9; for (const s of stage.spots ?? []) { const at = typeof s.at === 'function' ? s.at(stage.t) : s.at; if (!at || s.off) continue; const q = at.isVector3 ? at : V(...at), d = Math.hypot(q.x - M.p.x, q.z - M.p.z); if (d < 7 && d < reach(s, q) + R && Math.abs(q.y - M.p.y) < 2.2 && d < best) { best = d; near = s; } } if (dying || trip) near = null; stage.near = near; const show = !!near && o.prompt && !held; if (tip.hidden === show) tip.hidden = !show; if (show && tip.lastChild.textContent !== (near.prompt ?? 'Look')) tip.lastChild.textContent = near.prompt ?? 'Look';
    if (inp.swap && o.P && !dying && !trip) { o.P.swap(); return; } if (inp.ask && !api.ask() && pals.some((p) => p.who.snap && p.who.visible)) stage.ui?.toast?.('There is no room for that here');
    if (near && inp.use) { if (hero) { const q = typeof near.at === 'function' ? near.at(stage.t) : near.at, p = q.isVector3 ? q : V(...q); if (Math.hypot(p.x - M.p.x, p.z - M.p.z) > 0.15) M.h = Math.atan2(p.x - M.p.x, p.z - M.p.z); const does = hero.rig.over[near.do] ? near.do : null; if (does) act(does, { at3: [p.x, p.y, p.z] }); } near.use?.(stage, api); }
  }
  // the reach of a spot is measured from where somebody can stand: a spot in the middle of a kiosk is felt from all round it
  const known = new Map(); function reach(s, q) { const r = s.r ?? 1.2; if (typeof s.at === 'function' || !stage.bvh) return r; let K = known.get(s); if (M.ground && !trip && (!K || Math.abs(K.y - M.p.y) > 0.5)) { const e = W.edges(V(q.x, M.p.y, q.z), R, tall, stepUp); known.set(s, K = { e, y: M.p.y, told: K?.told }); if (e && !K.told && Math.min(...e.map((v) => v || 9)) > r + R) console.warn(`memory card: the spot "${s.prompt ?? 'Look'}" at [${[q.x, q.y, q.z].map((v) => +v.toFixed(2))}] is inside something solid, so its reach was made wider. Better: put it where the hero stands to use it`), K.told = true; } const e = K?.e; if (!e) return r; const a = Math.atan2(M.p.x - q.x, M.p.z - q.z) / (Math.PI * 2) * 16, i = Math.floor(a); return Math.max(r, e[(i + 16) % 16] + 0.35, e[(i + 17) % 16] + 0.35); }
  /* act(name): one of the hero's gestures, now, on top of whatever they are doing */
  function act(name, more = {}) { const q = hero?.rig.over[name]; if (!q) throw new Error(`memory card: the hero cannot "${name}". Choose from: ${Object.keys(hero?.rig.over ?? {}).join(', ')}`); M.over.push({ do: name, seconds: more.for ?? Math.min(q.seconds, 8), ...more, at: stage.clock }); return api; }

  const tgt = V(), dir = V(), pos = V(), side = V(), passed = new Set(), veil = veils(); let camT = -1;
  const aim = (pitch) => dir.set(Math.sin(C.yaw) * Math.cos(pitch), Math.sin(pitch), Math.cos(C.yaw) * Math.cos(pitch));
  function roomAt(pitch, far) { let room = far; aim(pitch); side.set(dir.z, 0, -dir.x).normalize(); for (const [x, y] of [[0, 0], [0.16, 0], [-0.16, 0], [0, 0.12], [0, -0.1]]) { pos.copy(C.at).addScaledVector(side, x); pos.y += y; const h = W.past(pos, dir, far + 0.2, passed); if (h) room = Math.min(room, Math.max(R * 0.9, h.distance - 0.2)); } return room; }
  function drive(t) {
    const c = stage.camera, first = !hero || cam.distance < 0.05, wide = c.aspect; if (camT !== t) { const dt = camT < 0 ? 0.016 : clamp(stage.dt ?? dt0, 0.001, 0.1); camT = t;
      // left alone, the camera drifts round behind whoever is walking
      if (hero && C.free < 0 && M.real > 0.3) { const d = wrap(M.h + Math.PI - C.yaw); C.yaw += d * (1 - Math.exp(-dt * (trip ? 3 : 1.1) * Math.min(1, Math.abs(Math.sin(d)) + 0.15))) * (Math.abs(d) > 2.6 ? 0.1 : 1); C.pitch += (cam.pitch * D - C.pitch) * (1 - Math.exp(-dt * 0.7)); }
      tgt.set(M.p.x, M.y + cam.height - (M.wet ? eye * 0.55 : 0), M.p.z); if (first) C.at.copy(tgt); else { C.at.x = lerp(C.at.x, tgt.x, 1 - Math.exp(-14 * dt)); C.at.z = lerp(C.at.z, tgt.z, 1 - Math.exp(-14 * dt)); C.at.y = lerp(C.at.y, tgt.y, 1 - Math.exp(-(M.ground || M.wet ? 8 : 4) * dt)); }
      // something behind: first look for a clearer view from higher up, and only then come closer
      if (!first) { const far = cam.distance * (wide < 1 ? 1.3 : 1); let room = 0, lift = 0; for (const up of [0, 0.3, 0.6, 0.9]) { if (up && C.pitch + up > 1.25) break; const q = roomAt(C.pitch + up, far); if (q > room * 1.25 + 0.02) { room = q; lift = up; } if (room > far * 0.7) break; } C.lift = lerp(C.lift ?? 0, lift, 1 - Math.exp(-4 * dt)); room = roomAt(C.pitch + C.lift, far); C.dist = room < C.dist ? lerp(C.dist, room, 1 - Math.exp(-30 * dt)) : lerp(C.dist, room, 1 - Math.exp(-3 * dt)); if (C.dist > room + 0.12) C.dist = room + 0.12; } }
    if (first) { c.position.copy(C.at); c.position.y += Math.sin(M.d * 5.2) * 0.018 * clamp01(M.real ?? 0); dir.set(-Math.sin(C.yaw) * Math.cos(C.pitch), -Math.sin(C.pitch), -Math.cos(C.yaw) * Math.cos(C.pitch)); c.up.copy(UP); c.lookAt(pos.copy(c.position).add(dir)); }
    else { const far = cam.distance * (wide < 1 ? 1.3 : 1), near = clamp01(1 - C.dist / (far * 0.5)); aim(C.pitch + (C.lift ?? 0)); const fx = -Math.sin(C.yaw), fz = -Math.cos(C.yaw);
      // its back to a wall: up it goes, and looks down over the head at what is in front
      if (near > 0) { const top = W.hit(C.at, UP, far), h = Math.min(far * 0.62, (top ? top.distance : far) - 0.25); C.rise = Math.max(0, h) * near; } else C.rise = 0; c.position.copy(C.at).addScaledVector(dir, C.dist); c.position.y += C.rise; pos.copy(C.at); pos.x += fx * eye * 0.75 * near; pos.z += fz * eye * 0.75 * near; pos.y -= eye * 0.35 * near; c.up.copy(UP); c.lookAt(pos); hero.visible = C.dist + C.rise > R * 1.6 + 0.1; }
    if (hero) { const body = V(M.p.x, M.y + eye * 0.55, M.p.z), d = body.clone().sub(c.position), L = d.length(); passed.clear(); d.divideScalar(L || 1); W.past(c.position, d, L - R, passed); { const k2 = pos.set(M.p.x, M.y + eye * 0.18, M.p.z).sub(c.position), l3 = k2.length(); W.past(c.position, k2.divideScalar(l3 || 1), l3 - R, passed); } W.past(c.position, pos.copy(C.at).sub(c.position).normalize(), c.position.distanceTo(C.at) - 0.05, passed);
      // people and animals too, but not somebody the hero is talking to, who stands beside the view and not in it
      for (const w of stage.actors) { if (w === hero || !w.visible || w.rig?.grounded === false) continue; const q = w.position, k2 = w.rig.size, tallW = w.rig.eye * k2 * 1.2, wide2 = w.rig.kind === 'person' ? 0.24 * k2 : clamp(tallW * 0.4, 0.08, 0.4), fx = body.x - c.position.x, fz = body.z - c.position.z, l2 = fx * fx + fz * fz || 1, u = ((q.x - c.position.x) * fx + (q.z - c.position.z) * fz) / l2; if (u < -0.02 || u > 0.97) continue; if (Math.hypot(c.position.x + fx * u - q.x, c.position.z + fz * u - q.z) > wide2 + R * 0.8) continue; const y = lerp(c.position.y, body.y, u); if (y > q.y - eye * 0.4 && y < q.y + tallW + 0.05) passed.add(w); }
      veil.show(passed, stage.dt ?? dt0); } else veil.show(passed, 0.1);
    c.fov = c.aspect < 1 ? Math.min(82, cam.lens * 1.4) : cam.lens; c.updateProjectionMatrix();
  }
  const pose = (t, st) => { if (stage.mode !== 'play' || !on) return; hero.steer(stage.clock, st, { p: V(M.p.x, M.y, M.p.z), h: M.h, move: M.move, d: M.d, v: M.real ?? 0, since: M.move === 'jump' ? M.since - 0.2 : M.since, over: M.over, o: trip?.o ?? { free: true }, ...(M.move === 'jump' && { T: 0.9 }) }, Math.max(0.001, stage.dt ?? 0.016)); };

  const api = {
    hero, set, act, ride, respawn, state: M, busy: () => !!trip || !!dying,
    ask() { const q = pals.find((p) => p.who.snap && p.who.visible); return !!q && M.ground && q.ask(M); }, asker: () => pals.find((p) => p.who.snap && p.who.visible)?.who ?? null,
    /* view(): where the camera is now. view(v): start from there, so that a swap glides and does not jump */
    view(v) { if (!v) return { at: C.at.clone(), yaw: C.yaw, pitch: C.pitch, dist: C.dist }; C.at.copy(v.at); C.yaw = v.yaw; C.pitch = v.pitch; C.dist = v.dist; return api; }, hints: hero ? [[['W', 'A', 'S', 'D'], 'Move'], ['Shift', 'Run'], ['Space', 'Jump'], ['E', 'Use']] : [[['W', 'A', 'S', 'D'], 'Walk'], ['Drag', 'Look'], ['E', 'Use']],
    /* start(): hand over the controls. The first time from \`start\`, afterwards from where you left off */
    start() {
      if (!on) { before = stage.before ?? null; driver = stage.driver ?? null; mine = tick; stage.before = tick; stage.driver = drive; I.live(true); css(); document.body.append(fade, tip); on = true; } held = false; stage.mode = 'play'; stage.view = null; stage.hero = hero ?? stage.hero; camT = -1; if (hero) { hero.release(); hero.driven = pose; }
      if (!begun) { begun = true; const w = hero?.whereAt(0); set({ at: o.start ?? w?.p ?? [0, 0, 0], face: o.face ?? w?.h ?? 0, yaw: cam.yaw == null ? undefined : cam.yaw * D }); } if (!pals.length) { pals = stage.actors.filter((w) => w !== hero && w.following && (w.following === true || w.following === hero || w.following === hero?.name)).map((w) => companion(stage, W, w, hero)); pals.forEach((q) => q.begin()); } C.dist = Math.min(C.dist || cam.distance, cam.distance); I.touch(); if (stage.ready && !stage.playing) stage.play?.(); return api;
    },
    /* stop(): give the hero back to the film */
    stop() { if (!on) return api; on = false; I.live(false); if (stage.before === mine) stage.before = before; if (stage.driver === drive) stage.driver = driver; hero?.release(); pals.forEach((q) => q.end()); pals = []; veil.clear(); if (hero) hero.visible = true; stage.near = null; tip.hidden = true; dying = 0; fade.style.opacity = 0; tip.remove(); fade.remove(); if (stage.mode === 'play') stage.mode = stage.cuts.length ? 'film' : 'shot'; return api; },
    /* pause(true): a menu is open. The world goes on, the hero waits */
    pause(v = true) { held = v; I.live(on && !v); if (v) tip.hidden = true; return api; },
  };
  return api;
}
