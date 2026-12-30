# The film

The promo is code. `shoot.mjs` plays the real app and photographs it, `stage.js` is the timeline, `score.py` synthesises the music, and `render.mjs` puts them together.

```bash
npm install && npx playwright install chromium
pip install numpy
node video/shoot.mjs        # footage from the current app
python3 video/score.py
node video/render.mjs       # video/out/forward.mp4, needs ffmpeg
node video/render.mjs 20.5  # or a single still, to check a moment
```

For syntax colours in the editor, set `CODEMIRROR` to an unpacked `codemirror@5.65.16` package. The player's progress in the film is sample data.
