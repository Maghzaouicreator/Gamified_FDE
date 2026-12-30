/* speedrun */
function speedrun(t) {
  const d = DS();
  const pool = [];
  const ls = t.lessons.filter(l => d.l[l.id]);
  for (const l of ls.length ? ls : t.lessons.slice(0, 2))
    for (const r of l.reps) if (r.k === 'mcq' || r.k === 'type' || r.k === 'blank') pool.push(r);
  if (!pool.length) return toast('Clear a lesson first.');
  let q = shuffle(pool),
    score = 0,
    left = 60,
    over = false;
  const p = lessonUI('Speedrun · ' + t.name, '60 seconds · wrong answers cost 5s', { timer: true });
  const body = $('#djb', p),
    foot = $('#djf', p);
  $('#djh', p).innerHTML = `${ic('bolt')}<b id="spsc">0</b>`;
  const clk = setInterval(() => {
    left--;
    const e = $('#djclock b', p);
    if (!e) {
      clearInterval(clk);
      return;
    }
    e.textContent = '0:' + String(Math.max(0, left)).padStart(2, '0');
    e.parentElement.classList.toggle('hot', left <= 10);
    $('#djp', p).style.width = ((60 - left) / 60) * 100 + '%';
    if (left <= 0) end();
  }, 1000);
  const end = () => {
    if (over) return;
    over = true;
    clearInterval(clk);
    const best = d.speed[t.id] || 0;
    const rec = score > best;
    if (rec) d.speed[t.id] = score;
    award(score * 3, t.rid);
    save();
    SFX.win();
    rec && confetti(150);
    body.innerHTML = `<div class="djend">${ic('bolt', 'djbig')}<h2>${score} correct</h2><p class="lead">${rec ? 'New personal best.' : 'Best: ' + best}</p></div>`;
    foot.className = 'djf';
    foot.innerHTML = `<button class="btn w" data-x4>Done</button><button class="btn" id="again">${ic('undo')} Again</button>`;
    $('[data-x4]', foot).onclick = () => p.parentElement._close();
    $('#again', foot).onclick = () => {
      p.parentElement._close();
      speedrun(t);
    };
  };
  const next = () => {
    if (over) return;
    if (!q.length) q = shuffle(pool);
    const rep = q.shift();
    body.innerHTML = `<div class="djr" id="djr"></div>`;
    foot.className = 'djf';
    R[rep.k](rep, $('#djr', body), {
      p,
      foot,
      mode: 'speed',
      track: t,
      setAct: (label, fn, on = true) => {
        foot.innerHTML = `<span class="grow"></span><button class="btn" id="djgo" ${on ? '' : 'disabled'}>${label}</button>`;
        $('#djgo', foot).onclick = fn;
        return $('#djgo', foot);
      },
      grade: ok => {
        if (ok) {
          score++;
          SFX.ok();
          $('#spsc', p).textContent = score;
        } else {
          left = Math.max(1, left - 5);
          SFX.bad();
        }
        setTimeout(next, ok ? 250 : 700);
      },
      pass: next,
    });
  };
  next();
  p.parentElement._close = (o => () => {
    clearInterval(clk);
    over = true;
    o();
  })(p.parentElement._close);
}
