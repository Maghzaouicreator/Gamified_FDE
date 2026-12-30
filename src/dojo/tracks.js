/* belts, track state */
function lessonsDone(t) {
  const d = DS();
  return t.lessons.filter(l => d.l[l.id]).length;
}
function beltOf(t) {
  const f = lessonsDone(t) / t.lessons.length;
  const b = DS().boss[t.id];
  if (f >= 1 && b) return 6;
  return f >= 0.9 ? 5 : f >= 0.7 ? 4 : f >= 0.5 ? 3 : f >= 0.3 ? 2 : f >= 0.12 ? 1 : 0;
}
const beltSvg = (b, cls = 'belt') =>
  `<svg class="${cls}" style="color:${BELTS[b][1]}" viewBox="0 0 18 18"><use href="#i-belt"/></svg>`;
function findNode(id) {
  for (const r of D.regions) for (const n of r.nodes) if (n.id === id) return n;
  return null;
}
function trackFor(nodeId) {
  return DJ.data.tracks.find(t => t.nodes.includes(nodeId));
}
function startLesson(t, l, mode = 'learn') {
  const ix = t.lessons.indexOf(l);
  if (mode === 'learn' && ix > 0 && !DS().l[t.lessons[ix - 1].id] && !DS().l[l.id]) {
    toast('Clear <b>' + esc(t.lessons[ix - 1].t) + '</b> first.', 'lock');
    return;
  }
  const before = beltOf(t);
  const brief = `<div class="djbrief">${glyph(t.icon, 'djbig')}<small>${esc(t.name)} · Lesson ${ix + 1} of ${t.lessons.length}</small><h2>${esc(l.t)}</h2><p class="lead">${esc(l.goal)}</p>${l.field ? `<div class="field">${glyph('x-con', 'fic')}<div><b>In the field</b><p>${esc(l.field)}</p></div></div>` : ''}<div class="mix">${Object.entries(
    l.reps.reduce((a, r) => ((a[r.k] = (a[r.k] || 0) + 1), a), {}),
  )
    .map(([k, n]) => `<span class="pill">${n} × ${esc(TYPEN[k] || k)}</span>`)
    .join(
      '',
    )}</div>${l.deep ? `<div class="deep"><b>Go deeper after:</b> ${l.deep.map(x => `<a href="${esc(x[1])}" target="_blank" rel="noopener">${esc(x[0])}</a>`).join(' · ')}</div>` : ''}</div>`;
  runLesson(t, l, {
    mode,
    brief,
    briefBtn: 'Start lesson',
    beltBefore: before,
    hearts: mode === 'legend' ? 1 : 3,
  });
}
function startBoss(t) {
  const b = t.boss;
  const before = beltOf(t);
  const brief = `<div class="djbrief boss">${glyph('d-gong', 'djbig')}<small>${esc(t.name)} · Final incident</small><h2>${esc(b.t)}</h2><div class="client"><b>${esc(b.client)}</b><p>${esc(b.brief)}</p></div><div class="mix"><span class="pill">${ic('clock')} ${Math.round(b.time / 60)} minutes</span><span class="pill">${b.steps.reduce((n, step) => n + (step.goals ? step.goals.length : 1), 0)} objectives</span><span class="pill">${ic('heart')} 5 hearts</span><span class="pill">+${b.xp || 300} XP</span></div><div class="slack" id="djslack"><div class="sm2"><b>${esc(b.who)}</b><span>${esc(b.open)}</span></div></div></div>`;
  const p = runLesson(
    t,
    { id: t.id + '-boss', t: b.t, reps: b.steps, xp: b.xp || 300 },
    {
      mode: 'boss',
      brief,
      briefBtn: 'Take the incident',
      time: b.time,
      pings: b.pings,
      beltBefore: before,
      sub: t.name + ' · Incident',
    },
  );
  const bd = $('#djb', p);
  const keep = $('#djslack', p);
  const mo = new MutationObserver(() => {
    if (!$('#djslack', bd) && keep && !$('.djend', bd)) {
      bd.prepend(keep);
      keep.classList.add('mini');
    }
  });
  mo.observe(bd, { childList: true });
}
