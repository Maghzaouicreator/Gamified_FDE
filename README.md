<div align="center">

# FORWARD: learn Forward Deployed Engineering by doing

**A free, open-source game that trains the skills of a Forward Deployed Engineer (FDE).**<br>
Write real Python and SQL, practise Git, Linux and Docker in a simulated terminal, build with LLMs, and handle clients who message you while the clock runs.

[![CI](https://github.com/Maghzaouicreator/Gamified_FDE/actions/workflows/ci.yml/badge.svg)](https://github.com/Maghzaouicreator/Gamified_FDE/actions/workflows/ci.yml)
[![License: MIT](https://img.shields.io/badge/license-MIT-2BB673)](LICENSE)

[**Play it**](https://claude.ai/artifact/DXg83vPajbAsSjKvTteu3S) · [**Watch the 31-second film**](docs/media/forward.mp4) · [**Add a lesson**](docs/adding-a-lesson.md)

[![Preview of the FORWARD film. Click to watch it with sound.](docs/media/preview.gif)](docs/media/forward.mp4)

</div>

## Why

A Forward Deployed Engineer builds inside a customer's world: their data, their servers, their deadlines. Reading about that only gets you so far. FORWARD makes you practise it. You move on when you can do the thing, not when you have watched someone else do it.

## What's inside

|                       |                                                                                                                                                        |
| --------------------- | ------------------------------------------------------------------------------------------------------------------------------------------------------ |
| **The campaign**      | 97 missions across 14 regions, from "what is an FDE" to Kubernetes, evals and executive reporting. Each region ends with a client to win over.         |
| **The Dojo**          | 8 hands-on tracks with 59 lessons and 301 exercises: Python, SQL, Git, Linux, Docker, HTTP and APIs, LLM engineering, JavaScript and TypeScript.       |
| **Incidents**         | Every track ends in a timed emergency. The demo stack is broken, the board joins in ten minutes, and the CTO keeps messaging you.                      |
| **Things that stick** | Spaced repetition for what you got wrong, a daily exercise to rebuild from memory, belts from white to black, streaks, quests and 60-second speedruns. |

<table>
<tr>
<td><img src="docs/media/map.jpg" alt="The campaign map: a winding path of pixel-art missions"></td>
<td><img src="docs/media/code.jpg" alt="A Python exercise with all tests passing"></td>
</tr>
<tr>
<td><img src="docs/media/terminal.jpg" alt="A Docker mission in the simulated terminal with every objective ticked"></td>
<td><img src="docs/media/incident.jpg" alt="An incident briefing from a client's CTO"></td>
</tr>
</table>

## Run it

You need Python 3.10 or newer. There is nothing to install.

```bash
git clone https://github.com/Maghzaouicreator/Gamified_FDE.git
cd Gamified_FDE
python3 scripts/serve.py
```

Open <http://localhost:8000>. Progress is saved in your browser.

**What needs Claude.** The app was made to run as a [Claude artifact](https://claude.ai/artifact/DXg83vPajbAsSjKvTteu3S). There, Claude also plays the bosses, reviews your code, explains errors and writes new exercises, and your progress syncs between devices. Run locally, those extras switch off and everything else works.

## How it works

```mermaid
flowchart LR
  content["content/<br>lessons and missions (Python)"] --> build["scripts/build.py"]
  src["src/<br>app and Dojo (JavaScript)"] --> build
  build --> web["web/<br>static files, no server"]
  web --> py["Python: Pyodide in a worker"]
  web --> sql["SQL: sql.js"]
  web --> sim["Git, Linux, Docker, curl: simulator"]
```

Three decisions shape the code:

- **Real where it can be, simulated where it can't.** Python, SQL and JavaScript really run, and tests grade the result. A browser cannot run Docker or Git, so [a simulator](src/dojo/sim) models their state: commits form a graph, merges are three-way, image layers are cached and invalidated, and containers fail for the reasons real ones do.
- **Every answer key is executed.** The test suite runs each reference solution through the same code that grades you. It also checks that the starter code does _not_ pass, so no exercise can be cleared by accident.
- **Nothing to deploy but files.** `web/` is a static folder that carries its own Python and SQL engines.

[docs/architecture.md](docs/architecture.md) has the details.

## Project layout

```text
web/        the app you deploy: page, styles, generated code and data, Python and SQL engines
src/app/    campaign: map, missions, quizzes, bosses, quests, league, shop
src/dojo/   Dojo: lesson engine, code runners, review deck; sim/ is the terminal simulator
content/    campaign.py, topics.json and one file per Dojo track
scripts/    build, local server, pixel-art sprite generator
tests/      content checks, simulator and code tests, browser tests in e2e/
video/      the film as code: it plays the real app, then renders itself
```

## Develop

Edit `src/` or `content/`, then rebuild. For tests you also need Node.js 20 or newer.

```bash
npm install                      # test tools only
npm run build                    # regenerate web/
npm test                         # content, simulator, SQL and JavaScript (seconds)

npx playwright install chromium  # once
npm run test:e2e                 # plays every lesson and incident in a real browser (minutes)
```

The easiest way to help is to add or improve a lesson: it is plain Python data, and the tests tell you if something is off. Start with [CONTRIBUTING.md](CONTRIBUTING.md).

## Known limits

- The terminal covers the commands the lessons teach and their common flags. It is not a full shell.
- TypeScript lessons cover reading and reasoning about types. They do not run the compiler.
- Python downloads about 15 MB the first time you use it.
- Syntax highlighting in the editor and the web fonts come from a CDN. Offline, the editor falls back to a plain text box.

## Credits

The topic list follows the [Forward Deployed Engineer roadmap](https://roadmap.sh/forward-deployed-engineer) by roadmap.sh, which is worth reading in full. FORWARD is an independent project and is not affiliated with it. Descriptions, questions and lessons here are original.

Python runs on [Pyodide](https://pyodide.org) and SQL on [sql.js](https://sql.js.org). The pixel art starts from [game-icons.net](https://game-icons.net) and [Phosphor](https://phosphoricons.com) icons. See [THIRD_PARTY.md](THIRD_PARTY.md) for licenses.

This project was built with Claude. I set the direction, the product and the design, and Claude wrote most of the code; the commit history shows it.

[MIT](LICENSE)
