# Sound
`mc-sound.js` makes all the sound in code: no recordings, no downloads, nothing to license. What you set is rendered once, exactly as long as the film, loops without a seam, plays in the page and goes into the MP4. In the page it starts at the first click or key, because browsers insist on that. Do it last, when the cuts and the acting are settled.
## A whole scene
16 seconds, two shots. This runs as it is.

```js
import { drift, pushIn } from './lib/mc-core.js';
import { box, water } from './lib/mc-shapes.js';
import { cafeTable, lighthouse } from './lib/mc-props.js';
import { person, animal } from './lib/mc-cast.js';
import { story } from './lib/mc-story.js';
import { sound } from './lib/mc-sound.js';

export const settings = { time: 'golden', console: 'pixel', seconds: 16 };

export default function scene(s) {
  s.add(box([6, 1, 26], { tex: 'cobble', color: '#d9cbb0', at: [0, -1, 0] })); water(s, { size: [220, 220], at: [0, -0.6, -60] });
  s.add(cafeTable({ at: [1.9, 0, -4.4] })); s.add(lighthouse({ at: [-26, -0.6, -70], h: 13 }));
  const mira = person({ name: 'Mira', age: 'teen', hair: 'bob', voice: 'girl', at: [0.2, 0, 3], rot: Math.PI, act: [{ at: 1, do: 'walk', to: [0.4, 0, -2] }] });
  s.add(mira); s.add(animal('cat', { name: 'Cat', at: [0.6, 0, -4] }));
  s.shot('wide', { from: [2.4, 1.7, 7], to: [0, 0.9, -6], move: drift(0.8) });
  s.shot('near', { from: [-1.5, 1.0, -5.4], to: [0.5, 0.9, -2.2], move: pushIn(0.5) });
  s.film([{ shot: 'wide', seconds: 6.5, fade: 0.6 }, { shot: 'near', seconds: 9.5 }]);

  sound(s)
    .ambience('sea').ambience('harbour', { gain: 0.6 })
    .music('summer', { gain: 0.8 })
    .steps(mira, 'stone', { gain: 0.8 })          // each time a foot comes down
    .cue(6, 'meow', { pan: 0.1 })                 // the cat, just before we see it close
    .cue(13.6, 'furin', { gain: 0.6, pan: -0.4 });  // a wind bell under the parasol

  // these three bring their own sound: do not add another
  story(s).title(0.6, 'Tern Quay', { sub: 'The last warm day' }).say(7.2, mira, 'You waited for me.').item(10.6, 'Ferry Ticket', { note: 'One way.' });
}
```

`sound(s)` is also `s.sound`. Every setup call returns it, so they chain. Times are seconds into the film.
## The calls
| Call | Notes |
|---|---|
| `sound(s, { space, seed })` | `space`: the echo cues and voices get: `room`, `open`, `hall`, `pool`, `cave`, `water`. Left out, it is the first ambience's own |
| `.ambience(name, { gain, from, to, fade, amount })` | Several can play together, or one after another with `from` and `to`. `amount` 0 to 1 is for `rain` and `wind` only |
| `.music(name, { gain, key, tempo, seed, from, to, fade })` | One tune at a time; `false` for none. The tempo bends a little so whole bars fill the film. Another `seed` writes another melody. `key`: `'F#'`, `'Am'` |
| `.cue(at, name, { gain, pan, pitch })` | One sound at one moment. `pan` -1 left to 1 right |
| `.steps(who, surface, { gain, pan, pitch })` | `who` is a `person()`: a step sounds each time a foot really comes down. Call it after `who.act()` and `s.film()`. For anybody else: `[1, 1.5, 2]` or `{ from, to, every: 0.5 }` |
| `.train({ arrive, leave, from, gain })` | Give it the same object as the prop's `stop`. It brakes from the start of the film, stops at `arrive`, the doors open and shut, and it goes at `leave`. `from: 1` if it comes in from the right of the picture |
| `.voice(at, seconds, text, { voice, style, pitch, gain, pan })` | Speech without a dialogue box. `story().say()` does this for you |
| `s.sound.live(name, { gain, pan, pitch })` | A cue now, in play mode. For a line now, `s.story.live.say(who, text)` draws the box and speaks it |

`gain` is 1 by default everywhere, and levels are already balanced against each other. Stay between 0.4 and 1.3. If you want more than that, something else is too loud.
## Ambience
- **Water**: `sea` slow waves on sand. `harbour` rigging, water on hulls, gulls. `pool` lapping, filter hum, tiled echo. `indoor-pool` the same with a crowd in it: voices, children calling, splashes, all echoing. `waterfall` steady and wide. `underwater` pressure and bubbles. `rain` on a roof and street (`amount` 0.3 drizzle, 1 downpour).
- **Country**: `meadow` grass and a lark. `forest` birds near and far, leaves. `cicadas` hot August afternoon (`evening: true` for dusk). `night` crickets. `wind` gusts and a low whistle (`amount` 0.2 for still, cold air). `fire` close crackle.
- **Town**: `city` a town one street over. `rooftop` wind, an air conditioner, the city below. `train` inside a local train. `car` inside a car on the road. `tram` inside an old tram, motors climbing and sinking.
- **Indoors**: `konbini` fridges, tube lights, a door chime. `atrium` empty arcade, far voices. `crt` a room with an old TV on, very quiet. `cave` drips falling a long way.
## Music
- **Bright**: `summer` nylon guitar, electric piano, easy beat. `plaza` bossa for an empty arcade. `rooftop` breezy city pop. `title` hopeful theme with strings, harp and flute.
- **Dreamy**: `water-level` floating waltz, marimba and strings. `memory` a system menu at 2 am: glass pads, slow bells. `save-room` music box over warm chords. `credits` piano, guitar and strings in three, the end of something.
- **Lonely or moving**: `lonely` piano in a big empty room, on old tape. `night-drive` pulsing bass, soft lead. `liquid` fast, airy drum and bass, for speed or a menu. `boss-is-asleep` tiptoe plucks and clarinet, for sneaking and comedy.
## Cues
- **Interface**: `menu-move` `menu-confirm` `menu-back` `pause` `resume` `error` `blip` `text-end`, small ticks and chimes. `save` saved. `item-get` short fanfare. `area-title` a breath in, then a chord. `sparkle` something shines. `heart` health back. `power-on` console start-up. `disc-spin` a drive winding up.
- **Things**: `coin` `key` `door` `door-close` `slide-door` `shop-chime` `chest` `vending` `can-open` `shutter` (camera) `bike-bell` `furin` (glass wind bell) `crossing` (level-crossing bell) `temple-bell` `tram-bell` (ding-ding) `whistle` (one short, one long: a lifeguard; `pitch: 0.8` for a station) `lights-off` (a big switch; one for each row of lamps) `train-pass` (goes by without stopping) `car` `creak` `thunder` `gust` `warp` `bubble`.
- **Water and body**: `splash` `splash-big` (somebody jumps in) `splash-small` `bucket` (tipped out) `drip` `jump` `land`, and `step-` with any surface.
- **Animals**: `flap` (wings) `gull` `crow` `chirp` `dove` `meow` `meow-happy` `meow-sad` `purr` `bark` `pant` `tail-wag` (thumping on a floor) `quack` `frog`.
- **Surfaces** for steps: `tile` `stone` `wood` `grass` `water` `sand` `snow` (crunch and creak) `metal`. One step alone is a cue: `step-snow`.

`train-stop`, `train-doors` and `train-leave` are what `.train()` places; for a train you moved yourself, `.cue(at, 'train-stop', { seconds: 5 })` stands still 5 s after `at`.

Some peak late, so start them early: `train-pass` is loudest 3.3 s in, `car` 2.7, `crossing` 1.4, `gust` `warp` `door` 1.1, `chest` `vending` 0.8, `area-title` 0.7. Long ones need room: `temple-bell` 7 s, `train-pass` 6.5, `power-on` 6.4, `thunder` 6, `car` 5, `area-title` 4.6.
## Voices
People speak in made-up sounds, one per letter as the box types, never in words.
- **Voices**: `girl` `boy` `child` `woman` `man` `old` `big` (huge and low) `spirit` (airy) `tiny` (small animals and robots).
- **Styles**: `blip` one soft tick a letter, the default. `babble` sung nonsense syllables, for chatty people. `mumble` the same, low and shy, or through a wall. `chime` little bells, for spirits. `robot` for machines.

Give a character theirs once: `person({ name: 'Bo', voice: { voice: 'boy', style: 'babble' } })`. Without one it comes from their age.
## Choosing
| Place | Time | Ambience | Music |
|---|---|---|---|
| Flooded courtyard, pool | morning, noon | `pool`; full of people, `indoor-pool` | `water-level` |
| Beach, seaside street | noon | `sea` | `summer` |
| Quay, ferry, last day of something | golden | `harbour` with `sea` at 0.6 | `credits` |
| Rooftop | golden, dusk | `rooftop` | `rooftop`; at night `night-drive` |
| Empty mall, arcade | any | `atrium` | `plaza` |
| Country lane | dusk | `cicadas` with `evening: true`, `night` at 0.6 | none |
| Wet street, or a local train | overcast, night | `rain` with `amount: 0.5`, or `train`, `tram` | `lonely` at 0.7 |
| Bedroom, save room | night | `crt` | `save-room` |
| Woods, or a cave | morning, any | `forest`, or `cave` | `title` at 0.8, or `boss-is-asleep` |

Pick the ambience for what is in the picture and the music for how it should feel. They need not agree: `plaza` in an empty place is lonelier than `lonely`.

**Leave things out.** Always have an ambience. Leave the music out when the place itself is the subject, when the scene is about waiting, or when the strange thing makes a sound of its own. Ambience plays louder by itself without music. Or let the tune arrive late, on the cut that matters: `.music('lonely', { from: 6, to: 16, fade: 2 })`. Three to six cues are enough for 16 seconds, plus steps. The strange thing should be heard once, with nothing else near it.
## With the story
`mc-story.js` is already wired to this. Each line brings its own sound at the right moment, whichever of the two you set up first:

| Story | Sound |
|---|---|
| `say` | the speaker's voice, a sound for each letter as it is typed; music and ambience step back |
| `title`, `chapter` / `item` / `save` | `area-title` / `item-get` / `save` |
| `objective` / `titleScreen` / `photo` | `sparkle` / `power-on` / `shutter`, when the picture is taken |
| `choice` | `menu-move`, then `menu-confirm` on the pick |
| `think`, `narrate`, `timecard`, `credits` | silent |

Change one with `cue`, or silence it with `false`:

```js
story(s).item(3, 'Old Key', { cue: 'key' }).save(7, { cue: false }).say(11, mira, 'Hush now.', { voice: false })
  .say(13.5, 'Radio', 'Rain by evening.', { voice: { voice: 'man', style: 'mumble' } });
```

Your own cues go in the gaps: a door just before the line it causes, the cat after it. When the user re-cuts the film in the Director, cues, steps and voices move with the footage they belong to. Ambience and music with `from` and `to` stay where they were.
## Mistakes
- Adding `.cue(t, 'item-get')` or `.voice(...)` where the story already has an item or a line. It plays twice.
- A cue for something nobody sees or could guess at. Tie each to a thing in the picture, or to one clearly just outside it, and `pan` it to that side.
- Guessing step times. Pass the person.
- A cue in the last second with a long tail. It rings on into the start of the loop, which is right for `furin` and wrong for `door-close`.
- Lines over about 100 letters. On a tall film they split into more boxes and the voice drifts from the typing.
## Checking without ears
```bash
node <skill>/scripts/hear.mjs my-place
```

It prints the score, everything timed, and how loud each second is, and writes `frames/sound.wav`. Read it like this:

- Every time in the list matches something in the storyboard at that second.
- Whole film: about -16 to -19 LUFS with music, -19 to -23 with ambience alone, -29 for `crt` alone. Quieter than that and people will think it is broken.
- Second by second: no second more than about 8 above its neighbours, unless you meant it.
- The MP4 is raised after this, by up to 5.5 dB, when its highest peak is under 0.8. It cannot clip.

`capture.mjs my-place clip` puts the same sound in the MP4. You cannot hear any of this: tell the user it was measured, not listened to.
