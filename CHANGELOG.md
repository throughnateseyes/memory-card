# Changelog

## 0.3.1

- **Trips open faster.** The light of every place is worked out when the trip is packed and travels inside the file (`bundle.mjs --light` does the same for one place), and textures are painted about twice as fast. In our test trip, arriving took up to 7 seconds and now takes 1 to 3.5. Pictures are the same.
- **No more freeze on the first step.** A scene composed its music at the first key or click, and the picture stood still for up to 2 seconds or so. Trips, and files packed with `bundle.mjs --light`, now carry their sound ready-made (1 to 2 MB a place). Anywhere else it is made early and in small slices. The music is the same.
- **The train can really be skipped.** A click, a tap or a key anywhere ends it; before, the press waited until the next place was built. It plays only the first time you go somewhere, and the button shows when the place is ready.
- **The shelf says what it is**: its own picture on the map, and a line about what goes there.
- **Fixed: the real photo that never came.** Holding E a moment too long where a picture was taken closed the view again before the photo faded in. A copy packed with `--no-pictures` now says that the photo was left out, instead of showing nothing.
- **Fixed: a game controller can open a gift.** The cover looked for a pressed button once and then stopped looking.

## 0.3.0

- **Behind the camera.** `capture.mjs around` shows what the player sees on turning all the way round and says where the ground runs out or a wall is blank; `review` says it too. A guide on what was probably there.
- **Walk it together.** Two people walk side by side; swap who you are at any moment; ask the other one to take your picture.
- **Stand where it was taken.** Step into the place of a real photo: the view lines up and the photo fades in. Only when asked for, and `bundle.mjs --no-pictures` leaves the photos out.
- **A whole trip.** `trip.mjs` joins several places with a map, a short train ride between them, a keepsake in each and a shelf for them. The train is never inside a place, and one key skips it.
- **Fixed:** the prompt for things to use and the thumb stick on a phone were never styled, so they could hardly be seen; a level inside another page no longer stops when gamepads are not allowed there; `import * as` in a packed scene.

## 0.2.0

- **Ten machines.** New: `8bit`, `handheld` (four greens), `16bit`, `n64` and `hd`, with a picker in the level's menu. `ps1` is darker and grainier. `pixel`, `ps2`, `cube` and `dream` render exactly as before. A scene can tune each machine with `settings.looks`.
- **Sound follows the machine.** The oldest machines play the scene's own score on a few chip channels; it can be turned off in the scene or the menu.
- **Albums.** `album.mjs` takes several pictures: chapters of one film and one level, or one place with a camera for each picture.
- **Six more finished scenes** to start from: kitchen, backseat, birthday, beach, corridor, platform.
- **A gift.** `bundle.mjs --to --from --note` puts a cover on the packed level. The guide now asks up to three questions before building anything personal.
- **Cheaper to run.** `find.mjs` looks up props and options; `capture.mjs review` is one picture a round; guides open with a summary.
- **Fixed:** three crashes when people walk on or ride moving things; a second look overwriting the first one's files; rain that could not be seen on the oldest machines. `check` now steps through the whole film and warns above 120,000 triangles.

## 0.1.0

First version.

- **Places.** An engine with five console looks (`pixel` is the default), six times of day and a palette for every scene. Over 190 props, 65 of them for
  indoors, and `room()`, which lights itself by the hour. Lights that can change while the film runs.
- **People and animals** that act, show what they feel, and are saved to a memory card for later levels. `lineup.mjs` shows them all before they are placed.
- **Films** of 10 to 15 seconds, wide or tall, with sound. Wordless unless words are asked for, then in ten styles, or as an overlay for an editor.
- **From a photo or a video.** `match.mjs` works out where the camera stood; `from.mjs` follows a video's camera move.
- **Levels** to walk, swim and look about in, with the Director for changing shots by hand. `bundle.mjs` packs one into a single file.
- **Three finished levels** that tell one story, "Call Waiting".
