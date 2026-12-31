// The Shelf. Everything they picked up along the way, on a wall by a window, when the lamp has just gone on.
// It is handed the list: globalThis.__shelf = [{ id, title, got, picture? }, ...], 1 to 10 of them, in the order they should stand.
//   id: a name from keepsakes.js    got: false leaves its shape pressed in wood    the last one that is got has a glint on it (or say newest: true)    picture: a canvas, for a photo
import { THREE, mat, smooth } from './lib/mc-core.js';
import { box, wall, shape, motes } from './lib/mc-shapes.js';
import { bx, beam, art, part, put, turn, range, mixHex } from './lib/mc-props-kit.js';
import { houseplant, drawers } from './lib/mc-props.js';
import { beats } from './lib/mc-story.js';
import { sound } from './lib/mc-sound.js';
import { keepsake, outline } from './lib/mc-keepsakes.js';

const ALL = ['ticket', 'cracker', 'skewer', 'droplet', 'roll', 'photo', 'leaf', 'coin'], LIST = (globalThis.__shelf?.length ? [...globalThis.__shelf] : ALL.map((id, i) => ({ id, got: i !== 4 }))).slice(0, 10);
const N = LIST.length, ROWS = N <= 4 ? 1 : N <= 8 ? 2 : 3, PER = Math.ceil(N / ROWS), GAP = 0.2, LIFT = 0.285;                  // never more than four side by side: room to breathe, and a tall frame can hold it
const W = Math.max(3, PER) * GAP + 0.3, LOW = 1.36 - (ROWS - 1) * LIFT / 2, MID = LOW + (ROWS - 1) * LIFT / 2 + 0.08, D = 0.19, TOP = 0.026;

export const settings = { title: 'The Shelf', time: 'dusk', console: 'pixel', seconds: 12, lens: 34, shadowReach: 1.7, shadowAt: [0, MID, 0.1],
  sky: { at: [-52, 17], power: 3.1, sun: '#ffa56a', amb: 0.52, mid: '#c07a9a', low: '#ffb487', fog: ['#c98f98', 20, 160] }, look: { vib: 1.22, shadow: [0.95, 0.9, 1.14], black: 0.02, vig: 0.4, grime: 0.8, shade: 1.1 } };

const PLASTER = () => art('shelfwall', 128, 128, (g, w, h, r) => { g.fillStyle = '#cdbfa6'; g.fillRect(0, 0, w, h); for (let i = 0; i < 240; i++) { g.fillStyle = i % 2 ? 'rgba(255,246,222,.10)' : 'rgba(120,96,74,.07)'; g.beginPath(); g.ellipse(r() * 128, r() * 128, 3 + r() * 11, 1 + r() * 3, r() * 0.6 - 0.3, 0, 7); g.fill(); } }, { m: 0.8 });
const GRAIN = (c) => art('shelfwood' + c, 128, 64, (g, w, h, r) => { g.fillStyle = c; g.fillRect(0, 0, w, h); for (let i = 0; i < 44; i++) { g.fillStyle = i % 3 ? mixHex(c, '#3a1e10', 0.32) : mixHex(c, '#ffd9a0', 0.3); g.globalAlpha = 0.45; g.fillRect(r() * 60 - 20, Math.floor(r() * 64), 40 + r() * 100, 1); } g.globalAlpha = 1; }, { m: 0.42 });
const wood = (size, at, c = '#9a633a', o = {}) => box(size, { tex: GRAIN(c), at, skip: '', grid: 0.09, ...o });

export default function scene(s) {
  const X = 0, P = [], WX = -W / 2 - 0.2, WW = 0.78, Y0 = MID - 0.5, Y1 = MID + 0.62;                        // the window stands to the left, close enough to share a frame with the shelf
  /* the wall, with a real opening in it */
  const w = (x0, x1, y0, y1) => P.push(wall([x1 - x0, y1 - y0], { tex: PLASTER(), at: [(x0 + x1) / 2, y0, 0], grid: 0.1 }));
  w(WX, 2.6, 0, 2.7); w(-2.9, WX - WW, 0, 2.7); w(WX - WW, WX, 0, Y0); w(WX - WW, WX, Y1, 2.7);
  const cx = WX - WW / 2, cream = '#ece2cc', f = (size, at) => P.push(wood(size, at, cream));
  f([0.05, Y1 - Y0, 0.16], [WX - 0.025, Y0, -0.06]); f([0.05, Y1 - Y0, 0.16], [WX - WW + 0.025, Y0, -0.06]); f([WW, 0.05, 0.16], [cx, Y1 - 0.05, -0.06]); f([WW + 0.12, 0.035, 0.24], [cx, Y0 - 0.02, 0.0]); f([0.028, Y1 - Y0, 0.03], [cx, Y0, -0.08]); f([WW, 0.028, 0.03], [cx, Y0 + (Y1 - Y0) * 0.62, -0.08]);
  /* outside: the roofs over the way, and the first windows lit */
  const far = art('shelfout', 256, 128, (g, W0, H0, r) => { for (const [y, c, n] of [[62, '#a5768e', 9], [84, '#6f5478', 7], [106, '#47395c', 6]]) { g.fillStyle = c; let x = -10; while (x < 256) { const bw = 20 + r() * 26, bh = r() * 20, py = y - bh; g.beginPath(); g.moveTo(x - 3, py + 9); g.lineTo(x + bw * 0.5, py - 5 * (n % 3)); g.lineTo(x + bw + 3, py + 9); g.lineTo(x + bw, 128); g.lineTo(x, 128); g.fill(); if (y > 70) for (let k = 0; k < 3; k++) if (r() < 0.6) { g.fillStyle = '#ffd47e'; g.fillRect(x + 5 + k * 9, py + 14 + (k % 2) * 9, 4, 5); g.fillStyle = c; } x += bw + 1; } } }, { alpha: true });
  const out = shape(new THREE.PlaneGeometry(15, 7.5), { mat: mat({ map: far, alpha: true, unlit: true }), at: [cx - 2.6, MID - 1.3, -9] }); out.material.fog = false; s.add(out, null, { moves: true, solid: false });
  s.add(part(P));

  /* the shelf */
  const S = [], x = (i) => -W / 2 + 0.03 + GAP / 2 + i * GAP + (Math.max(3, PER) - PER) * GAP / 2;
  range(ROWS, (k) => { const y = LOW + k * LIFT; S.push(wood([W, TOP, D], [X, y - TOP, D / 2])); for (const q of [-1, 1]) S.push(wood([0.022, 0.1, 0.022], [q * (W / 2 - 0.09), y - TOP - 0.1, 0.016], '#6e4226'), wood([0.022, 0.022, 0.13], [q * (W / 2 - 0.09), y - TOP - 0.022, 0.075], '#6e4226')); });
  s.add(part(S));

  /* a small warm lamp at the end of the lowest board: light enough for all of them */
  const lx = W / 2 - 0.085, ly = LOW, shade = art('shelfshade', 64, 32, (g) => { const q = g.createLinearGradient(0, 0, 0, 32); q.addColorStop(0, '#cf7a4a'); q.addColorStop(0.6, '#ffb07c'); q.addColorStop(1, '#e8905c'); g.fillStyle = q; g.fillRect(0, 0, 64, 32); g.fillStyle = 'rgba(150,90,40,.3)'; for (let i = 0; i < 64; i += 8) g.fillRect(i, 0, 1, 32); });
  s.add(part([turn([[0.001, 0], [0.034, 0], [0.036, 0.008], [0.012, 0.018], [0.017, 0.045], [0.008, 0.075], [0.006, 0.1], [0.001, 0.1]], '#4f7f7a', { sides: 12, at: [lx, ly, 0.1] })]));
  const hood = shape(new THREE.CylinderGeometry(0.036, 0.062, 0.085, 16, 1, true), { mat: mat({ map: shade, glow: 0.6, twoSided: true }), at: [lx, ly + 0.135, 0.1] }); hood.castShadow = false; hood.userData.nobake = true; s.add(hood, null, { solid: false });
  const pool = art('shelfpool', 64, 64, (g) => { const q = g.createRadialGradient(32, 32, 1, 32, 32, 32); q.addColorStop(0, '#c07a34'); q.addColorStop(0.4, '#5a3414'); q.addColorStop(1, '#000'); g.fillStyle = q; g.fillRect(0, 0, 64, 64); }); s.add(put(new THREE.PlaneGeometry(0.9, 0.9), pool, { additive: true, unlit: true, at: [lx, ly + 0.14, 0.004] }), null, { solid: false });
  s.bulb([lx - 0.03, ly + 0.17, 0.24], { color: '#ffbe70', power: 0.42, reach: 1.15, level: (t) => 0.96 + 0.04 * s.wave(5) });

  /* what they brought home */
  let last = LIST.findIndex((k) => k.newest); if (last < 0) last = LIST.map((k) => !!k.got).lastIndexOf(true); let shine = null, i = 0;
  range(ROWS, (k) => { const row = LIST.slice(k * PER, (k + 1) * PER), y = LOW + (ROWS - 1 - k) * LIFT; row.forEach((q, j) => { const at = [x(j), y, 0.095], turn = [0.12, -0.08, 0.06, -0.12][j % 4]; if (q.got) { const { id, title, got, newest, ...own } = q; s.add(keepsake(id, { ...own, at, rot: turn, scale: 1.18, still: true })); } else s.add(outline(q.id, { at: [at[0], y, 0.05], rot: turn * 0.4 })); if (i++ === last) shine = at; }); });
  if (shine) { const t = art('shelfglint', 64, 64, (g) => { g.fillStyle = '#000'; g.fillRect(0, 0, 64, 64); for (const [L, h] of [[31, 1.6], [12, 4]]) for (const a of [0, Math.PI / 2]) { g.save(); g.translate(32, 32); g.rotate(a); const q = g.createLinearGradient(-L, 0, L, 0); q.addColorStop(0, '#000'); q.addColorStop(0.5, '#fff8e0'); q.addColorStop(1, '#000'); g.globalCompositeOperation = 'lighter'; g.fillStyle = q; g.beginPath(); g.moveTo(-L, 0); g.lineTo(0, -h); g.lineTo(L, 0); g.lineTo(0, h); g.fill(); g.restore(); } });
    const star = put(new THREE.PlaneGeometry(0.1, 0.1), t, { additive: true, unlit: true, at: [shine[0] + 0.03, shine[1] + 0.115, shine[2] + 0.045] }); s.add(star, (u) => { const beat = (a) => smooth(a, a + 0.22, u) * (1 - smooth(a + 0.28, a + 0.75, u)), k = Math.max(beat(2.2), 0.7 * beat(2.95), beat(8.6)); star.scale.setScalar(0.001 + k); star.rotation.z = 0.5 * k; }, { moves: true, solid: false }); }

  /* a curtain that breathes, and the plant nobody forgot */
  const cloth = art('shelfcloth', 64, 64, (g) => { for (let q = 0; q < 64; q++) { const v = Math.sin(q / 64 * Math.PI * 10); g.fillStyle = mixHex('#e9dcc6', v > 0 ? '#fff8ea' : '#b9a08c', Math.abs(v) * 0.6); g.fillRect(q, 0, 1, 64); } }), cg = new THREE.PlaneGeometry(0.3, Y1 - Y0 + 0.12, 14, 8).translate(0, -(Y1 - Y0 + 0.12) / 2, 0), base = cg.attributes.position.array.slice(), H = Y1 - Y0 + 0.12;
  const curtain = shape(cg, { mat: mat({ map: cloth, twoSided: true }), at: [WX - WW + 0.13, Y1 + 0.07, 0.05] }); curtain.userData.nobake = true; s.add(curtain, () => { const p = cg.attributes.position; for (let n = 0; n < p.count; n++) { const u = base[n * 3] / 0.3, v = -base[n * 3 + 1] / H; p.setXYZ(n, base[n * 3] * (1 - 0.25 * v) + 0.03 * v * v * s.wave(2, u * 0.2), base[n * 3 + 1], 0.012 * Math.sin(u * 31) + 0.05 * v * v * (0.6 + s.wave(3, u * 0.25 + v * 0.3))); } p.needsUpdate = true; }, { moves: true, solid: false });
  s.add(part([beam([WX - WW - 0.08, Y1 + 0.075, 0.05], [WX + 0.08, Y1 + 0.075, 0.05], 0.009, '#8a5a36', { sides: 6 })]));
  s.add(houseplant({ kind: 'trailing', scale: 0.34, at: [cx + 0.17, Y0 + 0.015, 0.03], pot: '#b8654a' }));
  /* under the shelf, for a tall frame: the case, home again and not unpacked yet */
  const far1 = ROWS === 3 ? 1.95 : ROWS === 2 ? 1.62 : 1.36, floorY = MID - far1 * 0.5, leather = '#b0703c', strap = '#6a3a20', q = (size, c, at) => bx(size, c, { at, skip: '', grid: 0.12, wear: { grime: 0.15, edge: 0.4, noise: 0.1, chips: 0.1 } });
  s.add(drawers({ at: [0.02, floorY - 0.9, 0.24], color: '#8a5a3a', w: 1.05 }));
  s.add(part([q([0.5, 0.17, 0.32], leather, [0, 0, 0]), q([0.506, 0.006, 0.326], strap, [0, 0.1, 0]), ...[-0.15, 0.15].flatMap((x) => [q([0.032, 0.176, 0.328], strap, [x, 0, 0]), q([0.03, 0.03, 0.008], '#e0b860', [x, 0.09, 0.167])]), ...[-1, 1].flatMap((a) => [-1, 1].map((b) => q([0.05, 0.05, 0.05], strap, [a * 0.227, b > 0 ? 0.122 : 0, 0.137]))), beam([-0.05, 0.085, 0.165], [-0.05, 0.085, 0.19], 0.006, strap), beam([0.05, 0.085, 0.165], [0.05, 0.085, 0.19], 0.006, strap), beam([-0.056, 0.085, 0.19], [0.056, 0.085, 0.19], 0.009, strap)], { at: [-0.06, floorY, 0.2], rot: 0.09 }));
  motes(s, { kind: 'dust', box: [1.6, 1, 0.6], at: [-0.1, MID - 0.4, 0.55], n: 14, size: 0.18 });

  /* evening through the other window, the one behind us: only its shape on the wall is ever seen */
  const pane = mat({ twoSided: true }); pane.colorWrite = pane.depthWrite = false; const ph = new THREE.Shape([[-1.6, -1.6], [1.6, -1.6], [1.6, 1.6], [-1.6, 1.6]].map((q) => new THREE.Vector2(...q))); for (const px of [-0.4, 0.015]) for (const [y0, y1] of [[-0.66, -0.02], [0.015, 0.4]]) ph.holes.push(new THREE.Path([[px, y0], [px, y1], [px + 0.385, y1], [px + 0.385, y0]].map((q) => new THREE.Vector2(...q))));
  const sash = shape(new THREE.ShapeGeometry(ph), { mat: pane, at: [-1.12, MID + 0.52, 0.86] }); sash.userData.nobake = true; s.add(sash, null, { moves: true, solid: false }); sash.castShadow = true;

  /* one slow look: from the window along the shelf, then in on what is newest */
  const sx = shine ? shine[0] : 0, sy = shine ? shine[1] + 0.06 : MID, wide = [-0.13, MID - 0.02, 0];
  s.shot('shelf', { from: [0.16, MID + 0.07, far1], to: wide, lens: 36, tallFrom: [0.14, MID + 0.1, far1 * 1.18], tallTo: [0, MID - 0.05, 0], tallLens: 50 });
  s.shot('newest', { from: [sx + 0.2, sy + 0.08, 0.78], to: [sx - 0.03, sy, 0.05], lens: 32, tallFrom: [sx + 0.12, sy + 0.08, 0.8], tallTo: [sx, sy + 0.02, 0.05], tallLens: 42 });
  beats(s, [{ shot: 'shelf', seconds: 7.4, move: (k, t, r) => { const d = -0.1 + 0.2 * k; r.pos.x += d; r.tgt.x += d * 0.55; r.pos.z -= 0.1 * k; } }, { shot: 'newest', seconds: 4.6, move: (k, t, r) => { r.pos.x -= 0.09 * k; r.pos.z -= 0.05 * k; } }]);

  sound(s, { space: 'room' }).ambience('night', { gain: 0.35 }).music('memory', { gain: 0.6 }).cue(2.25, 'sparkle', { gain: 0.3 });
}
