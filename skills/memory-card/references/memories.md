# Memories: walking in it together

What turns a level into *that* day. All of it lives in the level; the film never shows any of it.

1. **Two people walk together.** `with: snapper(her)` on `s.heroOptions`. One is steered, the other comes along. C swaps who you are.
2. **They take your picture.** F asks for one; they walk round in front of you, turn, and up goes the camera. It slides in as a print and is kept in the menu.
3. **Stand where it was taken.** `taken(s, { shot, picture })` puts a small turning print in the place where a real photo was made. Step in: the view lines up, everybody stands as they did, and the photo fades in over the pixels.
4. **The real photo is theirs, not yours.** Name a `picture` only when they asked for it. It travels inside the packed file. Say so, and offer `bundle.mjs --no-pictures` for a copy to share.
5. **Something to take home.** `keepsake(s, { id, title, object, at })`: one small thing in each place, and it should be the true thing they told you about.
6. **Ask one question the photo cannot answer**: "what do you remember that isn't in the picture?" Rain on the way back, a song, what you ate after. That answer is the keepsake, a sound, or something behind the camera.
7. **Three things to find, not ten.** A photo spot, a keepsake, one thing somebody does.
8. **Nothing invented about real people.** What was there and nobody can remember is made up, and you say that it is.
9. **Look at it with `play`**: every spot is tried, photo spots included.
10. **Several places?** [trip.md](trip.md).

| Section | For |
|---|---|
| Together | two people, swapping, pictures of each other |
| Where the picture was taken | lining the real photo up with the world |
| Keepsakes | small things to pick up |
| Things that go wrong | |

## Together

```js
import { snapper, taken, keepsake, leave } from './lib/mc-memories.js';

s.hero = him; snapper(him, { with: 'camera' });
s.heroOptions = { start: [0, 0, 1.2], face: Math.PI, with: snapper(her, { with: 'phone' }) };
```

- `with` takes one person or a list. They walk beside the hero, round corners, and out of the camera's way. Standing about, they look at the spots and the people near them, and back at you.
- `snapper(who, { with: 'phone' | 'camera', often: true, color })` lets that person take pictures. With `often` they also do it unasked, when the hero has stood still for a moment and not more than twice a minute. `often: false` in a small room. Somebody without `snapper` just comes along.
- `hero.pose = 'wave'` is what the hero does for the picture. Any act of a person (`find.mjs acts`); `cheer` if not said.
- Pictures are in `stage.pics` and under Pictures in the menu, where one press saves them. They never leave the machine.
- In an album, say `with` once, on `s.heroOptions`: it holds for every chapter.

## Where the picture was taken

First the camera has to match: `match.mjs`, then `compare=PHOTO@SHOT@SEC` until people and big shapes lie on top of each other ([photo.md](photo.md)). Then:

```js
taken(s, { shot: 'ref', picture: 'refs/pier-1.jpg', second: 0.6, at: [0, 0, 0.35] });
```

- `shot` is the matched camera, `second` the moment of the film in which everybody stands as in the photo. Leave `picture` out and the view lines up without a photo: good for a level that will be shared.
- `at` is where the player steps in. Without it, the floor under that camera.
- The slider goes from pixels to real, with the mouse, a thumb or the arrow keys. Escape, E or Back leaves.
- One for every photo they gave you, in the place where each was made.

## Keepsakes

```js
import { KEEPSAKES } from './lib/mc-keepsakes.js';
keepsake(s, { id: 'shell', title: 'A shell', object: KEEPSAKES.shell(), at: [1.2, 0.78, -3] });
```

- Ready made: ticket, cracker, skewer, roll, droplet, photo, shell, leaf, coin, charm. Anything of your own works too: `object` is any small group, standing on its own origin.
- `at` is the height it lies at: on a bench, a counter, a wall. Not in the middle of the floor.
- Alone, it is a small find. In a trip it goes on the shelf at the end.

## Things that go wrong

- **The other one is stuck, or far behind.** They come up again from behind the camera. If it keeps happening the way is too narrow for two: 1.2 m.
- **F does nothing.** There is no free place within two metres in front of the hero to take it from.
- **The photo is there but nothing lines up.** The shot is not matched, or `second` is another moment than the photo's.
- **The photo is missing in the packed file.** It was packed with `--no-pictures`, or the name in `picture` is not a plain `'refs/name.jpg'`.
- **Somebody of the film stands in the way.** Give them `play: { hide: true }` ([characters.md](characters.md), "Everybody else while you play").
