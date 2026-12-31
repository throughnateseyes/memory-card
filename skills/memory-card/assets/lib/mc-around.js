// mc-around.js: is there a world behind the camera? Stands where the player starts, turns all the way round, and says what is missing.
//   const R = survey(stage)     -> [{ place, at, views: [{ label, src, bad }], bad: ['...'] }]      used by capture.mjs around (and by review, for the words only)
// A place made from one picture is only known from one side. The other three sides have to be imagined, on purpose: references/around.md says how.
import { THREE } from './mc-core.js';

const V = (x = 0, y = 0, z = 0) => new THREE.Vector3(x, y, z), SIDES = ['ahead', 'to the right', 'behind', 'to the left'];

/* survey(stage, { views }): views: false for the words without the pictures */
export function survey(stage, { views = true, eye = 1.5 } = {}) {
  const s = stage, cam = s.camera, A = s.album?.chapters.length ? s.album : null, H = s.heroOptions ?? {}, first = H.start ?? s.hero?.position.toArray() ?? [0, 0, 0], out = [];
  const keep = { mode: s.mode, view: s.view, driver: s.driver, t: s.t, here: A?.here, fov: cam.fov, vis: s.hero?.visible, before: s.before }, ray = new THREE.Ray(), box = new THREE.Box3(), look = { at: V(), a: 0 };
  const places = A ? A.chapters.map((c, i) => ({ c, name: c.name, at: c.start?.at ?? (i ? [0, 0, 0] : first), face: c.start?.face ?? (i ? 0 : H.face ?? 0) })) : [{ name: 'start', at: first, face: H.face ?? 0 }];
  const floorAt = (p) => { ray.origin.set(p[0], p[1] + 1, p[2]); ray.direction.set(0, -1, 0); const h = s.bvh?.raycastFirst(ray, THREE.DoubleSide); return h && h.distance < 4 ? h.point.y : p[1]; };
  // does this ray meet anything: a surface, or water?
  const meets = (o, d) => { ray.origin.copy(o); ray.direction.copy(d); const h = s.bvh?.raycastFirst(ray, THREE.DoubleSide); if (h) return { piece: s.bvhInfo?.of[h.faceIndex] ?? -1, far: h.distance }; for (const w of s.waters ?? []) { box.setFromObject(w); const y = box.max.y; if (d.y >= 0 || y > o.y) continue; const k = (y - o.y) / d.y, x = o.x + d.x * k, z = o.z + d.z * k; if (x > box.min.x && x < box.max.x && z > box.min.z && z < box.max.z) return { piece: -2, far: k }; } return null; };
  // things kept out of the baked light (mirrors, curtains of light, glass) are there too: their boxes count
  let soft = []; const softly = () => { soft = []; let n = 0; const walk = (o) => { if (!o.visible || o === s.sky || o.isLight || o.userData.actor || o.userData.away) return; if ((o.isMesh || o.isPoints) && !o.isSkinnedMesh && (o.userData.nobake || !o.geometry.attributes.bake)) { const b = new THREE.Box3().setFromObject(o), z = b.getSize(V()); if (Math.max(z.x, z.z) < 400 && Math.max(z.x, z.y, z.z) > 0.4) soft.push({ b, id: -10 - n++ }); } o.children.forEach(walk); }; s.scene.updateMatrixWorld(true); s.scene.children.forEach(walk); }, hitAt = V();
  const meetsAny = (o, d) => { const h = meets(o, d); if (h) return h; ray.origin.copy(o); ray.direction.copy(d); for (const q of soft) if (!q.b.containsPoint(o) && ray.intersectBox(q.b, hitAt)) return { piece: q.id, far: 0 }; return null; };
  const deg = Math.PI / 180, dir = (a, up) => V(Math.sin(a) * Math.cos(up), Math.sin(up), Math.cos(a) * Math.cos(up));
  const tiny = document.createElement('canvas'); tiny.width = 96; tiny.height = 60; const g = tiny.getContext('2d', { willReadFrequently: true });
  // how much of the picture has anything in it: the share of small squares that are not one flat tone
  const detail = () => { g.drawImage(s.renderer.domElement, 0, 0, 96, 60); const d = g.getImageData(0, 0, 96, 60).data; let busy = 0; for (let y = 0; y < 60; y += 6) for (let x = 0; x < 96; x += 6) { let m = 0, q = 0; for (let j = 0; j < 6; j++) for (let i = 0; i < 6; i++) { const k = ((y + j) * 96 + x + i) * 4, l = d[k] * 0.3 + d[k + 1] * 0.59 + d[k + 2] * 0.11; m += l; q += l * l; } m /= 36; if (Math.sqrt(Math.max(0, q / 36 - m * m)) > 2.6 + m * 0.012) busy++; } return busy / 160; };
  try {
    s.driver = () => { cam.position.copy(look.at); cam.up.set(0, 1, 0); cam.lookAt(look.at.x + Math.sin(look.a), look.at.y - 0.06, look.at.z + Math.cos(look.a)); cam.fov = 62; cam.updateProjectionMatrix(); cam.updateMatrixWorld(true); }; s.mode = 'play'; s.view = null; s.before = null;
    for (const p of places) {
      if (A) { A.here = p.c; A.show(p.c.name); } const R = { place: p.name, at: p.at, views: [], bad: [] }; look.at.set(p.at[0], floorAt(p.at) + eye, p.at[2]); out.push(R);
      for (let i = 0; i < 4; i++) {
        look.a = p.face - i * Math.PI / 2; s.seek(2); if (s.hero) s.hero.visible = false; s.render(); if (!i) softly(); const bad = [], seen = new Set(); let gone = 0, low = 0, sky = 0, all = 0;
        for (const up of [-5, -8, -13, -20]) for (let k = -4; k <= 4; k++) { low++; if (!meetsAny(look.at, dir(look.a + k * 10 * deg, up * deg))) gone++; }
        for (const up of [-24, -14, -6, 0, 6, 14, 24]) for (let k = -5; k <= 5; k++) { all++; const h = meetsAny(look.at, dir(look.a + k * 8 * deg, up * deg)); if (h) seen.add(h.piece); else sky++; }
        const busy = detail(); if (gone / low > 0.1) bad.push(`the ground runs out: ${Math.round(gone / low * 100)}% of what should be ground or water is empty air`);
        if (seen.size <= 3 && busy < 0.45) bad.push(sky / all > 0.55 ? 'nearly nothing there but sky' : 'a blank wall, with nothing on it or in front of it');
        for (const b of bad) R.bad.push(`${p.name}, ${SIDES[i]}: ${b}`); R.views.push({ label: `${p.name}: ${SIDES[i]}`, things: seen.size, busy: Math.round(busy * 100) / 100, gone: Math.round(gone / low * 100) / 100, bad, src: views ? s.renderer.domElement.toDataURL('image/jpeg', 0.86) : null });
      } }
  } finally { Object.assign(s, { mode: keep.mode, view: keep.view, driver: keep.driver, before: keep.before }); if (A) A.here = keep.here; if (s.hero) s.hero.visible = keep.vis; cam.fov = keep.fov; cam.updateProjectionMatrix(); s.seek(keep.t); }
  return out;
}
