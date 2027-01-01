---
name: memory-card
description: Turn a described scene, a photo, several photos, a video or a mood into a dreamy PS2 / GameCube / Y2K-era 3D place (or 8-bit, handheld, 16-bit, PS1 or N64 style) that is alive - a looping film with sound, a still, and a level you can walk around in - with characters that are saved and reused, and a small thing that happens, told in pictures. Clips are 10 to 15 seconds and wordless unless asked; titles, dialogue and captions come in ten styles. Runs locally in three.js, free, no generation credits. Use when the user asks for a PS2, PS1, GameCube, Dreamcast, Y2K, early-2000s, retro 3D, low-poly nostalgic, "old game", dreamcore or "lost level" scene, clip, loop, still, box art or walkable world; points at an image or a video and wants that place rebuilt as a moving retro scene; wants their own street, room or photos turned into a game level; gives several pictures of a trip, a day or a place and wants one story from them, or wants to walk through a whole trip with somebody and stand where the photos were taken; or wants to go on with a memory card project or character.
---

# Memory Card

You are making a place somebody half remembers from a game they played when they were nine. It never existed. The job is not "low poly": it is **light, air, one strange thing, and the feeling that someone was just here**.

What you hand over is a film, a still and a level, all from one `scene.js`.

`<skill>` below means the folder this file is in. Everything runs with `node` and an installed Chrome. No build step, no accounts, no credits.

## The laws

1. **Look at the picture.** Never say a scene works because the code ran. Render the `review`, open the image, name the worst thing in it, fix that, render again. At least three rounds before the user sees it.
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

Then ask **at most three** short questions, in one message, only about what would change the picture and cannot be guessed: usually who is in it, what happens, and where it will be posted (wide, tall, square). If they said to just go, or are not there to answer, choose, say what you chose, and go.

**When it is personal** (a photo of people, their home, a trip, a present for somebody), a place becomes theirs through things only they know. Ask these three instead, and only the ones the request has not already answered: who is in it and what they are called, pets too; one small true thing (what everybody was laughing about, what the dog always does, what was on the table); and who it is for. The answers are never a list on screen. Names go on the characters, the true thing becomes the one small event of the film if it can be shown without words, the rest goes on the things you find in the level (`s.spots`), and who it is for goes on the cover of the gift: [references/gift.md](references/gift.md). From photos, one more is worth asking: **what do you remember that isn't in the picture?** It is what belongs behind the camera, or in their pocket at the end. With "just make it", or when they are away, ask nothing and invent nothing personal.

Before code, write the plan in chat in under twelve lines:

- **Place**: one sentence. **Time**: one of the six. **Look**: pixel unless they ask for another machine (8bit, handheld, 16bit, ps1, n64, ps2, cube, dream, hd: [references/look.md](references/look.md)).
- **Three depths**: what is near, in the middle, far away.
- **The strange thing**, and the three traces of a person.
- **Who**, and what they want. A wish can be tiny: to get the cat to come down.
- **Beats**: 4 to 6 of them, 2 to 3 seconds each, 10 to 15 in all. For each: the shot, what moves or changes in it, and what we hear. Nobody has to speak.

## The fast path

The fewest steps to a good first picture. Take it unless you were given a picture of the place itself (then: "From a picture or a video").

1. **Start from the nearest finished scene.** `node <skill>/scripts/new.mjs --list` prints every one there is, with a line on each. Choose by light and kind of place (night and wet, indoors, sunlit and open), not by subject: `node <skill>/scripts/new.mjs my-place --from night`. It already has cameras, a story, sound and a level, so you are changing a film that works. Nothing near: `new.mjs my-place` is bare ground by the sea.
2. **Read that `scene.js`, and nothing else yet.** It is the best guide to how a scene is written. You only ever write `scene.js`; leave `lib/` and `index.html` alone. Metres, y is up, the camera usually looks toward -z.
3. **Look names up instead of reading for them.** `node <skill>/scripts/find.mjs "washing machine, cat, pyjamas, rain"` answers from the library itself, a few lines each: the name, the size, the options with their defaults, where a guide says more. When there is no such thing it says so: build it from shapes, never guess a name. `find.mjs --list` is every name on one screen.
4. **Change it in this order:** the place and its light, who is in it, what happens, the sound. Edit the lines that change; do not rewrite the file.
5. **`node <skill>/scripts/capture.mjs my-place review`**, open `my-place/frames/review.jpg`, and go round as below.

Each guide opens with ten lines and a table of its sections. Read that top when you reach its part of the work, then one section at a time: `node <skill>/scripts/find.mjs --section characters acting` prints one.

| You are about to | Read |
|---|---|
| change the place, light, water, cameras | the top of [references/scene.md](references/scene.md) |
| build a room | the top of [references/home.md](references/home.md), then "The room" and "Light" |
| put in a person or an animal | [references/characters.md](references/characters.md): "Acting", "Where to stand"; from a photo of them, "Somebody's own pet" or "From a photo of real people" |
| write what happens | [references/story.md](references/story.md): "Telling it without words", "Beats" |
| set the sound | the top of [references/sound.md](references/sound.md), then "Choosing" |
| fix a picture that is not dreamy | the list at the top of [references/look.md](references/look.md) |
| let them walk in it, behind the camera too | the top of [references/around.md](references/around.md) |
| make a level of real people or a real day: two who walk together, the real photo in its place, something to take home | the top of [references/memories.md](references/memories.md) |
| look up a prop without a shell | [references/props.md](references/props.md). Whole rooms to copy: [references/rooms.md](references/rooms.md) |

## What a round costs

A round is: change `scene.js`, run `review`, open ONE picture, name the worst thing in it, fix that. `review` shows every cut at three moments, prints what `check` and `play` found, and outlines in red what they flagged. It is about 1,000 by 1,200 pixels: as much as a model is shown of a larger sheet anyway.

| Round | Where the picture usually is | Fix only |
|---|---|---|
| 1 | the place and the light are right or wrong at a glance; somebody stands in the wrong spot; a camera is in a wall | the light, the big shapes, the cameras |
| 2 | it reads as a place; acting and timing are rough | who does what when, a cut that says nothing, whatever is outlined |
| 3 | it is a film | the one thing that still looks cheap, and the tall frame: `review --size reel` |

- **Three rounds from an example. Five from bare ground, from a photo or for an album.** More is polish nobody sees. Fewer, and you hand over a change you never looked at.
- After the first round look only at what changed: `review --shot kitchen,close`. The notes still cover the whole film.
- A bigger picture only for a doubt the small one cannot settle: `still=4 --shot close` for a face, `review --big`, `motion` when something pops, `lineup.mjs` for a character.
- From an example, expect to read about 35,000 characters in all (this page, the example, what `find.mjs` prints) and to open three or four pictures. At 100,000 you are reading, not looking.
- **Done**: `review` prints nothing to flag (or you can say why each note is meant), the first frame is the best picture, a face can be read, the strange thing is seen once, something is different at the end, the tall frame is right. Then stop.

## Build

From bare ground, in this order, with a `review` after each step. From an example the same order holds for what you change.

1. **Shell.** Ground, walls, the opening that frames the distance. Three or four shots.
2. **Air.** Sky, fog, water, far things. If it is not lovely here, change the light or the shapes; props will not save it.
3. **Life.** Plants, then things people left, then the strange thing.
4. **People and animals.** Before placing anybody, `node <skill>/scripts/lineup.mjs my-place` and open the picture: everyone from the front, side, back and close up. With a photo, put their crop beside them, `--photo photo.jpg@u,v,w,h=Name`, and fix hair, clothes and markings until a friend would know who is meant.
5. **What happens, and cameras.** `beats`. Only if the user wants words on it: [references/words.md](references/words.md).
6. **Something to do.** Set `s.hero` to the person you walk as and give `s.spots` three or four things to find: talk, buy, look, save. The film ends; the level is where people stay. Two people in it: `s.heroOptions = { with: snapper(her) }`, and they walk together, swap, and take each other's picture ([references/memories.md](references/memories.md)).
7. **Behind the camera.** The film sees one side; the player turns round. `capture.mjs my-place around` shows all four sides from every start. Finish what was probably there ([references/around.md](references/around.md)), and tell the user which sides you made up.
8. **Sound.** Always: half of this feeling is heard. It follows the machine by itself.

A name the library does not have stops `capture.mjs` before anything is drawn, with the nearest right names. A wrong option (`hair: 'pony'`) stops with the list to choose from.

## Look at it

```bash
S=<skill>/scripts/capture.mjs
node $S my-place review                # ONE small picture for a round. --shot a,b: only those shots. --size reel: tall. --big: twice the size
node $S my-place still=4 --shot wide   # one frame at 4 seconds, full size
node $S my-place motion                # frames close together: does it move, does anything pop
node $S my-place times                 # the same shot at all six times of day
node $S my-place sheet                 # every shot, large. storyboard=3: three frames from every cut, large. play: the hero tries every spot, with pictures
node $S my-place around                # what the player sees on turning all the way round, and what is missing there
node $S my-place check                 # what a machine can catch, no picture
node $S my-place clip                  # the film, MP4 with sound. --size reel | square | 1080p
node <skill>/scripts/hear.mjs my-place # the sound as numbers: the score, what plays when, loudness by the second. --machines --picture: on every machine
```

Pictures and clips are saved in `my-place/frames`, `kit` in `my-place/post`. `--out FILE.jpg` (or `.mp4`, or a folder) puts them elsewhere. With `--console NAME` the file names end in `-NAME`, so a second look never overwrites the first.

Then open the image. Ask, in this order:

- Squint. Is there one bright place the eye goes to, and is it the right one?
- Does it have near, middle and far? If it reads flat, put something dark and close at one edge of the frame.
- Is any surface big, empty and evenly lit? Give it a shadow, a stain, ivy, a window.
- Does anything float, sink into the floor, or pass through a wall?
- Can you see their faces? In a scene with people, at least one shot shows a face, unblocked, for two seconds.
- Is every shot right in the tall frame too? A shot takes `tallFrom`, `tallTo`, `tallLens` when it needs its own framing.
- Would you stop scrolling? If not, what is the *one* change?

`check`, and so `review`, finds blown-out light, cameras in walls, overlapping words and things that do not loop. It cannot tell whether it is beautiful. That part is yours.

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
node <skill>/scripts/bundle.mjs my-place place.html --light   # the whole level in one file, to send or host. --light: light and sound worked out now, so it opens fast and never stutters to make its music (1 to 3 MB more)
node <skill>/scripts/bundle.mjs my-place --to "Mum" --from "Nate" --note "Christmas 2026" --out for-mum.html --front for-mum.jpg   # the same file, as a gift
```

**If it is for somebody, make it a gift.** With `--to`, `--from` or `--note` the file opens on a cover: the memory card itself, with those words and a small picture of the place on it. One key or one tap reads the card, plays the film once, and leaves them standing in the level. `--front` saves a picture of the cover to send beside the file: open it and look before you hand anything over. [references/gift.md](references/gift.md) has the rest.

`captions` are only starting points: offer one or two of your own, in the user's voice, about this place.

The level and the packed file fetch three.js from the web, so whoever opens them needs the internet. The film and the pictures do not.

Tell the user, briefly: what the place is, what the strange thing is, and how to walk in it. Offer one next step, not five. Never publish, post or upload anything unless they ask for that.

If they liked a character, offer to keep it: `node <skill>/scripts/card.mjs save my-place Mira`, and `card.mjs code mira` prints the line that brings them into another scene. It goes on their memory card (the folder `~/.memory-card`, or wherever `MEMORY_CARD` points) and can walk into any later scene.

## From a picture or a video

```bash
node <skill>/scripts/from.mjs my-place photo.jpg                        # a picture: gets a small pan that loops
node <skill>/scripts/from.mjs my-place clip.mp4 --start 4 --end 12      # a video: its cuts and camera move are read and replayed
node <skill>/scripts/match.mjs my-place                                 # draws the camera it found over the photo
```

It is the same camera, light and layout, rebuilt, and alive. Read the top of [references/photo.md](references/photo.md) and its first section, "From a picture or a video: the whole way", before you build. In short: open `refs/NAME-grid.jpg`; get the camera right first (`match.mjs`, until the white grid lies flat on the floor); place things by reading the grid; build far to near; move everything that would move in life; then `compare` at the same moments, three rounds at least.

Take the place, the light and the camera. People become people of your own, never a likeness of someone in the picture. Leave out faces, plates, adverts, brands and logos; from a game or a film, law 6 holds. The pictures stay in `refs/` and are never shipped, unless they are the user's own photos and they want them as textures.

## Several pictures, one memory

```bash
node <skill>/scripts/album.mjs my-day lane.jpg stop.jpg pool.jpg --names lane,stop,pool --times morning,noon,dusk     # different places
node <skill>/scripts/album.mjs my-street a.jpg b.jpg c.jpg --same                                                    # one place, seen three times
```

Read the top of [references/album.md](references/album.md) before you build. Open every grid first and decide which it is. **One place**: build it once, with a camera for every picture. **Different places**: a chapter for each, in order, in ONE film and ONE level, with the same people in every one, something carried from the first to the last, and an ending that answers the beginning. Three chapters of 4 to 6 seconds is the best size.

**A whole trip to walk through**, place by place: build each as a project of its own, then `node <skill>/scripts/trip.mjs trip.json trip.html` joins them with a map, a few seconds of train between two places, something to take home from each and a shelf for it at the end. [references/trip.md](references/trip.md).

**Their real photos inside the level** (`taken`, in memories.md) only when they ask for it: the photos travel in the file. Say so, and offer a copy packed with `--no-pictures`.

## Their place as a level

```bash
node <skill>/scripts/crush.mjs my-place street.jpg wall=0.1,0.2,0.3,0.3 door=0.5,0.4,0.12,0.3 --tile wall
node $S my-place compare=street.jpg@wide
```

The user's own walls and doors become the textures: each `name=x,y,w,h` is a crop in shares of the photo, used with `photo('tex/wall.png')`. Build the real layout and get the three things they would point at right; being recognisable matters more than being accurate. Leave out faces, number plates, house numbers and street names unless they ask for them. The whole of it: photo.md, "Their place as a level".

## When the user is not there

If they said "surprise me", or have gone to bed: make every choice yourself, do at least five rounds of looking, spend nothing, publish nothing, and leave a short note with what you chose, what you are unsure about, and the film.
