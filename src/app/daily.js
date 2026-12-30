/* daily systems */
const QT = {
  missions: { n: 'Complete {n} missions', v: [1, 2, 3], i: 'star' },
  xp: { n: 'Earn {n} XP', v: [80, 150, 250], i: 'bolt' },
  combo: { n: 'Hit a {n}x answer combo', v: [4, 6, 8], i: 'flame' },
  intel: { n: 'Open {n} intel resources', v: [2, 3, 4], i: 'book' },
  lightning: { n: 'Play {n} Lightning Round', v: [1], i: 'clock' },
  perfect: { n: 'Finish {n} trial with no mistakes', v: [1, 2], i: 'crown' },
  review: { n: 'Review or repair {n} mastered mission', v: [1], i: 'shield' },
  boss: { n: 'Challenge {n} boss or rival', v: [1], i: 'boss' },
  chest: { n: 'Open {n} crate', v: [1], i: 'chest' },
};
function rollQuests() {
  const r = seeded((hash(today() + S.cs) % 2147483646) + 1);
  const keys = Object.keys(QT);
  const pick = [];
  while (pick.length < 3) {
    const k = keys[Math.floor(r() * keys.length)];
    if (!pick.includes(k) && !(k === 'review' && !Object.keys(S.nodes).length)) pick.push(k);
  }
  S.quests = {
    date: today(),
    claimed: false,
    list: pick.map(k => {
      const v = QT[k].v;
      return { k, n: v[Math.floor(r() * v.length)], p: 0, done: false };
    }),
  };
}
function questTick(k, amt = 1) {
  if (S.quests.date !== today()) rollQuests();
  let changed = false;
  for (const q of S.quests.list) {
    if (q.k !== k || q.done) continue;
    q.p = k === 'combo' ? Math.max(q.p, amt) : q.p + amt;
    if (q.p >= q.n) {
      q.p = q.n;
      q.done = true;
      changed = true;
      const nm = QT[q.k].n.replace('{n}', q.n);
      setTimeout(() => {
        toast('<b>Quest complete!</b><br>' + esc(nm) + ' · +30 gems', 'target', 'var(--ok)');
        gem(30, true);
        SFX.coin();
      }, 400);
    }
  }
  if (changed && S.quests.list.every(q => q.done) && !S.quests.claimed) {
    S.quests.claimed = true;
    celebrate(() => openCrate('Daily Quest Crate', { rareBoost: 0.15 }));
  }
  save();
  renderSide();
  if (VIEW === 'quests') renderQuests();
}
function dailyCheck() {
  const t = today();
  if (S.quests.date !== t) rollQuests();
  if (S.lastSeen === t) return;
  S.lastSeen = t;
  if (S.lastGoal && S.lastGoal !== t && S.lastGoal !== yesterday() && S.streak > 0) {
    const gap = dayNum(t) - dayNum(S.lastGoal) - 1;
    if (S.freezes >= gap) {
      S.freezes -= gap;
      S.lastGoal = yesterday();
      celebrate(() => {
        const p = layer(
          `<div class="center">${ic('snow', 'ic" style="width:90px;height:90px;color:#5fe6ff')}<h2>Streak frozen</h2><p>You missed ${gap} day${gap > 1 ? 's' : ''}, so ${gap} Streak Freeze${gap > 1 ? 's' : ''} kept your ${S.streak}-day streak alive.</p><button class="btn b" data-x>Phew, thanks</button></div>`,
          'cel',
        );
      });
    } else {
      const lost = S.streak;
      S.streak = 0;
      celebrate(() => {
        const p = layer(
          `<div class="center">${ic('flame', 'ic" style="width:90px;height:90px;color:#666')}<h2>Your ${lost}-day streak broke</h2><p>Repair it now for 350 gems before it's gone for good.</p><div class="foot" style="justify-content:center"><button class="btn p" id="rep" ${S.gems < 350 ? 'disabled' : ''}>${ic('gem')}Repair for 350</button><button class="btn w" data-x>Start fresh</button></div></div>`,
          'cel',
        );
        const b = $('#rep', p);
        b &&
          (b.onclick = () => {
            S.gems -= 350;
            S.streak = lost;
            S.lastGoal = yesterday();
            save();
            renderHUD();
            SFX.lvl();
            confetti();
            p.parentElement._close();
          });
      });
    }
  }
  if (S.login.last !== t) {
    const idx = S.login.last === yesterday() ? (S.login.idx % 7) + 1 : 1;
    S.login = { last: t, idx };
    celebrate(() => loginReward(idx));
  }
  save();
}
const LOGIN = [20, 30, 40, 50, 75, 100, 'crate'];
function loginReward(idx) {
  const p = layer(
    `<div class="center"><h2>Daily drop</h2><p>Day ${idx} of 7. Come back tomorrow for a bigger one.</p><div class="cal">${LOGIN.map((r, i) => `<div class="${i + 1 === idx ? 'now' : i + 1 < idx ? 'past' : ''}"><span>Day ${i + 1}</span>${r === 'crate' ? ic('chest') : ic('gem', 'ic" style="color:var(--gem)')}<b>${r === 'crate' ? 'Epic' : r}</b></div>`).join('')}</div><button class="btn g" id="clm">${ic('gift')}Claim</button></div>`,
    'cel',
  );
  $('#clm', p).onclick = () => {
    const r = LOGIN[idx - 1];
    p.parentElement._close();
    if (r === 'crate') celebrate(() => openCrate('Day 7 Epic Crate', { min: 'epic' }));
    else {
      gem(r);
      confetti(60);
    }
  };
}
