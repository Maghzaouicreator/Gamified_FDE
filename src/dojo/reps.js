/* rep renderers */
const R = {};
R.learn = (r, el, c) => {
  el.innerHTML = `<h3 class="djh3">${esc(r.h || '')}</h3><div class="djmd">${md(r.b)}</div>${r.code ? `<div class="djcode">${codeBlock(r.code, r.lang || c.track.lang)}${r.run ? `<div class="djrunbar"><button class="btn sm w" id="lrun">${ic('play')} Run it</button><span class="muted sm2t" id="lst"></span></div><pre class="djout" id="lout" hidden></pre>` : ''}</div>` : ''}${r.tip ? `<div class="djtip">${ic('bulb')}<div>${md(r.tip)}</div></div>` : ''}`;
  c.setAct('Continue', () => c.pass());
  const b = $('#lrun', el);
  b &&
    (b.onclick = async () => {
      b.disabled = true;
      $('#lst', el).textContent = pyState !== 'ready' && r.lang !== 'js' ? 'Starting Python…' : 'Running…';
      const res = await runCode({ lang: r.lang || c.track.lang, tests: [], db: r.db }, r.code).catch(e => ({
        error: String(e.message || e),
      }));
      b.disabled = false;
      $('#lst', el).textContent = '';
      const o = $('#lout', el);
      o.hidden = false;
      o.innerHTML = res.cols
        ? tableHTML(res.cols, res.rows, res.count)
        : esc(res.out || '') + (res.error ? `<span class="ar">${esc(res.error)}</span>` : '') ||
          '<span class="muted">(no output)</span>';
    });
};
R.flash = (r, el, c) => {
  el.innerHTML = `<div class="flip" id="fl" tabindex="0"><div class="ff">${md(r.f)}</div><div class="fb2" hidden>${md(r.b)}</div></div><p class="muted center">Say the answer in your head, then flip.</p>`;
  const fl = $('#fl', el);
  const flip = () => {
    $('.fb2', fl).hidden = false;
    fl.classList.add('on');
    foot.innerHTML = '';
    c.foot.innerHTML = `<span class="muted grow">Did you know it?</span><button class="btn w" id="fn">${ic('x')} Not yet</button><button class="btn" id="fy">${ic('check')} Knew it</button>`;
    $('#fn', c.foot).onclick = () => c.grade(false, '');
    $('#fy', c.foot).onclick = () => c.grade(true, '');
  };
  const foot = c.foot;
  fl.onclick = flip;
  fl.onkeydown = e => {
    if (e.key === ' ' || e.key === 'Enter') {
      e.preventDefault();
      flip();
    }
  };
  c.setAct('Flip card', flip);
};
R.mcq = (r, el, c) => {
  const order = shuffle(r.o.map((o, i) => i));
  let sel = null;
  el.innerHTML = `<h3 class="djh3">${md(r.q).replace(/^<p>|<\/p>$/g, '')}</h3>${r.code ? codeBlock(r.code, r.lang || c.track.lang) : ''}<div class="opts djopts">${order.map((i, j) => `<button class="opt" data-i="${i}"><kbd>${j + 1}</kbd><span>${r.mono ? `<code>${esc(r.o[i])}</code>` : md(r.o[i]).replace(/^<p>|<\/p>$/g, '')}</span></button>`).join('')}</div>`;
  const btn = c.setAct('Check', () => check(), false);
  const pick = b => {
    if (el._done) return;
    $$('.opt', el).forEach(x => x.classList.remove('sel'));
    b.classList.add('sel');
    sel = +b.dataset.i;
    btn.disabled = false;
    SFX.tap();
  };
  $$('.opt', el).forEach(b => (b.onclick = () => pick(b)));
  const kh = e => {
    if (!el.isConnected) return removeEventListener('keydown', kh);
    const n = +e.key;
    if (n >= 1 && n <= order.length && !el._done) pick($$('.opt', el)[n - 1]);
    else if (e.key === 'Enter' && sel !== null && !el._done) {
      e.preventDefault();
      check();
    }
  };
  addEventListener('keydown', kh);
  const check = () => {
    el._done = true;
    removeEventListener('keydown', kh);
    const ok = sel === r.a;
    $$('.opt', el).forEach(b => {
      const i = +b.dataset.i;
      b.disabled = true;
      if (i === r.a) b.classList.add('right');
      else if (i === sel) b.classList.add('wrong');
    });
    c.grade(ok, r.e, ok ? '' : 'Answer: ' + esc(r.o[r.a]));
  };
};
R.bug = (r, el, c) => {
  const lines = r.code.split('\n');
  let sel = null;
  el.innerHTML = `<h3 class="djh3">${esc(r.q || 'Tap the line with the bug.')}</h3><div class="buglines">${lines.map((l, i) => `<button class="bl" data-i="${i}"><span class="ln">${i + 1}</span><code>${hl(l, r.lang || c.track.lang) || ' '}</code></button>`).join('')}</div>`;
  const btn = c.setAct(
    'Check',
    () => {
      $$('.bl', el).forEach(b => {
        b.disabled = true;
        const i = +b.dataset.i;
        if (i === r.line) b.classList.add('right');
        else if (i === sel) b.classList.add('wrong');
      });
      const ok = sel === r.line;
      c.grade(ok, r.e, r.fix ? 'Fix: <code>' + esc(r.fix) + '</code>' : '');
    },
    false,
  );
  $$('.bl', el).forEach(
    b =>
      (b.onclick = () => {
        $$('.bl', el).forEach(x => x.classList.remove('sel'));
        b.classList.add('sel');
        sel = +b.dataset.i;
        btn.disabled = false;
        SFX.tap();
      }),
  );
};
R.blank = (r, el, c) => {
  const parts = r.code.split('___');
  const n = parts.length - 1;
  const fill = Array(n).fill(null);
  const bank = shuffle(r.bank.map((t, i) => ({ t, i })));
  const draw = () => {
    el.innerHTML = `<h3 class="djh3">${esc(r.q)}</h3><pre class="dk blankc"><code>${parts.map((p, i) => hl(p, r.lang || c.track.lang) + (i < n ? `<button class="slot ${fill[i] !== null ? 'f' : ''} ${i === fill.indexOf(null) ? 'nx' : ''}" data-s="${i}">${fill[i] !== null ? esc(bank[fill[i]].t) : '&nbsp;'.repeat(4)}</button>` : '')).join('')}</code></pre><div class="bank">${bank.map((b, j) => `<button class="tok" data-j="${j}" ${fill.includes(j) ? 'disabled' : ''}>${esc(b.t)}</button>`).join('')}</div>`;
    $$('.tok', el).forEach(
      b =>
        (b.onclick = () => {
          const k = fill.indexOf(null);
          if (k < 0) return;
          fill[k] = +b.dataset.j;
          SFX.tap();
          draw();
        }),
    );
    $$('.slot', el).forEach(
      b =>
        (b.onclick = () => {
          fill[+b.dataset.s] = null;
          draw();
        }),
    );
    btn.disabled = fill.includes(null);
  };
  const btn = c.setAct(
    'Check',
    () => {
      const got = fill.map(j => bank[j].t);
      const ok = got.every((g, i) => [].concat(r.ans[i]).includes(g));
      $$('.slot', el).forEach((s, i) =>
        s.classList.add([].concat(r.ans[i]).includes(got[i]) ? 'right' : 'wrong'),
      );
      $$('.tok', el).forEach(b => (b.disabled = true));
      c.grade(
        ok,
        r.e,
        ok
          ? ''
          : codeBlock(
              parts.map((p, i) => p + (i < n ? [].concat(r.ans[i])[0] : '')).join(''),
              r.lang || c.track.lang,
            ),
      );
    },
    false,
  );
  draw();
};
R.order = (r, el, c) => {
  const items = shuffle(r.lines.map((t, i) => ({ t, i })).concat((r.extra || []).map(t => ({ t, i: -1 }))));
  const picked = [];
  const need = r.lines.length;
  const draw = () => {
    el.innerHTML = `<h3 class="djh3">${esc(r.q)}</h3><div class="ordout">${picked.map((j, k) => `<button class="ol" data-k="${k}"><span class="ln">${k + 1}</span><code>${hl(items[j].t, r.lang || c.track.lang)}</code></button>`).join('') || '<div class="muted olh">Tap the lines below in the right order.</div>'}</div><div class="ordin">${items.map((it, j) => (picked.includes(j) ? '' : `<button class="ol src" data-j="${j}"><code>${hl(it.t, r.lang || c.track.lang)}</code></button>`)).join('')}</div>`;
    $$('.ol.src', el).forEach(
      b =>
        (b.onclick = () => {
          if (picked.length >= need) return;
          picked.push(+b.dataset.j);
          SFX.tap();
          draw();
        }),
    );
    $$('.ordout .ol', el).forEach(
      b =>
        (b.onclick = () => {
          picked.splice(+b.dataset.k, 1);
          draw();
        }),
    );
    btn.disabled = picked.length !== need;
  };
  const btn = c.setAct(
    'Check',
    () => {
      const ok = picked.every((j, k) => items[j].t === r.lines[k]);
      $$('.ordout .ol', el).forEach((b, k) =>
        b.classList.add(items[picked[k]].t === r.lines[k] ? 'right' : 'wrong'),
      );
      c.grade(ok, r.e, ok ? '' : codeBlock(r.lines.join('\n'), r.lang || c.track.lang));
    },
    false,
  );
  draw();
};
R.type = (r, el, c) => {
  el.innerHTML = `<h3 class="djh3">${md(r.q).replace(/^<p>|<\/p>$/g, '')}</h3>${r.code ? codeBlock(r.code, r.lang || c.track.lang) : ''}<label class="typer"><span class="pr">${r.prompt ?? '$'}</span><input id="tin" autocomplete="off" autocapitalize="off" spellcheck="false" placeholder="${esc(r.ph || 'type the command')}" aria-label="Your answer"></label>${r.hint ? `<button class="hintb" id="th">${ic('bulb')} Hint</button><div class="djtip" id="tht" hidden>${md(r.hint)}</div>` : ''}`;
  const inp = $('#tin', el);
  setTimeout(() => inp.focus(), 80);
  const btn = c.setAct('Check', () => check(), false);
  inp.oninput = () => (btn.disabled = !inp.value.trim());
  inp.onkeydown = e => {
    if (e.key === 'Enter' && inp.value.trim() && !inp.disabled) {
      e.preventDefault();
      check();
    }
  };
  const h = $('#th', el);
  h &&
    (h.onclick = () => {
      $('#tht', el).hidden = false;
      h.remove();
    });
  const norm = s => s.trim().replace(/\s+/g, ' ').replace(/[“”]/g, '"').replace(/[‘’]/g, "'");
  const check = () => {
    inp.disabled = true;
    const v = norm(inp.value);
    const ok = []
      .concat(r.a)
      .some(a =>
        a.startsWith('/') && a.length > 2 && a.endsWith('/')
          ? new RegExp('^' + a.slice(1, -1) + '$', r.cs ? '' : 'i').test(v)
          : norm(a).toLowerCase() === v.toLowerCase(),
      );
    DS().stats.cmd++;
    c.grade(
      ok,
      r.e,
      ok
        ? ''
        : 'One answer: <code>' +
            esc(r.show || [].concat(r.a).find(a => !a.startsWith('/')) || '') +
            '</code>',
    );
  };
};
R.match = (r, el, c) => {
  const L = shuffle(r.pairs.map((p, i) => ({ t: p[0], i }))),
    Rr = shuffle(r.pairs.map((p, i) => ({ t: p[1], i })));
  let a = null,
    ok = 0,
    miss = 0;
  el.innerHTML = `<h3 class="djh3">${esc(r.q || 'Match each pair.')}</h3><div class="mgrid"><div>${L.map(x => `<button class="mt" data-s="l" data-i="${x.i}">${md(x.t).replace(/^<p>|<\/p>$/g, '')}</button>`).join('')}</div><div>${Rr.map(x => `<button class="mt" data-s="r" data-i="${x.i}">${md(x.t).replace(/^<p>|<\/p>$/g, '')}</button>`).join('')}</div></div>`;
  c.foot.innerHTML = '<span class="muted">Tap one on the left, then its partner on the right.</span>';
  $$('.mt', el).forEach(
    b =>
      (b.onclick = () => {
        if (b.disabled) return;
        if (!a || a.dataset.s === b.dataset.s) {
          $$('.mt', el).forEach(x => x.classList.remove('sel'));
          a = b;
          b.classList.add('sel');
          SFX.tap();
          return;
        }
        if (a.dataset.i === b.dataset.i) {
          [a, b].forEach(x => {
            x.classList.remove('sel');
            x.classList.add('right');
            x.disabled = true;
          });
          SFX.coin();
          ok++;
          a = null;
          if (ok === r.pairs.length) c.grade(miss < 2, r.e);
        } else {
          miss++;
          SFX.bad();
          [a, b].forEach(x => {
            x.classList.add('wrong');
            setTimeout(() => x.classList.remove('wrong', 'sel'), 450);
          });
          a = null;
        }
      }),
  );
};
R.explain = (r, el, c) => {
  el.innerHTML = `<h3 class="djh3">${esc(r.q)}</h3><p class="muted">Explain it the way you would to ${esc(r.to || "a client's VP")}. Two to five sentences. ${AI ? 'Claude grades it like a senior FDE.' : 'Then compare with the model answer.'}</p><textarea class="djta" id="xa" rows="6" placeholder="In my own words…"></textarea><div id="xr"></div>`;
  const ta = $('#xa', el);
  const btn = c.setAct(AI ? 'Grade my explanation' : 'Compare', () => go(), false);
  ta.oninput = () => (btn.disabled = ta.value.trim().length < 25);
  const go = async () => {
    btn.disabled = true;
    ta.readOnly = true;
    if (!AI) {
      $('#xr', el).innerHTML =
        `<div class="djtip">${ic('bulb')}<div><b>Model answer</b>${md(r.key)}</div></div>`;
      c.foot.innerHTML = `<span class="muted grow">Did yours cover the same ideas?</span><button class="btn w" id="sn">Mostly not</button><button class="btn" id="sy">Yes</button>`;
      $('#sn', c.foot).onclick = () => c.grade(false, '');
      $('#sy', c.foot).onclick = () => c.grade(true, '');
      return;
    }
    $('#xr', el).innerHTML = '<p class="muted">Claude is reading your answer…</p>';
    try {
      const t = await ask(
        `You are a senior Forward Deployed Engineer grading a trainee. Question: "${r.q}". Key ideas a strong answer covers: ${r.key}\nTrainee answer: """${ta.value.slice(0, 1500)}"""\nReturn JSON only: {"score":0-3,"good":"one sentence on what they got right","missing":"one sentence on the most important gap, or empty","better":"a crisp 2-sentence model answer in plain language"}. Score 2+ means the core idea is right even if wording is loose.`,
        { tier: 'fast' },
      );
      const j = parseJ(t);
      $('#xr', el).innerHTML =
        `<div class="djgrade"><div class="gs">${[0, 1, 2].map(i => `<span class="${i < j.score ? 'on' : ''}">${ic('star')}</span>`).join('')}</div><p><b>Good:</b> ${esc(j.good)}</p>${j.missing ? `<p><b>Missing:</b> ${esc(j.missing)}</p>` : ''}<p class="muted"><b>Model:</b> ${esc(j.better)}</p></div>`;
      c.grade(j.score >= 2, '');
    } catch {
      $('#xr', el).innerHTML =
        `<div class="djtip">${ic('bulb')}<div><b>Model answer</b>${md(r.key)}</div></div>`;
      c.grade(true, 'Claude could not grade this one, so compare with the model answer.');
    }
  };
};
function tableHTML(cols, rows, count) {
  if (!cols || !cols.length) return '<span class="muted">Statement ran. No rows returned.</span>';
  return `<div class="scroll"><table class="rt"><thead><tr>${cols.map(c => `<th>${esc(c)}</th>`).join('')}</tr></thead><tbody>${rows.map(r => `<tr>${r.map(v => `<td class="${typeof v === 'number' ? 'num' : ''}">${v === null ? '<i>NULL</i>' : esc(v)}</td>`).join('')}</tr>`).join('')}</tbody></table></div><small class="muted">${count ?? rows.length} row${(count ?? rows.length) === 1 ? '' : 's'}${count > rows.length ? ' (showing ' + rows.length + ')' : ''}</small>`;
}
const shownTests = (r, lang) => {
  if (lang === 'sql' && !r.tests)
    return r.chk
      ? ['Database ends up in the right state']
      : ['Right number of columns', 'Right rows' + (r.ordered ? ', in the right order' : '')];
  const t = r.tests || [];
  return [...t.filter(x => !x.src && !x.nosrc), ...t.filter(x => x.src || x.nosrc)].map(
    t => t.n || t.c || (t.out !== undefined ? 'prints the expected output' : 'check'),
  );
};
R.code = (r, el, c) => {
  const lang = r.lang || c.track.lang;
  const hints = r.hints || [];
  let hi = 0,
    tries = 0,
    passed = false;
  const legend = c.mode === 'legend';
  el.innerHTML = `<div class="cw"><div class="cbrief"><h3 class="djh3">${esc(r.t || 'Write the code')}</h3><div class="djmd">${md(r.q)}</div>${r.db || lang === 'sql' ? `<details class="schema"><summary>${ic('db')} Tables</summary>${md(DJ.data.schema[r.db || 'helix'])}</details>` : ''}<div class="tests" id="tests">${shownTests(
    r,
    lang,
  )
    .map(n => `<div class="tt"><span class="td"></span>${esc(n)}</div>`)
    .join(
      '',
    )}</div><div class="hintrow">${!legend && hints.length ? `<button class="hintb" id="hb">${ic('bulb')} Hint (${hints.length})</button>` : ''}${!legend && r.sol ? `<button class="hintb" id="sb">${ic('eye')} Solution</button>` : ''}${AI ? `<button class="hintb" id="ab">${ic('brain')} Ask Sensei</button>` : ''}</div><div id="hint"></div></div><div class="cedit"><div class="ebar"><span>${glyph(c.track.icon, 'eg')} ${LANGN[lang] || lang}</span><span class="grow"></span><button class="ebtn" id="rs" title="Reset to starter code">${ic('undo')}</button></div><div class="ed" id="ed"></div><div class="ebar2"><button class="btn sm w" id="run">${ic('play')} Run</button><button class="btn sm" id="sub">${ic('checks')} Run tests</button><span class="muted sm2t" id="rst">${lang === 'py' && pyState !== 'ready' ? 'Python loads on first run (about 15 MB, once)' : 'Ctrl/Cmd + Enter runs tests'}</span></div><div class="cout" id="out"><span class="muted">Output appears here.</span></div></div></div>`;
  const ed = editor($('#ed', el), r.starter || '', lang, () => test());
  $('#rs', el).onclick = () => {
    ed.set(r.starter || '');
    SFX.tap();
  };
  if (lang === 'sql') sqlBoot().catch(() => {});
  else if (lang !== 'js') pyBoot().catch(() => {});
  const status = t => ($('#rst', el).textContent = t);
  const out = $('#out', el);
  const show = (res, isTest) => {
    let h = '';
    if (res.cols) h += tableHTML(res.cols, res.rows, res.count);
    else if (res.out) h += `<pre class="po">${esc(res.out)}</pre>`;
    if (res.error) {
      h += `<pre class="pe">${esc(res.error)}${res.line ? `\n  (line ${res.line})` : ''}</pre>`;
      if (AI) h += `<button class="hintb" id="xe">${ic('brain')} Explain this error</button>`;
    }
    if (!h) h = '<span class="muted">(ran with no output)</span>';
    if (res.ai)
      h =
        `<div class="ainote">${ic('brain')} Python could not start on this device, so Claude checked your code by reading it instead of running it.</div>` +
        h;
    if (res.error && /load|timed out|worker|download/i.test(res.error) && !res.ai)
      h += `<button class="hintb" id="pyre">${ic('undo')} Retry loading Python</button>`;
    if (isTest && res.exp && !res.pass)
      h += `<details class="exp"><summary>Expected result</summary>${tableHTML(res.exp.cols, res.exp.rows)}</details>`;
    out.innerHTML = h;
    ed.mark(res.line);
    const pr = $('#pyre', out);
    pr &&
      (pr.onclick = () => {
        DJ.pyRetry();
        exec(false);
      });
    const xe = $('#xe', out);
    xe &&
      (xe.onclick = () =>
        aiPanel(
          `My ${LANGN[lang]} code:\n\`\`\`\n${ed.get()}\n\`\`\`\nError:\n${res.error}\nExplain what this error means and how to fix it, without writing the full solution. Two short paragraphs.`,
          'Error explained',
        ));
    const rows = $$('.tt', el);
    (res.results || []).forEach((t, i) => {
      const row = rows[i];
      if (!row) return;
      row.className = 'tt ' + (t.pass ? 'ok' : 'no');
      row.querySelector('.td').innerHTML = ic(t.pass ? 'check' : 'x');
      let m = row.querySelector('.tm');
      if (!m) {
        m = document.createElement('small');
        m.className = 'tm';
        row.appendChild(m);
      }
      m.textContent = t.pass ? '' : t.msg || '';
    });
  };
  const exec = async isTest => {
    const b1 = $('#run', el),
      b2 = $('#sub', el);
    b1.disabled = b2.disabled = true;
    status(
      lang === 'py' && pyState !== 'ready'
        ? 'Starting Python in your browser (first time takes a moment)…'
        : 'Running…',
    );
    let res;
    try {
      const rr = { ...r, lang };
      res = await runCode(isTest ? rr : { ...rr, tests: [] }, ed.get());
    } catch (e) {
      res = {
        error: 'Could not load ' + (lang === 'sql' ? 'the SQL engine' : 'Python') + ': ' + (e.message || e),
        results: [],
      };
    }
    b1.disabled = b2.disabled = false;
    status(
      isTest
        ? res.pass
          ? 'All tests pass'
          : `${(res.results || []).filter(t => t.pass).length}/${(res.results || []).length} tests pass`
        : 'Ran',
    );
    show(res, isTest);
    return res;
  };
  const test = async () => {
    if (passed) return;
    tries++;
    const res = await exec(true);
    if (res.pass) {
      passed = true;
      SFX.ok();
      confetti(60, innerWidth / 2, innerHeight / 2);
      const first = tries === 1;
      foot();
      if (first) floatTxt('First try!', innerWidth / 2 - 50, innerHeight / 2, 'var(--ok)');
    } else {
      SFX.bad();
      buzz(25);
    }
  };
  const foot = () => {
    c.foot.className = 'djf good';
    c.foot.innerHTML = `<div class="fbm">${ic('check', 'fbi')}<div><b>${tries === 1 ? 'All green on the first run.' : 'All tests pass.'}</b>${r.e ? `<div class="fbe">${md(r.e)}</div>` : ''}</div></div>${AI ? `<button class="btn w sm" id="rv">${ic('brain')} Code review</button>` : ''}<button class="btn" id="djgo">Continue ${ic('play')}</button>`;
    $('#djgo', c.foot).onclick = () => c.pass();
    const rv = $('#rv', c.foot);
    rv &&
      (rv.onclick = () =>
        aiPanel(
          `Review this ${LANGN[lang]} solution like a senior Forward Deployed Engineer reviewing a teammate's PR at a client site.\nTask: ${r.q}\n\`\`\`\n${ed.get()}\n\`\`\`\nGive: one thing done well, the single most valuable improvement (show a short snippet), and a 1-10 "would I ship this to the client" score. Under 140 words.`,
          'Code review',
        ));
  };
  $('#run', el).onclick = () => exec(false);
  $('#sub', el).onclick = test;
  c.foot.innerHTML = `<span class="muted grow">Pass every test to continue.${legend ? ' Legend mode: no hints.' : ''}</span><button class="btn w sm" id="skip">Skip for now</button>`;
  $('#skip', c.foot).onclick = () => {
    c.grade(false, 'Skipped. It comes back at the end of the lesson.');
  };
  const hb = $('#hb', el);
  hb &&
    (hb.onclick = () => {
      $('#hint', el).insertAdjacentHTML(
        'beforeend',
        `<div class="djtip">${ic('bulb')}<div>${md(hints[hi])}</div></div>`,
      );
      hi++;
      if (hi >= hints.length) hb.remove();
      else hb.innerHTML = `${ic('bulb')} Next hint (${hints.length - hi})`;
    });
  const sb = $('#sb', el);
  sb &&
    (sb.onclick = () => {
      $('#hint', el).insertAdjacentHTML(
        'beforeend',
        `<div class="djtip sol"><div><b>Reference solution</b> (type it yourself, don't paste: the typing is the learning)${codeBlock(r.sol, lang)}</div></div>`,
      );
      sb.remove();
    });
  const ab = $('#ab', el);
  ab &&
    (ab.onclick = () =>
      aiPanel(
        `I'm learning ${LANGN[lang]}. Task: ${r.q}\nMy code so far:\n\`\`\`\n${ed.get()}\n\`\`\`\nGive me a Socratic nudge: one question that leads me to the next step, plus one small hint. Do not give the full solution.`,
        'Sensei',
      ));
};
function aiPanel(prompt, title) {
  const p = layer(
    `${closeBtn}<div class="mh" style="--rc:#A88BF7"><small>Powered by Claude</small><h2>${esc(title)}</h2></div><div class="djmd" id="aip"><p class="muted">Thinking…</p></div>`,
  );
  let acc = '';
  ask(prompt, {
    onText: t => {
      acc = t;
      $('#aip', p).innerHTML = md(acc);
    },
  })
    .then(t => {
      $('#aip', p).innerHTML = md(t || acc);
    })
    .catch(() => {
      $('#aip', p).innerHTML = '<p>Claude is not reachable right now. Try the hints instead.</p>';
    });
}
