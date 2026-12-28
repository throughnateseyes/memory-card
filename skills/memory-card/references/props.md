# Catalogue: every prop

**This page is for looking things up, not for reading through.** `node <skill>/scripts/find.mjs street lamp` answers from this page and from the library itself, in a few lines: the name, the size, the options with their defaults. `find.mjs --list` prints every name on one screen, `find.mjs --list furniture` one kind. Read a table here only when you have no shell.

Every prop is `name(options)` from `./lib/mc-props.js`, stands on y = 0 and faces +z. All take `at`, `rot`, `scale`, `color`, `seed`. Change `seed` for each copy. Anything that lights up also wants `stage: s`. A name that is not on this page does not exist: build the thing from shapes ([scene.md](scene.md), "Shapes"). How to place props, and what goes wrong: scene.md outdoors, [home.md](home.md) indoors.

| Section | What is in it |
|---|---|
| Outdoors: Plants | trees, hedges, flowers, ivy, pots |
| Outdoors: Seaside and garden | balustrades, fountains, parasols, boats, jetties, pool things, a lighthouse, statues |
| Outdoors: Town | houses, towers, a shop, vending machines, lamps, bicycles, cars, trains, signs, fences |
| Outdoors: Street front | a tram, a terrace of houses, windows, doors, balconies, washing lines, bunting |
| Outdoors: Rooftop, Station, Snow, Play and sky, Year 2000 | roof clutter; platforms and gates; snow ground and a snowman; skate ramps, kites, a blimp; chrome, CRTs, save points |
| Indoors: Furniture | sofas, beds, tables, chairs, shelves, wardrobes, a fireplace, rugs, curtains, stairs |
| Indoors: Kitchen and bathroom | a fitted kitchen by units, a fridge, breakfast, a bath |
| Indoors: Things that make it somebody's | lamps, string lights, a TV, a computer, pictures, plants, clutter, toys |
| Indoors: After bedtime | lights that can change while the film runs: a blanket cave, a door's light, ceiling stars, rain on glass |
| Indoors: Days worth decorating for | a Christmas tree, presents, a cake, balloons |

## Outdoors

<!-- props:start -->
### Plants

| Prop | Size, m (w x h x d) | Its own options |
|---|---|---|
| `palm` | 5.4 x 7.2 x 5.4 | h, lean, fronds, hue |
| `tree` | 5.4 x 6.6 x 5.4 | h, spread, hue, blossom: [colours] |
| `cherry` | 5.8 x 5.8 x 5.8 | h, spread |
| `cypress` | 1.4 x 6.2 x 1.4 | h |
| `pine` | 4 x 7.2 x 4 | h, kind: 'cone' \| 'umbrella' |
| `fir` | 3.6 x 6 x 3.6 | h, snow: 0..1, girth, hue; firs(spots) for a wood |
| `bamboo` | 4 x 6 x 4 | n, h, spread |
| `bananaPlant` | 3 x 3 x 3 | h, leaves |
| `fern` | 1.4 x 0.7 x 1.4 | r, n |
| `hedge` | 3.4 x 1.5 x 1.1 | size: [w, h, d], flowers: [colours] |
| `topiary` | 1.1 x 2.2 x 1.1 | kind: 'ball' \| 'spiral' \| 'cone' \| 'tiers' |
| `bush` | 1.5 x 1.1 x 1.4 | r, flowers: [colours] |
| `flowers` | 2 x 0.6 x 2 | kind: daisy \| poppy \| tulip \| lavender \| cosmos \| bluebell \| mixed \| rape; r, n, h |
| `flowerBed` | 2.6 x 0.7 x 1 | size: [w, d], kind (as flowers), edge |
| `grassPatch` | 2.2 x 0.8 x 2.2 | r, n, h, hue, seeds |
| `lilyPads` | 3.4 x 0.35 x 3.4 | n, r, lotus; y = water level |
| `reeds` | 2 x 1.9 x 2 | r, n, h, heads |
| `ivy` | 2.4 x 2.8 x 0.3 | w, h, flowers; hangs on a wall at z = 0 |
| `bougainvillea` | 2.6 x 2.4 x 0.3 | w, h |
| `vines` | 2 x 1.4 x 0.4 | w, h; hangs down from y = 0 |
| `pottedPlant` | 0.7 x 0.8 x 0.7 | kind: 'geranium' \| 'fern' \| 'olive' \| 'cactus' \| 'agave' \| 'palm' |
| `sunflowers` | 2 x 2 x 2 | n, r, h |

### Seaside and garden

| Prop | Size, m (w x h x d) | Its own options |
|---|---|---|
| `balustrade` | 4 x 1.5 x 0.5 | len, h, posts, worn: 0..1; along x |
| `fountain` | 4.2 x 2.8 x 4.2 | r, tiers |
| `pot` | 0.7 x 1 x 0.7 | kind: 'pot' \| 'urn' \| 'amphora' \| 'bowl' |
| `awning` | 3 x 2.8 x 1.3 | w, d, y, drop, color, color2; on a wall at z = 0 |
| `parasol` | 3 x 2.6 x 3 | r, h, color, color2 |
| `cafeTable` | 2.9 x 2.6 x 2.9 | chairs, parasol, color, color2, metal |
| `sunLounger` | 0.8 x 1 x 2 | color, color2, towel |
| `rowingBoat` | 1.4 x 0.8 x 3.3 | len, title, color, color2, rock; y = water level |
| `jetty` | 2 x 1.2 x 6 | len, w, h, deep; along z |
| `rubberDuck` | 0.5 x 0.5 x 0.6 | size, bob |
| `beachBall` | 0.6 x 0.6 x 0.6 | r: from the middle to the edge, 0.3 (0.09 is a ball 18 cm across, 0.04 fits one hand), colors, roll |
| `swimRing` | 1.1 x 0.3 x 1.1 | r, colors |
| `poolLadder` | 0.6 x 2 x 0.6 | h; edge at y = 0, steps go down on +z |
| `waterSlide` | 5 x 4.6 x 11 | points: [[x, y, z]], r, color, color2, tower, supports |
| `divingBoard` | 0.8 x 1.9 x 3.5 | h; over +z |
| `lighthouse` | 4.4 x 12.5 x 4.4 | h, color, color2, bands, turn: seconds |
| `archBridge` | 8.6 x 2.6 x 3 | len, w, h, wall; along x |
| `stoneSteps` | 3.2 x 1.9 x 3.3 | w, h, d, n, walls; climbs to -z |
| `well` | 2.1 x 2.7 x 1.7 | roof |
| `sundial` | 0.8 x 1.2 x 0.8 |  |
| `statue` | 1 x 2.8 x 1 | kind: 'lady' \| 'cat' \| 'dolphin'; plinth, worn: 0..1 |
| `windmill` | 5.4 x 7 x 4 | h, sail, trim, turn: seconds |

### Town

| Prop | Size, m (w x h x d) | Its own options |
|---|---|---|
| `house` | 8 x 8 x 7.5 | style: 'mediterranean' \| 'japanese-town' \| 'modern' \| 'brick'; w, h, d, floors, color, trim, lit |
| `apartment` | 10.4 x 14 x 7 | floors, bays, d, color, trim, lit |
| `tower` | 12.5 x 46 x 12.5 | w, h, d, design: 0..5, lit; skyline(stage, { n, near, far, arc, h }) for a city |
| `vendingMachine` | 1 x 1.85 x 0.7 | title, color, color2, stage |
| `phoneBox` | 1 x 2.5 x 1 | color, stage |
| `streetLamp` | 0.6 x 3.6 x 0.6 | kind: 'classic' \| 'globe' \| 'modern'; h, color, post, stage; streetLamps(stage, spots, o) |
| `bollard` | 0.3 x 0.95 x 0.3 | color; bollards(spots, o) |
| `trafficLight` | 0.5 x 3.6 x 0.5 | h, every |
| `bench` | 1.7 x 0.9 x 0.7 | len |
| `busStop` | 3.9 x 2.7 x 1.5 | route, name1, color |
| `bicycle` | 1.8 x 1.05 x 0.6 | color, basket; front to +x |
| `car` | 1.7 x 1.5 x 3.8 | color, plate, taxi; drive: true makes car.wheels turnable |
| `scooter` | 0.7 x 1.25 x 1.8 | color, seat |
| `train` | 31 x 4.9 x 2.7 | cars, len, color, color2, title, glow: 0..1, run: [x0, x1], every, stop: { arrive, leave, x }; along x |
| `track` | 20 x 0.2 x 3.5 | len; along x |
| `overheadWires` | 20 x 6.4 x 3 | len, gap, h; along x |
| `powerPole` | 2 x 7.5 x 0.6 | h, transformer |
| `powerLine` | 20 x 7.5 x 2 | points: [[x, y, z]], h, sag |
| `billboard` | 5 x 5.6 x 1.4 | w, h, y, title, picture: texture \| draw(g, w, h) |
| `neonSign` | 2.2 x 3.3 x 0.3 | text, color, color2, vertical, side, w, y: how high its lower edge hangs above `at`, 2.4 (`y: 0` when `at` already has the height), flicker, shape: 'moon' \| 'arrow' \| 'cup' \| 'star' \| 'fish' \| 'none' |
| `marketStall` | 3 x 2.5 x 2 | w, color, color2 |
| `shopFront` | 5.2 x 3.2 x 3.9 | title, w, h, d, color, color2, wall, stage |
| `konbini` | 10.8 x 5.5 x 8 | title, w, d, h, c1, c2, c3, pylon, stage |
| `chainFence` | 6 x 2.2 x 0.1 | len, h, color; along x |
| `crates` | 2.2 x 1.6 x 1.6 | n: 1..6 |
| `barrel` | 0.7 x 0.9 x 0.7 | kind: 'wood' \| 'oil' |
| `trafficCone` | 0.4 x 0.7 x 0.4 | trafficCones(spots, o) |

### Street front

| Prop | Size, m (w x h x d) | Its own options |
|---|---|---|
| `tram` | 9.1 x 5.6 x 2.6 | color, color2, trim, title, glow: 0..1, run: [x0, x1], every, stop: { arrive, leave, x }, wire: height; along x |
| `tramTracks` | 20 x 0.05 x 1.9 | len, gauge, setts: colour; along x |
| `terrace` | 25 x 10 x 7.4 | n, w, h, d, colors, seed, slope: metres per metre, lit, stage, tex: { wall, door, window }; or a list of houses first; along x; prop.doors, prop.ground(x) |
| `casement` | 2.2 x 1.9 x 0.3 | w, h, shutters: colour \| picture \| false, open: 0..1, lit, surround, sill, flowers, deep, frame, kind: 'casement' \| 'sash' \| 'pane', tex; back at z = 0, stands on its sill |
| `frenchDoor` | 1.5 x 2.5 x 0.2 | w, h, shutters, open, lit, surround: 'stone' \| 'brick' \| 'wood' \| 'none', deep, tex; back at z = 0 |
| `doorway` | 1.6 x 2.6 x 0.35 | w, h, surround: 'stone' \| 'brick' \| 'wood' \| 'none', color, kind: 'panel' \| 'plank' \| 'glass', two, step: how many, open: true, lit, deep, tex; back at z = 0 |
| `balcony` | 2.1 x 1.6 x 0.8 | w, d, h, style: 'iron' \| 'stone' \| 'wood', color, tex: a cut-out railing; floor at y = 0, back at z = 0 |
| `eave` | 4 x 0.5 x 0.6 | w, d, kind: 'tile' \| 'wood' \| 'flat', color; along x, at the top of a wall |
| `wallLamp` | 0.3 x 0.7 x 0.85 | stage, color, post, arm, power; hang it 3 m up |
| `houseNumber` | 0.2 x 0.15 x 0.03 | n, color |
| `mailbox` | 0.33 x 0.45 x 0.17 | kind: 'box' \| 'slot', color; mailSlot() is the slot |
| `downpipe` | 0.2 x 6 x 0.35 | h, color |
| `washingLine` | 5 x 4.5 x 0.1 | from: [x, y, z], to: [x, y, z], sag, full: 0..1; no posts |
| `bunting` | 6 x 3.6 x 0.1 | from, to, sag, colors, gap |
| `dogBowl` | 0.34 x 0.08 x 0.34 | color, title |

### Rooftop

| Prop | Size, m (w x h x d) | Its own options |
|---|---|---|
| `rooftop` | 11 x 3 x 9 | w, d, under: depth of the slab below; a whole roof |
| `waterTank` | 1.8 x 2.7 x 1.9 | color |
| `aircon` | 0.9 x 0.75 x 0.35 |  |
| `vent` | 0.6 x 0.8 x 0.6 | kind: 'turbine' \| 'hood' |
| `railing` | 4 x 1.1 x 0.1 | len, h, kind: 'steel' \| 'iron', color; along x |
| `antenna` | 1.5 x 2.6 x 1 | h |
| `dish` | 1 x 1.2 x 1 | r, tilt |
| `stairHut` | 3 x 2.7 x 3.5 | w, d, h, trim |
| `clothesLine` | 4 x 2 x 1 | len, lines, h |

### Station

| Prop | Size, m (w x h x d) | Its own options |
|---|---|---|
| `platform` | 19 x 1 x 3.2 | len, w, h, edge: colour, side: 'back' \| 'front', ramps; along x; track at z = prop.trackZ |
| `stationShelter` | 4.3 x 3.2 x 2.6 | len, title, color, roof, stage |
| `stationSign` | 2.3 x 2.1 x 0.15 | title, prev, next, color |
| `platformClock` | 0.8 x 2.9 x 0.3 | time: '4:10', h, fast |
| `ticketGate` | 2.1 x 1 x 1.35 | lanes, open: 0..1, color; prop.open(k) |

### Snow

| Prop | Size, m (w x h x d) | Its own options |
|---|---|---|
| `snowGround` | 60 x 1 x 40 | size: [w, d], hills: metres \| (x, z) => y, flat, prints: [[x, z], ...]; prop.heightAt(x, z) |
| `snowman` | 1.15 x 1.4 x 0.7 | h, balls: 2 \| 3, hat: 'bucket' \| 'top' \| 'none', scarf, color |
| `icicles` | 3 x 0.4 x 0.1 | len, drop, n; hangs down from its place |
| `farHills` | 240 x 44 x 60 | kind: 'round' \| 'mountain', w, h, layers, snow: 0..1; 60 to 150 m away |

### Play and sky

| Prop | Size, m (w x h x d) | Its own options |
|---|---|---|
| `quarterPipe` | 3.6 x 2.4 x 3 | w, h |
| `halfPipe` | 4.8 x 2.7 x 7.8 | w, h, flat |
| `bowl` | 7.4 x 1.6 x 8.8 | r, h, deck |
| `grindRail` | 3.4 x 0.5 x 0.3 | len, h, color |
| `basketballHoop` | 1.7 x 3.9 x 1.7 | color |
| `pinwheels` | 2.2 x 1.3 x 0.5 | n, gap, colors |
| `kite` | 3 x 7.8 x 5 | h, away, color, color2 |
| `hotAirBalloon` | 6.4 x 9.6 x 6.4 | r, y, colors, bob |
| `blimp` | 11 x 4 x 4 | title, len, y, color, color2, drift |
| `windTurbine` | 19 x 31 x 3 | h, every |

### Year 2000

| Prop | Size, m (w x h x d) | Its own options |
|---|---|---|
| `chromeBlob` | 1.8 x 2.3 x 1.8 | kind: 'blob' \| 'rings' \| 'knot' \| 'drop' \| 'star'; r, plinth |
| `capsule` | 1.9 x 2.6 x 1.9 | label, h, r |
| `atrium` | 16.4 x 6.6 x 16.4 | r, h, ribs, rows, door |
| `bubbleChair` | 1.3 x 2.4 x 1.6 | color |
| `orbs` | 4 x 3 x 3 | n, size: [w, h, d], colors, r |
| `crt` | 0.9 x 1.2 x 0.7 | screen: texture \| draw(g, w, h, t, stage); stand |
| `boombox` | 0.72 x 0.6 x 0.22 | beat |
| `handheld` | 0.09 x 0.13 x 0.03 | screen as crt |
| `discCase` | 0.135 x 0.19 x 0.02 | title, cover: texture \| draw(g, w, h) |
| `savePoint` | 1.9 x 1.9 x 1.9 | color, color2, stage (lights the floor) |
| `collectible` | 0.6 x 0.9 x 0.6 | kind: 'coin' \| 'star' \| 'key' \| 'gem' \| 'heart' \| 'ring'; size, y, spin |
| `chest` | 1 x 0.8 x 0.7 | open: 0..1; prop.open(k) moves the lid |
| `warpPad` | 2.2 x 2 x 2.2 | color, color2, r, stage |
<!-- props:end -->

## Indoors

`room()` itself, its light and its cameras are in [home.md](home.md). Three whole rooms to copy are in [rooms.md](rooms.md).

### Furniture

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

### Kitchen and bathroom

| Prop | Options |
|---|---|
| `kitchen` | `run`: units left to right, from counter drawers sink cooker washer fridge gap. `over`: what hangs above, from cupboard wide hood shelf none. `color`, `top`, `tiles`, `tiles2` (`tiles: false` for none). `tilesTo`: how high the tiles go, 1.4. That covers the bottom of a window over the sink: raise its sill to 1.4, or `tilesTo: 1.05`. `bits: false` takes away the kettle, toaster, jars and pan. Put `none` above a window and above the fridge |
| `fridge` | `color`, `magnets` |
| `breakfast` | `n` places, for a table about 1.2 m |
| `mug`, `fruitBowl` | `color` |
| `bath` | `color`, `side`, `water` |
| `basin`, `toilet` | `color`; the toilet also `seat` |

### Things that make it somebody's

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

### After bedtime

Lamps are baked: they cannot change while the film runs. These can. Seconds are seconds of the film.

| Prop | Options |
|---|---|
| `blanketCave` | covers pulled up over somebody who does `sitFloor` at the same spot, open to the front and lit from inside. `color`, `pattern`, `light`, `power`, `shut: [12, 14]` (a dark lump in between) |
| `doorLight` | the lit gap under a door: `doorLight({ ...r.on('right', 0.95, 0), on: [8, 13], feet: [10, 12.5] })`. `feet`: when somebody comes to stand there and when they go. `w`, `reach`, `color`, `power` |
| `ceilingStars` | stickers that shine in the dark: `ceilingStars({ ...r.on('ceiling', 0, 0), size: [2.6, 2.2] })`. `n`, `color`, `falls: 13` (one shoots across) |
| `wetGlass` | rain on a window: `wetGlass(r.on('back', x, y, 0.08))` with y its middle. `w`, `h`, `n`, `color`. Put `rain()` outside too |

For any other light that changes, `s.bulb([x, y, z], { color, power: 1, reach: 3, level: (t) => 0..1 })`: a torch, a fridge that opens, a passing car. Three or four in a place at most, these included.

### Days worth decorating for

| Prop | Options |
|---|---|
| `xmasTree` | `h`, `colors`, `lights` (colours), `star`, `tinsel` |
| `present`, `presents` | `size`, `color`, `ribbon`, `pattern`; the pile `n` up to 8 |
| `stocking`, `garland` | `color`, `cuff`; `w` or `from` and `to`, `swags`, `sag`, `lights` |
| `cake`, `balloons` | `candles`, `color`, `icing`, `lit`; `n`, `colors`, `h` |

On a mantel: `garland({ at: [x, f.top + 0.03, f.position.z + 0.32] })`, stockings at `f.top - 0.09` and 4 cm further out. For a birthday, a table with a `cloth`, the `cake`, `balloons` by two chairs, and `bunting({ from, to })` along the wall.

