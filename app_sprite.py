import sys, re, json
sys.path.insert(0, '/home/claude/build2')
import pixel
from pixel import grid, sym, badge, path, ph, CIRCLE, SQUARE
G = json.load(open('/home/claude/assets/gi.json'))
def gi(name, folder):
    s = open(f'/home/claude/assets/gi/{folder}/{name}.svg').read()
    ds = [d for d in re.findall(r'<path[^>]*\sd="([^"]+)"', s) if d.strip() != 'M0 0h512v512H0z']
    return ' '.join(ds)
for n, f in [('laptop', 'delapouite'), ('briefcase', 'delapouite'), ('compass', 'lorc'),('black-belt','delapouite'),('pagoda','delapouite'),('sperm-whale','delapouite'),('katana','delapouite'),('gong','delapouite'),('snake','lorc'),('database','delapouite'),('brain','lorc'),('bonsai-tree','delapouite')]:
    G[n] = gi(n, f)
def art(id_, src, b, d, l, n=22):
    if isinstance(src, tuple): dd, vb = ph(src[1])
    else: dd, vb = G[src], 512
    cells, N = grid(dd, vb, n)
    return sym(id_, cells, N, b, d, l)
def mono(id_, name, n=18):
    if name in G:
        cells, N = grid(G[name], 512, n, 1)
        return f'<symbol id="{id_}" viewBox="0 0 {N} {N}" shape-rendering="crispEdges"><path fill="currentColor" d="{path(cells)}"></path></symbol>'
    t = open(f'/home/claude/assets/ph/package/assets/bold/{name}-bold.svg').read()
    dd, vb = ' '.join(re.findall(r'<path[^>]*\sd="([^"]+)"', t)), 256
    cells, N = grid(dd, vb, n, 1)
    return f'<symbol id="{id_}" viewBox="0 0 {N} {N}" shape-rendering="crispEdges"><path fill="currentColor" d="{path(cells)}"></path></symbol>'
out = [
 art('i-flame', 'flame', '#FF8A3D', '#FFD36B', '#D6336C'),
 art('i-gem', 'cut-diamond', '#F7A8CF', '#FFFFFF', '#7B4FE0'),
 art('i-heart', ('ph', 'heart'), '#FF6B8B', '#FFC2D1', '#C2255C'),
 art('i-bolt', ('ph', 'lightning'), '#E5F57A', '#FFFFFF', '#5C9E1F'),
 art('i-crown', 'crown', '#FFD23F', '#FFF4C2', '#E8590C'),
 art('i-chest', 'locked-chest', '#F2A65A', '#FFE3C2', '#8A4B1E'),
 art('i-boss', 'horned-helm', '#A88BF7', '#E8DDFF', '#4B2FC4'),
 art('i-trophy', 'trophy', '#FFD23F', '#FFF4C2', '#E8590C'),
 art('x-pine', 'pine-tree', '#9BE36B', '#E5F7C9', '#2F8F4E'),
 art('x-oak', 'oak', '#B8EB7A', '#F0FAD9', '#3F9450'),
 art('x-palm', 'palm-tree', '#7FDDB0', '#DDF7EA', '#1F8A6A'),
 art('x-rock', 'stone-pile', '#C9D3EA', '#FFFFFF', '#6A79A8'),
 art('x-mush', 'mushrooms', '#FF9AAE', '#FFE3EA', '#C2255C'),
 art('x-plane', 'paper-plane', '#FFFFFF', '#B8E6FA', '#2E5BEA'),
 art('x-laurel', 'laurel-crown', '#FFD23F', '#FFF4C2', '#E8590C'),
 art('x-spark', 'sparkles', '#B8E6FA', '#FFFFFF', '#2E5BEA'),
 art('x-eng', 'laptop', '#FFFFFF', '#E3E8FF', '#1A1A1A', 20),
 art('x-con', 'briefcase', '#FFFFFF', '#E3E8FF', '#1A1A1A', 20),
 art('x-pm', 'compass', '#FFFFFF', '#E3E8FF', '#1A1A1A', 20),
 art('d-dojo', 'pagoda', '#FF8F7A', '#FFE0D9', '#B42318'),
 art('d-py', 'snake', '#7FB2FF', '#FFE27A', '#2E5BEA'),
 art('d-sql', 'database', '#B8C4FF', '#EEF1FF', '#3B47C4'),
 art('d-git', ('ph','git-branch'), '#FFA36B', '#FFE3D1', '#C2410C'),
 art('d-sh', ('ph','terminal-window'), '#9BE36B', '#E5F7C9', '#2F6B1F'),
 art('d-docker', 'sperm-whale', '#7FD0FF', '#DDF3FF', '#1D5FBF'),
 art('d-api', ('ph','plug'), '#FFC14D', '#FFF0C2', '#B45309'),
 art('d-llm', 'brain', '#F7A8CF', '#FFE3F0', '#9D174D'),
 art('d-js', ('ph','brackets-curly'), '#FFE066', '#FFF8C9', '#A16207'),
 art('d-kata', 'katana', '#C9D3EA', '#FFFFFF', '#4B5578'),
 art('d-gong', 'gong', '#FFD23F', '#FFF4C2', '#B45309'),
 art('d-bonsai', 'bonsai-tree', '#9BE36B', '#E5F7C9', '#2F8F4E'),
 art('d-cards', ('ph','cards'), '#A88BF7', '#E8DDFF', '#4B2FC4'),
]
for id_, n in [('i-star','star'),('i-lock','lock-simple'),('i-check','check'),('i-x','x'),('i-flag','flag'),('i-play','play'),('i-video','play-circle'),('i-book','book-open'),('i-cap','graduation-cap'),('i-doc','file-text'),('i-map','map-trifold'),('i-sound','speaker-high'),('i-mute','speaker-slash'),('i-swords','sword'),('i-cart','shopping-cart'),('i-target','target'),('i-clock','clock'),('i-spark','sparkle'),('i-user','user-circle'),('i-brain','brain'),('i-chat','chat-circle'),('i-shield','shield-check'),('i-wheel','disc'),('i-snow','snowflake'),('i-crack','warning'),('i-mic','microphone'),('i-gift','gift'),('i-belt','black-belt'),('i-term','terminal-window'),('i-code','code'),('i-cube','cube'),('i-bug','bug'),('i-bulb','lightbulb'),('i-undo','arrow-counter-clockwise'),('i-eye','eye'),('i-copy','copy'),('i-hour','hourglass'),('i-checks','list-checks'),('i-seal','seal-check'),('i-inf','infinity'),('i-rocket','rocket'),('i-keys','keyboard'),('i-db','database'),('i-git','git-branch'),('i-cards','cards')]:
    out.append(mono(id_, n))
out += [badge('b-done', CIRCLE, '#FFD23F', '#FFF4C2', '#E8590C'), badge('b-cur', CIRCLE, '#FF7A6B', '#FFC9C0', '#C2255C'),
        badge('b-lock', CIRCLE, '#EFEFF4', '#FFFFFF', '#C9C9D6'), badge('b-boss', SQUARE, '#A88BF7', '#E8DDFF', '#4B2FC4'),
        badge('b-bossdone', SQUARE, '#FFD23F', '#FFF4C2', '#E8590C')]
AV = [('#FF7A6B','#FFC9C0','#C2255C'),('#7FB2FF','#D6E6FF','#2E5BEA'),('#A88BF7','#E8DDFF','#4B2FC4'),('#F7A8CF','#FFE3F0','#C2255C'),('#7FDDB0','#DDF7EA','#1F8A6A'),('#FFC14D','#FFF0C2','#E8590C')]
for i,(b,d,l) in enumerate(AV): out.append(badge(f'av-{i}', CIRCLE, b, d, l))
s = ''.join(out)
open('/home/claude/build2/app_sprite.svg','w').write(s)
print(len(s))
