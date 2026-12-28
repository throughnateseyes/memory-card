# Story
`mc-story.js` turns a scene into a small film: which camera, for how long, and who does what. You write a list of beats. Do it when the place and the cameras are good, and before sound.

**The default is 10 to 15 seconds, 4 to 6 cuts, and no words**, because most people post these as they are or put their own text on in an editor. Nothing you write in `title`, `say` and the rest is shown or heard until words are turned on: [words.md](words.md).
**In ten lines.**

1. `beats(s, list, { words, theme })` is the film: each beat is one cut, in order. Only `shot` is required. Do not also call `s.film()`.
2. One small change: at the end something is different from the start. If you cannot say it in six words, it is two films.
3. Every cut shows something new: a face, a hand, a thing, the place again. Cut on a movement.
4. Acting goes in the beat: `do: { Name: 'sit' }`, or `{ do: 'walk', to, by, then }`, by the name you gave them. Times count from the start of the beat.
5. `seconds` on a beat sets its length; `move` is the camera (`'push-in'`, `'pull-back'`, `'drift-right'`, `'still'`).
6. Words (`title`, `say`, `narrate`...) may be written in, and stay off unless the user asks: words.md.
7. `shape(name, {})` lists what one of the five ready-made stories needs, and fills it in.
8. The film loops: end on another shot than the first, or put them back, or let the last beat fade.
9. `node <skill>/scripts/capture.mjs my-place review` shows every cut at three moments and prints what `check` found: a cut where nothing happens, a seam, somebody hidden.
10. Look up an act, a move or a field: `node <skill>/scripts/find.mjs walk to`, `find.mjs --list acting`.

One section, not the file: `node <skill>/scripts/find.mjs --section story WORDS-OF-ITS-HEADING`. Without a shell, the headings below are the `## ` lines of this file, in this order.

| Section | Read it when |
|---|---|
| A whole film | you want one to copy: 12 seconds, five cuts, no words |
| Telling it without words | always, before you write a beat |
| Beats | you write the list: every field of a beat, and "Acting" for what `do` takes |
| Five shapes | you want a ready-made story to fill in |
| Cameras for beats | you choose the shot for a kind of beat |
| Loops | the end does not meet the beginning |
| Reading it back | `check` or `review` printed a note about the story |

## A whole film
12 seconds, five cuts, a girl and a cat, and not a word. This runs as it is.

```js
import { pushIn } from './lib/mc-core.js';
import { box, water } from './lib/mc-shapes.js';
import { bench, streetLamp, track } from './lib/mc-props.js';
import { person, animal } from './lib/mc-cast.js';
import { beats } from './lib/mc-story.js';

export const settings = { time: 'golden', console: 'pixel' };   // no seconds: the beats set the length

export default function scene(s) {
  // a platform with the sea on both sides of it
  s.add(box([26, 1.2, 3.4], { tex: 'concrete', color: '#e2d3b8', at: [0, -1.2, 0] })); water(s, { size: [260, 260], at: [0, -0.9, -60], clear: 2 });
  s.add(track({ len: 26, at: [0, -0.95, -3.6] })); s.add(bench({ at: [2.7, 0, 0.9], rot: Math.PI })); s.add(streetLamp({ kind: 'classic', at: [-3.4, 0, -1.2], stage: s }));

  s.add(person({ name: 'Nell', age: 'teen', hair: 'bob', outfit: 'hero', at: [0.4, 0, -0.6], rot: Math.PI }));   // rot Math.PI: she looks out to sea
  s.add(animal('cat', { name: 'Biscuit', at: [-5, 0, -0.4], rot: Math.PI / 2 }));

  s.shot('wide', { from: [2.6, 1.7, 7.4], to: [-0.6, 0.9, -4], lens: 44, tallFrom: [0.8, 1.7, 7.6], tallTo: [-0.6, 0.9, -4], tallLens: 44 });
  s.shot('near', { from: [-2.6, 0.75, -2.3], to: [0, 0.4, -0.5], lens: 44, tallFrom: [-2.5, 0.8, -3], tallTo: [-0.3, 0.3, -0.5], tallLens: 46 });

  s.shot('face', { from: [-0.3, 0.75, -2], to: [0.35, 0.72, -0.6], lens: 34, tallLens: 34 });

  beats(s, [
    { shot: 'wide', seconds: 3, move: 'push-in', do: { Biscuit: ['walk', { to: [-0.5, 0, -0.6], by: 5 }] } },
    { shot: 'near', seconds: 2.4, move: pushIn(0.3), do: { Nell: { do: 'look', at: 0.8, at3: [-0.5, 0.2, -0.6] } } },       // a small sound: she looks round
    { shot: 'face', seconds: 2, feel: { Nell: 'surprise' }, do: { Nell: { do: 'crouch', face: [-0.5, 0, -0.6] } } },
    { shot: 'near', seconds: 2.4, feel: { Biscuit: 'heart' }, do: { Biscuit: { do: 'sit', face: [0.4, 0, -0.6] }, Nell: { do: 'reach', at: 0.3, at3: [-0.5, 0.3, -0.6] } } },
    { shot: 'wide', seconds: 2.2, fadeOut: true, do: { Nell: { do: 'sitFloor', face: Math.PI }, Biscuit: { do: 'sit', face: Math.PI } } },   // both looking out to sea
  ]);
}
```

Look at it with `node <skill>/scripts/capture.mjs my-place storyboard=3`, then again with `--size reel`. Three frames a beat is enough to see an action happen.
## Telling it without words
- **One small change.** At the end something is different from the start: a cat has moved closer, a light is on, a present is open, someone has gone. If you cannot say it in six words, it is two films.
- **If they told you a true thing, that is the change.** "The dog always takes one sock": the film is the dog taking the sock. Show it, with acting, a cut and a sound; never write it. A true thing that is only words (a family phrase, a joke) does not go in the film at all: it goes on something you find in the level. See [gift.md](gift.md).
- **Every cut shows something new**: a face, a hand, a thing, the place again. The same angle twice in a row is dead time. Cut on a movement, just as somebody turns.
- **Big, then small, then big.** Wide to know where we are, close to care, wide to leave. The close shots carry it, so give one to a face and one to a thing.
- **Reactions do the talking.** Somebody looks before we see what at. Then we see it. Then the face again.
- **Let sound say it**: a phone, a latch, a meow off screen, the music stopping. See sound.md.
- **`feel`**, when a face is too small to read: a heart, a "!", a note over somebody's head for a second and a half. One or two in a film.
- **The first frame is the thumbnail.** Start on the best picture, bright and already moving. No fade in from black unless the film loops on it.
- Two to three seconds a cut. Hold one shot longer, the one that matters, and cut everything that only repeats.
## Beats
`beats(s, list, { cast, words, theme, voice, portraits })`. Each beat is one cut. It films them in order, so do not also call `s.film()`. Only `shot` is required.

| Field | What it does | Seconds |
|---|---|---|
| `shot`, `seconds` | the name of an `s.shot()`, and the length. Left out, a beat is 2.6 s. With words turned on, it is as long as its words need, 3 at least | |
| `move` | camera move for this cut, in place of the shot's own | |
| `fade`, `fadeOut` | `true` or seconds: in from black at the start, out to black at the end | 0.6 |
| `feel` | a feeling over a head: `{ Nell: 'heart' }` or `{ Nell: { icon: 'heart', at: 1, seconds: 1.5 } }`. surprise question heart star tear sweat music sleep angry idea dots | 1.6 |
| `photo` | a photograph is taken and the world holds still | 3 |
| `do`, `job` | the acting, below. `job` is a note to yourself, never shown | |
| `title`, `say`, `think`, `narrate`, `item`, `timecard`, ... | words, for when they are asked for: [words.md](words.md) | |

Several places in one film: each is a chapter with shots of its own, and the place changes with the shot of the beat. [album.md](album.md)

**Moves**: `still`, `push-in`, `pull-back`, `drift-right`, `drift-left`, `orbit-right`, `orbit-left`, `crane-up`, `crane-down`. By name they are gentler on close shots than on wide ones. For an exact amount use the functions from `mc-core.js`: `pushIn(0.3)` is 0.3 m.
### Acting
`do: { Name: ... }`, by the name you gave the person or animal. All of these work:
```js
do: { Nell: 'wave' }                                              // one thing, at the start of the beat
do: { Nell: ['walk', { to: [1.4, 0, -0.6], by: 2.5 }] }           // with options
do: { Nell: { do: 'sitFloor', at: 1 } }                           // the same, as an object
do: { Nell: [['walk', { to: [1.4, 0, -0.6] }], { do: 'nod', at: 2.5 }], Biscuit: ['sit', 'meow'] }   // a list, and two actors
do: { kite: (t, thing, k) => { thing.position.y = 3 + k; } }      // anything else: name it with cast: { kite }
```
- **Times count from the start of the beat**, not of the film. That goes for `at`, `by` (arrive by) and `until`.
- Options: `to` (a point, or a list of points to walk through), `speed` in metres a second, `face` (a point, or radians), `then` (what to do on arriving), `for` (seconds), `mood`, `hand`. `at3` is what `look`, `point` and `reach` aim at: a point, a character or `'camera'`.
- **A pose lasts until the next one**, across cuts. Nell is still crouching in beat 3 unless beat 3 says `idle`. A `look` lasts too, and a walk longer than its beat goes on into the next.
- In the function, `t` is seconds into the beat and `k` goes 0 to 1. Set positions from them, never add to a position. `do` replaces an `act` list given when the character was made.
- Verbs for people: idle walk run sneak sit sitEdge sitFloor lean crouch phone sleep lie dance swim tread float jump fall, and on top of those: wave point reach pickup hold look lookUp surprised nod shake yawn watch kick stretch shrug think clap cheer drink bow mood turn sulk ride cling. Animals have their own (`meow`, `wag`, `groom`, `loaf`, `float`). A wrong verb throws, and the message lists the right ones.
`s.cuts` is the finished list, `{ shot, from, seconds }` for each cut. Sound takes shot names, once the beats are written: `s.sound.cue('near#2+0.6', 'coin')` is 0.6 s into the second cut that uses `near`. `beats()` returns the story: `film.when('near#2+0.6')` gives that as a number, `film.feel('near+0.5', 'Nell', 'heart')`, `film.letterbox(0, 4)` and `film.cam({ from, to, style: 'camcorder' })` add to it.
## Five shapes
A shape is a list of beats with the names left out. `shape(name, answers)` fills it in, and with answers missing it throws a list of what it needs, so call it with `{}` first. They work without words: the `job` of each beat says what has to be seen. Give each beat `seconds` to keep the film short.
```js
const list = shape('the visitor', { place: 'Seawall Halt', who: 'Nell', visitor: 'Biscuit', hello: 'That is my side.', gift: 'A Shell, still wet', wide: 'wide', near: 'near', close: 'near' });
list[1].do = { Biscuit: ['walk', { to: [-0.5, 0, -0.6], by: 3.5 }] };   // the acting is yours to add
list[2].do = { Nell: { do: 'look', at3: [-0.5, 0.2, -0.6] }, Biscuit: 'sit' };
beats(s, list);
```
| Shape | What happens | Choose it when |
|---|---|---|
| `the visitor` | Someone small turns up in a place that is not theirs, and is let stay. | there is one person and one animal, or one child |
| `the errand` | A small job, done seriously. | the place is big and worth crossing |
| `the last day` | The end of a summer, said without saying it. | two friends, low sun, something to leave |
| `the secret room` | Behind the ordinary place there is another one. | you built two places, or an odd door |
| `the save point` | A rest before something bigger. Nothing happens, beautifully. | there is one figure and one very good view |
## Cameras for beats
| Beat | Shot |
|---|---|
| Arrival, leaving | Wide. The figure is a fifth of the height or less, off centre |
| Somebody reacts, or speaks | From the knees or waist up, lens 35 to 45, eye height of whoever matters: 1.4 for an adult, 1.0 for a child, 0.5 for a cat |
| The moment that matters | Close, head and shoulders, lens 28 to 35, almost still |
| Item, choice | A shot already seen. The card covers the middle, the choice the right |
| Silence | The wide again: three to five shots used twice beat ten used once. The same frame with something changed in it tells the story by itself |

- **With words on, a dialogue box takes the bottom quarter.** Aim `to` lower than the face (Nell's shot aims at 0.4) so the heads sit in the upper half. An animal on the ground beside a standing person will go under the box: get them to crouch, or go lower with the camera.
- **Tall frames** crop the sides. Give every speaking shot `tallFrom`, `tallTo`, `tallLens`: step back a little, and turn until both are in. On a reel the box sits higher and the top and bottom edges belong to the app, so keep faces between a fifth and a half of the way down.
## Loops
The film starts again at once, and people post it as a loop. Ambient movement always meets itself. **Timed acting does not**: at the last frame Nell is where the story left her, at the first she is back at the start. Three ways out, best first:
1. End on another shot than the first. The jump is then a cut, and nobody sees it.
2. `fadeOut: true` on the last beat, `fade: true` on the first.
3. For one unbroken shot: walk everyone back to the same place and `face`, `do: 'idle'` for the last second, and no one-way move (`push-in`, `drift`, `crane`).

`check` finds a seam that shows and says who jumps, and by how far. A character who only idles, dances or follows `who.path()` never does.
## Reading it back
`capture.mjs my-place check` prints what is wrong: lines too long to read (when words are on), words on top of each other, a cut where nothing happens, a seam, somebody who speaks while hidden, under water, or out of frame with no portrait, something close that hides the middle of a wide or a tall frame for a whole cut. `storyboard` prints the same notes. These print the whole film as text, print ideas for the post's caption, and save box art:
```sh
node <skill>/scripts/capture.mjs my-place check --run "__mc.story.notes.push(__mc.story.outline())"
node <skill>/scripts/capture.mjs my-place captions
node <skill>/scripts/capture.mjs my-place box --shot wide        # also: sleeve disc postcard savefile contact, and kit for everything to post
```
**The Director** is in the page's menu (`serve.mjs`): reorder, stretch and reframe the cuts, change the moves and the words, place characters. Its changes go to `director.json` in the project, and are laid over `scene.js` by the page, by `capture.mjs` and by `bundle.mjs`. If your edits to the beats seem to do nothing, that file is why: ask before deleting it, because it is somebody's work.
**Things to post with it.** Drawn from the scene, `--shot` picks the picture. `box` the case, standing up. `sleeve` its flat cover. `disc` the disc. `postcard` a shot with a stamp. `savefile` the hero (`s.hero`, or else the first character) as a save file. `contact` every camera on one page. `captions` a few lines to post it with. The page has the same ones under Save and share.

They choose for themselves: titles go top or bottom, wherever they cover less, the disc's picture is slid until nobody is in the hole, and the stamp takes a shot with a face in it. To choose yourself, name shots in `scene.js`; leave out what you do not mind. `--shot` still wins over these.
```text
s.prints = { box: 'wide', disc: 'wide', postcard: 'near', stamp: 'close', titleAt: 'bottom' };   // titleAt: 'top', 'bottom' or 'auto'
```
Captions name an hour only when a time card, a title or its `sub` has one, such as `6:12` or `2 am`.
