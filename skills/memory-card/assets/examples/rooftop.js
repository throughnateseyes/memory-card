// Call Waiting, part two: The Upper Town. Rooftops at the end of the day, in a city that stands in the same sea. You can hear it from up here.
import { drift, pushIn, orbit, pan } from './lib/mc-core.js';
import { box, water, motes } from './lib/mc-shapes.js';
import { person, animal } from './lib/mc-cast.js';
import { beats } from './lib/mc-story.js';
import { sound } from './lib/mc-sound.js';
import { rooftop, skyline, apartment, billboard, waterTank, aircon, vent, antenna, dish, clothesLine, stairHut, railing, pottedPlant, blimp, hotAirBalloon, windTurbine, pinwheels, bench, boombox, phoneBox, powerLine, sunflowers } from './lib/mc-props.js';

export const settings = { time: 'golden', console: 'pixel', look: { vib: 1.45, shadow: [0.98, 0.8, 1.25], punch: 0.55 }, seconds: 16, lens: 50, shadowReach: 40 };

export default function scene(s) {
  const SEA = -17;
  s.add(rooftop({ w: 13, d: 10, under: 18, at: [0, 0, 0], seed: 3 }));                // ours
  // what makes it somebody's
  s.add(bench({ at: [3.4, 0, -2.9], rot: Math.PI })); s.add(boombox({ at: [2.3, 0, -3.0], rot: 2.7 })); s.add(sunflowers({ n: 6, r: 0.6, at: [5.5, 0, 3.6], seed: 2 })); s.add(pinwheels({ n: 5, at: [4.4, 0, -4.4] }));
  // the neighbours, each a little lower or higher
  const roofs = [[-15, -4.5, -9, 10, 9], [13.5, -3, -11, 9, 9], [1, -7.5, -19, 12, 9], [-19, 1.5, 6, 9, 10], [19, 2.5, 3, 9, 11], [-9, -9, -31, 11, 9], [15, -6, -29, 10, 10]];
  roofs.forEach(([x, y, z, w, d], i) => { s.add(rooftop({ w, d, under: y - SEA + 1, at: [x, y, z], seed: 20 + i })); });
  s.add(billboard({ w: 6, h: 3.4, y: 2.2, title: 'BLUE HOUR', at: [13.5, -3, -13.4], rot: -0.25 }));
  for (const [x, z, sd] of [[-26, -42, 1], [6, -46, 2], [30, -40, 3]]) s.add(apartment({ floors: 6, at: [x, SEA, z], seed: sd, rot: sd * 0.2 }));
  skyline(s, { n: 80, near: 80, far: 190, arc: [-85, 85], h: [20, 78], at: [0, SEA, 0], sink: 2 });
  water(s, { size: [600, 600], at: [0, SEA, -120], clear: 3, color: '#f0a878', deep: '#35548c' });
  // the phone box, down on the water between the buildings
  s.add(box([2, 0.6, 2], { tex: 'stone', at: [-7.6, SEA - 0.4, -19], skip: '' })); s.add(phoneBox({ at: [-7.6, SEA + 0.2, -19], stage: s, scale: 1.7 }));
  s.add(blimp({ at: [-14, 17, -58], title: 'SUMMER', drift: 6 })); s.add(hotAirBalloon({ at: [24, 9, -66] })); for (const x of [-52, -38, 56]) s.add(windTurbine({ at: [x, SEA, -130] }));
  s.add(powerLine({ points: [[-19, 5, 2], [-8, 3, -8], [1, -2, -17]], h: 3 }));
  s.lamp([-7.6, SEA + 3, -17.4], { color: '#b8fff0', power: 1.1, reach: 7 }); motes(s, { kind: 'dust' });
  s.shot('wide', { from: [-5.2, 2.3, 7.6], to: [2.2, 1.0, -12], lens: 46, move: drift(1.2) });
  s.shot('edge', { from: [0.6, 1.7, -2.6], to: [-5, -1.5, -24], lens: 48, move: pushIn(0.7) });
  s.shot('down', { from: [-5.6, 1.9, -5.7], to: [-7.7, -13.8, -20], lens: 36, move: pushIn(1.2) });
  s.shot('sky', { from: [0, 1.0, 4.6], to: [-3, 7.5, -30], lens: 52, move: drift(-0.8) });
  const juno = person({ name: 'Juno', age: 'teen', hair: 'bob', hairColor: 'black', skin: 'tan', outfit: 'summer', top: { kind: 'tee', color: '#f6f1e4', accent: '#d8483a', print: 'stripes' }, extras: ['headphonesNeck', 'satchel'], voice: 'girl', at: [0.2, 0, 0.4], rot: Math.PI });
  const cat = animal('cat', { name: 'Marble', coat: 'calico', at: [1.15, 0, -4.0], rot: Math.PI });
  s.add(juno); s.add(cat);
  for (const [r, y, z] of [[9, 6, -24], [13, 9, -34]]) s.add(animal('gull', { path: { points: [[-r, y, z], [0, y + 2, z - r * 0.6], [r, y, z], [0, y - 1, z + r * 0.6]], do: 'glide' } }));
  s.shot('over', { from: [1.9, 1.9, -0.5], to: [-1.0, 0.35, -9], lens: 46, tallFrom: [1.0, 1.75, -1.1], tallTo: [-0.3, 0.9, -8], tallLens: 46 });
  s.shot('face', { from: [2.75, 0.62, -4.4], to: [0.5, 0.74, -4.1], lens: 46, tallFrom: [2.3, 0.5, -4.35], tallTo: [0.35, 0.86, -4.1], tallLens: 50 });
  beats(s, [
    { shot: 'wide', title: 'The Upper Town', sub: 'The same evening', fade: true, seconds: 6, move: 'drift-right', do: { Juno: { do: 'walk', at: 0.6, to: [0.2, 0, -4.15], face: Math.PI }, Marble: 'sit' } },
    { shot: 'down', seconds: 4, move: 'push-in' },
    { shot: 'over', say: [['Juno', 'You can hear it from up here.'], ['Juno', 'Somebody must really miss us.']], move: 'push-in', do: { Juno: { do: 'look', at: 0, at3: [-7.6, -14, -19] }, Marble: { do: 'flick', at: 2.4 } } },
    { shot: 'face', seconds: 3.4, move: 'still', do: { Juno: { do: 'look', at: 0.5, at3: [1.15, 0.3, -4.0] }, Marble: [{ do: 'look', at: 0.4, at3: [0.2, 1.3, -4.15] }, { do: 'meow', at: 0.9 }] } },
    { shot: 'sky', item: 'One Coin', note: 'For the telephone.', seconds: 6, move: 'crane-up', fadeOut: true },
  ], { words: 'menu', theme: 'orange-plastic' });
  sound(s, { space: 'open' }).ambience('rooftop').music('rooftop', { gain: 0.7 }).steps(juno, 'stone', { gain: 0.7 });
  const ring = (t, gain, pan = 0) => { for (const k of [0, 0.4]) for (let i = 0; i < 7; i++) s.sound.cue(t + k + i * 0.045, 'blip', { gain, pitch: i % 2 ? 1.5 : 1.26, pan }); };
  const c = s.cuts.map((q) => q.from); ring(3.8, 0.2, -0.5); ring(c[1] + 0.5, 0.6); ring(c[1] + 2.5, 0.6); ring(c[2] + 3.2, 0.2, -0.4); s.sound.cue(c[3] + 0.95, 'meow');
  // walk in it
  s.hero = juno; s.heroOptions = { start: [0.2, 0, -3.4], face: Math.PI };
  const say = (who, text) => s.story.live.say(who, text); let found = false;
  s.spots = [
    { at: [1.15, 0, -4.0], r: 1.1, prompt: 'Say hello', use: () => { s.sound.live('meow'); if (!found) { found = true; s.sound.live('item-get'); s.story.live.show('item', { text: 'One Coin', note: 'For the telephone.', object: 'coin' }); } else say(juno, 'You were sitting on it, weren\'t you.'); } },
    { at: [2.3, 0, -3.0], r: 1.0, prompt: 'Turn the dial', use: () => { s.sound.live('menu-move'); say(juno, 'Static. And then, very quietly, the sea.'); } },
    { at: [-5.8, 0, -4.4], r: 1.3, prompt: 'Look down', use: () => say(juno, 'There it is. Still ringing.') },
  ];
}
