/* Hooks the main app calls */
DJ.render = renderDojo;
DJ.__t = id => DJ.data.tracks.find(t => t.id === id);
window.DJ_start = (t, l, m) => (m === 'boss' ? startBoss(t) : startLesson(t, l, m));
DJ.open = id => {
  DJ.cur = id || null;
  go('dojo');
};
DJ.cta = n => {
  if (!DJ.data) return '';
  const t = trackFor(n.id);
  if (!t) return '';
  const d = DS();
  const ls = t.lessons.filter(l => [].concat(l.node || []).includes(n.id));
  const upto = ls.length ? t.lessons.indexOf(ls[0]) + 1 : t.lessons.length;
  const dn = t.lessons.slice(0, upto).filter(l => d.l[l.id]).length;
  const hands = t.lessons
    .slice(0, upto)
    .reduce((a, l) => a + l.reps.filter(r => r.k === 'code' || r.k === 'term').length, 0);
  return `<div class="djcta" style="--tc:${t.color}">${glyph(t.icon, 'ctg')}<div class="grow"><small>Hands-on skill · ${esc(modeLabel(t))}</small><b>Train it in the ${esc(t.name)} Dojo</b><p>${ls.length ? `${upto} lessons · ${hands} hands-on reps · finishing lesson ${upto} clears this mission. ${dn}/${upto} done.` : `${t.lessons.length} lessons that build the hands-on skills behind this mission. ${lessonsDone(t)}/${t.lessons.length} done.`}</p></div><button class="btn" data-dojo="${t.id}">${dn ? 'Continue' : 'Enter the Dojo'} ${ic('play')}</button></div>`;
};
DJ.bind = (el, close) => {
  const b = $('[data-dojo]', el);
  if (!b) return;
  b.onclick = () => {
    close && close();
    const t = DJ.data.tracks.find(x => x.id === b.dataset.dojo);
    DJ.open(t.id);
    const nl = nextLesson(t);
    if (nl) setTimeout(() => startLesson(t, nl), 250);
  };
};
DJ.has = id => !!(DJ.data && trackFor(id));
DJ.due = () => (DJ.data ? dueCards().length : 0);
DJ.ready = Promise.all([
  fetch('dojo.json').then(r => r.json()),
  new Promise(r => {
    const f = () => (typeof D !== 'undefined' && D && D.regions ? r() : setTimeout(f, 80));
    f();
  }),
])
  .then(([d]) => {
    DJ.data = d;
    const rid = {};
    for (const r of D.regions) for (const n of r.nodes) rid[n.id] = r.id;
    for (const t of d.tracks) t.rid = rid[t.nodes[0]];
    if (typeof VIEW !== 'undefined' && VIEW === 'dojo') renderDojo();
    try {
      renderMap();
    } catch {}
  })
  .catch(e => {
    console.warn('dojo', e);
  });
