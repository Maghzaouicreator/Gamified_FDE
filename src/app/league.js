/* LEAGUE */
const BOTS = [
  'Atlas',
  'Nova',
  'Kestrel',
  'Juniper',
  'Orion',
  'Sable',
  'Wren',
  'Echo',
  'Quill',
  'Rook',
  'Vesper',
  'Indigo',
];
function leagueRows() {
  const w = weekId();
  const me = {
    id: UID || 'me',
    cs: S.cs || 'You',
    lvl: lvl(S.xp).l,
    xp: S.xp,
    wxp: S.week.id === w ? S.week.xp : 0,
    lb: S.stats.lb,
    col: S.col,
    cls: S.cls,
    frame: S.frame,
    me: 1,
  };
  let rows = LB.filter(r => r.id !== UID).map(r => ({ ...r, wxp: r.wk === w ? r.wxp : 0 }));
  rows.push(me);
  const real = rows.length;
  if (real < 8) {
    const el = (Date.now() - dayNum(w) * DAY) / (7 * DAY);
    BOTS.slice(0, 10 - real).forEach((b, i) => {
      const h = hash(b + w);
      const wx = Math.round(((h % 900) + 150) * Math.min(1, Math.max(0.05, el)));
      rows.push({
        id: 'bot' + i,
        cs: b,
        bot: 1,
        lvl: Math.max(1, lvl(S.xp).l + (h % 7) - 3),
        xp: (h % 6000) + S.xp * 0.6,
        wxp: wx,
        lb: h % 20,
        col: h % 6,
        cls: ['eng', 'con', 'pm'][h % 3],
        frame: 'none',
      });
    });
  }
  const key = LBMODE === 'week' ? 'wxp' : LBMODE === 'all' ? 'xp' : 'lb';
  rows.sort((a, b) => (b[key] || 0) - (a[key] || 0));
  return { rows, key, real };
}
function lbHTML(lim) {
  const { rows, key, real } = leagueRows();
  const unit = key === 'lb' ? ' pts' : ' XP';
  return rows
    .slice(0, lim)
    .map(
      (r, i) =>
        `<div class="lbrow ${r.me ? 'me' : ''}"><span class="pos">${i + 1}</span><span>${avatar(r.col | 0, CLASSES[r.cls] ? r.cls : 'eng', FRAMES[r.frame] ? r.frame : 'none', 'width="44" height="44"')}</span><span><b>${esc(r.cs || 'Operative')}${r.me ? ' (you)' : ''}</b><small>${r.bot ? 'Practice rival' : 'Level ' + esc(r.lvl) + ' · ' + esc(rank(+r.lvl || 1))}</small></span><span class="sc">${fmt(+r[key] || 0)}${unit}</span></div>`,
    )
    .join('');
}
function renderLeague() {
  const el = $('#v-league');
  const L = lvl(S.xp).l;
  const div =
    S.xp < 500
      ? ['Bronze', '#c4743a']
      : S.xp < 1500
        ? ['Silver', '#8aa0b0']
        : S.xp < 4000
          ? ['Gold', '#e0a800']
          : S.xp < 8000
            ? ['Sapphire', '#2f8fff']
            : S.xp < 15000
              ? ['Ruby', '#e0475b']
              : ['Legend', '#9b6bff'];
  const { real } = leagueRows();
  const ms = (dayNum(weekId()) + 7) * DAY - Date.now();
  const dl = Math.floor(ms / DAY),
    hl = Math.floor((ms % DAY) / 36e5);
  el.innerHTML = `<h2>${div[0]} League</h2><p>Resets in ${dl}d ${hl}h. Top 3 each week earn bragging rights forever.</p><div class="card"><div class="tabs">${[
    ['week', 'This week'],
    ['all', 'All time'],
    ['lb', 'Lightning'],
  ]
    .map(([k, n]) => `<button data-m="${k}" aria-pressed="${LBMODE === k}">${n}</button>`)
    .join(
      '',
    )}</div>${lbHTML(50)}<p class="muted" style="font-size:13px;margin:10px 0 0">${DB ? (real < 8 ? 'Practice rivals fill the board until more operatives join.' : real + ' operatives on the board.') + (DBW ? '' : ' Your scores stay on this device because this link is view-only.') : 'Live leaderboard needs a signed-in view. Practice rivals keep you company meanwhile.'}</p></div>`;
  $$('[data-m]', el).forEach(
    b =>
      (b.onclick = () => {
        LBMODE = b.dataset.m;
        renderLeague();
      }),
  );
}
let lbT = 0,
  lastPush = '';
function pushLB() {
  clearTimeout(lbT);
  lbT = setTimeout(async () => {
    if (!DB || !UID || !DBW) return;
    const d = {
      cs: (S.cs || 'Operative').slice(0, 24),
      lvl: lvl(S.xp).l,
      xp: S.xp,
      wk: S.week.id,
      wxp: S.week.xp,
      lb: S.stats.lb,
      col: S.col,
      cls: S.cls,
      frame: S.frame,
      streak: S.streak,
      ts: Date.now(),
    };
    const k = JSON.stringify({ ...d, ts: 0 });
    if (k === lastPush) return;
    lastPush = k;
    try {
      await DB.doc('players/' + UID).set(d);
    } catch (e) {
      if (e && e.code === 'invalid_argument') DBW = false;
    }
  }, 3000);
}
async function syncOut() {
  if (!DB || !UID || !DBW) return;
  try {
    await DB.doc('data/users/' + UID + '/save').set({ s: JSON.stringify(S), xp: S.xp, at: Date.now() });
  } catch (e) {
    if (e && e.code === 'invalid_argument') DBW = false;
  }
}
