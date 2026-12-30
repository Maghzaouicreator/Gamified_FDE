/* achievements */
const ACH = [
  [
    'first',
    'First Deployment',
    'Complete your first mission',
    'star',
    '#ff5a4e',
    s => Object.keys(s.nodes).length >= 1,
  ],
  ['ten', 'Ten Down', 'Complete 10 missions', 'star', '#ff8a3d', s => Object.keys(s.nodes).length >= 10],
  [
    'half',
    'Halfway Delta',
    'Complete 50% of the roadmap',
    'map',
    '#2f8fff',
    s => Object.keys(s.nodes).length >= 49,
  ],
  [
    'all',
    'Roadmap Conquered',
    'Complete all 97 missions',
    'crown',
    '#ffc83d',
    s => Object.keys(s.nodes).length >= 97,
  ],
  ['s3', 'On Fire', '3-day streak', 'flame', '#ff8a1f', s => s.best >= 3],
  ['s7', 'Week Warrior', '7-day streak', 'flame', '#ff5a4e', s => s.best >= 7],
  ['s30', 'Unstoppable', '30-day streak', 'flame', '#e0475b', s => s.best >= 30],
  ['c5', 'Combo Starter', '5 correct answers in a row', 'bolt', '#ffc83d', s => s.stats.bestCombo >= 5],
  ['c15', 'Combo Machine', '15 in a row', 'bolt', '#ff4fa3', s => s.stats.bestCombo >= 15],
  ['p5', 'Flawless x5', '5 perfect trials', 'check', '#22b07d', s => s.stats.perfect >= 5],
  ['i10', 'Intel Hunter', 'Open 10 resources', 'book', '#00b3a4', s => s.stats.intel >= 10],
  ['i50', 'Librarian', 'Open 50 resources', 'book', '#3d7bff', s => s.stats.intel >= 50],
  ['b1', 'Giant Slayer', 'Defeat your first boss', 'boss', '#e0475b', s => s.stats.bossWins >= 1],
  ['b5', 'Client Whisperer', 'Defeat 5 bosses', 'boss', '#9b6bff', s => s.stats.bossWins >= 5],
  ['b14', 'Final Form', 'Defeat all 14 bosses', 'crown', '#ffc83d', s => Object.keys(s.bosses).length >= 14],
  ['l5', 'Level 5', 'Reach level 5', 'star', '#2fa7e0', s => lvl(s.xp).l >= 5],
  ['l10', 'Level 10', 'Reach level 10', 'star', '#7c8cff', s => lvl(s.xp).l >= 10],
  ['l20', 'Delta Status', 'Reach level 20', 'shield', '#ff5a4e', s => lvl(s.xp).l >= 20],
  ['l30', 'Principal', 'Reach level 30', 'crown', '#ffc83d', s => lvl(s.xp).l >= 30],
  ['lb', 'Lightning Rod', 'Score 15+ in Lightning Round', 'clock', '#ffc83d', s => s.stats.lb >= 15],
  ['sen', 'Student of Sensei', 'Ask Sensei 10 questions', 'brain', '#9b6bff', s => s.stats.sensei >= 10],
  [
    'hire',
    "You're Hired",
    'Get a hire verdict in the Interview Sim',
    'trophy',
    '#22b07d',
    s => s.stats.hired >= 1,
  ],
  ['vp', 'VP Whisperer', 'Score 8+ in VP Translator', 'chat', '#ff4fa3', s => s.stats.vp >= 8],
  [
    'proj',
    'Shipped It',
    'Complete a Field Deployment project',
    'flag',
    '#ff9f1c',
    s => Object.values(s.projects).some(p => p.done),
  ],
  [
    'proj5',
    'Builder',
    'Complete 5 Field Deployments',
    'flag',
    '#ff5a4e',
    s => Object.values(s.projects).filter(p => p.done).length >= 5,
  ],
  ['cr5', 'Loot Goblin', 'Open 5 crates', 'chest', '#d98a3d', s => s.stats.crates >= 5],
  ['leg', 'Legendary Pull', 'Pull a legendary from a crate', 'crown', '#ffc83d', s => s.stats.legendary >= 1],
  ['rep', 'Maintenance Crew', 'Review 5 missions', 'shield', '#00b3a4', s => s.stats.reviews >= 5],
  ['foc', 'Deep Work', 'Finish a focus session', 'clock', '#2f8fff', s => s.stats.focus >= 1],
  [
    'test',
    'Skipped Ahead',
    'Test out of a region',
    'bolt',
    '#ff8a3d',
    s => Object.keys(s.tested).length >= 1,
  ],
  ['rich', 'Gem Hoarder', 'Hold 1,000 gems', 'gem', '#ff4fa3', s => s.gems >= 1000],
  [
    'owl',
    'Night Owl',
    'Train after midnight',
    'spark',
    '#7c8cff',
    s => new Date().getHours() < 4 && Object.keys(s.nodes).length > 0,
  ],
];
function checkAch() {
  for (const [id, n, d, i, c, f] of ACH) {
    if (S.ach[id]) continue;
    let ok = false;
    try {
      ok = f(S);
    } catch {}
    if (ok) {
      S.ach[id] = Date.now();
      const nm = n;
      setTimeout(() => {
        toast(`<b>Badge unlocked: ${esc(nm)}</b><br>+50 gems`, i, c);
        SFX.coin();
        confetti(50, innerWidth - 120, 90);
      }, 700);
      S.gems += 50;
      setEv('unlocked the "' + nm + '" badge');
    }
  }
}
