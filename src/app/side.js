/* SIDE */
function renderSide() {
  const s = $('#side');
  if (!s || !D) return;
  const live = PEERS.filter(p => p.kind === 'viewer');
  s.innerHTML = `<div class="card"><h3>${ic('target')}Daily quests</h3>${questHTML()}</div>
 <div class="card"><h3>${ic('trophy')}League</h3>${lbHTML(5)}<button class="btn w sm mt" id="sl" style="width:100%">Full leaderboard</button></div>
 ${
   ROOM
     ? `<div class="card"><h3><span class="dot"></span>&nbsp;In the field now</h3><p class="muted" style="margin:0 0 8px">${live.length} operative${live.length === 1 ? '' : 's'} training right now</p><div class="live">${live
         .slice(0, 24)
         .map(p => {
           const pr = p.presence || {};
           return `<span class="pp">${avatar((+pr.col | 0) % 6, CLASSES[pr.cls] ? pr.cls : 'eng', 'none', 'width="28" height="28"')}${esc(String(pr.cs || 'Operative').slice(0, 18))}${p.isMe ? ' (you)' : ''} · L${esc(String(+pr.lvl || 1))}</span>`;
         })
         .join('')}</div></div>`
     : ''
 }
 <div class="card"><h3>${ic('swords')}Quick play</h3><div class="foot" style="margin-top:0"><button class="btn sm" id="sq1">${ic('clock')}Lightning</button>${AI ? `<button class="btn sm p" id="sq2">${ic('brain')}Sensei</button>` : ''}</div></div>`;
  $('#sl').onclick = () => go('league');
  $('#sq1').onclick = lightning;
  const q2 = $('#sq2');
  q2 && (q2.onclick = () => sensei(null, null));
}
