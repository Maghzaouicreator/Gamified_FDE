"""Small builders for Dojo lessons.

Each function returns one "rep" (a dict the lesson engine renders). Lessons are lists of reps,
tracks are lists of lessons. See docs/adding-a-lesson.md.
"""


def learn(h, b, code=None, lang=None, run=False, tip=None, db=None):
    r = {"k": "learn", "h": h, "b": b}
    if code:
        r["code"] = code
    if lang:
        r["lang"] = lang
    if run:
        r["run"] = True
    if tip:
        r["tip"] = tip
    if db:
        r["db"] = db
    return r


def mcq(q, o, a, e, code=None, lang=None, mono=False):
    r = {"k": "mcq", "q": q, "o": o, "a": a, "e": e}
    if code:
        r["code"] = code
    if lang:
        r["lang"] = lang
    if mono:
        r["mono"] = True
    return r


def blank(q, code, bank, ans, e, lang=None):
    r = {"k": "blank", "q": q, "code": code, "bank": bank, "ans": ans, "e": e}
    if lang:
        r["lang"] = lang
    return r


def order(q, lines, e, extra=None, lang=None):
    r = {"k": "order", "q": q, "lines": lines, "e": e}
    if extra:
        r["extra"] = extra
    if lang:
        r["lang"] = lang
    return r


def bug(q, code, line, e, fix=None, lang=None):
    r = {"k": "bug", "q": q, "code": code, "line": line, "e": e}
    if fix:
        r["fix"] = fix
    if lang:
        r["lang"] = lang
    return r


def typ(q, a, e, hint=None, show=None, prompt=None, ph=None, code=None, lang=None):
    r = {"k": "type", "q": q, "a": a, "e": e}
    for k, v in [("hint", hint), ("show", show), ("prompt", prompt), ("ph", ph), ("code", code), ("lang", lang)]:
        if v is not None:
            r[k] = v
    return r


def code(t, q, starter, sol, tests=None, hints=(), e=None, lang=None, **kw):
    r = {"k": "code", "t": t, "q": q, "starter": starter, "sol": sol, "hints": list(hints)}
    if tests is not None:
        r["tests"] = tests
    if e:
        r["e"] = e
    if lang:
        r["lang"] = lang
    r.update(kw)
    return r


def T(c, e, n=None):
    d = {"c": c, "e": e}
    if n:
        d["n"] = n
    return d


def X(x, n):
    return {"x": x, "n": n}


def term(t, q, setup, goals, sol, hints=(), e=None, **kw):
    r = {"k": "term", "t": t, "q": q, "setup": setup, "goals": goals, "sol": sol, "hints": list(hints)}
    if e:
        r["e"] = e
    r.update(kw)
    return r


def G(t, **kw):
    d = {"t": t}
    if "not_" in kw:
        kw["not"] = kw.pop("not_")
    d.update(kw)
    return d


def flash(f, b):
    return {"k": "flash", "f": f, "b": b}


def match(q, pairs, e=None):
    r = {"k": "match", "q": q, "pairs": pairs}
    if e:
        r["e"] = e
    return r


def explain(q, key, to=None):
    r = {"k": "explain", "q": q, "key": key}
    if to:
        r["to"] = to
    return r


def L(id, t, goal, field, reps, node=None, deep=None):
    r = {"id": id, "t": t, "goal": goal, "field": field, "reps": reps}
    if node:
        r["node"] = node
    if deep:
        r["deep"] = deep
    return r
