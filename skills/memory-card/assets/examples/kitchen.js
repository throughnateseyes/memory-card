// School Morning. Ten past eight in a yellow kitchen: low sun through the window over the sink, porridge on the stove, somebody late, somebody under the table hoping.
// To make it yours, change these first:
//   WHO: the kid, the grown-up and the dog under "who is here" (hair, clothes, breed). Keep the kid on the left chair and the dog under the table beside them, or aim the 'dog' and 'kid' cameras again.
//   THE HOUR: `time`, and `sky.at` for where the sun stands: it has to look in at the window over the sink, between the curtains and over the tiles (`tilesTo`). For a supper, 'golden' and `on: true` on the pendant.
//   THE ONE STRANGE THING: the duck in the sink. Nobody minds it. Swap it for one ordinary thing that does not belong, and only one.
import { drift, pushIn } from './lib/mc-core.js';
import { box, floor, blob, lathe, motes } from './lib/mc-shapes.js';
import { tree, room, kitchen, table, chair, breakfast, pendant, wallClock, framed, houseplant, fruitBowl, rug, backpack, shoes, mug } from './lib/mc-props.js';
import { person, animal } from './lib/mc-cast.js';
import { beats } from './lib/mc-story.js';
import { sound } from './lib/mc-sound.js';

export const settings = { title: 'School Morning', time: 'morning', console: 'pixel', lens: 56, shadowReach: 7, shadowAt: [0, 0, 0], sky: { at: [171, 30], power: 9, sun: '#ffc878', amb: 0.4 }, look: { vib: 1.4, shadow: [0.86, 0.9, 1.2] } };

const TABLE = [-0.8, 0, 0.5], SEAT = [-1.55, 0, 0.5], DOG = [-1.05, 0, 1.02], STOVE = [0.6, 0, -0.82], POT = [0.71, 0.93, -1.47], SINK = [-0.84, 0.94, -1.58], CLOCK = [-2.3, 2, 0.3];

export default function scene(s) {
  /* ---- the room: the window is over the sink, and the sun is behind it ---- */
  const r = room({ stage: s, size: [4.6, 3.8], wall: '#f2d68a', dado: '#f4ecd8', floor: 'tiles', floorColor: '#d8694a', floorColor2: '#f0e2c4', view: 'none', light: 0.5,
    windows: [{ wall: 'back', x: -0.73, w: 1.9, h: 1.05, y: 1.1, kind: 'sash', dress: 'curtains', color: '#d8553c', pattern: 'check' }], doors: [{ wall: 'right', x: 0.9, kind: 'glass' }] });
  s.add(r); s.add(r.against('back', 0.2, kitchen({ stage: s, run: 'counter sink counter cooker counter', over: 'none none none hood cupboard', color: '#5f9a94', tilesTo: 1.09, bits: false })));
  // outside: a fence and one tree, kept low and to the side so the sun can get in
  s.add(floor([30, 16], { tex: 'grass', color: '#6fa03c', at: [0, -0.1, -10.5] })); s.add(box([16, 1.3, 0.1], { tex: 'wood', color: '#b98a58', at: [0, 0, -7] })); s.add(tree({ at: [2.6, 0, -8.5], h: 5, seed: 3 }));
  const t = table({ kind: 'round', w: 1.15, at: TABLE, color: 'pine' }); s.add(t); s.add(breakfast({ at: [TABLE[0], t.top, TABLE[2]], rot: 0.4 }));
  for (const [x, z, a] of [[SEAT[0], SEAT[2], Math.PI / 2], [-0.7, -0.32, 0.2]]) s.add(chair({ at: [x, 0, z], rot: a, color: '#e8e0cc', seat: '#d8553c' }));
  s.add(pendant({ stage: s, ...r.on('ceiling', TABLE[0], TABLE[2]), drop: 0.75, color: '#3f7f86' })); s.add(wallClock({ stage: s, time: '8:10', at: CLOCK, rot: Math.PI / 2 }));
  s.add(framed({ art: 'vase', ...r.on('left', -0.9, 1.6) })); s.add(houseplant({ kind: 'trailing', at: [-1.5, 0.92, -1.62] })); s.add(fruitBowl({ at: [-0.1, 0.92, -1.6] }));
  // somebody lives here: a bag packed by the door, a lunch box nobody has picked up, shoes not yet on
  s.add(backpack({ at: [2.0, 0, 0.2], rot: -1.4, color: '#3a94d8' })); s.add(shoes({ at: [1.9, 0, 1.5], rot: -1.2 })); s.add(box([0.2, 0.09, 0.14], { color: '#e8a03c', at: [1.1, 0.92, -1.5], rot: 0.3 })); s.add(rug({ kind: 'stripe', size: [1.3, 0.7], at: [0.3, 0, -0.75] }));
  // on the stove: a red pot, and its steam
  s.add(lathe([[0.001, 0], [0.1, 0], [0.11, 0.11], [0.095, 0.11], [0.09, 0.02], [0.001, 0.02]], { color: '#c8482c', sides: 12, at: POT }));
  for (let i = 0; i < 3; i++) { const b = blob(0.05, { color: '#ffffff', see: 0.2, glow: 0.5, seed: i + 1 }); s.add(b, () => { const u = (s.phase(5) / 6.2832 + i / 3) % 1; b.position.set(POT[0] + 0.03 * Math.sin(i * 2 + u * 5), POT[1] + 0.14 + u * 0.5, POT[2]); b.scale.setScalar(0.6 + u * 1.5); b.material.opacity = 0.2 * (1 - u) * Math.min(1, u * 6); }, { moves: true, solid: false }); }
  s.lamp([-1.0, 1.35, 0.1], { color: '#ffb860', power: 0.5, reach: 2.2 });                          // the sun, off the table top and back up onto faces
  motes(s, { kind: 'dust', n: 26, box: [3, 2, 3], at: [-0.6, 0.4, -0.4] });

  /* ---- who is here ---- */
  const kid = person({ name: 'Sam', age: 'kid', hair: 'pigtails', hairColor: 'black', skin: 'brown', face: 'bright', outfit: 'uniform', at: SEAT, rot: Math.PI / 2 });
  const mum = person({ name: 'Mum', skin: 'brown', hair: 'lowBun', hairColor: 'black', face: 'soft', top: { kind: 'sweater', color: '#f2ece0' }, bottom: { kind: 'slacks', color: '#4a3f6a' }, shoes: 'loafers', extras: ['watch'], at: STOVE, rot: Math.PI, play: { at: STOVE, rot: Math.PI, act: [{ at: 0, do: 'idle' }, { at: 3, do: 'drink' }], loop: 7 } });
  const dog = animal('dog', { name: 'Pepper', breed: 'beagle', collar: '#d8483c', size: 0.8, at: DOG, rot: -2, play: { at: DOG, rot: -2, act: [{ at: 0, do: 'sit' }, { at: 2, do: 'wag' }], loop: 6 } });
  // the strange thing: a mallard in the washing-up
  const duck = animal('duck', { name: 'Duck', coat: 'mallard', size: 0.9, at: SINK, rot: 0.9, ground: false, do: 'float' });
  s.add(box([0.34, 0.012, 0.3], { color: '#a8dce0', at: [SINK[0], SINK[1] - 0.012, SINK[2]] }), null, { solid: false });
  for (const c of [kid, mum, dog, duck]) s.add(c);
  mum.hold(mug({ color: '#3a94d8' }), { hand: 'right' });
  const toast = box([0.13, 0.03, 0.13], { color: '#e8a850' }); kid.hold(toast, { hand: 'right', shift: [0, -0.06, 0.02], turn: [80, 0, 0] });
  const HAND = [SEAT[0] + 0.3, 0.75, SEAT[2] + 0.25], MOUTH = [DOG[0] - 0.14, 0.5, DOG[2] - 0.16], BOWL = [TABLE[0] - 0.3, 0.8, TABLE[2]];

  /* ---- cameras ---- */
  s.shot('wide', { from: [1.3, 1.3, 1.75], to: [-0.72, 0.98, -0.6], lens: 54, tallFrom: [0.3, 1.45, 2.95], tallTo: [-0.72, 1.08, -0.6], tallLens: 67 });
  s.shot('kid', { from: [-0.35, 1.0, 1.0], to: [-1.55, 0.95, 0.5], lens: 36 });
  s.shot('dog', { from: [-1.95, 0.5, 1.6], to: [-1.05, 0.42, 0.9], lens: 40, tallFrom: [-1.9, 0.6, 1.6], tallTo: [-1.18, 0.5, 0.9], tallLens: 52 });
  s.shot('late', { from: [-1.75, 1.32, -0.85], to: [0.3, 1.15, -1.15], lens: 46, tallFrom: [-1.95, 1.45, -0.75], tallTo: [0.3, 1.0, -1.35], tallLens: 66 });

  const film = beats(s, [
    { shot: 'wide', seconds: 3, move: pushIn(0.3), do: { Sam: [{ do: 'sit', to: SEAT, face: Math.PI / 2 }, { do: 'look', at3: BOWL }], Mum: [['walk', { from: [1.6, 0, -0.75], to: STOVE, face: [0.6, 0, -2], speed: 1.5 }], { do: 'drink', at: 1.7 }], Pepper: [{ do: 'sit', to: DOG, face: SEAT }, { do: 'look', at3: HAND }, { do: 'wag', at: 1 }] } },
    { shot: 'kid', seconds: 2.4, move: pushIn(0.1), do: { Sam: [{ do: 'look', at: 0.2, at3: mum }, { do: 'look', at: 1.3, at3: dog }, { do: 'mood', at: 1.4, mood: 'happy' }] } },
    { shot: 'dog', seconds: 2.6, feel: { Pepper: { icon: 'heart', at: 1.5 } }, do: { Sam: [{ do: 'reach', at: 0.1, at3: MOUTH, hand: 'right' }, { do: 'look', at3: dog }], Pepper: [{ do: 'look', at3: HAND }, { do: 'eat', at: 1 }, { do: 'wag', at: 1.7 }] } },
    { shot: 'late', seconds: 3, move: drift(0.15), do: { Mum: [{ do: 'turn', face: [-2, 0, 0.3] }, { do: 'look', at: 0.2, at3: CLOCK }, { do: 'surprised', at: 0.7 }, ['walk', { at: 1.5, to: [1.9, 0, 0.8], speed: 1.7 }]], Sam: { do: 'look', at3: BOWL } } },
  ]);
  const EAT = film.when('dog+1.1'); s.tick((t) => { toast.visible = s.mode === 'play' || t < EAT; });

  /* ---- walk in it ---- */
  s.hero = kid; s.heroOptions = { start: [0.6, 0, 0.6], face: Math.PI };
  const say = (text) => s.story.live.say(kid, text);
  s.spots = [
    { at: [-0.75, 0, 1.25], r: 0.8, prompt: 'Good dog', use: () => { s.sound.live('tail-wag'); say('That was the last of the toast.'); } },
    { at: [-0.84, 0, -1.05], r: 0.8, prompt: 'Look in the sink', use: () => { s.sound.live('quack'); say('He likes it warm.'); } },
    { at: [1.1, 0, -1.05], r: 0.7, prompt: 'Take your lunch', use: () => s.story.live.show('item', { text: 'Lunch Box', note: 'Cheese again.' }) },
    { at: [1.85, 0, 0.9], r: 0.8, prompt: 'Go to school', use: () => { s.sound.live('door'); say('Five more minutes.'); } },
  ];

  sound(s, { space: 'room' }).ambience('forest', { gain: 0.35 }).ambience('fire', { gain: 0.3 }).music('boss-is-asleep', { gain: 0.7 })
    .steps(mum, 'tile', { gain: 0.8, pan: 0.3 }).cue(2.3, 'quack', { gain: 0.6, pan: -0.2 })
    .cue('dog+0.3', 'pant', { gain: 0.6, pan: -0.2 }).cue('dog+1.5', 'heart', { gain: 0.6 }).cue('dog+1.7', 'tail-wag', { gain: 0.8, pan: -0.3 }).cue('late+1.2', 'door', { gain: 0.6, pan: 0.6 });
}
