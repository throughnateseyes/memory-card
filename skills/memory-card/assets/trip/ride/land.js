// land.js: what goes by outside a train window. landscape(s, 'country' | 'coast' | 'city', hour)
// Three belts at their true distances, every one sliding at the same speed: what is near flies, what is far drifts, and the depth is real.
// A belt is one stretch of LEN metres, repeated. Every LEN divides RUN, so all of it is back where it began when the film ends. The train heads for +x and looks out to -z.
import { THREE, mat, TIMES } from './lib/mc-core.js';
import { box, gable, hip, blob, tube, floor, water, shape } from './lib/mc-shapes.js';
import { part, put, beam, bx, cyl, ball, art, windowTex, range, mixHex, fract, glowOnly } from './lib/mc-props-kit.js';
import { rng } from './lib/mc-textures.js';

export const RUN = 112, GROUND = -1.2; let tone = '#ffffff';            // metres in one film (8 s: 50 km/h, a local train); the ground, seen from a carriage floor at 0
const TAU = Math.PI * 2, big = { grid: 99 };

function belt(s, len, [from, to], parts) {
  const one = part(parts), g = new THREE.Group(); one.traverse((m) => { m.castShadow = !!parts.shadow; m.receiveShadow = false; });
  range(to - from + 1, (i) => { const c = i ? one.clone() : one; c.position.x = (from + i) * len; g.add(c); });
  g.name = 'belt' + len; s.add(g, (t) => { g.position.x = -fract(t / s.duration * RUN / len) * len; }, { moves: true, solid: false }); return g;
}

/* a line of hills with no beginning: f(u) for u 0..1 is its height, and must meet itself */
const ridge = (len, z, y0, f, color, n = 56) => { const P = [], T = [], I = []; for (let i = 0; i <= n; i++) { const u = i / n, x = u * len, h = f(u); P.push(x, y0, z, x, y0 + h, z - h * 0.8); T.push(u * len / 24, 0, u * len / 24, h / 24); if (i) { const k = i * 2; I.push(k - 2, k, k + 1, k - 2, k + 1, k - 1); } } const g = new THREE.BufferGeometry(); g.setAttribute('position', new THREE.Float32BufferAttribute(P, 3)); g.setAttribute('uv', new THREE.Float32BufferAttribute(T, 2)); g.setIndex(I); g.computeVertexNormals(); return shape(g, { tex: 'leaves', color, texo: soft(color) }); };
const waves = (...w) => (u) => w.reduce((a, [k, h, p]) => a + h * Math.sin(TAU * (k * u + p)), 0);
/* the last thing there is: mountains so far off that they stand still. Their colour is the air */
const faraway = (s, f, color, z = -330, w = 1100) => { const n = 90, P = [], I = []; for (let i = 0; i <= n; i++) { const x = (i / n - 0.5) * w; P.push(x, -8, z, x, Math.max(-7, f(x)), z); if (i) { const k = i * 2; I.push(k - 2, k, k + 1, k - 2, k + 1, k - 1); } } const g = new THREE.BufferGeometry(); g.setAttribute('position', new THREE.Float32BufferAttribute(P, 3)); g.setAttribute('uv', new THREE.Float32BufferAttribute(new Float32Array((n + 1) * 4), 2)); g.setIndex(I); g.computeVertexNormals(); const m = mat({ color, unlit: true }); m.fog = false; s.add(shape(g, { mat: m }), null, { moves: true, solid: false }); };

const lit = (k) => windowTex('ride' + k, 64, 64, (g, w, h, r, on) => { if (!on) { g.fillStyle = ['#d8cbb4', '#c9c4ba', '#b9a78e', '#cfd2d0'][k % 4]; g.fillRect(0, 0, w, h); } for (let j = 0; j < 4; j++) for (let i = 0; i < 4; i++) { const w1 = r() < 0.45; if (on ? w1 : true) { g.fillStyle = on ? ['#ffcf7a', '#ffe2a8', '#bfe0ff'][Math.floor(r() * 2.4)] : ['#77828a', '#8b949a', '#c9a878'][Math.floor(r() * 2.5)]; g.fillRect(3 + i * 16, 4 + j * 16, 10, 8); } if (!on) { g.fillStyle = 'rgba(255,255,255,.35)'; g.fillRect(3 + i * 16, 12 + j * 16, 10, 1.5); } } });
// windows: how many fit on each face, so that a house has two and a block has forty
const walls = (w, h, d, at, k = 0) => { const [t, on] = lit(k), g = box([w, h, d], { ...big, tex: t, fit: [Math.max(0.5, Math.round(w / 2.2) / 4), Math.max(0.25, Math.round(h / 2.3) / 4)], at }); g.material = mat({ map: t, glowMap: on, color: tone }); g.material.userData.nightGlow = 1.2; return g; };
const home = (x, z, w, h, d, roof, k) => [walls(w, h, d, [x, GROUND, z], k), (k % 2 ? hip : gable)([w + 0.9, 1.3 + d * 0.16, d + 0.9], { tex: 'roof', color: roof, at: [x, GROUND + h, z], ...big })];
const soft = (c) => ({ light: mixHex(c, '#e8dc9a', 0.38) });
const clump = (x, z, r, c, seed, y = GROUND) => blob(r, { tex: 'leaves', color: c, texo: soft(c), seed, detail: 1, squash: [1.1, 1, 1.1], at: [x, y + r * 0.5, z] });
const conifer = (x, z, h, c, y = GROUND) => put(new THREE.ConeGeometry(h * 0.24, h, 6, 1).translate(0, h * 0.55, 0), 'leaves', { color: c, texo: soft(c), at: [x, y, z] });
// silver grass: a sheaf of thin leaves with pale plumes on top, nodding as the train goes by
const plumes = (x, z, h, k) => { const t = art('rideplume' + k, 128, 128, (g, w, H, r) => { g.scale(2, 2); for (let i = 0; i < 22; i++) { const a = (r() - 0.5) * 50; g.strokeStyle = ['#8a8f4a', '#a8a45a', '#6f7a40'][i % 3]; g.lineWidth = 1.6; g.beginPath(); g.moveTo(32 + a * 0.15, 64); g.quadraticCurveTo(32 + a * 0.4, 40, 32 + a, 30 + r() * 22); g.stroke(); } for (let i = 0; i < 15; i++) { const a = (r() - 0.5) * 48, y = 4 + r() * 12; g.strokeStyle = '#a89a62'; g.lineWidth = 1.2; g.beginPath(); g.moveTo(32, 62); g.quadraticCurveTo(32 + a * 0.3, 34, 32 + a * 0.8, y + 12); g.stroke(); g.strokeStyle = i % 2 ? '#f3e6c4' : '#e2cfa4'; g.lineWidth = 2.1; g.beginPath(); g.moveTo(32 + a * 0.8, y + 14); g.quadraticCurveTo(32 + a * 0.9, y + 5, 32 + a * 1.05, y); g.stroke(); } }, { alpha: true }); return shape(new THREE.PlaneGeometry(h, h).translate(0, h / 2, 0), { mat: mat({ map: t, alpha: true, twoSided: true, wind: 0.6 }), at: [x, GROUND, z] }); };
const lampOn = (x, y, z, c = '#ffd890', r = 0.5) => { const t = art('ridehalo' + c, 32, 32, (g) => { const q = g.createRadialGradient(16, 16, 0, 16, 16, 16); q.addColorStop(0, '#fff'); q.addColorStop(0.18, c); q.addColorStop(1, '#000'); g.fillStyle = q; g.fillRect(0, 0, 32, 32); }); return shape(new THREE.PlaneGeometry(r * 2, r * 2), { mat: glowOnly(t, 1.3), at: [x, y, z] }); };

/* the line itself: a mast close to the glass, telegraph poles behind it, and wires that rise and dip as they go */
function lineside(s, dark, kind) {
  const L = 28, z = -8.2, H = 3.35, wire = (dz, y, sag) => tube(range(9, (i) => [i * L / 8, y - sag * 4 * (i / 8) * (1 - i / 8), z + dz]), 0.022, { color: '#23242a', steps: 12, sides: 3 });
  const P = [beam([0, GROUND, z], [0, H + 1.6, z], [0.15, 0.1], '#8f8a80', { sides: 6 }), beam([0, H, z - 0.9], [0, H, z + 0.9], 0.05, '#5a5650', { sides: 4 }), beam([0, H - 0.75, z - 0.7], [0, H - 0.75, z + 0.7], 0.045, '#5a5650', { sides: 4 }), cyl(0.2, 0.55, '#77756f', { sides: 7, at: [0.24, H - 1.7, z] }), wire(-0.8, H + 0.1, 0.8), wire(0.8, H + 0.1, 0.7), wire(-0.6, H - 0.65, 0.62), wire(0.6, H - 0.65, 0.72)];
  if (dark) P.push(beam([0, H - 1.0, z], [0, H - 0.9, z + 0.8], 0.03, '#6a6862', { sides: 4 }), lampOn(0, H - 1.0, z + 0.85, kind === 'city' ? '#bfe2ff' : '#ffc46a', 0.6));
  belt(s, L, [-4, 3], P);
  // what the sun has to come through: trees and posts between it and the glass. Never seen, only their shade, which is what slides over the seats
  const shade = mat({}); shade.colorWrite = shade.depthWrite = false; const S = range(9, (i) => shape(new THREE.PlaneGeometry([0.5, 1.5, 0.25, 0.9, 2.2, 0.3, 0.6, 1.2, 0.3][i], 9), { mat: shade, at: [[1, 3.6, 6, 8.4, 13, 16.2, 18, 21.5, 25][i], 2, -2.6] })); S.shadow = true; belt(s, L, [-2, 1], S);
  const mast = [beam([11, GROUND, -3.3], [11, 6, -3.3], 0.1, '#54585c', { sides: 6 })]; mast.shadow = true; belt(s, L, [-2, 2], mast);
}

const LANDS = {
  country(s, c) {
    const r = rng('rideland'), L = 56, near = [];
    for (let i = 0; i < 14; i++) near.push(clump(i * 4 + r() * 3, -6.4 - r() * 3.4, 0.62 + r() * 0.5, ['#7a9440', '#5f8238', '#93a04a'][i % 3], i));
    for (let i = 0; i < 9; i++) near.push(plumes([5, 6.3, 7.4, 21, 22.2, 36, 37.1, 38.4, 50][i], -5 - r() * 0.8, 2 + r() * 0.5, i % 3));        // silver grass, on the bank
    belt(s, L, [-2, 1], near);
    const M = RUN, P = [floor([M, 11.4], { tex: 'grass', color: '#7f9a48', at: [M / 2, GROUND, -6.4], ...big })], FIELD = ['#b9b04a', '#8fae4a', '#d2b85a', '#7f9f44', '#c6bd62', '#9db552'];
    // paddies: strips of different ripeness, with a bank between, and now and then one that still holds water
    for (let j = 0; j < 4; j++) { const z0 = [-12, -22, -37, -58][j], d = [10, 15, 21, 40][j]; for (let i = 0; i < 4; i++) { const w = M / 4, wet = (i + j * 2) % 5 === 2; P.push(floor([w - 0.8, d - 1.2], { tex: wet ? undefined : 'grass', color: wet ? mixHex(c.low, c.mid, 0.4) : FIELD[(i * 2 + j * 3) % 6], m: 4, shine: wet ? 0.35 : 0, at: [w * (i + 0.5), GROUND + (wet ? 0 : 0.12), z0 - d / 2], ...big })); } P.push(floor([M, 1.4], { tex: 'dirt', color: '#a8946a', at: [M / 2, GROUND + 0.05, z0], ...big })); }
    P.push(floor([M, 90], { tex: 'grass', color: '#7c8f48', at: [M / 2, GROUND - 0.06, -55], m: 6, ...big }));
    // two farms and the trees that keep the wind off them
    for (const [x, z, k] of [[20, -40, 1], [33, -46, 2], [78, -31, 3], [88, -52, 0]]) P.push(...home(x, z, 8 + k, 3.2 + (k % 2) * 1.8, 6, ['#4a5262', '#6a4a40', '#3f4a58', '#5a5a60'][k], k));
    for (let i = 0; i < 26; i++) { const q = [14, 27, 40, 72, 84, 97][i % 6], a = r() * 6, z = [-45, -51, -49, -37, -57, -55][i % 6]; P.push(i % 3 ? clump(q + Math.cos(a) * 3.5, z - 2 + Math.sin(a) * 3, 1.5 + r() * 1.6, ['#4f7434', '#5f8038', '#3f6632'][i % 3], i) : conifer(q + Math.cos(a) * 3, z, 6 + r() * 4, '#3a5c38')); }
    for (let i = 0; i < 20; i++) P.push(clump(i * 5.6 + r() * 3, -92 - r() * 8, 3.4 + r() * 2.4, ['#5a7a3c', '#4a6c38', '#6c8440'][i % 3], i + 40));
    if (c.dark) for (const [x, z] of [[24, -36], [70, -28], [100, -60]]) P.push(lampOn(x, 1.8, z, '#ffc46a', 1.6));
    belt(s, M, [-2, 1], P);
    belt(s, M, [-3, 2], [ridge(M, -130, GROUND - 1, (u) => 15 + waves([1, 4, 0.1], [2, 2.6, 0.4], [5, 0.9, 0.2], [9, 0.4, 0])(u), '#5f7c48')]);
    faraway(s, (x) => 30 + 13 * Math.sin(x * 0.011 + 1) + 8 * Math.sin(x * 0.027 + 2) + 3 * Math.sin(x * 0.071), c.air(0.5));
  },
  coast(s, c) {
    const r = rng('ridecoast'), L = 56, near = [], M = RUN, P = [], sea = -5;
    near.push(box([L, 0.55, 0.3], { tex: 'concrete', color: '#cfc9ba', at: [L / 2, GROUND, -6.6], ...big })); for (let i = 0; i < 14; i++) near.push(box([0.16, 0.95, 0.16], { color: '#efece2', at: [i * 4 + 2, GROUND, -6.4], ...big }));
    for (const y of [0.6, 0.86]) near.push(box([L, 0.07, 0.06], { color: '#efece2', at: [L / 2, GROUND + y, -6.4], skip: '', ...big }));
    for (let i = 0; i < 5; i++) near.push(clump(i * 11 + r() * 6, -7.6, 0.6 + r() * 0.5, '#6f8a48', i));
    belt(s, L, [-2, 1], near);
    P.push(floor([M, 11.4], { tex: 'grass', color: '#8a9a58', at: [M / 2, GROUND - 0.02, -6.4], ...big }), floor([M, 17], { tex: 'sand', color: '#e2cfa0', at: [M / 2, sea + 0.3, -20], rot: [0.035, 0, 0], ...big }));
    // boat sheds and pines on the shore, a boat or two out on the water
    for (const [x, k] of [[16, 1], [62, 2], [70, 3]]) { const h = home(x, -23, 5.4, 2.7, 4.4, ['#4a6a7a', '#7a4a40', '#3f5a62'][k - 1], k); for (const q of h) q.position.y += sea - GROUND + 0.3; P.push(...h); }
    for (const [x, h] of [[27, 7], [31, 5.6], [34, 8], [90, 7.4], [95, 6]]) P.push(beam([x, sea, -24], [x + 0.6, sea + h * 0.8, -24.3], [0.2, 0.12], '#6a4e3a', { sides: 5 }), blob(h * 0.27, { tex: 'leaves', color: '#4a6a48', texo: soft('#4a6a48'), seed: x, squash: [1.4, 0.55, 1.1], at: [x + 0.7, sea + h * 0.86, -24.3] }), blob(h * 0.2, { tex: 'leaves', color: '#55744c', texo: soft('#55744c'), seed: x + 1, squash: [1.3, 0.5, 1.1], at: [x - 0.7, sea + h * 0.64, -23.9] }));
    for (const [x, z, k] of [[46, -44, 1.2], [104, -62, 1.5], [8, -78, 1.3]]) P.push(box([5 * k, 0.9 * k, 1.7 * k], { color: '#f2efe6', at: [x, sea - 0.1, z], ...big }), box([5.1 * k, 0.2 * k, 1.8 * k], { color: '#2f6f8a', at: [x, sea + 0.65 * k, z], ...big }), box([1.5 * k, 1.3 * k, 1.2 * k], { color: '#e8e2d2', at: [x - 0.8 * k, sea + 0.8 * k, z], ...big }), beam([x + k, sea + 0.8 * k, z], [x + k, sea + 3.6 * k, z], 0.06, '#5a5650', { sides: 4 }), ...(c.dark ? [lampOn(x + k, sea + 3.6 * k, z + 0.2, '#ffe2a8', 1.2)] : []));
    belt(s, M, [-2, 1], P);
    belt(s, M, [-3, 2], [ridge(M, -150, sea - 1, (u) => Math.max(0, waves([1, 9, 0.05], [2, 4, 0.3], [5, 1.2, 0.1])(u) - 1), '#5f7c58')]);           // islands, going by slowly
    const w = water(s, { size: [420, 330], shape: new THREE.PlaneGeometry(420, 330, 40, 26).rotateX(-Math.PI / 2), at: [0, sea, -184], clear: 1.2, color: '#4aa6b4', deep: '#1f6f94', mirror: 0.34, flow: [-4, 0], waves: 0.9, foam: 0.3, glitter: 1.2, ...(c.dark && { color: '#24507a', deep: '#0a1a3a' }) });
    faraway(s, (x) => -2 + 14 * Math.exp(-(((x + 190) / 120) ** 2)) * (1 + 0.25 * Math.sin(x * 0.05)) + 22 * Math.exp(-(((x - 230) / 150) ** 2)), c.air(0.42)); return w;
  },
  city(s, c) {
    const r = rng('ridecity'), L = 56, M = RUN, DOWN = 5.2, P = [];                                              // up on a viaduct, looking over the roofs
    belt(s, L, [-2, 1], [box([L, 1.45, 0.2], { tex: 'concrete', color: tone === '#ffffff' ? '#b4aea2' : '#8a8894', texo: { worn: 0.3 }, at: [L / 2, GROUND, -6.2], ...big }), box([L, 0.12, 0.34], { tex: 'concrete', color: '#cbc6ba', at: [L / 2, GROUND + 1.45, -6.2], ...big }), floor([L, 5.2], { tex: 'dirt', color: '#8f877a', at: [L / 2, GROUND, -3.7], ...big })]);
    P.push(floor([M, 110], { tex: 'asphalt', color: '#8a8880', at: [M / 2, GROUND, -58], m: 5, ...big }));
    const ROOF = ['#4a5a72', '#7a4f44', '#59626a', '#3f5f62', '#8a6a52'];
    for (let j = 0; j < 3; j++) { let x = r() * 2; for (let i = 0; x < M - 7; i++) { const w = 6 + r() * 4, h = [2.4, 3.6, 5.4][j] + r() * [1.0, 1.8, 2.6][j], z = [-13, -23, -35][j] - r() * 2; if (r() < 0.24 + j * 0.12) { P.push(walls(w, h + 1.5 + j * 2, 7, [x + w / 2, GROUND, z], (i + j) % 4), box([w + 0.2, 0.3, 7.2], { tex: 'concrete', color: '#c2bcae', at: [x + w / 2, GROUND + h + 1.5 + j * 2, z], ...big }), i % 2 ? cyl(0.8, 1.5, '#cfd4d2', { sides: 8, at: [x + w / 2 + 1, GROUND + h + 1.8 + j * 2, z] }) : box([1.4, 0.9, 1.1], { color: '#d8d4c8', at: [x + w / 2 - 1, GROUND + h + 1.8 + j * 2, z], ...big })); } else P.push(...home(x + w / 2, z, w, h, 6.5, ROOF[(i + j) % 5], (i + j) % 4)); x += w + 0.7 + r() * (j ? 1.5 : 4); } }
    if (c.dark) for (let i = 0; i < 9; i++) P.push(lampOn(i * 12 + r() * 6, 3.4 + r() * 1.4, -9.2 - (i % 3) * 9, i % 3 ? '#ffc46a' : '#bfe2ff', 1.1));
    belt(s, M, [-2, 1], P).position.y = -DOWN;
    const T = []; for (let i = 0; i < 24; i++) { const w = 8 + r() * 7, h = 12 + r() * r() * 26; T.push(walls(w, h, 9, [i * M / 24 + r() * 2, GROUND, -78 - (i * 7 % 5) * 9], i % 4)); } belt(s, M, [-3, 2], T).position.y = -DOWN;
    faraway(s, (x) => { const k = Math.floor(x / 14), q = fract(Math.sin(k * 91.7) * 437.5), a = fract(x / 14); return a > 0.86 ? 6 : 12 + q * q * 34 * (0.55 + 0.45 * Math.sin(x * 0.008 + 2)); }, c.air(0.4)); 
  },
};

export function landscape(s, land, hour) {
  if (!LANDS[land]) throw new Error(`ride: no land "${land}". Choose from: ${Object.keys(LANDS).join(', ')}`);
  const T = { ...TIMES[hour], ...(s.options.sky ?? {}) }, dark = hour === 'dusk' || hour === 'night'; tone = { night: '#59638f', dusk: '#a493bc' }[hour] ?? '#ffffff'; const c = { dark, low: T.low, mid: T.mid, air: (k) => mixHex(mixHex(T.fog[0], T.low, 0.35), dark ? '#141a3c' : '#4a6a8a', k) };
  LANDS[land](s, c); lineside(s, dark, land);
}
