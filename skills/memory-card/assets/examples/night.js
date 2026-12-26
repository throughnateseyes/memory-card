// Call Waiting, part three: Open All Night. The last shop before the water, two in the morning. So that is who was ringing.
import { drift, pushIn, orbit } from './lib/mc-core.js';
import { box, floor, water, motes } from './lib/mc-shapes.js';
import { person, animal } from './lib/mc-cast.js';
import { beats } from './lib/mc-story.js';
import { sound } from './lib/mc-sound.js';
import { konbini, vendingMachine, phoneBox, streetLamp, powerLine, bicycle, scooter, crates, trafficCone, chainFence, crt, neonSign, house, apartment, bush, pottedPlant, bollard, skyline, tree, bench } from './lib/mc-props.js';

export const settings = { time: 'night', console: 'ps2', look: { vib: 1.7, sat: 1.25, shadow: [0.7, 0.95, 1.35], expo: 0.86, black: 0.05 }, seconds: 16, lens: 50, shadowReach: 30 };

// what is on: the courtyard, at noon, with the phone out on the water
const noon = (g, w, h, t) => {
  const q = g.createLinearGradient(0, 0, 0, h * 0.6); q.addColorStop(0, '#1d6fe0'); q.addColorStop(1, '#cdefff'); g.fillStyle = q; g.fillRect(0, 0, w, h * 0.6); g.fillStyle = '#fff'; for (const [x, y, r] of [[0.2, 0.3, 0.1], [0.3, 0.26, 0.13], [0.42, 0.32, 0.09], [0.8, 0.2, 0.08]]) { g.beginPath(); g.arc(x * w, y * h, r * w, 0, 7); g.fill(); }
  g.fillStyle = '#22b8c8'; g.fillRect(0, h * 0.6, w, h * 0.4); g.fillStyle = 'rgba(255,255,255,.6)'; for (let i = 0; i < 16; i++) g.fillRect(((i * 0.37 + Math.sin(t * 1.2 + i) * 0.03) % 1) * w, h * (0.63 + (i % 8) * 0.045), w * 0.09, Math.max(1, h * 0.01));
  g.fillStyle = '#1f7a5c'; g.fillRect(w * 0.55, h * 0.36, w * 0.11, h * 0.27); g.fillStyle = '#dff6ee'; g.fillRect(w * 0.567, h * 0.41, w * 0.076, h * 0.19);
};

export default function scene(s) {
  s.add(floor([60, 34], { tex: 'asphalt', m: 4, color: '#8a8f9c', at: [0, 0, 2] })); s.add(floor([320, 200], { tex: 'asphalt', m: 9, color: '#6d7488', at: [0, -0.04, -86], grid: 12 })); s.add(box([60, 0.16, 5], { tex: 'concrete', at: [0, 0, 13.5] }));
  s.add(konbini({ title: 'OPEN ALL NIGHT', at: [0, 0, -5.5], stage: s }));
  s.add(vendingMachine({ at: [-6.9, 0, -1.8], stage: s, color: '#2a6fd8', title: 'COLD' })); s.add(vendingMachine({ at: [-8.1, 0, -1.8], stage: s, color: '#e0463c', title: 'HOT' }));
  s.add(phoneBox({ at: [8.4, 0, 1.4], rot: -0.5, stage: s, inUse: true })); s.add(crt({ at: [5.6, 0, 3.4], rot: 0.35, screen: noon, stand: true, stage: s })); s.lamp([5.8, 1.0, 4.4], { color: '#8fdcff', power: 1.8, reach: 5, night: true });
  for (const [x, z] of [[-11.5, 6], [11.5, 6]]) s.add(streetLamp({ kind: 'modern', at: [x, 0, z], stage: s, color: '#ffd9a0' }));
  s.add(scooter({ at: [-3.6, 0, 1.1], rot: 0.5, color: '#f2b233' })); s.add(bicycle({ at: [3.4, 0, -0.4], rot: 0.15 })); s.add(crates({ n: 4, at: [7.2, 0, -2.6] })); s.add(trafficCone({ at: [-5.4, 0, 3.6] })); s.add(bench({ at: [-9.6, 0, -1.4] }));
  s.add(neonSign({ text: 'KARAOKE', vertical: true, color: '#ff4fa8', color2: '#59e0ff', at: [-12.9, 2.6, -7], stage: s }));
  s.add(house({ style: 'japanese-town', at: [-17, 0, -9.5], seed: 4, lit: 0.4 })); s.add(house({ style: 'japanese-town', at: [16.5, 0, -10], seed: 7, lit: 0.3 })); s.add(apartment({ floors: 5, at: [-6, 0, -24], seed: 3, lit: 0.35 })); s.add(apartment({ floors: 7, at: [11, 0, -27], seed: 5, lit: 0.4 }));
  s.add(powerLine({ points: [[-24, 0, 9.4], [-8, 0, 9.4], [8, 0, 9.4], [24, 0, 9.4]] })); s.add(apartment({ floors: 4, at: [27, 0, 9], rot: -1.5, seed: 9, lit: 0.5 })); s.add(vendingMachine({ at: [15.5, 0, 6.6], rot: -1.4, stage: s, color: '#e5a52e', title: 'SODA' })); s.add(tree({ at: [12.6, 0, -3.6], seed: 2 })); for (const x of [-14, 13.6]) s.add(bush({ at: [x, 0, -3.4], seed: x }));
  // it has just stopped raining: a thin sheet of water over the low part of the car park
  water(s, { size: [22, 11], at: [0.5, 0.02, 5.2], clear: 0.6, color: '#26304a', deep: '#0c1226', puddle: true });
  skyline(s, { n: 44, near: 70, far: 140, arc: [-75, 75], h: [12, 48] }); motes(s, { kind: 'fireflies' });
  s.shot('wide', { from: [2.6, 1.5, 12.2], to: [0, 1.9, -6], lens: 50, move: drift(1.0) });
  s.shot('puddle', { from: [-2.6, 0.32, 9.0], to: [2.2, 1.7, -6], lens: 52, move: pushIn(1.2) });
  s.shot('phone', { from: [4.2, 1.5, 6.4], to: [8.2, 1.2, 1.2], lens: 40, move: pushIn(0.8) });
  s.shot('machines', { from: [-4.6, 1.3, 3.6], to: [-7.8, 1.1, -2], lens: 42, move: drift(0.5) });
  const juno = person({ name: 'Juno', age: 'teen', hair: 'bob', hairColor: 'black', skin: 'tan', outfit: 'summer', top: { kind: 'hoodie', color: '#e5a52e' }, extras: ['headphonesNeck', 'satchel'], voice: 'girl', at: [8.31, 0.1, 1.56], rot: Math.PI - 0.5 });
  const cat = animal('cat', { name: 'Marble', coat: 'calico', at: [6.35, 0, 4.9], rot: Math.PI + 0.35 });
  s.add(juno); s.add(cat);
  s.shot('tv', { from: [7.3, 1.0, 7.7], to: [5.9, 0.42, 3.8], lens: 32, tallFrom: [6.8, 0.8, 7.2], tallTo: [5.8, 0.75, 3.6], tallLens: 34 });
  s.shot('glass', { from: [6.2, 1.45, 0.2], to: [8.3, 1.3, 1.35], lens: 36, tallFrom: [5.9, 1.45, 0.1], tallTo: [8.3, 1.25, 1.35], tallLens: 36 });
  beats(s, [
    { shot: 'puddle', title: 'Open All Night', sub: 'Last stop before the water', place: 'corner', fade: true, seconds: 5.5, move: 'push-in', do: { Marble: 'sit', Juno: { do: 'phone', hand: 'left', cordTo: [8.41, 1.06, 1.18] } } },
    { shot: 'phone', seconds: 4, move: 'push-in', do: { Marble: { do: 'flick', at: 1.5 } } },
    { shot: 'glass', say: [['Juno', 'Come on.'], ['Juno', 'Pick up. I know you are there.']], move: 'drift-right' },
    { shot: 'tv', seconds: 5.5, narrate: 'On the television it was still noon.', move: 'push-in', do: { Marble: { do: 'tilt', at: 2.2 } } },
    { shot: 'wide', save: 'Saved. See you tomorrow.', seconds: 5, move: 'pull-back', fadeOut: true },
  ], { words: 'menu', theme: 'night' });
  sound(s, { space: 'open' }).ambience('night').ambience('konbini', { gain: 0.35 }).music('lonely', { gain: 0.75 });
  // what she hears: it rings, far away, and rings
  const ring = (t, gain) => { for (const k of [0, 0.4]) for (let i = 0; i < 7; i++) s.sound.cue(t + k + i * 0.045, 'blip', { gain, pitch: i % 2 ? 1.5 : 1.26, pan: 0.2 }); };
  const c = s.cuts.map((q) => q.from); s.sound.cue(c[1] + 0.6, 'coin'); ring(c[1] + 2.2, 0.2); ring(c[2] + 2.0, 0.25); ring(c[3] + 1.0, 0.3); ring(c[3] + 3.4, 0.3);
  // walk in it
  s.hero = juno; s.heroOptions = { start: [2.2, 0, 6.4], face: Math.PI };
  const say = (who, text) => s.story.live.say(who, text); let cans = 0, calls = 0;
  const buy = () => { s.sound.live('vending'); s.story.live.show('item', { text: ['Melon Soda', 'Hot Corn Soup', 'Something Blue'][cans++ % 3], note: 'It is the last one.', object: 'can' }); };
  s.spots = [
    { at: [-6.9, 0, -1.2], r: 1.1, prompt: 'Buy a drink', use: buy }, { at: [-8.1, 0, -1.2], r: 1.1, prompt: 'Buy a drink', use: buy },
    { at: [8.1, 0, 2.2], r: 1.2, prompt: 'Call', use: () => { s.sound.live('coin'); say(juno, ['It is ringing.', 'Still ringing.', 'Somebody picked up. I could hear the sea.'][Math.min(calls++, 2)]); } },
    { at: [5.8, 0, 4.2], r: 1.2, prompt: 'Watch', use: () => say(juno, 'I know that place.') },
    { at: [6.35, 0, 4.9], r: 0.8, prompt: 'Say hello', use: () => s.sound.live('purr') },
    { at: [0, 0, -1.6], r: 1.4, prompt: 'Go in', use: () => { s.sound.live('shop-chime'); say('Clerk', 'We are open. We are always open.'); } },
  ];
}
