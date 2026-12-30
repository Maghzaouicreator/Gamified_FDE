"""Runs a student's Python inside Pyodide and grades it against the rep's tests."""

import io
import sys
import traceback


def _conv(x):
    try:
        return x.to_py()
    except Exception:
        return x


def _run(req):
    req = _conv(req)
    out = io.StringIO()
    ns = {"__name__": "__main__"}
    inputs = list(req.get("stdin") or [])

    def _input(p=""):
        out.write(str(p))
        v = inputs.pop(0) if inputs else ""
        out.write(str(v) + "\n")
        return v

    ns["input"] = _input
    old = sys.stdout, sys.stderr
    sys.stdout = sys.stderr = out
    err, line = None, None
    code = req.get("code") or ""
    try:
        exec(compile((req.get("pre") or "") + "\n" + code if req.get("pre") else code, "<your code>", "exec"), ns)
    except SyntaxError as e:
        err, line = f"SyntaxError: {e.msg}", e.lineno
    except Exception as e:
        tb = [f for f in traceback.extract_tb(e.__traceback__) if f.filename == "<your code>"]
        line = tb[-1].lineno if tb else None
        err = f"{type(e).__name__}: {e}"
    finally:
        sys.stdout, sys.stderr = old
    if req.get("pre") and line:
        line -= req["pre"].count("\n") + 1
    printed = out.getvalue()
    results = []
    if err is None:
        for t in req.get("tests") or []:
            name = t.get("n") or t.get("c") or "check"
            r = {"name": name, "pass": False, "msg": ""}
            buf = io.StringIO()
            sys.stdout = buf
            try:
                if "x" in t:
                    exec(t["x"], ns)
                    r["pass"] = True
                elif "c" in t:
                    got = eval(t["c"], ns)
                    exp = eval(t["e"], ns)
                    if isinstance(exp, float) and isinstance(got, (int, float)):
                        r["pass"] = abs(got - exp) < 1e-6
                    else:
                        r["pass"] = got == exp
                    if not r["pass"]:
                        r["msg"] = f"got {got!r}, expected {exp!r}"
                elif "out" in t:
                    r["pass"] = printed.strip() == t["out"].strip()
                    if not r["pass"]:
                        r["msg"] = (
                            "expected it to print "
                            + repr(t["out"].strip())
                            + ", it printed "
                            + repr(printed.strip()[:200])
                        )
                elif "has" in t:
                    r["pass"] = t["has"] in printed
                    if not r["pass"]:
                        r["msg"] = "expected the output to contain " + repr(t["has"])
                else:
                    r["pass"] = True
            except AssertionError as e:
                r["msg"] = str(e) or "assertion failed"
            except Exception as e:
                r["msg"] = f"{type(e).__name__}: {e}"
            finally:
                sys.stdout = old[0]
            results.append(r)
    return {"out": printed[-8000:], "error": err, "line": line, "results": results}
