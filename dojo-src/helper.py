import sys, io, traceback, re

def _conv(x):
    try:
        return x.to_py()
    except Exception:
        return x

def _split_sql(s):
    out, cur, q = [], '', None
    for ch in s:
        if q:
            cur += ch
            if ch == q:
                q = None
            continue
        if ch in "'\"":
            q = ch
            cur += ch
            continue
        if ch == ';':
            if cur.strip():
                out.append(cur)
            cur = ''
            continue
        cur += ch
    if cur.strip() and not all(l.strip().startswith('--') or not l.strip() for l in cur.split('\n')):
        out.append(cur)
    return out

def _norm(v):
    if isinstance(v, float):
        return round(v, 2)
    return v

def _sqlrun(setup, code):
    import sqlite3
    con = sqlite3.connect(':memory:')
    con.executescript(setup or '')
    cols, rows = [], []
    for st in _split_sql(code):
        cur = con.execute(st)
        if cur.description:
            cols = [d[0] for d in cur.description]
            rows = [list(map(_norm, r)) for r in cur.fetchall()]
    con.commit()
    return con, cols, rows

def _sql(req):
    res = {'cols': [], 'rows': [], 'error': None, 'results': []}
    try:
        con, cols, rows = _sqlrun(req.get('setup'), req.get('code') or '')
        res['cols'], res['rows'] = cols, rows[:60]
        res['count'] = len(rows)
    except Exception as e:
        res['error'] = f"{type(e).__name__}: {e}"
        return res
    sol = req.get('sol')
    if sol:
        try:
            con2, c2, r2 = _sqlrun(req.get('setup'), sol)
        except Exception as e:
            res['error'] = 'solution error: ' + str(e)
            return res
        chk = req.get('chk')
        if chk:
            a = [list(map(_norm, r)) for r in con.execute(chk).fetchall()]
            b = [list(map(_norm, r)) for r in con2.execute(chk).fetchall()]
            ok = a == b
            res['results'].append({'name': 'database ends up in the right state', 'pass': ok, 'msg': '' if ok else f'after your statements, {chk!r} returned {a[:5]!r}; expected {b[:5]!r}'})
        else:
            same_cols = len(cols) == len(c2)
            res['results'].append({'name': f'returns {len(c2)} column(s)', 'pass': same_cols, 'msg': '' if same_cols else f'you returned {len(cols)} column(s): {", ".join(cols) or "none"}'})
            if req.get('ordered'):
                ok = rows == r2
            else:
                key = lambda r: [str(x) for x in r]
                ok = sorted(rows, key=key) == sorted(r2, key=key)
            res['results'].append({'name': f'returns the right {len(r2)} row(s)' + (' in the right order' if req.get('ordered') else ''), 'pass': ok, 'msg': '' if ok else f'you returned {len(rows)} row(s); expected first rows: {r2[:3]!r}'})
            res['exp'] = {'cols': c2, 'rows': r2[:60]}
    return res

def _run(req):
    req = _conv(req)
    if req.get('kind') == 'sql':
        return _sql(req)
    out = io.StringIO()
    ns = {'__name__': '__main__'}
    inputs = list(req.get('stdin') or [])
    def _input(p=''):
        out.write(str(p))
        v = inputs.pop(0) if inputs else ''
        out.write(str(v) + '\n')
        return v
    ns['input'] = _input
    old = sys.stdout, sys.stderr
    sys.stdout = sys.stderr = out
    err, line = None, None
    code = req.get('code') or ''
    try:
        exec(compile((req.get('pre') or '') + '\n' + code if req.get('pre') else code, '<your code>', 'exec'), ns)
    except SyntaxError as e:
        err, line = f"SyntaxError: {e.msg}", e.lineno
    except Exception as e:
        tb = [f for f in traceback.extract_tb(e.__traceback__) if f.filename == '<your code>']
        line = tb[-1].lineno if tb else None
        err = f"{type(e).__name__}: {e}"
    finally:
        sys.stdout, sys.stderr = old
    if req.get('pre') and line:
        line -= req['pre'].count('\n') + 1
    printed = out.getvalue()
    results = []
    if err is None:
        for t in req.get('tests') or []:
            name = t.get('n') or t.get('c') or 'check'
            r = {'name': name, 'pass': False, 'msg': ''}
            buf = io.StringIO()
            sys.stdout = buf
            try:
                if 'x' in t:
                    exec(t['x'], ns)
                    r['pass'] = True
                elif 'c' in t:
                    got = eval(t['c'], ns)
                    exp = eval(t['e'], ns)
                    if isinstance(exp, float) and isinstance(got, (int, float)):
                        r['pass'] = abs(got - exp) < 1e-6
                    else:
                        r['pass'] = got == exp
                    if not r['pass']:
                        r['msg'] = f"got {got!r}, expected {exp!r}"
                elif 'out' in t:
                    r['pass'] = printed.strip() == t['out'].strip()
                    if not r['pass']:
                        r['msg'] = 'expected it to print ' + repr(t['out'].strip()) + ', it printed ' + repr(printed.strip()[:200])
                elif 'has' in t:
                    r['pass'] = t['has'] in printed
                    if not r['pass']:
                        r['msg'] = 'expected the output to contain ' + repr(t['has'])
                else:
                    r['pass'] = True
            except AssertionError as e:
                r['msg'] = str(e) or 'assertion failed'
            except Exception as e:
                r['msg'] = f"{type(e).__name__}: {e}"
            finally:
                sys.stdout = old[0]
            results.append(r)
    return {'out': printed[-8000:], 'error': err, 'line': line, 'results': results}
