/* Run a code rep: pick the runtime, or fall back to Claude */
/* Fallback when a runtime cannot start on this device: Claude reads the code and grades it */
async function aiCheck(rep, code) {
  const lang = rep.lang;
  const tests = (rep.tests || []).filter(t => !t.src && !t.nosrc);
  const spec =
    lang === 'sql'
      ? `Database (SQLite):\n${DJ.data.sql[rep.db || 'helix'].slice(0, 14000)}\nReference query: ${rep.sol}\n${rep.chk ? `After the statements, this check query must return the same rows for both: ${rep.chk}` : `The student's query must return the same rows${rep.ordered ? ' in the same order' : ''} as the reference.`}\nReturn JSON {"results":[{"pass":bool,"msg":"short reason if failing"}]} with ${rep.chk ? 1 : 2} entries: ${rep.chk ? 'state matches' : 'same number of columns, same rows'}.`
      : `Tests, in order:\n${tests.map((t, i) => `${i + 1}. ${t.c ? `${t.c} == ${t.e}` : t.out !== undefined ? `prints exactly: ${t.out}` : t.x ? `runs without raising:\n${t.x}` : 'check'}`).join('\n')}\nReturn JSON {"out":"what the code prints when run, or empty","error":"the exception it raises at module level, or empty","results":[{"pass":bool,"msg":"short reason if failing"}]} with one entry per test, in order.`;
  const txt = await ask(
    `You are a strict ${LANGN[lang]} interpreter and test runner. Execute this student code mentally, exactly as CPython 3.12${lang === 'sql' ? ' (sqlite3)' : ''} would, and grade it. Be precise about edge cases; do not be lenient.\nTask: ${rep.q}\nStudent code:\n\`\`\`\n${code}\n\`\`\`\n${spec}\nJSON only.`,
    { tier: 'default' },
  );
  const j = parseJ(txt);
  return {
    out: j.out || '',
    error: j.error || null,
    results: (j.results || []).map(r => ({ name: '', pass: !!r.pass, msg: r.msg || '' })),
    ai: true,
  };
}
async function runCode(rep, code) {
  if (rep.lang !== 'js' && rep.lang !== 'ts' && pyState === 'fail' && AI && (rep.tests || rep.sol))
    return finishRun(rep, code, await aiCheck(rep, code));
  try {
    return finishRun(rep, code, await runCore(rep, code));
  } catch (e) {
    if (rep.lang !== 'js' && AI && (rep.tests || rep.sol) && rep.k)
      return finishRun(rep, code, await aiCheck(rep, code));
    throw e;
  }
}
/* Add the source-text checks and decide pass or fail. Shared by real runs and Claude's checks. */
function finishRun(rep, code, r) {
  r.results = r.results || [];
  if (!r.error)
    for (const t of rep.tests || []) {
      if (t.src) r.results.push({ name: t.n, pass: new RegExp(t.src, 'm').test(code), msg: t.m || '' });
      if (t.nosrc) r.results.push({ name: t.n, pass: !new RegExp(t.nosrc, 'm').test(code), msg: t.m || '' });
    }
  r.pass = !r.error && r.results.length > 0 && r.results.every(x => x.pass);
  if (r.pass) DS().stats.pass++;
  return r;
}

async function runCore(rep, code) {
  DS().stats.run++;
  if (rep.lang === 'js' || rep.lang === 'ts') return jsRun(code, rep.tests);
  if (rep.lang === 'sql')
    return sqlRun({
      setup: rep.setup || DJ.data.sql[rep.db || 'helix'],
      code,
      sol: rep.sol,
      ordered: rep.ordered,
      chk: rep.chk,
    });
  return pyRun({
    code,
    pre: rep.pre,
    tests: (rep.tests || []).filter(t => !t.src && !t.nosrc),
    stdin: rep.stdin,
  });
}
