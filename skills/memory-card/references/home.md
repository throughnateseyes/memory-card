# Inside: rooms and what is in them

One call builds a room you can walk about in and lights it for the hour. The rest is furniture, and the things that make it somebody's. All of it comes from `mc-props.js` with the other props. Metres; a sofa is 2 m wide.

```js
import { room, sofa, floorLamp, framed } from './lib/mc-props.js';
const r = room({ stage: s, size: [4.6, 4], wall: '#ead9b6', view: 'garden', windows: [{ wall: 'back' }] });
s.add(r);
s.add(r.against('left', 0, sofa({ color: '#b5533c' })));       // its back to the left wall, 0 m from the wall's middle
s.add(framed({ art: 'hills', ...r.on('back', 1.5, 1.6) }));     // hung on the back wall, 1.5 m right of the middle, 1.6 m up
s.add(floorLamp({ stage: s, at: [1.9, 0, -1.6] }));             // lights the room after dark
```

Every prop takes `at`, `rot` (turn in radians; 0 faces +z, towards the usual camera), `scale` and, where it has parts to vary, `seed`. `s.add` it, or put it in a group. Anything with a top has `.top`, its height: `computer({ at: [0.7, desk.top, -1.6] })`. Every picture and screen is free of writing.

## The room

`room({ stage: s, ... })`. The floor is at y 0 and the middle of the room at `at`. Walls are `back` (-z), `front` (+z), `left`, `right`.

| Option | What it does |
|---|---|
| `size: [w, d]`, `height` | 4.6 by 4, 2.6 high. Real rooms are small: a bedroom is 3.5 to 4.5 across |
| `wall`, `paper`, `wall2` | colour, pattern, second colour. Papers: plain stripe flowers dots stars check damask planks clouds brick |
| `walls: { left: { wall, paper, wall2, dado } }` | one wall different from the rest |
| `dado`, `dadoH` | the lower part of the wall: a colour (planks), or `{ color, paper, color2 }`. 0.95 high |
| `floor`, `floorColor`, `floorColor2` | wood carpet tiles lino stone. The second colour is for tiles and lino |
| `ceiling`, `trim`, `crown`, `skirting`, `beams`, `beamColor` | colours; `crown: false` and `skirting: false` leave them off; `beams: 3` puts three across |
| `windows: [{ wall, x, w, h, y, kind, dress, color, pattern, color2 }]` | `x` is metres right of the wall's middle as you face it, `y` the sill (0.9). Kinds: casement sash plain grid. Dress: curtains blinds roller both net none. `shut: 0..1` draws curtains, `down: 0..1` lowers blinds, `long: true` hangs to the floor. `windows: []` for none |
| `doors: [{ wall, x, w, h, open, kind, color, hinge }]` | kinds: panel glass arch. `open: 0..1` swings it, with a dim hall behind |
| `view`, `up` | what is outside: garden street city sea snow night, or 'none' if you built your own. `up: 2.8` puts the room upstairs |
| `open` | walls to leave off: `'front'`, `['front', 'right']`, or `'top'` for no ceiling |
| `light`, `sun`, `shafts` | see below |

`r.on(wall, x, y)` gives `{ at, rot }` for a spot on a wall. `r.on('ceiling', x, z)` and `r.on('floor', x, z)` too. `r.against(wall, x, thing, gap)` stands a thing with its back to a wall and returns it.

## Light

The room does this by itself, for every hour:

- It turns the sun to look in at the biggest window, so window shapes fall on the floor. `sun: 'left'` picks the wall. Your own `sky: { at }` in the settings wins. `sun: false` leaves the sun alone.
- It adds a soft fill in the middle and a little sky colour at each window. `light: 1.3` lifts both, `light: 0.7` is gloomier.
- It draws faint sunbeams. `shafts: false` stops them.

Lamps in the props light the room after dark (`on: 'night'`). `on: true` burns by day too, `on: false` never. `power: 1.5` makes one stronger, `power: 0` makes it glow without lighting anything, and `light: '#8ad8ff'` changes the colour it throws. Give them `stage: s`.

| Hour | What you get | What helps |
|---|---|---|
| morning, noon | bright and even, sharp window light on the floor | pale walls; lamps off |
| golden | orange light a long way in | the best one for a bedroom. One small lamp with `on: true` |
| dusk | purple room, warm lamps | two lamps, far apart |
| night | dark, blue at the window | two or three lamps and a TV or a fire. Leave a corner dark |
| overcast | soft and grey, no beams | strong colours in the cloth |

Too dark somewhere: add a lamp prop there first. If nothing would stand there, `s.lamp([x, 1.6, z], { color: '#ffd2a0', power: 0.4, reach: 2.5 })`. Stay between 0.3 and 0.7, and 0.6 m off the walls, or a white patch burns on the wall. A wall that goes nearly black wants a paler `wall`, not more light: dark paint stays dark. On the `cube` console, walls get louder: choose them a step greyer.

## The camera

- **Inside:** stand in a corner, eyes at 1.5 to 1.7, look across to the far corner, `lens` 65 to 72. Stay 0.4 m or more off walls and tall furniture. Close shots: `lens` 44 to 52.
- **Outside, looking in:** walls and ceiling are drawn from the inside only. Put the camera outside and the near walls are not there: `from: [3.4, 4.4, 5.6]`, `lens` 38 shows the whole room like a dolls' house. Curtains, doors and furniture on the near wall still show, so keep that side low.
- **Through a missing wall:** `open: 'front'` for a stage set. Daylight then comes in there too.
- To keep the picture tidy, put the tall things on the two far walls and low things near the camera.
- **Tall formats** see a narrow slice. Give the shot a `tallFrom` and `tallTo` that look along the longer wall.

For play, walls and furniture are solid already. Leave 0.7 m to walk through, and keep the middle clear.

## Furniture

Colours of wooden things take a paint colour or a wood: oak pine dark walnut white. Cloth takes `color`, `pattern`, `color2`. Patterns: plain cord stripe check tartan dots flowers stars patch knit.

| Prop | Options |
|---|---|
| `sofa` | `kind` straight corner, `w`, `color`, `pattern`, `cushions: 3`, `throw: '#e8d8b0'`, `side` (of the corner) |
| `armchair`, `beanBag` | `color`, `pattern`; the armchair also `cushions`, `throw` |
| `bed` | `kind` single double bunk, `color`, `pattern`, `frame`, `pillow`, `sheet`, `made: 0..1` (0 is slept in). The head is at the back. Somebody in it takes `ground: false` and the height of the mattress as their y: 0.6, on a bunk 0.6 and 1.55. The bunk's ladder is on its right side, near the foot, and hides the lower bed from there |
| `table` | `kind` dining coffee round side, `w`, `d`, `h`, `color`, `cloth: '#e8583c'`, `pattern` |
| `desk` | `w`, `color`, `drawers: 3` |
| `chair` | `kind` dining office stool bar, `color`, `seat` |
| `bookcase`, `shelf` | `w`, `color`, `full: 0..1`; the bookcase also `h`, `shelves`. Hang a shelf with `r.on` |
| `wardrobe` | `w`, `h`, `color`, `doors`, `open: 0..1`, `mirror` |
| `drawers`, `bedside` | `color`; drawers also `w`, `rows`, `open: 2` (that one is pulled out) |
| `fireplace` | `kind` brick stone plaster, `w`, `h`, `lit`, `mantel`, `color`. `.top` is the mantelpiece. It has no back: stand it against a wall |
| `rug` | `kind` persian stripe blobs check shag, `size: [w, d]`, `color`, `color2`, `round` |
| `curtains`, `blinds` | for openings you built: `w`, `h`, `color`, `pattern`; `open: 0..1`, `sheer`; `down: 0..1`, `kind` slats roller |
| `staircase` | `w`, `h`, `d`, `n` steps, `color`, `runner`, `rail` left right |

## Kitchen and bathroom

| Prop | Options |
|---|---|
| `kitchen` | `run`: units left to right, from counter drawers sink cooker washer fridge gap. `over`: what hangs above, from cupboard wide hood shelf none. `color`, `top`, `tiles`, `tiles2`. Put `none` above a window and above the fridge |
| `fridge` | `color`, `magnets` |
| `breakfast` | `n` places, for a table about 1.2 m |
| `mug`, `fruitBowl` | `color` |
| `bath` | `color`, `side`, `water` |
| `basin`, `toilet` | `color`; the toilet also `seat` |

## Things that make it somebody's

| Prop | Options |
|---|---|
| `tableLamp` | `kind` shade desk, `color`, `base` |
| `floorLamp` | `kind` shade arc uplight, `color`, `base` |
| `lavaLamp`, `candle` | `color`; the lava lamp also `color2`, the candle `n` |
| `paperGlobe`, `pendant` | `r`, `drop`, `color`. Hang them with `r.on('ceiling', x, z)` |
| `ceilingFan` | `blades`, `turn: 1.6` (seconds a round), `light`, `drop`, `color`. Hang it the same way |
| `stringLights` | `from`, `to`, `n`, `swags`, `sag`, `colors`, `twinkle` |
| `tv` | `kind` tube flat, `show`, `w`, `flicker: true` (its light plays over the dark room), `stand: false` to put it on something, `wall: true` to hang a flat one, `aerial` |
| `computer` | about 2001. `show`, `color`, `tower: false` |
| `stereo`, `gameConsole`, `cdStack` | `color`; the stack `n` |
| `phone` | `kind` desk mobile, `color` |
| `framed`, `poster` | `art` sunset hills vase shapes cat planet robot chrome wave skate, `w`, `h`; framed also `frame`, `mount` |
| `wallMirror`, `wallClock` | `w`, `h`, `round`, `frame`; `r`, `time: '7:50'`, `color`. The mirror is painted: it does not reflect |
| `houseplant` | `kind` monstera snake trailing, `pot`. `pottedPlant` has more |
| `bookPile`, `laundry`, `wasteBin` | `n`; `basket: false` for a heap on the floor; `color` |
| `shoes` | `kind` trainers boots slippers, `color` |
| `teddy`, `toys`, `backpack`, `guitar`, `skateboard` | `color`; toys `seed` |

`show` is a moving picture: fire aquarium static drive bars bounce cartoon stars desktop off. Or draw your own, `show: (g, w, h, p) => { ... }`, on a canvas; `p(4)` is an angle that goes round about every 4 seconds and still loops with the film.

## After bedtime

Lamps are baked: they cannot change while the film runs. These can. Seconds are seconds of the film.

| Prop | Options |
|---|---|
| `blanketCave` | covers pulled up over somebody who does `sitFloor` at the same spot, open to the front and lit from inside. `color`, `pattern`, `light`, `power`, `shut: [12, 14]` (a dark lump in between) |
| `doorLight` | the lit gap under a door: `doorLight({ ...r.on('right', 0.95, 0), on: [8, 13], feet: [10, 12.5] })`. `feet`: when somebody comes to stand there and when they go. `w`, `reach`, `color`, `power` |
| `ceilingStars` | stickers that shine in the dark: `ceilingStars({ ...r.on('ceiling', 0, 0), size: [2.6, 2.2] })`. `n`, `color`, `falls: 13` (one shoots across) |
| `wetGlass` | rain on a window: `wetGlass(r.on('back', x, y, 0.08))` with y its middle. `w`, `h`, `n`, `color`. Put `rain()` outside too |

For any other light that changes, `s.bulb([x, y, z], { color, power: 1, reach: 3, level: (t) => 0..1 })`: a torch, a fridge that opens, a passing car. Three or four in a place at most, these included.

## Days worth decorating for

| Prop | Options |
|---|---|
| `xmasTree` | `h`, `colors`, `lights` (colours), `star`, `tinsel` |
| `present`, `presents` | `size`, `color`, `ribbon`, `pattern`; the pile `n` up to 8 |
| `stocking`, `garland` | `color`, `cuff`; `w` or `from` and `to`, `swags`, `sag`, `lights` |
| `cake`, `balloons` | `candles`, `color`, `icing`, `lit`; `n`, `colors`, `h` |

On a mantel: `garland({ at: [x, f.top + 0.03, f.position.z + 0.32] })`, stockings at `f.top - 0.09` and 4 cm further out. For a birthday, a table with a `cloth`, the `cake`, `balloons` by two chairs, and `bunting({ from, to })` along the wall.

## Three rooms

Whole scene files. Copy one and change whose room it is.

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

## Cost and checks

A furnished room is 100 to 160 pieces and about 10,000 triangles. The dear ones are the tree (4,000), the kitchen (3,300) and breakfast (1,400). Two rooms are fine; for more, build only what the cameras see.

Before you call it done, look at `times`, and at `sheet=0 --size reel`. Common faults: a chair back or a tall cupboard filling the front of the picture; every wall the same colour as the furniture; nothing on the floor. A room looks lived in when three things are not put away.
