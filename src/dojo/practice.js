/* kata of the day + AI infinite practice */
function kataPool() {
  const out = [];
  for (const t of DJ.data.tracks)
    if (t.lang !== 'sh')
      t.lessons.forEach(l =>
        l.reps.forEach(r => {
          if (r.k === 'code' && DS().l[l.id]) out.push({ r, t, l });
        }),
      );
  return out;
}
function startKata() {
  const pool = kataPool();
  if (!pool.length) return toast('Clear any Python, SQL or JavaScript lesson to unlock katas.', 'lock');
  const pick = pool[dayN() % pool.length];
  const d = DS();
  runLesson(
    pick.t,
    { id: 'kata', t: 'Kata: ' + (pick.r.t || pick.l.t), reps: [{ ...pick.r, hints: [] }] },
    {
      mode: 'kata',
      xp: d.kata.d === todayD() ? 20 : 60,
      sub: 'Kata of the day · no hints',
      brief: `<div class="djbrief">${glyph('d-kata', 'djbig')}<small>Kata of the day</small><h2>${esc(pick.r.t || pick.l.t)}</h2><p class="lead">A rep you already cleared, rebuilt from memory with no hints. Rebuilding it cold is what makes it stick.</p><div class="mix"><span class="pill">${ic('flame')} Kata streak: ${d.kata.streak || 0}</span><span class="pill">+${d.kata.d === todayD() ? 20 : 60} XP</span></div></div>`,
    },
  );
}
async function aiKata(t) {
  if (!AI) return toast('Claude is not available here.');
  const d = DS();
  const cleared = t.lessons.filter(l => d.l[l.id]).map(l => l.t);
  const topics = (cleared.length ? cleared : [t.lessons[0].t]).join(', ');
  const lvl = Math.min(3, 1 + Math.floor(cleared.length / 3));
  const p = layer(
    `${closeBtn}<div class="mh" style="--rc:${t.color}"><small>Infinite practice · ${esc(t.name)}</small><h2>Claude is writing you a fresh exercise</h2></div><p class="muted" id="akst">Writing the task, the tests and a reference solution, then running the tests against the solution to prove they're fair…</p>`,
  );
  const lang = t.lang;
  const sys =
    lang === 'sql'
      ? `Use only these SQLite tables:\n${DJ.data.schema.helix}\nReturn JSON {"t":"short title","q":"task in 2-4 sentences, set at an enterprise client","sol":"the reference SQL query","ordered":true|false}`
      : `Return JSON {"t":"short title","q":"task in 2-4 sentences, set at an enterprise client; name the function and its exact signature","starter":"starter code with the function signature and a docstring/comment, body to fill","tests":[{"c":"call expression","e":"expected value expression"}] (4-6 tests incl. an edge case),"sol":"reference solution","hints":["nudge","stronger hint"]}`;
  for (let attempt = 0; attempt < 2 && p.isConnected; attempt++) {
    try {
      const txt = await ask(
        `Write one ${LANGN[lang]} practice exercise for a Forward Deployed Engineer trainee. Topics they've covered: ${topics}. Difficulty ${lvl}/3. Make it realistic FDE work (messy client data, API payloads, logs, reports). ${lang === 'py' ? 'Pure Python standard library only, no I/O, no input().' : lang === 'js' ? 'Plain modern JavaScript, no imports, no DOM.' : ''}\n${sys}\nJSON only.`,
        { tier: 'default' },
      );
      const j = parseJ(txt);
      const rep = {
        k: 'code',
        lang,
        t: j.t,
        q: j.q,
        starter: j.starter || '-- your query\n',
        tests: j.tests,
        sol: j.sol,
        hints: j.hints || [],
        ordered: j.ordered,
      };
      if (!p.isConnected) return;
      $('#akst', p).textContent = 'Verifying the tests against the reference solution…';
      const v = await runCode(rep, j.sol);
      if (lang === 'sql' ? v.error : !v.pass) throw new Error('unverified');
      p.parentElement._close();
      d.ai = (d.ai || 0) + 1;
      save();
      runLesson(
        t,
        { id: 'ai', t: j.t, reps: [rep] },
        { mode: 'kata', xp: 45, sub: 'Infinite practice · written by Claude, verified by running it' },
      );
      return;
    } catch (e) {}
  }
  if (p.isConnected)
    $('#akst', p).textContent =
      'Claude could not produce a verified exercise this time. Try again in a moment.';
}
function sandbox(t) {
  const setup = DJ.data.sandbox[t.id] || DJ.data.sandbox.sh;
  runLesson(
    t,
    {
      id: 'sandbox',
      t: 'Sandbox',
      reps: [
        {
          k: 'term',
          t: 'Free play',
          q: 'No objectives, no score. Break things. Everything resets when you close this.',
          goals: [],
          setup,
          motd: 'Sandbox. Try anything. help lists the commands.',
        },
      ],
    },
    { mode: 'kata', xp: 0, sub: t.name + ' · Sandbox' },
  );
}
