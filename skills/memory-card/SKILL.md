---
name: memory-card
description: Turn a described scene, a photo, a video or a mood into a dreamy PS2 / GameCube / Y2K-era 3D place that is alive - a looping film with sound, a still, and a level you can walk around in - with characters that are saved and reused, and a small thing that happens, told in pictures. Clips are 10 to 15 seconds and wordless unless asked; titles, dialogue and captions come in ten styles. Runs locally in three.js, free, no generation credits. Use when the user asks for a PS2, PS1, GameCube, Dreamcast, Y2K, early-2000s, retro 3D, low-poly nostalgic, "old game", dreamcore or "lost level" scene, clip, loop, still, box art or walkable world; points at an image or a video and wants that place rebuilt as a moving retro scene; wants their own street, room or photos turned into a game level; or wants to go on with a memory card project or character.
---

# Memory Card

You are making a place somebody half remembers from a game they played when they were nine. It never existed. The job is not "low poly": it is **light, air, one strange thing, and the feeling that someone was just here**.

What you hand over is a film, a still and a level, all from one `scene.js`.

`<skill>` below means the folder this file is in. Everything runs with `node` and an installed Chrome. No build step, no accounts, no credits.

## The laws

1. **Look at the picture.** Never say a scene works because the code ran. Render the sheet, open the image, name the worst thing in it, fix that, render again. At least three rounds before the user sees it.
2. **Light first.** Choose the time of day and where the sun comes from before placing a single prop. The big shapes must already be beautiful when they are bare.
3. **Always alive.** In any two seconds of film, something near, something far and the camera are all moving. Water, leaves, cloth, dust, a sign, a blimp, somebody shifting their weight. A still is a frame of that, never a pose.
4. **One strange thing.** Each place has exactly one detail that should not be there, played completely straight. A phone box standing in the sea. Never two, never explained.
5. **Someone was here.** Leave three traces of a person: a towel, a bicycle, a radio left on.
6. **Nobody's characters.** Never build a character, logo, level, tune or interface from a real game, even when asked for "like" one. Take what the reference *does* (its light, its colour, its camera) and say what you took. Invent names, signs and brands.
7. **The console sets the limits.** Use the library's surfaces, textures and looks. No smooth high-poly models, no photographs used raw, no modern blur, no thin outlines.
8. **Short, and no words.** A film is 10 to 15 seconds: 4 to 6 quick shots of 2 to 3 seconds, one small thing happening. No titles, captions, dialogue or voices unless the user asks for them. What happens is told by acting, cameras and sound.
9. **It has to loop.** Everything is a function of `t` and repeats exactly at the end of the film. No `Date.now()`, no `Math.random()`, no counters that add up.

## Start

Work out which of these you have been given:

- **A sentence.** Enough. Do not ask for more than you need.
- **A picture or a video of the place itself** ("make this", "turn this clip into one"). See "From a picture or a video" below. It is the same camera, light and layout, rebuilt, with a pan that loops.
- **Pictures as mood** (screenshots, film frames, paintings). Look at every one, then run `node <skill>/scripts/look.mjs a.jpg b.jpg` for the colours and light. Write down what you will take from each, in one line.
- **The user's own photos** of a real place. Their walls and doors become the textures: see "Their place as a level" below.
- **A real place or thing they named, with no pictures.** `node <skill>/scripts/refs.mjs my-place "old kyoto arcade"` finds reference photos and makes one numbered sheet to look at. For looking only: never use them as textures, never ship them.
- **An existing project or character.** Run `node <skill>/scripts/card.mjs list`, open the project's `scene.js`, and keep what the user already liked.

Then ask **at most three** short questions, only about what would change the picture and cannot be guessed: usually who is in it, what happens, and where it will be posted (wide, tall, square). If they said to just go, or are not there to answer, choose, say what you chose, and go.

Before code, write the plan in chat in under twelve lines:

- **Place**: one sentence. **Time**: one of the six. **Look**: pixel, cube, ps2, ps1 or dream.
- **Three depths**: what is near, in the middle, far away.
- **The strange thing**, and the three traces of a person.
- **Who**, and what they want. A wish can be tiny: to get the cat to come down.
- **Beats**: 4 to 6 of them, 2 to 3 seconds each, 10 to 15 in all. For each: the shot, what moves or changes in it, and what we hear. Nobody has to speak.

## Build

```bash
node <skill>/scripts/new.mjs my-place                    # a bare courtyard by the sea to build over
node <skill>/scripts/new.mjs my-place --from courtyard   # or start from a finished one: courtyard, rooftop, night
```

You only write `scene.js`. Leave `lib/` and `index.html` alone.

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

Metres, y is up, the camera usually looks toward -z. Build in this order, and render after each step:

1. **Shell.** Ground, walls, the opening that frames the distance. Three or four shots. `sheet`.
2. **Air.** Sky, fog, water, far things. If it is not lovely here, change the light or the shapes; props will not save it.
3. **Life.** Plants, then things people left, then the strange thing.
4. **People and animals.** Read [references/characters.md](references/characters.md). Before placing anybody, run `node <skill>/scripts/lineup.mjs my-place` and open the picture: everyone from the front, side, back and close up. With a photo, put their crop beside them, `--photo photo.jpg@u,v,w,h=Name`, and fix hair, clothes and markings until a friend would know who is meant.
5. **What happens, and cameras.** Read [references/story.md](references/story.md). Only if the user wants words on it: [references/words.md](references/words.md).
6. **Something to do.** Set `s.hero` to the person you walk as and give `s.spots` three or four things to find: talk, buy, look, save. The film ends; the level is where people stay. See references/characters.md.
7. **Sound.** Read [references/sound.md](references/sound.md). Always include it: half of this feeling is heard.

Read [references/scene.md](references/scene.md) before writing your first scene: every shape, surface, prop and camera move with its options. Indoors, read [references/home.md](references/home.md) too: `room()`, furniture, lamps, Christmas and birthday things, and three rooms to copy. Read [references/look.md](references/look.md) when a picture is not dreamy enough and you do not know why.

## Look at it

```bash
S=<skill>/scripts/capture.mjs
node $S my-place sheet                 # every shot in one picture: the one you will use most
node $S my-place still=4 --shot wide   # one frame at 4 seconds
node $S my-place storyboard=3          # the film: three frames from every cut, so you see the acting
node $S my-place motion                # frames close together: does it move, does anything pop
node $S my-place times                 # the same shot at all six times of day
node $S my-place play                  # walks the hero about and tries everything in s.spots
node $S my-place check                 # what a machine can catch
node $S my-place clip                  # the film, MP4 with sound. --size reel | square | 1080p
node <skill>/scripts/hear.mjs my-place # the sound as numbers: the score, what plays when, loudness by the second
```

Then open the image. Ask, in this order:

- Squint. Is there one bright place the eye goes to, and is it the right one?
- Does it have near, middle and far? If it reads flat, put something dark and close at one edge of the frame.
- Is any surface big, empty and evenly lit? Give it a shadow, a stain, ivy, a window.
- Does anything float, sink into the floor, or pass through a wall?
- Can you see their faces? In a scene with people, at least one shot shows a face, unblocked, for two seconds.
- Is every shot right in the tall frame too? Run `storyboard --size reel`; a shot takes `tallFrom`, `tallTo`, `tallLens` when it needs its own framing.
- Would you stop scrolling? If not, what is the *one* change?

`check` finds blown-out light, cameras in walls, overlapping words and things that do not loop. It cannot tell whether it is beautiful. That part is yours.

## If they ask for words

Titles, dialogue, subtitles, captions, lyrics, a camcorder date: all of it is ready, in ten styles, from a game's dialogue box to chrome letters standing in the scene. Write the lines into the beats, then show the user the choice instead of describing it:

```bash
node $S my-place words                    # one picture: their title and a line in every style
node $S my-place clip --words comic       # the film in one of them, without touching scene.js
node $S my-place overlay --words comic    # for their editor: a clean film, the words as see-through PNGs and on green, and an .srt
```

When they say they will add the text themselves, give them the clean film and stop there. [references/words.md](references/words.md) has the styles, which suits what, and how to write lines that do not sound like an AI.

## Hand it over

Make everything there is to post, look at it, and leave the level running:

```bash
node $S my-place kit                             # everything to post, in my-place/post (--shot NAME picks the picture): wide and tall film, 4k still, box art, postcard, captions
node $S my-place disc savefile --out my-place/post   # more things from the box, when they would enjoy them
node <skill>/scripts/serve.mjs my-place          # opens the level: walk around, change the time of day, direct the shots
node <skill>/scripts/bundle.mjs my-place place.html   # the whole level in one file, to send or host
```

`captions` are only starting points: offer one or two of your own, in the user's voice, about this place.

Tell the user, briefly: what the place is, what the strange thing is, and how to walk in it. Offer one next step, not five. Never publish, post or upload anything unless they ask for that.

If they liked a character, offer to keep it: `node <skill>/scripts/card.mjs save my-place Mira`, and `card.mjs code mira` prints the line that brings them into another scene. It goes on their memory card (the folder `~/.memory-card`, or wherever `MEMORY_CARD` points) and can walk into any later scene.

## From a picture or a video

```bash
node <skill>/scripts/from.mjs my-place photo.jpg                        # a picture: gets a small pan that loops
node <skill>/scripts/from.mjs my-place clip.mp4 --start 4 --end 12      # a video: its cuts and camera move are read and replayed
node <skill>/scripts/match.mjs my-place                                 # draws the camera it found over the photo
```

`from.mjs` writes a first `scene.js` with the camera, light and ground, and `refs/NAME-grid.jpg`: the frames with a grid of tenths over them. Then:

1. **Open the grid.** Decide what the place is, and list what is in it from far to near.
2. **Get the camera right before you build.** Read [references/photo.md](references/photo.md). Read a few straight edges and one known size off the grid, and give them to `match.mjs`: `z=u,v:u,v` runs away from you, `x=` across, `y=` upright, `tall.door=FOOT:TOP@2.05`. Open `refs/NAME-match.jpg`: the white grid must lie flat on the floor and run with the walls. Do what every CHECK line says. Paste the `matched(...)` camera it prints.
3. **Place by reading the grid.** Give `match.mjs` named spots and it prints metres, or do it in the scene: `at(0.7, 0.62)` is the floor under that spot, `at(u, v, { wall: { z: -4 } })` is on a wall, `at(u, v, { y: 0.75 })` on a table, `at(u, v, { far: 60 })` far away. In a later frame of a video, add how far the camera had turned: `at(u, v, { turn: 17.5 })`; the script prints it.
4. **Far to near, big to small:** sky, skyline, walls, ground, then props. Match the count of things people would count: windows, posts, chairs.
5. **Make it live.** Name everything in the picture that would move in life, and move it: water, leaves, cloth, clouds, traffic, people. For a video, do what it does. A still photo has to become a place where something is going on.
6. **Compare, at the same moments.** The script prints the `compare` line. Fix the biggest difference, then the next. Three rounds at least.

Small pans: `sway(5, 0.6)` goes there and back and ends where it began. Keep it under about 8 degrees, or it stops being a photo that breathes. `asFilmed(keys)` replays the clip's move; `back: true` makes it return so that it loops, `size: 0.5` calms it down.

What to take, and what to leave: take the place, the light and the camera. People become people of your own, in clothes that suit the scene; never a likeness of someone in the picture. Leave out faces, plates, adverts, brands and logos. If the picture is from a game or a film, law 6 holds: take how it is lit and framed, and build a different place. The pictures stay in `refs/` and are never shipped, unless they are the user's own photos and they want them as textures.

The reading is good for pans, tilts and moving in or out. A clip that is very dark, very fast or full of moving people can fool it: look at the frames, not only at the numbers.

## Their place as a level

```bash
node <skill>/scripts/crush.mjs my-place street.jpg wall=0.1,0.2,0.3,0.3 door=0.5,0.4,0.12,0.3 --tile wall
```

Each `name=x,y,w,h` is a crop in shares of the photo. Look at `tex/street-sheet.jpg`: a crop must be square-on, free of people and hard shadows. Then build the real layout (which side the door is on, how many windows, what is across the street) and dress it in those textures with `photo('tex/wall.png')`. Being recognisable matters more than being accurate: get the three things they would point at right. Then put the photo beside your shot, and keep going until somebody who lives there would know it:

```bash
node $S my-place compare=street.jpg@wide
```

Leave out faces, number plates, house numbers and street names unless they ask for them.

## When the user is not there

If they said "surprise me", or have gone to bed: make every choice yourself, do at least five rounds of looking, spend nothing, publish nothing, and leave a short note with what you chose, what you are unsure about, and the film.
