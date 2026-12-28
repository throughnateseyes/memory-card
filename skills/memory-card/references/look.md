# Why it does not look right yet

**In ten lines.** Read this page when a picture is not dreamy and you cannot say why. Usually it is one of these:

1. The light comes from behind the camera, so everything is flat. Turn the place or change the hour.
2. Nothing is nearly white, so the eye has nowhere to go. Or everything is, and `check` reports `blownPct`.
3. There is no distance (add something far, pale and still) or no near (a dark shape at one edge).
4. Too many colours: two families and one small loud accent.
5. Too new, or too full: stain it, and take a third of the props out.
6. Grey or milky: raise `look.vib`, give `look.shadow` a colour, let a corner go black.
7. The camera is at the wrong height: 1.2 to 1.8 m, or high in a corner, or 0.3 m over water.
8. The machine is `pixel` unless somebody asks for another; all ten work on every scene.
9. Each place has exactly one strange thing, ordinary and in the wrong place, played straight.
10. From a reference you take the light, the colour and the camera, never the characters, logos or layout.

One section, not the file: `node <skill>/scripts/find.mjs --section look WORDS-OF-ITS-HEADING`. Without a shell, the headings below are the `## ` lines of this file, in this order.

| Section | Read it when |
|---|---|
| (the list under this table) | always first: twelve faults in order, the first that applies is usually it |
| The machines | they ask for 8-bit, handheld, 16-bit, PS1, N64, a remaster; or you tune `look` beyond scene.md |
| Six recipes | you are choosing a place and an hour, and want to know what carries each |
| The year 2000 | it should feel like a 2001 menu or a mall, not a village |
| The strange thing | you are choosing the one detail that should not be there |
| Taking from references without copying | you were given screenshots or a named game |

The look comes from a handful of choices. Go down this list in order; the first that applies is usually the fault.

1. **The light comes from behind you.** Everything is evenly lit and flat. Turn the place, or choose another time, until the sun comes from the side or from ahead and every big shape has a lit face and a shaded one.
2. **Nothing is bright.** The eye needs one place to go that is close to white: a sunlit wall, the sky through an arch, a shop window. Everything else is there to lead to it.
3. **Everything is bright.** `check` reports `blownPct`. Over 1.5, make the walls darker in colour; do not dim the sun.
4. **No distance.** Add something very far away, pale and still: a lighthouse, towers, a hill, a boat. Haze does the rest. This is the strongest single tool for longing.
5. **No near.** Put a dark shape close to one edge of the frame: a pillar, a leaf, a railing. Never in the middle.
6. **Too many colours.** Choose two families (cream and aqua; peach and violet; blue and one warm window) and one small loud accent, such as a red parasol. Nothing else gets to be saturated.
7. **Too new.** Real levels were stained, mossy and patched. Raise `stain`, `moss`, `rust`. Grow something on the biggest wall.
8. **Too full.** These places are nearly empty. Take out a third of the props and look again.
9. **Neon by accident.** `cube` pushes colour hard. Mix a third of grey into yellows, greens and anything that shines before you use it.
10. **Wrong height.** Cameras in these games sat at 1.2 to 1.8 m, or high in a corner looking down. Water shots go very low, 0.3 m above the surface.

11. **Too clean, too smooth.** Then it is not the era. Leave `hd` and `dream`, keep `worn` at 1, and never fix a jagged edge.
12. **Grey, or milky.** The era was loud. Raise `look.vib` to 1.4 or more, give `look.shadow` a colour, and let the darkest corner go nearly black (`look.black`).

## The machines

`settings.console` is the machine the level runs on. Use `pixel`, the default, unless the person asks for another or the memory plainly belongs to one (a game played in the back seat of a car: `handheld`). Anyone can change it in the level's menu, under Look, and every machine works on every scene: outdoors, indoors, night, faces close up.

| `console` | In the menu | What you get | Good for |
|---|---|---|---|
| `8bit` | 8-bit | 16 fixed harsh colours, big flat pixels, black outlines. The worst, on purpose | a joke, a title card, "level one" |
| `handheld` | Handheld | four greens, dots between them, a faint screen grid | under the covers, a long car journey |
| `16bit` | 16-bit | crisp pixels, outlines, light in flat steps, neat checker shading | storybook, hand-drawn |
| `pixel` | 32-bit | fat pixels, dirty walls, loud costumes | nearly everything |
| `ps1` | Wobble | corners jitter, textures swim, grain, a dark distance | eerie, lonely, late |
| `n64` | 64-bit | chunky and soft: smeared textures, thick fog the colour of the sky, toy colours | bright, friendly, foggy |
| `ps2` | 128-bit | moody, earthy, jagged | night |
| `cube` | Cube | tropical: acid greens, cyan, purple shade | sun and water |
| `dream` | Dream | soft and clean | how you remember it |
| `hd` | Remaster | the same models and textures, sharp, at full size, no dither | "the re-release" |

- Other names that work wherever a console is named (`settings.console`, `--console`, `?console=`, `stage.setConsole`): `nes` is `8bit`; `gameboy` and `gb` are `handheld`; `snes` is `16bit`; `remaster` is `hd`. The menu names work too. A name that does not exist stops with a list of the real ones.
- See all ten on your scene in one picture: `node scripts/capture.mjs <project> consoles=3`. One of them on any job: `--console handheld`.
- `8bit`, `handheld` and `16bit` set their own brightness from the picture, so a night room and a noon beach both come out readable. The others do not: a scene's `look` belongs to its own console only, so a dark room can come out as bright as noon on `n64` or `hd`. Check the sheet, and tune each machine with `looks`, below.
- Rain on `8bit` and `handheld` is drawn fewer, thicker and solid by itself, light at night, and by day dark against the sky. `wetGlass` too. If it is still hard to read from indoors, make the window bigger or go nearer.
- On `handheld`, `check` says "nearly one colour". That is the machine, not a fault.
- Words stay readable: on `8bit` and `handheld` they are drawn twice as fine as the picture, and on `handheld` with a dark ring, light letters and dark panels.
- `ps1` used to be `pixel` with a wobble. For exactly that: `console: 'pixel', look: { snap: 1, affine: 1, dither: 1.6, vib: 1.25, shadow: [1, 1, 1] }`.

- **`looks`**: one tuning for each machine. `look` is for the scene's own console. `looks` is put on top of whichever machine is being shown, and leaves the others alone:

```js
export const settings = { time: 'night', console: 'pixel', look: { expo: 0.8 }, looks: { n64: { expo: 0.6 }, hd: { expo: 0.65, black: 0.05 }, ps1: { expo: 0.7 } } };
```

It takes everything `look` takes. Look at one with `still=3 --console n64`.

`look` tunes a scene's own console, as in scene.md. These are extra, and work on any console:

- `palette`: the colours of `handheld` and `8bit`. A name, or your own list of 2 to 16. `handheld`: `'green'` (as it comes), `'pocket'` (greys), or `look: { palette: ['#201030', '#ff5a8a', '#ffe9c0'] }`, which is sorted dark to light for you. `8bit`: `'harsh'`, or your own, where each pixel takes the nearest.
- `level` (0 to 1): how far the machine sets its own brightness. `lcd` (0 to 0.3): the screen grid.
- `edge`, `ink` (0 to 1): outlines where depth jumps, and where colour does. `bands` (1 to 2): light in flat steps, more is finer. `flat` (0 to 1): how much of the texture is painted out.
- `smear` (0 to 3) and `blurx` (0 to 1): `n64`'s stretched textures and sideways blur. `grain` (0 to 1): `ps1`'s noise. `fog: { near, far, dark, sky }`: fog pulled closer (`near`, `far` under 1), darker, or tinted towards the sky.

## Six recipes

| Place | Time | What carries it |
|---|---|---|
| A flooded courtyard, a hotel pool, a resort nobody runs any more | noon | shallow aqua water over pale tiles, white arches, pink flowers, sea to the horizon |
| Rooftops, a school roof, a train platform | golden | washing lines, long shadows, one airship, peach haze between towers |
| A shop at 2 a.m., a car park, a bus stop | night | one lit window, puddles, a blue world around one warm or white light |
| A hillside town, a garden, a hub world | morning | steps, moss, low sun through leaves, pollen |
| A station by the sea, a motorway, a fairground closing | dusk | lamps just coming on, violet sky, silhouettes |
| An empty mall, a hospital garden, a playground in drizzle | overcast | grey light, one saturated object, almost no sound |

## The year 2000

Chrome that mirrors a blue sky. Translucent coloured plastic. Capsules, orbs, rounded rectangles. Aqua, silver, lime, tangerine. `chromeBlob`, `capsule`, `atrium`, `bubbleChair`, `orbs`, `crt`, `boombox`, `savePoint`, `warpPad`. One or two of these in a natural place is Y2K; ten of them is a museum.

## The strange thing

It works when it is ordinary in itself and wrong only in where it is, when it is small in the frame, and when nobody in the scene seems surprised.

Good: a phone box on the sea, ringing. A lift door in a field. A television in a car park showing somewhere sunny. A swimming pool with a staircase that carries on down. Every clock right except one.

Weak: a giant floating eye, a glitch effect, a monster, a message on a wall. Those explain themselves.

## Taking from references without copying

Say what a picture *does*, in light and space, and use that: "white walls almost burnt out, water the only strong colour, camera low, a tower that you cannot reach". Never its characters, buildings you could name, logos, lettering, music or interface. If somebody could say which game it is from, change it until they can only say which *year*.
