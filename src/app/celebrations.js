/* celebrations */
function levelUp(l) {
  SFX.lvl();
  buzz([40, 60, 40, 60, 120]);
  confetti(220);
  const rk = rank(l),
    newRank = RANKS.some(r => r[0] === l);
  const p = layer(
    `<div><span class="pill" style="background:#FFF4C2;color:#8A4B1E">Level up</span><div class="burst"><div class="lt">${l}</div></div>${newRank ? `<h2>New rank: ${esc(rk)}</h2>` : `<h2>${esc(rk)}</h2>`}<p>+${20 + l * 5} gems and a crate${newRank ? '. Your title just changed in the league.' : ''}</p><button class="btn g" data-x>Open my crate</button></div>`,
    'cel',
    () => {
      celebrate(() => openCrate('Level ' + l + ' Crate', { rareBoost: newRank ? 0.2 : 0 }));
    },
  );
  gem(20 + l * 5, true);
  if (newRank && !S.titles.includes(rk)) {
    S.titles.push(rk);
    S.title = rk;
  }
  save();
}
function streakCel(n) {
  SFX.win();
  confetti(160);
  const p = layer(
    `<div><div class="burst">${ic('flame', 'ic" style="width:150px;height:150px;color:var(--flame)')}</div><div class="big-num" >${n}</div><h2>day streak!</h2><p>Daily goal smashed. ${n >= 7 ? 'You are in the top tier of consistency.' : 'Come back tomorrow to keep the fire going.'}</p><button class="btn g" data-x>Keep going</button></div>`,
    'cel',
  );
}
