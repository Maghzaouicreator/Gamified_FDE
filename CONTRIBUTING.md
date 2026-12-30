# Contributing

Thanks for helping. Fixing a confusing question is as welcome as adding a whole track.

## Set up

You need Python 3.10+ and Node.js 20+.

```bash
git clone https://github.com/Maghzaouicreator/Gamified_FDE.git
cd Gamified_FDE
npm install
npm start        # http://localhost:8000
```

## Make a change

| To change                         | Edit                                                         |
| --------------------------------- | ------------------------------------------------------------ |
| A Dojo lesson                     | `content/dojo/<track>.py` ([guide](docs/adding-a-lesson.md)) |
| A mission's quiz, boss or project | `content/campaign.py`                                        |
| A mission's description or links  | `content/topics.json`                                        |
| How the campaign or Dojo behaves  | `src/app/` or `src/dojo/`                                    |
| Styles                            | `web/app.css` or `web/dojo.css`                              |
| Icons                             | `scripts/sprite.py`, then run it                             |

Then:

```bash
npm run build     # web/ holds generated files, and they are committed
npm run format
npm test
```

Do not edit `web/app.js`, `web/dojo.js`, `web/data.json` or `web/dojo.json` by hand. The build overwrites them, and CI fails if they are out of date.

If you touched the lesson engine, the simulator or a runner, run the browser tests too:

```bash
npx playwright install chromium   # once
npm run test:e2e
TRACK=git npm run test:e2e        # or only one track
```

## Before you open a pull request

- Keep it to one idea, and say why in the description.
- A new command in the simulator needs a mission or a test that uses it.
- Write content in your own words. Do not paste from roadmap.sh, courses or books.
- Teach the way a kind senior colleague would: short sentences, a real situation, no trick questions.

Python is formatted and checked with `ruff` (`pip install ruff==0.16.9`), everything else with Prettier.
