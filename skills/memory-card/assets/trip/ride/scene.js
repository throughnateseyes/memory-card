// The Ride. Two people on a local train, between one place and the next. One looks out; the other has gone to sleep on a shoulder.
// It is handed everything: globalThis.__ride = { hour, land, people: [awake, asleep] }, all optional, set before the page starts (or say it here, in RIDE).
//   hour 'morning' | 'noon' | 'golden' | 'dusk' | 'night'    land 'country' | 'coast' | 'city'    people: cards from card.mjs code, two, one or none; the second one sleeps
//   asleep false: nobody sleeps. They sit side by side, look out, and turn to each other
// The train never moves. land.js slides the world past it. Metres; the window is at -z, the bench has its back to us.
import { THREE, drift } from './lib/mc-core.js';
import { box, floor, shape } from './lib/mc-shapes.js';
import { bx, beam, ring, art, part, range } from './lib/mc-props-kit.js';
import { fromCard, describe } from './lib/mc-cast.js';
import { beats } from './lib/mc-story.js';
import { sound } from './lib/mc-sound.js';
import { landscape } from './land.js';

const STRANGERS = [
  { type: 'person', name: 'Window', opts: { age: 'adult', build: 'average', height: 1.72, hair: 'crop', hairColor: '#3a2a22', skin: 'warm', face: 'calm', top: { kind: 'sweater', color: '#3f6a72' }, bottom: { kind: 'slacks', color: '#4a4650' }, shoes: 'sneakers' } },
  { type: 'person', name: 'Asleep', opts: { age: 'adult', build: 'slim', height: 1.62, hair: 'bob', hairColor: '#5a3626', skin: 'fair', face: 'soft', top: { kind: 'hoodie', color: '#d9a441' }, bottom: { kind: 'jeans', color: '#5a6f8f' }, shoes: 'sneakers' } },
];
const HOURS = {                                                                            // where the light comes in (always through the window), and how much of it
  morning: { sky: { at: [146, 22], power: 5.2 }, look: { vib: 1.08, shadow: [0.92, 0.96, 1.12] }, inside: 0.5, tint: '#ffe9c8' },
  noon: { sky: { at: [160, 46], power: 5 }, look: { vib: 1.08, shadow: [0.92, 0.97, 1.1] }, inside: 0.55, tint: '#ffffff' },
  golden: { sky: { at: [-143, 10], power: 5.6, fog: ['#f3c4a6', 18, 230] }, look: { vib: 1.3, shadow: [0.98, 0.9, 1.1] }, inside: 0.5, tint: '#ffc890' },
  dusk: { sky: { at: [-150, 6], power: 2.6 }, look: { vib: 1.3, shadow: [0.92, 0.88, 1.2] }, inside: 0.8, tint: '#ffd8a0' },
  night: { sky: { at: [-150, 38], stars: 0.6, power: 0.5, amb: 0.42, fog: ['#16264e', 14, 170] }, look: { vib: 1.3, shadow: [0.86, 0.92, 1.25] }, inside: 0.62, tint: '#ffd8a0' },
};
const RIDE = { hour: 'golden', land: 'country', people: STRANGERS, asleep: true, ...globalThis.__ride }, hour = RIDE.hour, H = HOURS[hour];
if (!H) throw new Error(`ride: no hour "${hour}". Choose from: ${Object.keys(HOURS).join(', ')}`);
export const settings = { title: 'The Ride', time: hour, console: 'pixel', seconds: 8, lens: 40, shadowReach: 5.5, shadowAt: [0, 0.9, 0], sky: H.sky, look: H.look };

const PI = Math.PI, SEAT = 0.44, BACK = 0.36, WALL = -1.0, SILL = 0.74, HEAD = 2.12, CLOTH = '#3f7a6c', CREAM = '#e6dcc4', WOOD = '#8a5c3a', STEEL = '#c4c8c8';
const plush = () => art('rideplush', 32, 32, (g, w, h, r) => { g.fillStyle = CLOTH; g.fillRect(0, 0, w, h); for (let i = 0; i < 150; i++) { g.fillStyle = ['#356a5e', '#4d8c7c', '#2f6055'][i % 3]; g.fillRect(Math.floor(r() * 32), Math.floor(r() * 32), 1, 2); } }, { m: 0.35 });

function carriage() {
  const P = [], b = (size, c, at, o = {}) => P.push(bx(size, c, { at, grid: 0.3, wear: { grime: 0.14, edge: 0.2, noise: 0.07, chips: 0.05, streak: 0.04 }, ...o })), X = [-5.35, -3.55, -1.72, 1.72, 3.55];              // the pillars; one wide window behind the bench
  P.push(floor([10.6, 9.4], { tex: 'tiles', color: '#a59a88', texo: { alt: '#978c7a', n: 8, worn: 0.4 }, m: 1.2, at: [-1.5, 0, 3.6], grid: 0.25 }));
  b([10.4, SILL, 0.12], CREAM, [-1.6, 0, WALL - 0.06]); b([10.4, 0.5, 0.12], CREAM, [-1.6, HEAD, WALL - 0.06], { skip: '' }); b([10.4, 0.06, 9.4], '#efe9da', [-1.6, 2.56, 3.6], { skip: '' });
  for (const x of X) b([x === -5.35 ? 0.5 : 0.24, HEAD - SILL, 0.12], CREAM, [x, SILL, WALL - 0.06]);
  b([10.4, 0.035, 0.22], WOOD, [-1.6, SILL, WALL + 0.08], { skip: '' });                                                                       // the ledge, for elbows and drinks
  for (let i = 0; i < 4; i++) { const x0 = X[i] + 0.12 + (i ? 0 : 0.13), x1 = X[i + 1] - 0.12, c = (x0 + x1) / 2, w = x1 - x0;                 // steel round each pane, and a blind rolled up over it
    b([w, 0.045, 0.05], STEEL, [c, SILL + 0.035, WALL], { skip: '' }); b([w, 0.045, 0.05], STEEL, [c, HEAD - 0.045, WALL], { skip: '' }); for (const x of [x0 + 0.02, x1 - 0.02]) b([0.04, HEAD - SILL, 0.05], STEEL, [x, SILL, WALL]);
    P.push(beam([x0 + 0.04, HEAD - 0.06, WALL + 0.07], [x1 - 0.04, HEAD - 0.06, WALL + 0.07], 0.036, '#d9c79c', { sides: 7 })); b([w - 0.1, 0.07, 0.012], '#e6d6ae', [c, HEAD - 0.15, WALL + 0.05], { skip: '' }); }
  for (const z of [-0.92, -0.78, -0.64]) P.push(beam([-6.6, 2.3, z], [3.6, 2.3, z], 0.013, STEEL, { sides: 5 })); for (const x of [-5.35, -3.55, -1.72, 1.72, 3.55]) P.push(beam([x, 2.3, -0.62], [x, 2.4, WALL], 0.014, STEEL, { sides: 5 }));   // the rack
  // the end of the carriage: a door with a window in it
  b([0.1, 2.56, 5.4], CREAM, [-6.6, 0, 1.6]); b([0.06, 2.0, 0.95], '#6f9a94', [-6.54, 0, 1.2]); b([0.04, 0.8, 0.5], '#cfe0dc', [-6.5, 1.0, 1.2]);
  b([0.1, 2.56, 9.4], CREAM, [3.75, 0, 3.6]); b([0.06, 2.0, 0.95], '#6f9a94', [3.69, 0, 1.2]); b([0.04, 0.8, 0.5], '#cfe0dc', [3.65, 1.0, 1.2]);
  P.push(shape(new THREE.PlaneGeometry(1.5, 0.3), { tex: art('rideline', 128, 32, (g) => { g.fillStyle = '#f6f1e2'; g.fillRect(0, 0, 128, 32); g.lineWidth = 4; g.strokeStyle = '#3f8a7c'; g.beginPath(); g.moveTo(8, 20); g.lineTo(50, 20); g.lineTo(62, 10); g.lineTo(120, 10); g.stroke(); g.strokeStyle = '#d8894a'; g.beginPath(); g.moveTo(50, 20); g.lineTo(66, 26); g.lineTo(104, 26); g.stroke(); for (const [x, y] of [[8, 20], [22, 20], [36, 20], [50, 20], [74, 10], [90, 10], [106, 10], [120, 10], [84, 26], [104, 26]]) { g.fillStyle = '#4a4640'; g.fillRect(x - 3, y - 3, 6, 6); g.fillStyle = '#fff'; g.fillRect(x - 1.5, y - 1.5, 3, 3); } }), at: [3.695, 2.2, 1.2], rot: -PI / 2 }));      // the line, stop by stop: dots, no names
  b([0.03, 0.62, 0.46], '#7a9a8a', [3.69, 1.15, 0.05]); b([0.02, 0.54, 0.38], '#e9c98a', [3.67, 1.19, 0.05]); b([0.02, 0.2, 0.38], '#6f8f7a', [3.665, 1.19, 0.05]);
  // benches: ours, and the next one along
  for (const [x, w] of [[0, 2.5], [-4.35, 2.5]]) {
    b([w, 0.24, 0.44], '#5a554e', [x, 0, 0.07]); P.push(box([w, 0.16, 0.56], { tex: plush(), at: [x, SEAT - 0.17, 0.04], grid: 0.22 }), box([w, 0.46, 0.13], { tex: plush(), at: [x, SEAT - 0.04, BACK], rot: [0.08, 0, 0], skip: '', grid: 0.22 }));
    b([w + 0.02, 0.6, 0.035], WOOD, [x, 0.2, BACK + 0.1], { rot: [0.08, 0, 0] }); P.push(beam([x - w / 2, 0.915, BACK + 0.06], [x + w / 2, 0.915, BACK + 0.06], 0.022, STEEL, { sides: 6 }));
    for (const e of [-1, 1]) { const q = x + e * (w / 2 + 0.03); b([0.05, 0.62, 0.62], WOOD, [q, 0, 0.08]); P.push(beam([q, 0.6, 0.38], [q, 2.56, 0.38], 0.018, STEEL, { sides: 6 })); }
  }
  for (const z of [0.12]) P.push(beam([-6.5, 2.16, z], [3.7, 2.16, z], 0.017, STEEL, { sides: 6 }));
  return part(P);
}
/* the other side of the carriage, for a view that looks back in: the same windows, and an empty bench under them */
function across() {
  const Z = 3.1, P = [], b = (size, c, at, o = {}) => P.push(bx(size, c, { at, grid: 0.3, wear: { grime: 0.14, edge: 0.2, noise: 0.07, chips: 0.05, streak: 0.04 }, skip: '', ...o }));
  b([10.4, SILL + 0.1, 0.12], CREAM, [-1.6, 0, Z]); b([10.4, 0.5, 0.12], CREAM, [-1.6, HEAD, Z]); b([10.4, 0.035, 0.16], WOOD, [-1.6, SILL + 0.1, Z - 0.1]);
  for (const x of [-5.35, -3.0, -1.05, 0.95, 2.95]) { b([0.24, HEAD - SILL, 0.12], CREAM, [x, SILL, Z]); if (x < 2.9) b([1.76, 0.07, 0.03], '#e6d6ae', [x + (x === -5.35 ? 1.18 : 1), HEAD - 0.12, Z - 0.05]); }
  b([10.4, 0.045, 0.05], STEEL, [-1.6, HEAD - 0.045, Z - 0.07]); P.push(box([6.4, 0.16, 0.5], { tex: plush(), at: [-0.4, SEAT - 0.17, Z - 0.4], grid: 0.22 }), box([6.4, 0.46, 0.12], { tex: plush(), at: [-0.4, SEAT - 0.04, Z - 0.14], skip: '', grid: 0.22 }));
  return part(P);
}
/* a hanging strap: it swings from the rail */
const strap = () => { const g = part([bx([0.032, 0.32, 0.008], '#d8d0bc', { at: [0, -0.32, 0], skip: '' }), bx([0.045, 0.05, 0.03], '#8a8578', { at: [0, -0.03, 0], skip: '' }), ring(0.062, 0.011, '#f4efe2', { at: [0, -0.38, 0], around: 14, sides: 6 })]); return g; };

/* asleep on somebody: `sit`, tipped over. d > 0 goes to their left, which is our right */
function doze(who, tip) { const sit = who.rig.base.sit; who.rig.base = { ...who.rig.base, sit: { ...sit, pose(P, c) { sit.pose(P, c); const b = c.stage.wave(2), [sp, ch, nk, hd] = tip; P.sp = [P.sp[0] - 3, 0, sp + 0.3 * b]; P.ch = [P.ch[0] - 1, 0, ch]; P.nk = [10 + b, 0, nk]; P.hd = [6, 0, hd]; } } }; }

export default function scene(s) {
  landscape(s, RIDE.land, hour);
  s.add(carriage()); if (RIDE.asleep === false) s.add(across());
  if (hour === 'night' || hour === 'dusk') for (const x of [-4.4, -1.4, 1.6]) { s.add(bx([1.3, 0.05, 0.2], '#fff3d8', { at: [x, 2.5, 0.2], skip: '', glow: 1.3 })); }
  for (const x of [-4.2, -0.9, 1.9]) s.lamp([x, 2.2, 0.75], { color: H.tint, power: H.inside, reach: 3.2 });

  [-2.9, -2.3, -1.12, -0.72, 0.62, 1.02, 2.2, 2.6].map((x, i) => { const g = strap(); g.position.set(x, 2.16, 0.12); s.add(g, () => { g.rotation.z = 0.07 * s.wave(6, i * 0.021) + 0.03 * s.wave(4); g.rotation.x = 0.045 * s.wave(9, i * 0.13); }, { moves: true, solid: false }); });

  /* who is on it */
  const cast = [...(RIDE.people ?? [])].slice(0, 2).filter(Boolean).map((p) => (p.isObject3D ? describe(p) : p)), NAP = RIDE.asleep !== false, at = [[cast.length > 1 ? (NAP ? 0.25 : 0.33) : 0, 0, 0.05], [NAP ? -0.2 : -0.33, 0, 0.05]], NAMES = ['Awake', 'Asleep'];
  const who = cast.map((c, i) => { const animal = c.type === 'animal', to = [at[i][0], animal ? SEAT : 0, at[i][2]], w = fromCard({ ...c, opts: { ...c.opts, name: NAMES[i] }, name: NAMES[i] }, { at: to, rot: PI }); w.userData.lap = animal; s.add(w); return w; });
  const [awake, asleep] = who, sit = (i) => ({ at: 0, do: 'sit', to: [at[i][0], who[i].userData.lap ? SEAT : 0, at[i][2]], h: SEAT + 0.01, face: PI, ...(who[i].userData.lap && { ground: false }) });
  if (NAP && asleep && !asleep.userData.lap) doze(asleep, [6, 7, 12, 14]);

  s.shot('wide', { from: [0.52, 1.36, 2.15], to: [-0.1, 1.33, -1], lens: 37, tallFrom: [0.34, 1.47, 1.72], tallTo: [0.02, 1.27, -1], tallLens: 54 });
  s.shot('close', { from: [-1.12, 1.3, -0.68], to: [0.35, 1.12, -0.28], lens: 40, tallFrom: [-1.0, 1.26, -0.72], tallTo: [0.16, 1.07, -0.02], tallLens: 48 });
  if (!NAP) {                                                                                 // both awake: both in the middle, then both faces, through the window
    s.shot('wide', { from: [0.3, 1.38, 2.3], to: [-0.02, 1.3, -1], lens: 37, tallFrom: [0.1, 1.45, 2.15], tallTo: [0, 1.24, -1], tallLens: 50 });
    s.shot('close', { from: [-0.34, 1.32, -1.75], to: [0, 1.1, 0.05], lens: 40, tallFrom: [-0.24, 1.32, -1.95], tallTo: [0, 1.12, 0.05], tallLens: 50 });
  }
  beats(s, [
    { shot: 'wide', seconds: 4.6, move: drift(-0.22), do: { ...(awake && { Awake: [sit(0), { at: 0, do: 'look', at3: [-3, 1.5, -9] }, { at: 2.4, do: 'look', at3: [1.5, 1.4, -9] }] }), ...(asleep && { Asleep: [sit(1), ...(NAP ? [{ at: 0, do: 'mood', mood: 'asleep' }] : [{ at: 0, do: 'look', at3: [1.2, 1.4, -9] }, { at: 2.0, do: 'look', at3: [-2.6, 1.5, -9] }])] }) } },
    { shot: 'close', seconds: 3.4, move: drift(0.1), do: { ...(awake && { Awake: [{ at: 0, do: 'look', at3: [1.5, 1.4, -9] }, ...(asleep ? [{ at: 0.9, do: 'look', at3: NAP ? asleep : [-0.33, 1.06, -0.3] }, { at: 1.1, do: 'mood', mood: 'happy' }] : []), { at: 2.7, do: 'look', at3: [-3, 1.5, -9] }] }), ...(asleep && awake && !NAP && { Asleep: [{ at: 0.5, do: 'look', at3: [0.33, 1.14, -0.3] }, { at: 0.9, do: 'mood', mood: 'happy' }] }) } },
  ]);

  sound(s, { space: 'room' }).ambience('train', { gain: 0.9 }).music('save-room', { gain: 0.42 });
}
