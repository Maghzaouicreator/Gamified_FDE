/* SHOP */
function renderShop() {
  const el = $('#v-shop');
  const it = [
    {
      id: 'freeze',
      n: 'Streak Freeze',
      d: 'Covers one missed day automatically. Hold up to 5. You have ' + S.freezes + '.',
      p: 200,
      i: 'snow',
      c: '#5fd0ff',
    },
    {
      id: 'boost',
      n: '2x XP Boost',
      d: 'Double every XP gain for 15 minutes. Stacks.',
      p: 150,
      i: 'bolt',
      c: '#ff4fa3',
    },
    {
      id: 'crate',
      n: 'Mystery Crate',
      d: 'Could be anything. Could be legendary.',
      p: 250,
      i: 'chest',
      c: '#d98a3d',
    },
    ...Object.entries(FRAMES)
      .filter(([k]) => k !== 'none')
      .map(([k, f]) => ({
        id: 'frame:' + k,
        n: f.n + ' Frame',
        d: 'Avatar frame shown on the leaderboard.',
        p: f.p,
        i: 'user',
        c: f.c,
        own: S.frames.includes(k),
      })),
    ...[
      ['Prompt Whisperer', 400],
      ['Agent Herder', 400],
      ['Demo God', 600],
      ['The Delta', 1200],
    ].map(([t, pp]) => ({
      id: 'title:' + t,
      n: '"' + t + '"',
      d: 'A title for your operative card.',
      p: pp,
      i: 'crown',
      c: '#ffc83d',
      own: S.titles.includes(t),
    })),
  ];
  el.innerHTML = `<h2>Shop</h2><p>You have <b>${fmt(S.gems)} gems</b>. Earn more from quests, badges, levels, crates and bosses.</p><div class="grid shop">${it.map(x => `<div class="card it"><span style="color:${x.c}">${x.id.startsWith('frame:') ? avatar(S.col, S.cls, x.id.slice(6), 'width="64" height="64"') : ic(x.i, 'ic big')}</span><h4>${esc(x.n)}</h4><p>${esc(x.d)}</p>${x.own ? `<button class="btn w sm" ${x.id.startsWith('frame:') || x.id.startsWith('title:') ? `data-eq="${esc(x.id)}"` : 'disabled'}>${x.id === 'frame:' + S.frame || x.id === 'title:' + S.title ? 'Equipped' : 'Equip'}</button>` : `<button class="btn ${S.gems >= x.p ? 'p' : ''} sm" data-buy="${esc(x.id)}" data-p="${x.p}" ${S.gems < x.p || (x.id === 'freeze' && S.freezes >= 5) ? 'disabled' : ''}>${ic('gem')}${x.p}</button>`}</div>`).join('')}</div>`;
  $$('[data-buy]', el).forEach(
    b =>
      (b.onclick = () => {
        const id = b.dataset.buy,
          pr = +b.dataset.p;
        if (S.gems < pr) return;
        S.gems -= pr;
        S.stats.buys++;
        SFX.coin();
        if (id === 'freeze') S.freezes++;
        else if (id === 'boost') {
          S.boostUntil = Math.max(Date.now(), S.boostUntil) + 15 * 6e4;
          toast('2x XP active for 15 minutes!', 'bolt', 'var(--gem)');
        } else if (id === 'crate') {
          openCrate('Mystery Crate');
        } else if (id.startsWith('frame:')) {
          const k = id.slice(6);
          S.frames.push(k);
          S.frame = k;
        } else if (id.startsWith('title:')) {
          const t = id.slice(6);
          S.titles.push(t);
          S.title = t;
        }
        confetti(60);
        save();
        renderAll();
      }),
  );
  $$('[data-eq]', el).forEach(
    b =>
      (b.onclick = () => {
        const id = b.dataset.eq;
        if (id.startsWith('frame:')) S.frame = id.slice(6);
        else S.title = id.slice(6);
        SFX.tap();
        save();
        renderAll();
      }),
  );
}
