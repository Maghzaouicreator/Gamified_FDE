/* review deck (spaced repetition) */
const BOX = [0, 1, 3, 7, 16, 35, 80];
function allReps() {
  const m = {};
  for (const t of DJ.data.tracks)
    for (const l of t.lessons) l.reps.forEach((r, i) => (m[l.id + '#' + i] = { r, t, l }));
  return m;
}
function dueCards() {
  const d = DS(),
    n = dayN(),
    all = allReps();
  return Object.entries(d.srs)
    .filter(([id, c]) => c.due <= n && all[id])
    .map(([id]) => id);
}
function startReview() {
  const due = shuffle(dueCards()).slice(0, 15);
  if (!due.length) {
    toast('Nothing due. Clear a lesson to grow your deck.', 'cards');
    return;
  }
  const all = allReps();
  const reps = due.map(id => ({ ...all[id].r, _card: id, _tr: all[id].t }));
  const t = { ...DJ.data.tracks[0], name: 'Review', lessons: [], rid: DJ.data.tracks[0].rid };
  const p = lessonUI('Daily review', `${reps.length} cards due · spaced repetition`);
  const body = $('#djb', p),
    foot = $('#djf', p);
  let i = 0,
    right = 0;
  const d = DS();
  const next = () => {
    if (!p.isConnected) return;
    $('#djp', p).style.width = (i / reps.length) * 100 + '%';
    if (i >= reps.length) {
      d.reviewDay = todayD();
      d.reviews = (d.reviews || 0) + 1;
      award(10 + right * 4, t.rid);
      questTick('missions');
      SFX.win();
      confetti(120);
      save();
      renderAll();
      body.innerHTML = `<div class="djend">${glyph('d-cards', 'djbig')}<h2>Review done</h2><p class="lead">${right} of ${reps.length} remembered. Cards you knew move further out; the rest come back tomorrow.</p><div class="djsum"><div><span>Review</span><b>+${10 + right * 4} XP</b></div></div></div>`;
      foot.className = 'djf';
      foot.innerHTML = `<span class="grow"></span><button class="btn" data-x3>Done</button>`;
      $('[data-x3]', foot).onclick = () => p.parentElement._close();
      return;
    }
    const rep = reps[i];
    foot.className = 'djf';
    body.innerHTML = `<div class="djk"><span class="pill">${esc(rep._tr.name)}</span><span class="pill">Box ${d.srs[rep._card].b}</span></div><div class="djr" id="djr"></div>`;
    const ctx = {
      p,
      foot,
      mode: 'review',
      track: rep._tr,
      setAct: (label, fn, on = true) => {
        foot.innerHTML = `<span class="grow"></span><button class="btn" id="djgo" ${on ? '' : 'disabled'}>${label}</button>`;
        $('#djgo', foot).onclick = fn;
        return $('#djgo', foot);
      },
      grade: (ok, expl, ans) => {
        const c = d.srs[rep._card];
        if (ok) {
          c.b = Math.min(6, c.b + 1);
          right++;
          SFX.ok();
        } else {
          c.b = Math.max(0, c.b - 2);
          SFX.bad();
        }
        c.due = dayN() + (ok ? BOX[c.b] : 1);
        save();
        foot.className = 'djf ' + (ok ? 'good' : 'badf');
        foot.innerHTML = `<div class="fbm">${ic(ok ? 'check' : 'x', 'fbi')}<div><b>${ok ? 'Back in ' + BOX[c.b] + ' day' + (BOX[c.b] === 1 ? '' : 's') : 'Tomorrow again'}</b>${ans ? `<div class="fbr">${ans}</div>` : ''}${expl ? `<div class="fbe">${md(expl)}</div>` : ''}</div></div><button class="btn" id="djgo">Continue ${ic('play')}</button>`;
        $('#djgo', foot).onclick = () => {
          i++;
          next();
        };
      },
      pass: () => {
        i++;
        next();
      },
    };
    (R[rep.k] || R.learn)(rep, $('#djr', body), ctx);
  };
  next();
}
