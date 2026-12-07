import json, sys
sys.path.insert(0, '/home/claude/dojo')
from content_a import PY, SQL, helix_sql, HELIX_SCHEMA
from content_b import GIT, SH, BASE
from content_c import DK, API, LLM, JS, HAPP, REQ, GOOD_DF, ORD
CHEATS = {
 'git': [['git status', 'what changed and what is staged'], ['git add <f> / git add .', 'stage changes'], ['git commit -m "msg"', 'snapshot what is staged'], ['git commit -am "msg"', 'stage tracked files and commit'], ['git log --oneline --all', 'compact history, every branch'], ['git diff / git diff --staged', 'unstaged / staged changes'], ['git restore <f>', 'discard unstaged edits'], ['git restore --staged <f>', 'unstage'], ['git switch -c <b>', 'create and switch branch'], ['git switch <b>', 'switch branch'], ['git merge <b>', 'merge b into current'], ['git merge --abort', 'back out of a conflicted merge'], ['git revert <sha>', 'undo a commit with a new commit'], ['git reset --soft HEAD~1', 'undo last local commit, keep changes staged'], ['git rm --cached <f>', 'stop tracking, keep the file'], ['git stash / git stash pop', 'shelve and restore work'], ['git remote -v', 'list remotes'], ['git push -u origin <b>', 'publish a branch'], ['git tag v1.0.0', 'tag a release']],
 'sh': [['pwd / ls -la / cd <dir>', 'where am I, what is here, move'], ['mkdir -p a/b', 'create nested dirs'], ['cp -r src dst / mv a b / rm -r d', 'copy, move/rename, delete'], ['echo "x" > f / >> f', 'write / append'], ['cat f / head -n 20 f / tail -n 20 f', 'read files'], ['grep -c / -i / -v / -rn PATTERN', 'count, ignore case, invert, recursive'], ['cmd | sort | uniq -c | sort -rn', 'rank anything'], ['cut -d, -f2', 'take column 2'], ['wc -l', 'count lines'], ['find dir -name "*.log" -size +100M', 'locate files'], ['chmod +x f / chmod 640 f', 'permissions'], ['ps aux / top / kill PID', 'processes'], ['lsof -i :8000', 'who holds a port'], ['export K=v / echo $K', 'environment variables'], ['df -h / du -sh dir/*', 'disk usage'], ['truncate -s 0 f', 'empty a live log safely'], ['systemctl status|restart svc', 'services'], ['curl -i URL | jq .field', 'HTTP + JSON']],
 'docker': [['docker run -d -p H:C --name n img', 'run detached with a port'], ['-e K=v / --env-file f', 'environment'], ['-v vol:/path', 'mount a volume'], ['docker ps -a', 'all containers'], ['docker logs n', 'read output (first thing to check)'], ['docker exec n env / docker exec -it n sh', 'inspect a running container'], ['docker stop n / docker rm -f n', 'stop / remove'], ['docker build -t name .', 'build from Dockerfile'], ['docker images / docker rmi', 'list / remove images'], ['docker inspect n', 'full config as JSON'], ['docker volume create v', 'named volume'], ['docker compose up -d / ps / logs / down', 'whole stacks'], ['CMD [... "--host", "0.0.0.0"]', 'listen on all interfaces in containers'], ['.dockerignore', 'keep junk out of the build context']],
 'api': [['curl URL', 'GET'], ['curl -i URL', 'include response headers'], ['curl -X POST -H "Content-Type: application/json" -d \'{...}\' URL', 'POST JSON'], ['-H "Authorization: Bearer $TOKEN"', 'auth header from env var'], ['| jq \'.data | length\'', 'count'], ['| jq -r \'.data[].id\'', 'raw values'], ['401 / 403 / 404 / 422 / 429 / 5xx', 'auth / forbidden / missing / invalid / slow down / server']],
}
SANDBOX = {
 'sh': {'fs': {'~/notes.txt': 'welcome to the sandbox\n', '~/logs/app.log': open('/dev/null').read() or 'INFO ok\nERROR boom\nINFO ok\n'}},
 'git': {'cwd': '~/acme-api', 'git': {'commits': [{'m': 'Initial import', 'fs': BASE}], 'at': 'main'}, 'fs': {}},
 'docker': {'cwd': '~/helix-api', 'fs': {'~/helix-api/app.py': HAPP, '~/helix-api/requirements.txt': REQ, '~/helix-api/Dockerfile': GOOD_DF}, 'apps': {'app.py': {'port': 8000, 'deps': ['fastapi', 'uvicorn'], 'body': {'status': 'ok'}}}},
 'api': {'api': [{'u': 'https://api.helix.dev/v1/orders', 'b': ORD}, {'u': 'https://api.helix.dev/v1/status', 'b': {'status': 'operational'}}], 'env': {'HELIX_TOKEN': 'hx_test_7Kq2'}},
}
tracks = [PY, SQL, GIT, SH, DK, API, LLM, JS]
def strip(r):
    r = dict(r)
    return r
out = {'tracks': tracks, 'sql': {'helix': helix_sql()}, 'schema': {'helix': HELIX_SCHEMA}, 'cheats': CHEATS, 'sandbox': SANDBOX}
ids = set()
for t in tracks:
    for l in t['lessons']:
        assert l['id'] not in ids, l['id']; ids.add(l['id'])
json.dump(out, open('/home/claude/build/dojo.json', 'w'), separators=(',', ':'))
n = sum(len(l['reps']) for t in tracks for l in t['lessons'])
print('tracks', len(tracks), 'lessons', sum(len(t['lessons']) for t in tracks), 'reps', n, 'bossSteps', sum(len(t['boss']['steps']) for t in tracks))
from collections import Counter
print(Counter(r['k'] for t in tracks for l in t['lessons'] for r in l['reps']))
