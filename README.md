# FORWARD — Gamified Forward Deployed Engineer campaign

A gamified learning app for the roadmap.sh Forward Deployed Engineer roadmap, built as a Claude artifact app.

## What's here
| Path | What it is |
|---|---|
| `index.html` | The main app: map, missions, arena, quests, league, shop, profile |
| `data.json` | Roadmap content: 14 regions, 97 missions, questions, bosses |
| `sprite.svg` | Pixel-art icon sprite |
| `dojo.js`, `dojo.css`, `dojo.json` | The Dojo: 8 hands-on skill tracks (built output) |
| `py/` | Self-hosted Python (Pyodide 0.27.7) and SQLite (sql.js 1.12) engines |
| `dojo-src/` | Dojo sources: `sim.js` (shell/Git/Docker simulator), `core.js` (lesson engine), `ui.js` (hub and tracks), `content_*.py` (lessons), `build.py`, `assemble.py`, `validate.py` |
| `content.py`, `app_sprite.py`, `pixel.py`, `newcss.py` | Generators for data.json, the sprite and styles |

## Rebuild the Dojo
```bash
cd dojo-src
python3 build.py      # writes ../dojo.json (paths inside may need adjusting)
python3 validate.py   # runs every Python/SQL reference solution against its tests
python3 assemble.py   # writes ../dojo.js and ../dojo.css
```

## Run locally
Serve the folder over HTTP (`python3 -m http.server`) and open `index.html`. Claude-specific features (AI, sync, desktop) only work inside Claude.

Pixel art: game-icons.net (CC BY 3.0: Lorc, Delapouite, Carl Olsen) and Phosphor Icons (MIT).
