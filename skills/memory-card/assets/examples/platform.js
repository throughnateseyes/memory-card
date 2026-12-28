// The 7:40. A country halt at dusk, seen from across the line. The lamps come on, a train comes in and goes, and she is still there.
// Make it yours, in this order:
//   1. WHO waits: `ines` below (age, hair, the yellow coat), and what they brought: the suitcase. The cat is `porter`.
//   2. THE HOUR: settings.time and settings.sky. The low sun is BEHIND the platform, so the station is a lit stage in front of the afterglow.
//   3. THE ONE STRANGE THING: the standing lamp by the bench is from somebody's living room. Swap it for yours; keep it small, and never add a second.
//   4. WHAT HAPPENS: the timetable (STOP, LAMPS, HOME, in seconds of the film) and the beats at the bottom; keep the two in step. Sign names: stationSign, train.
import { smooth, glow, pushIn, crane } from './lib/mc-core.js';
import { box, floor, group, motes } from './lib/mc-shapes.js';
import { person, animal } from './lib/mc-cast.js';
import { beats } from './lib/mc-story.js';
import { sound } from './lib/mc-sound.js';
import { platform, track, train, overheadWires, stationShelter, stationSign, platformClock, bench, streetLamp, floorLamp, powerLine, farHills, windTurbine, house, tree, pine, hedge, grassPatch, flowers } from './lib/mc-props.js';

export const settings = { title: 'The 7:40', time: 'dusk', console: 'pixel', lens: 42, shadowReach: 26, shadowAt: [0, 0, -3],
  sky: { at: [158, 7], power: 2.1, top: '#141c5c', mid: '#6a4aa6', low: '#ff9c74', amb: 1.3, ground: '#7c5f96' }, look: { vib: 1.5, shadow: [0.8, 0.76, 1.3] } };

const P = 0.95, PZ = -4, TZ = PZ + 3.12;                     // the platform's top, its middle, and the middle of the track
const SEAT = [0.7, P, -4.55], EDGE = [0.7, P, -3.45];        // where she sits, and where she stands when it comes in
const STOP = { arrive: 5.2, leave: 9.5, x: 2.3 };            // the train. It is turned round, so x is mirrored; 2.3 puts the middle of a car, and a door, in front of her
const LAMPS = 1.0, HOME = 13.0;                              // the station lamps come on, and much later the one from the living room
const flick = (t0) => (t) => (t < t0 ? 0 : t < t0 + 0.07 ? 1 : t < t0 + 0.17 ? 0.12 : t < t0 + 0.26 ? 0.75 : 0.75 + 0.25 * smooth(t0 + 0.26, t0 + 0.9, t));

export default function scene(s) {
  // the ground, the line, the halt
  s.add(floor([170, 150], { tex: 'grass', color: '#6f8f5a', m: 5, at: [0, 0, -30] }));
  s.add(track({ len: 170, at: [0, 0.01, TZ] })); s.add(overheadWires({ len: 144, gap: 18, at: [3.45, 0, TZ], rot: Math.PI }));
  s.add(platform({ len: 24, side: 'front', at: [0, 0, PZ] }));
  s.add(box([24, 0.64, 0.1], { tex: 'brick', color: '#7a6468', texo: { gap: '#5c4c5c' }, at: [0, 0.13, PZ + 1.52] }));        // the platform's own face bakes black from this side: a skirt that takes the light
  s.add(stationShelter({ title: 'WAITING ROOM', at: [-4.4, P, -4.55], stage: s })); s.add(stationSign({ title: 'EVENFIELD', prev: 'LOWMERE', next: 'SALT HILL', at: [9.6, P, -5.2] }));
  s.add(platformClock({ time: '7:40', at: [3.9, P, -5.05] })); s.add(bench({ at: [1.05, P, -4.6] }));
  s.add(hedge({ size: [26, 1.5, 0.9], at: [0, 0, -6.4], seed: 3 }));
  // far things: a line of poles walking off to the hills, two turbines, one house with its lights on
  s.add(powerLine({ points: [[15, 0, -9], [4, 0, -26], [-13, 0, -43], [-30, 0, -60]] })); s.add(farHills({ at: [0, 0, -120], seed: 4 }));
  s.add(windTurbine({ at: [60, 0, -92], every: 7 })); s.add(windTurbine({ at: [84, 0, -112], h: 19, every: 9 })); s.add(house({ style: 'japanese-town', at: [-19, 0, -30], rot: 0.5, lit: 1, seed: 6 }));
  s.add(tree({ at: [-9.6, 0, -9.2], h: 6.4, seed: 5 })); s.add(pine({ kind: 'umbrella', at: [11.5, 0, -12], h: 8, seed: 2 }));
  // this side of the line: long grass, close to the camera
  for (const [x, z, r, sd] of [[-2.8, 2.2, 1.3, 1], [6.6, 2.6, 1.3, 2], [-7.5, 2.4, 1.6, 4], [9.8, 2.0, 1.4, 5], [0.3, 1.6, 0.8, 6], [4.4, 1.9, 0.9, 7]]) s.add(grassPatch({ at: [x, 0, z], r, h: 0.8, seed: sd, seeds: true }));
  s.add(grassPatch({ at: [0.7, 0, 2.9], r: 0.6, n: 7, h: 1.36, seed: 8, seeds: true })); s.add(flowers({ kind: 'cosmos', at: [5.2, 0, 1.6], r: 1.1, seed: 4 }));
  motes(s, { kind: 'fireflies', box: [26, 2, 3.4], at: [0, 0.2, 0.6], n: 50, size: 0.8 });

  // lamps that come on while we watch. Baked lamps cannot switch, so each is a prop with no stage, a bulb, and its glow turned up by hand
  const posts = [[-1.7, P, -5.2], [5.7, P, -5.2]].map((at) => streetLamp({ kind: 'classic', h: 3.4, at }));
  const home = floorLamp({ on: true, color: '#f0c98a', at: [2.2, P, -4.8] }), lit = [flick(LAMPS), flick(HOME)];
  posts.forEach((p) => { s.add(p); s.bulb([p.position.x, P + 3.0, p.position.z + 0.1], { color: '#ffc27a', power: 5, reach: 7, level: lit[0] }); });
  let on = false; const homeLit = (t) => (s.mode === 'play' ? +on : lit[1](t));                        // in the film it comes on by itself; in the level you switch it
  s.add(home); s.bulb([2.2, P + 1.3, -4.5], { color: '#ffb866', power: 3.2, reach: 4.2, level: homeLit });
  for (const x of [-7, 0, 7]) s.lamp([x, 1.3, 0.8], { color: '#7f6ee0', power: 0.7, reach: 7 });          // the sky's light on what faces us
  s.tick((t) => { posts.forEach((p) => glow(p, 0.04 + 1.25 * lit[0](t))); glow(home, 0.02 + 1.1 * homeLit(t)); });

  // the train: two cars, turned round so that its doors face the platform. It comes in from the right
  s.add(train({ cars: 2, len: 12, title: 'VALE LINE', color: '#e9e4d2', color2: '#3f7f86', glow: 1, stop: STOP, run: [-180, 180], at: [0, 0.01, TZ], rot: Math.PI }));

  // who is here
  const ines = person({ name: 'Ines', age: 'teen', hair: 'braid', hairColor: 'chestnut', skin: 'warm', outfit: 'rain', top: { kind: 'raincoat', color: '#e9b22e' }, bottom: { kind: 'jeans', color: '#3a4a7a' }, shoes: 'boots', extras: ['scarf'], at: SEAT, rot: 0 });
  const porter = animal('cat', { name: 'Porter', coat: 'tuxedo', at: [1.38, P + 0.45, -4.6], rot: 0.35, ground: false, play: { at: [1.38, P + 0.45, -4.6], rot: 0.35, act: [{ at: 0, do: 'loaf' }, { at: 3, do: 'slowblink' }], loop: 7 } });
  s.add(ines); s.add(porter);
  s.add(animal('crow', { path: { points: [[-12, 6.5, -12], [0, 7.6, -16], [14, 7, -13], [24, 9, -30], [0, 11, -46], [-22, 9, -30]], do: 'fly', offset: 0.93 } }));   // somebody else going home
  // her suitcase: the library has no luggage, so it is four boxes
  const leather = { tex: 'wood', color: '#8a4f38', texo: { worn: 0.4 } };
  s.add(group(box([0.56, 0.38, 0.19], leather), box([0.04, 0.39, 0.2], { color: '#e6d6ae', at: [-0.15, 0, 0] }), box([0.04, 0.39, 0.2], { color: '#e6d6ae', at: [0.15, 0, 0] }), box([0.16, 0.035, 0.035], { color: '#3a2a22', at: [0, 0.39, 0] }), { at: [0.1, P, -4.2], rot: 0.25 }));

  // cameras: the first one stands in the grass across the line
  s.shot('wide', { from: [2.6, 1.6, 5.0], to: [0.5, 2.75, -4.5], lens: 35, tallFrom: [2.6, 1.5, 5.0], tallTo: [0.45, 2.7, -4.5], tallLens: 38 });
  s.shot('along', { from: [-2.6, P + 0.45, -2.75], to: [8, P + 1.3, -2.8], lens: 40, tallFrom: [-2.4, P + 0.6, -2.75], tallTo: [8, P + 1.3, -3.4], tallLens: 40 });
  s.shot('doors', { from: [-0.35, P + 1.62, -5.3], to: [0.95, P + 1.3, -2.2], lens: 44, tallFrom: [-0.1, P + 1.65, -5.4], tallTo: [0.85, P + 1.25, -2.2], tallLens: 44 });
  s.shot('face', { from: [-1.0, P + 1.45, -3.2], to: [0.75, P + 1.38, -3.42], lens: 34, tallFrom: [-0.8, P + 1.45, -3.25], tallTo: [0.75, P + 1.32, -3.44], tallLens: 34 });
  s.shot('bench', { from: [3.0, P + 1.05, -2.85], to: [1.2, P + 1.0, -4.6], lens: 40, tallFrom: [1.5, P + 1.1, -0.6], tallTo: [1.45, P + 1.05, -4.7], tallLens: 40 });

  const UP = [30, 2, TZ], DOOR = [0.7, P + 1.1, TZ + 1.4];     // where it comes from; the open door
  beats(s, [
    { shot: 'wide', seconds: 3, move: pushIn(0.5), do: { Ines: [{ do: 'sit', to: SEAT, face: 0 }, { do: 'look', at: 1.9, at3: UP }], Porter: ['loaf', { do: 'flick', at: 1.1 }] } },
    { shot: 'along', seconds: 2.4, move: 'still', do: { Ines: [{ do: 'sit', to: SEAT, face: 0 }, { do: 'look', at: 0, at3: UP }, { do: 'walk', at: 0.6, to: EDGE, by: 2.1, face: 0 }, { do: 'look', at: 0.6, at3: UP }] } },
    { shot: 'doors', seconds: 2.5, move: pushIn(0.25), do: { Ines: [{ do: 'idle', to: EDGE, face: 0 }, { do: 'look', at: 0, at3: DOOR }] } },
    { shot: 'face', seconds: 2.2, move: 'drift-left', do: { Ines: [{ do: 'look', at: 0, at3: DOOR }, { do: 'look', at: 1.0, at3: [-12, P + 1.4, TZ] }, { do: 'mood', at: 1.3, mood: 'sad' }] } },
    { shot: 'wide', seconds: 2.3, move: crane(0.35), do: { Ines: [{ do: 'look', at: 0, at3: [-30, 2, TZ] }, { do: 'walk', at: 1.0, to: [SEAT[0], P, -4.2], by: 2.2 }] } },
    { shot: 'bench', seconds: 2.4, move: pushIn(0.3), do: { Ines: [{ do: 'sit', to: SEAT, face: 0 }, { do: 'look', at: 0, at3: [SEAT[0], P + 0.3, -3.6] }, { do: 'look', at: 0.8, at3: [2.2, P + 1.45, -4.8] }, { do: 'mood', at: 1.3, mood: 'happy' }], Porter: { do: 'slowblink', at: 1.3 } } },
  ]);

  sound(s, { space: 'open' }).ambience('cicadas', { evening: true, gain: 0.8 }).ambience('night', { gain: 0.5 }).music(false)
    .train({ ...STOP, from: 1 }).steps(ines, 'stone', { gain: 0.7 })
    .cue(0.2, 'crossing', { gain: 0.45, pan: 0.7 })                                          // the bell at the crossing up the line
    .cue(LAMPS, 'blip', { gain: 0.3, pitch: 0.6, pan: -0.3 })
    .cue(1.9, 'crow', { gain: 0.35, pan: -0.3 }).cue(HOME - 0.05, 'lights-off', { gain: 0.7, pitch: 1.5 }).cue(HOME + 1.0, 'purr', { gain: 0.6 });

  // walk in it
  s.hero = ines; s.heroOptions = { start: EDGE, face: Math.PI };
  const say = (who, text) => s.story.live.say(who, text); let n = 0, pets = 0;
  s.spots = [
    { at: [2.2, P, -4.3], r: 1.0, prompt: 'Switch', use: () => { on = !on; s.sound.live('lights-off', { pitch: 1.5 }); if (on && n++ % 3 === 0) say(ines, 'It is the one from our front room.'); } },
    { at: [1.38, P, -4.1], r: 0.9, prompt: 'Say hello', use: () => { s.sound.live(pets++ % 2 ? 'meow-happy' : 'purr'); porter.act([{ at: 0, do: 'loaf' }, { at: s.t, do: 'slowblink' }]); } },
    { at: [3.9, P, -4.4], r: 1.1, prompt: 'Check the time', do: 'lookUp', use: () => say(ines, 'Twenty to eight. The next one, then.') },
    { at: [0.1, P, -3.8], r: 0.8, prompt: 'Suitcase', do: 'think', use: () => { s.sound.live('chest'); s.story.live.show('item', { text: 'Return Ticket', note: 'Only one half is punched.' }); } },
  ];
}
