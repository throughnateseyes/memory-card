# Inside: rooms and what is in them

**In ten lines.**

1. `room({ stage: s, size: [4.6, 4], wall, floor, view, windows, doors })` builds a room you can walk about in and lights it for the hour. Real rooms are small: 3.5 to 4.5 m across.
2. Walls are `back` (-z), `front` (+z), `left`, `right`. `r.on(wall, x, y)` gives `{ at, rot }` for a spot on a wall, `r.against(wall, x, thing)` stands a thing with its back to one.
3. The room turns the sun to look in at the biggest window by itself. Lamps from the props light it after dark; give them `stage: s`.
4. Night wants two or three lamps and a TV or a fire, and one corner left dark. Golden is the best hour for a bedroom.
5. A wall that goes nearly black wants a paler `wall`, not more light. A white patch on a wall is a lamp too strong or too close.
6. The camera stands in a corner, eyes at 1.5 to 1.7, `lens` 65 to 72, 0.4 m off walls and tall furniture. Close shots: `lens` 44 to 52.
7. From outside the near walls are not drawn, so `from: [3.4, 4.4, 5.6]`, `lens` 38 shows the whole room like a dolls' house.
8. Furniture, kitchens, lamps, televisions, clutter, Christmas and birthday things are props like any other. **Look them up**: `node <skill>/scripts/find.mjs sofa`, `find.mjs --list furniture`. The tables are in [props.md](props.md), "Indoors".
9. Tall things go on the two far walls and low things near the camera. Leave 0.7 m to walk through.
10. A room looks lived in when three things are not put away. Three whole rooms to copy: [rooms.md](rooms.md).

One section, not the file: `node <skill>/scripts/find.mjs --section home WORDS-OF-ITS-HEADING`. Without a shell, the headings below are the `## ` lines of this file, in this order.

| Section | Read it when |
|---|---|
| The room | you call `room()`: every option, papers, floors, windows, doors, views, and `r.on`, `r.against` |
| Light | a room is too dark, too flat or burnt white; what each hour gives and what helps |
| The camera | you place a shot indoors, look in from outside, or frame it tall |
| Furniture and things | you want to know where the furniture tables went |
| Cost and checks | before you call a room done |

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

## Furniture and things

Look a thing up by what you would call it, `node <skill>/scripts/find.mjs "couch, bedside table, fairy lights"`, or print a kind: `find.mjs --list furniture`, `--list kitchen`, `--list somebody` (lamps, screens, pictures, clutter), `--list bedtime`, `--list decorating`. Each answer has the options and their defaults. The same tables, with the patterns and woods cloth and furniture take, what a `show` on a screen can be, and the lights that change after bedtime, are in [props.md](props.md) under "Indoors". Whole rooms to copy are in [rooms.md](rooms.md).

Every prop takes `at`, `rot` and `scale`, and anything with a top has `.top`: put a lamp on a desk with `at: [x, desk.top, z]`.

## Cost and checks

A furnished room is 100 to 160 pieces and about 10,000 triangles. The dear ones are the tree (4,000), the kitchen (3,300) and breakfast (1,400). Two rooms are fine; for more, build only what the cameras see.

Before you call it done, look at `times`, and at `review --size reel`. Common faults: a chair back or a tall cupboard filling the front of the picture; every wall the same colour as the furniture; nothing on the floor. A room looks lived in when three things are not put away.
