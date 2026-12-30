/* state */
const fresh = () => ({
  v: 1,
  onb: false,
  cs: '',
  cls: 'eng',
  tier: 'lab',
  goal: 100,
  col: 0,
  frame: 'none',
  title: 'Recruit',
  titles: ['Recruit'],
  frames: ['none'],
  xp: 0,
  gems: 150,
  nodes: {},
  intel: {},
  bosses: {},
  chests: {},
  projects: {},
  tested: {},
  days: {},
  streak: 0,
  best: 0,
  lastGoal: '',
  freezes: 1,
  boostUntil: 0,
  ach: {},
  stats: {
    correct: 0,
    wrong: 0,
    perfect: 0,
    bestCombo: 0,
    intel: 0,
    crates: 0,
    sensei: 0,
    repairs: 0,
    lb: 0,
    focus: 0,
    legendary: 0,
    buys: 0,
    vp: 0,
    hired: 0,
    bossWins: 0,
    missions: 0,
    reviews: 0,
    interviews: 0,
  },
  quests: { date: '', list: [], claimed: false },
  login: { last: '', idx: 0 },
  spin: '',
  lastSeen: '',
  sound: true,
  week: { id: '', xp: 0 },
  ev: '',
  evAt: 0,
  notif: { date: '', sent: [] },
  created: Date.now(),
});
function load() {
  let s = null;
  try {
    s = JSON.parse(localStorage.getItem(KEY) || 'null');
  } catch {}
  return merge(s);
}
function merge(s) {
  const f = fresh();
  if (!s || typeof s !== 'object') return f;
  for (const k in f) {
    if (s[k] === undefined) s[k] = f[k];
  }
  for (const k in f.stats) if (s.stats[k] === undefined) s.stats[k] = 0;
  return s;
}
let saveT = 0;
function save() {
  try {
    localStorage.setItem(KEY, JSON.stringify(S));
  } catch {}
  clearTimeout(saveT);
  saveT = setTimeout(syncOut, 6000);
}
