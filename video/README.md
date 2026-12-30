# The film

The promo is code. `shoot.mjs` plays the real app and photographs it, `stage.js` is the timeline, and `render.mjs` puts them together.

```bash
npm install && npx playwright install chromium
node video/shoot.mjs                  # footage from the current app
MUSIC=song.mp3 node video/render.mjs  # video/out/forward.mp4, needs ffmpeg
node video/render.mjs 11.5            # or a single still, to check a moment
```

The cuts follow a track at about 118 BPM with a drop at 16.56 s. The track is not in this repository because it is not ours to license: bring your own, or leave out `MUSIC` for a silent film.

For syntax colours in the editor, set `CODEMIRROR` to an unpacked `codemirror@5.65.16` package. The player's progress in the film is sample data.
