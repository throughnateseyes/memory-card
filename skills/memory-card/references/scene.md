# Building the place

**In ten lines.**

1. Metres. y is up. The camera usually looks toward -z, so "far" is negative z. Things stand on their `at`: a box at `[0, 0, 0]` has its base on the ground.
2. `export const settings` chooses the hour (`time`) first, because it decides most of the picture, then the machine (`console`: `pixel` unless asked) and this scene's own colours (`look`).
3. `export default function scene(s)`: `s.add(thing, tick)` puts something in, `s.shot(name, { from, to, lens, move })` is a camera, `s.lamp(at, { color, power, reach })` a light baked into the walls.
4. Whatever moves is a function of `t`, `s.phase(n)` or `s.wave(n)`, so that the film loops. Something another tick moves is added with `{ moves: true }`.
5. Shapes are `floor box wall archWall gable hip stairs column lathe tube blob picture scatter group`. All take `at`, `rot`, `scale`, `tex`, `color`, `texo`, `glow`.
6. Air is `water(s, { ... })` (two sheets at most; `puddle: true` under anything lit at night), `motes`, `rain`, `fall`.
7. `tex` is one of seventeen surfaces. Colours come out brighter than you write them: a sunlit wall starts near `#efe4cf`, not white.
8. Props are `name({ at, rot, scale, color, seed })` from `./lib/mc-props.js`. **Look them up, do not read the catalogue**: `node <skill>/scripts/find.mjs street lamp` gives the name, the size and the options, and says so when there is no such thing.
9. One camera move a shot, and a small one (0.5 to 1.5 m). Keep 1.5 m clear in front of every camera, and move the camera, never the wall.
10. Under 60,000 triangles is comfortable. `review` and `check` print the count and say when a camera is in a wall or the light is blown.

One section, not the file: `node <skill>/scripts/find.mjs --section scene WORDS-OF-ITS-HEADING`. Without a shell, the headings below are the `## ` lines of this file, in this order.

| Section | Read it when |
|---|---|
| Settings | you set `time`, `console`, `look`, `lens`, your own `sky` or fog, or sun shadows are missing (`shadowReach`, `shadowAt`) |
| The stage | you need `s.add`, `s.shot`, `s.lamp`, a light that changes (`s.dim`, `s.bulb`), or the list of camera moves |
| Shapes (`mc-shapes.js`) | you build walls, roofs, stairs or anything the library has no prop for; slopes |
| Water and air | there is a pool, a sea, a puddle, rain, snow, petals, dust |
| Surfaces | you choose `tex` and `texo`, paint a `sign`, or use a crushed `photo` |
| Props (`mc-props.js`) | you hang plants on a wall, build a street from photos, want snow on things, a train that stops, or many of one thing. The tables themselves are in [props.md](props.md) |
| Keeping it fast | the triangle count is over 60,000 |
| Going somewhere | the scene is inside a car, a train or a boat |
| Small and close | the whole place is under 3 m across: a table top, a cat's face |
| Things that go wrong | a camera is inside something, a dark slot shows under a wall, two flat things flicker |

The smallest scene that runs. A finished one to read is `assets/examples/*.js`, or the `scene.js` that `new.mjs --from` gave you.

```js
import { drift, pushIn } from './lib/mc-core.js';
import { box, floor, archWall, water, motes } from './lib/mc-shapes.js';
import { palm, fountain, phoneBox } from './lib/mc-props.js';

export const settings = { time: 'noon', console: 'pixel', seconds: 12, lens: 50, look: { vib: 1.45 } };

export default function scene(s) {
  s.add(floor([14, 20], { tex: 'tiles', color: '#7fd0cf' }));
  s.add(palm({ at: [6, 0, -4], h: 8, seed: 2 }));
  water(s, { size: [200, 200], at: [0, 0.4, -60] });
  s.shot('wide', { from: [1, 1.5, 11], to: [0, 2, -6], lens: 54, move: drift(1) });
}
```

## Settings

```js
export const settings = { time: 'noon', console: 'pixel', seconds: 16, lens: 50, shadowReach: 34, look: { vib: 1.45 } };
```

- `time`: morning, noon, golden, dusk, night, overcast. This decides most of the picture. Choose it first.
- `console`: **pixel** (the default: fat pixels, dirty walls, loud costumes), **cube** (tropical: acid greens, cyan, purple shade), **ps2** (moody, earthy, jagged; good at night), **ps1** (darker and grainier, with wobbling corners and swimming textures), **dream** (soft and clean, how you remember it rather than how it was). People can switch it live.
- More consoles: `8bit`, `handheld`, `16bit`, `n64` and `hd`, and what each is good for: [look.md](look.md), "The machines".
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
| `archWall([w, h, thick], { arches })` | `arches: [{ x, w, h, y }]` are openings you can walk through. `round: false` on an arch makes it square, for doors and windows; beside `arches` it squares them all |
| `gable([w, h, d], o)`, `hip([w, h, d], o)` | roofs. The ridge of a gable runs along x |
| `stairs([w, h, d], n, o)` | climbs toward -z |
| `column(h, o)`, `lathe([[r, y], ...], o)` | turned things |
| `tube([[x, y, z], ...], r, o)` | pipes, slides, rails, cables |
| `blob(r, o)` | rocks and lumps |
| `picture(texture, [w, h], o)` | a poster or a screen |
| `scatter(shape, spots, o)` | hundreds of one thing in a single draw. Every spot is `{ at: [x, y, z], rot, scale }`; a bare `[x, y, z]` will not do |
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

**Which props there are** is looked up, not read: `node <skill>/scripts/find.mjs bench`, `find.mjs "street lamp, phone box, puddle"`, `find.mjs --list town`. It prints the name, the size in metres and the options with their defaults, straight from the library, and says plainly when there is no such prop: then build it from the shapes above. Every table, for reading without a shell: [props.md](props.md) (plants, seaside and garden, town, street front, rooftop, station, snow, play and sky, year 2000, and everything indoors). A wrong name in an import stops `capture.mjs` at once with the nearest right ones.

**Wall plants and awnings** (`ivy`, `bougainvillea`) are measured from their *bottom* edge: to hang 3 m of ivy from a 7 m wall, put it at y = 4. `vines` is the other way round and hangs down from its y.

**A street from photos.** `terrace({ n, colors, slope, tex: { wall, door, window }, stage: s })` is a row of joined houses with real openings, and `ground(x)` on it gives the pavement height. Turn it with `rot: Math.PI / 2` for the side of a lane (the other side `-Math.PI / 2`, `slope` negated). For one house you must get exactly right, build the wall yourself and hang `doorway`, `casement`, `balcony`, `eave` and `wallLamp` on it; `tex` takes a crop of the real one.

**Snow.** Every prop takes `snow: 0..1`, trees included; leave it off things under a roof. `snowGround({ size, hills, prints })` is the ground, with `prop.heightAt(x, z)` for standing things on it, and `snowCap(object)` covers shapes you built yourself. Add `motes(s, { kind: 'snow' })`.

**A train that stops.** `train({ title, stop: { arrive, leave, x } })` brakes, stands with a door at `x`, opens, shuts and goes. `platform()` gives you `.top` and `.trackZ` to put it on.

For a lot of one thing use `palms(spots, o)`, `trees`, `bushes(spots, o)`, `streetLamps(s, spots)`, `skyline(s, { n, near, far, arc: [from, to], h: [low, high] })`.

## Keeping it fast

Under 60,000 triangles is comfortable and 120,000 is the ceiling. Every `capture.mjs` job prints the count (`triangles`). The expensive things are rooftops, apartments and skylines: use few, and far things as `skyline`. Big `floor` and `box` shapes are cut into a grid so that light has somewhere to land: a 46 x 45 m floor is about 3,400 triangles, so do not stack several, or give a floor `grid: 4` for bigger squares. Over 120,000 `check` warns and names what costs most. In an album the budget is for the whole album, not for each chapter.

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
