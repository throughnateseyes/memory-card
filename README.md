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

Your agent plans the place, builds it, looks at its own pictures and fixes them, then hands you:

- **a film**, 10 to 15 seconds, wide or tall, that loops, with music and ambience made in the browser;
- **a level** you can walk, run, jump and swim in, with people to talk to and things to find;
- **a still**, and box art for it.

## From a photo

![A photo of a lane in Lisbon beside the same lane rebuilt by the skill](gallery/from-a-photo.jpg)

Point it at a picture and it works out where the camera stood, reads the light and the layout, and your agent rebuilds the place from the same
spot, in motion. For a video it follows the camera move too. It is rebuilt from shapes and props, not converted, and your picture is not used
in the scene.

## What makes it look right

- **Console limits, on purpose.** Low-resolution picture, small textures, light baked into the corners of each shape, 16-bit colour, and
  shadows, cracks and folds painted into everything. Five looks: `pixel`, `cube`, `ps2`, `ps1`, and `dream` for the soft, clean one.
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

## Honest limits

- It has been built and tested in Claude Code on one Mac. Other agents, Windows, Linux, Safari, phones and real gamepads are untried.
- Working out a photo's camera is least sure when it looks straight down a street or straight at a wall.
- Children can look like stern teenagers, and dogs a little sausage-like when they lie down.
- Voices are synthetic babble, not speech. With words off there are none.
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
