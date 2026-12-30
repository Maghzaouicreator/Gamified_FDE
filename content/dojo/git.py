"""Git track."""

from .dsl import G, L, explain, flash, learn, match, mcq, order, term, typ

API_PY = 'from fastapi import FastAPI\n\napp = FastAPI()\n\n@app.get("/health")\ndef health():\n    return {"status": "ok"}\n'


def repo(commits, at="main", dirty=None, remote=None, cwd="~/acme-api", extra=None):
    s = {"cwd": cwd, "git": {"commits": commits, "at": at}}
    if dirty:
        s["git"]["dirty"] = dirty
    if remote:
        s["git"]["remote"] = remote
    if extra:
        s.update(extra)
    return s


BASE = {"app.py": API_PY, "README.md": "# acme-api\nInternal API for Acme Bank's claims pilot.\n"}
GIT = dict(
    id="git",
    name="Git",
    icon="d-git",
    color="#F97316",
    lang="sh",
    nodes=["git--github"],
    blurb="Snapshots, branches, merges, conflicts, remotes and undo, practised in a live Git simulator that behaves like the real thing, down to the conflict markers.",
    why="You will work in the client's repos, under their branch rules, beside their engineers. Fumbling Git in front of the customer's team burns credibility faster than anything else.",
    deeper=[
        ["Learn Git Branching (interactive)", "https://learngitbranching.js.org/", "practice"],
        ["Pro Git book (free)", "https://git-scm.com/book/en/v2", "book"],
        ["Oh Shit, Git!?! (undo recipes)", "https://ohshitgit.com/", "docs"],
        ["Git courses on Udemy", "https://www.udemy.com/courses/search/?q=git%20github", "course"],
        ["GitHub Skills (hands-on)", "https://skills.github.com/", "practice"],
    ],
    lessons=[
        L(
            "git1",
            "Snapshots: init, add, commit",
            "Turn a folder into a repo and record your first snapshot.",
            "You get a zip of the client's scripts that has never been in version control. Before touching anything, you snapshot it.",
            [
                learn(
                    "Three places your code lives",
                    'Git keeps your code in three places:\n- the **working tree**, the files you edit\n- the **staging area** (also called the index), what goes into the next snapshot\n- the **repository**, the snapshots, called commits\n\n`git add` copies changes into staging, and `git commit -m "why"` records a snapshot. `git status` tells you what is where; run it constantly.',
                    'git init                 # start tracking this folder\ngit status               # what changed, what is staged\ngit add app.py           # stage one file (or: git add .)\ngit commit -m "Add health endpoint"\ngit log --oneline        # history, newest first',
                    lang="sh",
                ),
                term(
                    "Snapshot the client's code",
                    "Acme sent their API as a zip. Put it under version control before you change a single line.",
                    {"cwd": "~/acme-api", "fs": {"~/acme-api/" + k: v for k, v in BASE.items()}},
                    [
                        G("Turn the folder into a Git repository", ran="^git init"),
                        G("Stage both files", git={"staged": "README.md"}),
                        G("Commit with a message", git={"commits": 1}),
                        G("Confirm the working tree is clean", ran="^git status", git={"clean": True}),
                        G("Look at the history", ran="^git log"),
                    ],
                    [
                        "git init",
                        "git add .",
                        'git commit -m "Initial import from Acme"',
                        "git status",
                        "git log --oneline",
                    ],
                    [
                        "`git init`, then `git add .` stages everything.",
                        'Commit with `git commit -m "Initial import"`.',
                        "Run `git status` once the commit is in.",
                    ],
                ),
                mcq(
                    "What does `git add app.py` actually do?",
                    [
                        "Copies the current version of app.py into the staging area",
                        "Commits app.py",
                        "Uploads app.py to GitHub",
                        "Starts tracking every file",
                    ],
                    0,
                    "Staging lets you build the commit you want: just the fix, not the debug prints next to it.",
                ),
                order(
                    "The everyday loop, in order.",
                    ["edit files", "git status", "git add <files>", 'git commit -m "why"', "git log --oneline"],
                    "Look, stage, commit, verify.",
                    lang="sh",
                ),
                typ(
                    "Commit what is staged with the message `Add health check`.",
                    ["/git commit -m [\"']Add health check[\"']/"],
                    'Write messages in the imperative ("Add", "Fix", "Remove"), and say why when it is not obvious.',
                    show='git commit -m "Add health check"',
                ),
                flash(
                    "What does `git status` tell you?",
                    "Your branch, what is staged, what is modified but unstaged, and which files are untracked.",
                ),
            ],
        ),
        L(
            "git2",
            "Status, diff and restore",
            "See exactly what changed and throw away what you didn't mean.",
            "You were debugging at the client's site and left print statements in three files. Diff shows you exactly what to keep and what to throw away.",
            [
                learn(
                    "Look before you commit",
                    "`git diff` shows unstaged changes and `git diff --staged` shows what will be committed. Lines starting with `+` are added and `-` are removed.\n\n`git restore file` throws away unstaged edits and `git restore --staged file` unstages them.",
                    "git diff                   # working tree vs staging\ngit diff --staged          # staging vs last commit\ngit restore app.py         # discard my edits to app.py\ngit restore --staged a.py  # unstage, keep the edits",
                    lang="sh",
                ),
                term(
                    "Clean up after debugging",
                    "You left a debug change in `app.py` and wrote useful notes in `notes.md`. Keep the notes, drop the debug change.",
                    repo(
                        [{"m": "Initial import", "fs": BASE}],
                        dirty={
                            "app.py": API_PY.replace(
                                "def health():\n", 'def health():\n    print("DEBUG hit health")  # TODO remove\n'
                            ),
                            "notes.md": "# Acme notes\n- SSO via Okta\n- staging DB is read-only\n",
                        },
                    ),
                    [
                        G("See what changed", ran="^git status"),
                        G("Inspect the exact edits to tracked files", ran="^git diff$"),
                        G("Throw away the debug change in app.py", file="~/acme-api/app.py", not_="DEBUG"),
                        G("Commit notes.md", git={"tree": {"notes.md": "Okta"}, "commits": 2}),
                    ],
                    [
                        "git status",
                        "git diff",
                        "git restore app.py",
                        "git add notes.md",
                        'git commit -m "Add client notes"',
                    ],
                    [
                        "`git diff` shows edits to files Git already tracks.",
                        "`git restore app.py` reverts it to the last commit.",
                        "Stage only the notes: `git add notes.md`.",
                    ],
                ),
                mcq(
                    "`git diff` shows nothing but `git status` lists a modified file. Why?",
                    [
                        "The change is already staged; use `git diff --staged`",
                        "Git is broken",
                        "The file is ignored",
                        "You need to commit first",
                    ],
                    0,
                    "Plain `git diff` compares the working tree to staging. Once a change is staged, `--staged` shows it.",
                ),
                match(
                    "Match the command to what it does.",
                    [
                        ["`git restore f`", "discard unstaged edits"],
                        ["`git restore --staged f`", "unstage, keep the edits"],
                        ["`git diff --staged`", "preview the next commit"],
                        ["`git add -p`", "stage chunk by chunk"],
                    ],
                ),
                typ(
                    "Discard your unstaged edits to `config.py`.",
                    ["git restore config.py", "git checkout -- config.py", "git checkout config.py"],
                    "`restore` is the modern, clearer command.",
                    show="git restore config.py",
                ),
            ],
        ),
        L(
            "git3",
            "Branches",
            "Work in isolation and switch contexts safely.",
            "The client asks for a hotfix while you are halfway through a feature. Branches let you park one and fix the other cleanly.",
            [
                learn(
                    "A branch is a movable label",
                    "A branch is just a pointer to a commit, and `HEAD` is where you are. `git switch -c name` creates a branch and moves onto it. Commits on it don't touch main until you merge.",
                    "git switch -c feature/retry   # create + move\ngit branch                    # list, * = current\ngit switch main               # go back\ngit log --oneline --all       # every branch's commits",
                    lang="sh",
                ),
                term(
                    "Build on a branch",
                    "Add retry logic without touching main.",
                    repo([{"m": "Initial import", "fs": BASE}]),
                    [
                        G(
                            "Create and switch to `feature/retry`",
                            git={"branch": "feature/retry", "on": "feature/retry"},
                        ),
                        G(
                            "Create `retry.py` containing `MAX_RETRIES = 3`",
                            file="~/acme-api/retry.py",
                            has="MAX_RETRIES\\s*=\\s*3",
                        ),
                        G("Commit it on the branch", git={"msg": ".", "commits": 2, "on": "feature/retry"}),
                        G(
                            "Switch back to main and notice retry.py is gone",
                            git={"on": "main", "branch": "feature/retry", "commits": 1},
                            nofile="~/acme-api/retry.py",
                            ran="^git (switch|checkout) main",
                        ),
                        G("See both branches in the log", ran="git log.*--all"),
                    ],
                    [
                        "git switch -c feature/retry",
                        'echo "MAX_RETRIES = 3" > retry.py',
                        "git add retry.py",
                        'git commit -m "Add retry config"',
                        "git switch main",
                        "git log --oneline --all",
                    ],
                    [
                        "`git switch -c feature/retry`",
                        'Create the file with `echo "MAX_RETRIES = 3" > retry.py`, or use the Files panel.',
                        "After `git switch main`, `ls` shows that retry.py only exists on the branch.",
                    ],
                ),
                mcq(
                    "You switch from `feature/retry` back to `main`. What happens to `retry.py`, committed only on the branch?",
                    [
                        "It disappears from the folder until you switch back",
                        "It stays in the folder",
                        "It is deleted forever",
                        "Git refuses to switch",
                    ],
                    0,
                    "Switching rewrites your working tree to match the branch. Nothing is lost; it lives in the branch's commits.",
                ),
                typ(
                    "Create and switch to a new branch called `fix/timeout`.",
                    ["git switch -c fix/timeout", "git checkout -b fix/timeout"],
                    "Prefix branch names by type: feature/, fix/, chore/.",
                    show="git switch -c fix/timeout",
                ),
                flash("What is HEAD?", "A pointer to what you have checked out, usually the current branch."),
            ],
        ),
        L(
            "git4",
            "Merging and conflicts",
            "Merge branches and resolve conflicts without panic.",
            "Two people changed the same config line at the client. You resolve it calmly, on screen, while their engineers watch.",
            [
                learn(
                    "Reading conflict markers",
                    "If both branches changed the same lines, Git stops and writes both versions into the file:\n```sh\n<<<<<<< HEAD\nTIMEOUT = 15          # yours (the branch you are on)\n=======\nTIMEOUT = 30          # theirs (the branch you are merging)\n>>>>>>> feature/timeout\n```\nEdit the file into the final version, delete the markers, then `git add` the file and `git commit`.",
                    tip="If it goes sideways, `git merge --abort` puts you back to before the merge.",
                ),
                term(
                    "Resolve a real conflict",
                    "Main lowered the timeout to 15, and `feature/timeout` raised it to 30 because the client's mainframe is slow. The client confirmed that 30 is right. Merge, keeping 30 and the retries line.",
                    repo(
                        [
                            {"m": "Initial import", "fs": {**BASE, "config.py": "TIMEOUT = 10\nRETRIES = 3\n"}},
                            {
                                "branch": "feature/timeout",
                                "m": "Raise timeout for mainframe calls",
                                "fs": {"config.py": "TIMEOUT = 30\nRETRIES = 3\n"},
                            },
                            {
                                "branch": "main",
                                "m": "Tighten default timeout",
                                "fs": {"config.py": "TIMEOUT = 15\nRETRIES = 3\n"},
                            },
                        ]
                    ),
                    [
                        G("Merge `feature/timeout` into main", typed="^git merge feature/timeout"),
                        G(
                            "Resolve config.py: `TIMEOUT = 30`, keep `RETRIES = 3`, no markers",
                            file="~/acme-api/config.py",
                            has="^TIMEOUT = 30$[\\s\\S]*RETRIES = 3",
                            not_="<<<<<<<|>>>>>>>|=======",
                        ),
                        G(
                            "Finish the merge with a merge commit",
                            git={"mergeCommit": True, "noConflict": True, "tree": {"config.py": "TIMEOUT = 30"}},
                        ),
                    ],
                    [
                        "git merge feature/timeout",
                        'echo "TIMEOUT = 30" > config.py',
                        'echo "RETRIES = 3" >> config.py',
                        "git add config.py",
                        'git commit -m "Merge feature/timeout"',
                    ],
                    [
                        "Run `git merge feature/timeout` and read the CONFLICT line.",
                        "Open config.py in the Files panel (or `cat` it), keep `TIMEOUT = 30` and `RETRIES = 3`, and delete the marker lines.",
                        'Then `git add config.py` and `git commit -m "Merge feature/timeout"`.',
                    ],
                    e="That is the whole skill: read both sides, decide with the client, edit, add, commit.",
                ),
                mcq(
                    "In a conflict block, which part is the branch you are currently on?",
                    [
                        "Between `<<<<<<< HEAD` and `=======`",
                        "Between `=======` and `>>>>>>>`",
                        "Neither",
                        "Both are the incoming branch",
                    ],
                    0,
                    "HEAD is you. The part after ======= is the branch being merged in.",
                ),
                mcq(
                    "When does Git fast-forward instead of making a merge commit?",
                    [
                        "When main has no new commits since the branch was created",
                        "Always",
                        "When there are conflicts",
                        "Never by default",
                    ],
                    0,
                    "If main has not moved, Git just slides the main pointer forward to the branch tip.",
                ),
                order(
                    "Resolving a conflict, in order.",
                    [
                        "git merge feature/x",
                        "open the file and pick the final version",
                        "delete the conflict markers",
                        "git add the-file",
                        "git commit",
                    ],
                    "Edit, mark it resolved with add, then commit.",
                    lang="sh",
                ),
            ],
            node="git--github",
        ),
        L(
            "git5",
            "Remotes, push and pull requests",
            "Publish branches and work through PRs.",
            "At the client, nothing reaches main without a pull request, a review and green CI. Your PRs are also how their team judges you.",
            [
                learn(
                    "origin and the PR loop",
                    "`origin` is the shared copy, on GitHub, GitLab or Azure DevOps. Push a branch with `git push -u origin feature/x` and open a pull request. A reviewer comments, CI runs tests, you push fixes to the same branch, and it gets merged (often squashed).\n\nKeep PRs small: one idea each, with a description that says why.",
                    "git remote -v\ngit switch -c feature/sso\n# …work, commit…\ngit push -u origin feature/sso\n# open the PR in the browser, link the ticket",
                    lang="sh",
                ),
                term(
                    "Ship a branch for review",
                    "Add an SSO config stub on a branch and publish it so Acme's lead can review it.",
                    repo([{"m": "Initial import", "fs": BASE}], remote="git@github.com:acme-bank/acme-api.git"),
                    [
                        G("Check where origin points", ran="^git remote -v"),
                        G("Create `feature/sso`", git={"branch": "feature/sso"}),
                        G("Commit a file `sso.py` on it", git={"on": "feature/sso", "tree": {"sso.py": "."}}),
                        G(
                            "Push it and set the upstream",
                            git={"pushed": "feature/sso"},
                            ran="git push.*(-u|--set-upstream)",
                        ),
                    ],
                    [
                        "git remote -v",
                        "git switch -c feature/sso",
                        'echo "OKTA_ISSUER = None  # set per env" > sso.py',
                        "git add sso.py",
                        'git commit -m "Add SSO config stub"',
                        "git push -u origin feature/sso",
                    ],
                    ["`git remote -v` lists the remotes.", "After committing: `git push -u origin feature/sso`."],
                ),
                mcq(
                    "Your PR has 2,400 changed lines across 40 files. What is the reviewer most likely to do?",
                    [
                        "Skim it and approve with a weaker review, or stall",
                        "Review every line carefully",
                        "Merge it immediately",
                        "Ask you to add more",
                    ],
                    0,
                    "Big PRs get rubber-stamped or ignored. Small PRs get real reviews and merge fast, which is what you want at a client.",
                ),
                explain(
                    "A client engineer asks why you insist on small PRs. What do you say?",
                    "Small PRs are reviewed properly, catch bugs earlier, are easy to revert, merge faster with fewer conflicts, and keep the client's team able to follow and own the code.",
                ),
                typ(
                    "Push your current branch `fix/timeout` to origin and set its upstream.",
                    ["git push -u origin fix/timeout", "git push --set-upstream origin fix/timeout"],
                    "After the first push, a plain `git push` is enough.",
                    show="git push -u origin fix/timeout",
                ),
            ],
        ),
        L(
            "git6",
            "Undo safely",
            "Fix mistakes without rewriting shared history.",
            "You pushed a commit that broke auth in the shared staging branch. The fix must not rewrite history that eight other people have pulled.",
            [
                learn(
                    "Reset rewrites, revert adds",
                    "`git revert <commit>` creates a **new** commit that undoes an old one, which is safe on shared branches. `git reset` moves your branch pointer back, which is fine for local commits that were never pushed:\n- `--soft` keeps the changes staged\n- `--mixed` (the default) keeps them unstaged\n- `--hard` discards them\n\n`git commit --amend` fixes the last commit, but only before you push.",
                    'git revert a1b2c3d          # safe undo for pushed work\ngit reset --soft HEAD~1      # undo last local commit, keep changes staged\ngit commit --amend -m "Better message"',
                    lang="sh",
                ),
                term(
                    "Revert the breaking commit",
                    "The last pushed commit removed the auth check. Undo it without rewriting history.",
                    repo(
                        [
                            {
                                "m": "Initial import",
                                "fs": {
                                    **BASE,
                                    "auth.py": 'def check(user):\n    return user.get("role") == "adjuster"\n',
                                },
                            },
                            {"m": "Add claims endpoint", "fs": {"claims.py": "CLAIMS = []\n"}},
                            {
                                "m": "Temporarily disable auth for demo",
                                "fs": {"auth.py": "def check(user):\n    return True\n"},
                            },
                        ],
                        remote="git@github.com:acme-bank/acme-api.git",
                    ),
                    [
                        G("Find the bad commit in the log", ran="^git log"),
                        G(
                            "Revert it with a new commit",
                            git={"headIs": "^Revert", "tree": {"auth.py": "adjuster", "claims.py": "."}},
                        ),
                        G("Push the fix", git={"pushed": "main"}, ran="^git push"),
                    ],
                    ["git log --oneline", "git revert HEAD", "git push origin main"],
                    [
                        "`git log --oneline` shows hashes.",
                        "`git revert HEAD` (or the hash) undoes the last commit with a new commit.",
                    ],
                    e="History still shows the mistake and the fix. That is a feature: auditors and teammates can see what happened.",
                ),
                term(
                    "Undo a local commit, keep the work",
                    "You committed too early, with a half-done file and a bad message. It was never pushed. Undo the commit but keep the changes staged.",
                    repo(
                        [
                            {"m": "Initial import", "fs": BASE},
                            {"m": "wip", "fs": {"export.py": "def export():\n    pass\n"}},
                        ]
                    ),
                    [
                        G(
                            "Undo the last commit, keeping the changes staged",
                            git={"count": 1, "staged": "export.py"},
                            ran="git reset --soft",
                        ),
                        G(
                            "Recommit with a real message",
                            git={"count": 2, "lastNot": "^wip$", "tree": {"export.py": "."}},
                        ),
                    ],
                    ["git reset --soft HEAD~1", 'git commit -m "Add export skeleton"'],
                    ["`git reset --soft HEAD~1` moves main back one commit and leaves the changes staged."],
                ),
                match(
                    "Which undo for which situation?",
                    [
                        ["Pushed, shared branch", "`git revert <sha>`"],
                        ["Last local commit, keep work", "`git reset --soft HEAD~1`"],
                        ["Typo in last unpushed message", "`git commit --amend`"],
                        ["Throw away local edits to a file", "`git restore <file>`"],
                    ],
                ),
                mcq(
                    "Why never `git reset --hard` plus force-push on a shared branch?",
                    [
                        "It rewrites history others have pulled, which breaks their clones and can lose work",
                        "It is slow",
                        "It needs admin rights",
                        "It deletes the remote",
                    ],
                    0,
                    "Shared history is append-only by convention. Use revert.",
                ),
            ],
        ),
        L(
            "git7",
            "Secrets and .gitignore",
            "Keep keys and junk out of history, and know what to do when they get in.",
            "Someone committed `.env` with the client's production API key. What you do in the next ten minutes decides whether this becomes a security incident.",
            [
                learn(
                    "Ignore first, rotate always",
                    "`.gitignore` lists what Git should never track, such as `.env`, `__pycache__/` and `.venv/`. If a file is already committed, ignoring it is not enough: `git rm --cached .env` stops tracking it but keeps your local copy.\n\nThe key is still in history, so **rotate it**. Treat any secret that reached a remote as leaked.",
                    "# .gitignore\n.env\n__pycache__/\n.venv/\n*.log",
                    lang="sh",
                ),
                term(
                    "Get the secret out",
                    "`.env` (with the Acme API key) and `__pycache__/` were committed. Stop tracking both, ignore them for good, and keep your local `.env` working.",
                    repo(
                        [
                            {
                                "m": "Initial import",
                                "fs": {
                                    **BASE,
                                    ".env": "ACME_API_KEY=sk_live_9f8e7d6c5b4a\n",
                                    "__pycache__/app.cpython-312.pyc": "binary",
                                },
                            }
                        ]
                    ),
                    [
                        G("Create a .gitignore that ignores `.env`", file="~/acme-api/.gitignore", has="^\\.env$"),
                        G("…and `__pycache__/`", file="~/acme-api/.gitignore", has="^__pycache__/?$"),
                        G(
                            "Stop tracking .env without deleting your local copy",
                            file="~/acme-api/.env",
                            git={"untracked": ".env"},
                        ),
                        G(
                            "Commit the cleanup (no .env, no pycache in the latest snapshot)",
                            git={"tree": {".env": None, "__pycache__/app.cpython-312.pyc": None, ".gitignore": ".env"}},
                        ),
                        G("Check the working tree is clean", ran="^git status", git={"clean": True}),
                    ],
                    [
                        'echo ".env" > .gitignore',
                        'echo "__pycache__/" >> .gitignore',
                        "git rm --cached .env",
                        "git rm -r --cached __pycache__",
                        "git add .gitignore",
                        'git commit -m "Stop tracking secrets and build files"',
                        "git status",
                    ],
                    [
                        "Write .gitignore with two lines: `.env` and `__pycache__/`.",
                        "`git rm --cached .env` and `git rm -r --cached __pycache__`.",
                        "Add .gitignore, then commit.",
                    ],
                    e="Next step in real life: rotate that key today. It is still in the earlier commit.",
                ),
                mcq(
                    "You removed a leaked key from the repo and pushed. What is still mandatory?",
                    [
                        "Rotate (revoke and reissue) the key",
                        "Nothing: it is gone",
                        "Delete the GitHub repo",
                        "Rename the file",
                    ],
                    0,
                    "The old commit still contains it, as may every clone, CI log and fork. Rotation is the only real fix.",
                ),
                flash(
                    "`git rm --cached file` does what?",
                    "Removes the file from Git's tracking (the index) but leaves it on disk.",
                ),
            ],
        ),
    ],
    boss=dict(
        t="Hotfix on a live customer repo",
        client="Acme Bank · Priya Nair, Engineering Manager",
        who="Priya Nair",
        time=600,
        xp=320,
        brief="Production billing is charging 15% tax instead of 5%. Branch off, fix it, merge, tag a release and push. Acme's deploy pipeline only ships tagged commits on main.",
        open="we are overcharging customers RIGHT NOW. tax should be 5%. can you hotfix and tag 1.4.1?",
        pings=[
            [60, "Priya Nair", "compliance is asking for an ETA"],
            [240, "Priya Nair", "reminder: the pipeline only deploys tags on main"],
            [480, "Priya Nair", "2 minutes, then I have to escalate"],
        ],
        steps=[
            term(
                "Ship the hotfix",
                "Fix `billing.py` on a hotfix branch, merge to main, tag `v1.4.1`, push main and the tag.",
                repo(
                    [
                        {
                            "m": "Initial import",
                            "fs": {
                                **BASE,
                                "billing.py": "TAX_RATE = 0.15\n\ndef total(amount):\n    return round(amount * (1 + TAX_RATE), 2)\n",
                            },
                        },
                        {"m": "Release 1.4.0", "fs": {"CHANGELOG.md": "## 1.4.0\n- claims export\n"}},
                    ],
                    remote="git@github.com:acme-bank/acme-api.git",
                ),
                [
                    G("Create `hotfix/tax-rate`", git={"branch": "hotfix/tax-rate"}),
                    G(
                        "Fix TAX_RATE to 0.05 and commit on the hotfix branch",
                        git={"tree": {"billing.py": "TAX_RATE = 0\\.05"}, "on": "hotfix/tax-rate"},
                    ),
                    G(
                        "Merge into main",
                        git={"on": "main", "merged": "hotfix/tax-rate", "tree": {"billing.py": "TAX_RATE = 0\\.05"}},
                    ),
                    G("Tag the release `v1.4.1`", git={"tag": "v1.4.1"}),
                    G("Push main and the tag", git={"pushed": "main"}, ran="git push.*(--tags|v1\\.4\\.1)"),
                ],
                [
                    "git switch -c hotfix/tax-rate",
                    'echo "TAX_RATE = 0.05" > billing.py',
                    'echo "" >> billing.py',
                    'echo "def total(amount):" >> billing.py',
                    'echo "    return round(amount * (1 + TAX_RATE), 2)" >> billing.py',
                    'git commit -am "Fix tax rate to 5%"',
                    "git switch main",
                    "git merge hotfix/tax-rate",
                    "git tag v1.4.1",
                    "git push origin main",
                    "git push origin v1.4.1",
                ],
                [
                    "Edit billing.py in the Files panel and change only the rate.",
                    '`git commit -am "Fix tax rate"` stages tracked files and commits.',
                    "`git switch main && git merge hotfix/tax-rate`, then `git tag v1.4.1`.",
                    "Push both: `git push origin main` and `git push origin v1.4.1` (or `--tags`).",
                ],
            )
        ],
    ),
)
