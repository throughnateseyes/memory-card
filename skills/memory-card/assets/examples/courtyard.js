// Call Waiting, part one: The Lower Courtyard. A flooded courtyard, a girl, a cat, and a telephone that will not stop ringing.
import { drift, pushIn, orbit, crane } from './lib/mc-core.js';
import { box, floor, archWall, gable, water, motes, stairs } from './lib/mc-shapes.js';
import { person, animal } from './lib/mc-cast.js';
import { beats } from './lib/mc-story.js';
import { sound } from './lib/mc-sound.js';
import { palm, cypress, bougainvillea, ivy, vines, flowerBed, pottedPlant, bush, lilyPads, balustrade, fountain, pot, awning, cafeTable, sunLounger, rowingBoat, swimRing, beachBall, poolLadder, statue, phoneBox, lighthouse, savePoint } from './lib/mc-props.js';

export const settings = { time: 'noon', console: 'cube', look: { vib: 1.5, shadow: [0.8, 0.9, 1.3] }, seconds: 16, lens: 50, shadowReach: 34 };

export default function scene(s) {
  const W = 0.55;                                                        // W: how deep the courtyard is under
  // the sunk floor: pale tiles with a blue star of darker ones, then the walks around it
  s.add(floor([15, 28], { tex: 'tiles', color: '#7fd0cf', texo: { alt: '#f1ead6', n: 6, vary: 0.2 }, m: 3, at: [0, -W, 2] }));
  const stone = { tex: 'plaster', color: '#efe4cf' }, pale = { tex: 'plaster', color: '#f6f2e8' }, walk = { tex: 'cobble', color: '#d9cbb0', texo: { moss: 0.35 } };
  s.add(box([4.2, 0.95, 26], { ...stone, at: [-9.4, -W, -1], sides: { top: walk } }));
  s.add(box([4.2, 0.95, 26], { ...stone, at: [9.4, -W, -1], sides: { top: walk } }));
  // left: a two-storey arcade
  const bays = [-9.6, -5.6, -1.6, 2.4, 6.4];
  s.add(archWall([24, 4.4, 0.6], { ...stone, at: [-8, 0.4, -1.6], rot: Math.PI / 2, arches: bays.map((x) => ({ x: -x - 1.6, w: 2.7, h: 3.5 })) }));
  s.add(box([4.4, 0.35, 24.4], { ...pale, at: [-9.7, 4.8, -1.6], skip: '' }));
  s.add(box([0.5, 5, 24], { tex: 'plaster', color: '#f0b98a', at: [-11.6, 0.4, -1.6] }));
  s.add(archWall([24, 4, 0.5], { tex: 'plaster', color: '#f2c79c', at: [-9.9, 5.15, -1.6], rot: Math.PI / 2, arches: bays.map((x) => ({ x: -x - 1.6, w: 1.3, h: 2.3, y: 0.7 })) }));
  s.add(gable([25, 1.7, 4.2], { tex: 'roof', at: [-10.6, 9.1, -1.6], rot: Math.PI / 2 }));
  // the far side: a great arch that frames the sea
  s.add(archWall([24, 8.2, 1.2], { ...stone, at: [0, -W, -13.6], arches: [{ x: -6, w: 2.2, h: 4.2, y: 0.9 }, { x: 0, w: 5.4, h: 7 }, { x: 6, w: 2.2, h: 4.2, y: 0.9 }] }));
  s.add(box([24.4, 0.4, 1.7], { ...pale, at: [0, 7.65, -13.6], skip: '' }));
  // right: a warm wall with doors, lower, so the sky comes in
  s.add(archWall([24, 5.4, 0.6], { tex: 'plaster', color: '#f7d3a4', at: [11.2, 0.4, -1.6], rot: -Math.PI / 2, arches: [{ x: -6.5, w: 1.5, h: 2.7 }, { x: 1.5, w: 1.5, h: 2.7 }, { x: 8, w: 1.3, h: 1.5, y: 1.2, round: false }] }));
  s.add(box([0.4, 5.4, 24], { tex: 'plaster', color: '#8a5a44', at: [11.9, 0.4, -1.6] }));
  s.add(box([1.1, 0.22, 24.4], { ...pale, at: [11.2, 5.8, -1.6], skip: '' }));
  // steps down into the water, and the sea beyond the arch
  s.add(stairs([5, 0.95, 1.6], 4, { ...pale, at: [-9.4 + 3, -W, 8.4], rot: Math.PI / 2 }));
  water(s, { size: [260, 220], at: [0, 0, -80], clear: 2.0, color: '#4fd8cf', deep: '#0b6fae', glitter: 0.7 });
  // what grew here since everybody left
  s.add(fountain({ r: 1.7, at: [0, -0.25, -4.6] }));
  s.add(bougainvillea({ w: 4.6, h: 3.4, at: [-7.62, 1.75, -5.6], rot: Math.PI / 2, seed: 2 })); s.add(bougainvillea({ w: 3.6, h: 3, at: [10.85, 2.85, -5.2], rot: -Math.PI / 2, seed: 5 }));
  s.add(ivy({ w: 2.2, h: 4.6, at: [-3.75, 3.0, -12.95], seed: 3 })); s.add(ivy({ w: 2.8, h: 5.4, at: [8.9, 2.2, -12.95], seed: 8 })); s.add(vines({ w: 5, h: 1.6, at: [-7.6, 4.8, 2.2], rot: Math.PI / 2 }));
  for (const [x, z, h, sd] of [[-13.6, -9, 9.5, 1], [13.6, -10, 8.6, 2], [14.2, -3, 10, 3], [13.4, 4, 7.6, 4]]) s.add(palm({ h, at: [x, 0.4, z], seed: sd }));
  for (const z of [-9.8, -8.2]) s.add(cypress({ h: 5.2, at: [10.2, 0.4, z], seed: z })); s.add(lilyPads({ n: 9, at: [-5.4, 0, -9.4], seed: 4, lotus: true })); s.add(lilyPads({ n: 6, at: [5.6, 0, -2.2], seed: 9 }));
  s.add(pottedPlant({ kind: 'geranium', at: [-7.9, 0.4, 4.4] })); s.add(pottedPlant({ kind: 'olive', at: [8.1, 0.4, -4.4], scale: 1.5 })); s.add(pottedPlant({ kind: 'agave', at: [8.0, 0.4, 1.2] })); s.add(pot({ kind: 'amphora', at: [-9.0, 0.4, -5.2] })); s.add(pot({ kind: 'urn', at: [8.0, 0.4, 5.6] }));
  // the last afternoon somebody spent here
  s.add(cafeTable({ at: [9.4, 0.4, -1.6], color: '#e8543f' })); s.add(sunLounger({ at: [9.3, 0.4, 3.4], rot: -Math.PI / 2 })); s.add(awning({ w: 2.6, at: [10.88, 0.9, -8.1], rot: -Math.PI / 2, color: '#2f8f8a' }));
  s.add(rowingBoat({ at: [3.6, 0, -8.4], rot: 0.7, title: 'MARISOL', color: '#2f6fc4' })); s.add(swimRing({ at: [-3.1, 0.02, 2.2] })); s.add(beachBall({ at: [4.3, 0.12, 2.6] })); s.add(poolLadder({ at: [7.35, 0.4, 0.2], rot: -Math.PI / 2 }));
  s.add(statue({ kind: 'cat', at: [-8.0, 0.4, -9.6], rot: 0.5 })); s.add(savePoint({ at: [-9.6, 0.4, 0.4], stage: s }));
  // the strange thing: a phone box, a long way out, standing on the sea. It is ringing.
  s.add(box([1.7, 0.5, 1.7], { tex: 'stone', at: [0.6, -0.42, -34], skip: '' })); s.add(phoneBox({ at: [0.6, 0.08, -34], stage: s, scale: 1.25 })); s.add(lighthouse({ at: [-30, -0.5, -120], h: 15 }));
  motes(s, { kind: 'petals' });
  // behind us: the house the courtyard belongs to
  s.add(box([24, 0.95, 4.4], { ...stone, at: [0, -W, 14.4], sides: { top: walk } })); s.add(archWall([24, 7, 0.6], { tex: 'plaster', color: '#f0c79c', at: [0, 0.4, 16], rot: Math.PI, arches: [-8, -4, 4, 8].map((x) => ({ x, w: 1.4, h: 2.4, y: 0.8 })).concat({ x: 0, w: 1.7, h: 3 }) })); s.add(box([24, 7, 0.3], { tex: 'plaster', color: '#7a5140', at: [0, 0.4, 16.6] }));
  for (const x of [-11.5, 11.5]) s.add(box([0.6, x < 0 ? 7.4 : 6.2, 6], { tex: 'plaster', color: '#f0c79c', at: [x, 0.4, 13.3], skip: '' }));
  // the step they sit on: the top of something that is under water now
  s.add(box([2.6, 0.95, 2.2], { ...stone, at: [-1.5, -W, 5.4], sides: { top: walk } }));
  const juno = person({ name: 'Juno', age: 'teen', hair: 'bob', hairColor: 'black', skin: 'tan', outfit: 'summer', top: { kind: 'tee', color: '#f6f1e4', accent: '#d8483a', print: 'stripes' }, extras: ['headphonesNeck', 'satchel'], voice: 'girl', at: [-1.75, 0.4, 4.42], rot: Math.PI });
  const cat = animal('cat', { name: 'Marble', coat: 'calico', at: [-0.75, 0.4, 4.75], rot: Math.PI });
  s.add(juno); s.add(cat);
  for (const [k, z, x] of [['kohaku', 1.6, 1.2], ['gold', -1, -2.4], ['sanke', 2.4, -4]]) s.add(animal('koi', { coat: k, path: { points: [[x - 1.6, -0.26, z], [x, -0.26, z - 1.5], [x + 1.6, -0.26, z], [x, -0.26, z + 1.5]] } }));
  s.add(animal('gull', { path: { points: [[-16, 11, -34], [6, 13, -44], [22, 10, -30], [4, 12, -20]], do: 'glide' } }));

  s.shot('phone', { from: [-0.5, 1.1, -11], to: [0.6, 1.7, -34], lens: 30, tallLens: 34 });
  s.shot('wide', { from: [1.9, 1.75, 11.4], to: [-0.6, 1.75, -4], lens: 52, tallFrom: [-0.8, 1.8, 11.2], tallTo: [-0.6, 2.0, -4], tallLens: 46 });
  s.shot('pair', { from: [-4.3, 1.15, 2.1], to: [-1.1, 0.98, 4.7], lens: 38, tallFrom: [-3.6, 1.2, 1.4], tallTo: [-1.3, 1.0, 4.7], tallLens: 38 });
  s.shot('marble', { from: [-0.1, 0.75, 3.1], to: [-0.8, 0.66, 4.75], lens: 32 });
  s.shot('high', { from: [9.8, 7.2, 9.5], to: [-3, 0, -4], lens: 50 });
  beats(s, [
    { shot: 'wide', title: 'The Lower Courtyard', sub: 'Late summer', move: 'push-in', fade: true, seconds: 6, do: { Juno: ['sitEdge', { do: 'look', at: 0, at3: [0.6, 1.6, -34] }], Marble: 'sit' } },
    { shot: 'phone', seconds: 4, move: 'push-in' },
    { shot: 'pair', say: [['Juno', 'It started again this morning.'], ['Juno', 'Nobody ever swims out to get it.']], move: 'drift-right', do: { Juno: { do: 'look', at: 3.4, at3: [-0.75, 0.75, 4.75] }, Marble: { do: 'flick', at: 2 } } },
    { shot: 'marble', seconds: 3, move: 'still', do: { Marble: [{ do: 'look', at: 0, at3: [0.6, 1.6, -34] }, { do: 'meow', at: 1.1 }], Juno: { do: 'look', at: 1.4, at3: [0.6, 1.6, -34] } } },
    { shot: 'wide', choice: ['Swim out', 'Let it ring'], pick: 1, seconds: 5, move: 'drift-left', fadeOut: true },
  ], { words: 'menu', theme: 'aqua' });
  sound(s, { space: 'pool' }).ambience('pool').ambience('sea', { gain: 0.6 }).music('water-level', { gain: 0.75 });
  const ring = (t, gain, pan = 0) => { for (const k of [0, 0.4]) for (let i = 0; i < 7; i++) s.sound.cue(t + k + i * 0.045, 'blip', { gain, pitch: i % 2 ? 1.5 : 1.26, pan }); };
  ring(4.4, 0.3); ring(6.6, 0.7); ring(8.4, 0.7); const cuts = s.cuts.map((c) => c.from); ring(cuts[2] + 2.9, 0.25); ring(cuts[4] + 0.6, 0.3); ring(cuts[4] + 3.4, 0.35); s.sound.cue(cuts[3] + 1.15, 'meow');
  // walk in it: swim out, if you like
  s.hero = juno; s.heroOptions = { start: [-1.6, 0.4, 5.6], face: Math.PI };
  const say = (who, text) => s.story.live.say(who, text); let calls = 0, pets = 0;
  s.spots = [
    { at: [0.6, 0, -33.2], r: 2.6, prompt: 'Answer', use: () => { s.sound.live('coin'); say(juno, ['Hello?', '...It is just the sound of the sea.', 'Hello? Is that the shop?', 'It hung up.'][calls++ % 4]); } },
    { at: [-0.75, 0.4, 4.75], r: 1.1, prompt: 'Say hello', use: () => { s.sound.live(pets++ % 2 ? 'purr' : 'meow-happy'); cat.act([{ at: 0, do: 'sit' }, { at: s.t, do: 'slowblink' }]); } },
    { at: [-9.6, 0.4, 0.4], r: 1.5, prompt: 'Save', use: () => { s.sound.live('save'); s.story.live.show('save', { text: 'Saving', doneText: 'Saved. The water is warm.' }); } },
    { at: [3.6, 0, -8.4], r: 2.2, prompt: 'Look', use: () => say(juno, 'The Marisol. She never did float very well.') },
  ];
}
