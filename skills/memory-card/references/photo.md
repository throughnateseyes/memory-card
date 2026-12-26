# Matching the camera of a photo

Do this before you build anything. If the camera is right, every spot you read off the photo lands where it should. If it is wrong, nothing you build will ever line up.

You read a few edges off the picture. `match.mjs` works out the camera and turns spots into metres.

## The steps

**1. Start.** `node <skill>/scripts/from.mjs my-place photo.jpg` makes the project and `refs/NAME-grid.jpg`. It looks for straight edges by itself and says how sure it is.

**2. Look at what it found.** `node <skill>/scripts/match.mjs my-place` draws `refs/NAME-match.jpg`. Open it. It is right when:

- the white grid (1 metre squares) lies flat on the floor, and its lines run with the walls
- green edges (across), blue edges (away from you) and yellow edges (upright) sit on real ones of that kind
- the red line is at eye height: heads of standing people are near it, wherever they stand on level ground

**3. Read edges off the grid picture.** Do this even when it was sure. A spot is `u,v`, shares of the picture from the top left. Aim for two or three of each kind, long ones, far apart:

- `z=u,v:u,v` runs **away from you**: floor boards, a side wall's skirting or ceiling line, a kerb, a row of eaves
- `x=u,v:u,v` runs **across**, square to those: the back wall's skirting, its ceiling line, a window sill in it
- `y=u,v:u,v` is **upright**: a corner of the room, a door frame. The ones near the left and right sides tell the most

If you look straight into a corner, call one wall's edges z and the other's x. Your reading may be a hundredth out: it uses the photo's own edge when there is one right beside yours.

**4. Give one size you know.** It sets the scale. `tall.door=FOOT:TOP@2.05` is best, with the foot on the floor. Rough sizes: door 2.05, table 0.75, chair seat 0.45, kitchen counter 0.9, ceiling 2.5, person 1.7, car 1.45 high and 4.2 long. `eye=1.6` is a standing person holding a phone. Give two if you can: it says when they disagree.

**5. Name the places** (next section), run it, and open the picture again. Fix the spots that are off. Keep the items in a text file so you can change one and run it again.

**6. Paste** the lines it prints into `scene.js`. Walls run along x and z, so build them square. Then compare: the `compare` line from `from.mjs` puts the photo beside your shot.

## Places

| Item | Means |
|---|---|
| `sofa=0.3,0.7` | that spot on the floor |
| `cup=0.4,0.6@0.75` | on something 0.75 m high |
| `tree=0.8,0.4@30m` | 30 m away, for anything above the eye line outdoors |
| `wall.back=x:0.5,0.6` | a wall along x with its foot at that spot. `z:` for one that runs away from you. `x:0.5,0.1@2.5` when you see only its top, 2.5 m up. `SPOT:SPOT` for one that stands askew |
| `clock=0.6,0.3@back` | on that wall |
| `bulb=0.5,0.1@sofa` | straight above that place |
| `tall.lamp=FOOT:TOP` | how tall it is |
| `wide.rug=SPOT:SPOT` | how far apart on the floor |
| `box.table=A:B:C@0.75` | three corners in order, here of a top 0.75 m up. Without the `@` they are on the floor. A fourth spot, straight above B, gives the height |

`--origin sofa`, or `--origin back+side` for the corner of two walls, makes that spot 0, 0, 0. A place called `ceiling`, read on a wall, sets how high the walls are drawn.

Every place comes with `±`: how far it moves if your reading slips a little. Far things near the eye line move a lot. Read those on a wall, or say how far away they are.

The same in `scene.js`:

```js
const cam = matched({ eye: [0, 1.51, 0], yaw: -22, pitch: -20, roll: 2.5, lens: 70, aspect: 0.75 });
const at = (u, v, o) => seen(cam, u, v, o);
at(0.35, 0.405)                                   // on the floor
at(0.5, 0.37, { y: 0.75 })                        // on a table
at(0.73, 0.3, { wall: { z: -6.7 } })              // on the back wall. { x: 2 } for a side wall
at(0.65, 0.385, { over: at(0.656, 0.515) })[1]    // how high that is, above that foot
const t = seenBox(cam, [[0.362, 0.38], [0.655, 0.397], [0.715, 0.362]], { y: 0.75 });
s.add(box(t.size, { at: t.at, rot: t.rot }));
```

## One, start to end

A made-up room, seen by somebody holding a phone a little crooked: floor boards, a table, a rug, a back wall with a window.

```
# room.txt
z=0.39,0.745:0.135,1.0      # a gap between two boards
z=0.905,0.41:0.94,1.0       # another, far to the right
z=0.0,0.092:0.245,0.128     # the left wall meets the ceiling
x=0.245,0.128:1.0,0.065     # the back wall meets the ceiling
x=0.32,0.383:0.99,0.40      # the back wall's skirting
y=0.245,0.135:0.262,0.25    # the corner of the room
tall.leg=0.656,0.515:0.65,0.385@0.75
wall.back=x:0.85,0.407
sill=0.727,0.297@back
ceiling=0.6,0.099@back
box.table=0.362,0.38:0.655,0.397:0.715,0.362@0.75
box.rug=0.205,0.56:0.03,0.747:0.778,0.735
```

`node <skill>/scripts/match.mjs my-room room.txt` prints:

```
camera   lens 70° up and down (±3), eye line 0.24 of the way down (±0.006), looking 20° down, turned 22° left (±1), tilted 2.5°. The photo's own edges agree
fit      6 edges, 0.1% of the picture out on average; z1 disagrees most, 0.2%
scale    camera 1.51 m up (±5%)
wall     back: z = -6.73  ±0.2 m
place    leg      [-0.81, 0, -3.78]  0.75 m tall  ±0.1 m
place    sill     [-0.99, 0.97, -6.73]  ±0.1 m
place    ceiling  [-1.86, 2.62, -6.73]  ±0.1 m
place    table    [-1.39, 0, -4.09]  box([1.4, 0.75, 1.06], rot -0.12)  ±0.1 m
place    rug      [-1.22, 0, -2.35]  box([1.82, height?, 1.45], rot 0.36)  ±0 m
```

The room was really built with a 70° lens, 1.5 m up, turned 22°, tilted 2.5°, with the wall at -6.62 and the ceiling at 2.6. The table is truly 0.9 deep, not 1.06, and stands square: its near corner was read a hair low. Read numbers are a start. Round them to what such a thing would be.

## When it says CHECK

- **"z2 looks like it runs along x."** You named it the wrong way round.
- **"z2 is 1.6% out."** Read it again. If it is still out it is not truly level or square: a sagging gutter, a rug laid askew, a ramp. Leave it out, or call it `a=` when it is level but runs its own way.
- **"These edges do not fix the lens."** Normal when you look straight at a wall or straight down a street. Sizes across are fine, distances are not. Add the edge it asks for. Or give a length that runs away from you next to another known size, `wide.car=SPOT:SPOT@4.2` with `eye=1.6`. Or `--lens` when you know it. A phone photo straight from the camera often has its lens written in it, and that is used by itself; pictures sent through chat apps have lost it.
- **"The known sizes disagree."** One foot is not on the floor, or a size is wrong.

## Places that are not a level floor

- **A street that climbs.** The far ground is above the eye line, and that is right. Do not use kerbs or the foot of the walls as z edges: they climb too. Sills, lintels and balconies are level, so use those. Set the scale with one door near you, `tall.door=FOOT:TOP@2.05`: height 0 is then that doorstep, and the camera height it prints is above the doorstep, not above your feet. The floor grid only holds around that door. Read the rest on its wall (`wall.left=z:` through the same doorstep, then `@left`), and build the ground to rise and meet it.
- **By the sea or a pool.** `sea=u,v:u,v` along a sea horizon gives the eye line exactly. Height 0 is whatever your floor spots are on: with the water as the floor, `eye=` is your height above the water.
- **A straightened picture.** In many photos of buildings the walls were made upright afterwards. The uprights stay parallel right to the edges although the eye line is far above or below the middle. No tilted camera sees that, so no lens fits. Use `level(1.6, 0.8, 70)` with the eye line you see and a lens of 65 to 75, place things by hand along the street, and judge it with `compare`. Rooflines will lean in a little more than in the photo.
- **Close up, or inside a car.** No floor and no standing eye. Take the tilt and the lens from what is straight (a dashboard, a door top, a seat edge), set the scale with one thing you know (`wide.phone=A:B@0.15`, a cat's head is 0.1 wide, a head rest 0.28), and place the rest by eye with `compare`. See "Small and close" in scene.md.
- **Nothing straight** (a wood, a beach, a face). Say where the eye line should be: `level(1.6, 0.45, 60)`. Heads of standing people are a good guide.

## Videos

`from.mjs` solves the first frame of every shot, and the camera move starts from there. To make one exact, name that frame: `match.mjs my-place clip-1 z=...`, then put the `matched(...)` it prints in that shot, in place of the one that is there, and leave its `move` alone. Frames are numbered as in the grid, left to right.
