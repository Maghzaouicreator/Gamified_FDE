/* PROFILE */
function renderProfile() {
  const el = $('#v-profile');
  const L = lvl(S.xp),
    acc =
      S.stats.correct + S.stats.wrong
        ? Math.round((S.stats.correct / (S.stats.correct + S.stats.wrong)) * 100)
        : 0;
  const days = [];
  const d = new Date();
  d.setDate(d.getDate() - 83);
  for (let i = 0; i < 84; i++) {
    const k = dstr(d);
    days.push(S.days[k] || 0);
    d.setDate(d.getDate() + 1);
  }
  el.innerHTML = `<h2>Operative file</h2><p>Everything you've earned, in one place.</p><div class="prof"><div class="opc"><div class="av">${avatar(undefined, undefined, undefined, 'width="110" height="110"')}</div><div class="grow"><h2>${esc(S.cs || 'Operative')}</h2><span class="tt">${esc(S.title)}</span><div>Level ${L.l} ${esc(rank(L.l))} · ${esc(CLASSES[S.cls].n)} · ${esc(TIERS[S.tier].n)}</div><div class="chips2"><button id="edit">Edit operative</button><button id="brag">Copy brag card</button></div></div></div>
 <div class="card"><h3>${ic('bolt')}Stats</h3><div class="stats">${[
   [fmt(S.xp), 'total XP'],
   [totalDone() + '/97', 'missions'],
   [Object.keys(S.bosses).length + '/14', 'bosses'],
   [S.streak, 'day streak'],
   [acc + '%', 'accuracy'],
   [S.stats.bestCombo, 'best combo'],
   [S.stats.intel, 'resources'],
   [Object.values(S.projects).filter(p => p.done).length, 'deployments'],
 ]
   .map(([v, k]) => `<div class="st"><b>${v}</b><small>${k}</small></div>`)
   .join('')}</div></div>
 <div class="card"><h3>${ic('target')}Skill radar</h3><div class="fig" id="radar"></div></div>
 <div class="card" style="grid-column:1/-1"><h3>${ic('flame')}Last 12 weeks</h3><div class="heat">${days.map(v => `<i style="background:${v ? `color-mix(in srgb,var(--flame) ${Math.min(100, 25 + (v / S.goal) * 75)}%,var(--line))` : ''}" title="${v} XP"></i>`).join('')}</div></div>
 <div class="card" style="grid-column:1/-1"><h3>${ic('trophy')}Badges ${Object.keys(S.ach).length}/${ACH.length}</h3><div class="badges">${ACH.map(([id, n, dd, i, c]) => `<div class="bdg ${S.ach[id] ? '' : 'off'}" title="${esc(dd)}"><span class="hx" style="--bc:${c}">${ic(i)}</span><b>${esc(n)}</b><small class="muted">${esc(dd)}</small></div>`).join('')}</div></div>
 <div class="card" style="grid-column:1/-1"><h3>${ic('shield')}Settings</h3><div class="foot" style="margin-top:0"><button class="btn w sm" id="cg2">Daily goal: ${S.goal} XP</button><button class="btn w sm" id="rst">Reset progress</button></div></div></div>`;
  drawRadar();
  $('#edit').onclick = () => onboard(true);
  $('#cg2').onclick = pickGoal;
  $('#brag').onclick = () => {
    const t = `I'm a Level ${L.l} ${rank(L.l)} on the road to Forward Deployed Engineer: ${totalDone()}/97 missions, ${Object.keys(S.bosses).length}/14 bosses beaten, ${S.streak}-day streak. Title: ${S.title}.`;
    (navigator.clipboard ? navigator.clipboard.writeText(t) : Promise.reject()).then(
      () => toast('Copied! Paste it anywhere.', 'check', 'var(--ok)'),
      () => toast(esc(t), 'chat'),
    );
  };
  $('#rst').onclick = () => {
    const p = layer(
      `${closeBtn}<div class="center"><h2>Reset everything?</h2><p>All XP, streaks, badges and gems on this device will be wiped. This can't be undone.</p><div class="foot" style="justify-content:center"><button class="btn w" data-x>Keep my progress</button><button class="btn" id="yr">Reset</button></div></div>`,
    );
    $('#yr', p).onclick = () => {
      S = fresh();
      save();
      syncOut();
      p.parentElement._close();
      boot2();
    };
  };
}
let radRO = null;
function drawRadar() {
  const box = $('#radar');
  if (!box) return;
  const draw = () => {
    const W = box.clientWidth,
      H = box.clientHeight,
      cx = W / 2,
      cy = H / 2,
      R0 = Math.min(W, H) / 2 - 44;
    const n = D.regions.length;
    const pt = (i, r) => [
      cx + Math.cos((i / n) * 2 * Math.PI - Math.PI / 2) * r,
      cy + Math.sin((i / n) * 2 * Math.PI - Math.PI / 2) * r,
    ];
    let s = '';
    [0.25, 0.5, 0.75, 1].forEach(k => {
      s += `<polygon points="${D.regions.map((_, i) => pt(i, R0 * k).join(',')).join(' ')}" fill="none" stroke="var(--line)" stroke-width="1.5"/>`;
    });
    s += `<polygon points="${D.regions.map((r, i) => pt(i, R0 * Math.max(0.04, regPct(r))).join(',')).join(' ')}" fill="color-mix(in srgb,var(--coral),transparent 65%)" stroke="var(--coral)" stroke-width="3" stroke-linejoin="round"/>`;
    D.regions.forEach((r, i) => {
      const [x, y] = pt(i, R0 + 22);
      const short =
        {
          origin: 'Origin',
          forge: 'Code',
          citadel: 'Backend',
          bazaar: 'Frontend',
          core: 'AI Core',
          labyrinth: 'Agents',
          arsenal: 'AI tools',
          depths: 'Data',
          skyport: 'Cloud',
          foundry: 'DevOps',
          vault: 'Security',
          frontier: 'Integration',
          warroom: 'Business',
          boardroom: 'Comms',
        }[r.id] || r.name;
      s += `<circle cx="${pt(i, R0 * Math.max(0.04, regPct(r)))[0]}" cy="${pt(i, R0 * Math.max(0.04, regPct(r)))[1]}" r="4" fill="${r.color}"/><text x="${x}" y="${y}" text-anchor="middle" dominant-baseline="middle">${esc(short)}</text>`;
    });
    box.innerHTML = `<svg>${s}</svg>`;
  };
  if (radRO) radRO.disconnect();
  radRO = new ResizeObserver(draw);
  radRO.observe(box);
}
