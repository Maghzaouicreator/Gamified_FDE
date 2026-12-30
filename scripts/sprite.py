#!/usr/bin/env python3
"""Draw web/sprite.svg: every icon in the app, turned into dithered pixel art.

    pip install cairosvg pillow
    python3 scripts/sprite.py

Each vector icon in assets/icons.json is rasterised onto a small grid. Colour icons get an outline,
a flat fill and a checkerboard dither. Glyphs are one colour and follow the text colour.
"""

import io
import json
from pathlib import Path

import cairosvg
from PIL import Image

ROOT = Path(__file__).resolve().parent.parent
ICONS = json.loads((ROOT / "assets/icons.json").read_text())
NEIGHBOURS = ((1, 0), (-1, 0), (0, 1), (0, -1))

# id, source icon, fill, dither, outline, grid size
COLOUR = [
    ("i-flame", "game:flame", "#FF8A3D", "#FFD36B", "#D6336C", 22),
    ("i-gem", "game:cut-diamond", "#F7A8CF", "#FFFFFF", "#7B4FE0", 22),
    ("i-heart", "phosphor-fill:heart", "#FF6B8B", "#FFC2D1", "#C2255C", 22),
    ("i-bolt", "phosphor-fill:lightning", "#E5F57A", "#FFFFFF", "#5C9E1F", 22),
    ("i-crown", "game:crown", "#FFD23F", "#FFF4C2", "#E8590C", 22),
    ("i-chest", "game:locked-chest", "#F2A65A", "#FFE3C2", "#8A4B1E", 22),
    ("i-boss", "game:horned-helm", "#A88BF7", "#E8DDFF", "#4B2FC4", 22),
    ("i-trophy", "game:trophy", "#FFD23F", "#FFF4C2", "#E8590C", 22),
    ("x-pine", "game:pine-tree", "#9BE36B", "#E5F7C9", "#2F8F4E", 22),
    ("x-oak", "game:oak", "#B8EB7A", "#F0FAD9", "#3F9450", 22),
    ("x-palm", "game:palm-tree", "#7FDDB0", "#DDF7EA", "#1F8A6A", 22),
    ("x-rock", "game:stone-pile", "#C9D3EA", "#FFFFFF", "#6A79A8", 22),
    ("x-mush", "game:mushrooms", "#FF9AAE", "#FFE3EA", "#C2255C", 22),
    ("x-plane", "game:paper-plane", "#FFFFFF", "#B8E6FA", "#2E5BEA", 22),
    ("x-laurel", "game:laurel-crown", "#FFD23F", "#FFF4C2", "#E8590C", 22),
    ("x-spark", "game:sparkles", "#B8E6FA", "#FFFFFF", "#2E5BEA", 22),
    ("x-eng", "game:laptop", "#FFFFFF", "#E3E8FF", "#1A1A1A", 20),
    ("x-con", "game:briefcase", "#FFFFFF", "#E3E8FF", "#1A1A1A", 20),
    ("x-pm", "game:compass", "#FFFFFF", "#E3E8FF", "#1A1A1A", 20),
    ("d-dojo", "game:pagoda", "#FF8F7A", "#FFE0D9", "#B42318", 22),
    ("d-py", "game:snake", "#7FB2FF", "#FFE27A", "#2E5BEA", 22),
    ("d-sql", "game:database", "#B8C4FF", "#EEF1FF", "#3B47C4", 22),
    ("d-git", "phosphor-fill:git-branch", "#FFA36B", "#FFE3D1", "#C2410C", 22),
    ("d-sh", "phosphor-fill:terminal-window", "#9BE36B", "#E5F7C9", "#2F6B1F", 22),
    ("d-docker", "game:sperm-whale", "#7FD0FF", "#DDF3FF", "#1D5FBF", 22),
    ("d-api", "phosphor-fill:plug", "#FFC14D", "#FFF0C2", "#B45309", 22),
    ("d-llm", "game:brain", "#F7A8CF", "#FFE3F0", "#9D174D", 22),
    ("d-js", "phosphor-fill:brackets-curly", "#FFE066", "#FFF8C9", "#A16207", 22),
    ("d-kata", "game:katana", "#C9D3EA", "#FFFFFF", "#4B5578", 22),
    ("d-gong", "game:gong", "#FFD23F", "#FFF4C2", "#B45309", 22),
    ("d-bonsai", "game:bonsai-tree", "#9BE36B", "#E5F7C9", "#2F8F4E", 22),
    ("d-cards", "phosphor-fill:cards", "#A88BF7", "#E8DDFF", "#4B2FC4", 22),
]

# id, source icon
GLYPHS = [
    ("i-star", "phosphor-bold:star"),
    ("i-lock", "phosphor-bold:lock-simple"),
    ("i-check", "phosphor-bold:check"),
    ("i-x", "phosphor-bold:x"),
    ("i-flag", "phosphor-bold:flag"),
    ("i-play", "phosphor-bold:play"),
    ("i-video", "phosphor-bold:play-circle"),
    ("i-book", "phosphor-bold:book-open"),
    ("i-cap", "phosphor-bold:graduation-cap"),
    ("i-doc", "phosphor-bold:file-text"),
    ("i-map", "phosphor-bold:map-trifold"),
    ("i-sound", "phosphor-bold:speaker-high"),
    ("i-mute", "phosphor-bold:speaker-slash"),
    ("i-swords", "phosphor-bold:sword"),
    ("i-cart", "phosphor-bold:shopping-cart"),
    ("i-target", "phosphor-bold:target"),
    ("i-clock", "phosphor-bold:clock"),
    ("i-spark", "phosphor-bold:sparkle"),
    ("i-user", "phosphor-bold:user-circle"),
    ("i-brain", "game:brain"),
    ("i-chat", "phosphor-bold:chat-circle"),
    ("i-shield", "phosphor-bold:shield-check"),
    ("i-wheel", "phosphor-bold:disc"),
    ("i-snow", "phosphor-bold:snowflake"),
    ("i-crack", "phosphor-bold:warning"),
    ("i-mic", "phosphor-bold:microphone"),
    ("i-gift", "phosphor-bold:gift"),
    ("i-belt", "game:black-belt"),
    ("i-term", "phosphor-bold:terminal-window"),
    ("i-code", "phosphor-bold:code"),
    ("i-cube", "phosphor-bold:cube"),
    ("i-bug", "phosphor-bold:bug"),
    ("i-bulb", "phosphor-bold:lightbulb"),
    ("i-undo", "phosphor-bold:arrow-counter-clockwise"),
    ("i-eye", "phosphor-bold:eye"),
    ("i-copy", "phosphor-bold:copy"),
    ("i-hour", "phosphor-bold:hourglass"),
    ("i-checks", "phosphor-bold:list-checks"),
    ("i-seal", "phosphor-bold:seal-check"),
    ("i-inf", "phosphor-bold:infinity"),
    ("i-rocket", "phosphor-bold:rocket"),
    ("i-keys", "phosphor-bold:keyboard"),
    ("i-db", "game:database"),
    ("i-git", "phosphor-bold:git-branch"),
    ("i-cards", "phosphor-bold:cards"),
]

CIRCLE = "M12 1a11 11 0 1 0 0.01 0z"
SQUARE = "M5 1h14a4 4 0 0 1 4 4v14a4 4 0 0 1-4 4H5a4 4 0 0 1-4-4V5a4 4 0 0 1 4-4z"

# id, shape, fill, dither, outline
BADGES = [
    ("b-done", CIRCLE, "#FFD23F", "#FFF4C2", "#E8590C"),
    ("b-cur", CIRCLE, "#FF7A6B", "#FFC9C0", "#C2255C"),
    ("b-lock", CIRCLE, "#EFEFF4", "#FFFFFF", "#C9C9D6"),
    ("b-boss", SQUARE, "#A88BF7", "#E8DDFF", "#4B2FC4"),
    ("b-bossdone", SQUARE, "#FFD23F", "#FFF4C2", "#E8590C"),
    ("av-0", CIRCLE, "#FF7A6B", "#FFC9C0", "#C2255C"),
    ("av-1", CIRCLE, "#7FB2FF", "#D6E6FF", "#2E5BEA"),
    ("av-2", CIRCLE, "#A88BF7", "#E8DDFF", "#4B2FC4"),
    ("av-3", CIRCLE, "#F7A8CF", "#FFE3F0", "#C2255C"),
    ("av-4", CIRCLE, "#7FDDB0", "#DDF7EA", "#1F8A6A"),
    ("av-5", CIRCLE, "#FFC14D", "#FFF0C2", "#E8590C"),
]


def view_box(source):
    return 512 if source.startswith("game:") else 256


def rasterise(d, box, size):
    """Return the set of filled (x, y) cells on a size x size grid with a 1-cell margin."""
    inner = size - 2
    svg = (
        f'<svg xmlns="http://www.w3.org/2000/svg" width="{inner * 8}" height="{inner * 8}" '
        f'viewBox="0 0 {box} {box}"><path d="{d}" fill="#000"/></svg>'
    )
    image = Image.open(io.BytesIO(cairosvg.svg2png(bytestring=svg.encode()))).convert("RGBA")
    alpha = image.resize((inner, inner), Image.BOX).getchannel("A").load()
    return {(x + 1, y + 1) for y in range(inner) for x in range(inner) if alpha[x, y] > 110}


def path(cells):
    return "".join(f"M{x} {y}h1v1h-1z" for x, y in sorted(cells))


def edge_of(cells):
    return {(x, y) for x, y in cells if any((x + dx, y + dy) not in cells for dx, dy in NEIGHBOURS)}


def dither(cells):
    return {(x, y) for x, y in cells if (x + y) % 2 == 0}


def symbol(id_, width, height, layers):
    body = "".join(f'<path d="{path(cells)}" {attrs}></path>' for cells, attrs in layers)
    return f'<symbol id="{id_}" viewBox="0 0 {width} {height}" shape-rendering="crispEdges">{body}</symbol>'


def colour_icon(id_, source, fill, light, line, size):
    cells = rasterise(ICONS[source]["path"], view_box(source), size)
    around = {(x + dx, y + dy) for x, y in cells for dx, dy in NEIGHBOURS} - cells
    outline = {(x, y) for x, y in around if 0 <= x < size and 0 <= y < size}
    edge = edge_of(cells)
    return symbol(
        id_,
        size,
        size,
        [
            (outline, f'fill="{line}"'),
            (cells, f'fill="{fill}"'),
            (edge, f'fill="{line}" opacity="0.35"'),
            (dither(cells - edge), f'fill="{light}"'),
        ],
    )


def glyph(id_, source, size=18):
    cells = rasterise(ICONS[source]["path"], view_box(source), size)
    return symbol(id_, size, size, [(cells, 'fill="currentColor"')])


def badge(id_, shape, fill, light, line, size=24):
    cells = rasterise(shape, 24, size)
    inner = cells - edge_of(cells)
    shadow = {(x, y + 2) for x, y in cells}
    return symbol(
        id_,
        size,
        size + 2,
        [
            (shadow, f'fill="{line}"'),
            (cells, f'fill="{line}"'),
            (inner, f'fill="{fill}"'),
            (dither(inner), f'fill="{light}"'),
        ],
    )


def main():
    symbols = [colour_icon(*row) for row in COLOUR]
    symbols += [glyph(*row) for row in GLYPHS]
    symbols += [badge(*row) for row in BADGES]
    out = ROOT / "web/sprite.svg"
    out.write_text("".join(symbols))
    print(f"web/sprite.svg  {len(symbols)} icons, {out.stat().st_size / 1024:.0f} KB")


if __name__ == "__main__":
    main()
