"""Docker track."""

from .dsl import G, L, flash, learn, match, mcq, order, term, typ

REQ = "fastapi==0.115.6\nuvicorn==0.32.1\n"
HAPP = 'import os\nfrom fastapi import FastAPI\n\napp = FastAPI()\n\n@app.get("/")\ndef root():\n    return {"status": "ok", "service": "helix-api"}\n'
BILL = 'import os\nfrom fastapi import FastAPI\n\nSTRIPE_KEY = os.environ["STRIPE_KEY"]\napp = FastAPI()\n\n@app.get("/")\ndef root():\n    return {"status": "ok", "service": "billing"}\n'
STACK = 'import os\nfrom fastapi import FastAPI\nfrom sqlalchemy import create_engine\n\nengine = create_engine(os.environ["DATABASE_URL"])\napp = FastAPI()\n\n@app.get("/")\ndef root():\n    with engine.connect():\n        return {"status": "ok", "db": "connected"}\n'
GOOD_DF = 'FROM python:3.12-slim\nWORKDIR /app\nCOPY requirements.txt .\nRUN pip install --no-cache-dir -r requirements.txt\nCOPY . .\nCMD ["uvicorn", "app:app", "--host", "0.0.0.0", "--port", "8000"]\n'


def echo_file(path, text):
    """Shell commands that write text to path, one echo per line."""
    commands = []
    for i, line in enumerate(text.rstrip("\n").split("\n")):
        quote = "'" if '"' in line else '"'
        commands.append(f"echo {quote}{line}{quote} {'>>' if i else '>'} {path}")
    return commands


DK = dict(
    id="docker",
    name="Docker",
    icon="d-docker",
    color="#0EA5E9",
    lang="sh",
    nodes=["containers", "docker", "kubernetes", "day-2-operations"],
    blurb="Run, build, debug and compose containers in a live Docker simulator: real error messages, real layer caching and real networking gotchas, without installing anything.",
    why='Clients run your work in their environment, not yours. A container is how "it works on my laptop" becomes "it works in your VPC", and debugging one at 2am is part of the job.',
    deeper=[
        ["Docker docs: Get started", "https://docs.docker.com/get-started/", "docs"],
        [
            "Docker & Kubernetes: The Practical Guide (Udemy)",
            "https://www.udemy.com/course/docker-kubernetes-the-practical-guide/",
            "course",
        ],
        ["Play with Docker (free real sandbox)", "https://labs.play-with-docker.com/", "practice"],
        ["TechWorld with Nana (YouTube)", "https://www.youtube.com/@TechWorldwithNana", "video"],
        ["Dockerfile best practices", "https://docs.docker.com/build/building/best-practices/", "docs"],
    ],
    lessons=[
        L(
            "dk1",
            "Containers in five minutes",
            "Run a container, publish a port, hit it.",
            'The client asks you to "spin up the demo". You need nginx serving on their box in a minute.',
            [
                learn(
                    "Images and containers",
                    "An **image** is a packaged, read-only filesystem plus a start command, like a class. A **container** is a running instance of it, like an object.\n\n`docker run -d -p 8080:80 nginx` pulls the image, starts it in the background (`-d`) and maps host port 8080 to container port 80 (`-p host:container`).",
                    "docker run -d -p 8080:80 --name web nginx\ndocker ps\ncurl localhost:8080",
                    lang="sh",
                ),
                term(
                    "Hello, container",
                    "Get nginx serving on port 8080 of this machine.",
                    {},
                    [
                        G(
                            "Run nginx in the background with host port 8080 mapped to container port 80",
                            dk={"port": "8080:80", "running": "nginx"},
                        ),
                        G("Confirm it is running", ran="^docker (ps|container ls)"),
                        G(
                            "Request it from the host",
                            ran="curl.*(localhost|127\\.0\\.0\\.1):8080",
                            out="Welcome to nginx",
                        ),
                    ],
                    ["docker run -d -p 8080:80 --name web nginx", "docker ps", "curl localhost:8080"],
                    ["`docker run -d -p 8080:80 nginx`", "Then `curl localhost:8080`."],
                    files=False,
                ),
                mcq(
                    "In `-p 3000:8000`, which number is the container's port?",
                    ["8000", "3000", "Both", "Neither"],
                    0,
                    "It is always host:container. Your browser hits 3000, and the app inside listens on 8000.",
                ),
                match(
                    "Image or container?",
                    [
                        ["Built once, never changes", "image"],
                        ["Has a status: Up or Exited", "container"],
                        ["Made with `docker build`", "image"],
                        ["Made with `docker run`", "container"],
                    ],
                ),
                flash("`-d` in `docker run -d`?", "Detached: run in the background and give me my shell back."),
            ],
        ),
        L(
            "dk2",
            "Lifecycle: ps, logs, stop, rm",
            "Inspect, stop and clean up containers.",
            "The client's VM has twelve dead containers and you need to find the one that matters.",
            [
                learn(
                    "Containers come and go",
                    "`docker ps` shows running containers, and `-a` adds the stopped ones. `docker logs NAME` is the first thing to read when something died.\n\n`docker stop NAME` shuts one down, `docker rm NAME` removes it (stop first, or use `rm -f`), and `docker images` lists what is downloaded.",
                    "docker ps -a\ndocker logs old-api\ndocker stop cache\ndocker rm old-api\ndocker images",
                    lang="sh",
                ),
                term(
                    "Tidy the client VM",
                    "A dead `old-api` container and a running `cache` are left over from the last vendor.",
                    {
                        "images": ["python:3.12-slim", "redis:7", "nginx"],
                        "containers": [
                            {
                                "name": "old-api",
                                "image": "python:3.12-slim",
                                "status": "exited",
                                "exit": 1,
                                "cmd": "python old_api.py",
                                "logs": [
                                    "Traceback (most recent call last):",
                                    '  File "/app/old_api.py", line 3, in <module>',
                                    "ImportError: cannot import name 'BaseSettings' from 'pydantic'",
                                ],
                            },
                            {
                                "name": "cache",
                                "image": "redis:7",
                                "ports": [["6379", "6379"]],
                                "logs": ["* Ready to accept connections tcp"],
                            },
                        ],
                    },
                    [
                        G("List every container, stopped ones included", ran="^docker (ps|container ls) (-a|--all)"),
                        G("Read why old-api died", ran="^docker logs old-api", out="ImportError"),
                        G("Stop the cache", ran="^docker stop cache"),
                        G("Remove old-api", dk={"gone": "old-api"}),
                        G("List local images", ran="^docker (images|image ls)"),
                    ],
                    ["docker ps -a", "docker logs old-api", "docker stop cache", "docker rm old-api", "docker images"],
                    ["`docker ps -a`", "`docker logs old-api` shows its last output."],
                    files=False,
                ),
                mcq(
                    "`docker ps` is empty, but your container ran a second ago. Why?",
                    ["It exited; `docker ps -a` will show it", "It was deleted", "Docker is down", "It is hidden"],
                    0,
                    "Exited containers stick around until removed. Their logs are still readable.",
                ),
                typ(
                    "Show the logs of a container named `api`.",
                    ["docker logs api", "docker logs -f api", "docker container logs api"],
                    "`-f` follows the logs live, like `tail -f`.",
                    prompt="$",
                ),
            ],
        ),
        L(
            "dk3",
            "Ports and environment",
            "Configure containers and read their errors.",
            "Your first Postgres container exits immediately. The answer is in its logs, and in one environment variable.",
            [
                learn(
                    "Config goes in the environment",
                    "Containers are configured with environment variables: `-e KEY=value` or `--env-file .env`. Many official images **refuse to start** without required variables, and they say so in the logs.\n\nNames are unique: a dead container still holds its name until you `docker rm` it.",
                    "docker run -d --name db -p 5432:5432 \\\n  -e POSTGRES_PASSWORD=change-me \\\n  postgres:16\ndocker logs db",
                    lang="sh",
                ),
                term(
                    "Get Postgres up",
                    "Start `postgres:16` as `db` on port 5432. Expect the first try to fail, and let the logs tell you why.",
                    {},
                    [
                        G("Start postgres:16 named `db` with port 5432 published", typed="docker run .*postgres"),
                        G("Read why it exited", ran="^docker logs db", out="POSTGRES_PASSWORD"),
                        G("Remove the dead container (it still holds the name)", dk={"gone": "db"}),
                        G(
                            "Run it properly: named db, port 5432:5432, password set",
                            dk={"name": "db", "up": True, "port": "5432:5432", "env": "POSTGRES_PASSWORD"},
                        ),
                    ],
                    [
                        "docker run -d --name db -p 5432:5432 postgres:16",
                        "docker logs db",
                        "docker rm db",
                        "docker run -d --name db -p 5432:5432 -e POSTGRES_PASSWORD=secret postgres:16",
                    ],
                    [
                        "`docker run -d --name db -p 5432:5432 postgres:16`, then `docker ps -a`.",
                        "`docker logs db` names the missing variable.",
                        "`docker rm db`, then run again with `-e POSTGRES_PASSWORD=…`.",
                    ],
                    files=False,
                ),
                mcq(
                    '"Conflict. The container name /db is already in use". What is the clean fix?',
                    [
                        "`docker rm db` (it is probably dead), then run again",
                        "Restart Docker",
                        "Use `--force-name`",
                        "Reboot",
                    ],
                    0,
                    "Stopped containers keep their names. `docker ps -a` shows them.",
                ),
                typ(
                    "Run `redis:7` detached with env var `TZ=UTC`.",
                    [
                        "/docker run -d -e TZ=UTC redis:7/",
                        "/docker run -e TZ=UTC -d redis:7/",
                        "/docker run -d --env TZ=UTC redis:7/",
                    ],
                    "Flags go before the image name; anything after it is the command.",
                    prompt="$",
                    show="docker run -d -e TZ=UTC redis:7",
                ),
            ],
            node="containers",
        ),
        L(
            "dk4",
            "Your first Dockerfile",
            "Package a Python API and run it anywhere.",
            'The client\'s platform team says "give us a container image". Here is how you hand them one that works first time.',
            [
                learn(
                    "A recipe for an image",
                    '```docker\nFROM python:3.12-slim          # base image\nWORKDIR /app                   # cd for the rest\nCOPY requirements.txt .        # deps first (caching!)\nRUN pip install --no-cache-dir -r requirements.txt\nCOPY . .                       # then the code\nCMD ["uvicorn", "app:app", "--host", "0.0.0.0", "--port", "8000"]\n```\n`docker build -t name .` builds it and `docker run` starts it.',
                    tip='Listen on `0.0.0.0`. Inside a container, 127.0.0.1 means "only me", and connections from the host never reach the app.',
                ),
                term(
                    "Containerise helix-api",
                    "Write the Dockerfile in the Files panel (+ New file), then build, run and hit the API.",
                    {
                        "cwd": "~/helix-api",
                        "fs": {"~/helix-api/app.py": HAPP, "~/helix-api/requirements.txt": REQ},
                        "apps": {
                            "app.py": {
                                "port": 8000,
                                "deps": ["fastapi", "uvicorn"],
                                "body": {"status": "ok", "service": "helix-api"},
                            }
                        },
                    },
                    [
                        G(
                            "Create a Dockerfile starting `FROM python`",
                            file="~/helix-api/Dockerfile",
                            has="^FROM python",
                        ),
                        G("Build it tagged `helix-api`", dk={"image": "helix-api"}),
                        G("Run it with port 8000 published", dk={"port": "8000:8000", "running": "helix-api"}),
                        G("Get a 200 from it", dk={"serving": 8000}, ran="curl.*:8000"),
                    ],
                    echo_file("Dockerfile", GOOD_DF)
                    + [
                        "docker build -t helix-api .",
                        "docker run -d -p 8000:8000 --name api helix-api",
                        "curl localhost:8000",
                    ],
                    [
                        "Click **+ New file**, name it `Dockerfile` and type the recipe from the concept card.",
                        "`docker build -t helix-api .` (the dot is the build context).",
                        "`docker run -d -p 8000:8000 helix-api`, then `curl localhost:8000`.",
                        "Empty reply? Your CMD needs `--host 0.0.0.0`.",
                    ],
                ),
                order(
                    "Order the Dockerfile for the best caching.",
                    [
                        "FROM python:3.12-slim",
                        "WORKDIR /app",
                        "COPY requirements.txt .",
                        "RUN pip install -r requirements.txt",
                        "COPY . .",
                        'CMD ["python", "main.py"]',
                    ],
                    "Things that change rarely go first, and code goes last, so a code change does not reinstall every package.",
                    lang="docker",
                ),
                mcq(
                    '`curl localhost:8000` gives "Empty reply from server", but the logs say "Uvicorn running on http://127.0.0.1:8000". Fix?',
                    ["Start uvicorn with `--host 0.0.0.0`", "Use port 80", "Add EXPOSE 8000", "Restart Docker"],
                    0,
                    "Bound to 127.0.0.1, the app only accepts connections from inside the container. EXPOSE is documentation only; it opens nothing.",
                ),
                flash(
                    "CMD vs RUN?",
                    "RUN executes at build time and creates a layer. CMD is the default command when a container starts.",
                ),
            ],
        ),
        L(
            "dk5",
            "Layer caching and .dockerignore",
            "Make builds fast and images small.",
            "Every code change triggers a 6-minute rebuild and a 2 GB image. The client's CI bill and your patience say fix it.",
            [
                learn(
                    "Each instruction is a cached layer",
                    "Docker reuses a layer if that instruction and everything before it are unchanged. Once one step misses the cache, **every step after it rebuilds**. So copy `requirements.txt` and install before `COPY . .`.\n\n`.dockerignore` keeps junk such as `.venv/`, `data/`, `.git/` and `node_modules/` out of the build context and the image.",
                    "# .dockerignore\n.venv\ndata\n.git\n__pycache__\n*.log",
                    lang="sh",
                ),
                term(
                    "Fix the slow, fat build",
                    "The Dockerfile copies everything before installing, and the folder has a 600 MB `.venv` and a 900 MB SQL dump. Fix both, then prove a code change no longer reinstalls the dependencies.",
                    {
                        "cwd": "~/helix-api",
                        "fs": {
                            "~/helix-api/app.py": HAPP,
                            "~/helix-api/requirements.txt": REQ,
                            "~/helix-api/Dockerfile": 'FROM python:3.12-slim\nWORKDIR /app\nCOPY . .\nRUN pip install --no-cache-dir -r requirements.txt\nCMD ["uvicorn", "app:app", "--host", "0.0.0.0", "--port", "8000"]\n',
                            "~/helix-api/.venv/lib/site.so": "bin",
                            "~/helix-api/data/dump.sql": "-- dump",
                        },
                        "sizes": {"~/helix-api/.venv/lib/site.so": 6e8, "~/helix-api/data/dump.sql": 9e8},
                        "apps": {"app.py": {"port": 8000, "deps": ["fastapi", "uvicorn"]}},
                    },
                    [
                        G("Build it once as `helix-api` and note the size", dk={"image": "helix-api"}),
                        G(
                            "Add a .dockerignore that excludes `.venv`",
                            file="~/helix-api/.dockerignore",
                            has="^/?\\.venv/?$",
                        ),
                        G("…and `data`", file="~/helix-api/.dockerignore", has="^/?data/?$"),
                        G(
                            "Reorder: copy requirements.txt and install before `COPY . .`",
                            file="~/helix-api/Dockerfile",
                            has="COPY requirements\\.txt[\\s\\S]*RUN pip[\\s\\S]*COPY \\. \\.",
                        ),
                        G("Get the image under 400 MB", dk={"maxSize": 4e8}),
                        G(
                            "Change app.py, rebuild, and see the pip step come back CACHED",
                            dk={"cached": "pip install"},
                        ),
                    ],
                    ["docker build -t helix-api .", 'echo ".venv" > .dockerignore', 'echo "data" >> .dockerignore']
                    + echo_file("Dockerfile", GOOD_DF)
                    + ["docker build -t helix-api .", 'echo "# tweak" >> app.py', "docker build -t helix-api ."],
                    [
                        "The build output shows the context size. Look at that number first.",
                        "Create `.dockerignore` with `.venv` and `data` on separate lines.",
                        "Move `COPY requirements.txt .` and the `RUN pip install` above `COPY . .`.",
                        "Then edit app.py (any change) and build again. Watch for CACHED.",
                    ],
                ),
                mcq(
                    "You change one line of app.py. With deps installed after `COPY . .`, what rebuilds?",
                    ["The code copy and the full pip install", "Only the code copy", "Nothing", "Only FROM"],
                    0,
                    "The COPY layer changed, so every layer after it, including pip install, misses the cache.",
                ),
                mcq(
                    "What does `.dockerignore` affect?",
                    [
                        "What gets sent as build context, and so what COPY can include",
                        "Which containers start",
                        "Git history",
                        "Runtime env vars",
                    ],
                    0,
                    "Smaller context means faster builds, smaller images and no leaked .env files.",
                ),
            ],
        ),
        L(
            "dk6",
            "Debug a crashing container",
            "Logs, env, exec and binding: the field triage loop.",
            "The client's billing container restarts every 10 seconds and their on-call is pinging you. This is the triage loop you will run a hundred times.",
            [
                learn(
                    "The triage loop",
                    "1. `docker ps -a`: is it Up or Exited, and with what code?\n2. `docker logs NAME`: the error is almost always there.\n3. `docker inspect NAME` or `docker exec NAME env`: what config does it really have?\n4. Fix the config (env, ports, CMD), `docker rm` the old one and run again.",
                    "docker ps -a\ndocker logs billing\ndocker exec billing env\ndocker rm -f billing && docker run -d --name billing -e STRIPE_KEY=… -p 9000:8000 billing",
                    lang="sh",
                ),
                term(
                    "Fix billing",
                    "billing is crash-looping. Find out why, fix it, and get `curl localhost:9000` to answer.",
                    {
                        "cwd": "~/billing",
                        "fs": {
                            "~/billing/app.py": BILL,
                            "~/billing/requirements.txt": REQ,
                            "~/billing/Dockerfile": 'FROM python:3.12-slim\nWORKDIR /app\nCOPY requirements.txt .\nRUN pip install --no-cache-dir -r requirements.txt\nCOPY . .\nCMD ["uvicorn", "app:app", "--port", "8000"]\n',
                        },
                        "apps": {
                            "app.py": {
                                "port": 8000,
                                "deps": ["fastapi", "uvicorn"],
                                "env": ["STRIPE_KEY"],
                                "body": {"status": "ok", "service": "billing"},
                            }
                        },
                    },
                    [
                        G("Read why billing exits", ran="^docker logs billing", out="KeyError"),
                        G(
                            "Run it again with `STRIPE_KEY=sk_test_123`",
                            dk={"env": "STRIPE_KEY", "name": "billing", "up": True},
                        ),
                        G("Reproduce the next failure with curl", out="Empty reply from server"),
                        G(
                            "Fix the CMD so the app listens on all interfaces",
                            file="~/billing/Dockerfile",
                            has="0\\.0\\.0\\.0",
                        ),
                        G("Rebuild, rerun, and get an answer on 9000", dk={"serving": 9000}, ran="curl.*:9000"),
                    ],
                    [
                        "docker logs billing",
                        "docker rm billing",
                        "docker run -d --name billing -p 9000:8000 -e STRIPE_KEY=sk_test_123 billing",
                        "curl localhost:9000",
                    ]
                    + echo_file("Dockerfile", GOOD_DF)
                    + [
                        "docker build -t billing .",
                        "docker rm -f billing",
                        "docker run -d --name billing -p 9000:8000 -e STRIPE_KEY=sk_test_123 billing",
                        "curl localhost:9000",
                    ],
                    [
                        "`docker logs billing` and read the last line.",
                        "The name is taken by the dead container: `docker rm billing` first.",
                        'Empty reply means it is bound to 127.0.0.1. Add `"--host", "0.0.0.0"` to the CMD.',
                        "Rebuild with `docker build -t billing .`, then `docker rm -f billing` and run again.",
                    ],
                    pre=["docker build -t billing .", "docker run -d --name billing -p 9000:8000 billing"],
                    preOut="billing  Exited (1) 3 seconds ago  ·  restarted 14 times in the last hour",
                ),
                mcq(
                    '`docker exec -it api sh` fails with "container is not running". What now?',
                    [
                        "Read `docker logs api`; you cannot exec into a dead container",
                        "Use `docker exec -f`",
                        "Reinstall Docker",
                        "Use port 22",
                    ],
                    0,
                    "exec only works on running containers. For a dead one, read its logs, or run the image with a shell as the command.",
                ),
                typ(
                    "Print the environment variables inside running container `api`.",
                    [
                        "docker exec api env",
                        "docker exec api printenv",
                        "docker exec -it api env",
                        "docker exec -it api printenv",
                    ],
                    "The fastest way to check what config the app really received.",
                    prompt="$",
                ),
            ],
            node="docker",
        ),
        L(
            "dk7",
            "Volumes: data that survives",
            "Keep state outside the container.",
            'You "redeployed" the client\'s Postgres container and their pilot data vanished. Never again.',
            [
                learn(
                    "Containers are disposable, volumes are not",
                    "Anything written inside a container dies with it. A **named volume** (`-v pgdata:/var/lib/postgresql/data`) lives outside, so a new container mounting it sees the same data.\n\nUse a **bind mount** (`-v ./config:/app/config`) to share a host folder.",
                    "docker volume create pgdata\ndocker run -d --name db -e POSTGRES_PASSWORD=pw \\\n  -v pgdata:/var/lib/postgresql/data postgres:16\ndocker rm -f db   # data survives in pgdata",
                    lang="sh",
                ),
                term(
                    "Survive a redeploy",
                    "Prove the data outlives the container.",
                    {},
                    [
                        G("Create a volume `pgdata`", dk={"vol": "pgdata"}),
                        G(
                            "Run postgres named `db` with pgdata mounted at /var/lib/postgresql/data",
                            dk={"mount": "pgdata:/var/lib/postgresql/data", "name": "db", "up": True},
                        ),
                        G("Delete that container", dk={"gone": "db"}),
                        G(
                            "Start a new postgres (any name) on the same volume and confirm in its logs it found existing data",
                            out="Skipping initialization",
                        ),
                    ],
                    [
                        "docker volume create pgdata",
                        "docker run -d --name db -e POSTGRES_PASSWORD=pw -v pgdata:/var/lib/postgresql/data postgres:16",
                        "docker rm -f db",
                        "docker run -d --name db2 -e POSTGRES_PASSWORD=pw -v pgdata:/var/lib/postgresql/data postgres:16",
                        "docker logs db2",
                    ],
                    [
                        "`docker volume create pgdata`",
                        "Add `-v pgdata:/var/lib/postgresql/data` and the password env.",
                        "`docker rm -f db`, run a second one the same way, then `docker logs` it.",
                    ],
                    files=False,
                ),
                mcq(
                    "Named volume vs bind mount?",
                    [
                        "Docker manages named volumes; bind mounts map a specific host path",
                        "They are identical",
                        "Bind mounts are faster always",
                        "Named volumes are read-only",
                    ],
                    0,
                    "Named volumes suit databases; bind mounts suit config and live code during development.",
                ),
            ],
        ),
        L(
            "dk8",
            "Compose: the whole stack",
            "Describe multi-container apps in one file.",
            'The pilot is an API plus Postgres. Compose turns "run these five commands in the right order" into `docker compose up`.',
            [
                learn(
                    "Services, not commands",
                    "`compose.yaml` declares services, and each service gets an image or a build, plus ports, environment, volumes and depends_on. Compose puts them on one network where **service names are hostnames**, so the API reaches Postgres at `db:5432`, never `localhost`.",
                    'services:\n  db:\n    image: postgres:16\n    environment:\n      POSTGRES_PASSWORD: example\n  api:\n    build: .\n    ports:\n      - "8000:8000"\n    environment:\n      DATABASE_URL: postgresql://postgres:example@db:5432/helix\n    depends_on:\n      - db',
                    lang="yaml",
                ),
                term(
                    "Add the API to the stack",
                    "compose.yaml only has the database. Add an `api` service built from this folder, wired to db, and bring the stack up.",
                    {
                        "cwd": "~/helix-stack",
                        "fs": {
                            "~/helix-stack/app.py": STACK,
                            "~/helix-stack/requirements.txt": REQ + "sqlalchemy==2.0.36\npsycopg[binary]==3.2.3\n",
                            "~/helix-stack/Dockerfile": GOOD_DF,
                            "~/helix-stack/compose.yaml": "services:\n  db:\n    image: postgres:16\n    environment:\n      POSTGRES_PASSWORD: example\n      POSTGRES_DB: helix\n",
                        },
                        "apps": {
                            "app.py": {
                                "port": 8000,
                                "deps": ["fastapi", "uvicorn", "sqlalchemy"],
                                "db": "DATABASE_URL",
                                "body": {"status": "ok", "db": "connected"},
                            }
                        },
                    },
                    [
                        G(
                            "Add an `api` service with `build: .`",
                            file="~/helix-stack/compose.yaml",
                            has="^  api:[\\s\\S]*build: \\.",
                        ),
                        G(
                            "Point DATABASE_URL at the `db` service",
                            file="~/helix-stack/compose.yaml",
                            has="DATABASE_URL.*@db:5432",
                        ),
                        G("Bring the stack up in the background", ran="^docker compose up -d"),
                        G("Both containers running", dk={"compose": 2}),
                        G("API answers on 8000", dk={"serving": 8000}, ran="curl.*:8000"),
                    ],
                    echo_file(
                        "compose.yaml",
                        'services:\n  db:\n    image: postgres:16\n    environment:\n      POSTGRES_PASSWORD: example\n      POSTGRES_DB: helix\n  api:\n    build: .\n    ports:\n      - "8000:8000"\n    environment:\n      DATABASE_URL: postgresql://postgres:example@db:5432/helix\n    depends_on:\n      - db',
                    )
                    + ["docker compose up -d", "docker compose ps", "curl localhost:8000"],
                    [
                        "Edit compose.yaml in the Files panel. Indent with 2 spaces.",
                        "DATABASE_URL: `postgresql://postgres:example@db:5432/helix`.",
                        "`docker compose up -d`, then `docker compose ps` and `docker compose logs api`.",
                    ],
                ),
                mcq(
                    "Inside the api container, `DATABASE_URL` points to `localhost:5432`. What happens?",
                    [
                        "Connection refused: localhost is the api container itself",
                        "It works through Compose magic",
                        "It connects to the host Postgres",
                        "Compose rewrites it",
                    ],
                    0,
                    "Each container has its own localhost. Use the service name `db`.",
                ),
                typ(
                    "Stop and remove the whole stack, including its volumes.",
                    ["docker compose down -v", "docker compose down --volumes"],
                    "Without -v, named volumes (your data) survive a down.",
                    prompt="$",
                ),
            ],
        ),
    ],
    boss=dict(
        t="Demo in ten minutes",
        client="Orion Medical Supply · Lena Fischer, CTO",
        who="Lena Fischer",
        time=600,
        xp=360,
        brief='The pilot stack worked yesterday. Someone "cleaned up" compose.yaml. In ten minutes Lena demos to her board from this machine. The API must answer on port 8000 with the database connected.',
        open="we are setting up the room. is the demo stack up? the board joins at :00.",
        pings=[
            [90, "Lena Fischer", "projector is on, just need the URL working"],
            [300, "Lena Fischer", "IT says nothing else runs on this box, port 8000 is free"],
            [480, "Lena Fischer", "2 minutes!!"],
        ],
        steps=[
            term(
                "Rescue the demo",
                "Fix compose.yaml until `curl localhost:8000` answers with the database connected.",
                {
                    "cwd": "~/orion-demo",
                    "fs": {
                        "~/orion-demo/app.py": STACK,
                        "~/orion-demo/requirements.txt": REQ + "sqlalchemy==2.0.36\n",
                        "~/orion-demo/Dockerfile": GOOD_DF,
                        "~/orion-demo/compose.yaml": "services:\n  api:\n    build: .\n    environment:\n      DATABASE_URL: postgresql://postgres:demo@localhost:5432/orion\n    depends_on:\n      - db\n  db:\n    image: postgres:16\n    environment:\n      POSTGRES_DB: orion\n",
                    },
                    "apps": {
                        "app.py": {
                            "port": 8000,
                            "deps": ["fastapi", "uvicorn", "sqlalchemy"],
                            "db": "DATABASE_URL",
                            "body": {"status": "ok", "db": "connected", "tenant": "orion"},
                        }
                    },
                },
                [
                    G("Start the stack and read what breaks", ran="^docker compose up"),
                    G("Database container running", dk={"running": "db"}),
                    G("API container running", dk={"running": "api"}),
                    G("Demo URL answers on 8000", dk={"serving": 8000}, ran="curl.*:8000"),
                ],
                ["docker compose up -d", "docker compose logs"]
                + echo_file(
                    "compose.yaml",
                    'services:\n  api:\n    build: .\n    ports:\n      - "8000:8000"\n    environment:\n      DATABASE_URL: postgresql://postgres:demo@db:5432/orion\n    depends_on:\n      - db\n  db:\n    image: postgres:16\n    environment:\n      POSTGRES_PASSWORD: demo\n      POSTGRES_DB: orion',
                )
                + ["docker compose up -d", "docker compose ps", "curl localhost:8000"],
                [
                    "`docker compose up -d`, then `docker compose ps` and `docker compose logs db`.",
                    "The db logs name a missing variable. The password must match DATABASE_URL.",
                    "The api logs: localhost inside a container is the container itself. Use the service name.",
                    'Nothing is published yet: the api needs `ports: - "8000:8000"`.',
                ],
            )
        ],
    ),
)
