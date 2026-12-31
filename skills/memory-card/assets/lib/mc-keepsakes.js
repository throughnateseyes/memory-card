// keepsakes.js: ten small things somebody brings home. keepsake('shell', { at, rot, scale }) or KEEPSAKES.shell(): a THREE group about 0.12 m tall, standing on y 0, its face to +z.
// Chunky on purpose: they have to be read at a glance, on a shelf or lying in the grass of a level. Nothing is written on any of them, and nothing here belongs to one trip.
//   keepsake(id, { at, rot, scale, still, ...own })   own: photo { picture: canvas }, ticket/charm/leaf/roll { color }, droplet { color, glow }
//   outline(id): the same thing not found yet, pressed into a slip of wood          SHAPES[id]: its silhouette, for a map or a menu
import { THREE, mat } from './mc-core.js';
import { box, blob, lathe, tube, shape } from './mc-shapes.js';
import { part, put, bx, beam, ball, ring, prism, art, range, mixHex, TAU } from './mc-props-kit.js';

const clean = { grime: 0.12, edge: 0.18, noise: 0.08, chips: 0, streak: 0 }, fine = { grid: 99 };
const flat = (pts, d, front, o = {}) => { const s = new THREE.Shape(pts.map(([x, y]) => new THREE.Vector2(x, y))); for (const [x, y, r] of o.holes ?? []) s.holes.push(new THREE.Path().absarc(x, y, r, 0, TAU, true)); const g = new THREE.ExtrudeGeometry(s, { depth: d, bevelEnabled: !!o.bevel, bevelSize: o.bevel ?? 0, bevelThickness: o.bevel ?? 0, bevelSegments: 1, curveSegments: 9 }).translate(0, 0, -d / 2), p = g.attributes.position, uv = g.attributes.uv; g.computeBoundingBox(); const b = g.boundingBox; for (let i = 0; i < p.count; i++) uv.setXY(i, (p.getX(i) - b.min.x) / (b.max.x - b.min.x), (p.getY(i) - b.min.y) / (b.max.y - b.min.y)); const { holes, bevel, at, rot, scale, ...own } = o; return shape(g, { mat: mat({ map: front, ...own }), at, rot, scale }); };
const circle = (r, n = 18, cx = 0, cy = r, f = () => 1) => range(n, (i) => { const a = i / n * TAU; return [cx + Math.sin(a) * r * f(a), cy - Math.cos(a) * r * f(a)]; });
const LEAF = [[0, 1], [0.1, 0.72], [0.2, 0.62], [0.24, 0.72], [0.38, 0.86], [0.38, 0.62], [0.44, 0.52], [0.66, 0.6], [0.92, 0.56], [0.7, 0.38], [0.56, 0.3], [0.7, 0.2], [0.72, 0.08], [0.44, 0.1], [0.2, 0.12], [0.05, 0.06]];      // half a maple leaf, tip up

// the silhouettes, in a box 1 wide and 1 high, y up. Both the pressed outlines and the menus use them
const mirror = (h) => [...h, ...h.slice().reverse().filter(([x]) => x > 0.001).map(([x, y]) => [-x, y])].map(([x, y]) => [x * 0.5 + 0.5, y]);
export const SHAPES = {
  ticket: [[0.24, 0.02], [0.76, 0.02], [0.76, 0.46], [0.7, 0.5], [0.76, 0.54], [0.76, 0.98], [0.24, 0.98], [0.24, 0.54], [0.3, 0.5], [0.24, 0.46]],
  cracker: [...range(17, (i) => { const a = 0.95 + i / 16 * 4.95; return [0.5 + 0.46 * Math.sin(a), 0.5 + 0.46 * Math.cos(a)]; }), [0.42, 0.78], [0.55, 0.62], [0.74, 0.66]],
  skewer: [[0.47, 0], [0.53, 0], [0.53, 0.2], [0.7, 0.22], [0.7, 0.44], [0.55, 0.46], [0.7, 0.48], [0.7, 0.68], [0.55, 0.7], [0.7, 0.72], [0.68, 0.92], [0.53, 0.94], [0.53, 1], [0.47, 1], [0.47, 0.94], [0.32, 0.92], [0.3, 0.72], [0.45, 0.7], [0.3, 0.68], [0.3, 0.48], [0.45, 0.46], [0.3, 0.44], [0.3, 0.22], [0.47, 0.2]],
  roll: [[0.27, 0], [0.73, 0], [0.82, 0.58], [0.76, 0.6], [0.76, 0.8], [0.68, 0.94], [0.5, 1], [0.32, 0.94], [0.24, 0.8], [0.24, 0.44], [0.18, 0.38]],
  droplet: [[0.5, 1], [0.58, 0.76], [0.74, 0.5], [0.8, 0.3], [0.72, 0.1], [0.5, 0], [0.28, 0.1], [0.2, 0.3], [0.26, 0.5], [0.42, 0.76]],
  photo: [[0.1, 0], [0.9, 0], [0.9, 1], [0.1, 1]],
  shell: [[0.42, 0], [0.58, 0], [0.62, 0.1], [0.86, 0.32], [0.98, 0.62], [0.9, 0.78], [0.76, 0.8], [0.68, 0.94], [0.56, 0.9], [0.5, 1], [0.44, 0.9], [0.32, 0.94], [0.24, 0.8], [0.1, 0.78], [0.02, 0.62], [0.14, 0.32], [0.38, 0.1]],
  leaf: mirror(LEAF.map(([x, y]) => [x, y])).concat(),
  coin: range(20, (i) => [0.5 + 0.48 * Math.sin(i / 20 * TAU), 0.5 + 0.48 * Math.cos(i / 20 * TAU)]),
  charm: [[0.24, 0], [0.76, 0], [0.78, 0.56], [0.62, 0.72], [0.56, 0.74], [0.6, 0.9], [0.5, 1], [0.4, 0.9], [0.44, 0.74], [0.38, 0.72], [0.22, 0.56]],
};

const make = {
  /* a paper ticket, the punch already through it */
  ticket({ color = '#e9a08a' }) {
    const t = art('ksticket' + color, 64, 128, (g) => { g.fillStyle = '#f7edd6'; g.fillRect(0, 0, 64, 128); g.fillStyle = color; g.fillRect(5, 6, 54, 30); g.fillRect(5, 112, 54, 9); g.fillStyle = '#fff6e2'; g.beginPath(); g.moveTo(14, 21); g.lineTo(38, 21); g.lineTo(38, 13); g.lineTo(51, 23); g.lineTo(38, 32); g.lineTo(38, 26); g.lineTo(14, 26); g.fill(); g.strokeStyle = mixHex(color, '#5a3a34', 0.5); g.lineWidth = 2; g.setLineDash([4, 4]); g.beginPath(); g.moveTo(8, 64); g.lineTo(56, 64); g.stroke(); g.setLineDash([]); g.fillStyle = mixHex(color, '#5a3a34', 0.45); for (const [y, w] of [[45, 40], [53, 28], [76, 44], [85, 34]]) g.fillRect(10, y, w, 4); }, { wear: clean });
    const w = 0.036, h = 0.128; return [flat([[-w, 0], [w, 0], [w, 0.058], [w - 0.007, 0.064], [w, 0.07], [w, h], [-w, h], [-w, 0.07], [0.007 - w, 0.064], [-w, 0.058]], 0.005, t, { holes: [[0.016, 0.026, 0.0085]], rot: [-0.12, 0.1, 0.05], at: [0, 0.002, 0.006] })];
  },
  /* a round rice cracker. Somebody could not wait */
  cracker() {
    const t = art('kscracker', 64, 64, (g, w, h, r) => { const q = g.createRadialGradient(32, 32, 4, 32, 32, 34); q.addColorStop(0, '#eecb86'); q.addColorStop(0.75, '#dca858'); q.addColorStop(1, '#b0702c'); g.fillStyle = q; g.fillRect(0, 0, 64, 64); g.strokeStyle = 'rgba(150,92,34,.55)'; g.lineWidth = 2.5; g.beginPath(); g.arc(32, 32, 21, 0, 7); g.stroke(); for (let i = 0; i < 46; i++) { g.fillStyle = ['#b67a34', '#f6dfa6', '#93591f'][i % 3]; g.fillRect(r() * 62, r() * 62, 2.4, 2.4); } });
    const R = 0.06, P = []; for (let i = 0; i <= 22; i++) { const a = 1.05 + i / 22 * 4.75; P.push([Math.sin(a) * R, R + Math.cos(a) * R]); } P.push([-0.016, 0.097], [-0.012, 0.086], [0.003, 0.084], [0.008, 0.073], [0.022, 0.074], [0.03, 0.082], [0.043, 0.08]);
    return [flat(P, 0.009, t, { bevel: 0.003, rot: [-0.2, 0.15, 0], at: [0, 0.003, 0.014] })];
  },
  /* three pieces off the grill, still shining */
  skewer() {
    const meat = art('ksgrill', 64, 64, (g, w, h, r) => { g.fillStyle = '#b8642a'; g.fillRect(0, 0, 64, 64); for (let i = 0; i < 60; i++) { g.fillStyle = ['#d98a3e', '#8a3f18', '#e8a552', '#a35222'][i % 4]; g.fillRect(r() * 60, r() * 60, 3 + r() * 6, 2 + r() * 3); } g.fillStyle = '#3f1c0c'; for (const y of [10, 28, 46]) g.fillRect(0, y, 64, 5); });
    return [beam([0, 0.002, 0], [0, 0.136, 0], 0.0032, '#dcbc80', { sides: 5 }), ...[0.036, 0.069, 0.102].map((y, i) => shape(blob(0.028, { detail: 2, squash: [1.12, 0.58, 0.85], seed: i + 2, rough: 0.16 }).geometry, { mat: mat({ map: meat, shine: 0.16 }), at: [0, y, 0], rot: [0, i * 1.3, (i - 1) * 0.12] })), ...[0.053, 0.0865].map((y, i) => put(new THREE.CylinderGeometry(0.0125, 0.0125, 0.011, 8), i ? '#e9efc4' : '#8fb552', { wear: clean, at: [0, y, 0], rot: [0, 0, 0.1] }))];
  },
  /* breakfast, half unwrapped */
  roll({ color = '#4f86a8' }) {
    const crust = art('kscrust', 64, 64, (g, w, h, r) => { const q = g.createLinearGradient(0, 0, 0, 64); q.addColorStop(0, '#a4561a'); q.addColorStop(0.4, '#cb8234'); q.addColorStop(1, '#e6b566'); g.fillStyle = q; g.fillRect(0, 0, 64, 64); for (let k = 0; k < 40; k++) { g.fillStyle = k % 2 ? 'rgba(120,58,14,.35)' : 'rgba(255,214,140,.3)'; g.fillRect(r() * 64, r() * 40, 3, 1.5); } g.lineCap = 'round'; for (const y of [15, 26]) { g.strokeStyle = '#8a4412'; g.lineWidth = 7; g.beginPath(); g.moveTo(24, y + 4); g.lineTo(40, y - 3); g.stroke(); g.strokeStyle = '#f8e2ac'; g.lineWidth = 4; g.beginPath(); g.moveTo(24, y + 4.6); g.lineTo(40, y - 2.4); g.stroke(); } });
    const paper = art('kspaper' + color, 64, 64, (g) => { g.fillStyle = '#f9f5ea'; g.fillRect(0, 0, 64, 64); g.fillStyle = color; g.fillRect(0, 40, 64, 3); g.fillRect(0, 46, 64, 3); g.fillStyle = 'rgba(90,80,70,.16)'; for (const [x, w] of [[6, 3], [21, 2], [29, 4], [44, 2], [55, 3]]) g.fillRect(x, 0, w, 64); });
    const n = 14, P = [], T = [], I = []; range(n + 1, (i) => { const a = i / n * TAU, up = 0.058 + 0.02 * Math.sin(a + 0.5) + 0.004 * (i % 2); P.push(Math.sin(a) * 0.031, 0, Math.cos(a) * 0.026, Math.sin(a) * 0.043, up, Math.cos(a) * 0.037); T.push(i / n * 2, 0, i / n * 2, 1); if (i) { const k = i * 2; I.push(k - 2, k, k + 1, k - 2, k + 1, k - 1); } }); const g = new THREE.BufferGeometry(); g.setAttribute('position', new THREE.Float32BufferAttribute(P, 3)); g.setAttribute('uv', new THREE.Float32BufferAttribute(T, 2)); g.setIndex(I); g.computeVertexNormals();
    return [shape(new THREE.LatheGeometry([[0.024, 0.01], [0.034, 0.03], [0.037, 0.06], [0.037, 0.092], [0.033, 0.112], [0.022, 0.126], [0.0001, 0.131]].map(([x, y]) => new THREE.Vector2(x, y)), 14).rotateY(Math.PI), { mat: mat({ map: crust, shine: 0.08 }), scale: [1, 1, 0.86] }), shape(g, { mat: mat({ map: paper, twoSided: true }) })];
  },
  /* one drop of glass out of a room full of lights */
  droplet({ color = '#8fd8ff', glow = 0.75 }) {
    const P = [[0.0001, 0.004], [0.018, 0.007], [0.031, 0.022], [0.035, 0.04], [0.03, 0.062], [0.018, 0.088], [0.007, 0.11], [0.0001, 0.12]].map(([x, y]) => new THREE.Vector2(x, y)), t = art('ksdrop' + color, 64, 64, (g) => { const q = g.createLinearGradient(0, 0, 0, 64); q.addColorStop(0, mixHex(color, '#ffffff', 0.35)); q.addColorStop(0.55, color); q.addColorStop(1, mixHex(color, '#c89aff', 0.55)); g.fillStyle = q; g.fillRect(0, 0, 64, 64); g.fillStyle = 'rgba(255,255,255,.75)'; g.fillRect(40, 30, 5, 18); g.fillRect(48, 36, 2, 9); });
    const lamp = shape(new THREE.LatheGeometry(P, 14), { mat: mat({ map: t, glow, shine: 0.35 }) }), heart = art('ksheart' + color, 32, 32, (g) => { const q = g.createRadialGradient(16, 16, 0, 16, 16, 16); q.addColorStop(0, '#ffffff'); q.addColorStop(0.25, color); q.addColorStop(1, '#000'); g.fillStyle = q; g.fillRect(0, 0, 32, 32); });
    const halo = put(new THREE.PlaneGeometry(0.17, 0.17), heart, { additive: true, unlit: true, tint: mixHex(color, '#000000', 0.5), at: [0, 0.05, 0] }); return [lamp, halo, ring(0.02, 0.005, '#8a6a48', { at: [0, 0.005, 0], rot: [Math.PI / 2, 0, 0], around: 14 })];
  },
  /* an instant photo. Hand it a canvas, or it stays the colour of an evening */
  photo({ picture }) {
    const t = picture ? new THREE.CanvasTexture(small(picture)) : art('ksphoto', 64, 64, (g) => { const q = g.createLinearGradient(0, 0, 0, 64); q.addColorStop(0, '#5fa8c8'); q.addColorStop(0.55, '#f3c99a'); q.addColorStop(0.62, '#e59a78'); q.addColorStop(1, '#5a6f7a'); g.fillStyle = q; g.fillRect(0, 0, 64, 64); }); if (picture) { t.colorSpace = THREE.SRGBColorSpace; t.magFilter = THREE.NearestFilter; t.userData.m = 1; }
    const g = new THREE.Group(); g.add(bx([0.104, 0.124, 0.005], '#f8f4ea', { wear: clean, skip: '', ...fine }), shape(new THREE.PlaneGeometry(0.086, 0.086), { mat: mat({ map: t, glow: 0.12, fine: true }), at: [0, 0.073, 0.0031] })); g.rotation.set(-0.16, -0.08, 0.03); g.position.set(0, 0.003, 0.008); return [g];
  },
  /* a scallop, ribs and all */
  shell() {
    const t = art('ksshell', 64, 64, (g) => { const q = g.createLinearGradient(0, 0, 0, 64); q.addColorStop(0, '#f6b79c'); q.addColorStop(0.3, '#fbe3cc'); q.addColorStop(0.55, '#ee9c86'); q.addColorStop(0.8, '#fbe6d2'); q.addColorStop(1, '#d98472'); g.fillStyle = q; g.fillRect(0, 0, 64, 64); });
    const N = 28, M = 6, P = [], T = [], I = [], back = []; for (let side = 0; side < 2; side++) for (let j = 0; j <= M; j++) for (let i = 0; i <= N; i++) { const a = (i / N - 0.5) * 2.5, v = j / M, rib = Math.cos(i / N * TAU * 7), R = 0.118 * v * (1 + 0.035 * rib * v) * (1 - 0.1 * Math.abs(a / 1.25) ** 3), bulge = Math.sin(Math.min(1, v * 1.05) * Math.PI * 0.9) * 0.03 * Math.cos(a * 1.1) + 0.0045 * rib * v; P.push(Math.sin(a) * R * 0.72, 0.004 + Math.cos(a) * R, side ? -0.004 - bulge * 0.25 : Math.max(0, bulge)); T.push(i / N, 1 - v); }
    const W = N + 1, Q = W * (M + 1); for (let j = 0; j < M; j++) for (let i = 0; i < N; i++) { const a = j * W + i, b = a + W; I.push(a, a + 1, b + 1, a, b + 1, b); const c = a + Q, d = b + Q; I.push(c, d + 1, c + 1, c, d, d + 1); } for (let i = 0; i < N; i++) { const a = M * W + i, c = a + Q; I.push(a, a + 1, c + 1, a, c + 1, c); }
    const g = new THREE.BufferGeometry(); g.setAttribute('position', new THREE.Float32BufferAttribute(P, 3)); g.setAttribute('uv', new THREE.Float32BufferAttribute(T, 2)); g.setIndex(I); g.computeVertexNormals();
    return [shape(g, { mat: mat({ map: t, twoSided: true, shine: 0.12 }), rot: [-0.12, 0.1, 0] }), bx([0.044, 0.02, 0.014], '#e9a088', { wear: clean, at: [0, 0, 0], skip: '', ...fine })];
  },
  /* a red maple leaf, a little curled */
  leaf({ color = '#d8412a' }) {
    const t = art('ksleaf' + color, 64, 64, (g, w, h, r) => { const q = g.createRadialGradient(32, 56, 4, 32, 36, 44); q.addColorStop(0, mixHex(color, '#ffb040', 0.7)); q.addColorStop(0.6, color); q.addColorStop(1, mixHex(color, '#5a1418', 0.45)); g.fillStyle = q; g.fillRect(0, 0, 64, 64); g.strokeStyle = mixHex(color, '#ffd890', 0.7); g.lineWidth = 2; for (const [x, y] of [[32, 4], [8, 28], [56, 28], [18, 12], [46, 12], [12, 54], [52, 54]]) { g.beginPath(); g.moveTo(32, 58); g.lineTo(x, y); g.stroke(); } });
    const pts = [...LEAF, ...LEAF.slice(1).reverse().map(([x, y]) => [-x, y])].map(([x, y]) => [x * 0.062, 0.022 + y * 0.106]), m = flat(pts, 0.005, t, { bevel: 0.0015 }), p = m.geometry.attributes.position; for (let i = 0; i < p.count; i++) p.setZ(i, p.getZ(i) + p.getX(i) ** 2 * 5); m.geometry.computeVertexNormals(); m.rotation.set(-0.14, 0.12, 0.1);
    return [m, tube([[0, 0.034, 0], [-0.004, 0.018, 0.003], [-0.014, 0.003, 0.008]], 0.0035, { color: mixHex(color, '#5a1418', 0.4), steps: 4, sides: 5 })];
  },
  /* a coin with a hole in it, for luck */
  coin() {
    const t = art('kscoin', 64, 64, (g) => { g.fillStyle = '#d8ab48'; g.fillRect(0, 0, 64, 64); g.strokeStyle = '#8f6420'; g.lineWidth = 3; g.beginPath(); g.arc(32, 32, 26, 0, 7); g.stroke(); g.strokeStyle = '#f7dd90'; g.lineWidth = 2; g.beginPath(); g.arc(32, 32, 23.5, 0, 7); g.stroke(); g.strokeStyle = '#8f6420'; g.lineWidth = 2.5; for (let i = 0; i < 8; i++) { const a = i / 8 * TAU; g.beginPath(); g.ellipse(32 + Math.cos(a) * 17.5, 32 + Math.sin(a) * 17.5, 5, 2.2, a, 0, 7); g.stroke(); } g.beginPath(); g.arc(32, 32, 10.5, 0, 7); g.stroke(); }, { wear: clean });
    return [flat(circle(0.056, 24), 0.009, t, { holes: [[0, 0.056, 0.0145]], bevel: 0.0018, shine: 0.32, rot: [-0.16, 0.22, 0], at: [0, 0.002, 0.012] })];
  },
  /* a little cloth bag on a cord, the kind that is never opened */
  charm({ color = '#a8324a' }) {
    const t = art('kscharm' + color, 64, 64, (g) => { g.fillStyle = color; g.fillRect(0, 0, 64, 64); g.strokeStyle = mixHex(color, '#f2c860', 0.75); g.lineWidth = 2; for (let j = 0; j < 4; j++) for (let i = 0; i < 4; i++) { const x = 8 + i * 16 + (j % 2) * 8, y = 8 + j * 16; g.beginPath(); g.moveTo(x, y - 5); g.lineTo(x + 5, y); g.lineTo(x, y + 5); g.lineTo(x - 5, y); g.closePath(); g.stroke(); } g.fillStyle = '#f6e6bc'; g.fillRect(22, 24, 20, 30); g.fillStyle = mixHex(color, '#f2c860', 0.6); g.beginPath(); g.arc(32, 39, 6, 0, 7); g.fill(); });
    const W = 0.033, body = [[-W, 0.004], [-W + 0.004, 0], [W - 0.004, 0], [W, 0.004], [W + 0.002, 0.062], [0.018, 0.086], [-0.018, 0.086], [-W - 0.002, 0.062]], gold = '#ecc664', cord = (x) => tube([[0, 0.083, 0.01], [x, 0.1, 0.008], [x * 0.7, 0.12, 0.004], [0, 0.127, 0]], 0.0032, { color: gold, steps: 6, sides: 5 });
    return [flat(body, 0.016, t, { bevel: 0.004 }), cord(0.016), cord(-0.016), ball(0.0085, gold, { at: [0, 0.083, 0.013], w: 7, h: 5 }), ...[-1, 1].map((q) => tube([[0, 0.083, 0.014], [q * 0.012, 0.073, 0.018], [q * 0.015, 0.06, 0.0165]], 0.0032, { color: gold, steps: 4, sides: 5 }))];
  },
};
// a small copy of any picture, cut square from its middle, at the size a 2001 console would have kept
function small(src, n = 96) { const w = src.width || src.naturalWidth || src.videoWidth, h = src.height || src.naturalHeight || src.videoHeight, k = Math.min(w, h), c = document.createElement('canvas'); c.width = c.height = n; const g = c.getContext('2d'); g.imageSmoothingQuality = 'high'; g.drawImage(src, (w - k) / 2, (h - k) / 2, k, k, 0, 0, n, n); return c; }

const known = (id) => { if (!Object.hasOwn(make, id)) throw new Error(`keepsakes: no keepsake "${id}". Choose from: ${Object.keys(make).join(', ')}`); };
/* one keepsake. It stands on `at`. still: false lets the level pick it up (nothing baked into it, nobody bumps into it): the default */
export function keepsake(id, { at, rot, scale, still = false, ...own } = {}) {
  known(id); const g = part(make[id](own)); g.name = 'keepsake-' + id; if (at) g.position.set(...at); if (rot != null) Array.isArray(rot) ? g.rotation.set(...rot) : (g.rotation.y = rot); if (scale != null) g.scale.setScalar(scale);
  g.userData.keepsake = id; if (!still) { g.userData.solid = false; g.traverse((m) => { m.userData.nobake = true; m.userData.solid = false; }); } return g;
}
export const KEEPSAKES = Object.fromEntries(Object.keys(make).map((id) => [id, (o) => keepsake(id, o)]));

/* its place, still empty: the shape pressed into a slip of pale wood */
export function outline(id, { at, rot = 0 } = {}) {
  known(id); const S = SHAPES[id], t = art('ksout' + id, 128, 128, (g, w, h, r) => { g.fillStyle = '#d2b48a'; g.fillRect(0, 0, 128, 128); for (let i = 0; i < 26; i++) { g.fillStyle = i % 2 ? 'rgba(120,78,40,.16)' : 'rgba(255,232,190,.14)'; g.fillRect(0, r() * 128, 128, 1 + r() * 3); }
    const path = (dx, dy) => { g.beginPath(); S.forEach(([x, y], i) => g[i ? 'lineTo' : 'moveTo'](18 + x * 92 + dx, 112 - y * 96 + dy)); g.closePath(); }; g.lineJoin = 'round'; path(1.6, 2); g.strokeStyle = '#f0d9b2'; g.lineWidth = 3; g.stroke(); path(0, 0); g.fillStyle = '#bd9b70'; g.fill(); g.save(); g.clip(); path(0, 0); g.strokeStyle = '#8f6c46'; g.lineWidth = 6; g.translate(-1, -1.5); g.stroke(); g.restore(); });
  const g = part([box([0.118, 0.128, 0.01], { color: '#c6a578', skip: '', ...fine }), shape(new THREE.PlaneGeometry(0.114, 0.124), { mat: mat({ map: t }), at: [0, 0.064, 0.0056] })]); g.children.forEach((c) => { c.rotation.x = -0.14; }); if (at) g.position.set(...at); g.rotation.y = rot; g.name = 'outline-' + id; return g;
}
