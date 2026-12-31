# Changelog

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
