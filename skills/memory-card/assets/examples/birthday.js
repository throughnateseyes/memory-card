// Make a Wish. A small birthday in a back garden at dusk: the string lights have just come on, the cake is lit, and nobody has blown anything out yet.
// To make it yours, change these first:
//   WHO: the four people and the dog under "who is here" (hair, clothes, ages, how many candles). Keep the birthday child behind the cake, facing the camera.
//   THE HOUR: `time` below, and `sky.at` for where the last light sits. Later than dusk, raise the two `s.bulb` powers a little.
//   THE ONE STRANGE THING: the diving board at the end of the lawn. There has never been a pool. Swap it for one ordinary thing that does not belong, and only one.
import { smooth, glow, drift, pushIn, pullBack } from './lib/mc-core.js';
import { box, floor, motes } from './lib/mc-shapes.js';
import { house, tree, hedge, divingBoard, bunting, bicycle, shoes, mug, table, chair, cake, balloons, presents, stringLights } from './lib/mc-props.js';
import { person, animal } from './lib/mc-cast.js';
import { beats } from './lib/mc-story.js';
import { sound } from './lib/mc-sound.js';

export const settings = {
  title: 'Make a Wish', time: 'dusk', console: 'pixel', lens: 46, shadowReach: 16, shadowAt: [0, 0, -1],
  sky: { at: [150, 6], power: 0.75, amb: 0.6, top: '#161b58', mid: '#5f4698' },
  look: { vib: 1.5, shadow: [0.82, 0.8, 1.25], black: 0.05 },
};

const CAKE = [0, 0, 0.08], ON = 0.9;                                                    // where the cake is, and the second the lights come on

export default function scene(s) {
  /* ---- the garden: lawn, fence, the back of the house, one tree ---- */
  s.add(floor([40, 40], { tex: 'grass', color: '#557f45', at: [0, 0, -2] }));
  const plank = { tex: 'wood', color: '#6a5560' };
  s.add(box([15, 1.7, 0.1], { ...plank, at: [1.5, 0, -7] })); s.add(box([0.1, 1.7, 16], { ...plank, at: [8.2, 0, 1] }));
  s.add(house({ style: 'brick', floors: 2, lit: 1, seed: 3, at: [-8.7, 0, -1.5], rot: Math.PI / 2 })); s.lamp([-4.9, 1.7, -1.4], { color: '#ffb060', power: 1.6, reach: 4.5 });
  s.add(tree({ at: [5.2, 0, -2.6], h: 6, seed: 5 })); s.add(hedge({ size: [4, 1.4, 1], at: [-3.6, 0, -6.4] }));
  s.add(house({ style: 'brick', floors: 2, lit: 0.25, seed: 8, at: [10, 0, -24] })); s.add(tree({ at: [-6, 0, -15], h: 8, seed: 9 })); s.add(tree({ at: [13, 0, -10], h: 7, seed: 4 }));
  // the strange thing
  s.add(divingBoard({ h: 3, at: [1.9, 0, -5.4], rot: -Math.PI / 2 - 0.2 }));
  // somebody lives here
  s.add(bicycle({ at: [-1.2, 0, -6.2], rot: 0.1, color: '#d8483c' })); s.add(shoes({ kind: 'trainers', at: [-2.5, 0, 1.9], rot: 0.9 })); s.add(bunting({ from: [1.2, 1.75, -6.92], to: [8, 1.75, -6.92] }));

  /* ---- the table ---- */
  const t = table({ w: 1.5, d: 0.85, h: 0.68, cloth: '#f2e6d0', pattern: 'check', color2: '#d8553c', at: [0, 0, 0] }); s.add(t);
  s.add(cake({ stage: s, candles: 7, at: [CAKE[0], t.top, CAKE[2]] }));
  s.add(chair({ at: [-1.2, 0, 0.1], rot: Math.PI / 2, color: 'white' })); s.add(balloons({ n: 3, at: [-1.45, 0.9, 0.1] }));
  s.add(presents({ n: 3, seed: 2, at: [-1.9, 0, 1.2], rot: 0.4 })); s.add(mug({ at: [-0.6, t.top, -0.12] }));

  /* ---- the lights: two strings from the house to the tree, built small and scaled up K times so the bulbs can be seen. They come on at ON ---- */
  const strings = [[[-5.55, 3.0, -2.9], 0], [[-5.55, 3.0, 0.9], 0.5]].map(([from, late]) => { const K = 2.4, g = stringLights({ from: from.map((v) => v / K), to: [5.1, 3.1, -2.5].map((v) => v / K), scale: K, n: 20, sag: 0.3, twinkle: false, on: false, colors: ['#ffd98a', '#ff9a6a', '#ffe9c0'] }); s.add(g, null, { moves: true, solid: false }); return [g, late]; });
  const lit = (t, late = 0) => (s.mode === 'play' ? 1 : smooth(ON + late, ON + late + 0.1, t));
  s.tick((t) => strings.forEach(([g, late], i) => glow(g, -0.55 + (2.9 + 0.3 * s.wave(5 + i)) * lit(t, late))));
  s.bulb([-0.5, 2.3, -1.6], { color: '#ffb870', power: 1.6, reach: 7, level: (t) => 0.5 * (lit(t) + lit(t, 0.5)) });
  s.bulb([CAKE[0], t.top + 0.3, CAKE[2] + 0.15], { color: '#ffa850', power: 2.2, reach: 2.6, level: () => 0.85 + 0.15 * s.wave(9) }); s.lamp([0, 1.0, 0.3], { color: '#ffa858', power: 0.9, reach: 2.2 });

  /* ---- who is here ---- */
  const kid = person({ name: 'Pia', age: 'kid', hair: 'buns', hairColor: 'black', skin: 'tan', face: 'bright', top: { kind: 'sundress', color: '#f2c83c' }, shoes: 'sandals', at: [0, 0, -0.62] });
  const dad = person({ name: 'Dad', skin: 'tan', hair: 'crop', beard: 'short', top: { kind: 'sweater', color: '#3f7f86' }, bottom: 'slacks', mood: 'happy', at: [-0.82, 0, -0.7], rot: 0.5, play: { at: [-0.82, 0, -0.7], rot: 0.5, do: 'crouch' } });
  const gran = person({ name: 'Gran', age: 'elder', build: 'round', hair: 'bun', hairColor: 'silver', skin: 'tan', outfit: 'cosy', top: { kind: 'sweater', color: '#8a3f5a' }, extras: ['glasses'], mood: 'happy', at: [-1.2, 0, 0.1], rot: Math.PI / 2, play: { at: [-1.2, 0, 0.1], rot: Math.PI / 2, do: 'sit' } });
  const tam = person({ name: 'Tam', age: 'kid', hair: 'mop', hairColor: 'ginger', skin: 'warm', top: { kind: 'tee', color: '#3a7fc0', print: 'star' }, bottom: 'shorts', at: [0.62, 0, -0.68], rot: -0.4, play: { at: [0.62, 0, -0.68], rot: -0.4, do: 'idle' } });
  const dog = animal('dog', { name: 'Pickle', breed: 'terrier', collar: '#d8483c', at: [1.2, 0, 0.5], rot: -1.9, play: { at: [1.2, 0, 0.5], rot: -1.9, act: [{ at: 0, do: 'sit' }, { at: 3, do: 'wag' }], loop: 7 } });
  for (const c of [kid, dad, gran, tam, dog]) s.add(c);
  const FLAMES = [CAKE[0], t.top + 0.23, CAKE[2]];

  /* ---- cameras ---- */
  s.shot('wide', { from: [1.6, 1.2, 3.9], to: [-0.6, 1.3, -1.5], lens: 50, tallFrom: [0.3, 1.3, 5.6], tallTo: [-0.45, 1.6, -1.5], tallLens: 42 });
  s.shot('cake', { from: [0.12, 1.05, 1.3], to: [0, 1.03, -0.4], lens: 36, tallFrom: [0.1, 1.1, 1.5], tallTo: [0, 1.0, -0.4], tallLens: 34 });
  s.shot('dog', { from: [0.1, 0.35, 1.7], to: [1.0, 0.42, 0.45], lens: 36, tallLens: 36 });
  s.shot('face', { from: [0.2, 1.08, 0.55], to: [0, 1.05, -0.62], lens: 28, tallLens: 28 });
  s.shot('lean', { from: [0.9, 1.15, 2.0], to: [-0.3, 0.95, -0.3], lens: 44, tallFrom: [0.1, 1.3, 3.1], tallTo: [-0.1, 1.12, -0.3], tallLens: 40 });

  const eyes = (on) => ({ Dad: { do: 'look', at3: on }, Gran: { do: 'look', at3: on }, Tam: [{ do: 'look', at3: on }, { do: 'mood', mood: 'happy' }, { do: 'look', at3: on }] });
  beats(s, [
    { shot: 'wide', seconds: 2.8, move: pushIn(0.5), do: { Pia: { do: 'look', at3: FLAMES }, Gran: [{ do: 'sit', to: [-1.2, 0, 0.1], face: Math.PI / 2 }, { do: 'lookUp', at: 0.8 }], Dad: [{ do: 'crouch', to: [-0.82, 0, -0.7], face: 0.5 }, { do: 'lookUp', at: 0.7 }], Tam: { do: 'lookUp', at: 1 }, Pickle: [{ do: 'sit' }, { do: 'look', at3: FLAMES }] } },
    { shot: 'cake', seconds: 2.2, move: pushIn(0.15), do: { ...eyes(FLAMES), Pia: [{ do: 'mood', mood: 'happy' }, { do: 'look', at3: FLAMES }] } },
    { shot: 'dog', seconds: 2, move: drift(0.1), do: { Pickle: [{ do: 'look', at3: FLAMES }, { do: 'tilt', at: 0.4 }, { do: 'wag', at: 1 }] } },
    { shot: 'face', seconds: 2.6, move: pushIn(0.1), do: { Pia: [{ do: 'look', at3: FLAMES }, { do: 'mood', at: 1.3, mood: 'asleep' }] } },
    { shot: 'lean', seconds: 2.9, move: pushIn(0.2), do: { ...eyes(FLAMES), Pia: [{ do: 'mood', at: 0.8, mood: 'surprised' }, { do: 'look', at: 0.8, at3: FLAMES }, { do: 'bow', at: 1.9 }] } },
  ]);

  /* ---- walk in it ---- */
  s.hero = kid; s.heroOptions = { start: [0.4, 0, 2.6], face: Math.PI };
  const say = (text) => s.story.live.say(kid, text);
  s.spots = [
    { at: [0, 0, 0.9], r: 0.9, prompt: 'Make a wish', use: () => { s.sound.live('sparkle'); say('I am not telling.'); } },
    { at: [0.95, 0, 1.3], r: 0.8, prompt: 'Good dog', use: () => { s.sound.live('tail-wag'); say('It is not for dogs, Pickle.'); } },
    { at: [-1.9, 0, 1.9], r: 0.9, prompt: 'Shake it', do: 'pickup', use: () => { s.sound.live('coin', { gain: 0.6 }); say('After the cake. That is the rule.'); } },
    { at: [1.0, 0, -3.2], r: 1.4, prompt: 'Look up', do: 'lookUp', use: () => say('It was here when we moved in.') },
  ];

  sound(s, { space: 'open' }).ambience('night', { gain: 1.3 }).music('save-room', { gain: 1.1, from: 0, to: 10.6, fade: 1 })
    .cue(ON - 0.05, 'lights-off', { gain: 0.45, pan: -0.5 }).cue(ON + 0.45, 'lights-off', { gain: 0.4, pan: -0.3 })
    .cue('dog+0.9', 'tail-wag', { gain: 0.7, pan: 0.3 }).cue('face+1.3', 'sparkle', { gain: 0.35 }).cue('lean+0.5', 'gust', { gain: 0.7 });
  motes(s, { kind: 'fireflies', box: [16, 3, 12], at: [0, 0.3, -1] });
}
