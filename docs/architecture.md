# Architecture

FORWARD is a static site. `web/` holds everything the browser needs, and `scripts/build.py` generates its code and data from `src/` and `content/`.

## The build

The build joins the files of `src/app/` into `web/app.js` and those of `src/dojo/` into `web/dojo.js`, in the order listed in `scripts/build.py`. Each result is one scope, so files share functions without imports. That keeps the build to a small, dependency-free script. The cost is that names must be unique within a folder and order matters.

Generated files are committed so that a fresh clone runs with no build step. CI checks they are current.

## The two halves

**The campaign** (`src/app/`) owns the player's state `S`, saved in `localStorage` under `fde-forward-v1`, along with XP, streaks, quests and the map. `state.js` defines the shape and merges older saves into it.

**The Dojo** (`src/dojo/`) plugs in through `bridge.js`. The campaign calls `window.DJ` to draw the Dojo or offer a lesson from a mission. At the end of `src/app/boot.js`, the campaign exposes the few helpers the Dojo uses. The Dojo's progress lives in `S.dojo`.

## Lessons

A lesson is a list of **reps**: small exercises of one kind each. `lesson.js` runs the queue, hearts, combo and timer. `reps.js` and `terminal.js` hold one renderer per kind in the table `R`, called as `R[kind](rep, element, context)`. A renderer reports back through the context:

- `context.grade(ok, explanation)` shows feedback. A missed rep returns at the end of the lesson.
- `context.pass()` moves on.

Finishing a lesson adds its quick reps to the review deck (`review.js`), and the ones you missed come up first. Each card sits in a box, a right answer moves it to a longer interval (1, 3, 7, 16, 35, then 80 days) and a wrong one moves it back two boxes.

## Running code

| Language   | How it runs                                                                                                |
| ---------- | ---------------------------------------------------------------------------------------------------------- |
| Python     | Pyodide in a Web Worker. `grader.py` runs the code, then the rep's tests, and captures output and errors   |
| SQL        | sql.js. Your query and the reference query run on fresh copies of the database and their rows are compared |
| JavaScript | A new worker for each run                                                                                  |

A run that takes too long is stopped by ending its worker, so an endless loop never freezes the page.

If Python cannot start on a device and Claude is available, `run-code.js` asks Claude to grade the code by reading it, and the app says so.

## The terminal simulator

`src/dojo/sim/` is a chain of classes, each adding commands to the one before: `ShellSim`, `HttpSim`, `DockerSim`, `GitSim` and `Sim`. A command is a method: `c_grep`, `dk_build`, `g_merge`. It receives its arguments and returns text, or `{ out, code }` when it fails.

It models state, not scripted answers:

- **Git** stores commits with a parent list and a full file tree, plus an index. Merging finds the common ancestor and does a three-way merge per file, writing conflict markers when both sides changed.
- **Docker** hashes each build instruction with everything above it, so changing one line invalidates the right layers. Containers start by checking what the app needs: dependencies, environment variables, a reachable database, the right interface.
- **curl** talks to endpoints declared by the mission, with auth, validation and rate limits.

`goals.js` checks a mission's objectives against that state. Any sequence of commands that reaches the goal counts.

## Claude features

Inside a Claude artifact, `window.claude.use(name)` provides optional capabilities. `claude-platform.js` asks for text generation, speech, sync and presence, and `desktop.js` for the installed desktop app. Each can be missing. Outside Claude they all are, and the interface hides what depends on them.

Claude-written exercises are only shown after their own tests pass against Claude's reference solution, run by the same runners as every other rep.

## Tests

| File                      | What it proves                                                                    |
| ------------------------- | --------------------------------------------------------------------------------- |
| `tests/test_content.py`   | Content is well formed, and Python solutions pass while starter code fails        |
| `tests/code.test.mjs`     | The same for SQL and JavaScript, through the app's own runners                    |
| `tests/terminal.test.mjs` | Every mission can be solved, and none is solved before you type                   |
| `tests/e2e/dojo.test.mjs` | A robot plays every lesson and incident in Chromium with outside requests blocked |
| `tests/e2e/app.test.mjs`  | Onboarding works, and every screen fits on desktop and phone                      |
