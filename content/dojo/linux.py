"""Linux and Bash track."""

import random

from .dsl import G, L, blank, flash, learn, match, mcq, term, typ


def mklog():
    r = random.Random(3)
    eps = ["/v1/orders", "/v1/claims", "/v1/payments", "/v1/users", "/health"]
    lines, err = [], {}
    for i in range(160):
        ep = r.choice(eps)
        lvl = "INFO"
        code_ = 200
        if ep == "/v1/payments" and r.random() < 0.35:
            lvl, code_ = "ERROR", 502
        elif ep == "/v1/claims" and r.random() < 0.1:
            lvl, code_ = "ERROR", 500
        elif r.random() < 0.08:
            lvl, code_ = "WARN", 429
        if lvl == "ERROR":
            err[ep] = err.get(ep, 0) + 1
        lines.append(
            f"2026-12-06T09:{i // 60:02d}:{i % 60:02d}Z {lvl} {r.choice(['GET', 'POST'])} {ep} {code_} {r.randint(8, 900)}ms"
        )
    return "\n".join(lines) + "\n", sum(err.values()), max(err, key=err.get)


LOG, NERR, TOPERR = mklog()
ORDERS_CSV = (
    "order_id,customer,amount\n"
    + "\n".join(
        f"{1000 + i},{['atlas', 'orion', 'kestrel', 'maple', 'delta', 'atlas', 'orion'][i % 7]},{(i * 37) % 500 + 20}"
        for i in range(40)
    )
    + "\n"
)
SH = dict(
    id="sh",
    name="Linux & Bash",
    icon="d-sh",
    color="#22C55E",
    lang="sh",
    nodes=["linux-skills"],
    blurb="Navigate servers, tear through logs with pipes, fix permissions, kill runaway processes and rescue a full disk, all in a live shell.",
    why="Client environments are locked-down Linux boxes you reach over SSH, often with no GUI and no Docker. The terminal is where you diagnose, fix and prove things.",
    deeper=[
        ["The Missing Semester of Your CS Education (MIT)", "https://missing.csail.mit.edu/", "course"],
        ["OverTheWire: Bandit (learn by hacking)", "https://overthewire.org/wargames/bandit/", "practice"],
        ["Linux Journey", "https://linuxjourney.com/", "docs"],
        [
            "Linux command line courses on Udemy",
            "https://www.udemy.com/courses/search/?q=linux%20command%20line",
            "course",
        ],
        ["explainshell: paste any command", "https://explainshell.com/", "docs"],
    ],
    lessons=[
        L(
            "sh1",
            "Find your way around",
            "Know where you are and move anywhere.",
            "You SSH into the client's jump box. Within five seconds you need to know where you are and where the logs live.",
            [
                learn(
                    "Paths are addresses",
                    "`pwd` prints where you are and `ls` lists what is here (`ls -la` includes hidden files and details). `cd dir` moves.\n\n`/` is the root, `~` is home, `..` is the parent and `.` is here. An **absolute** path starts with `/`; a **relative** one starts from where you are.",
                    "pwd                 # /home/fde\nls -la              # list everything, with details\ncd projects/helix   # relative\ncd /var/log         # absolute\ncd ..               # up one\ncd                  # home",
                    lang="sh",
                ),
                term(
                    "Orientation",
                    "Find your way to the Helix logs and back.",
                    {
                        "fs": {
                            "~/projects/helix/README.md": "# helix\n",
                            "~/projects/helix/logs/app.log": LOG,
                            "~/projects/helix/src/main.py": 'print("hi")\n',
                            "~/.bashrc": "export EDITOR=nano\n",
                        }
                    },
                    [
                        G("Print where you are", ran="^pwd$"),
                        G("List everything in home, hidden files included", ran="^ls -(la|al|a)"),
                        G("Go to `~/projects/helix/logs`", cwd="~/projects/helix/logs"),
                        G("Go up one level", cwd="~/projects/helix"),
                        G("Jump straight home", cwd="~", ran="^cd( ~)?$"),
                    ],
                    ["pwd", "ls -la", "cd projects/helix/logs", "cd ..", "cd"],
                    [
                        "`ls -la` shows dotfiles like .bashrc.",
                        "Use `cd ..` to go up one level, and plain `cd` to go home. Tab completes paths.",
                    ],
                ),
                mcq(
                    "You are in `/home/fde/projects`. What does `cd ../..` do?",
                    ["Moves to `/home`", "Moves to `/`", "Moves to `/home/fde`", "Error"],
                    0,
                    "Each `..` goes up one level: projects → fde → home.",
                ),
                typ(
                    "Go up one directory.",
                    ["cd .."],
                    "Combine with Tab completion and you rarely type a full path.",
                    prompt="$",
                ),
                flash(
                    "Absolute vs relative path?",
                    "Absolute starts at `/` and works from anywhere. Relative starts from the current directory.",
                ),
            ],
        ),
        L(
            "sh2",
            "Create, copy, move, delete",
            "Shape the filesystem without fear.",
            "Setting up a deployment folder on a client server: config directories, backups and renamed files, done by hand at 11pm.",
            [
                learn(
                    "Five verbs",
                    '`mkdir -p a/b/c` creates nested directories, `touch f` creates an empty file, `cp src dst` copies (`-r` for folders), `mv` moves or renames, and `rm` deletes (`-r` for folders).\n\n`echo "text" > f` writes a file and `>>` appends to it. There is no trash can: `rm` is final.',
                    'mkdir -p deploy/config\necho "ENV=staging" > deploy/config/app.env\ncp deploy/config/app.env deploy/config/app.env.bak\nmv deploy/config/app.env.bak backups/\nrm -r old_release',
                    lang="sh",
                    tip="Before any `rm -r`, run `ls` on the same path.",
                ),
                term(
                    "Lay out a deployment",
                    "Set up the release folder for tonight's deploy.",
                    {"fs": {"~/release.tar.gz": "binary", "~/old_release/run.sh": "echo old\n"}},
                    [
                        G("Create `~/deploy/config` in one command", dir="~/deploy/config", ran="mkdir -p"),
                        G(
                            "Write `ENV=production` into `~/deploy/config/app.env`",
                            file="~/deploy/config/app.env",
                            has="ENV=production",
                        ),
                        G(
                            "Make a backup copy named `app.env.bak` next to it",
                            file="~/deploy/config/app.env.bak",
                            has="ENV=production",
                        ),
                        G(
                            "Move `release.tar.gz` into `~/deploy`",
                            file="~/deploy/release.tar.gz",
                            nofile="~/release.tar.gz",
                        ),
                        G("Delete the `old_release` folder", ran="rm -r[f]? (~/)?old_release"),
                    ],
                    [
                        "mkdir -p deploy/config",
                        'echo "ENV=production" > deploy/config/app.env',
                        "cp deploy/config/app.env deploy/config/app.env.bak",
                        "mv release.tar.gz deploy/",
                        "rm -r old_release",
                    ],
                    [
                        "`mkdir -p deploy/config` creates both levels.",
                        '`echo "ENV=production" > deploy/config/app.env`',
                        "`rm -r old_release` removes a folder.",
                    ],
                ),
                mcq(
                    '`echo "x" > notes.txt` when notes.txt already has 200 lines…',
                    ["Replaces the whole file with one line", "Appends a line", "Errors", "Asks first"],
                    0,
                    "`>` truncates the file, and `>>` appends. Mixing them up is a classic way to destroy a config.",
                ),
                typ(
                    "Copy the folder `config` to `config_backup`, including everything inside.",
                    ["cp -r config config_backup", "cp -R config config_backup", "cp -a config config_backup"],
                    "`-r` (recursive) is required for directories.",
                    prompt="$",
                ),
            ],
        ),
        L(
            "sh3",
            "Read logs like a pro",
            "Slice huge logs with head, tail, grep and pipes.",
            'The client says "the API is flaky". Five minutes with grep and a pipeline turns that into "payments returns 502s, here are the counts".',
            [
                learn(
                    "Pipes chain small tools",
                    '`head`/`tail -n 20` show the start or end, `grep PATTERN file` keeps matching lines (`-c` counts, `-i` ignores case, `-v` inverts), and `wc -l` counts lines.\n\n`|` feeds one command\'s output into the next. `cut -d" " -f4` takes the 4th space-separated field, and `sort | uniq -c | sort -rn` ranks anything.',
                    'tail -n 20 app.log\ngrep -c ERROR app.log\ngrep ERROR app.log | cut -d" " -f4 | sort | uniq -c | sort -rn',
                    lang="sh",
                ),
                term(
                    "Find the flaky endpoint",
                    "Lines look like `2026-12-06T09:00:01Z ERROR POST /v1/payments 502 311ms`. Find out what is failing.",
                    {"cwd": "~/logs", "fs": {"~/logs/app.log": LOG}},
                    [
                        G("Look at the last 20 lines", ran="^tail (-n ?20|-20) app\\.log"),
                        G("Count the ERROR lines", ran="grep -c ERROR|grep ERROR.*\\| ?wc -l", out=f"^\\s*{NERR}\\s*$"),
                        G("Rank endpoints by error count", out=f"^\\s*\\d+ {TOPERR}", ran="uniq -c"),
                        G("Count how many requests hit /health in total", out="^\\s*\\d+\\s*$", ran="grep.*health"),
                    ],
                    [
                        "tail -n 20 app.log",
                        "grep -c ERROR app.log",
                        'grep ERROR app.log | cut -d" " -f4 | sort | uniq -c | sort -rn',
                        "grep -c /health app.log",
                    ],
                    [
                        "`grep -c ERROR app.log` counts matching lines.",
                        'The path is field 4: `grep ERROR app.log | cut -d" " -f4 | sort | uniq -c | sort -rn`.',
                    ],
                ),
                mcq(
                    "What does `|` do?",
                    [
                        "Sends one command's output into the next command's input",
                        "Runs both commands in parallel",
                        "Writes to a file",
                        "Ends the command",
                    ],
                    0,
                    "This is the Unix idea: small tools that each do one thing, glued together.",
                ),
                typ(
                    "Count the lines in `app.log`.",
                    ["wc -l app.log", "wc -l < app.log", "cat app.log | wc -l"],
                    "Quick sanity check before you trust any grep count.",
                    prompt="$",
                ),
                blank(
                    "Show only the lines that are NOT INFO.",
                    "grep ___ ___ app.log",
                    ["-v", "-c", "INFO", "ERROR"],
                    ["-v", "INFO"],
                    "`-v` inverts the match.",
                    lang="sh",
                ),
                flash("Recipe: rank the values of field 4", '`cut -d" " -f4 | sort | uniq -c | sort -rn`'),
            ],
        ),
        L(
            "sh4",
            "Permissions and scripts",
            "Read rwx, make scripts executable, automate.",
            'The deploy script the client gave you fails with "Permission denied". You fix it in one command, then write your own.',
            [
                learn(
                    "rwx for user, group and others",
                    "`ls -l` shows something like `-rwxr-xr--`: the owner can read, write and execute, the group can read and execute, and others can only read. In numbers r=4, w=2, x=1, so `chmod 755` means rwx r-x r-x. `chmod +x script.sh` makes it executable, and `./script.sh` runs it.\n\nScripts start with a shebang: `#!/usr/bin/env bash`.",
                    '#!/usr/bin/env bash\nset -euo pipefail          # stop on errors and unset vars\necho "Deploying $1"\ncp app.env /etc/helix/\nsystemctl restart helix',
                    lang="sh",
                ),
                term(
                    "Run and write scripts",
                    "The client's `deploy.sh` won't run. Fix that, then write your own `backup.sh` that copies `app.env` into `backups/`.",
                    {
                        "cwd": "~/ops",
                        "fs": {
                            "~/ops/deploy.sh": '#!/usr/bin/env bash\necho "Deploy OK: helix v2.3"\n',
                            "~/ops/app.env": "ENV=production\nDB_HOST=10.0.4.12\n",
                        },
                        "dirs": ["~/ops/backups"],
                    },
                    [
                        G("Try to run `./deploy.sh` and read the error", typed="^\\./deploy\\.sh"),
                        G("Make it executable", exec="~/ops/deploy.sh"),
                        G("Run it successfully", ran="^\\./deploy\\.sh", out="Deploy OK"),
                        G(
                            "Create `backup.sh` that copies app.env into backups/",
                            file="~/ops/backup.sh",
                            has="cp .*app\\.env.*backups",
                        ),
                        G("Make it executable and run it", file="~/ops/backups/app.env", exec="~/ops/backup.sh"),
                    ],
                    [
                        "./deploy.sh",
                        "chmod +x deploy.sh",
                        "./deploy.sh",
                        'echo "#!/usr/bin/env bash" > backup.sh',
                        'echo "cp app.env backups/" >> backup.sh',
                        "chmod +x backup.sh",
                        "./backup.sh",
                    ],
                    [
                        "`chmod +x deploy.sh`",
                        'Write the script with the Files panel (+ New file), or `echo "cp app.env backups/" >> backup.sh`.',
                        "`chmod +x backup.sh && ./backup.sh`",
                    ],
                ),
                mcq(
                    "What does `chmod 640 secrets.env` allow?",
                    [
                        "Owner read+write, group read, others nothing",
                        "Everyone read",
                        "Owner execute only",
                        "Group write",
                    ],
                    0,
                    "6 = 4+2 (rw), 4 = r, 0 = nothing. That is a good default for secrets files.",
                ),
                match("Match the permission digit.", [["7", "rwx"], ["6", "rw-"], ["5", "r-x"], ["4", "r--"]]),
            ],
            node="linux-skills",
        ),
        L(
            "sh5",
            "Processes, ports and env vars",
            "See what is running, who holds a port, and configure via the environment.",
            '"Port 8000 already in use" and "the box is at 100% CPU" are the two most common things you will fix on a client server.',
            [
                learn(
                    "What is running?",
                    "`ps aux` lists processes with their PIDs, `top` shows the CPU hogs live, and `kill PID` asks a process to stop (`kill -9` forces it). `lsof -i :8000` or `ss -ltnp` shows who holds a port.\n\nEnvironment variables configure programs without code changes: `export API_URL=…`, then read it with `$API_URL`.",
                    "ps aux | grep python\nlsof -i :8000\nkill 4182\nexport HELIX_ENV=staging\necho $HELIX_ENV",
                    lang="sh",
                ),
                term(
                    "Free the box",
                    "A runaway export is eating the CPU and an old API is squatting on port 8000. Clean up and configure the new service.",
                    {
                        "procs": [
                            {"pid": 311, "cmd": "nginx: master process /usr/sbin/nginx", "cpu": 0.1},
                            {"pid": 1207, "cmd": "uvicorn old_api:app --port 8000", "port": 8000, "cpu": 0.4},
                            {"pid": 2281, "cmd": "python3 export_all.py --no-limit", "cpu": 99.2, "mem": 41.0},
                            {"pid": 3001, "cmd": "sshd: fde@pts/0", "cpu": 0.0},
                        ]
                    },
                    [
                        G("List the processes", ran="^(ps|top)"),
                        G("Find out what holds port 8000", ran="lsof -i ?:8000|ss -|netstat"),
                        G("Kill the runaway export", noproc="export_all"),
                        G("Kill the old API on 8000", noproc="old_api"),
                        G("Set `HELIX_ENV=production` for this shell", env=["HELIX_ENV", "production"]),
                        G("Print it to confirm", out="^production$"),
                    ],
                    [
                        "ps aux",
                        "lsof -i :8000",
                        "kill 2281",
                        "kill 1207",
                        "export HELIX_ENV=production",
                        "echo $HELIX_ENV",
                    ],
                    [
                        "`ps aux` shows PIDs and CPU%.",
                        "`lsof -i :8000` names the process on that port.",
                        "`kill <pid>` for each one.",
                    ],
                ),
                mcq(
                    "`kill 4182` did nothing and the process is still alive. What next?",
                    [
                        "`kill -9 4182`, after checking it is safe to force",
                        "Reboot the server",
                        "`rm 4182`",
                        "Wait a day",
                    ],
                    0,
                    "Plain kill sends SIGTERM (please stop). -9 sends SIGKILL, which cannot be ignored but skips cleanup.",
                ),
                typ(
                    "Show which process is listening on port 5432.",
                    [
                        "lsof -i :5432",
                        "lsof -i:5432",
                        "ss -ltnp | grep 5432",
                        "sudo lsof -i :5432",
                        "netstat -tlnp | grep 5432",
                    ],
                    'Port conflicts are the number one cause of "it won\'t start".',
                    prompt="$",
                ),
            ],
        ),
        L(
            "sh6",
            "Find and wrangle text",
            "Locate files and get answers out of CSVs from the shell.",
            'Before pandas is even installed, you can answer "how many distinct customers are in this export?" from the shell in one line.',
            [
                learn(
                    "find, cut, sort, uniq",
                    '`find dir -name "*.csv"` locates files and `find . -size +100M` finds big ones. `grep -rn TODO src/` searches a whole tree with line numbers. For CSVs, use `cut -d, -f2` for column 2 and `sort | uniq | wc -l` to count distinct values.',
                    'find ~/data -name "*.csv"\ngrep -rn "TODO" src/\ncut -d, -f2 orders.csv | tail -n +2 | sort | uniq | wc -l',
                    lang="sh",
                ),
                term(
                    "Answer from the shell",
                    "The client dropped exports into `~/data` and code into `~/src`.",
                    {
                        "fs": {
                            "~/data/2026-11/orders.csv": ORDERS_CSV,
                            "~/data/2026-11/readme.txt": "monthly export\n",
                            "~/data/2026-10/orders.csv": ORDERS_CSV,
                            "~/src/sync.py": "def sync():\n    # TODO handle pagination\n    pass\n",
                            "~/src/util.py": "def f():\n    return 1  # TODO rename\n",
                        }
                    },
                    [
                        G("Find every CSV under ~/data", ran="find .*-name [\"']?\\*\\.csv"),
                        G("How many distinct customers are in November's orders.csv?", out="^\\s*5\\s*$"),
                        G(
                            "List every TODO in ~/src with line numbers",
                            ran="grep -r?n?r?n? .*TODO",
                            out="sync\\.py:\\d+",
                        ),
                    ],
                    [
                        'find ~/data -name "*.csv"',
                        "cut -d, -f2 data/2026-11/orders.csv | tail -n +2 | sort | uniq | wc -l",
                        "grep -rn TODO src",
                    ],
                    [
                        '`find ~/data -name "*.csv"`',
                        "Column 2 without the header: `cut -d, -f2 file | tail -n +2 | sort | uniq | wc -l`.",
                        "`grep -rn TODO src`",
                    ],
                ),
                mcq(
                    "Why `sort` before `uniq`?",
                    [
                        "uniq only collapses adjacent duplicates",
                        "uniq needs alphabetical input to run",
                        "sort removes duplicates itself",
                        "It is just style",
                    ],
                    0,
                    "`sort -u` does both in one step.",
                ),
                flash("Find files bigger than 1 GB under /var", "`find /var -size +1G`"),
            ],
        ),
        L(
            "sh7",
            "Remote servers and SSH",
            "Connect, copy files and keep sessions alive.",
            "Most client infrastructure is reached through a bastion over SSH, with keys rather than passwords, and long jobs have to survive your laptop sleeping.",
            [
                learn(
                    "Keys, not passwords",
                    "`ssh-keygen -t ed25519` makes a key pair. Give the **public** key (`.pub`) to the client and never share the private one.\n\n`ssh -i ~/.ssh/key user@host` connects, `scp file user@host:/path` copies a file over, and `~/.ssh/config` stores host aliases. Run long jobs inside `tmux` so they survive a dropped connection.",
                    "# ~/.ssh/config\nHost helix-bastion\n  HostName 52.14.8.201\n  User fde\n  IdentityFile ~/.ssh/helix_ed25519\n\nssh helix-bastion\nscp report.csv helix-bastion:/tmp/\ntmux new -s sync      # detach: Ctrl-b d · reattach: tmux attach -t sync",
                    lang="sh",
                ),
                mcq(
                    "The client's security team asks for your key. What do you send?",
                    ["The `.pub` file", "The private key file", "Both", "Your password"],
                    0,
                    "The public key is meant to be shared. The private key never leaves your machine.",
                ),
                typ(
                    "Generate a modern SSH key pair.",
                    ["ssh-keygen -t ed25519", "/ssh-keygen -t ed25519 .*/"],
                    "ed25519 keys are short, fast and secure; prefer them over RSA.",
                    prompt="$",
                ),
                typ(
                    "Copy `report.csv` to `/tmp/` on host `helix-bastion`.",
                    ["scp report.csv helix-bastion:/tmp/", "scp report.csv helix-bastion:/tmp"],
                    "scp uses the same keys and config as ssh.",
                    prompt="$",
                ),
                mcq(
                    "You start a 3-hour backfill over SSH, and your VPN drops. Without tmux or screen…",
                    ["The job is killed with your session", "It keeps running", "It pauses", "It restarts"],
                    0,
                    "A dropped session takes its child processes with it. Start long jobs inside tmux, or use nohup.",
                ),
                match(
                    "Match the tool to the job.",
                    [
                        ["ssh", "remote shell"],
                        ["scp", "copy files over SSH"],
                        ["tmux", "sessions that survive disconnects"],
                        ["ssh-keygen", "make key pairs"],
                    ],
                ),
                flash("Where do SSH host aliases live?", "`~/.ssh/config`"),
            ],
        ),
    ],
    boss=dict(
        t="Prod is down: disk full",
        client="Helix Logistics · on-call channel",
        who="Sam (Helix on-call)",
        time=600,
        xp=320,
        brief="The Helix API is down and the disk is at 100%. A debug process was left running and has been filling a log for days. Free the disk, stop the cause, bring the service back and prove it is healthy.",
        open="API is returning nothing and the dashboard says disk 100%. I am on the box with you. what do we do?",
        pings=[
            [60, "Sam (Helix on-call)", "customers are calling support"],
            [240, "Sam (Helix on-call)", "if you delete logs, make sure it is the right file 😬"],
            [420, "Dana Okafor", "status update for the exec channel?"],
        ],
        steps=[
            term(
                "Bring the API back",
                "You are on the Helix production box.",
                {
                    "cwd": "/var/log",
                    "fs": {
                        "/var/log/api/api.log": "INFO started\nERROR OSError: [Errno 28] No space left on device\n",
                        "/var/log/api/debug.log": "DEBUG …",
                        "/var/log/syslog": "kernel: ok\n",
                        "/opt/helix/app.py": "app\n",
                    },
                    "sizes": {"/var/log/api/debug.log": 15e9, "/var/log/syslog": 40e6, "/var/log/api/api.log": 2e6},
                    "procs": [
                        {"pid": 88, "cmd": "nginx: worker process", "cpu": 0.1},
                        {"pid": 4410, "cmd": "python3 debug_dump.py --verbose", "cpu": 38.0, "mem": 12.0},
                    ],
                    "services": {
                        "helix-api": {
                            "port": 8000,
                            "up": False,
                            "desc": "Helix API",
                            "need": {"diskBelow": 90},
                            "fail": "OSError: [Errno 28] No space left on device",
                            "log": [
                                "helix-api.service: Main process exited, code=exited, status=1/FAILURE",
                                "OSError: [Errno 28] No space left on device: '/var/log/api/api.log'",
                            ],
                            "body": {"status": "ok", "db": "connected"},
                        }
                    },
                },
                [
                    G("Confirm the disk is full", ran="^df"),
                    G("Find what is eating it", ran="^(du|find|ls -l)"),
                    G("Stop the process that is writing it", noproc="debug_dump"),
                    G("Free the space (get the disk under 90%)", disk=90),
                    G("Restart the service", svc="helix-api"),
                    G("Prove it is healthy", ran="curl.*(localhost|127\\.0\\.0\\.1):8000", out='"status": "ok"'),
                ],
                [
                    "df -h",
                    "du -sh /var/log/*",
                    "du -sh /var/log/api/*",
                    "ps aux",
                    "kill 4410",
                    "truncate -s 0 /var/log/api/debug.log",
                    "df -h",
                    "systemctl restart helix-api",
                    "curl localhost:8000/health",
                ],
                [
                    "`df -h` shows the disk, and `du -sh /var/log/*` then `du -sh /var/log/api/*` narrows it down.",
                    "`ps aux` reveals what writes the debug log; `kill` it first, or it fills up again.",
                    "Empty a live log with `truncate -s 0 file` (or `> file`) rather than rm.",
                    "`systemctl restart helix-api`, then `curl localhost:8000/health`.",
                ],
            )
        ],
    ),
)
