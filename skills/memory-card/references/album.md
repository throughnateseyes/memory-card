# Many pictures, one memory

Somebody gives you several pictures, or clips, and wants one thing back. `album.mjs` starts one project out of all of them. `S` is `<skill>/scripts/capture.mjs`.

```bash
node <skill>/scripts/album.mjs my-day lane.jpg stop.jpg pool.jpg --names lane,stop,pool --times morning,noon,dusk --title "A day somewhere warm"
node <skill>/scripts/album.mjs my-street a.jpg b.jpg c.jpg --same --names left,mid,right
node <skill>/scripts/album.mjs my-day lane1.jpg+lane2.jpg pool.jpg          # + joins pictures of one place inside a chapter
```

`--names` needs one name for each **picture**, in order, joined or not: `lane1.jpg+lane2.jpg pool.jpg --names lane,lanes,pool`. A chapter takes the name of its first picture.

Every picture is measured as `from.mjs` measures one, and kept apart by name in `refs/`: `NAME-grid.jpg` (open these), `NAME-1.jpg`, `NAME.json`. It writes a first `scene.js` that already has the chapters or the cameras. `from.mjs` with more than one file does the same. A `scene.js` that is already there is never touched: what it would have written goes to `refs/album-scene.js`.


**In ten lines.**

1. `node <skill>/scripts/album.mjs my-day a.jpg b.jpg c.jpg` starts ONE project from several pictures or clips. Each is measured as `from.mjs` measures one, and kept by name in `refs/`.
2. Open every grid first and decide: is it one place seen several times (`--same`), or different places (`--chapters`)? `a.jpg+b.jpg` joins two pictures of one place inside a chapter.
3. **One place**: build it once. Every picture gets a camera of its own, tied to the first by spots on the ground that both show (`tie`), and `compare` with nothing after it checks them all.
4. **Different places**: a chapter for each, in order, in ONE film and ONE level. Each has its own hour and sky.
5. Make the people and pets once, before the chapters, so the same ones are in every place.
6. Plan what is carried from the first chapter to the last, and an ending that answers the beginning.
7. Three chapters of 4 to 6 seconds is the best size; five is the most. Two shots a chapter at most.
8. `way()` is a spot that leads to another chapter; the level walks from chapter to chapter and its menu lists them.
9. `check`, `review`, `storyboard`, `clip`, `play` and `bundle.mjs` take the whole album as one project.
10. Ask of the film: would somebody who was not there know it is the same person, the same day, and what was carried?

One section, not the file: `node <skill>/scripts/find.mjs --section album WORDS-OF-ITS-HEADING`. Without a shell, the headings below are the `## ` lines of this file, in this order.

| Section | Read it when |
|---|---|
| First: one place, or several? | always, before you build: the table that decides it |
| One place, several pictures | the pictures show one room, street or garden: the anchor, `tie`, placing from the best picture |
| Different places: chapters | the pictures show different places: the five lines to plan, `chapter()`, a picture that is not the shape of the film, the level and `way()` |
| Look at it | you check an album: what each job shows for one |

## First: one place, or several?

Open every grid and decide. The script guesses from colours and light and says so; you see more than it does.

| The pictures show | It is | Say |
|---|---|---|
| the same room, street or garden, from other spots or at other moments | **one place**: one scene, a camera for each picture | `--same` |
| different places, or one place on days that have nothing to do with each other | **chapters**: one small place for each, in order | `--chapters` |
| both: two of the kitchen, one of the beach | chapters, with the kitchen's two joined | `kitchen1.jpg+kitchen2.jpg beach.jpg` |

When they disagree: the same place with different furniture or weather is one place, built as the picture they care most about shows it (ask, or take the first). The same place by day and by night is one place when the story is about the place, two chapters when it is about time passing. People who are in one picture and not in another are in the cast all the same.

When they say two pictures are the same place and they plainly are not, build **one** place with a side for each: the first picture's walls and things on one side, the second's round the corner or facing it, and a camera for each. Say so in one line: "These look like two different rooms, so I put them next to each other."

## One place, several pictures

Build it once. Each picture then checks the same model from another side, so it gets more faithful than one picture can make it.

1. **The first picture is the anchor.** The place is built in its space. Make its camera exact as for any photo: [photo.md](photo.md).
2. **Tie the others to it** with spots **on the ground** that both pictures show: the foot of a post, a drain, a corner of a rug. Read each off both grids.

```js
import { tie } from './lib/mc-album.js';
s.shot('left', { ...matched({ ... }), ref: 'refs/left-1.jpg' });
s.shot('mid', { ...tie(s.shots.left, matched({ ... }), [[[0.47, 0.96], [0.32, 0.96]], [[0.94, 0.93], [0.79, 0.93]]]), ref: 'refs/mid-1.jpg' });
```

Each pair is `[[across, down in the anchor], [across, down in this picture]]`. One pair moves the camera to where it stood. Two or more also turn it and set its height: choose spots far apart, at different distances. If the camera stood still and only turned (frames of one clip that looks along a street), add `{ stay: true }` after the pairs; one pair is enough then.

3. **Place things from the picture that shows them best**: `at.left(0.47, 0.96)`, `at.right(0.9, 0.67, { wall: { z: -15 } })`. Something only one picture shows comes from that picture.
4. **Check them all at once**: `node $S my-street compare` saves `frames/compare-NAME.jpg` for every shot that has a `ref`, each in its picture's own shape, and prints what `tie` did. `miss` is how many metres the pairs still disagree by: over half a metre, read the spots again. Fix what is wrong in all of them before what is wrong in one.
5. **The film** goes from camera to camera, about 5 seconds each. Something should cross from one into the next: a walker, a tram, a cat that looks up.

## Different places: chapters

Plan before you build. Write these five lines down:

- **Who.** One or two people, perhaps a pet. They are in every chapter, dressed the same unless the day says otherwise (a coat off at noon).
- **The order**, and the hour of each. A day that moves on (morning, noon, dusk) ties places together that have nothing else in common.
- **What is carried through.** One small thing you can see: an orange, a red balloon, a letter, a tune somebody whistles. It appears in the first chapter and is in every one after.
- **How each place hands over to the next.** They walk out of frame on the right and come in from the left. They look up, and the next sky is there.
- **The ending.** It answers the beginning: the thing found in chapter one is given away, or let go, in the last. The film loops, so the last picture should not mind being followed by the first.

Three chapters is the best number; five is the most a short film can hold. With 4 to 6 seconds a chapter there is room for one thing to happen in each, so give each two shots at most: the picture's own camera, and one close to the people.

```js
import { chapter, way } from './lib/mc-album.js';

export const settings = { title: 'A day somewhere warm', console: 'ps2' };      // no time here: each chapter has its own

export default function scene(s) {
  // the cast: made ONCE, before the chapters, so the same two are in every place
  const noa = person({ name: 'Noa', hair: 'braid', outfit: 'summer', extras: ['strawHat'] }), pip = animal('dog', { name: 'Pip', breed: 'terrier', follow: noa }); s.add(noa); s.add(pip);

  chapter(s, 'lane', { title: 'The lane', time: 'morning', ref: 'refs/lane-1.jpg', start: { at: [-1, 0, -4], face: Math.PI } }, (s) => {
    s.shot('lane', level(1.6, 0.79, 70));              // build the place exactly as in any scene.js
    s.add(floor([26, 90], { tex: 'cobble' }));         // what is added here is seen in this chapter only
    way(s, { at: [0, 0, -20], to: 'stop', prompt: 'Up to the tram stop' });      // in the level: stand here and press E
  });
  chapter(s, 'stop', { title: 'The tram stop', time: 'noon', ref: 'refs/stop-1.jpg' }, (s) => { /* ... */ });

  beats(s, [                                           // ONE film. The place changes with the camera
    { shot: 'lane', seconds: 5, do: { Noa: { do: 'walk', from: [0, 0, -5], to: [0, 0, -8] } } },
    { shot: 'stop', seconds: 5, do: { Noa: { do: 'walk', from: [4, 0, -6], to: [2, 0, -6] } } },
  ]);
  s.hero = noa;                                        // and one level: walk from chapter to chapter
}
```

- Every chapter is built round the same middle, `[0, 0, 0]`, and only one is in sight at a time. So places never have to fit together, and each keeps its own hour, sky, lamps, water and baked light.
- **Options of a chapter**: `time`, `sky`, `ref` (its picture), `start: { at, face }` (where the hero arrives), `title` (its name in the menu), `join`, and `lens`, `bloom`, `flare`, `wind`, `shadowAt`, `shadowReach`, `tint`, `look` when it needs its own.
- **One build function can serve two chapters**, for the same place at two hours: `const lane = (tag) => (s) => { s.shot('lane' + tag, ...); ... }`, then `chapter(s, 'early', { time: 'morning' }, lane('Early'))` and `chapter(s, 'late', { time: 'night' }, lane('Late'))`. Only the shot names have to differ. Everything is built twice, so watch the triangles.
- **Shot names are shared** by the whole album: `lane`, `laneNear`, not `wide` twice. The first shot made in a chapter is the one that matches its picture.
- **People move between chapters by themselves**: the first act somebody has in a new shot puts them there. Give everybody an act with `to` or `from` in the first beat of each chapter, or they stand where the last chapter left them.
- **Something carried**: `noa.hold(thing, { from: 3.7, until: 13.75 })` runs across chapters, because Noa does.
- **From one chapter to the next** the film sweeps squares of the coming sky across the picture: under a second, and it needs nothing from you. `chapter(..., { join: 'cut' })` cuts hard into that chapter, `'fade'` dips to its sky. For all of them: `album(s, { join: 'cut' })` before the first chapter. Where the film loops it cuts.
- **Sound**: one tune for the whole film, and each place its own air. `s.album.span('lane')` is `{ from, to }` in seconds: `sound(s).ambience('harbour', { ...s.album.span('lane'), fade: 0.4 })`.
- **Words are off**, as always. `chapter: 'Morning. The lane'` on the first beat of a chapter is drawn only when they ask for words ([words.md](words.md)).

### A picture that is not the shape of the film

A tall photo's camera looks steeply up in a wide film, and a wide photo loses its sides in a tall one. `both()` gives one shot two cameras: the picture's own for frames of its shape, and one you choose for the other.

```js
import { both } from './lib/mc-album.js';
s.shot('lane', both({ ...level(1.6, 0.79, 70), aspect: 0.609 }, { from: [-0.7, 1.35, 0.4], to: [-0.5, 2.7, -10], lens: 58 }));
const at = (u, v, o) => seen(s.shots.lane.picture, u, v, o);        // measure with the picture's camera, whichever is filming
```

`compare` draws the picture's shape, so it always shows the picture's camera.

### The level

`way()` is a spot that leads to another chapter. A ring of light marks it while you play, never in the film; `pad: false` when your scene has a door or a gate there. `auto: true` takes you through by walking into it, `arrive: { at, face }` sets where you come out. Ways are kept in `s.spots`, beside the things to find. Inside a chapter, `s.spots = [...]` sets that chapter's own things and leaves its ways alone, before or after; written outside the chapters it sets the things found everywhere. Pets with `follow` come along. The menu gets a **Chapters** page by itself, with a picture of each, to jump straight to one. Give every chapter a way out and a `start`; `check` says which are missing.

## Look at it

```bash
node $S my-day check                    # also: a chapter with no camera, never in the film, on for under 3 s; no way in or out; nobody in every chapter
node $S my-day review                   # the whole film, cut by cut, in one small picture: does each chapter read in three frames? (storyboard=3 is the same, large)
node $S my-day compare                  # every picture beside its chapter's camera, one JPEG each
node $S my-day clip --size 1080p        # ONE film, all chapters, with sound.  --size reel for the tall one
node $S my-day play                     # walks every chapter and tries every way: it says when one leads somewhere else
node <skill>/scripts/bundle.mjs my-day my-day.html      # the whole album in one file. The pictures in refs/ stay at home
```

`--shot lane` shows one camera with its own chapter round it. `--time dusk` puts every chapter at that hour, to try one; without it each has its own.

Be hard on it. Ask of the review: would somebody who was not there know it is the same person, the same day, and what was carried? Ask of each compare: would somebody who was there know the place?
