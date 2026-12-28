# A memory you can give

The best thing to do with a memory is give it to somebody. Two things make a place a gift: it holds things only they know (the short interview), and it arrives as one file that opens on a card with their name on it.

## The short interview

Ask before building anything personal: a photo of people, somebody's home, a trip, a present. **One message, at most three questions, and only the ones the request has not already answered:**

1. **Who is in it, and what are they called?** Pets too.
2. **One small true thing.** What everybody was laughing about, what the dog always does, what was on the table.
3. **Who is it for?**

"Mum, Dad and the cat Biscuit at Christmas, for Mum" has answered 1 and 3: ask only for the true thing. These count toward the three questions of "Start"; drop the others first. If they said "just make it", or are away: ask nothing and **invent nothing personal**. No made-up names for real people, no in-jokes, no dedication. A place with nobody named in it is still a good place.

## Where each answer goes

Films stay wordless, so almost none of this is written on the film. It goes where it can be found:

| The answer | Where it goes | How |
|---|---|---|
| Names | on the characters | `person({ name: 'Rosa', ... })`, `animal('cat', { name: 'Biscuit', ... })`. The level's dialogue box shows the name. Then keep them: `card.mjs save my-place Rosa`, so the same Rosa walks into the next scene. |
| The true thing | the one small event of the film | Only if it can be **shown**: the dog takes the sock, the pudding slides off the plate, Dad falls asleep in the paper hat. Acting, a cut and a sound: see story.md. |
| A true thing that is words | a thing you find in the level | A phrase, a joke, a name for the car: `s.spots`. What you read when you press E on the present, the dog, the photo on the wall. One line each, in their words. |
| Who it is for | the cover of the gift | `bundle.mjs --to`, below. Not in the film, not on a sign in the scene. |

A character is still never a likeness: a name and the right jumper, not a face (characters.md).

**Good.** They said: "The cat is Biscuit. Dad always says that cat pays no rent."

```js
const biscuit = animal('cat', { name: 'Biscuit', coat: 'ginger', at: [1.2, 0.45, -0.6], act: [{ at: 0, do: 'loaf' }] }); s.add(biscuit);
s.spots = [{ at: [1.2, 0, 0.3], r: 1.1, prompt: 'Stroke Biscuit', use: () => { s.sound.live('purr'); s.story.live.say(dad, 'That cat pays no rent.'); } }];
```

The line is theirs, word for word, said by the one who says it, and you only hear it if you go to the cat. Mum will go to the cat.

**Bad.** A caption over the film: "Biscuit, the cat who famously never paid rent." It puts words on a wordless film, and it explains the joke to the only people who already know it.

**Good.** "We were laughing because the pudding slid off the plate." That is the film: the plate is carried in, the pudding goes, every head turns, the dog gets there first. No words anywhere. In the level the table has a spot: `prompt: 'Look at the table'`, and Mum says "Nobody mention the pudding."

**Bad.** A title card, "Christmas 2026: Mum, Dad, Biscuit, the great pudding disaster", or the hero saying all three answers in one long line. The answers are not a list to show. Each goes to one place, once.

Use three or four spots, and let one stay quiet (a save point, a radio). If they gave you one true thing, do not pad it with invented ones.

## The file

```bash
node <skill>/scripts/bundle.mjs my-place --to "Mum" --from "Nate" --note "Christmas 2026" --out gift.html --front gift-front.jpg
```

- `--to`, `--from`, `--note`: any one of them makes it a gift. Up to 60 letters for the names, 140 for the note; short is better, the card is small. Use their words exactly. Without any of the three the file is the plain level, exactly as before.
- `--art`: the small picture on the card. Left out, it is a frame from a third of the way into the film (or a livelier moment if that one is dark). `--art 6` is the film at 6 seconds, `--art still.jpg` is a picture of yours (640 x 400 is plenty), `--art none` is a card with no picture.
- `--front gift-front.jpg`: also saves a square picture of the cover, 1080 x 1080, to send beside the file. A chat shows a picture; of an `.html` file it shows only a name. Name the file for the person: `for-mum.html`.

The picture on the card and `--front` need Chrome and the internet, like every capture. If they fail the gift is still made, without them, and the script says so.

**What they get.** One file. It opens on the card: for whom, from whom, the note. One key or one tap: the card is read, the film plays once through with its sound, and then they are standing in the level with a small "Walk in". On a phone the same, with a thumb to walk. A place with no hero goes on as the looping film. The page title is the dedication ("For Mum: Christmas 2026").

**What stays true.** The cover is the only place the words are. The dedication is put on the page as text and can never run as code. The file holds no path from this computer, asks for nothing and sends nothing; it loads three.js from its CDN as every level does, so the first opening needs the internet. Sending it is the user's to do: never upload or post it yourself.

## Look at it

Open `gift-front.jpg`. Is the picture on the card the place at its best, bright and readable at the size of a stamp? If not, choose the second: `--art 9`. Are the names spelled as they spelled them? Then open the file itself once, narrow like a phone, and press through: cover, film, level.
