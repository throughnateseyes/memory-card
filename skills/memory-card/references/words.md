# Words
For when the user asks for a title, dialogue, subtitles, captions, lyrics or a camcorder date. **They are off by default.** Without `words`, a film shows none, plays no voices and does not wait for anything to be read.
```js
beats(s, [ { shot: 'wide', title: 'Seawall Halt', sub: 'One train a day' }, { shot: 'near', say: ['Nell', 'You were on yesterday’s train too.'] } ], { words: 'subtitles' });
```
Nothing else changes: the same script works in every style, so choose with the user, from a picture:
```sh
node <skill>/scripts/capture.mjs my-place words                  # their title and a line, in every style, on one sheet. --size reel for tall
node <skill>/scripts/capture.mjs my-place clip --words karaoke   # one run in one style. --words off takes them away again
```

**In ten lines.**

1. Words are off unless the user asks for them. A film without `words` shows none, plays no voices and waits for nothing to be read.
2. Write the lines into the beats: `title`, `sub`, `say: ['Name', '...']`, `think`, `narrate`, `timecard`. The same script works in every style.
3. Turn them on with `beats(s, list, { words: 'subtitles' })`, or for one run with `--words comic`.
4. Let the user choose from a picture, not a description: `capture.mjs my-place words` shows their title and a line in every style.
5. Eleven choices: off, menu, subtitles, camcorder, comic, letters, music-video, karaoke, techno, chat, labels. One style in a film.
6. For somebody who adds text in an editor: `capture.mjs my-place overlay --words comic` gives a clean film, see-through PNGs, the words on green and an `.srt`.
7. With words on, a beat is as long as its words need, and a dialogue box takes the bottom quarter: aim the shot lower than the face.
8. A line under 45 letters is one breath, 90 is the most for a box, a title is one to three words. Four lines of talk is plenty.
9. A fact, then stop. Never explain. The lines mention the bus, the soup, the broken lamp.
10. `check` says when a line is too long to read, when words overlap, and when somebody speaks while hidden.

One section, not the file: `node <skill>/scripts/find.mjs --section words WORDS-OF-ITS-HEADING`. Without a shell, the headings below are the `## ` lines of this file, in this order.

| Section | Read it when |
|---|---|
| The styles | you or the user choose one: what each is and what it suits, `theme` for the menu, `finish` for letters |
| For an editor | they will put the text on themselves |
| The fields of a beat | you write `title`, `say`, `think`, `narrate`, `item`, `choice`, `timecard` and their options |
| Words at exact times | a line must land on a second, not on a beat: `story(s).say(11, ...)` |
| Writing for it | before you write a single line: what sounds like 2001 and what sounds like an AI |

## The styles
| `words:` | What it is | Good for |
|---|---|---|
| `off` | nothing. The default | posting as it is, adding text in an editor |
| `menu` | a game's own boxes, portraits, area titles and item cards, with a voice. Five skins: `theme` | anything that should feel played |
| `subtitles` | outlined lines under the picture, a colour for each voice, slanted for thoughts and for people off screen | drama, travel, anything where the picture matters most |
| `camcorder` | REC, a counter, block letters burnt in, closed captions typing out | family films, pets, trips, parties |
| `comic` | balloons that point at whoever is speaking and follow them. Thoughts get bubbles, a line ending in ! gets spikes. A fat tilted title | friends, pets, jokes, children |
| `letters` | the title is a real object standing in the place, with light and shadow on it, and the camera moves past it. Lines are subtitles | openings, names, birthdays, one big word |
| `music-video` | three plain lines low on the left. `sub: 'Album | Label | 2001'` splits into lines | songs, edits, outfits, credits |
| `karaoke` | lines that fill with colour as they are sung, with a ball hopping along | lyrics, silly pets |
| `techno` | very wide type, hairlines, bar codes, a sight on whoever speaks. `color` sets the ink | cities, cars, sport, products |
| `chat` | the script turns up as messages in a small window, typing and all | teenagers, bedrooms, nights in |
| `labels` | numbered labels with a line to the thing, like the instruction booklet | rooms, collections, desks, showing pets off |

- A style draws titles, chapters, dates, `say`, `think` and `narrate`. Item cards, choices, saves and credits come from the game menu in every style, in its `theme`.
- `labels` and `comic` point at the name you give. It can be a thing: `cast: { Lamp: lamp }`, then `say: ['Lamp', 'Broken since spring.']`.
- `letters` takes `finish`: chrome, gold, candy, plastic, ice, neon or stone, and `color`: `{ words: 'letters', finish: 'candy' }`. One to three words. Look at the shot: it stands in front of the camera, so leave air there.
- Letters without a title, as part of a place: `import { letters3d } from './lib/mc-letters.js'`, then `s.add(letters3d('ARCADE', { at: [0, 3, -6], h: 0.8, finish: 'neon' }))`. `arc: 0.3` bends them, `userData.letters` has each one to move.
- One style in a film. A beat's own `theme` puts that one card in the menu style.
- **Themes** for `menu`: `aqua`: glossy blue glass, the default; water, malls, summer noon. `chrome`: dark steel; stations, cities at night, anything a little cold. `paper`: cream, brown ink, bookish letters; villages, dusk, folk tales. `night`: deep and quiet; dreams, empty rooms, 2 am. `orange-plastic`: loud and round; skate parks, races, toys, comedy.
## For an editor
```sh
node <skill>/scripts/capture.mjs my-place overlay --words comic --size reel
```
In `frames/overlay`: `clean.mp4` with no words but the same timing, a see-through PNG of every title and line, `words-on-green.mp4` with all of them moving, to key out, and `words.srt` for any editor's own captions. `letters` cannot be lifted off, because they are in the world.
## The fields of a beat
A beat with words on is as long as they take to read, 3 seconds at least. That makes films long fast: 15 seconds holds one title and two short lines.

| Field | What it does | Seconds |
|---|---|---|
| `titleScreen` | the game's own title over the world. Text, or `{ title, sub, prompt, small, seconds }` | 5 |
| `chapter`, `number`, `sub`; `timecard` | a chapter card; a date or an hour, small, low on the left | 3.4; 2.6 |
| `title`, `sub`, `place` | the name of the area. `place: 'corner'` keeps it off a figure in the middle | 3.4 |
| `objective` | the current job, in a corner. Runs alongside `say` and `narrate` | 3.4 |
| `narrate` | a line with no speaker, or a list of them | reading time |
| `say`, `think` | `['Nell', 'line']` or `{ who, text, wait }`, or a list of those for an exchange. `say` is spoken aloud, `think` is silent | reading time |
| `wait` | seconds of quiet before the first line of the beat. On a line, `wait` is the quiet before that line. The beat gets longer to fit | 0 |
| `choice`, `pick` | a list of answers. `pick` is the one chosen, counted from 0 | 2.6 |
| `item`, `note`, `object`, `color` | the "You found" card. `note` is the small line, `object` the thing shown | 3.3 |
| `save` | the game saves. Text replaces the words at the end | 2.8 |
| `credits` | `[['Tea by', 'Oona'], 'Thank you for playing']` | 6 or more |

Reading time is 0.9 s plus a second for every 15 letters, 1.8 at least. Several fields in one beat play one after another in the order of this table, not the order you wrote them. More than two in a beat is usually two beats.
### Things to find
`item` picks its picture from the last word it knows in the name: marble, key, coin, star, heart, gem, letter, photo, disc, bell, book, card, shell, ticket, can, parcel. It knows a few more words, such as soup for a can. A name with none of them ("Warm Bread") is shown as a wrapped parcel. Say which with `object: 'bell'`, or pass any three.js object, for instance a prop: `object: rubberDuck()`. `color` tints the built-in ones.
## Words at exact times
`beats()` returns the story, so extra words can be hung on it. Every call takes a time first: seconds into the film, or a shot's name: `'near'` or `'near+1.5'` is the first cut that uses it, `'near#2+1.5'` the second. This replaces the `beats()` call in the film above:
```js
const film = beats(s, [
  { shot: 'wide', seconds: 6, fade: true, do: { Biscuit: ['walk', { to: [-0.5, 0, -0.6], by: 5.5 }] } },
  { shot: 'near', seconds: 7, do: { Biscuit: 'sit', Nell: { do: 'idle', face: [-2.6, 0, -2.3] } }, fadeOut: true },
], { words: 'menu', theme: 'chrome' });
film.letterbox(0, 4).timecard(0.8, 'August 14, 2003')
  .say('near+0.6', 'Radio', 'The 4:10 is running early.', { voice: { voice: 'man', style: 'mumble' }, portrait: false })
  .say('near+3.4', 'Nell', 'It has never run early.')
  .hud({ from: 'near', to: 'near+6', hearts: 2.5, max: 4, coins: [[0, 12], [8, 13]], map: true });   // 12 coins, 13 from second 8 of the film
```
`s.cuts` is the finished list, `{ shot, from, seconds }` for each cut. Sound takes the same names, once the beats are written: `s.sound.cue('near#2+0.6', 'coin')`. `film.when('near#2+0.6')` gives it as a number.

If you film with `s.film()` yourself, `story(s, { words })` gives the same calls: `title(at, text, { sub, place, seconds })`, `say(at, who, text, { seconds, voice, portrait })`, `think`, `narrate(at, text)`, `choice(at, options, pick)`, `item(at, text, { note, object })`, `objective(at, text, { done })`, `save(at)`, `photo(at, { caption })`, `chapter(at, text, { number, sub })`, `timecard(at, text)`, `credits(at, lines)`, `titleScreen({ at, title, sub })`, `letterbox(from, to)`, `hud({ from, to, hearts, max, coins, map })`, `cam({ from, to, style, date, label })` for a camcorder or a security camera.
A speaker can be anyone, or any name. Somebody made with `mc-cast` gets their portrait and voice without being asked.
**In play mode** nothing in the film shows. Use `s.story.live.say(who, text)` and `s.story.live.show('item', { text, note })`: now, any kind above, same defaults, no sound except the voice.
## Writing for it
These games were written by few people, translated in a hurry, and cut to fit a small box. The lines are plain, a little odd, and sure of themselves. They mention the bus, the soup, the broken lamp. They do not talk about feelings.

| Sounds like 2001 | Sounds like an AI |
|---|---|
| You were on yesterday's train too. | It feels like we've met before, somewhere between memory and dream. |
| The lamp is broken. I like it broken. | Even broken things can still shine. |
| Mum says the sea closes at six. | The ocean whispered its ancient secrets. |
| Return Ticket. Dated tomorrow. | Mysterious Ticket. A symbol of the journey ahead. |
| Seawall Halt. One train a day. | Echoes of Tomorrow. Where memories never fade. |

- **One wish.** Somebody wants one small thing: the train, the ball, for the cat to stay. If you cannot say it in five words the film has no middle.
- **A fact, then stop.** A number, a time, a rule, a thing with a name. Do not follow it with what it means.
- **Short.** A line under 45 letters is one breath, and 90 is the most for one box. A title is one to three words. Narration stays under 110 letters, once in a film. Four lines of talk is plenty for 30 seconds: try taking out the last one.
- **Silence is a beat.** Give one beat `seconds: 4` and no words, right after the line that matters. Two people looking the same way is acting enough.
- **Never explain**: why they are alone, what the place is, that it is a dream, that it is nostalgic, that it is a game, what the item is for. The person watching does that, and it is why they send it on.
- **Out**: whisper, echo, liminal, forgotten, memory, "not X but Y", three things in a row, dots at the end, a moral. Be funny now and then, with a straight face.
