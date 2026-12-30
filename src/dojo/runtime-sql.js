/* SQL: sql.js, compared row by row with the reference query */
let sqlP = null;
function sqlBoot() {
  if (sqlP) return sqlP;
  sqlP = (async () => {
    if (!window.initSqlJs && !(await addScript(PYURL + 'sql-wasm.js')))
      throw new Error('SQL engine failed to load');
    return initSqlJs({ locateFile: f => PYURL + f });
  })();
  sqlP.catch(() => {
    sqlP = null;
  });
  return sqlP;
}
const sqlNorm = v => (typeof v === 'number' && !Number.isInteger(v) ? Math.round(v * 100) / 100 : v);
function sqlExec(SQL, setup, code) {
  const db = new SQL.Database();
  db.exec(setup || '');
  let cols = [],
    rows = [];
  const res = db.exec(code);
  for (const r of res) {
    cols = r.columns;
    rows = r.values.map(x => x.map(sqlNorm));
  }
  return { db, cols, rows };
}
async function sqlRun(req) {
  const SQL = await sqlBoot();
  const out = { cols: [], rows: [], error: null, results: [] };
  let A;
  try {
    A = sqlExec(SQL, req.setup, req.code || '');
    out.cols = A.cols;
    out.rows = A.rows.slice(0, 60);
    out.count = A.rows.length;
  } catch (e) {
    out.error = String(e.message || e);
    return out;
  }
  if (req.sol) {
    let B;
    try {
      B = sqlExec(SQL, req.setup, req.sol);
    } catch (e) {
      out.error = 'solution error: ' + e.message;
      return out;
    }
    const J = x => JSON.stringify(x);
    if (req.chk) {
      const q = db => (db.exec(req.chk)[0] || { values: [] }).values.map(x => x.map(sqlNorm));
      let a, b;
      try {
        a = q(A.db);
        b = q(B.db);
      } catch (e) {
        out.error = String(e.message || e);
        return out;
      }
      const ok = J(a) === J(b);
      out.results.push({
        name: 'database ends up in the right state',
        pass: ok,
        msg: ok
          ? ''
          : `after your statements the check returned ${J(a.slice(0, 5))}; expected ${J(b.slice(0, 5))}`,
      });
    } else {
      const sc = out.cols.length === B.cols.length;
      out.results.push({
        name: '',
        pass: sc,
        msg: sc ? '' : `you returned ${out.cols.length} column(s): ${out.cols.join(', ') || 'none'}`,
      });
      const key = r => J(r.map(String));
      const srt = a => a.map(key).sort();
      const ok = req.ordered ? J(A.rows) === J(B.rows) : J(srt(A.rows)) === J(srt(B.rows));
      out.results.push({
        name: '',
        pass: ok,
        msg: ok ? '' : `you returned ${A.rows.length} row(s); expected first rows: ${J(B.rows.slice(0, 3))}`,
      });
      out.exp = { cols: B.cols, rows: B.rows.slice(0, 60) };
    }
    B.db.close();
  }
  A.db.close();
  return out;
}
