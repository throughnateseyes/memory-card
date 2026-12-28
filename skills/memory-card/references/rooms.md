# Three rooms to copy

Whole scene files: a teenager's bedroom in 2001, a kitchen at breakfast, a living room at night. Copy one and change whose room it is. Look first whether a finished example is nearer (`node <skill>/scripts/new.mjs --list`): an example also has people, a story and sound. How `room()` works, its light and where the camera goes: [home.md](home.md). Every prop used here: `node <skill>/scripts/find.mjs NAME`, or [props.md](props.md).

**A teenager's bedroom, 2001.**

```js
import { room, rug, bed, desk, chair, computer, tableLamp, lavaLamp, stringLights, poster, shelf, drawers, tv, gameConsole, beanBag, stereo, cdStack, guitar, skateboard, shoes, laundry, backpack } from './lib/mc-props.js';
import { drift, pushIn } from './lib/mc-core.js';
export const settings = { title: 'Saturday, 2001', time: 'golden', console: 'pixel', seconds: 12, lens: 58 };
export default function scene(s) {
  const r = room({ stage: s, size: [4.4, 4], wall: '#6f9fb8', paper: 'stars', floor: 'carpet', floorColor: '#7a6a94', view: 'street', up: 2.8,
    windows: [{ wall: 'back', x: 0.55, w: 1.5, h: 1.2, dress: 'curtains', color: '#e8a03c' }], doors: [{ wall: 'right', x: 1.2 }] });
  s.add(r); s.add(rug({ at: [0.1, 0, 0.5], size: [1.7, 1.7], kind: 'blobs', round: true }));
  s.add(r.against('left', 0.55, bed({ color: '#3a62b0', pattern: 'stripe', made: 0.1 })));
  const d = desk({ w: 1.5, at: [0.75, 0, -1.62] }); s.add(d);
  s.add(computer({ stage: s, show: 'stars', at: [0.7, d.top, -1.62], tower: false })); s.add(tableLamp({ stage: s, kind: 'desk', on: true, at: [0.16, d.top, -1.6], rot: 0.5 }));
  s.add(lavaLamp({ stage: s, at: [1.33, d.top, -1.68] })); s.add(chair({ kind: 'office', at: [0.65, 0, -0.75], rot: 2.7 }));
  const c = r.against('back', -1.55, drawers({ w: 0.75, rows: 4, open: 2 })); s.add(c); s.add(tv({ stage: s, show: 'drive', stand: false, w: 0.62, at: [-1.55, c.top, -1.72], rot: 0.35 }));
  s.add(stereo({ at: [1.95, 0, 0.05], rot: -1.57 })); s.add(gameConsole({ at: [-0.2, 0.015, -0.05], rot: 0.4 })); s.add(beanBag({ at: [0.2, 0, 0.95], rot: -2.7, color: '#d8a03c' }));
  s.add(poster({ art: 'planet', ...r.on('left', 0.9, 1.65) })); s.add(poster({ art: 'skate', ...r.on('left', 0.2, 1.7) })); s.add(poster({ art: 'chrome', ...r.on('back', -1.3, 1.7) })); s.add(poster({ art: 'robot', ...r.on('right', -0.6, 1.7) }));
  s.add(stringLights({ stage: s, from: [-2.17, 2.35, 1.9], to: [-2.17, 2.35, -1.95], swags: 3, n: 21, colors: ['#ffd98a', '#ff8ac0', '#8ad8ff'] }));
  s.add(shelf({ w: 1, ...r.on('left', -0.75, 1.5) })); s.add(cdStack({ at: [1.05, 0, 0.95] })); s.add(guitar({ at: [-1.02, 0, -1.72], rot: 0.2 }));
  s.add(skateboard({ at: [0.5, 0, 1.5], rot: 0.5 })); s.add(shoes({ at: [-0.5, 0, 1.4], rot: 2.2 })); s.add(backpack({ at: [1.85, 0, -0.75], rot: -1.2 })); s.add(laundry({ basket: false, at: [-0.95, 0, -0.6] }));
  s.shot('wide', { from: [1.5, 1.7, 1.75], to: [-0.4, 0.75, -0.9], lens: 70, move: drift(0.4) }); s.shot('desk', { from: [-0.75, 1.25, 0.55], to: [0.8, 0.9, -1.7], lens: 50, move: pushIn(0.3) });
  s.shot('dolls house', { from: [3.4, 4.4, 5.6], to: [0, 0.6, 0], lens: 38, move: drift(0.6) });
}
```

**A kitchen at breakfast.**

```js
import { room, kitchen, table, chair, breakfast, pendant, wallClock, framed, houseplant, fruitBowl, rug, wasteBin, shoes } from './lib/mc-props.js';
import { drift, pushIn } from './lib/mc-core.js';
export const settings = { title: 'Breakfast', time: 'morning', console: 'pixel', seconds: 12, lens: 56 };
export default function scene(s) {
  const r = room({ stage: s, size: [4.6, 3.8], wall: '#f2d68a', dado: '#f4ecd8', floor: 'tiles', floorColor: '#d8694a', floorColor2: '#f0e2c4', view: 'garden',
    windows: [{ wall: 'left', x: 0.2, w: 1.7, h: 1.2, dress: 'curtains', color: '#d8553c', pattern: 'check' }, { wall: 'back', x: -0.62, w: 1.15, h: 0.75, y: 1.52, dress: 'none', kind: 'sash' }], doors: [{ wall: 'right', x: 0.9, kind: 'glass' }] });
  s.add(r); s.add(r.against('back', 0.45, kitchen({ stage: s, run: 'counter sink drawers cooker counter fridge', over: 'none none none hood cupboard', color: '#5f9a94' })));
  const t = table({ kind: 'round', w: 1.15, at: [-0.7, 0, 0.45], color: 'pine' }); s.add(t); s.add(breakfast({ at: [-0.7, t.top, 0.45], rot: 0.4 }));
  for (const [x, z, a] of [[-1.5, 0.3, 1.7], [0.12, 0.75, -1.9], [-0.55, 1.32, 3.3]]) s.add(chair({ at: [x, 0, z], rot: a, color: '#e8e0cc', seat: '#d8553c' }));
  s.add(pendant({ stage: s, ...r.on('ceiling', -0.7, 0.45), drop: 0.75, color: '#3f7f86' })); s.add(wallClock({ stage: s, time: '7:50', ...r.on('right', -0.35, 1.9) }));
  s.add(framed({ art: 'vase', ...r.on('right', -1.15, 1.6) })); s.add(houseplant({ kind: 'trailing', at: [-2.18, 0.9, -0.55] })); s.add(houseplant({ kind: 'monstera', at: [-1.85, 0, 1.4] }));
  s.add(fruitBowl({ at: [-1.55, 0.92, -1.6] })); s.add(rug({ kind: 'stripe', size: [1.3, 0.7], at: [0.1, 0, -0.75] })); s.add(wasteBin({ at: [2.05, 0, -0.75], color: '#d8553c' })); s.add(shoes({ kind: 'boots', at: [2.0, 0, 0.1], rot: -1.6 }));
  s.shot('wide', { from: [1.65, 1.6, 1.6], to: [-0.6, 0.9, -0.8], lens: 72, move: drift(0.4) }); s.shot('table', { from: [0.45, 1.45, 1.6], to: [-0.85, 0.75, 0.2], lens: 46, move: pushIn(0.3) });
  s.shot('dolls house', { from: [3.2, 4.1, 5.6], to: [0, 0.6, 0], lens: 38, move: drift(0.6) });
}
```

**A living room at night.**

```js
import { room, sofa, armchair, table, rug, fireplace, tv, floorLamp, tableLamp, bookcase, houseplant, framed, wallMirror, mug, bookPile, candle, teddy } from './lib/mc-props.js';
import { drift, pushIn } from './lib/mc-core.js';
export const settings = { title: 'Late', time: 'night', console: 'pixel', seconds: 12, lens: 56 };
export default function scene(s) {
  const r = room({ stage: s, size: [5.2, 4.4], wall: '#4f7f70', dado: '#e8dcc0', floor: 'wood', floorColor: '#8a5230', beams: 3, view: 'snow',
    windows: [{ wall: 'right', x: -0.2, w: 1.7, h: 1.35, dress: 'curtains', color: '#b8443c', long: true }], doors: [{ wall: 'left', x: -1.4 }] });
  s.add(r); s.add(rug({ size: [2.4, 1.6], at: [0, 0, -0.1] }));
  const f = r.against('back', 0, fireplace({ stage: s, kind: 'brick' })); s.add(f); s.add(wallMirror({ round: true, w: 0.6, at: [0, 1.75, f.position.z + 0.22] }));
  s.add(candle({ stage: s, n: 3, at: [-0.55, f.top, f.position.z + 0.27] })); s.add(framed({ art: 'cat', w: 0.24, h: 0.3, at: [0.5, f.top + 0.15, f.position.z + 0.24], rot: 0 }));
  s.add(r.against('back', -1.65, bookcase({ w: 1, h: 2 }))); s.add(tv({ stage: s, show: 'aquarium', at: [1.75, 0, -1.7], rot: -0.5 }));
  s.add(sofa({ at: [-0.3, 0, 1.35], rot: Math.PI, color: '#c8803c', throw: '#e8d8b0' })); s.add(armchair({ at: [-1.75, 0, -0.25], rot: 1.15, color: '#3f5f8a' }));
  const t = table({ kind: 'coffee', at: [0, 0, 0.05], color: 'walnut' }); s.add(t); s.add(mug({ at: [0.3, t.top, 0.1] })); s.add(bookPile({ n: 3, at: [-0.25, t.top, 0], rot: 0.4 }));
  s.add(floorLamp({ stage: s, at: [-2.25, 0, -0.85] })); const q = table({ kind: 'side', at: [-1.75, 0, 1.5] }); s.add(q); s.add(tableLamp({ stage: s, at: [-1.75, q.top, 1.5] }));
  s.add(houseplant({ at: [2.15, 0, 0.95] })); s.add(framed({ art: 'hills', w: 0.8, h: 0.6, ...r.on('left', 0.35, 1.65) })); s.add(teddy({ at: [-1.72, 0.5, -0.22], rot: 1.15 }));
  s.shot('wide', { from: [1.9, 1.7, 1.85], to: [-0.75, 0.75, -1.1], lens: 70, move: drift(0.4) }); s.shot('fire', { from: [0.35, 1.05, 1.0], to: [0, 0.8, -2], lens: 52, move: pushIn(0.4) });
  s.shot('dolls house', { from: [3.6, 4.4, 6.4], to: [0, 0.6, 0], lens: 38, move: drift(0.6) });
}
```

