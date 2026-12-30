/* HUD */
function renderHUD() {
  const L = lvl(S.xp),
    pc = L.into / L.need;
  const c = 2 * Math.PI * 20;
  $('#lvb').innerHTML =
    `<svg viewBox="0 0 46 46"><circle cx="23" cy="23" r="20" fill="var(--panel2)" stroke="var(--line)" stroke-width="5"/><circle cx="23" cy="23" r="20" fill="none" stroke="var(--gold)" stroke-width="5" stroke-linecap="round" stroke-dasharray="${c * pc} ${c}"/></svg><b>${L.l}</b>`;
  $('#rankName').textContent = rank(L.l) + ' · ' + (S.cs || 'Operative');
  $('#xpTxt').textContent = fmt(L.into) + ' / ' + fmt(L.need) + ' XP';
  $('#xpBar').style.width = pc * 100 + '%';
  $('#xpBar').style.setProperty('--w', pc * 100 + '%');
  const t = S.days[today()] || 0,
    gp = Math.min(1, t / S.goal),
    gc = 2 * Math.PI * 10;
  $('#goalChip').innerHTML =
    `<svg class="ring" viewBox="0 0 26 26"><circle cx="13" cy="13" r="10" fill="none" stroke="var(--line)" stroke-width="4"/><circle cx="13" cy="13" r="10" fill="none" stroke="var(--ok)" stroke-width="4" stroke-linecap="round" stroke-dasharray="${gc * gp} ${gc}" transform="rotate(-90 13 13)"/></svg>${Math.min(t, S.goal)}/${S.goal}`;
  const lit = S.lastGoal === today();
  $('#streakChip').className = 'chip fl' + (lit ? '' : ' off');
  $('#streakChip').innerHTML = ic('flame') + S.streak;
  $('#gemChip').innerHTML = ic('gem') + fmt(S.gems);
  $('#sndBtn').innerHTML = ic(S.sound ? 'sound' : 'mute');
  const bl = S.boostUntil - Date.now();
  $('#boostChip').innerHTML = bl > 0 ? `<span class="boostb">2x XP ${Math.ceil(bl / 6e4)}m</span>` : '';
  deskSync();
}
$('#sndBtn').onclick = () => {
  S.sound = !S.sound;
  save();
  renderHUD();
  SFX.tap();
};
$('#streakChip').onclick = () => {
  SFX.tap();
  layer(
    `${closeBtn}<div class="center">${ic('flame', 'ic" style="width:80px;height:80px;color:var(--flame)')}<h2>${S.streak}-day streak</h2><p>Earn ${S.goal} XP a day to keep it alive. Best ever: ${S.best} days.<br>Streak Freezes ready: <b>${S.freezes}</b>. Each one covers a missed day automatically.</p><p class="muted">Each streak day adds +2% XP to everything, up to +20%.</p><button class="btn w" data-x>Got it</button></div>`,
  );
};
$('#gemChip').onclick = () => go('shop');
$('#goalChip').onclick = () => go('quests');
setInterval(() => {
  if (S && S.boostUntil) renderHUD();
}, 30000);
