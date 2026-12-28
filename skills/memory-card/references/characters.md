# People and animals

`mc-cast.js` makes them, `mc-play.js` lets somebody walk around as one. Metres; a character stands on its `at` and faces +z, `rot` turns it in radians. Two or three who mean something are better than a crowd.

**In ten lines.**

1. `person({ name, age, hair, hairColor, skin, outfit, top, extras, at, rot })` and `animal('cat', { name, coat, at })`, from `./lib/mc-cast.js`. Everything is optional; a wrong word throws and lists the right ones.
2. Design from four things: an age, one big shape, one strong colour, one thing they carry. It must read at 80 pixels tall.
3. Never a likeness of a real person. From a photo take clothes, colours, hair and pose, and nothing from the face.
4. Somebody's own pet: `breed` sets coat, shape and size in one word.
5. Before placing anybody: `node <skill>/scripts/lineup.mjs my-place`, and open the picture.
6. Acting is `do` inside `beats` (story.md), or `act: [{ at: 2, do: 'wave' }]` with no story. Never both.
7. Where they stand matters more than what they do: "Where to stand" gives the spot for sit, lean, phone, stand.
8. An act that starts on a cut takes `cut: true`, so nobody is seen sliding into place.
9. `s.hero = somebody` and `s.spots = [{ at, r, prompt, use }]` make the place playable.
10. Look up a choice instead of reading the tables: `node <skill>/scripts/find.mjs pyjamas`, `find.mjs corgi`, `find.mjs --list hair`.

One section, not the file: `node <skill>/scripts/find.mjs --section characters WORDS-OF-ITS-HEADING`. Without a shell, the headings below are the `## ` lines of this file, in this order.

| Section | Read it when |
|---|---|
| A whole scene | you want one to copy |
| Designing somebody | you invent a person, or work from a picture or a photo of real people |
| Check everybody first: lineup | before anybody goes into the scene |
| person() | you need every option and its choices |
| animal(kind, options) | you add an animal; "Somebody's own pet" for a breed and markings |
| Acting | you write what they do: where to stand, rides, cuts, meeting and looking, paths, the telephone, things in hands |
| Keeping a character | the same person is wanted again later |
| Playing it | you set the hero and the spots, and what the others do meanwhile |
| Triangles | the count is high |
| Things that go wrong | somebody slides, floats, or a portrait is empty |

## A whole scene

This runs as it is.

```js
import { drift, pushIn } from './lib/mc-core.js';
import { floor, box } from './lib/mc-shapes.js';
import { bench, streetLamp } from './lib/mc-props.js';
import { person, animal } from './lib/mc-cast.js';

export const settings = { time: 'golden', console: 'pixel', seconds: 14 };

export default function scene(s) {
  s.add(floor([30, 30], { tex: 'tiles', color: '#cdb893' })); s.add(box([30, 3, 0.4], { tex: 'plaster', color: '#e8d2b0', at: [0, 0, -3] }));
  s.add(bench({ at: [0, 0, 0] })); s.add(streetLamp({ at: [2.2, 0, -1], stage: s }));

  const wren = person({ name: 'Wren', age: 'teen', hair: 'ponytail', hairColor: 'auburn', outfit: 'track', extras: ['satchel'], at: [-4, 0, 1.2], rot: Math.PI / 2,
    act: [{ at: 0.5, do: 'walk', to: [-0.4, 0, 0.6] }, { at: 5, do: 'sit', to: [-0.4, 0, 0.05], face: 0 }, { at: 7, do: 'look', at3: [0.7, 0.3, 0.6] }, { at: 9, do: 'wave', hand: 'left', mood: 'happy' }] });
  const pip = animal('cat', { name: 'Pip', coat: 'tuxedo', at: [0.7, 0, 0.7], act: [{ at: 0, do: 'sit' }, { at: 6, do: 'look', at3: wren }, { at: 10, do: 'meow' }] });
  s.add(wren); s.add(pip);

  s.shot('wide', { from: [1.5, 1.4, 6], to: [-0.6, 0.9, 0], lens: 42, move: drift(0.6), tallFrom: [0.6, 1.4, 6.4], tallTo: [0, 0.9, 0], tallLens: 40 });
  s.shot('near', { from: [1.5, 0.9, 2.8], to: [0.1, 0.75, 0.2], lens: 36, move: pushIn(0.3), tallFrom: [1.2, 0.9, 3.4], tallTo: [0.1, 0.75, 0.2], tallLens: 38 });
  s.film([{ shot: 'wide', seconds: 7, fade: 0.5 }, { shot: 'near', seconds: 7 }]);
}
```

One `s.add` for each: its second argument is a tick, so `s.add(wren, pip)` leaves Pip out without a word.

## Designing somebody

**From a sentence.** Decide four things: an age, one big shape (a hood, a long ponytail, a coat), one strong colour, one thing they carry. Everything else stays quiet. The shape must read when they are 80 pixels tall.

**From a picture.** Write down what it does in general words: tall or short, where the bright colour sits, loose or tight, tidy or not. Build that from the lists below, then change at least two of hair, main colour and outfit.

**If the picture is a game character, or they ask for one by name**, do not rebuild them. Keep the job (a boy who looks after a harbour), not the look: no signature hair, hat, weapon, colour pairing or name. Say what you took and what you left.

### From a photo of real people

Characters are never likenesses of real people. They take the clothes, the colours, the hair and the pose, and nothing from the face. Say so when you show them. Work in this order:

1. **Height and build** next to each other: who is tallest, by how much, who is broad.
2. **Hair as a shape**: the nearest word in the list, then its colour in soft light, not from the shadow. Brown that looks black in the photo is usually brown.
3. **Clothes, top and bottom**: kind, main colour, pattern. This is what people recognise first.
4. **Skin** from the list, or a colour from the lit side of an arm. Then beard, glasses, hat, if there are any.
5. **Pose**: sitting, arms folded, who leans on whom. That goes in `act`.
6. Name them after what they wear, not after who they are, unless the user told you what they are called: then `name: 'Rosa'` is right, and it is still not her face.
7. **Run the lineup** (next) with the photo beside them, fix one thing at a time, and only then put them in the scene.

## Check everybody first: lineup

One picture of the whole cast, in the light and look of the scene: front, three-quarter, side, back and face, with names, heights and the colours they were given. `scene.js` stays as it is.

```bash
node <skill>/scripts/lineup.mjs my-place                                    # saves my-place/frames/lineup.jpg
node <skill>/scripts/lineup.mjs my-place --photo refs/cat.jpg=Miso          # the photo beside Miso
node <skill>/scripts/lineup.mjs my-place --photo refs/room.jpg@0.1,0.2,0.25,0.6=Wren --only Wren
node <skill>/scripts/lineup.mjs my-place --times                            # every face at all six times of day
```

The numbers after `@` are the part of the photo to show: left, top, width, height, each from 0 to 1. `--photo` can be given several times. `--time night` and `--console ps1` try another light or look, `--at 4` another second, `--out` another file.

Open it and ask: would I know each of them from the back? From the small row at the top? Do hair, clothes and markings match the photo? The colour chips are what you asked for, the pictures are what the light makes of it. "In the shade" by a name means no sun reaches them where they stand in the scene.

## person()

Everything is optional. A wrong word throws, and the message lists the right ones.

| Option | Choices |
|---|---|
| `age` | adult, teen, kid, elder |
| `build` | slim, average, sturdy, round, curvy |
| `height` | metres. Without it 1.7, 1.62, 1.2 and 1.62 |
| `skin` | porcelain, fair, warm, olive, tan, brown, bronze, deep, ebony, or a colour |
| `hair` | short: crop, fade, spiky, mop, curtains, receding, bald. Longer: bob, long, curly, afro, locs, boxBraids. Tied: ponytail, bun (high), lowBun, buns, braid, twintails, pigtails (two plaits). Covered: hijab, headscarf, turban |
| `length` | 1. How far `long`, `curly`, `locs` and `boxBraids` hang |
| `wrapColor` | a colour, for hijab, headscarf and turban |
| `beard` | stubble, short, full, moustache, goatee. Or `{ kind, color, length }`: the colour is the hair's unless you say, `length: 1.6` makes a full beard or goatee long |
| `hairColor` | black, brown, chestnut, auburn, ginger, blond, sand, silver, white, blue, teal, pink, violet, green, or a colour |
| `eyes` | a colour |
| `face` | calm, bright, sharp, sleepy, soft, rugged |
| `mood` | calm, happy, sad, worried, cross, surprised, sleepy, asleep, laughing |
| `outfit` | hero (hoodie, cargo trousers), summer, tank, track, uniform, sailor, rain, sundress, winter, skater, cosy, pyjamas, swim |
| `top` | tee, tank, hoodie, track, pyjamas, raincoat, shirt, vest, sweater, puffer, sundress, sailor |
| `bottom` | jeans, cargo, slacks, trackpants, pyjamas, shorts, skirt, swim, none |
| `shoes` | sneakers, hitops, boots, loafers, sandals, barefoot |
| `extras` | a list: bucketHat, strawHat, cap, capBack (worn backwards), beanie, headphones, headphonesNeck, backpack, satchel, glasses, sunglasses, scarf, watch, hoodUp |
| `voice` | how they sound when they speak: see sound.md |
| `at`, `rot`, `act`, `path`, `look`, `do` | where they are and what they do |

`outfit` sets the clothes; `top`, `bottom` and `shoes` replace one piece. Give a piece as a word, or with colours: `{ kind, color, accent }`. A tee takes `print`: star, sun, wave, stripe, stripes, number, smile, heart, none. Any top or bottom takes `pattern` (plaid, dots, festive) with `accent` and `accent2` as its colours. `extras` replaces the hat or scarf an outfit came with. Without `hairColor` you get a natural one that suits the age and skin.

When nobody tells them where to look, their eyes settle on whoever is near and move on now and then. `look` or a `look` act takes over.

```js
const tomo = person({ name: 'Tomo', age: 'kid', hair: 'mop', hairColor: 'black', skin: 'tan', outfit: 'rain', top: { kind: 'raincoat', color: '#3a7fc0' }, at: [-1, 0, 0] });
const ada = person({ name: 'Ada', age: 'elder', build: 'round', hair: 'bun', outfit: 'cosy', top: { kind: 'sweater', color: '#8a3f4a' }, extras: ['glasses'], mood: 'happy', at: [1, 0, 0] });
const omar = person({ name: 'Omar', skin: 'brown', hair: 'fade', hairColor: 'black', beard: { kind: 'full', length: 1.2 }, outfit: 'cosy', at: [2.2, 0, 0] });
const noor = person({ name: 'Noor', skin: 'olive', hair: 'hijab', wrapColor: '#5b8391', outfit: 'track', extras: ['glasses'], at: [3.4, 0, 0] });
s.add(tomo); s.add(ada); s.add(omar); s.add(noor);
```

## animal(kind, options)

| Kind | Coats | Walks at, m/s |
|---|---|---|
| `cat` | fluffy, ginger, tabby, silver, grey, tuxedo, calico, tortoiseshell, black, white, siamese | 0.5 |
| `dog` | scruffy, smooth, curly, shiba, black, white, golden, tan, chocolate, blue (grey), spotted, beagle, husky, shepherd, collie | 0.8 |
| `capybara` | brown | 0.6 |
| `rabbit` | white, brown, grey, dutch | 0.55 |
| `frog` | green, blue, brown | 0.4 |
| `turtle` | pond, sea | 0.13 |
| `duck` | mallard, white, brown, duckling | 0.34 |
| `gull` | gull, grey | 0.42, flies at 4.2 |
| `crow` | crow, pied | 0.4, flies at 4.2 |
| `fish` | orange, blue, silver, yellow, pink | swims at 0.45 |
| `koi` | kohaku, sanke, gold, black, orange | swims at 0.4 |
| `butterfly` | blue, orange, white, yellow, violet | flies at 0.6 |

Options: `name`, `breed` (cats and dogs), `coat`, `eyes`, `size` (1 is life size), `baby: true`, and `at`, `rot`, `act`, `path`, `look`, `mood` as for people.

### Somebody's own pet

People ask for *their* dog. If you know the breed, start there. `breed` sets coat, shape and size in one word, and whatever else you write goes on top:

- **Dogs**: retriever, labrador, pug, husky, shepherd, dachshund, corgi, doodle (any poodle mix), pitbull, beagle, collie, terrier, shiba, dalmatian.
- **Cats**: siamese, persian, mainecoon, shorthair. Most cats are no breed: use a `coat`. An orange tabby is `ginger`.

```js
s.add(animal('dog', { name: 'Olive', breed: 'pitbull', collar: '#2f6fb8', at: [-1, 0, 1.5], rot: 0.5 }));
s.add(animal('dog', { name: 'Waffle', breed: 'doodle', coat: { base: '#c9a27a' }, size: 0.8, at: [0.2, 0, 1.5] }));
s.add(animal('cat', { name: 'Ash', coat: 'tortoiseshell', eyes: '#b9a04a', at: [1.2, 0, 1.6], rot: -0.4 }));
```

For anybody else, cats, dogs, rabbits and capybaras can be bent to match:

| Option | Choose from |
|---|---|
| `fur` | smooth, scruffy, curly, long |
| `ears` | prick, flop, long (hanging), big |
| `tail` | curl, up, down, stub |
| `legs` | tiny, short, normal, long |
| `body`, `snout` | short, normal, long |
| `build` | slim, normal, stocky |
| `collar` | a colour, with a tag. `true` is red |

`coat` is a word, or an object that starts from one (`kind`) and changes parts of it:

- **Colours**: `base`, `dark` (stripes, shade), `light` (belly, socks, muzzle), `eye`, `nose`.
- **How much light, 0 to 1**: `belly`, `socks`, `muzzle` (up to 1.2), and `stripes` for dark. `blaze: 1` is a light line up the face, `streak` a colour that runs up the forehead beside it, `dots: 1` light eyebrows.
- **Patches, each a colour**: `saddle` (the back), `mask` (a dark face), `eyepatch` (one eye), `ear`, `tailTip`, `points` (face, ears, legs and tail, as on a siamese), `spots`. `patches: [['#dd8436', 0.47, 3]]` is colour, how much, and a number that moves them about. A fourth number is how fine they are: 3 is large, 8 is small flecks.

```js
s.add(animal('dog', { name: 'Biscuit', coat: { kind: 'scruffy', base: '#b9b2a6', dark: '#6e6860', eyepatch: '#5a4636' }, ears: 'flop', tail: 'up', legs: 'short', collar: '#2f6fb8', size: 0.8, at: [-0.8, 0, 1.5], rot: 0.5 }));
s.add(animal('dog', { name: 'Kaiser', coat: { kind: 'golden', base: '#b98652', saddle: '#2e2828', mask: '#2a2423', muzzle: 0 }, ears: 'prick', tail: 'down', snout: 'long', size: 1.2, at: [0.4, 0, 1.5], rot: -0.4 }));
s.add(animal('cat', { name: 'Miso', coat: { kind: 'tabby', socks: 0.5, blaze: 1 }, fur: 'long', eyes: '#7fb53a', at: [1.4, 0, 2] }));
```

From photos, in this order:

1. **Shape first.** Ears, tail, legs, snout. A pet is known by its outline before its colour.
2. **Three colours**, picked from the photo in soft daylight, not from the shadow: the most common one is `base`, the darkest is `dark`, the lightest is `light`.
3. **The one marking they would mention**: a white sock, a patch over one eye. Get that right and leave the small ones out.
4. **Size** against a person. To the tips of the ears a `dog` of 1 is 63 cm, a `cat` 40 cm. A terrier is 0.7, a big shepherd 1.2.
5. Put it beside the photo with `lineup --photo`, look at both, and change one thing at a time. Left and right cannot differ, except for `eyepatch` and `patches`.

A rough or long coat costs 1,000 triangles more and a curly one 2,000, so keep them for the one or two that matter.

## Acting

`act` is a list of what to do and when, in seconds of the film. With a story, use `do` inside `beats` instead (story.md): the same words, but times count from the start of the beat. Never both.

**These last** until the next one:

- **People**: idle, sit, sitEdge, sitFloor, lean, crouch, phone, sulk, sleep, lie, dance, tread, float, ride. Moving, with `to`: walk, run, sneak, swim. `jump` with `to` leaps there.
- **Four legs**: idle, sit, loaf, sleep, lie, stretch, stand, groom, float. Moving: walk, run, sneak, swim, jump.
- **Birds**: idle, sit, sleep, float, hover. Moving: walk, run, swim, fly, glide, jump.
- **Fish and butterflies**: swim, or fly and hover. A butterfly can `sleep` on a flower.

**These happen once**, on top of whatever is going on, so somebody can wave while walking:

- **People**: wave, point, reach, pickup, hold, `grip` (both hands round something small at `at3`, eyes on it, to the end; `w`: how wide it is), lookUp, surprised, nod, shake, yawn, watch, kick, stretch, shrug, think, clap, cheer, drink, bow. `cling` puts both arms round something at `at3` (`r`: how thick it is) and holds on to the end, or for `for` seconds.
- **Four legs**: meow (or bark), nod, shake, flick, slowblink, sniff, eat, pickup, lookUp, tilt, surprised, yawn, wag, wiggle.
- **Birds**: call, nod, lookUp, tilt, peck, preen, flap, shake, surprised, pickup.

A new act for somebody ends what they were holding, reaching for or looking at. If a later shot gives them anything to do, even a `mood`, say `hold`, `grip` or `look` again there. A sleeping animal is a heap from most sides: put the camera nearly in front of its nose.

**Everybody**: `look` with `at3`, `turn` with `face`, `mood`.

Options: `to` (a point, or several to walk through), `speed`, `by` (arrive at this second), `then` (what to stay in on arriving: `idle`, `sit`, `lean`... An act that happens once, like `wag` or `wave`, gets an entry of its own instead), `face` (a point, or radians), `at3` (what to look, point or reach at: a point, a character, `'camera'`), `for` (seconds), `hand`, `mood`. Feet stay where they are put down at any speed. Walking follows the ground, stairs too.

### Where to stand

| Act | Put them |
|---|---|
| `sit` | `to` on the **floor**, under the seat. `h` is the height of the seat, 0.45 if left out. On a `bench` at z 0 that is z 0.05 |
| `sitEdge` | `to` at the **top** of the wall or jetty, 6 cm back from the edge, facing out. The legs hang |
| `lean` | 0.2 m in front of a wall, back to it |
| `stand` (cat, paws up) | 0.3 m from the thing. `at3` is where the paws go, `press: 1` lets one push |
| `tread`, `float`, `swim` | y at the water level, for every age and animal. To stay in one place use `tread` or `float`: `swim` is for getting somewhere |
| `ride` | `to` is where they sit. Legs out in front, `arms`: up, sides or bar. Already sitting when the film starts: `{ at: 0, do: 'ride', cut: true, to }` |
| `sulk` | anywhere. `away: 'right'` turns them the other way. Face them a little away from whoever is to blame |
| `phone` | anywhere |

```js
s.add(box([4, 1, 2], { tex: 'concrete', at: [0, 0, -1] }));                       // its top is at 1, its front edge at z 0
s.add(person({ name: 'Bo', outfit: 'skater', act: [{ at: 0, do: 'sitEdge', to: [0, 1, -0.06], face: 0 }, { at: 3, do: 'lookUp' }, { at: 7, do: 'yawn' }] }));
```

### Slides, swings, trams

`ride` with several points goes along them, leaning with the slope. A `waterSlide` and the one who rides it take the **same points**. `by` is when they reach the end, `then` what they do there.

`on` puts anybody on something that moves, whatever they are doing: `to` is then a place on that thing. Everything else about the act stays the same.

```js
const POINTS = [[-3, 2.6, -3], [-3, 2.4, -2], [-2, 1.7, -0.6], [-1.6, 0.9, 1], [-2.4, 0.4, 2.4]]; s.add(waterSlide({ points: POINTS }));
s.add(person({ name: 'Kit', age: 'kid', hair: 'mop', outfit: 'swim', act: [{ at: 0.5, do: 'ride', to: POINTS, by: 4.5, then: 'sitFloor' }] }));
const tram = box([2.4, 0.4, 1.2], { tex: 'wood', color: '#e0a92c' }); s.add(tram, (t) => { tram.position.x = t * 0.4; }, { moves: true });
s.add(person({ name: 'Mo', act: [{ at: 0, do: 'idle', on: tram, to: [-0.6, 0.4, 0] }, { at: 2, do: 'wave' }] }));
s.add(animal('dog', { coat: 'scruffy', act: [{ at: 0, do: 'sit', on: tram, to: [0.4, 0.4, 0] }] }));
```

To walk about on it, give the `walk` the same `on`: `{ at: 2, do: 'walk', on: tram, to: [0.8, 0.4, 0] }`. They start from where they were on it, so put them on it first, or give `from`, also a place on it.

To get off, the next act needs `from`: where they step down.

Feet look for the floor of the set. `ground: false` on a person or animal stops that: they stay at exactly the height you give. It is for standing on something that is not baked and does not move with `on`, such as a see-through floor.

### Cuts

An act that starts on a cut should not be seen starting. `cut: true` puts them there at once: no step, no turn, no half-finished wave from the shot before. In `beats`, an act at the very start of a new shot does this by itself; `cut: false` turns it off.

```js
const nia = person({ name: 'Nia', hair: 'braid', at: [-2, 0, 0] }); s.add(nia);
nia.act([{ at: 0, do: 'walk', to: [0, 0, 0], by: 3 }, { at: 3, do: 'crouch', cut: true, to: [1.5, 0, 0], face: 0.6 }, { at: 6, do: 'walk', cut: true, from: [-1.5, 0, 1], to: [1, 0, 1] }]);
```

For somebody who must be walking already, use `from`: it is where they start, and it cuts by itself. `from` works for every way of moving.

### Meeting, following, looking

```js
// two people meet: each stops short of the other, and they turn to each other
const mira = person({ name: 'Mira', hair: 'bob', at: [-4, 0, 0] }), kai = person({ name: 'Kai', hair: 'crop', outfit: 'cosy', at: [4, 0, 0] });
mira.act([{ at: 0, do: 'walk', to: [-0.5, 0, 0], by: 4, face: [1, 0, 0] }, { at: 4, do: 'look', at3: kai }, { at: 4.4, do: 'wave' }]);
kai.act([{ at: 0.5, do: 'walk', to: [0.5, 0, 0], by: 4.2, face: [-1, 0, 0] }, { at: 4.2, do: 'look', at3: mira }, { at: 5.5, do: 'nod', mood: 'happy' }]);
// a dog follows her: the same way, the same speed, a second later, and it stops sooner
const bun = animal('dog', { name: 'Bun', coat: 'shiba', at: [-5, 0, 0.5] });
bun.act([{ at: 1, do: 'walk', to: [-1.3, 0, 0.5], speed: 1.1, then: 'sit' }, { at: 1, do: 'look', at3: mira }, { at: 6, do: 'wag' }]);
s.add(mira); s.add(kai); s.add(bun);
```

A look turns the eyes, then the head, then a little of the shoulders, and stays until the next one. `{ do: 'look' }` with no `at3` ends it.

### Round and round

For somebody who is only part of the place. A path always closes its loop at the end of the film.

```js
s.add(animal('gull', { at: [0, 6, 0], path: { points: [[-8, 6, -6], [0, 7, -10], [8, 6, -6], [0, 5.5, -2]], do: 'glide' } }));
s.add(animal('koi', { coat: 'gold', path: { points: [[-1, 0.2, 1], [1, 0.2, 1.4], [1.4, 0.2, 2.6], [-0.8, 0.2, 2.4]] } }));
```

`speed` sets the pace, bent a little so that whole laps fit. `offset: 0.5` starts half way round. `closed: false` goes once from the first point to the last.

### The telephone

```js
const juno = person({ name: 'Juno', age: 'teen', hair: 'bob', outfit: 'summer', at: [0, 0, 0] });
juno.act([{ at: 1, do: 'phone', receiverColor: '#1f5a4a', cordTo: [-0.6, 1.2, -0.5] }, { at: 9, do: 'idle' }]); s.add(juno);
```

Weight on one leg, a handset at the ear, a foot that taps now and then. `cordTo` is the point on the telephone where the cord ends; without it the cord just hangs. `hand: 'left'`, `receiver: 'flip'` for a mobile, `receiver: false` if the prop is yours.

### Things in hands and mouths

```js
const nell = person({ name: 'Nell', at: [0, 0, 0] }), can = box([0.06, 0.12, 0.06], { color: '#d8433a' }); nell.hold(can); nell.act([{ at: 3, do: 'drink' }]); s.add(nell);
const cat = animal('cat', { coat: 'calico', at: [1, 0, 0], do: 'sit' }); cat.mouth(box([0.12, 0.02, 0.03], { color: '#7fb4dc' })); s.add(cat);
const ball = box([0.12, 0.12, 0.12], { color: '#f1c83c', at: [-1, 0, 0.4] }); s.add(ball);                     // lies there until it is picked up
s.add(person({ name: 'Sol', at: [-1, 0, 0], act: [{ at: 2, do: 'pickup', object: ball }] }));
```

`hold(thing, { hand, shift, turn, from, until })` is the general one. `shift` moves it in metres from the grip, `turn` in degrees. An animal has one grip, its mouth, and everything there moves with its head. So a hat on a capybara is something it holds a long way from its mouth:

```js
const pell = animal('capybara', { name: 'Mr. Pell', at: [0, 0, 1], do: 'sit' }), towel = box([0.17, 0.04, 0.13], { color: '#e9e4d8' });
pell.hold(towel, { hand: 'mouth', shift: [0, 0.17, -0.26] }); s.add(pell);
```

Start with `shift: [0, 0.17, -0.26]` for a capybara, `[0, 0.13, -0.15]` for a dog and `[0, 0.075, -0.055]` for a cat, then look at it from the side.

An object that has not been added to the scene is in the hand from the start. One that has been added stays where it lies until `pickup`. Something that also moves by a tick or a `do` function cannot be picked up: let it roll, hide it when it stops, and pick up a second one lying there.

## Keeping a character

`describe(who)` gives plain JSON: who they are, not where they stood or what they did. `fromCard(json)` makes them again.

```js
const card = describe(person({ name: 'Mira', hair: 'braid', outfit: 'sundress' }));
const again = fromCard(card); again.act([{ at: 0, do: 'idle', to: [0, 0, 0], face: 0 }, { at: 2, do: 'walk', to: [2, 0, 1] }]); s.add(again);
```

`fromCard(json, { at, rot })` says where they stand. To keep them for other projects, put them on the memory card, then ask for the line that brings them back:

```bash
node <skill>/scripts/card.mjs save my-place Mira     # finds the Mira in that project's scene
node <skill>/scripts/card.mjs code mira
```

A character from the card has no place yet: give them one with `act`, as above. What they are holding is not on the card.

When the user has told you who somebody is ("that is my sister Rosa, the dog is Olive"), give them that name in the scene and offer to save them under it. The next scene then starts with `card.mjs code rosa`, and it is the same Rosa. Never make up a name for a real person: ask, or name them after their jumper.

## Playing it

Name a hero and the page offers Play. Without a hero it is only watched.

```js
s.add(floor([16, 16], { tex: 'grass', color: '#7fa860' })); s.add(floor([16, 16], { tex: 'tiles', color: '#7fd0cf', at: [-16, -2, 0] })); water(s, { size: [16, 16], at: [-16, -0.2, 0] });
const hero = person({ name: 'Rin', at: [0, 0, 0] }); s.add(hero);
s.hero = hero; s.heroOptions = { start: [0, 0, 4], face: Math.PI };
s.spots = [{ at: [2, 0, 0], r: 1.2, prompt: 'Listen', do: 'think', use: (stage) => stage.story?.live.say(hero, 'Still ringing.') }];
```

- **Keys**: WASD or arrows, Shift runs, Space jumps, E uses, drag turns the camera. Gamepads and thumbs work too.
- `heroOptions`: `start`, `face`, `speed` (1), `jump` (1), `prompt: false`, `camera: { distance, height, pitch, yaw, lens }`. An animal can be the hero; the camera comes down to its size.
- `spots`: `at` (a point, or `(t) => point`), `r`, `prompt`, `use(stage, api)`, `do` (one of the once-only acts), `off: true` to hide it. Talk with `s.story.live.say`, sound with `s.sound.live`. Put `at` where the hero stands to use it. Inside a counter it still works, from every side, and the console says so.
- **Solid**: whatever is baked. People, animals, moving things and see-through things are not. To let the hero through something that looks solid (a curtain, tall grass, a hanging sign), add it with `solid: false`: `s.add(thing, null, { solid: false })`.
- **The camera** goes past small things (under 1.35 m wide) and people, which turn thin while they are in the way. Walls bring it closer, and with its back to one it looks down from above.
- **Steps** up to 0.42 m are walked up by a grown-up, 0.24 m by a cat. Higher needs a jump, which reaches about 0.85 m.
- **Water** deeper than about 70% of the hero makes them swim. Give the pool a bottom. They climb out by swimming at an edge up to 0.45 m above the water (0.3 m for a cat); for a higher one add `stairs`.
- The edge of the ground is an invisible wall. Falling out of the world fades and puts them back.
- After 6 seconds alone the hero fidgets; after 40 the film starts by itself.

**Spots are where a place becomes somebody's own.** The film has no words, so what only they know goes here: what the present says when you press E on it, what Dad says when you go to the cat, the date under the photo on the wall. One line each, in the words they gave you, said by whoever says it (`s.story.live.say(dad, 'That cat pays no rent.')`). Do not explain it, and do not invent it: if they told you one true thing, one spot carries it and the others stay ordinary (a radio, a tap, a save point). Good and bad examples are in [gift.md](gift.md).

### What a spot can do to the hero

`use` gets the stage and the controls. `api.act('wave')` is a gesture. `api.set({ at, face, yaw, pitch, distance })` puts the hero somewhere (angles of the camera in degrees, `face` and `yaw` in radians). `api.pause(true)` holds them still until `api.pause(false)`. `api.ride(points, { seconds, arms, then })` carries them, and gives them back with their speed at the end:

```js
s.add(floor([16, 16], { tex: 'tiles', color: '#c9b48c' })); const DOWN = [[3, 2.6, -3], [3, 2.4, -2], [2, 1.7, -0.6], [1.6, 0.9, 1], [2.4, 0.4, 2.4]]; s.add(waterSlide({ points: DOWN }));
const kit = person({ name: 'Kit', age: 'kid', outfit: 'swim', at: [0, 0, 0] }); s.add(kit); s.hero = kit; s.heroOptions = { start: [0, 0, 1], face: Math.PI };
s.spots = [{ at: [1.5, 0, -3.4], r: 1.2, prompt: 'Go down the slide', use: (stage, api) => api.ride(DOWN, { seconds: 3, then: () => api.act('cheer') }) }];
```

### Everybody else while you play

**The film goes on.** While somebody plays, the others still do what `act` says, at the film's seconds, over and over: they walk off on their errands and jump back when it starts again. In most places that is wrong. Give whoever the hero may meet something else to do with `play`. It replaces their film while somebody plays, its seconds count from the moment play begins, and the film comes back untouched:

```js
const you = person({ name: 'You', hair: 'bob', outfit: 'cosy', at: [0, 0, 0] }); s.add(you); s.hero = you;
s.add(person({ name: 'Ada', age: 'elder', act: [{ at: 0, do: 'walk', to: [3, 0, 0] }], play: { at: [2, 0, 1], rot: -1.2, act: [{ at: 0, do: 'idle' }, { at: 3, do: 'wave' }], loop: 9 } }));
s.add(person({ name: 'Postman', at: [-3, 0, 0], play: { hide: true } }));
s.add(animal('dog', { name: 'Bun', coat: 'scruffy', collar: '#c8433a', at: [-0.8, 0, 0.6], follow: you }));
```

- `play` takes `at`, `rot`, `do`, `act`, `path`, `look`, `mood`, `loop` (seconds, then again) and `hide`.
- **`follow: hero`** makes a person or animal come along: beside the hero and out of the camera's way, round corners, into the water. They sit when nothing happens. Left far behind, they come up from behind the camera. `play: { follow: hero, gap: 1.2 }` keeps more distance. In the film they do their own `act`.
- Your own `s.tick` functions run in both. Ask `s.mode === 'play'` there.

`walker(stage, { start })` is the same through your own eyes, for a place with nobody in it. The page does not offer it by itself.

## Triangles

A person is 1,100 to 1,500 (locs and box braids up to 1,750), a four-legged animal 500 to 600 (with rough fur 1,600 to 1,900, curly about 2,700), a bird 450, a fish 130, a butterfly 60. Hats and bags add 70 to 150. Five people and a few animals cost less than one apartment block. Beyond eight people, put the far ones on a `picture`.

## Things that go wrong

- **The portrait beside a line is empty.** Whoever speaks was hidden (`visible = false`) when the picture was taken. Give the line `portrait: false`, or keep them in the set out of sight instead of hiding them.
- **They slide or turn just after a cut.** `cut: true`.
- **They vanish or walk off while you play.** That is the film. Give them `play`.
- **Sitting in the air, or in the floor.** `sit` wants the floor under the seat, `sitEdge` the top of the edge. They are easy to swap.
- **They slide sideways into a pose.** `to` on a pose that does not move is for the last half metre. Walk there first.
- **They never arrive.** 1.12 m a second is a walk. Six metres takes over five seconds: use `by`, or start nearer.
- **It jumps onto the furniture and vanishes** (a cat on a bed, a shelf, a sill). Its feet look for the floor of the set and find the wrong one. `ground: false` on the animal keeps it at the height you give.
- **Half asleep looks fast asleep.** `face: 'sleepy'` with `mood: 'sleepy'` closes the eyes. For half asleep use one of them: `mood: 'sleepy'` on another face, or `face: 'sleepy'` with `mood: 'calm'` for eyes a little more open.
- **The act does nothing.** There is also a `do` for them in `beats`, which wins.
- **The cat paws at the air.** It stands too far away: 0.3 m.
- **The hand is inside something.** `phone`, `drink` and `think` need 0.4 m free in front.
- **They walk through a wall in the film.** Nothing stops an actor. Give `to` a list of points round the corner. Only play mode has walls.
- **A face is too small to matter.** Under 60 pixels nobody sees the mood. Go closer, or say it with the body: `surprised`, `cheer`, `crouch`.
- **Everybody moves at once.** Offset them by half a second, and let one of them do nothing.
