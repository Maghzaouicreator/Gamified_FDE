/* Dojo hub and track pages */
DJ.cur = null;
function nextLesson(t) {
  const d = DS();
  return t.lessons.find(l => !d.l[l.id]);
}
function modeLabel(t) {
  return (
    {
      py: 'Real Python in your browser',
      sql: 'Real SQL on a live database',
      js: 'Real JavaScript, run and tested',
      sh: 'Live terminal simulator',
    }[t.lang] || ''
  );
}
function renderDojo() {
  const v = $('#v-dojo');
  if (!v) return;
  if (!DJ.data) {
    v.innerHTML = '<p class="muted center" style="padding:60px">Loading the Dojo…</p>';
    DJ.ready && DJ.ready.then(() => VIEW === 'dojo' && renderDojo());
    return;
  }
  const t = DJ.cur && DJ.data.tracks.find(x => x.id === DJ.cur);
  if (t) return renderTrack(v, t);
  const d = DS(),
    st = d.stats,
    due = dueCards().length;
  const last = DJ.data.tracks
    .map(t => ({ t, at: Math.max(0, ...t.lessons.map(l => d.l[l.id]?.t || 0)) }))
    .sort((a, b) => b.at - a.at)[0];
  const cont = last && last.at ? last.t : DJ.data.tracks[0];
  const nl = nextLesson(cont);
  const kd = d.kata.d === todayD();
  const kp = kataPool().length;
  v.innerHTML = `<div class="dj"><section class="djhero"><div class="djhl"><h1>The Dojo</h1><p>The hard skills, rep by rep. Python and SQL run for real in your browser and are graded by tests. Git, Linux and Docker run in a live terminal that behaves like the real thing. You move on when you can do it, not when you've watched it.</p><div class="djst"><span><b>${st.run}</b> code runs</span><span><b>${st.pass}</b> test suites passed</span><span><b>${st.cmd}</b> commands</span><span><b>${Object.keys(d.srs).length}</b> cards in your deck</span></div></div><div class="djart">${glyph('d-dojo', 'pag')}</div></section>
 <section class="djdaily"><div class="dd ${due ? 'hot' : ''}">${glyph('d-cards', 'ddg')}<div class="grow"><b>Daily review</b><small>${due ? `${due} card${due === 1 ? '' : 's'} due today` : 'Deck is clear. Come back tomorrow.'}</small></div><button class="btn sm ${due ? '' : 'w'}" id="drev" ${due ? '' : 'disabled'}>${due ? 'Review' : 'Done'}</button></div>
 <div class="dd">${glyph('d-kata', 'ddg')}<div class="grow"><b>Kata of the day</b><small>${kp ? (kd ? `Done · streak ${d.kata.streak}` : `Streak ${d.kata.streak || 0} · rebuild one from memory`) : 'Unlocks after your first code lesson'}</small></div><button class="btn sm ${kd || !kp ? 'w' : ''}" id="dkata" ${kp ? '' : 'disabled'}>${kd ? 'Again' : 'Start'}</button></div>
 <div class="dd">${glyph(cont.icon, 'ddg')}<div class="grow"><b>${nl ? 'Up next' : 'Track complete'}</b><small>${nl ? esc(cont.name) + ' · ' + esc(nl.t) : esc(cont.name)}</small></div><button class="btn sm" id="dnext">${nl ? 'Continue' : 'Open'}</button></div></section>
 <h2 class="djsec">Tracks</h2><div class="djgrid">${DJ.data.tracks
   .map(t => {
     const b = beltOf(t),
       n = lessonsDone(t);
     return `<button class="djtc" data-t="${t.id}" style="--tc:${t.color}">${glyph(t.icon, 'tcg')}<div class="tcb"><h3>${esc(t.name)}</h3><small>${esc(modeLabel(t))}</small></div><div class="tcf"><span class="beltrow">${beltSvg(b)}${BELTS[b][0]} belt</span><span class="muted">${n}/${t.lessons.length}</span></div><div class="bar"><i style="width:${(n / t.lessons.length) * 100}%;background:var(--tc)"></i></div></button>`;
   })
   .join('')}</div>
 <p class="muted djcred">Pixel art from game-icons.net (CC BY 3.0) and Phosphor Icons. Python runs on Pyodide.</p></div>`;
  $$('.djtc', v).forEach(
    b =>
      (b.onclick = () => {
        SFX.tap();
        DJ.cur = b.dataset.t;
        renderDojo();
        scrollTo({ top: 0 });
      }),
  );
  $('#drev', v).onclick = startReview;
  $('#dkata', v).onclick = startKata;
  $('#dnext', v).onclick = () => {
    if (nl) startLesson(cont, nl);
    else {
      DJ.cur = cont.id;
      renderDojo();
    }
  };
}
function renderTrack(v, t) {
  const d = DS(),
    b = beltOf(t),
    n = lessonsDone(t),
    nl = nextLesson(t);
  const bossOpen = n >= Math.ceil(t.lessons.length * 0.6);
  const cards = Object.keys(d.srs).filter(k => t.lessons.some(l => k.startsWith(l.id + '#'))).length;
  v.innerHTML = `<div class="dj" style="--tc:${t.color}"><button class="djback" id="back">${ic('map')} All tracks</button><section class="trh"><div class="trl">${glyph(t.icon, 'trg')}<div><small>${esc(modeLabel(t))}</small><h1>${esc(t.name)}</h1></div></div><p class="lead">${esc(t.blurb)}</p><div class="fde">${glyph('x-con', 'fic')}<p><b>Why an FDE needs it.</b> ${esc(t.why)}</p></div>
 <div class="ladder">${BELTS.map(([nm, c], i) => `<div class="rung ${i <= b ? 'on' : ''} ${i === b ? 'cur' : ''}">${beltSvg(i)}<small>${nm}</small></div>`).join('')}</div>
 <div class="tract"><button class="btn" id="tgo">${nl ? (n ? 'Continue' : 'Start') + ': ' + esc(nl.t) : 'Replay a lesson'} ${ic('play')}</button><button class="btn w sm" id="tsp">${ic('bolt')} Speedrun${d.speed[t.id] ? ' · best ' + d.speed[t.id] : ''}</button>${t.lang === 'sh' ? `<button class="btn w sm" id="tsb">${ic('term')} Sandbox</button>` : AI ? `<button class="btn w sm" id="tai">${ic('inf')} Infinite practice</button>` : ''}</div></section>
 <div class="trcols"><ol class="lpath">${t.lessons
   .map((l, i) => {
     const r = d.l[l.id];
     const lock = i > 0 && !d.l[t.lessons[i - 1].id] && !r;
     const cnt = l.reps.reduce((a, x) => ((a[x.k] = (a[x.k] || 0) + 1), a), {});
     const hands = (cnt.code || 0) + (cnt.term || 0);
     return `<li class="lr ${r ? 'done' : ''} ${lock ? 'lock' : ''} ${l === nl ? 'cur' : ''}"><span class="lnum">${r ? ic('check') : lock ? ic('lock') : i + 1}</span><div class="lbody"><b>${esc(l.t)}</b><small>${esc(l.goal)}</small><div class="ltags"><span>${l.reps.length} reps</span>${hands ? `<span class="hot">${hands} hands-on</span>` : ''}${l.node ? `<span>${ic('flag')} clears a map mission</span>` : ''}${r?.leg ? `<span class="leg">${ic('crown')} Legend</span>` : ''}</div></div><div class="lst">${r ? [1, 2, 3].map(k => `<span class="${k <= r.s ? 'on' : ''}">${ic('star')}</span>`).join('') : ''}</div><div class="lbtns">${lock ? '' : `<button class="btn sm ${r ? 'w' : ''}" data-l="${i}">${r ? 'Replay' : 'Start'}</button>`}${r && r.s === 3 && !r.leg ? `<button class="btn sm w" data-g="${i}" title="One heart, no hints">${ic('crown')}</button>` : ''}</div></li>`;
   })
   .join('')}
 <li class="lr boss ${bossOpen ? '' : 'lock'} ${d.boss[t.id] ? 'done' : ''}">${glyph('d-gong', 'lbg')}<div class="lbody"><b>Incident: ${esc(t.boss.t)}</b><small>${esc(t.boss.client)} · ${Math.round(t.boss.time / 60)} min against the clock${bossOpen ? '' : ' · opens at 60% of the track'}</small></div><div class="lbtns">${bossOpen ? `<button class="btn sm" id="tboss">${d.boss[t.id] ? 'Replay' : 'Take it'}</button>` : ic('lock')}</div></li></ol>
 <aside class="tra"><div class="card"><h3>Your progress</h3><div class="kv"><span>Lessons</span><b>${n}/${t.lessons.length}</b></div><div class="kv"><span>Belt</span><b>${BELTS[b][0]}</b></div><div class="kv"><span>Cards in deck</span><b>${cards}</b></div><div class="kv"><span>Speedrun best</span><b>${d.speed[t.id] || '—'}</b></div><div class="kv"><span>Incident</span><b>${d.boss[t.id] ? 'Resolved' : 'Open'}</b></div></div>
 <div class="card"><h3>Go deeper</h3><p class="muted sm2t">The Dojo drills the skill. These build the bigger picture; do them alongside, not instead.</p>${t.deeper.map(([title, url, kind]) => `<a class="res" href="${esc(url)}" target="_blank" rel="noopener"><span class="ri" style="--rcol:${t.color}">${ic(kind === 'video' ? 'video' : kind === 'course' ? 'cap' : kind === 'practice' ? 'target' : 'book')}</span><span class="grow"><b>${esc(title)}</b><small>${esc(kind)}</small></span></a>`).join('')}</div></aside></div></div>`;
  $('#back', v).onclick = () => {
    DJ.cur = null;
    renderDojo();
  };
  $('#tgo', v).onclick = () => startLesson(t, nl || t.lessons[0]);
  $('#tsp', v).onclick = () => speedrun(t);
  const sb = $('#tsb', v);
  sb && (sb.onclick = () => sandbox(t));
  const ai = $('#tai', v);
  ai && (ai.onclick = () => aiKata(t));
  $$('[data-l]', v).forEach(x => (x.onclick = () => startLesson(t, t.lessons[+x.dataset.l])));
  $$('[data-g]', v).forEach(x => (x.onclick = () => startLesson(t, t.lessons[+x.dataset.g], 'legend')));
  const tb = $('#tboss', v);
  tb && (tb.onclick = () => startBoss(t));
  $$('.lr.lock', v).forEach(x => (x.onclick = () => toast('Clear the lesson before it first.', 'lock')));
}
