/* MISSION */
const RICON = {
  video: ['video', '#ff4b55'],
  article: ['book', '#2f8fff'],
  course: ['cap', '#9b6bff'],
  official: ['doc', '#00b3a4'],
  roadmap: ['map', '#ff9f1c'],
  opensource: ['doc', '#3d7bff'],
  feed: ['book', '#2f8fff'],
  podcast: ['mic', '#ff4fa3'],
};
function mission(r, n, mode = 'learn') {
  const dn = S.nodes[n.id];
  let step = mode === 'review' ? 2 : 0;
  let quizRes = null;
  const p = layer(`${closeBtn}<div id="mbody"></div>`, 'full');
  const body = $('#mbody', p);
  const head = () =>
    `<div class="mh" style="--rc:${r.color}"><small>${esc(r.name)} · ${mode === 'review' ? 'Mastery review' : 'Mission ' + (r.nodes.indexOf(n) + 1) + ' of ' + r.nodes.length}</small><h2>${esc(n.t)}</h2><div class="steps">${['Briefing', 'Intel', 'Trial', 'Debrief'].map((s, i) => `<span class="${i === step ? 'on' : i < step ? 'dn' : ''}">${i + 1}. ${s}</span>`).join('')}</div></div>`;
  const draw = () => {
    SFX.whoosh();
    if (step === 0) {
      body.innerHTML =
        head() +
        `<p class="desc">${esc(n.d)}</p>${window.DJ && DJ.cta ? DJ.cta(n) : ''}<div class="chips2">${TTS ? `<button id="tts">${ic('sound')} Play briefing</button>` : ''}${AI ? `<button id="askS">${ic('brain')} Ask Sensei about this</button>` : ''}<span class="pill">${ic('bolt')} Why it matters: ${esc(r.tag)}</span></div><div class="foot"><span class="muted">Intel: ${n.r.length} resources · +10 XP each</span><button class="btn" id="nx">Gather intel ${ic('play')}</button></div>`;
      $('#nx', body).onclick = () => {
        step = 1;
        draw();
      };
      window.DJ && DJ.bind && DJ.bind(body, () => p.parentElement._close());
      const t = $('#tts', body);
      t && (t.onclick = () => speak(n.t + '. ' + n.d, t));
      const a = $('#askS', body);
      a && (a.onclick = () => sensei(r, n));
    } else if (step === 1) {
      body.innerHTML =
        head() +
        `<p class="muted" style="margin-top:0">Open any resource to bank XP. Pick a video if you're tired, an article if you're focused. You can also go straight to the trial.</p>${n.r
          .map((x, i) => {
            const [ii, cc] = RICON[x.type] || RICON.article;
            const got = S.intel[x.url];
            return `<a class="res ${got ? 'got' : ''} ${x.x ? 'leg' : ''}" href="${x.url.startsWith('https://') ? esc(x.url) : '#'}" target="_blank" rel="noopener" data-i="${i}"><span class="ri" style="--rcol:${cc}">${ic(ii)}</span><span class="grow"><b>${esc(x.title)}</b><small>${x.x ? 'Legendary pick · ' : ''}${esc(x.type)}</small></span><span class="xp">${got ? ic('check') : '+10 XP'}</span></a>`;
          })
          .join(
            '',
          )}<div class="foot"><button class="btn w sm" id="foc">${ic('clock')}Start a focus timer</button><button class="btn" id="nx">Take the trial ${ic('swords')}</button></div>`;
      $$('.res', body).forEach(a =>
        a.addEventListener('click', () => {
          const x = n.r[+a.dataset.i];
          if (!S.intel[x.url]) {
            S.intel[x.url] = 1;
            S.stats.intel++;
            const b = a.getBoundingClientRect();
            award(10, r.id, { x: b.right - 90, y: b.top });
            SFX.coin();
            questTick('intel');
            a.classList.add('got');
            a.querySelector('.xp').innerHTML = ic('check');
          }
        }),
      );
      $('#nx', body).onclick = () => {
        step = 2;
        draw();
      };
      $('#foc', body).onclick = () => focusTimer();
    } else if (step === 2) {
      body.innerHTML = head() + `<div id="qz"></div>`;
      let qs = n.q.map(q => ({ ...q }));
      const go2 = extra => {
        if (extra) qs = qs.concat(extra);
        quiz($('#qz', body), shuffle(qs), {
          hearts: 3,
          rid: r.id,
          onDone: res => {
            quizRes = res;
            step = 3;
            draw();
          },
        });
      };
      if (mode === 'review' && AI) {
        $('#qz', body).innerHTML = '<p class="muted center">Claude is writing fresh review questions…</p>';
        genQs(n, 3)
          .then(x => go2(x))
          .catch(() => go2());
      } else go2();
    } else {
      const res = quizRes;
      if (!res.pass) {
        body.innerHTML =
          head() +
          `<div class="center">${ic('heart', 'ic" style="width:90px;height:90px;color:var(--lock)')}<h2>Out of hearts</h2><p>No XP lost. Re-read the briefing and try again; the questions come back in a new order.</p><div class="foot" style="justify-content:center"><button class="btn w" id="rb">Back to briefing</button><button class="btn" id="rt">Retry trial</button></div></div>`;
        $('#rb', body).onclick = () => {
          step = 0;
          draw();
        };
        $('#rt', body).onclick = () => {
          step = 2;
          draw();
        };
        return;
      }
      let base = mode === 'review' ? 20 : 40,
        lines = [[mode === 'review' ? 'Review clear' : 'Trial clear', base]];
      if (res.perfect) {
        lines.push(['Flawless bonus', 20]);
        S.stats.perfect++;
        questTick('perfect');
      }
      if (res.maxCombo >= 3) lines.push(['Combo bonus x' + res.maxCombo, res.maxCombo * 3]);
      const tot = lines.reduce((a, b) => a + b[1], 0);
      const { m, why } = mult(r.id);
      if (mode === 'review') {
        const s = S.nodes[n.id];
        s.crowns = Math.min(3, (s.crowns || 1) + 1);
        s.last = Date.now();
        S.stats.reviews++;
        questTick('review');
      } else {
        S.nodes[n.id] = { done: Date.now(), last: Date.now(), crowns: 1, perfect: res.perfect };
        S.stats.missions++;
        questTick('missions');
        setEv('cleared ' + n.t);
      }
      const got = award(tot, r.id, { silent: true });
      SFX.win();
      confetti(180);
      buzz([30, 50, 30]);
      body.innerHTML =
        head() +
        `<div class="center"><div class="burst">${ic('crown', 'ic" style="width:120px;height:120px;color:var(--gold)')}</div><h2>${mode === 'review' ? 'Mastery up!' : 'Mission complete!'}</h2><div class="tally">${lines.map((l, i) => `<div style="animation-delay:${i * 0.15}s"><span>${esc(l[0])}</span><b>+${l[1]}</b></div>`).join('')}${m > 1 ? `<div style="animation-delay:${lines.length * 0.15}s"><span>Multiplier (${esc(why.join(', '))})</span><b>x${m.toFixed(2)}</b></div>` : ''}</div><div class="big-num" id="cnt">+0</div><p class="muted">XP earned</p>${AI && mode !== 'review' ? `<button class="btn w sm" id="bonus">${ic('spark')}Bonus: Claude's challenge question (+25 XP)</button>` : ''}<div class="foot" style="justify-content:center"><button class="btn g" id="cont">Continue</button></div></div>`;
      let k = 0;
      const cn = $('#cnt', body),
        iv = setInterval(() => {
          k = Math.min(got, k + Math.ceil(got / 25));
          cn.textContent = '+' + k;
          SFX.tick();
          if (k >= got) clearInterval(iv);
        }, 40);
      $('#cont', body).onclick = () => {
        p.parentElement._close();
      };
      const bb = $('#bonus', body);
      bb && (bb.onclick = () => bonusQ(r, n, body, () => p.parentElement._close()));
    }
  };
  draw();
  p.parentElement._onClose = () => {};
  const old = p.parentElement._close;
  p.parentElement._close = () => {
    old();
    renderAll();
  };
}
function bonusQ(r, n, body, done) {
  body.innerHTML = `<p class="muted center">Claude is crafting a harder scenario question…</p>`;
  genQs(n, 1, true)
    .then(qs => {
      body.innerHTML = '<div id="qz"></div>';
      quiz($('#qz', body), qs, {
        hearts: 1,
        rid: r.id,
        noRequeue: true,
        onDone: res => {
          if (res.correct) {
            award(25, r.id);
          }
          body.innerHTML = `<div class="center"><h2>${res.correct ? 'Nailed it' : 'Tough one'}</h2><p>${res.correct ? '+25 XP banked.' : 'No XP lost. That one was meant to be hard.'}</p><button class="btn g" id="dn">Continue</button></div>`;
          $('#dn', body).onclick = done;
        },
      });
    })
    .catch(e => {
      body.innerHTML = `<div class="center"><p>Claude couldn't write the question right now.</p><button class="btn g" id="dn">Continue</button></div>`;
      $('#dn', body).onclick = done;
    });
}
