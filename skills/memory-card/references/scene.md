# Building the place

Metres. y is up. The camera usually looks toward -z, so "far" is negative z. Things stand on their `at`: a box at `[0, 0, 0]` has its base on the ground.

## Settings

```js
export const settings = { time: 'noon', console: 'pixel', seconds: 16, lens: 50, shadowReach: 34, look: { vib: 1.45 } };
```

- `time`: morning, noon, golden, dusk, night, overcast. This decides most of the picture. Choose it first.
- `console`: **pixel** (the default: fat pixels, dirty walls, loud costumes), **cube** (tropical: acid greens, cyan, purple shade), **ps2** (moody, earthy, jagged; good at night), **ps1** (pixel, with wobbling corners and swimming textures), **dream** (soft and clean, how you remember it rather than how it was). People can switch it live.
- `look`: this scene's own palette, laid over the console. `vib` (colour in the dull parts, 1 to 1.7), `sat`, `expo` (brightness), `black` (how much sinks to black), `punch` (contrast), `shadow: [r, g, b]` (what colour the shade is), `vig`, `lines` (rows of pixels: fewer is chunkier), `grime` (contrast painted into every surface, 0.8 clean to 2.7 rough) and `shade` (how black the corners go, 1 to 1.8). White walls that come out grey or brown want `grime: 0.9, shade: 1.15` and a little more `expo`. Choose the shade's colour on purpose: blue under a noon sun, violet at sunset, teal at night. It applies only on the scene's own console.
- `seconds`: the length of the loop. 12 to 20 suits a mood piece. A film made with `beats` sets its own.
- `lens`: field of view in degrees. 28 to 35 flattens far things and makes them important; 45 to 55 is normal; 60 and up feels like standing in it.
- `sky`: your own sky over the chosen time, any of `{ top, mid, low, sun, power, at: [azimuth, height], amb, ground, fog: [colour, near, far], cloud, stars, bloom }`. Azimuth 0 puts the sun at +z, 180 at -z, in front of most cameras. It changes only the scene's own `time`. An early morning: `time: 'morning', sky: { at: [70, 12], power: 2.8 }`.
- `date`: the postmark on the postcard, `'19 Dec'`. Otherwise it comes from the scene's timecard.
- `shadowReach`: how many metres around the middle get sharp shadows. Keep it as small as the place allows. `shadowAt: [x, y, z]`: where that middle is. It is the middle of everything you built, or, when something large and far away (a sea, hills) pulls that off, the middle of what your cameras look at. No sun shadows where you want them? Set it.

## The stage

`export default function scene(s) { ... }`, where `s` is the stage.

- `s.add(object, tick?)` puts something in. `tick(t, s)` moves it. Use only `t`, `s.phase(n)` and `s.wave(n)` so it loops: `s.phase(3)` is an angle that turns 3 whole times per film, `s.wave(5, 0.2)` swings between -1 and 1 five times, starting a fifth of the way in.
- `s.add(o, tick, { moves, solid })`: `moves: true` for something a different tick moves; `solid: false` for something people walk through. Still things are solid and get their light baked in, moving things neither.
- `s.shot(name, { from, to, lens, move })` is a camera. The first is what people see first. A tall frame opens the lens by a quarter so people still fit; `tallKeep: 1` on a shot turns that off, for matching a tall photo. Tall formats use `tallFrom`, `tallTo`, `tallLens` when given; give them for every shot that has a person in it.
- `s.lamp(at, { color, power, reach, night })` is a local light, baked into the walls. `night: true` only lights after dark. Power 1 to 3 is normal outdoors; in a room with a ceiling, 0.3 to 0.6 each. If a wall goes white, the lamp is too strong or too close.
- `s.dim(0..1)` takes the light down on the whole picture while the film runs: closing time, a power cut. `glow(object, k)` from `mc-core.js` changes how strongly one thing shines. `s.bulb(at, { color, power, reach, level: (t) => 0..1 })` is a light that can change; three or four at most. Baked lamps cannot be switched, so for "the lights go out" use both: `s.tick((t) => { const k = smooth(20, 23, t); s.dim(k); glow(sign, 1 - k); })`.
- `s.film([{ shot, seconds, move, fade }])` cuts shots together. For a story use `beats` instead: see story.md.

Moves: `drift(x)`, `pushIn(m)`, `pullBack(m)`, `orbit(degrees)`, `crane(up)`, `pan(degrees)`, `hand(m)`, `follow(object)`, `path(points, looks)`, `sway(degrees, metres)` (there and back, so a single shot loops), `asFilmed(keys, { back, size })` (a move read from a clip). All from `mc-core.js`.

`level(eye height, horizon, lens)` gives a shot's `from`, `to` and `lens` from a picture, and `seen(shot, u, v, { y, far, aspect, turn })` gives the point in the world under a spot of it: see "From a picture or a video" in SKILL.md. `matched({ eye, yaw, pitch, roll, lens, aspect })` is a camera from `match.mjs`; `seen` also takes `wall: { z: -4 }` and `over: [x, y, z]`; `seenBox(shot, [A, B, C], { y, top })` gives `size`, `at` and `rot`: see [photo.md](photo.md). Small is better: 0.5 to 1.5 metres over a shot. One move per shot.

## Shapes (`mc-shapes.js`)

| Shape | What it is |
|---|---|
| `floor([w, d], o)` | ground. `hills: (x, z) => height` shapes it |
| `box([w, h, d], o)` | `sides: { top: { tex: 'grass' } }` gives one side its own surface. Undersides are left out: add `skip: ''` for anything seen from below |
| `wall([w, h], o)` | one upright sheet facing +z |
| `archWall([w, h, thick], { arches })` | `arches: [{ x, w, h, y }]` are openings you can walk through. `round: false` for doors and windows |
| `gable([w, h, d], o)`, `hip([w, h, d], o)` | roofs. The ridge of a gable runs along x |
| `stairs([w, h, d], n, o)` | climbs toward -z |
| `column(h, o)`, `lathe([[r, y], ...], o)` | turned things |
| `tube([[x, y, z], ...], r, o)` | pipes, slides, rails, cables |
| `blob(r, o)` | rocks and lumps |
| `picture(texture, [w, h], o)` | a poster or a screen |
| `scatter(shape, spots, o)` | hundreds of one thing in a single draw |
| `group(a, b, { at, rot })` | several things moved as one |

All of them take `at`, `rot` (a number turns around y), `scale`, `tex`, `color`, `texo` (options for the texture), `m` (metres one tile covers), `glow`, `shine`, `wind`, `see`.

**A wall that runs away from you** is a wall turned a quarter: `rot: Math.PI / 2`. Its own x then runs along the world's z, which flips the order of its arches.

**Slopes.** `floor([w, d], { hills: (x, z) => height })` makes the hill. Keep that function, and stand everything on it: `at: [x, hill(x, z), z]`. People and animals find the ground by themselves; `ground: false` keeps one at the height you give, on a step or a tram.

## Water and air

```js
water(s, { size: [200, 200], at: [0, 0, -60], clear: 2, color: '#4fd8cf', deep: '#0b6fae' });
water(s, { size: [20, 10], at: [0, 0.02, 5], puddle: true, color: '#26304a', deep: '#0c1226' });
motes(s, { kind: 'petals' });
```

- `clear` is how many metres you can see down. Shallow and pale (1.5 to 2.5) over a light tiled floor is the dream-pool look.
- One big sheet can be the pool and the sea at once: let it run out through the arch to the horizon.
- `puddle: true` is rain on the ground, with ragged edges. At night, in front of anything lit, it is the best thing in the library.
- Two sheets of water at most. Each one draws the scene again.
- `shape` gives water another outline: `water(s, { shape: new THREE.CircleGeometry(6, 40).rotateX(-Math.PI / 2), at: [0, 0.3, 0] })`. It must lie flat.
- `fall(s, { w, h, at })` is falling water. See-through things that stand over water (spray, glass, mist) are drawn after it by themselves. If one still vanishes behind the water, `s.overlays.push(it)`.
- `rain(s, { box: [w, h, d], at, n, wind })` is rain you can see, with rings where it lands. It stops at whatever is below it, so rooms stay dry; name what is under a glass roof in `dry: [[x0, z0, x1, z1]]`. Add a `puddle` and `.ambience('rain')`.
- `motes(s, { kind, box: [w, h, d], at, n, size })`. Kinds: petals, pollen, bubbles, fireflies, snow, leaves, sparks, dust. One kind per place. `box` and `at` keep snow outside a window.

## Surfaces

`tex` is one of: plaster, concrete, stone, cobble, tiles, brick, roof, wood, grass, dirt, sand, rock, metal, bark, asphalt, leaves, facade. Give `color`, and `texo` for the rest: `texo: { moss: 0.35 }` on stone and cobble, `{ alt: '#f1ead6', n: 6 }` for two-colour tiles, `{ paintWorn: '#3a8f8a' }` for old painted wood, `{ rust: 0.4 }` on metal, `{ stain: 0.5 }` on plaster.

Every surface has cracks, drips and light edges painted in. `texo: { worn: 0 }` turns that off, `0.3` is well kept, `2` is a ruin. White stone and new tiles want 0.2 to 0.4.

Colours come out brighter than you write them, because the sun is strong. For a sunlit wall start near `#efe4cf`, not white.

`sign('OPEN', { bg, color, w, h })` makes a painted sign, a texture for `tex`. `photo('tex/wall.png', { m: 3 })` loads a crushed photo (`m`: metres one copy covers; `wrap: false` for a door or a window, once on its sheet; `bright: 1.4` when it comes out dark); make the scene function `async` and `await` it. Both come from `./lib/mc-textures.js`. For your own three.js shapes: `import { THREE } from './lib/mc-core.js'`.

## Props (`mc-props.js`)
Rooms, furniture, kitchens, lamps, televisions, Christmas and birthday things have their own page: [home.md](home.md). They come from the same `mc-props.js`.

Every prop is `name(options)`, stands on y = 0 and faces +z. All take `at`, `rot`, `scale`, `color`, `seed`. Change `seed` for each copy. Anything that lights up also wants `stage: s`.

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
| `beachBall` | 0.9 x 1 x 0.9 | r, colors, roll |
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
| `neonSign` | 2.2 x 3.3 x 0.3 | text, color, color2, vertical, side, w, y, flicker, shape: 'moon' \| 'arrow' \| 'cup' \| 'star' \| 'fish' \| 'none' |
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
| `frenchDoor` | 1.5 x 2.5 x 0.2 | w, h, shutters, open, lit, surround, deep, tex; back at z = 0 |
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

**Wall plants and awnings** (`ivy`, `bougainvillea`) are measured from their *bottom* edge: to hang 3 m of ivy from a 7 m wall, put it at y = 4. `vines` is the other way round and hangs down from its y.

**A street from photos.** `terrace({ n, colors, slope, tex: { wall, door, window }, stage: s })` is a row of joined houses with real openings, and `ground(x)` on it gives the pavement height. Turn it with `rot: Math.PI / 2` for the side of a lane (the other side `-Math.PI / 2`, `slope` negated). For one house you must get exactly right, build the wall yourself and hang `doorway`, `casement`, `balcony`, `eave` and `wallLamp` on it; `tex` takes a crop of the real one.

**Snow.** Every prop takes `snow: 0..1`, trees included; leave it off things under a roof. `snowGround({ size, hills, prints })` is the ground, with `prop.heightAt(x, z)` for standing things on it, and `snowCap(object)` covers shapes you built yourself. Add `motes(s, { kind: 'snow' })`.

**A train that stops.** `train({ title, stop: { arrive, leave, x } })` brakes, stands with a door at `x`, opens, shuts and goes. `platform()` gives you `.top` and `.trackZ` to put it on.

For a lot of one thing use `palms(spots, o)`, `trees`, `bushes(spots, o)`, `streetLamps(s, spots)`, `skyline(s, { n, near, far, arc: [from, to], h: [low, high] })`.

## Keeping it fast

Under 60,000 triangles is comfortable and 120,000 is the ceiling. `sheet` prints the count. The expensive things are rooftops, apartments and skylines: use few, and far things as `skyline`.

## Going somewhere
Inside a car, on a train, on a boat: keep the vehicle still and move the world. Build one stretch of roadside, repeat it, and slide it by whole stretches so it loops:
```js
const LEN = 60, LAPS = 3, road = group([-2, -1, 0, 1].flatMap((k) => [palm({ at: [-6, 0, k * LEN + 8] }), palm({ at: [-7, 0, k * LEN + 37] })]));   // the same things in every stretch
s.add(road, () => { road.position.z = ((s.t / s.duration) * LAPS % 1) * LEN; }, { moves: true });     // LEN * LAPS metres a film: 180 m in 12 s is 54 km/h
```
Near things pass fast, far ones hardly move, so leave hills and islands out of the group. Give the vehicle a tiny shake (`s.wave(0.5, 0.01)`), let light and shadow cross the inside, and use `ambience('car')`, `'train'` or `'tram'`. Shots from inside and outside can use two sets: `s.tick(() => { const out = s.current === 'road'; inside.visible = !out; shell.visible = out; })`, with both `{ moves: true }`.
## Small and close
A cat's face, a table top, the inside of a carrier: anything under 3 m across.
- Set `shadowReach` to the size of the place (2 to 5) and `shadowAt` to the middle of it, or the shadows are too coarse to see.
- If things still look rough, build it all 4 or 5 times bigger (`scale` on props, `size` on animals, `height` on people, cameras too). Nobody can tell.
- Lens 28 to 40, a little way off. Nearer than 0.5 m with a wide lens, a face turns into a fish.
- A head turns about 70 degrees each way. To look back at a camera behind them, turn the body with `face` first.
## Things that go wrong

- **A camera inside something.** `check` says so. Move `from`, never the wall.
- **A flower or a leaf filling the frame.** Keep 1.5 m clear in front of every camera.
- **Dark slot under a wall.** The wall starts above the ground. Sink it by a few centimetres.
- **Flicker where two flat things meet.** Lift one by 0.02.
- **The far shore is a hard line.** Make the water bigger, or put something on the horizon.
