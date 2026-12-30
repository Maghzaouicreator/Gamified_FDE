# Adding a lesson

Lessons are plain Python in `content/dojo/`, one file per track. A lesson is a list of reps, built with small functions from `dsl.py`.

```python
L(
    "git8",  # unique id
    "Stash and pop",  # title
    "Park unfinished work and get it back.",  # what the player will be able to do
    "The client needs a hotfix while your feature is half done.",  # why it matters in the field
    [
        learn("A drawer for unfinished work", "`git stash` shelves your changes. `git stash pop` brings them back."),
        mcq(
            "What does `git stash pop` do?",
            [
                "Restores the changes and removes them from the stash",
                "Deletes the stash",
                "Commits the stash",
                "Creates a branch",
            ],
            0,
            "`apply` restores but keeps the entry. `pop` restores and removes it.",
        ),
        term(
            "Park it",
            "Clear your working tree without losing your work.",
            {
                "cwd": "~/repo",
                "git": {"commits": [{"m": "Start", "fs": {"app.py": "a\n"}}], "dirty": {"app.py": "b\n"}},
            },
            [G("Shelve the change", git={"stash": 1}), G("Bring it back", ran="git stash pop")],
            ["git stash", "git stash pop"],
            ["`git stash` with no arguments shelves everything tracked."],
        ),
    ],
)
```

Add it to the track's `lessons`, then run:

```bash
npm run build && npm test
npm start
```

## Kinds of rep

| Function  | The player                                                                                       |
| --------- | ------------------------------------------------------------------------------------------------ |
| `learn`   | reads one idea. Add `code` with `run=True` to let them run it                                    |
| `mcq`     | picks an answer. `a` is the index of the right one; the app shuffles the options                 |
| `blank`   | fills each `___` from a word bank                                                                |
| `order`   | puts lines in order                                                                              |
| `bug`     | taps the faulty line. `line` counts from 0                                                       |
| `typ`     | types a command or expression. An answer between slashes, `/like this/`, is a regular expression |
| `flash`   | recalls, flips the card and says whether they knew it                                            |
| `match`   | pairs items                                                                                      |
| `explain` | explains an idea in their own words. `key` is the model answer                                   |
| `code`    | writes code that must pass tests                                                                 |
| `term`    | completes objectives in the terminal                                                             |

A good lesson has 5 to 7 reps, starts with one `learn`, and spends most of its time on `code` or `term`.

## Tests for `code` reps

- `T(call, expected)` compares two expressions, such as `T("add(1, 2)", "3")`.
- `X(code, name)` runs statements and passes if nothing raises.
- `{"out": text}` checks what was printed.
- `{"src": regex, "n": name}` checks the source itself.

SQL reps need no tests: the player's rows are compared with those of `sol`. Pass `ordered=True` when order matters, or `chk="SELECT …"` to compare the database after an `UPDATE` or `INSERT`.

## Terminal missions

`setup` describes the machine: `fs` (files), `cwd`, `env`, `procs`, `services`, `images`, `containers`, `apps`, `api` and `git`.

Objectives check the resulting state. The common ones:

| Goal                                              | Met when                                      |
| ------------------------------------------------- | --------------------------------------------- |
| `ran="^git log"`                                  | a matching command succeeded                  |
| `out="Welcome"`                                   | some output matched                           |
| `file="~/a.txt", has="x", not_="y"`               | the file exists with and without that content |
| `git={"branch": "x"}`, `git={"pushed": "main"}`   | the repository is in that state               |
| `dk={"running": "nginx"}`, `dk={"serving": 8000}` | Docker is in that state                       |

The full list is in [`src/dojo/sim/goals.js`](../src/dojo/sim/goals.js). Prefer state over `ran`, so that any correct route counts.

`sol` is one working list of commands. The tests replay it, and also check that no objective is already met at the start.
