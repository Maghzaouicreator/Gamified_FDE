/* lesson engine */
const TYPEN = {
  learn: 'Concept',
  mcq: 'Predict',
  blank: 'Fill the gap',
  order: 'Put in order',
  bug: 'Spot the bug',
  type: 'Type it',
  code: 'Write code',
  term: 'Terminal mission',
  explain: 'Explain it back',
  flash: 'Flashcard',
  match: 'Match pairs',
  sqlx: 'Query lab',
};
function lessonUI(title, sub, opts = {}) {
  const p = layer(
    `<div class="djl"><div class="djt"><button class="xbtn" data-x aria-label="Close">${ic('x')}</button><div class="djtt"><small>${esc(sub)}</small><b>${esc(title)}</b></div><div class="bar"><i id="djp"></i></div>${opts.timer ? `<span class="djclock" id="djclock">${ic('clock')}<b>--:--</b></span>` : ''}<span class="hearts" id="djh"></span><span class="djcombo" id="djc"></span></div><div class="djb" id="djb"></div><div class="djf" id="djf"></div></div>`,
    'full djx',
    opts.onClose,
  );
  return p;
}
function runLesson(track, les, opts = {}) {
  const d = DS();
  const mode = opts.mode || 'learn';
  const reps = (opts.reps || les.reps).map((r, i) => ({ ...r, _i: i }));
  let queue = reps.slice(),
    done = 0,
    hearts = opts.hearts ?? (mode === 'boss' ? 5 : 3),
    mistakes = 0,
    combo = 0,
    maxC = 0,
    t0 = Date.now(),
    missed = new Set(),
    closed = false;
  const total = queue.length;
  const p = lessonUI(
    les.t,
    opts.sub ||
      track.name +
        ' · ' +
        (mode === 'boss'
          ? 'Incident'
          : mode === 'kata'
            ? 'Kata'
            : 'Lesson ' + (track.lessons.indexOf(les) + 1)),
    {
      timer: !!opts.time,
      onClose: () => {
        closed = true;
        clearInterval(clk);
      },
    },
  );
  const body = $('#djb', p),
    foot = $('#djf', p);
  const hud = () => {
    $('#djp', p).style.width = (done / total) * 100 + '%';
    $('#djh', p).innerHTML = `${ic('heart')}<b>${hearts}</b>`;
    $('#djc', p).textContent = combo >= 3 ? combo + 'x' : '';
  };
  hud();
  let clk = 0,
    left = opts.time || 0;
  const startClk = () => {
    if (!opts.time || clk) return;
    const tick = () => {
      left--;
      const e = $('#djclock b', p);
      if (e) {
        e.textContent = `${Math.floor(Math.max(0, left) / 60)}:${String(Math.max(0, left) % 60).padStart(2, '0')}`;
        e.parentElement.classList.toggle('hot', left <= 60);
      }
      if (opts.pings) for (const [at, who, msg] of opts.pings) if (opts.time - left === at) ping(who, msg);
      if (left <= 0) {
        clearInterval(clk);
        fail('Time is up. The client escalated.');
      }
    };
    clk = setInterval(tick, 1000);
    left++;
    tick();
  };
  const ping = (who, msg) => {
    SFX.tick();
    const el = $('#djslack', p);
    if (!el) return;
    el.insertAdjacentHTML('beforeend', `<div class="sm2"><b>${esc(who)}</b><span>${esc(msg)}</span></div>`);
    el.scrollTop = 1e6;
  };
  const fail = why => {
    if (closed) return;
    clearInterval(clk);
    SFX.bad();
    body.innerHTML = `<div class="djend">${ic('heart', 'djbig bad')}<h2>${esc(why || 'Out of hearts')}</h2><p class="muted">Nothing is lost. Each rep you missed returns in a new order, and your review deck already has the hard ones.</p></div>`;
    foot.innerHTML = `<button class="btn w" data-x2>Back to the track</button><button class="btn" id="djre">${ic('undo')} Try again</button>`;
    $('[data-x2]', foot).onclick = () => p.parentElement._close();
    $('#djre', foot).onclick = () => {
      p.parentElement._close();
      runLesson(track, les, opts);
    };
  };
  const next = () => {
    if (closed) return;
    if (!queue.length) return finish();
    const rep = queue[0];
    body.scrollTop = 0;
    foot.innerHTML = '';
    foot.className = 'djf';
    body.innerHTML = `<div class="djk"><span class="pill">${esc(TYPEN[rep.k] || rep.k)}</span>${missed.has(rep._i) ? '<span class="pill again">Second try</span>' : ''}</div><div class="djr" id="djr"></div>`;
    const el = $('#djr', body);
    const ctx = {
      p,
      foot,
      mode,
      track,
      les,
      setAct: (label, fn, on = true, cls = '') => {
        foot.innerHTML = `<span class="grow"></span><button class="btn ${cls}" id="djgo" ${on ? '' : 'disabled'}>${label}</button>`;
        $('#djgo', foot).onclick = fn;
        return $('#djgo', foot);
      },
      grade: (ok, expl, right) => {
        d.stats.reps++;
        if (ok) {
          combo++;
          maxC = Math.max(maxC, combo);
          SFX.ok();
          buzz(15);
          if (combo >= 3) setCombo(combo);
        } else {
          combo = 0;
          mistakes++;
          SFX.bad();
          buzz([30, 40, 30]);
          if (rep.k !== 'code' && rep.k !== 'term') {
            hearts--;
            missed.add(rep._i);
          }
        }
        hud();
        foot.className = 'djf ' + (ok ? 'good' : 'badf');
        const praise = ['Nice.', 'Clean.', 'Exactly.', 'Correct.', 'Sharp.', 'Nailed it.'];
        foot.innerHTML = `<div class="fbm">${ic(ok ? 'check' : 'x', 'fbi')}<div><b>${ok ? rnd(praise) : 'Not quite.'}</b>${right ? `<div class="fbr">${right}</div>` : ''}${expl ? `<div class="fbe">${md(expl)}</div>` : ''}</div></div><button class="btn" id="djgo">${hearts <= 0 ? 'See result' : 'Continue'} ${ic('play')}</button>`;
        const go = () => {
          removeEventListener('keydown', kh);
          if (hearts <= 0) return fail();
          queue.shift();
          if (ok) done++;
          else queue.push(rep);
          next();
        };
        const kh = e => {
          if (e.key === 'Enter' && !e.target.closest('textarea,input,.CodeMirror')) {
            e.preventDefault();
            go();
          }
        };
        setTimeout(() => addEventListener('keydown', kh), 50);
        $('#djgo', foot).onclick = go;
        $('#djgo', foot).focus({ preventScroll: true });
      },
      pass: () => {
        d.stats.reps++;
        combo++;
        maxC = Math.max(maxC, combo);
        queue.shift();
        done++;
        hud();
        next();
      },
    };
    (R[rep.k] || R.learn)(rep, el, ctx);
  };
  const finish = () => {
    clearInterval(clk);
    const secs = Math.round((Date.now() - t0) / 1000);
    const stars = mistakes === 0 ? 3 : mistakes <= 2 ? 2 : 1;
    const prev = d.l[les.id];
    const first = !prev;
    const xpBase =
      opts.xp ??
      (les.xp || 20 + reps.filter(r => r.k === 'code' || r.k === 'term').length * 15 + reps.length * 3);
    const lines = [
      [
        mode === 'legend'
          ? 'Legend run'
          : mode === 'boss'
            ? 'Incident resolved'
            : mode === 'kata'
              ? 'Kata cleared'
              : first
                ? 'Lesson cleared'
                : 'Replay',
        first || mode !== 'learn' ? xpBase : Math.round(xpBase / 2),
      ],
    ];
    if (stars === 3) lines.push(['Flawless', 15]);
    if (maxC >= 5) lines.push(['Combo x' + maxC, maxC * 2]);
    if (opts.time && left > 0) lines.push(['Time left ' + Math.floor(left / 60) + 'm', Math.round(left / 6)]);
    const xp = lines.reduce((a, b) => a + b[1], 0);
    if (mode === 'learn' || mode === 'boss') {
      d.l[les.id] = {
        s: Math.max(stars, prev?.s || 0),
        n: (prev?.n || 0) + 1,
        t: Date.now(),
        best: Math.min(secs, prev?.best || 1e9),
      };
      for (const r of reps)
        if (['mcq', 'blank', 'type', 'order', 'flash', 'bug', 'match'].includes(r.k)) {
          const id = les.id + '#' + r._i;
          if (!d.srs[id]) {
            d.srs[id] = { b: missed.has(r._i) ? 0 : 1, due: dayN() + (missed.has(r._i) ? 0 : 1) };
            d.stats.cards++;
          }
        }
    }
    if (mode === 'legend' && d.l[les.id]) {
      d.l[les.id].leg = 1;
      d.l[les.id].s = 3;
    }
    if (mode === 'boss') d.boss[track.id] = 1;
    if (les.id === 'kata' && d.kata.d !== todayD()) {
      d.kata.streak = (d.kata.d === todayD(-1) ? d.kata.streak || 0 : 0) + 1;
      d.kata.d = todayD();
    }
    award(xp, track.rid, {});
    SFX.win();
    confetti(160);
    questTick('missions');
    checkAch && checkAch();
    let nodeMsg = '';
    if (les.node && mode === 'learn')
      for (const nid of [].concat(les.node))
        if (!S.nodes[nid]) {
          S.nodes[nid] = { done: Date.now(), last: Date.now(), crowns: stars, perfect: stars === 3, dojo: 1 };
          S.stats.missions++;
          const nn = findNode(nid);
          nodeMsg += `<div class="djnode">${ic('flag')} Map mission cleared: <b>${esc(nn ? nn.t : nid)}</b></div>`;
          setEv && setEv('cleared ' + (nn ? nn.t : nid) + ' in the Dojo');
        }
    const belt = beltOf(track);
    const beltUp = opts.beltBefore !== undefined && belt > opts.beltBefore;
    save();
    renderAll();
    body.innerHTML = `<div class="djend">${mode === 'boss' ? glyph('d-gong', 'djbig') : glyph(track.icon, 'djbig')}<h2>${mode === 'boss' ? 'Incident resolved' : esc(les.t) + ' cleared'}</h2><div class="djstars">${[1, 2, 3].map(i => `<span class="${i <= stars ? 'on' : ''}">${ic('star')}</span>`).join('')}</div><div class="djsum">${lines.map(([a, b]) => `<div><span>${esc(a)}</span><b>+${b} XP</b></div>`).join('')}</div><div class="djmeta"><span>${ic('clock')} ${Math.floor(secs / 60)}m ${secs % 60}s</span><span>${ic('check')} ${total} reps</span><span>${ic('cards')} ${reps.filter(r => ['mcq', 'blank', 'type', 'order', 'flash', 'bug', 'match'].includes(r.k)).length} cards to your review deck</span></div>${nodeMsg}${beltUp ? `<div class="djnode beltup">${beltSvg(belt)} You earned your <b>${BELTS[belt][0]} belt</b> in ${esc(track.name)}</div>` : ''}</div>`;
    const ni = track.lessons.indexOf(les) + 1,
      nx = mode === 'learn' && track.lessons[ni];
    foot.className = 'djf';
    foot.innerHTML = `<button class="btn w" id="djback">Back to track</button>${nx ? `<button class="btn" id="djnx">Next: ${esc(nx.t)} ${ic('play')}</button>` : ''}`;
    $('#djback', foot).onclick = () => p.parentElement._close();
    nx &&
      ($('#djnx', foot).onclick = () => {
        p.parentElement._close();
        startLesson(track, nx);
      });
    if (beltUp)
      setTimeout(() => {
        SFX.lvl();
        confetti(220);
      }, 500);
  };
  if (opts.brief) {
    body.innerHTML = opts.brief;
    foot.innerHTML = `<span class="grow"></span><button class="btn" id="djgo">${opts.briefBtn || 'Start'} ${ic('play')}</button>`;
    $('#djgo', foot).onclick = () => {
      startClk();
      next();
    };
  } else {
    startClk();
    next();
  }
  return p;
}
