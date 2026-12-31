# Memory Card

An agent skill that turns a sentence, a photo or a video into a place you half remember from a game you played when you were nine:
PS2, GameCube, the early 2000s. You get a short looping film with sound, a still, and a level you can walk around in.

![A kid plays a handheld game under the covers after lights out, while the dog sleeps on the bunk below](gallery/lights-out.gif)

**[Walk around in one of its levels](https://throughnateseyes.github.io/memory-card/)** in your browser. Nothing to install.

The film above started as one sentence: a kid in the top bunk playing under the covers, rain outside, the dog asleep below.

| | | |
|---|---|---|
| ![The Lower Courtyard](gallery/courtyard.jpg) | ![The Upper Town](gallery/rooftop.jpg) | ![Open All Night](gallery/night.jpg) |
| **The Lower Courtyard.** Noon. A phone is ringing, out in the sea. | **The Upper Town.** You can hear it from the rooftops. | **Open All Night.** So who is calling? |

These three levels ship with the skill and tell one small story, *Call Waiting*. Every picture here is a real render. No image or video
model was used, and no game's characters, levels, music or logos are in it.

## Watch the films

All have sound except the text styles.

- Lights Out, the bedroom above (15 s): [vertical](https://github.com/throughnateseyes/memory-card/releases/download/v0.1.0/lights-out-tall.mp4), [wide](https://github.com/throughnateseyes/memory-card/releases/download/v0.1.0/lights-out-wide.mp4)
- The Lower Courtyard (21 s): [vertical](https://github.com/throughnateseyes/memory-card/releases/download/v0.1.0/courtyard-tall.mp4), [wide](https://github.com/throughnateseyes/memory-card/releases/download/v0.1.0/courtyard-wide.mp4)
- The Upper Town (22 s): [vertical](https://github.com/throughnateseyes/memory-card/releases/download/v0.1.0/rooftop-tall.mp4), [wide](https://github.com/throughnateseyes/memory-card/releases/download/v0.1.0/rooftop-wide.mp4)
- Open All Night (23 s): [vertical](https://github.com/throughnateseyes/memory-card/releases/download/v0.1.0/night-tall.mp4), [wide](https://github.com/throughnateseyes/memory-card/releases/download/v0.1.0/night-wide.mp4)
- A day somewhere warm, one story from three photos (15 s): [vertical](https://github.com/throughnateseyes/memory-card/releases/download/v0.2.0/album-a-day-tall.mp4), [wide](https://github.com/throughnateseyes/memory-card/releases/download/v0.2.0/album-a-day-wide.mp4), [on the handheld](https://github.com/throughnateseyes/memory-card/releases/download/v0.2.0/album-a-day-handheld-tall.mp4)
- The six new places, vertical: [School Morning](https://github.com/throughnateseyes/memory-card/releases/download/v0.2.0/kitchen-tall.mp4), [Nearly Home](https://github.com/throughnateseyes/memory-card/releases/download/v0.2.0/backseat-tall.mp4), [Make a Wish](https://github.com/throughnateseyes/memory-card/releases/download/v0.2.0/birthday-tall.mp4), [Last Swim](https://github.com/throughnateseyes/memory-card/releases/download/v0.2.0/beach-tall.mp4), [Home Time](https://github.com/throughnateseyes/memory-card/releases/download/v0.2.0/corridor-tall.mp4), [The 7:40](https://github.com/throughnateseyes/memory-card/releases/download/v0.2.0/platform-tall.mp4)
- The train between two places (8 s): [vertical](https://github.com/throughnateseyes/memory-card/releases/download/v0.3.0/train-ride-tall.mp4)
- [Every text style](https://github.com/throughnateseyes/memory-card/releases/download/v0.1.0/every-text-style.mp4), all ten of them (44 s, wide)

## Install

One line, from your project folder:

```
npx skills add throughnateseyes/memory-card
```

Or hand your agent the link:

> Install the skill from https://github.com/throughnateseyes/memory-card, then make me a PS2 level of a swimming pool on a roof.

Or by hand: copy `skills/memory-card` into `~/.claude/skills/` (every project) or `.claude/skills/` (one project).

**You need** an agent that can run commands on your computer, such as Claude Code; Node 22 or newer; and Chrome, Edge or Chromium. If the
scripts cannot find the browser, set `CHROME` to its path. A level needs the internet when it opens, because three.js loads from a CDN. There
is nothing else to install and no paid service: everything is drawn by your own graphics card.

## Use it

Ask in plain words:

> Make me a PS2 level of a swimming pool on the roof of an apartment block, late summer, with my dog in it.

> Rebuild this video as a GameCube place, with the same camera move.

> Turn this photo of my living room into a 12-second Reel.

> Same clip, but with a camcorder title.

> Put Juno from the night shop into my new level and give them something to find.

> Here are five photos from our trip. Make one little story out of them, and make it look like a Game Boy game.

> Pack it as a gift for Mum, from me, "Christmas 2026".

Your agent plans the place, builds it, looks at its own pictures and fixes them, then hands you:

- **a film**, 10 to 15 seconds, wide or tall, that loops, with music and ambience made in the browser;
- **a level** you can walk, run, jump and swim in, with people to talk to and things to find;
- **a still**, and box art for it.

## From a photo

![A photo of a lane in Lisbon beside the same lane rebuilt by the skill](gallery/from-a-photo.jpg)

Point it at a picture and it works out where the camera stood, reads the light and the layout, and your agent rebuilds the place from the same
spot, in motion. For a video it follows the camera move too. It is rebuilt from shapes and props, not converted, and your picture is not used
in the scene.

## Ten machines

![The same courtyard on ten machines, from 8-bit to a clean remaster](gallery/machines.jpg)

The same place on every machine, oldest to newest: 8-bit, a four-green handheld, 16-bit, the default, a wobbling 32-bit, a foggy 64-bit, two
from the early 2000s, a dream and a clean remaster. Ask for one by name ("like a Game Boy game", "N64"), or change it in the level's menu. The
sound follows: on the oldest machines the scene's own tune comes out of a few beeping channels. Nobody has judged those by ear yet.

## Several photos, one story

![Six cuts of one film: a lane in the morning, a tram stop at noon, a rooftop pool at dusk](gallery/album.jpg)

Give it an album. Photos of different places become chapters of one film and one level, with the same people all the way through and
something carried from the first chapter to the last. Photos of the same place become one scene, with a camera where each photo was taken.

## A whole trip you can walk through

![A map of three places, two people on a train looking out at the sea, the same two seen through the window, and a shelf with a shell, a leaf and a coin](gallery/trip.jpg)

Give it photos of several places and it joins them: a map, a few seconds of train on the way (one key skips it), something to find in each
place, and a shelf where it all ends up.

- **Walk it together.** Two of you, side by side. Swap who you are at any moment, or ask the other one to take your picture.
- **Stand where it was taken.** Step onto the spot of a real photo: the view lines up and the photo fades in over the pixels. Only when you
  ask for it, because your photo then travels inside the file. `--no-pictures` makes a copy without any.
- **Turn round.** The side behind the camera was never in your photo. The agent looks there too, imagines what was probably there, and tells
  you which parts it made up.

> Join these four places into one trip, with the two of us in it.

## Start from a finished place

| | | |
|---|---|---|
| ![A kitchen at breakfast](gallery/kitchen.jpg) | ![The back seat on a wet night](gallery/backseat.jpg) | ![A birthday in the garden](gallery/birthday.jpg) |
| **School Morning.** Toast goes under the table. | **Nearly Home.** The long drive back. | **Make a Wish.** Just before the candles. |
| ![The end of a beach day](gallery/beach.jpg) | ![A school corridor after the bell](gallery/corridor.jpg) | ![A country platform at dusk](gallery/platform.jpg) |
| **Last Swim.** The dog waits for the light. | **Home Time.** One kid left, tying a shoe. | **The 7:40.** It comes, it goes, she is still there. |

Nine finished scenes ship with the skill. Your agent starts from the nearest one and changes it, which is quicker and cheaper than starting
from bare ground.

## Give it to somebody

<img src="gallery/gift.jpg" width="360" alt="A memory card that says For Mum, Christmas 2026, From Sam">

A level packs into one file with a cover: who it is for, who it is from, a line of your own. They press once, the film plays, and then they
can walk in. Before it builds anything personal your agent asks up to three quick questions (who is in it, one small true thing, who it is
for), and the answers turn up on the things you find in the level.

## What makes it look right

- **Console limits, on purpose.** Low-resolution picture, small textures, light baked into the corners of each shape, 16-bit colour, and
  shadows, cracks and folds painted into everything. Ten machines, with `pixel` the default.
- **Always moving.** Water, washing, dust, neon, a blimp. Even the still is a frame of something.
- **One strange thing** in each place, played straight.
- **Rooms too.** Over 190 props, 65 of them for indoors: furniture, lamps, rain on the glass, light under the door.
- **Characters you keep.** People and animals are saved to your memory card (`~/.memory-card`, on your computer) and can walk into any later
  level.

## Words, if you want them

Films have no text unless you ask. Then there are ten styles:

![Ten text styles: menu, subtitles, camcorder, comic, letters, music video, karaoke, techno, chat, labels](gallery/words.jpg)

Rather add it yourself? Ask for the overlay: a clean film, every line as a see-through picture, a green-screen version and a subtitle file.

## In the level

Walk with WASD or the arrow keys, Shift to run, Space to jump, E to use things, Escape for the menu. From the menu you can watch the film,
change the time of day and the console, take photos, direct the shots, and save it all.

## How much of your plan it uses

A scene is a big job for an agent: it writes a few hundred lines and looks at its own pictures several times. Three test runs, each by an Opus
agent that had only the skill and the request:

| Scene | Tokens | Time |
|---|---|---|
| A lane, from one photo | about 250,000 | 7 minutes |
| Inside a car, from one photo | about 305,000 | 9 minutes |
| The bedroom above, from one sentence | about 310,000 | 9 minutes |

The bedroom film shown here is a second version, rebuilt after that run with parts it had led us to add.

Since those runs the skill has learnt to be cheaper: a search for props and options in place of reading whole guides, one review picture a
round in place of three, and finished scenes to start from. On one trial that cut what an agent reads from about 122,000 characters to
35,000. Two later runs with only part of that in place still took about 295,000 and 366,000 tokens (a laundromat on two machines; a
three-photo story), so treat a scene as a big job until more runs say otherwise.

## Honest limits

- It has been built and tested in Claude Code on one Mac. Other agents, Windows, Linux, Safari, phones and real gamepads are untried.
- Working out a photo's camera is least sure when it looks straight down a street or straight at a wall.
- Children can look like stern teenagers, and dogs a little sausage-like when they lie down.
- Voices are synthetic babble, not speech. With words off there are none.
- The chip sound of the oldest machines was tuned by measurement only. A scene or the menu can turn it off.
- In an album the cameras are set by eye from each photo, close but not exact.
- A trip was played with a mouse and a keyboard in Chrome on that Mac. Nobody has judged the sound of the train by ear.
- A gift file was tried in Chrome at desktop and phone size, not on a real phone or in Safari.
- A Mac is kept awake while something renders. Closing the lid still puts it to sleep, and the render may have to be started again.
- It makes places and small scenes, not whole games: there is no combat, no inventory, no saving your progress.
- It borrows an era, not a franchise. Ask for a famous character and you get an original one.

## What it does on your computer

It runs Chrome in the background and a small web server that only your own computer can reach. It writes to your project folder and to
`~/.memory-card`. It goes online for three.js, and, only when your agent looks for reference photos, to Openverse and Wikimedia Commons with the
words it searches for. The skill
uploads nothing. Your agent does look at the pictures you give it, as it does with anything you show it.

## Thanks

The shape of this skill follows [Claymation](https://github.com/throughnateseyes/claymation), which was inspired by
[papercraft](https://github.com/xikhar/papercraft). Built with [three.js](https://threejs.org),
[three-mesh-bvh](https://github.com/gkjohnson/three-mesh-bvh) and [mp4-muxer](https://github.com/Vanilagy/mp4-muxer).

## Licence

[MIT](LICENSE), except one picture. `gallery/from-a-photo.jpg` contains
["Lissabon - Alfama - Rua da Adica - 1"](https://commons.wikimedia.org/wiki/File:Lissabon_-_Alfama_-_Rua_da_Adica_-_1.jpg) by Ingo Mehling, made
smaller and set beside a scene built from it, and is under [CC BY-SA 4.0](https://creativecommons.org/licenses/by-sa/4.0/), like the photo.

Not connected with or endorsed by Sony, Nintendo or anybody else whose console is named here.
