/* QUESTS */
function questHTML() {
  if (S.quests.date !== today()) rollQuests();
  return (
    S.quests.list
      .map(
        q =>
          `<div class="q ${q.done ? 'dn' : ''}"><span class="qi">${ic(q.done ? 'check' : QT[q.k].i)}</span><b>${esc(QT[q.k].n.replace('{n}', q.n))}</b><div><div class="bar"><i style="width:${(q.p / q.n) * 100}%"></i></div><small><span>${fmt(q.p)} / ${fmt(q.n)}</span><span style="color:var(--gem)">+30 gems</span></small></div></div>`,
      )
      .join('') +
    `<p class="muted" style="font-size:13px;margin:8px 0 0">${S.quests.claimed ? 'All done. Fresh quests at midnight.' : 'Finish all three for a bonus crate.'}</p>`
  );
}
function renderQuests() {
  const el = $('#v-quests');
  const spun = S.spin === today();
  el.innerHTML = `<h2>Quests</h2><p>Three new quests every day. Finish them all for a crate.</p><div class="grid"><div class="card"><h3>${ic('target')}Daily quests</h3>${questHTML()}</div>
 <div class="card"><h3>${ic('wheel')}Daily spin</h3><p class="muted" style="margin-top:0">One free spin per day. Gems, boosts, freezes, or a crate.</p><button class="btn ${spun ? 'w' : 'g'}" id="spin" ${spun ? 'disabled' : ''}>${spun ? 'Come back tomorrow' : 'Spin the wheel'}</button></div>
 <div class="card"><h3>${ic('clock')}Focus session</h3><p class="muted" style="margin-top:0">Watch a course video or read docs with a timer. +2 XP per focused minute, paid when the timer ends.</p><button class="btn b" id="foc2">${ic('play')}Start focus</button></div>
 <div class="card"><h3>${ic('bolt')}This week</h3><div class="stats"><div class="st"><b>${fmt(S.week.id === weekId() ? S.week.xp : 0)}</b><small>XP this week</small></div><div class="st"><b>${S.freezes}</b><small>streak freezes</small></div><div class="st"><b>${S.best}</b><small>best streak</small></div></div><p class="muted" style="margin-bottom:0">Daily goal: <b>${S.goal} XP</b>. <button class="pill" id="cg">Change goal</button></p></div></div>`;
  $('#spin').onclick = () => !spun && spinWheel();
  $('#foc2').onclick = () => focusTimer();
  $('#cg').onclick = pickGoal;
}
function pickGoal() {
  const p = layer(
    `${closeBtn}<h2>Daily goal</h2><div class="pick mt">${[
      [50, 'Casual', 'About 10 min a day'],
      [100, 'Regular', 'About 20 min'],
      [150, 'Serious', 'About 30 min'],
      [250, 'Insane', '45+ min. For the obsessed.'],
    ]
      .map(
        ([v, n, d]) =>
          `<button data-g="${v}" aria-pressed="${S.goal === v}"><b>${n}</b><small>${v} XP · ${d}</small></button>`,
      )
      .join('')}</div>`,
  );
  $$('[data-g]', p).forEach(
    b =>
      (b.onclick = () => {
        S.goal = +b.dataset.g;
        save();
        renderAll();
        p.parentElement._close();
      }),
  );
}
function spinWheel() {
  const segs = [
    ['20 gems', { g: 20 }, '#2f8fff'],
    ['Crate', { crate: 1 }, '#9b6bff'],
    ['50 gems', { g: 50 }, '#ff5a4e'],
    ['Freeze', { fr: 1 }, '#00b3a4'],
    ['30 XP', { x: 30 }, '#ff9f1c'],
    ['15m 2x XP', { boost: 15 }, '#ff4fa3'],
    ['100 gems', { g: 100 }, '#ffc83d'],
    ['40 XP', { x: 40 }, '#3d7bff'],
  ];
  const n = segs.length,
    a = 360 / n;
  const svg = `<svg viewBox="-100 -100 200 200" id="wh">${segs
    .map((s, i) => {
      const a0 = ((i * a - 90) * Math.PI) / 180,
        a1 = (((i + 1) * a - 90) * Math.PI) / 180;
      const mid = (i + 0.5) * a;
      return `<path d="M0 0 L${Math.cos(a0) * 98} ${Math.sin(a0) * 98} A98 98 0 0 1 ${Math.cos(a1) * 98} ${Math.sin(a1) * 98}z" fill="${s[2]}" stroke="#fff" stroke-width="2"/><text transform="rotate(${mid}) translate(0 -62) rotate(90)" text-anchor="middle" dominant-baseline="middle" fill="#fff" style="font:13px 'Lilita One'">${s[0]}</text>`;
    })
    .join('')}<circle r="16" fill="#fff"/><circle r="9" fill="var(--coral)"/></svg>`;
  const p = layer(
    `<div><h2>Daily spin</h2><div class="wheel">${svg}</div><button class="btn g" id="sg">SPIN</button></div>`,
    'cel',
  );
  $('#sg', p).onclick = () => {
    $('#sg', p).disabled = true;
    S.spin = today();
    save();
    const k = Math.floor(Math.random() * n);
    const rot = 360 * 6 + (360 - (k + 0.5) * a);
    const w = $('#wh', p);
    w.style.transform = `rotate(${rot}deg)`;
    let t = 0;
    const tk = setInterval(() => {
      SFX.tick();
      if (++t > 24) clearInterval(tk);
    }, 160);
    setTimeout(() => {
      const r = segs[k][1];
      SFX.win();
      confetti(120);
      p.innerHTML = `<div class="burst">${ic('gift', 'ic" style="width:110px;height:110px;color:var(--gold)')}</div><h2>${esc(segs[k][0])}!</h2><button class="btn g" data-x>Collect</button>`;
      $('[data-x]', p).onclick = () => {
        p.parentElement._close();
        if (r.crate) celebrate(() => openCrate('Spin Crate'));
        else applyLoot({ tier: 'common', ...r }, false);
        renderAll();
      };
    }, 4200);
  };
}
let FOCUS = null;
function focusTimer() {
  const p = layer(
    `${closeBtn}<div class="center"><h2>Focus session</h2><p class="muted">Pick a length, open your course or video, and let the timer run. Leaving early pays nothing.</p><div class="foot" style="justify-content:center">${[10, 25, 50].map(m => `<button class="btn ${m === 25 ? '' : 'w'}" data-m="${m}">${m} min</button>`).join('')}</div><div id="ft"></div></div>`,
  );
  $$('[data-m]', p).forEach(
    b =>
      (b.onclick = () => {
        const m = +b.dataset.m,
          endAt = Date.now() + m * 6e4;
        $$('[data-m]', p).forEach(x => (x.disabled = true));
        clearInterval(FOCUS);
        const ft = $('#ft', p);
        FOCUS = setInterval(() => {
          const l = endAt - Date.now();
          if (!document.body.contains(ft)) {
            clearInterval(FOCUS);
            return;
          }
          if (l <= 0) {
            clearInterval(FOCUS);
            S.stats.focus++;
            const g = award(m * 2);
            SFX.win();
            confetti(160);
            ft.innerHTML = `<h2 class="mt">Session complete</h2><p>+${g} XP</p>`;
            checkAch();
            save();
            return;
          }
          ft.innerHTML = `<div class="big-num mt">${Math.floor(l / 6e4)}:${pad(Math.floor(l / 1e3) % 60)}</div><p class="muted">Stay with it. Keep this open.</p>`;
        }, 500);
      }),
  );
}
