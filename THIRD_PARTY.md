# Third-party work

FORWARD's own code and content are under the [MIT license](LICENSE). It ships with the work below, which keeps its own license.

| What                                        | Where                                 | License                                                           |
| ------------------------------------------- | ------------------------------------- | ----------------------------------------------------------------- |
| [Pyodide](https://pyodide.org) 0.27.7       | `web/py/pyodide*`, `web/py/stdlib.js` | [MPL 2.0](licenses/pyodide.txt)                                   |
| [CPython](https://www.python.org) 3.12      | inside Pyodide                        | [PSF License](https://docs.python.org/3.12/license.html)          |
| [sql.js](https://sql.js.org) 1.12.0         | `web/py/sql-wasm.*`                   | [MIT](licenses/sql.js.txt); SQLite itself is in the public domain |
| [Phosphor Icons](https://phosphoricons.com) | `assets/icons.json`, `web/sprite.svg` | [MIT](licenses/phosphor-icons.txt)                                |
| [game-icons.net](https://game-icons.net)    | `assets/icons.json`, `web/sprite.svg` | [CC BY 3.0](https://creativecommons.org/licenses/by/3.0/)         |

`stdlib.js` is Pyodide's unmodified `python_stdlib.zip`, encoded as base64. `pyodide-lock.json` is trimmed to an empty package list.

Loaded from a CDN and not stored here: [CodeMirror 5](https://codemirror.net/5/) (MIT), and the fonts Instrument Serif, Inter and JetBrains Mono (SIL Open Font License).

The music in `docs/media/forward.mp4` belongs to its rights holder. It is not covered by the MIT license, so do not reuse it.

## game-icons.net artists

The icons were redrawn as pixel art by `scripts/sprite.py`.

- **Carl Olsen**: flame
- **Delapouite**: black-belt, bonsai-tree, briefcase, database, gong, katana, laptop, mushrooms, pagoda, palm-tree, paper-plane, sparkles, sperm-whale, stone-pile
- **Lorc**: brain, compass, crown, cut-diamond, horned-helm, laurel-crown, locked-chest, oak, pine-tree, snake, trophy

## roadmap.sh

The choice of topics follows the [Forward Deployed Engineer roadmap](https://roadmap.sh/forward-deployed-engineer). Its text is not used here, and contributions must not copy it: its license does not allow republishing.
