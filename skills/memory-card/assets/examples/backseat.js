// Nearly Home. The back seat on a wet night, the long drive back. One of the lamps on the verge is the kind that stands in a living room.
// To make it yours, change first: WHO (the kid on the back seat and the driver, a little further down), the HOUR (settings.time, CLOCK and the
// colour of the road lamps, COLD), and the ONE STRANGE THING (`odd`: any ordinary thing that has no business on a verge, with its own light).
// The car never moves: the road slides under it and repeats. Inside and outside are two sets, swapped by shot. Metres; forward is -z, the kid sits on the right.
import { THREE, pushIn, hand } from './lib/mc-core.js';
import { box, floor, water, rain, group } from './lib/mc-shapes.js';
import { car, streetLamp, tree, bush, floorLamp, hedge, teddy, backpack, wetGlass, skyline } from './lib/mc-props.js';
import { art, put, bx, beam, ring, text } from './lib/mc-props-kit.js';
import { person } from './lib/mc-cast.js';
import { beats } from './lib/mc-story.js';
import { sound } from './lib/mc-sound.js';

export const settings = { title: 'Nearly Home', time: 'night', console: 'pixel', lens: 50,
  sky: { top: '#03061a', mid: '#0a1634', low: '#182a54', power: 0.6, stars: 0, cloud: 1, fog: ['#0e1a36', 10, 170] },
  look: { vib: 1.35, shadow: [0.75, 0.95, 1.35], black: 0.05, vig: 0.4, expo: 1.12 } };

const RY = -0.3, LEN = 36, LAPS = 4;                     // the road is 0.3 under the cabin floor; one stretch of it, and how many go by in a film (144 m in 13 s: 40 km/h)
const CLOCK = '11:52', COLD = '#bfe2ff', WARM = '#ffb45a', SEAT = '#8c8088', TRIM = '#5e5a66', DARK = '#2a2e38';

// the instruments and the radio, one strip of light along the dashboard
const DASH = () => art('bsdash' + CLOCK, 352, 64, (g, w, h) => {
  g.scale(2, 2); g.fillStyle = '#0c1016'; g.fillRect(0, 0, w, h);
  for (const [x, a] of [[30, 2.6], [60, 4.1]]) { g.strokeStyle = '#48e0a8'; g.lineWidth = 2; g.beginPath(); g.arc(x, 17, 11, 2.4, 7); g.stroke(); g.strokeStyle = '#ff7a3c'; g.beginPath(); g.moveTo(x, 17); g.lineTo(x + Math.cos(a) * 9, 17 + Math.sin(a) * 9); g.stroke(); }
  g.fillStyle = '#12382e'; g.fillRect(88, 5, 52, 22); text(g, CLOCK, 114, 17, 17, '#7dffc8'); g.fillStyle = '#ff7a3c'; for (const x of [146, 154, 162]) g.fillRect(x, 13, 4, 6);
});
const POOL = (c) => art('bspool' + c, 64, 64, (g) => { const q = g.createRadialGradient(32, 32, 1, 32, 32, 32); q.addColorStop(0, c); q.addColorStop(1, '#000'); g.fillStyle = q; g.fillRect(0, 0, 64, 64); });
const pool = (c, r, at) => put(new THREE.CircleGeometry(r, 18).rotateX(-Math.PI / 2), POOL(c), { additive: true, unlit: true, at });

// the inside of the car: everything that does not move
function cabin() {
  const g = new THREE.Group(), b = (size, c, at, rot) => g.add(bx(size, c, { at, rot, grid: 0.35 }));
  b([1.5, 0.05, 2.9], DARK, [0, -0.05, -0.35]); b([1.34, 0.06, 1.85], '#6e6a6c', [0, 1.2, -0.15]);                                   // floor, roof
  for (const x of [-1, 1]) {
    b([0.08, 0.92, 2.9], TRIM, [x * 0.76, -0.3, -0.35]); b([0.07, 0.06, 0.5], SEAT, [x * 0.69, 0.42, 0.25]);                           // door, arm rest
    g.add(beam([x * 0.73, 0.6, -1.7], [x * 0.63, 1.22, -1.05], 0.035, TRIM), beam([x * 0.74, 0.6, -0.36], [x * 0.65, 1.22, -0.32], 0.045, TRIM), beam([x * 0.74, 0.6, 0.78], [x * 0.63, 1.22, 0.56], 0.06, TRIM));
    b([0.5, 0.3, 0.5], SEAT, [x * 0.37, 0, -0.72]); b([0.48, 0.64, 0.13], SEAT, [x * 0.37, 0.27, -0.46], [0.16, 0, 0]); b([0.26, 0.17, 0.1], SEAT, [x * 0.37, 0.95, -0.36], [0.16, 0, 0]);   // a front seat
    b([0.26, 0.16, 0.1], SEAT, [x * 0.42, 0.93, 0.8], [0.2, 0, 0]);
  }
  b([1.4, 0.3, 0.58], SEAT, [0, 0, 0.3]); b([1.4, 0.66, 0.14], SEAT, [0, 0.26, 0.68], [0.2, 0, 0]); b([1.5, 0.92, 0.1], TRIM, [0, -0.3, 1.08]); b([1.4, 0.04, 0.32], TRIM, [0, 0.6, 0.9]);   // the back seat
  b([1.5, 0.78, 0.45], '#5c6070', [0, -0.03, -1.5]); b([0.46, 0.07, 0.24], '#5c6070', [-0.37, 0.75, -1.42]); b([0.2, 0.42, 0.7], '#5c6070', [0, 0, -0.85]); b([1.5, 0.12, 1.2], '#5a2228', [0, 0.6, -2.35]);   // dashboard, console, bonnet
  g.add(put(new THREE.PlaneGeometry(1.1, 0.2), DASH(), { at: [-0.1, 0.6, -1.27], glow: 1.5 }));
  g.add(ring(0.17, 0.018, DARK, { at: [-0.37, 0.8, -1.16], rot: [-0.4, 0, 0], around: 16 }), beam([-0.37, 0.8, -1.16], [-0.37, 0.68, -1.4], 0.025, DARK)); b([0.2, 0.06, 0.03], DARK, [0, 1.12, -1.08]);
  // what was left on the seat
  g.add(teddy({ at: [-0.02, 0.3, 0.3], rot: Math.PI + 0.4 }), backpack({ at: [-0.42, 0.3, 0.32], rot: Math.PI - 0.3, color: '#c8483c' }), bx([0.06, 0.1, 0.04], '#f0e8d0', { at: [0.14, 0.3, 0.14], rot: 0.5 }), beam([0.14, 0.4, 0.14], [0.15, 0.45, 0.13], 0.004, '#e8443c'));
  return g;
}

export default function scene(s) {
  const inside = cabin(); s.add(inside);
  const wet = [wetGlass({ w: 1.02, h: 0.58, at: [0.725, 0.91, 0.2], rot: -Math.PI / 2, n: 18, color: '#e6f0ff' }), wetGlass({ w: 1.02, h: 0.58, at: [-0.725, 0.91, 0.2], rot: Math.PI / 2, n: 7, seed: 3, color: '#e6f0ff' }), wetGlass({ w: 1.3, h: 0.8, at: [0, 0.985, -1.385], rot: [0.98, 0, 0], n: 5, seed: 4, color: '#e6f0ff' })];
  for (const w of wet) s.add(w);
  const wipers = [-0.3, 0.28].map((x) => { const w = new THREE.Group(); w.add(beam([0, 0, 0], [0, 0.52, 0], 0.009, '#15171c')); w.position.set(x, 0.77, -1.7); s.add(w, () => w.rotation.set(0.98, 0, -0.55 + 0.65 * s.wave(10)), { moves: true }); return w; });
  s.lamp([-0.2, 0.6, -1.12], { color: '#6fe8c0', power: 0.6, reach: 1.25 }); s.lamp([0.1, 0.8, 0.1], { color: '#8fa4e0', power: 0.3, reach: 1.8 });   // the dashboard, and the night coming in

  /* the road. What stands still: tarmac, a film of rain on it, the far town. What goes by: lamps, lines, trees */
  s.add(floor([90, 400], { tex: 'grass', color: '#22382e', at: [-1.7, RY - 0.03, -60] }));
  water(s, { size: [9, 300], at: [-1.7, RY + 0.02, -60], clear: 0.5, color: '#1c2640', deep: '#080c1a', flow: [0, 3], waves: 0.5, foam: 0, glitter: 0.5, mirror: 0.8 });
  skyline(s, { n: 14, near: 120, far: 160, arc: [-22, 22], h: [5, 14] });
  const road = group(...[-5, -4, -3, -2, -1, 0, 1].flatMap((k) => { const z = k * LEN; return [
    ...[3, 21].flatMap((q) => [streetLamp({ kind: 'modern', h: 5.2, color: COLD, at: [3.5, RY, z + q], rot: -Math.PI / 2 }), pool('#5c7ea0', 4.5, [1.6, RY + 0.06, z + q])]),
    ...[0, 9, 18, 27].map((q) => box([0.14, 0.02, 2.6], { color: '#cfd4d8', at: [-1.7, RY + 0.035, z + q] })),
    floor([9, LEN], { tex: 'asphalt', color: '#5a6070', at: [-1.7, RY, z + LEN / 2] }), floor([14, LEN], { tex: 'grass', color: '#2c4a3a', at: [9.8, RY - 0.01, z + LEN / 2] }), floor([14, LEN], { tex: 'grass', color: '#2c4a3a', at: [-13.2, RY - 0.01, z + LEN / 2] }),
    tree({ at: [7.5, RY, z + 21], seed: 9, h: 6 }), tree({ at: [-9, RY, z + 28], seed: 3 }), hedge({ size: [9, 1.3, 1], at: [6.4, RY, z + 8], rot: Math.PI / 2 }), bush({ at: [5.4, RY, z + 16], seed: 2 }),
  ]; }));
  s.add(road, null, { moves: true });
  rain(s, { box: [16, 7, 34], at: [0, RY, -8], n: 900, see: 0.34, dry: [[-0.8, -1.8, 0.8, 1.2]] });

  /* the one strange thing: a standing lamp from somebody's front room, lit, on the verge */
  const odd = floorLamp({ on: true, scale: 1.2, color: '#f2c26a' }); odd.add(pool('#b06a22', 2.2, [0, 0.06, 0])); s.add(odd, null, { moves: true });
  const warm = s.bulb([0, 0, 0], { color: WARM, power: 30, reach: 11 }), cold = s.bulb([0, 0, 0], { color: COLD, power: 3, reach: 9.5 });

  /* who is in it */
  const kid = person({ name: 'Me', age: 'kid', hair: 'bob', hairColor: 'brown', skin: 'warm', face: 'soft', mood: 'asleep', top: { kind: 'raincoat', color: '#e8b83a' }, bottom: { kind: 'pyjamas', color: '#6f9fd8' }, shoes: 'boots', at: [0.5, 0, 0.42], rot: Math.PI, ground: false });
  const mum = person({ name: 'Mum', hair: 'bun', hairColor: 'chestnut', skin: 'warm', top: { kind: 'sweater', color: '#3f7a6a' }, at: [-0.37, 0.3, -0.72], rot: Math.PI, ground: false, play: { hide: true } });
  s.add(kid); s.add(mum); const lean = new THREE.Group(); s.add(lean, null, { moves: true }); lean.add(kid);                  // asleep against the glass: the whole kid tips over a little
  const shell = car({ color: '#a83a40', plate: 'HOME 52', drive: true, rot: Math.PI }); s.add(shell, null, { moves: true });

  /* cameras */
  s.shot('kid', { from: [-0.34, 0.93, -0.2], to: [0.52, 0.8, 0.38], lens: 46, tallFrom: [-0.2, 1.0, -0.2], tallTo: [0.46, 0.74, 0.36], tallLens: 52 });
  s.shot('dash', { from: [0.1, 0.98, -0.62], to: [-0.22, 0.7, -1.3], lens: 48, tallTo: [0.0, 0.66, -1.3], tallLens: 52 });
  s.shot('ahead', { from: [0.1, 1.0, -0.5], to: [0.5, 0.98, -1.7], lens: 36 });
  s.shot('face', { from: [0.3, 0.9, -0.2], to: [0.63, 0.86, 0.4], lens: 40 });
  s.shot('road', { from: [2.1, RY + 0.7, -0.6], to: [0.9, RY + 1.0, -30], lens: 44, tallFrom: [2.4, RY + 0.7, 1.5], tallTo: [0.8, RY + 1.1, -30] });

  const film = beats(s, [
    { shot: 'kid', seconds: 2.8, move: pushIn(0.1), do: { Me: [{ do: 'sit', to: [0.5, 0, 0.42], h: 0.3, face: Math.PI }, { do: 'mood', mood: 'asleep' }], Mum: { do: 'ride', to: [-0.37, 0.3, -0.72], arms: 'bar', face: Math.PI } } },
    { shot: 'dash', seconds: 1.6, move: hand(1) },
    { shot: 'ahead', seconds: 2.8, move: pushIn(0.12) },
    { shot: 'face', seconds: 2.8, move: pushIn(0.06), do: { Me: [{ do: 'mood', at: 0.8, mood: 'sleepy' }, { do: 'look', at: 0.9, at3: [1.4, 0.85, -1.2] }, { do: 'look', at: 2.1 }, { do: 'mood', at: 2.2, mood: 'asleep' }] } },
    { shot: 'road', seconds: 3, move: pushIn(0.3) },
  ]);
  const PASS = film.when('face+0.7'), OUT = film.when('road');                            // when the lamp is beside the window; when we are out in the rain

  // one clock for both sets: where the road is, where the lamp is, which set is showing
  s.tick((t) => {
    const play = s.mode === 'play', cut = s.mode === 'film' && s.cuts.length ? s.cutAt(t) : null, shot = play ? 'road' : cut ? cut.shot : s.view ?? 'kid', out = shot === 'road' && !s.building, u = t / s.duration;
    road.position.z = out ? 0 : (((u - PASS / s.duration) * LAPS % 1) + 1) % 1 * LEN + 8;     // +8: the strange lamp goes by half way between two tall ones
    odd.position.set(3.1, RY, out ? -4.6 : (((u - PASS / s.duration + 0.5) % 1 + 1) % 1 - 0.5) * LEN * LAPS + 0.3);
    warm.position.set(2.7, RY + 1.6, odd.position.z); cold.position.set(2.4, 4.6, ((road.position.z + 3 + 9) % 18 + 18) % 18 - 9);
    shell.position.set(0, RY + 0.01 * s.wave(7), play ? 0 : -8 - (cut ? t - cut.from : t % 3) * 8); shell.visible = out; shell.wheels?.forEach((w) => { w.rotation.x = -s.phase(41); });
    inside.visible = mum.visible = !out; kid.visible = !out || play; lean.rotation.z = play ? 0 : -0.3; lean.position.set(play ? 0 : -0.09, play ? 0 : 0.16, 0); for (const w of [...wet, ...wipers]) w.visible = !out;
  });

  sound(s, { space: 'room' }).ambience('car', { to: OUT, fade: 0.3 }).ambience('rain', { amount: 0.5, gain: 1 }).music('night-drive', { gain: 0.75 })
    .steps({ from: 0.3, to: OUT - 0.4, every: 0.65 }, 'wood', { gain: 0.2, pitch: 0.55 })       // the wipers
    .cue('face+0.6', 'furin', { gain: 0.7, pan: 0.5 })                                    // the lamp, as it goes by
    .cue(OUT - 2.4, 'car', { gain: 0.5, pan: -0.2 });                                     // and the car, heard from the verge

  /* walk in it: the car has stopped on the wet road, and you are out in your boots */
  s.hero = kid; s.heroOptions = { start: [3.7, RY, 1.5], face: Math.PI };
  const say = (who, text, o) => s.story.live.say(who, text, o);
  s.spots = [
    { at: [3.1, RY, -3.7], r: 1.2, prompt: 'Stand in the light', use: () => { s.sound.live('furin'); say(kid, 'It is warm. Like the one at home.'); } },
    { at: [1.5, RY, 0], r: 1.1, prompt: 'Knock on the glass', use: () => { s.sound.live('door'); say('Mum', 'In you get. Nearly home.', { portrait: false }); } },
    { at: [3.5, RY, 4.2], r: 1, prompt: 'Look up', do: 'lookUp', use: () => say(kid, 'This one hums.') },
    { at: [0.5, RY, -9], r: 1.5, prompt: 'Look down the road', use: () => say(kid, 'That is our street. The lights are on.') },
  ];
}
