# Trip: several places, one file

1. **When**: they gave you pictures of several places and want to walk in all of them. For ONE film through them all, use an album instead ([album.md](album.md)).
2. **Each place is a project of its own**, finished and good alone. Build and review them one at a time.
3. **`trip.mjs` joins them**: a map, a short train ride on the way, a keepsake in each, a shelf at the end. One HTML file.
4. **The train is never in a place.** It is a small film between two of them, chosen from the map. One click, tap or key skips it, it hides the loading, and it plays only the first time they go somewhere.
5. **The same people everywhere.** Save them on the memory card first; `people` puts them on the train too.
6. **A keepsake in each place**, with the same id in `trip.json` and in `scene.js`.
7. **A way out where there really is one**: `leave(s, { at, prompt })` at the front door or the park gate opens the map. Alone, the level does not show it. The menu has the map too.
8. **Turn round in every place first**: `capture.mjs place around` ([around.md](around.md)).
9. **Two copies**: one with their real photos for them, one with `--no-pictures` to send to anybody.
10. **Then travel it yourself**: every place, every keepsake, the shelf.

| Section | For |
|---|---|
| trip.json | what goes in it |
| Making it | the commands |
| Another way to travel | no train, or a ride of your own |
| Things that go wrong | |

## trip.json

```json
{ "title": "Island week", "people": ["mira", "tom"],
  "places": [
    { "dir": "harbour", "title": "The harbour",  "hour": "noon", "land": "coast",   "still": 1.5, "keepsake": { "id": "shell", "title": "A shell" } },
    { "dir": "orchard", "title": "The orchard",  "hour": "dusk", "land": "country", "still": 3,   "keepsake": { "id": "leaf",  "title": "A red leaf" } } ] }
```

`hour` (morning, noon, golden, dusk, night) and `land` (country, coast, city) are what passes the window on the way to that place. `still` is the second of its film shown on the map. Folders are relative to the file.

## Making it

```bash
node <skill>/scripts/trip.mjs trip.json island.html                       # with the real photos of taken(), if there are any
node <skill>/scripts/trip.mjs trip.json island-to-share.html --no-pictures   # to send to somebody
```

The rides are filmed once and kept in `.trip` beside the file; `--again` films them afresh. What was found and the pictures taken stay in the browser of whoever plays; "Start over" on the map puts everything back.

## Another way to travel

`"ride": false` goes straight there. `"ride": "my-ferry"` films a project of yours instead: about eight seconds, nobody new in it, reading `globalThis.__ride` for the hour, the land and the people. A ferry for islands, a car for a road trip. On the skill's own train the second person sleeps on the first one's shoulder; `"asleep": false` has them both awake, side by side: right for friends, for family, or when they ask. `"shelf": false` leaves out the shelf.

## Things that go wrong

- **"its lib folder is older than trips"**: copy the skill's `assets/lib` over the project's `lib`, then `review` it once.
- **The shelf can never be full**: a keepsake is named in `trip.json` and not in that place's `scene.js`.
- **A place takes long to appear**: over 150,000 triangles, or many large textures. Its light and its sound are worked out beforehand by `trip.mjs`, so that is not it. The train covers it; its button blinks until the place is ready, then says Skip.
