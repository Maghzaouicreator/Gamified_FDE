/* MAP */
function renderMap() {
  renderDeskBox();
  const cur = currentRegion();
  const done = totalDone();
  $('#mapIntro').innerHTML =
    `<div style="width:64px;height:64px;flex:none">${avatar(undefined, undefined, undefined, 'width="64" height="64"')}</div><div class="grow"><b>${esc(S.cs || 'Operative')}, you are deployed to ${esc(cur.name)}.</b><p>${done} of 97 missions cleared · ${Object.keys(S.bosses).length} of 14 bosses down</p></div><div class="big">${Math.round((done / 97) * 100)}%</div>`;
  let curFound = false;
  const html = D.regions
    .map((r, ri) => {
      const un = regUnlocked(ri),
        pc = regPct(r);
      return `<section class="reg" style="--rc:${r.color}" id="reg-${r.id}"><div class="rb ${un ? '' : 'lk'}"><span class="rn">${ri + 1}</span><div><small>Region ${ri + 1} of 14${S.bosses[r.id] ? ' · conquered' : ''}</small><h2>${esc(r.name)}</h2><p>${esc(r.tag)}</p></div><div class="rb-act">${un ? '' : `<button class="btn sm w" data-test="${r.id}">${ic('bolt')}Test out</button>`}</div><div class="rp"><div class="bar"><i style="width:${pc * 100}%"></i></div><span>${r.nodes.filter(n => S.nodes[n.id]).length}/${r.nodes.length}</span></div></div><div class="path" data-r="${r.id}"></div></section>`;
    })
    .join('');
  $('#map').innerHTML = html;
  D.regions.forEach((r, ri) => {
    const box = $(`.path[data-r="${r.id}"]`);
    const it = items(r);
    const un = regUnlocked(ri);
    const H = 60 + it.length * 108;
    box.style.height = H + 'px';
    const W = box.clientWidth || 600,
      amp = Math.min(130, W * 0.27),
      cx = W / 2;
    const pts = it.map((x, i) => ({ x: cx + Math.sin(i * 0.95 + ri * 1.7) * amp, y: 96 + i * 108 }));
    let segs = '';
    for (let i = 1; i < pts.length; i++) {
      const a = pts[i - 1],
        b = pts[i];
      const lit = isDone(r, it[i - 1]);
      segs += `<path d="M${a.x} ${a.y} C ${a.x} ${(a.y + b.y) / 2}, ${b.x} ${(a.y + b.y) / 2}, ${b.x} ${b.y}" stroke="${lit ? '#FFC93C' : '#DCDCDC'}" stroke-width="${lit ? 6 : 4}" stroke-dasharray="${lit ? '0' : '1 12'}" stroke-linecap="round" fill="none"/>`;
    }
    let h = `<svg class="ln">${segs}</svg>`;
    it.forEach((x, i) => {
      const p = pts[i];
      const half = x.t === 'boss' ? 50 : 38,
        rr = W - p.x - half - 14,
        rl = p.x - half - 14,
        side = rr >= rl ? 'r' : 'l',
        lw = Math.max(70, Math.min(150, (side === 'r' ? rr : rl) - 6));
      let cls = 'nd',
        inner = '',
        lbl = '',
        st = '';
      if (x.t === 'node') {
        const dn = S.nodes[x.n.id],
          av = nodeAvail(r, x.i);
        cls += dn ? ' done' : av ? '' : ' lock';
        inner = `<svg class="ndb"><use href="#b-${dn ? 'done' : av ? 'cur' : 'lock'}"/></svg><span class="ndg">${dn ? ic('check') : av ? ic('star') : ic('lock')}</span>${window.DJ && DJ.has && DJ.has(x.n.id) ? `<span class="ndj" title="Hands-on Dojo training">${ic('belt')}</span>` : ''}`;
        if (dn) {
          inner += `<span class="crw">${Array.from({ length: 3 }, (_, k) => `<svg class="ic" style="opacity:${k < dn.crowns ? 1 : 0.25}"><use href="#i-crown"/></svg>`).join('')}</span>`;
          if (cracked(x.n.id)) inner += `<span class="crk">${ic('crack')}</span>`;
        }
        lbl = x.n.t;
        st = dn ? 'done' : av ? 'avail' : 'lock';
      } else if (x.t === 'chest') {
        const got = S.chests[x.key],
          ready = !!S.nodes[r.nodes[x.after].id];
        cls += ' chest' + (got ? ' got' : ready ? ' ready' : ' lock');
        inner = `<span class="ndg">${ic('chest')}</span>`;
        lbl = got ? '' : ready ? 'Claim!' : 'Crate';
        st = got ? 'done' : ready ? 'avail' : 'lock';
      } else if (x.t === 'proj') {
        const pr = S.projects[r.id],
          av = un && regPct(r) >= 0.5;
        cls += ' proj' + (pr && pr.done ? ' done' : av ? '' : ' lock');
        inner = `<span class="ndg">${ic('flag')}</span>`;
        lbl = 'Field Deployment';
        st = pr && pr.done ? 'done' : av ? 'avail' : 'lock';
      } else {
        const bd = S.bosses[r.id],
          av = un && regDone(r);
        cls += ' boss' + (bd ? ' done' : av ? '' : ' lock');
        inner = `<svg class="ndb"><use href="#b-${bd ? 'bossdone' : 'boss'}"/></svg><span class="ndg">${ic(bd ? 'crown' : 'boss')}</span>`;
        lbl = 'BOSS: ' + r.boss.name;
        st = bd ? 'done' : av ? 'avail' : 'lock';
      }
      let bub = '';
      if (!curFound && st === 'avail' && x.t !== 'proj') {
        curFound = true;
        cls += ' cur';
        bub = `<span class="bub">${x.t === 'boss' ? 'FIGHT!' : x.t === 'chest' ? 'OPEN!' : 'START'}</span>`;
      }
      h += `<button class="${cls} ${side}" style="left:${p.x}px;top:${p.y}px" data-ri="${ri}" data-ii="${i}" aria-label="${esc(lbl || x.t)}">${bub}${inner}${lbl ? `<span class="lbl" style="max-width:${lw}px">${esc(lbl)}</span>` : ''}</button>`;
    });
    const dk = ['x-pine', 'x-oak', 'x-palm', 'x-rock', 'x-mush'];
    [
      [0.25, 0],
      [0.62, 1],
    ].forEach(([f, j]) => {
      const yy = Math.round(H * f),
        left = (ri + j) % 2 === 0,
        xx = left ? Math.max(4, cx - amp - 120) : Math.min(W - 56, cx + amp + 70);
      h += `<svg class="deco" style="left:${xx}px;top:${yy}px" aria-hidden="true"><use href="#${dk[(ri * 2 + j) % 5]}"/></svg>`;
    });
    box.innerHTML = h;
  });
  $$('.path .nd').forEach(
    b =>
      (b.onclick = () => {
        SFX.tap();
        const r = D.regions[+b.dataset.ri];
        const x = items(r)[+b.dataset.ii];
        tapItem(r, x, b);
      }),
  );
  $$('[data-test]').forEach(b => (b.onclick = () => testOut(R[b.dataset.test])));
}
function isDone(r, x) {
  if (x.t === 'node') return !!S.nodes[x.n.id];
  if (x.t === 'chest') return !!S.chests[x.key];
  if (x.t === 'proj') return true;
  return !!S.bosses[r.id];
}
let mapRO = null;
function scrollToCur() {
  const c = $('.nd.cur');
  if (c) c.scrollIntoView({ block: 'center', behavior: reduce ? 'auto' : 'smooth' });
}
function tapItem(r, x, b) {
  const ri = regionIdx(r.id);
  if (x.t === 'node') {
    if (S.nodes[x.n.id]) return mission(r, x.n, 'review');
    if (!nodeAvail(r, x.i)) {
      toast(
        regUnlocked(ri)
          ? 'Finish the previous mission first.'
          : 'Beat the previous boss or test out to unlock ' + esc(r.name) + '.',
        'lock',
        'var(--mute)',
      );
      b.classList.add('hit');
      setTimeout(() => b.classList.remove('hit'), 400);
      SFX.bad();
      return;
    }
    return mission(r, x.n);
  }
  if (x.t === 'chest') {
    if (S.chests[x.key]) return toast('Already looted.', 'chest');
    if (!S.nodes[r.nodes[x.after].id])
      return toast('Clear the mission before it to unlock this crate.', 'lock', 'var(--mute)');
    S.chests[x.key] = 1;
    save();
    openCrate(r.name + ' Crate');
    renderMap();
    return;
  }
  if (x.t === 'proj') {
    if (!regUnlocked(ri) || regPct(r) < 0.5)
      return toast('Field Deployment unlocks at 50% of ' + esc(r.name) + '.', 'lock', 'var(--mute)');
    return project(r);
  }
  if (x.t === 'boss') {
    if (!regUnlocked(ri) || !regDone(r))
      return toast(
        'Clear every mission in ' + esc(r.name) + ' to face ' + esc(r.boss.name) + '.',
        'lock',
        'var(--mute)',
      );
    return bossIntro(r);
  }
}
