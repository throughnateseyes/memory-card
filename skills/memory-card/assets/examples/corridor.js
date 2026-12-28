// Home Time. A school corridor just after the last bell: low sun down a row of lockers, a wet floor, one kid left tying a shoe, a friend calling from the bright door.
// To make it yours, change these first:
//   WHO     Sam (the one left behind) and Bea (the one who waits): hair, clothes and names, in "who is here". Whoever s.hero is, you walk as.
//   THE HOUR  settings.time. golden is four o'clock in June; 'overcast' is a wet Tuesday, 'dusk' is after a club. The clock over the door is CLOCK.
//   THE ONE STRANGE THING  the caretaker's bucket has a goldfish in it. Swap it for yours (one only) under "the strange thing", and its close shot 'bucket'.
import { THREE, pushIn, drift } from './lib/mc-core.js';
import { box, archWall, floor, lathe, tube, blob, group, picture, scatter, water, motes } from './lib/mc-shapes.js';
import { sign } from './lib/mc-textures.js';
import { room, bench, backpack, shoes, poster, pendant, wallClock, basketballHoop, tree, house, casement, bicycle } from './lib/mc-props.js';
import { person, animal } from './lib/mc-cast.js';
import { beats } from './lib/mc-story.js';
import { sound } from './lib/mc-sound.js';

export const settings = { title: 'Home Time', time: 'golden', console: 'pixel', lens: 40, shadowReach: 17, shadowAt: [0, 1.5, -4], look: { vib: 1.4, shadow: [0.86, 0.86, 1.22], black: 0.03 }, sky: { at: [-146, 18], low: '#fff4d6', fog: ['#ffeecb', 14, 85], bloom: 1.7 } };

const CLOCK = '3:40', P2 = Math.PI / 2;
const KID = [-0.35, 0, 1.4], DOOR = [0.25, 0, -9.7], BUCKET = [0.8, 0, 4.45];
// lockers are not in the library: one painted sheet of six doors on a box. `open` leaves one door out, so a real one can stand ajar there
const lockers = (seed, open = -1) => sign('', { bg: '#2c4a4c', w: 384, h: 256, draw: (g, w, h) => { for (let i = 0; i < 6; i++) { const x = i * 64 + 2, odd = (i * 7 + seed * 3) % 5 === 0; g.fillStyle = i === open ? '#16201f' : odd ? '#d9a441' : ['#5f9c96', '#69a8a0', '#5a948f'][(i + seed) % 3]; g.fillRect(x, 3, 60, h - 16); if (i === open) continue;
  g.fillStyle = 'rgba(255,255,255,.22)'; g.fillRect(x, 3, 60, 3); g.fillRect(x, 3, 2, h - 16); g.fillStyle = 'rgba(10,30,30,.5)'; for (let k = 0; k < 4; k++) g.fillRect(x + 14, 22 + k * 9, 32, 4); g.fillRect(x + 14, h - 52, 32, 4); g.fillRect(x + 14, h - 43, 32, 4);
  g.fillStyle = '#e9e2cc'; g.fillRect(x + 20, 70, 20, 11); g.fillStyle = '#c9ccc6'; g.fillRect(x + 47, 118, 6, 22); g.fillStyle = 'rgba(0,0,0,.35)'; g.fillRect(x + 48, 138, 4, 3); } g.fillStyle = '#1b2a2c'; g.fillRect(0, h - 13, w, 13); } });

export default function scene(s) {
  /* ---- the corridor: 3.6 m wide, 18 long, the far end open to the yard ---- */
  const r = room({ stage: s, size: [3.6, 18], height: 3.2, wall: '#e9dcb8', dado: { color: '#7fa79a', paper: 'plain' }, dadoH: 1.25, floor: 'lino', floorColor: '#d9cba4', floorColor2: '#86a596', ceiling: '#efe8d4', view: 'none', open: 'back', sun: false, light: 0.34,
    windows: [-6.6, -3.3, 0, 3.3, 6.6].map((x) => ({ wall: 'left', x, w: 1.9, h: 1.2, y: 1.7, kind: 'grid', dress: 'none' })) });
  s.add(r);
  s.add(archWall([16, 5.4, 0.35], { tex: sign('', { bg: '#e9dcb8', w: 16, h: 16 }), at: [0, 0, -9.17], arches: [{ x: 0, w: 1.9, h: 2.45, round: false }] }));
  for (const k of [-1, 1]) s.add(box([0.86, 1.25, 0.03], { tex: sign('', { bg: '#7fa79a', w: 16, h: 16 }), at: [k * 1.38, 0, -8.99] }));
  for (const k of [-1, 1]) s.add(group(box([0.93, 2.42, 0.05], { tex: 'wood', color: '#3f7f78', texo: { paintWorn: '#3f7f78' }, at: [0.465, 0, 0], skip: '' }), { at: [k * 0.95, 0, -9.36], rot: P2 - k * 0.12 }));
  for (const k of [-1, 1]) { s.add(box([7.05, 1.05, 0.06], { tex: 'brick', color: '#b9694c', at: [k * 4.475, 0, -9.375] })); s.add(casement({ w: 1.7, h: 1.3, kind: 'pane', shutters: false, at: [k * 3.6, 1.45, -9.36], rot: Math.PI })); }
  s.add(bicycle({ at: [-2.9, 0, -9.95], color: '#d8583c' }));
  s.add(wallClock({ stage: s, time: CLOCK, r: 0.2, at: [0, 2.78, -8.98] }));
  for (const z of [-5.5, 0, 5.5]) s.add(pendant({ stage: s, ...r.on('ceiling', 0, z), drop: 0.45, color: '#e8e2d0', on: false }));
  // right: five banks of lockers. One door was left open
  [-6.5, -3.8, -1.1, 1.6, 4.3].forEach((z, i) => { s.add(box([0.45, 1.9, 2.4], { color: '#2c4a4c', tex: 'metal', at: [1.57, 0, z] })); s.add(picture(lockers(i, i === 3 ? 4 : -1), [2.4, 1.9], { at: [1.343, 0, z], rot: -P2 })); });
  s.add(group(box([0.38, 1.76, 0.02], { color: '#69a8a0', tex: 'metal', at: [0.19, 0, 0], skip: '' }), { at: [1.335, 0.03, 1.6 + 0.2 + 0.19], rot: P2 + 0.75 }));
  ['sunset', 'shapes', 'wave', 'vase'].forEach((art, i) => s.add(poster({ art, w: 0.42, h: 0.32, ...r.on('left', -6.3 + i * 0.62, 0.72 + (i % 2) * 0.06) })));
  s.add(poster({ art: 'hills', w: 0.6, h: 0.45, ...r.on('right', 2.6, 2.35) })); s.add(poster({ art: 'cat', w: 0.45, h: 0.6, ...r.on('right', -0.2, 2.3) })); s.add(poster({ art: 'planet', w: 0.6, h: 0.45, ...r.on('right', -4.6, 2.35) }));
  // left, under the windows: pegs, a bench, and what was forgotten
  s.add(box([0.03, 0.1, 6.4], { tex: 'wood', color: '#9a6a3c', at: [-1.775, 1.36, -1.2] })); s.add(scatter(box([0.09, 0.03, 0.03], { color: '#d8d2c0' }), Array.from({ length: 13 }, (_, i) => ({ at: [-1.72, 1.4, -4.2 + i * 0.5] }))));
  s.add(bench({ len: 2.6, at: [-1.42, 0, -4.6], rot: P2 })); s.add(bench({ len: 2.6, at: [-1.42, 0, -1.8], rot: P2 }));
  s.add(backpack({ at: [-1.63, 0.92, -2.2], rot: P2, color: '#c8483c' })); s.add(box([0.08, 0.66, 0.4], { color: '#e8c23a', at: [-1.72, 0.74, -1.2] })); s.add(shoes({ kind: 'boots', at: [-1.38, 0, -1.15], rot: P2 }));

  /* ---- outside: the yard, bright ---- */
  s.add(floor([300, 260], { tex: 'concrete', color: '#dccfb2', m: 6, at: [0, -0.04, -139] })); s.add(box([2.6, 0.04, 0.9], { tex: 'concrete', color: '#d8ccb4', at: [0, -0.02, -9.8] }));
  s.add(basketballHoop({ at: [1.3, 0, -30] })); for (const [x, z, w, d] of [[-0.5, -26.6, 0.08, 5.6], [3.1, -26.6, 0.08, 5.6], [1.3, -23.8, 3.68, 0.08]]) s.add(box([w, 0.012, d], { color: '#f4efe2', at: [x, -0.035, z] }));
  s.add(blob(0.12, { color: '#d9742c', squash: [1, 1, 1], rough: 0.05, at: [2.3, 0.08, -25.5] })); for (const [x, z, sd] of [[-14, -30, 1], [-19, -22, 4], [12, -34, 7], [17, -25, 9]]) s.add(tree({ at: [x, 0, z], h: 7.5, seed: sd })); s.add(tree({ at: [-9.5, 0, -15.5], h: 7, seed: 3 })); s.add(tree({ at: [-6.5, 0, 7.5], h: 8.5, seed: 5 }));
  s.add(house({ style: 'brick', at: [-9, 0, -50], seed: 2 })); s.add(house({ style: 'brick', at: [8, 0, -52], seed: 6 }));

  /* ---- the caretaker was here a minute ago: a mopped stretch, the mop, the bucket ---- */
  water(s, { size: [2.3, 10], at: [0.05, 0.015, -1.6], puddle: true, clear: 0.5, color: '#c9b894', deep: '#5d5442', light: 0 });
  const [bx, , bz] = BUCKET;
  s.add(lathe([[0.02, 0.012], [0.185, 0.012], [0.225, 0.375], [0.243, 0.38], [0.243, 0.4], [0.212, 0.4], [0.175, 0.03], [0.02, 0.03]], { tex: 'metal', color: '#d6e0e4', texo: { rust: 0.1 }, sides: 14, at: [bx, 0, bz] }));
  s.add(tube([[bx - 0.25, 0.37, bz], [bx - 0.21, 0.22, bz + 0.17], [bx, 0.15, bz + 0.27], [bx + 0.21, 0.22, bz + 0.17], [bx + 0.25, 0.37, bz]], 0.008, { color: '#6e7c84', sides: 5 }));
  s.add(tube([[1.33, 1.55, 5.22], [0.98, 0.05, 5.08]], 0.017, { tex: 'wood', color: '#b98a52' })); s.add(blob(0.15, { squash: [1.25, 0.4, 0.9], color: '#d8d2c2', seed: 4, at: [0.95, 0.0, 5.06] }));
  // the strange thing: there is a goldfish in the bucket. Nobody minds.
  water(s, { shape: new THREE.CircleGeometry(0.205, 14).rotateX(-P2), at: [bx, 0.31, bz], clear: 1.2, color: '#9fd8dc', deep: '#3f7f90', waves: 0.2, foam: 0, mirror: 0.15, glitter: 0.3, light: 0, name: 'bucketwater' });
  s.add(animal('fish', { name: 'Gerald', coat: 'orange', size: 0.62, path: { points: [[bx - 0.1, 0.25, bz], [bx, 0.25, bz - 0.1], [bx + 0.1, 0.25, bz], [bx, 0.25, bz + 0.1]] } }));
  motes(s, { kind: 'dust', box: [3.2, 2.8, 14], at: [0, 0.2, 0], n: 70 });

  /* ---- who is here ---- */
  const sam = person({ name: 'Sam', age: 'kid', hair: 'mop', hairColor: 'chestnut', skin: 'warm', face: 'bright', outfit: 'uniform', top: { kind: 'sweater', color: '#c8483a' }, bottom: 'shorts', shoes: 'sneakers', extras: ['backpack'], at: KID, rot: -P2 });
  const bea = person({ name: 'Bea', age: 'kid', hair: 'pigtails', hairColor: 'black', skin: 'brown', outfit: 'summer', top: { kind: 'tee', color: '#f1c83c', print: 'star' }, at: DOOR, rot: 0, mood: 'cross',
    play: { at: [2.6, 0, -18.5], rot: 0.6, act: [{ at: 0, do: 'idle' }, { at: 2, do: 'wave' }, { at: 5, do: 'jump' }], loop: 8 } });
  s.add(sam); s.add(bea);

  /* ---- cameras ---- */
  s.shot('wide', { from: [-0.1, 1.15, 8.4], to: [-0.06, 1.09, 1.4], lens: 38, tallFrom: [-0.2, 1.25, 8.4], tallTo: [-0.14, 0.72, 1.4], tallLens: 40 });
  s.shot('shoe', { from: [-1.38, 0.45, 0.4], to: [-0.3, 0.45, 1.42], lens: 40, tallFrom: [-1.45, 0.5, 0.2], tallTo: [-0.35, 0.45, 1.4], tallLens: 40 });
  s.shot('door', { from: [0.5, 0.85, 3.7], to: [0, 1.0, -9.5], lens: 26, tallFrom: [0.1, 0.95, 3.3], tallTo: [0, 1.1, -9.5], tallLens: 24 });
  s.shot('out', { from: [-1.7, 1.05, -13.4], to: [0.2, 1.0, -8.5], lens: 44, tallFrom: [-1.1, 1.05, -13.8], tallTo: [0.15, 1.1, -8.5], tallLens: 44 });
  s.shot('bucket', { from: [bx - 0.5, 0.98, bz + 0.52], to: [bx, 0.27, bz], lens: 36, tallLens: 38 });

  const FOOT = [KID[0] - 0.3, 0.07, KID[2] + 0.07], AWAY = [[0.1, 0, -8.2], [0.6, 0, -11], [3.4, 0, -13.6]];
  beats(s, [
    { shot: 'wide', seconds: 3, move: pushIn(0.5), do: { Sam: [{ do: 'crouch', to: KID, face: -P2 }, { do: 'grip', at3: FOOT, w: 0.1 }], Bea: [{ do: 'idle' }, { do: 'wave', at: 1.2 }] } },
    { shot: 'shoe', seconds: 2.6, move: pushIn(0.12), feel: { Sam: { icon: 'surprise', at: 1.3, seconds: 1.1 } }, do: { Sam: [{ do: 'grip', at3: FOOT, w: 0.1, for: 1.15 }, { do: 'look', at: 1.2, at3: bea }, { do: 'surprised', at: 1.2 }, { do: 'mood', at: 1.9, mood: 'happy' }] } },
    { shot: 'door', seconds: 2.4, move: pushIn(0.3), do: { Bea: [{ do: 'cheer', at: 0.2 }, { do: 'mood', at: 0.2, mood: 'laughing' }], Sam: [{ do: 'run', at: 0.5, to: AWAY, speed: 3.6 }] } },
    { shot: 'out', seconds: 2.6, move: 'still', do: { Bea: [{ do: 'run', at: 0.5, to: [5.2, 0, -18.5], speed: 3.2 }] } },
    { shot: 'bucket', seconds: 2.6, move: drift(0.08) },
  ]);

  sound(s, { space: 'hall' }).ambience('atrium', { gain: 0.8 }).ambience('meadow', { gain: 0.3 }).music('credits', { gain: 0.9 }).steps(sam, 'tile', { gain: 0.9 });
  const c = s.cuts.map((q) => q.from);
  s.sound.cue(c[1] + 0.7, 'whistle', { gain: 0.5, pan: 0.25, pitch: 1.3 }); s.sound.cue(c[4] + 1.1, 'bubble', { gain: 0.8 });   // Bea whistles from the door; later, the fish

  /* ---- walk in it ---- */
  s.hero = sam; s.heroOptions = { start: [-0.2, 0, 3.2], face: Math.PI };
  const say = (who, text) => s.story.live.say(who, text); let looks = 0;
  s.spots = [
    { at: [bx - 0.5, 0, bz], r: 1, prompt: 'Look in the bucket', do: 'think', use: () => { s.sound.live('bubble'); say(sam, ['Afternoon, Gerald.', 'He likes it when the floor is done.'][looks++ % 2]); } },
    { at: [0.9, 0, 2], r: 0.9, prompt: 'Look inside', use: () => { s.sound.live('creak'); s.story.live.show('item', { text: 'One Gym Shoe', note: 'Left. Not yours.' }); } },
    { at: [2.6, 0, -17.6], r: 1.4, prompt: 'Say hello', do: 'wave', use: () => { s.sound.live('jump'); say(bea, 'You took AGES.'); } },
    { at: [3, 0, -20], r: 1.5, prompt: 'Shoot', do: 'cheer', use: () => s.sound.live('land') },
  ];
}
