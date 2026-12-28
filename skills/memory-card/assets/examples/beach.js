// Last Swim. The end of a beach day: long shadows, the kiosk pulling its shutter down, a kid called out of the water, and a dog that will not come.
// To make it yours, change these first:
//   WHO     Mum (calls), Kid (one more minute), Dog (waits), Ossie (shuts the kiosk): hair, clothes, breed and names under "who is here". s.hero is who you walk as.
//   THE HOUR  settings.time and settings.sky.at, [where the sun is, how high]. golden with the sun low over the sea is seven in the evening; 'noon' is the middle of the day, 'dusk' the walk home.
//   THE ONE STRANGE THING  a traffic light stands in the sea, and the dog is waiting for it. Swap it for yours (one only) under "the strange thing", with its shot 'light', the last beat and GO.
import { smooth, glow, pushIn, drift } from './lib/mc-core.js';
import { box, floor, archWall, lathe, blob, group, scatter, water, motes } from './lib/mc-shapes.js';
import { sign } from './lib/mc-textures.js';
import { parasol, awning, crates, trafficLight, lighthouse, rowingBoat, farHills } from './lib/mc-props.js';
import { person, animal } from './lib/mc-cast.js';
import { beats } from './lib/mc-story.js';
import { sound } from './lib/mc-sound.js';

export const settings = { title: 'Last Swim', time: 'golden', console: 'pixel', lens: 46, shadowReach: 30, shadowAt: [1, 0, -1], look: { vib: 1.5, shadow: [0.9, 0.8, 1.3], black: 0.03 }, sky: { at: [205, 10], top: '#2a5cb8', mid: '#7f9fd0', low: '#ffb878', amb: 0.42, power: 4 } };

// the sand: dry and nearly flat up the beach, wet from z -3, under the sea from z -6
const hill = (x, z) => (z > -6 ? Math.min(0.75, (z + 6) * 0.075) + 0.05 * Math.sin(x * 0.8 + z * 0.6) * smooth(-4, 2, z) : Math.max(-1.5, (z + 6) * 0.1));
const on = (x, z, y = 0) => [x, hill(x, z) + y, z];
const K = on(5.8, -2), KR = -0.6, kio = (x, y, z) => [K[0] + x * Math.cos(KR) + z * Math.sin(KR), K[1] + y, K[2] - x * Math.sin(KR) + z * Math.cos(KR)];   // the kiosk, and a place measured from its middle
const LIGHT = [-6.5, -0.75, -21], WAIT = on(-4.4, -5.3);

export default function scene(s) {
  /* ---- sand, wet sand, sea ---- */
  s.add(floor([160, 70], { tex: 'sand', color: '#f0d8a8', m: 2.6, at: [0, 0, 5], hills: hill, grid: 1.6 }));
  s.add(floor([160, 4.4], { tex: 'sand', color: '#9a7a5e', m: 2.6, shine: 0.5, at: [0, 0.012, -5.2], hills: (x, z) => hill(x, z) + 0.012, grid: 1.1 }));
  water(s, { size: [420, 300], at: [0, 0, -150], clear: 1.3, color: '#58c9c2', deep: '#1f6f9c', glitter: 1.2 });
  s.add(farHills({ at: [120, -1, -170], w: 190, h: 16 })); s.add(lighthouse({ at: [64, 0.5, -150], h: 12 })); s.add(rowingBoat({ at: [15, 0, -19], rot: 1.1, title: '', color: '#d8553c' }));

  /* ---- the kiosk: not in the library, so a hut of boards with a window, a shutter that comes down and a cone on the roof ---- */
  const wood = { tex: 'wood', color: '#e8e0c8', texo: { paintWorn: '#5fa8a0' } }, lollies = sign('', { bg: '#2f4a48', w: 96, h: 64, draw: (g) => { [['#ff7a5c', 14], ['#ffd45a', 40], ['#8fe0d0', 66]].forEach(([c, x]) => { g.fillStyle = c; g.fillRect(x, 10, 16, 30); g.fillStyle = '#e8d8b0'; g.fillRect(x + 6, 40, 4, 14); }); } });
  s.add(group(archWall([2.7, 2.4, 0.12], { ...wood, at: [0, 0, 0.9], arches: [{ x: 0, w: 1.7, h: 1.12, y: 0.95, round: false }] }), box([2.7, 2.4, 0.1], { ...wood, at: [0, 0, -0.9] }), box([0.1, 2.4, 1.8], { ...wood, at: [-1.3, 0, 0] }), box([0.1, 2.4, 1.8], { ...wood, at: [1.3, 0, 0] }),
    box([2.5, 2.3, 0.04], { color: '#f3e3b8', at: [0, 0, -0.82] }), box([1.0, 0.6, 0.03], { tex: lollies, at: [0.25, 1.25, -0.78] }), box([3.1, 0.12, 2.5], { tex: 'wood', color: '#c9684a', at: [0, 2.4, 0.1], skip: '' }), box([2.0, 0.06, 0.34], { tex: 'wood', color: '#b98a58', at: [0, 0.9, 1.05], skip: '' }),
    lathe([[0.03, 0], [0.34, 0.85]], { color: '#d9a35a', at: [0.7, 2.5, -0.2], sides: 8 }), blob(0.4, { color: '#f6b2c0', at: [0.7, 3.42, -0.2], squash: [1, 0.9, 1], rough: 0.2 }), awning({ w: 2.7, d: 0.9, y: 2.36, drop: 0.4, at: [0, 0, 0.97], color: '#e8583c' }), { at: K, rot: KR }));
  s.add(crates({ n: 2, at: kio(2.2, 0, 0.3), rot: KR + 0.3 }));
  const blind = box([1.72, 1.14, 0.05], { tex: 'metal', color: '#cfd6cc', at: [0, 0, 0.93] }), blinds = group(blind, { at: K, rot: KR });
  let SHUT = 1e9, GO = 1e9, pressed = false;                                               // when the shutter comes down and when the light changes: set from the cuts, below
  const shut = (t) => (s.mode === 'play' ? 0 : smooth(SHUT, SHUT + 1.1, t) * (1 - smooth(s.duration - 0.05, s.duration, t)));
  s.add(blinds, (t) => { const k = Math.max(0.03, shut(t)); blind.scale.y = k; blind.position.y = 2.07 - 1.14 * k; }, { moves: true });
  s.bulb(kio(0, 1.7, 0.2), { color: '#ffd9a0', power: 1.1, reach: 3.2, level: (t) => 1 - smooth(SHUT + 1.25, SHUT + 1.33, t) * (s.mode === 'play' ? 0 : 1) });

  /* ---- what the day left behind ---- */
  const towel = (c, c2) => sign('', { bg: c, w: 64, h: 128, draw: (g) => { g.fillStyle = c2; for (let i = 0; i < 4; i++) g.fillRect(0, 12 + i * 32, 64, 12); } });
  s.add(box([0.95, 0.025, 1.8], { tex: towel('#f4efe2', '#3f8fc0'), at: on(-1.7, 2.7, 0.01), rot: 0.35 }), null, { solid: false }); s.add(box([0.9, 0.03, 1.5], { tex: towel('#f2b84a', '#e8583c'), at: on(-0.5, 2.9, 0.01), rot: -0.2 }), null, { solid: false });
  s.add(parasol({ at: on(-3.6, 1.2), r: 1.3, color: '#e8583c' }));
  // a bucket half under the sand, its spade, and what was built with them
  s.add(group(lathe([[0.001, 0], [0.17, 0], [0.24, 0.4], [0.215, 0.4], [0.15, 0.1], [0.001, 0.1]], { color: '#d8483c', sides: 9 }), { at: on(1.75, 1.7, -0.12), rot: [0.1, 0.4, -0.4] })); s.add(box([0.06, 0.03, 0.5], { color: '#3f8fc0', at: on(1.2, 1.9, 0.01), rot: 0.7 }));
  for (const [x, z, k] of [[2.9, 2.7, 1], [2.45, 3.0, 0.7], [3.2, 3.15, 0.6]]) s.add(lathe([[0.26 * k, 0], [0.2 * k, 0.3 * k], [0.1 * k, 0.33 * k], [0.02, 0.5 * k]], { tex: 'sand', color: '#d2ad74', at: on(x, z, -0.02), sides: 7 }));
  // their feet, down to the water and back
  s.add(scatter(box([0.08, 0.01, 0.17], { color: '#c4a473' }), Array.from({ length: 24 }, (_, i) => { const z = 2.4 - i * 0.29, x = 0.2 + i * 0.012 + 0.3 * Math.sin(i * 0.22) + (i % 2 ? 0.1 : -0.1); return { at: on(x, z, 0.004), rot: 0.15 }; }), { shadow: false }));

  /* ---- the strange thing: a traffic light, out in the sea. It is red, so the dog waits ---- */
  const lights = trafficLight({ at: LIGHT, scale: 1.5, rot: 0.2 }), [red, amber, green] = lights.children.filter((c) => c.userData.nobake);
  lights.tick = (t) => { const go = s.mode === 'play' ? pressed : t >= GO; red.visible = !go; amber.visible = false; green.visible = go; };
  s.add(lights);

  /* ---- who is here ---- */
  const mum = person({ name: 'Mum', hair: 'bun', hairColor: 'chestnut', skin: 'warm', outfit: 'sundress', top: { kind: 'sundress', color: '#f2ecd8', accent: '#e8583c' }, shoes: 'barefoot', extras: ['strawHat'], at: on(0.4, -4.4), rot: Math.PI, play: { at: on(1.9, 2.2), rot: 2.6, act: [{ at: 0, do: 'idle' }, { at: 4, do: 'wave' }], loop: 10 } });
  const kid = person({ name: 'Kid', age: 'kid', hair: 'mop', hairColor: 'black', skin: 'tan', outfit: 'swim', bottom: { kind: 'swim', color: '#e8583c' }, at: [-1.2, 0, -11.4], rot: 0 });
  const dog = animal('dog', { name: 'Dog', breed: 'retriever', collar: '#3f8fc0', at: WAIT, rot: Math.PI, play: { at: WAIT, act: [{ at: 0, do: 'sit', face: LIGHT }, { at: 5, do: 'tilt' }], loop: 9 } });
  const ossie = person({ name: 'Ossie', age: 'elder', build: 'round', hair: 'receding', hairColor: 'white', skin: 'tan', top: { kind: 'shirt', color: '#f4efe2' }, bottom: { kind: 'shorts', color: '#4f7f8a' }, shoes: 'sandals', at: kio(0.3, 0, 1.75), rot: KR + Math.PI, play: { at: kio(-1.9, 0, 1.4), rot: KR + 0.4, act: [{ at: 0, do: 'idle' }], loop: 8 } });
  s.add(mum); s.add(kid); s.add(dog); s.add(ossie);
  mum.hold(box([0.3, 0.42, 0.06], { tex: towel('#f4efe2', '#e8583c') }), { hand: 'left', shift: [0, -0.2, 0] });
  for (const [k, p] of [[0, [[-30, 9, -40], [-6, 12, -52], [20, 8, -38], [-4, 7, -26]]], [0.5, [[8, 14, -60], [30, 11, -44], [12, 9, -30], [-10, 12, -48]]]]) s.add(animal('gull', { path: { points: p, do: 'glide', offset: k } }));
  motes(s, { kind: 'pollen', n: 40 });

  /* ---- cameras ---- */
  s.shot('wide', { from: [0.8, 2.2, 6.2], to: [0.2, 1.15, -6], lens: 46, tallFrom: [-0.4, 2.4, 7.2], tallTo: [-1.4, 1.1, -6], tallLens: 50 });
  s.shot('kid', { from: [-3.4, 0.6, -13.3], to: [0.4, 0.62, -8.1], lens: 36, tallFrom: [-2.7, 0.6, -14.3], tallTo: [0.9, 0.85, -5], tallLens: 44 });
  s.shot('light', { from: [-3.3, 0.85, -2.7], to: [-5.7, 1.4, -21], lens: 34, tallFrom: [-3.7, 0.9, -2.3], tallTo: [-5.8, 1.9, -21], tallLens: 36 });
  s.shot('kiosk', { from: kio(-2.1, 1.3, 4.6), to: kio(0.1, 1.45, 0.6), lens: 40, tallFrom: kio(-1.6, 1.35, 5), tallTo: kio(0.1, 1.5, 0.6), tallLens: 42 });
  s.shot('leave', { from: [1.2, 1.7, 2.4], to: [-1.8, 0.85, -6], lens: 42, tallFrom: [0.9, 1.8, 2.8], tallTo: [-0.85, 1.1, -6], tallLens: 50 });

  /* ---- what happens: she calls, he comes out, the kiosk shuts, and the dog waits for green ---- */
  const HANDLE = kio(0, 1.9, 1.0);
  const film = beats(s, [
    { shot: 'wide', seconds: 3, move: pushIn(0.4), do: { Kid: { do: 'tread', face: [-3.4, 0, -13.8] }, Mum: { do: 'wave', at: 0.4 }, Dog: { do: 'sit', face: LIGHT }, Ossie: 'idle' } },
    { shot: 'kid', seconds: 2.6, move: 'still', do: { Mum: { do: 'wave' }, Kid: [{ do: 'mood', mood: 'happy' }, { do: 'shake', at: 0.4 }, { do: 'swim', at: 1.6, to: [-0.6, 0, -8.8], speed: 1.3, then: 'idle' }] } },
    { shot: 'light', seconds: 2.6, move: pushIn(0.2), do: { Dog: [{ do: 'flick', at: 0.6 }, { do: 'tilt', at: 1.3 }] } },
    { shot: 'kiosk', seconds: 2.4, move: 'still', do: { Ossie: [{ do: 'reach', at: 0.1, at3: HANDLE, for: 1.6 }, { do: 'walk', at: 1.75, to: kio(-2.2, 0, 1.2) }], Kid: ['walk', { to: on(0.1, -4.9), by: 2.2 }] } },
    { shot: 'leave', seconds: 3.4, move: drift(0.2), do: { Mum: ['walk', { to: on(1.4, -1.2), speed: 0.9 }], Kid: ['walk', { to: on(0.7, -1.7), speed: 0.9 }], Dog: [{ do: 'wag', at: 0.9 }, { do: 'run', at: 1.2, to: on(-0.5, -1.5), by: 2.9, then: 'idle' }, { do: 'wag', at: 2.95 }] } },
  ]);
  s.bulb([1.3, 1.9, 1.0], { color: '#ffc890', power: 0.6, reach: 4.5, level: (t) => (t >= film.when('leave') ? 1 : 0) });        // sun off the sand and back up onto their faces
  SHUT = film.when('kiosk+0.4'); GO = film.when('leave+0.8');

  /* ---- sound ---- */
  sound(s, { space: 'open' }).ambience('sea').music('credits', { gain: 0.7 }).steps(mum, 'sand', { gain: 0.7 }).steps(kid, 'sand', { gain: 0.6 })
    .cue('wide+2.2', 'gull', { gain: 0.5, pan: -0.5 }).cue('kid+1.1', 'splash-small', { gain: 0.7 }).cue('light+0.4', 'whistle', { gain: 0.5, pan: 0.5 })
    .cue('kiosk+0.4', 'slide-door', { gain: 0.8, pan: 0.3 }).cue('kiosk+1.6', 'lights-off', { gain: 0.7, pan: 0.3 }).cue('leave+1.3', 'bark', { gain: 0.7, pan: -0.4 });
  const walkSign = (t, gain) => { for (let i = 0; i < 6; i++) s.sound.cue(t + i * 0.13, 'blip', { gain, pitch: 1.6, pan: -0.4 }); };       // the light says go, the way they do
  walkSign(GO, 0.5);

  /* ---- walk in it ---- */
  s.hero = kid; s.heroOptions = { start: on(0.6, -2.5), face: Math.PI };
  const show = (text, note) => s.story.live.show('item', { text, note }); let lollies2 = 0;
  s.spots = [
    { at: on(-4.4, -4.6), r: 1.3, prompt: 'Call', do: 'wave', use: () => { s.sound.live(pressed ? 'bark' : 'tail-wag'); dog.act([{ at: 0, do: 'sit', face: LIGHT }, { at: s.t, do: pressed ? 'wag' : 'tilt' }]); } },
    { at: [LIGHT[0], 0, LIGHT[2] + 1], r: 2.4, prompt: 'Press the button', do: 'reach', use: () => { pressed = !pressed; s.sound.live('menu-confirm'); } },
    { at: kio(0, 0, 1.7), r: 1.3, prompt: 'Knock', use: () => { s.sound.live('shop-chime'); show(['Lemon Lolly', 'Nothing', 'A Wooden Stick'][lollies2++ % 3], 'It was the last one.'); } },
    { at: on(1.75, 1.8), r: 1.1, prompt: 'Dig', do: 'pickup', use: () => { s.sound.live('item-get'); show('A Shell', 'Still warm.'); } },
  ];
}
