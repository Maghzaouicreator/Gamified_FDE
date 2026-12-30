"""Checks the curriculum: every rep is well formed and every Python solution passes its own tests."""

import importlib.util
import re
import sys
import unittest
from collections import Counter
from pathlib import Path

ROOT = Path(__file__).resolve().parent.parent
sys.path.insert(0, str(ROOT))

from content import campaign, dojo  # noqa: E402

spec = importlib.util.spec_from_file_location("grader", ROOT / "src/dojo/grader.py")
grader = importlib.util.module_from_spec(spec)
spec.loader.exec_module(grader)

DOJO = dojo.build()
CAMPAIGN = campaign.build()


def reps():
    """Yield (id, language, rep) for every lesson rep and incident step."""
    for track in DOJO["tracks"]:
        groups = [(lesson["id"], lesson["reps"]) for lesson in track["lessons"]]
        groups.append((f"{track['id']}-boss", track["boss"]["steps"]))
        for group, items in groups:
            for i, rep in enumerate(items):
                yield f"{group}#{i}", rep.get("lang", track["lang"]), rep


def passes(rep, code):
    tests = rep["tests"]
    runnable = [t for t in tests if "src" not in t and "nosrc" not in t]
    result = grader._run({"code": code, "pre": rep.get("pre"), "tests": runnable})
    if result["error"]:
        return False, result["error"]
    failed = [r for r in result["results"] if not r["pass"]]
    failed += [t for t in tests if "src" in t and not re.search(t["src"], code, re.M)]
    return not failed, failed


class Campaign(unittest.TestCase):
    def test_shape(self):
        nodes = [n for r in CAMPAIGN["regions"] for n in r["nodes"]]
        self.assertEqual(len(CAMPAIGN["regions"]), 14)
        self.assertEqual(len(nodes), len({n["id"] for n in nodes}))
        for node in nodes:
            with self.subTest(node["id"]):
                self.assertTrue(node["d"])
                self.assertTrue(node["q"])
                for q in node["q"]:
                    self.assertEqual(len(set(q["o"])), 4)
                    self.assertIn(q["a"], range(4))
                for link in node["r"]:
                    self.assertRegex(link["url"], r"^https?://")

    def test_dojo_lessons_point_at_real_missions(self):
        ids = {n["id"] for r in CAMPAIGN["regions"] for n in r["nodes"]}
        for track in DOJO["tracks"]:
            for lesson in track["lessons"]:
                node = lesson.get("node", [])
                self.assertLessEqual(set([node] if isinstance(node, str) else node), ids, lesson["id"])


class Reps(unittest.TestCase):
    def test_answers_exist(self):
        for rep_id, _, rep in reps():
            with self.subTest(rep_id):
                kind = rep["k"]
                if kind == "mcq":
                    self.assertIn(rep["a"], range(len(rep["o"])))
                elif kind == "bug":
                    self.assertIn(rep["line"], range(len(rep["code"].split("\n"))))
                elif kind == "blank":
                    self.assertEqual(rep["code"].count("___"), len(rep["ans"]))
                    first = Counter(a if isinstance(a, str) else a[0] for a in rep["ans"])
                    self.assertFalse(first - Counter(rep["bank"]), "the word bank is missing an answer")
                elif kind == "type":
                    answers = [rep["a"]] if isinstance(rep["a"], str) else rep["a"]
                    readable = rep.get("show") or any(not a.startswith("/") for a in answers)
                    self.assertTrue(readable, "needs a plain answer to show after a miss")
                elif kind == "term":
                    self.assertTrue(rep["goals"] and rep["sol"])

    def test_python_solutions(self):
        count = 0
        for rep_id, lang, rep in reps():
            if rep["k"] == "code" and lang == "py":
                count += 1
                with self.subTest(rep_id):
                    ok, why = passes(rep, rep["sol"])
                    self.assertTrue(ok, why)
                    self.assertFalse(passes(rep, rep["starter"])[0], "the starter code already passes")
        self.assertGreater(count, 30)


if __name__ == "__main__":
    unittest.main()
