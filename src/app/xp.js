/* XP engine */
function mult(rid) {
  let m = 1,
    why = [];
  const c = CLASSES[S.cls];
  if (rid && c.regs.includes(rid)) {
    m *= c.m;
    why.push(c.n + ' perk');
  }
  if (S.boostUntil > Date.now()) {
    m *= 2;
    why.push('2x boost');
  }
  const sb = Math.min(S.streak, 10) * 0.02;
  if (sb) {
    m *= 1 + sb;
    why.push(S.streak + '-day streak');
  }
  return { m, why };
}
function award(base, rid, { silent = false, x, y } = {}) {
  const { m } = mult(rid);
  const amt = Math.round(base * m);
  const before = lvl(S.xp).l;
  S.xp += amt;
  const t = today();
  S.days[t] = (S.days[t] || 0) + amt;
  const w = weekId();
  if (S.week.id !== w) S.week = { id: w, xp: 0 };
  S.week.xp += amt;
  if (!silent) floatTxt('+' + amt + ' XP', x, y);
  questTick('xp', amt);
  const after = lvl(S.xp).l;
  if (after > before) {
    for (let l = before + 1; l <= after; l++) {
      const L = l;
      celebrate(() => levelUp(L));
    }
    setEv('reached Level ' + after);
  }
  checkGoal();
  checkAch();
  save();
  renderHUD();
  pushLB();
  return amt;
}
function gem(n, silent) {
  S.gems += n;
  if (!silent) {
    SFX.coin();
    floatTxt('+' + n + ' gems', undefined, undefined, 'var(--gem)');
  }
  checkAch();
  save();
  renderHUD();
}
function checkGoal() {
  const t = today();
  if ((S.days[t] || 0) >= S.goal && S.lastGoal !== t) {
    S.streak = S.lastGoal === yesterday() ? S.streak + 1 : 1;
    S.lastGoal = t;
    S.best = Math.max(S.best, S.streak);
    const n = S.streak;
    celebrate(() => streakCel(n));
    setEv('hit a ' + n + '-day streak');
  }
}
function setEv(t) {
  S.ev = t;
  S.evAt = Date.now();
  pushPresence();
}
