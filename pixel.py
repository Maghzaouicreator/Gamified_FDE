"""Turn game-icons into fal-style pixel art symbols: dithered fill + pixel outline."""
import io, json, cairosvg
from PIL import Image
G = json.load(open('/home/claude/assets/gi.json'))
import re
def ph(n):
    s = open(f'/home/claude/assets/ph/package/assets/fill/{n}-fill.svg').read()
    return ' '.join(re.findall(r'<path[^>]*\sd="([^"]+)"', s)), 256

def grid(d, vb=512, n=20, pad=1):
    inner = n - 2 * pad
    svg = f'<svg xmlns="http://www.w3.org/2000/svg" width="{inner*8}" height="{inner*8}" viewBox="0 0 {vb} {vb}"><path d="{d}" fill="#000"/></svg>'
    png = cairosvg.svg2png(bytestring=svg.encode())
    im = Image.open(io.BytesIO(png)).convert('RGBA').resize((inner, inner), Image.BOX)
    a = im.getchannel('A').load()
    cells = set()
    for y in range(inner):
        for x in range(inner):
            if a[x, y] > 110:
                cells.add((x + pad, y + pad))
    return cells, n

def path(cells):
    return ''.join(f'M{x} {y}h1v1h-1z' for x, y in sorted(cells))

def sym(id_, cells, n, base, dither, line):
    outline = set()
    for (x, y) in cells:
        for dx, dy in ((1, 0), (-1, 0), (0, 1), (0, -1)):
            c = (x + dx, y + dy)
            if c not in cells and 0 <= c[0] < n and 0 <= c[1] < n:
                outline.add(c)
    edge = {c for c in cells if any((c[0] + dx, c[1] + dy) not in cells for dx, dy in ((1, 0), (-1, 0), (0, 1), (0, -1)))}
    inner = cells - edge
    chk = {c for c in inner if (c[0] + c[1]) % 2 == 0}
    return (f'<symbol id="{id_}" viewBox="0 0 {n} {n}" shape-rendering="crispEdges">'
            f'<path d="{path(outline)}" fill="{line}"></path>'
            f'<path d="{path(cells)}" fill="{base}"></path>'
            f'<path d="{path(edge)}" fill="{line}" opacity="0.35"></path>'
            f'<path d="{path(chk)}" fill="{dither}"></path></symbol>')

# id: (source, base, dither, outline)
SPEC = {
 's-flame': ('flame', '#FF8A3D', '#FFD36B', '#D6336C'),
 's-gem': ('cut-diamond', '#F7A8CF', '#FFFFFF', '#7B4FE0'),
 's-heart': (('ph', 'heart'), '#FF6B8B', '#FFC2D1', '#C2255C'),
 's-bolt': (('ph', 'lightning'), '#E5F57A', '#FFFFFF', '#5C9E1F'),
 's-crown': ('crown', '#FFD23F', '#FFF4C2', '#E8590C'),
 's-chest': ('locked-chest', '#F2A65A', '#FFE3C2', '#8A4B1E'),
 's-boss': ('horned-helm', '#A88BF7', '#E8DDFF', '#4B2FC4'),
 's-lock': ('padlock', '#D9D9E3', '#FFFFFF', '#8A8AA0'),
 'w-pine': ('pine-tree', '#9BE36B', '#E5F7C9', '#2F8F4E'),
 'w-oak': ('oak', '#B8EB7A', '#F0FAD9', '#3F9450'),
 'w-beech': ('beech', '#B8EB7A', '#F0FAD9', '#3F9450'),
 'w-palm': ('palm-tree', '#7FDDB0', '#DDF7EA', '#1F8A6A'),
 'w-rock': ('stone-pile', '#C9D3EA', '#FFFFFF', '#6A79A8'),
 'w-mush': ('mushrooms', '#FF9AAE', '#FFE3EA', '#C2255C'),
 'w-sign': ('direction-sign', '#F2C27A', '#FFF0D6', '#8A5A1E'),
 'w-boat': ('sailboat', '#B8E6FA', '#FFFFFF', '#2E5BEA'),
 'w-flag': ('checkered-flag', '#FFFFFF', '#B8E6FA', '#2E5BEA'),
 'w-grass': ('grass', '#9BE36B', '#E5F7C9', '#2F8F4E'),
 'm-plane': ('paper-plane', '#FFFFFF', '#B8E6FA', '#2E5BEA'),
 'r-laurel': ('laurel-crown', '#FFD23F', '#FFF4C2', '#E8590C'),
 'r-spark': ('sparkles', '#B8E6FA', '#FFFFFF', '#2E5BEA'),
}
def build(n=22):
    out = []
    for id_, (src, b, d, l) in SPEC.items():
        if isinstance(src, tuple):
            dd, vb = ph(src[1])
        else:
            dd, vb = G[src], 512
        cells, N = grid(dd, vb, n)
        out.append(sym(id_, cells, N, b, d, l))
    return ''.join(out)

if __name__ == '__main__':
    s = build()
    open('/home/claude/build2/pixel_syms.svg', 'w').write(s)
    print(len(s))
    cells = ''.join(f'<div style="display:flex;flex-direction:column;align-items:center;font:11px sans-serif"><svg width="88" height="88"><use href="#{k}"/></svg>{k}</div>' for k in SPEC)
    open('/home/claude/build2/pixel_sheet.html', 'w').write(f'<html><body style="margin:0;padding:20px;background:#fff;display:grid;grid-template-columns:repeat(7,110px);gap:14px"><svg width="0" height="0" style="position:absolute"><defs>{s}</defs></svg>{cells}</body></html>')

def mono(id_, d, vb, n=16, pad=1):
    cells, N = grid(d, vb, n, pad)
    return f'<symbol id="{id_}" viewBox="0 0 {N} {N}" shape-rendering="crispEdges"><path d="{path(cells)}"></path></symbol>'

def badge(id_, d, base, dither, line, n=24):
    cells, N = grid(d, 24, n, 1)
    shadow = {(x, y + 2) for x, y in cells if y + 2 < N + 2}
    edge = {c for c in cells if any((c[0] + dx, c[1] + dy) not in cells for dx, dy in ((1, 0), (-1, 0), (0, 1), (0, -1)))}
    inner = cells - edge
    chk = {c for c in inner if (c[0] + c[1]) % 2 == 0}
    return (f'<symbol id="{id_}" viewBox="0 0 {N} {N + 2}" shape-rendering="crispEdges">'
            f'<path d="{path(shadow)}" fill="{line}"></path><path d="{path(cells)}" fill="{line}"></path>'
            f'<path d="{path(inner)}" fill="{base}"></path><path d="{path(chk)}" fill="{dither}"></path></symbol>')

CIRCLE = 'M12 1a11 11 0 1 0 0.01 0z'
SQUARE = 'M5 1h14a4 4 0 0 1 4 4v14a4 4 0 0 1-4 4H5a4 4 0 0 1-4-4V5a4 4 0 0 1 4-4z'
def ui():
    out = []
    for id_, n in [('p-x','x'),('p-book','book-open'),('p-bolt','lightning'),('p-target','target'),('p-clock','clock'),('p-snow','snowflake'),('p-check','check'),('p-star','star'),('p-lock','lock-simple'),('n-map','map-trifold'),('n-sword','sword'),('n-trophy','trophy'),('n-user','user-circle'),('p-speaker','speaker-high'),('p-arrow','arrow-right')]:
        d, vb = ph(n); out.append(mono(id_, d, vb, 16))
    out += [badge('b-done', CIRCLE, '#FFD23F', '#FFF4C2', '#E8590C'), badge('b-cur', CIRCLE, '#FF7A6B', '#FFC9C0', '#C2255C'),
            badge('b-lock', CIRCLE, '#EFEFF4', '#FFFFFF', '#C9C9D6'), badge('b-boss', SQUARE, '#A88BF7', '#E8DDFF', '#4B2FC4'),
            badge('b-tile', SQUARE, '#FFE1DB', '#FFFFFF', '#FF7A6B')]
    return ''.join(out)
