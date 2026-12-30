/* Docker engine: images, layer cache, containers, volumes, compose */
class DockerSim extends HttpSim {
  pullImg(ref) {
    ref = normImg(ref);
    if (this.dk.images[ref]) return true;
    const b = baseOf(ref);
    if (!b) return false;
    this.dk.images[ref] = {
      id: hex(12),
      size: IMGS[b].size,
      cmd: IMGS[b].cmd,
      kind: IMGS[b].kind,
      port: IMGS[b].port,
      env: {},
      files: {},
      created: '2 weeks ago',
    };
    return true;
  }
  mkC(o) {
    if (o.name) {
      this.dk && (this.dk.ever = (this.dk.ever || []).concat(o.name));
    }
    return {
      id: hex(12),
      name: o.name || this.rname(),
      image: normImg(o.image),
      status: o.status || 'running',
      ports: o.ports || [],
      env: o.env || {},
      logs: o.logs || [],
      exit: o.exit || 0,
      vols: o.vols || [],
      cmd: o.cmd || '',
      net: o.net || 'bridge',
      created: 'Up 3 seconds',
      host: o.host,
      compose: o.compose,
    };
  }
  rname() {
    const a = ['brave', 'quirky', 'eager', 'sleepy', 'jolly', 'zen'],
      b = ['turing', 'hopper', 'lovelace', 'knuth', 'ritchie', 'hamilton'];
    return a[(Math.random() * 6) | 0] + '_' + b[(Math.random() * 6) | 0];
  }
  findC(k) {
    return this.dk.cs.find(c => c.name === k || c.id.startsWith(k));
  }
  boot(c) {
    const img = this.dk.images[c.image];
    const kind = img.kind;
    c.logs = [];
    c.status = 'running';
    c.exit = 0;
    const crash = (m, code = 1) => {
      c.logs.push(...m.split('\n'));
      c.status = 'exited';
      c.exit = code;
    };
    if (kind === 'hello') {
      c.logs.push(
        'Hello from Docker!',
        'This message shows that your installation appears to be working correctly.',
      );
      c.status = 'exited';
      return;
    }
    if (kind === 'exit0' && !/sleep|tail|serve|http\.server|uvicorn|node .*\.js|npm/.test(c.cmd)) {
      c.status = 'exited';
      return;
    }
    if (kind === 'nginx') {
      c.logs.push(
        '/docker-entrypoint.sh: Configuration complete; ready for start up',
        '2026/12/06 09:41:00 [notice] 1#1: nginx/1.27.3',
        '2026/12/06 09:41:00 [notice] 1#1: start worker processes',
      );
      c.port = 80;
      return;
    }
    if (kind === 'pg') {
      if (!c.env.POSTGRES_PASSWORD && c.env.POSTGRES_HOST_AUTH_METHOD !== 'trust')
        return crash(
          'Error: Database is uninitialized and superuser password is not specified.\n       You must specify POSTGRES_PASSWORD to a non-empty value for the\n       superuser. For example, "-e POSTGRES_PASSWORD=password" on "docker run".',
        );
      const v = c.vols.find(v => /\/var\/lib\/postgresql\/data/.test(v));
      const vol = v && this.dk.vols[v.split(':')[0]];
      if (vol && vol.init)
        c.logs.push('PostgreSQL Database directory appears to contain a database; Skipping initialization');
      else {
        c.logs.push(
          'The files belonging to this database system will be owned by user "postgres".',
          'CREATE DATABASE',
        );
        if (vol) vol.init = true;
      }
      c.logs.push('LOG:  database system is ready to accept connections');
      c.port = 5432;
      return;
    }
    if (kind === 'redis') {
      c.logs.push('* Ready to accept connections tcp');
      c.port = 6379;
      return;
    }
    if (kind === 'mysql') {
      if (!c.env.MYSQL_ROOT_PASSWORD)
        return crash('error: database is uninitialized and password option is not specified');
      c.port = 3306;
      return;
    }
    if (kind === 'app') {
      const a = img.app || {};
      const cmd = c.cmd || img.cmd || '';
      if (a.deps && !a.deps.every(d => (img.deps || []).includes(d)))
        return crash(
          `Traceback (most recent call last):\n  File "/app/${a.file || 'app.py'}", line 1, in <module>\n    import ${a.deps.find(d => !(img.deps || []).includes(d))}\nModuleNotFoundError: No module named '${a.deps.find(d => !(img.deps || []).includes(d))}'`,
        );
      if (
        a.file &&
        !img.files['/app/' + a.file] &&
        !Object.keys(img.files).some(f => f.endsWith('/' + a.file))
      )
        return crash(`python: can't open file '/app/${a.file}': [Errno 2] No such file or directory`, 2);
      for (const k of a.env || [])
        if (!c.env[k] && !img.env[k])
          return crash(
            `Traceback (most recent call last):\n  File "/app/${a.file || 'app.py'}", line 8, in <module>\n    ${k.toLowerCase()} = os.environ["${k}"]\n                 ~~~~~~~~~~^^^^^^^\nKeyError: '${k}'`,
          );
      if (a.db) {
        const url = c.env[a.db] || img.env[a.db] || '';
        const host = (url.match(/@([^:/]+)/) || [])[1];
        const ok =
          host &&
          (c.compose
            ? this.dk.cs.some(o => o.compose === c.compose && o.svc === host && o.status === 'running')
            : this.dk.cs.some(
                o => o.name === host && o.net === c.net && c.net !== 'bridge' && o.status === 'running',
              ));
        if (!ok)
          return crash(
            `sqlalchemy.exc.OperationalError: (psycopg.OperationalError) connection failed: ${host === 'localhost' || host === '127.0.0.1' ? `connection to server at "${host}", port 5432 failed: Connection refused\n\tIs the server running on that host and accepting TCP/IP connections?\n(hint: inside a container, localhost is the container itself)` : `could not translate host name "${host || '?'}" to address: Name or service not known`}`,
          );
      }
      c.host = /0\.0\.0\.0/.test(cmd) ? '0.0.0.0' : '127.0.0.1';
      c.port = +((cmd.match(/--port[ =](\d+)/) || [])[1] || a.port || 8000);
      c.logs.push(
        `INFO:     Started server process [1]`,
        `INFO:     Application startup complete.`,
        `INFO:     Uvicorn running on http://${c.host}:${c.port} (Press CTRL+C to quit)`,
      );
      return;
    }
  }
  reply(c, cp, path) {
    const img = this.dk.images[c.image];
    if (c.port !== cp) return { err: '(56) Recv failure: Connection reset by peer' };
    if (c.host === '127.0.0.1') return { err: '(52) Empty reply from server' };
    if (img.kind === 'nginx')
      return {
        s: 200,
        h: { 'content-type': 'text/html' },
        b: '<!DOCTYPE html>\n<html><head><title>Welcome to nginx!</title></head>\n<body><h1>Welcome to nginx!</h1></body></html>',
      };
    if (img.kind === 'app') {
      const a = img.app || {};
      c.logs.push(`INFO:     172.17.0.1:51234 - "GET ${path} HTTP/1.1" 200 OK`);
      const r = (a.routes || {})[path];
      return r
        ? { s: 200, b: r }
        : path === '/'
          ? { s: 200, b: a.body || { status: 'ok' } }
          : { s: 404, b: { detail: 'Not Found' } };
    }
    return { err: '(52) Empty reply from server' };
  }
  c_docker(x, stdin) {
    const [s, ...a] = x;
    const f = this['dk_' + (s || '').replace(/-/g, '_')];
    if (!s) return 'Usage:  docker [OPTIONS] COMMAND';
    if (s === 'compose') return this.compose(a);
    if (s === 'container' && a[0]) {
      return this.c_docker([a[0] === 'ls' ? 'ps' : a[0], ...a.slice(1)]);
    }
    if (s === 'image' && a[0]) {
      return this.c_docker([a[0] === 'ls' ? 'images' : a[0] === 'rm' ? 'rmi' : a[0], ...a.slice(1)]);
    }
    if (!f) return this.err(`docker: '${s}' is not a docker command.\nSee 'docker --help'`);
    return f.call(this, a, stdin);
  }
  c_docker_compose(x) {
    return this.compose(x);
  }
  dk_version() {
    return 'Docker version 27.3.1 (simulated engine)';
  }
  dk_pull(a) {
    const r = normImg(a[0] || '');
    if (!this.pullImg(r))
      return this.err(
        `Error response from daemon: pull access denied for ${r.split(':')[0]}, repository does not exist or may require 'docker login'`,
      );
    return `${r.split(':')[1]}: Pulling from library/${r.split(':')[0]}\nDigest: sha256:${hex(32)}\nStatus: Downloaded newer image for ${r}\ndocker.io/library/${r}`;
  }
  dk_images() {
    return [
      'REPOSITORY            TAG       IMAGE ID       CREATED          SIZE',
      ...Object.entries(this.dk.images).map(([r, i]) => {
        const [n, t] = r.split(':');
        return `${pad(n, 21)} ${pad(t, 9)} ${i.id} ${pad(i.created, 16)} ${human(i.size)}`;
      }),
    ].join('\n');
  }
  dk_ps(a) {
    const all = a.includes('-a') || a.includes('--all');
    const q = a.includes('-q');
    const cs = this.dk.cs.filter(c => all || c.status === 'running');
    if (q) return cs.map(c => c.id).join('\n');
    return [
      'CONTAINER ID   IMAGE                 COMMAND                  STATUS                     PORTS                    NAMES',
      ...cs.map(
        c =>
          `${c.id}   ${pad(c.image.replace(':latest', ''), 21)} ${pad('"' + (c.cmd || this.dk.images[c.image]?.cmd || '').slice(0, 20) + '…"', 24)} ${pad(c.status === 'running' ? C.g + 'Up 4 seconds' + C.o : C.r + `Exited (${c.exit}) 2 seconds ago` + C.o, 30)} ${pad(c.status === 'running' ? c.ports.map(([h, p]) => `0.0.0.0:${h}->${p}/tcp`).join(', ') : '', 24)} ${c.name}`,
      ),
    ].join('\n');
  }
  dk_run(a) {
    const o = { ports: [], env: {}, vols: [] };
    let i = 0,
      d = false,
      rm = false;
    for (; i < a.length; i++) {
      const t = a[i];
      if (!t.startsWith('-')) break;
      if (t === '-d' || t === '--detach') d = true;
      else if (t === '--rm') rm = true;
      else if (/^-(it|ti|i|t)$/.test(t)) {
      } else if (t === '-p' || t === '--publish') {
        const [h, c] = a[++i].split(':').slice(-2);
        o.ports.push([h, c]);
      } else if (t === '--name') o.name = a[++i];
      else if (t === '-e' || t === '--env') {
        const [k, ...v] = a[++i].split('=');
        o.env[k] = v.length ? v.join('=') : (this.env[k] ?? '');
      } else if (t === '--env-file') {
        const p = this.res(a[++i]);
        if (!this.isFile(p)) return this.err(`docker: open ${a[i]}: no such file or directory.`, 125);
        Object.assign(o.env, envList(this.fs[p].split('\n').filter(l => l && !l.startsWith('#'))));
      } else if (t === '-v' || t === '--volume') {
        o.vols.push(a[++i]);
      } else if (t === '--network' || t === '--net') o.net = a[++i];
      else if (
        t === '--restart' ||
        t === '-w' ||
        t === '--workdir' ||
        t === '--user' ||
        t === '-u' ||
        t === '--memory' ||
        t === '--cpus'
      )
        i++;
      else if (/^-d/.test(t) && t.length > 2) {
        d = true;
      }
    }
    const img = a[i];
    if (!img) return this.err('"docker run" requires at least 1 argument.', 125);
    o.image = normImg(img);
    o.cmd = a.slice(i + 1).join(' ');
    let pre = '';
    if (!this.dk.images[o.image]) {
      if (!this.pullImg(o.image))
        return this.err(
          `Unable to find image '${o.image}' locally\ndocker: Error response from daemon: pull access denied for ${o.image.split(':')[0]}, repository does not exist or may require 'docker login'.`,
          125,
        );
      pre = `Unable to find image '${o.image}' locally\n${o.image.split(':')[1]}: Pulling from library/${o.image.split(':')[0]}\nStatus: Downloaded newer image for ${o.image}\n`;
    }
    if (o.name && this.findC(o.name)?.name === o.name)
      return this.err(
        `docker: Error response from daemon: Conflict. The container name "/${o.name}" is already in use by container "${this.findC(o.name).id}". You have to remove (or rename) that container to be able to reuse that name.`,
        125,
      );
    for (const [h] of o.ports) {
      const u = this.dk.cs.find(c => c.status === 'running' && c.ports.some(([x]) => x === h));
      if (u)
        return this.err(
          `docker: Error response from daemon: driver failed programming external connectivity on endpoint: Bind for 0.0.0.0:${h} failed: port is already allocated.`,
          125,
        );
      if (this.procs.some(p => String(p.port) === h))
        return this.err(
          `docker: Error response from daemon: Ports are not available: listen tcp 0.0.0.0:${h}: bind: address already in use.`,
          125,
        );
    }
    if (o.net && !this.dk.nets.includes(o.net))
      return this.err(`docker: Error response from daemon: network ${o.net} not found.`, 125);
    for (const v of o.vols) {
      const n = v.split(':')[0];
      if (!n.startsWith('/') && !n.startsWith('.') && !this.dk.vols[n]) this.dk.vols[n] = { init: false };
    }
    const c = this.mkC(o);
    this.dk.cs.push(c);
    this.boot(c);
    this.dk.runs = (this.dk.runs || 0) + 1;
    if (rm && c.status === 'exited') {
      this.dk.cs = this.dk.cs.filter(x => x !== c);
      return pre + c.logs.join('\n');
    }
    if (!d) return { out: pre + c.logs.join('\n'), code: c.status === 'exited' ? c.exit : 0 };
    return pre + c.id + hex(52);
  }
  dk_logs(a) {
    const c = this.findC(a.filter(t => !t.startsWith('-')).pop() || '');
    if (!c) return this.err(`Error response from daemon: No such container: ${a.pop()}`);
    return c.logs.join('\n');
  }
  dk_stop(a) {
    for (const n of a) {
      const c = this.findC(n);
      if (!c) return this.err(`Error response from daemon: No such container: ${n}`);
      c.status = 'exited';
      c.exit = 0;
    }
    return a.join('\n');
  }
  dk_kill(a) {
    return this.dk_stop(a);
  }
  dk_start(a) {
    for (const n of a) {
      const c = this.findC(n);
      if (!c) return this.err(`Error response from daemon: No such container: ${n}`);
      this.boot(c);
    }
    return a.join('\n');
  }
  dk_restart(a) {
    return this.dk_start(a);
  }
  dk_rm(a) {
    const f = a.includes('-f');
    for (const n of a.filter(t => !t.startsWith('-'))) {
      const c = this.findC(n);
      if (!c) return this.err(`Error response from daemon: No such container: ${n}`);
      if (c.status === 'running' && !f)
        return this.err(
          `Error response from daemon: cannot remove container "/${c.name}": container is running: stop the container before removing or force remove`,
        );
      this.dk.cs = this.dk.cs.filter(x => x !== c);
    }
    return a.filter(t => !t.startsWith('-')).join('\n');
  }
  dk_rmi(a) {
    for (const n of a.filter(t => !t.startsWith('-'))) {
      const r = normImg(n);
      if (!this.dk.images[r]) return this.err(`Error response from daemon: No such image: ${r}`);
      const u = this.dk.cs.find(c => c.image === r);
      if (u && !a.includes('-f'))
        return this.err(
          `Error response from daemon: conflict: unable to remove repository reference "${n}" - container ${u.id} is using its referenced image`,
        );
      delete this.dk.images[r];
    }
    return 'Untagged: ' + a.join(' ');
  }
  dk_tag(a) {
    const s = normImg(a[0]),
      d = normImg(a[1] || '');
    if (!this.dk.images[s]) return this.err(`Error response from daemon: No such image: ${s}`);
    this.dk.images[d] = this.dk.images[s];
    return '';
  }
  dk_login() {
    this.dk.login = true;
    return C.g + 'Login Succeeded' + C.o;
  }
  dk_push(a) {
    const r = normImg(a[0] || '');
    if (!this.dk.images[r])
      return this.err(`An image does not exist locally with the tag: ${r.split(':')[0]}`);
    if (!r.includes('/'))
      return this.err(
        `denied: requested access to the resource is denied (tag it as <registry or user>/${r.split(':')[0]} first)`,
      );
    if (!this.dk.login) return this.err('unauthorized: authentication required (run docker login)');
    this.dk.pushed = (this.dk.pushed || []).concat(r);
    return `The push refers to repository [${r.split(':')[0]}]\n${hex(12)}: Pushed\n${r.split(':')[1]}: digest: sha256:${hex(32)} size: 1786`;
  }
  dk_exec(a) {
    const fl = [];
    while (a[0] && a[0].startsWith('-')) {
      if (a[0] === '-e' || a[0] === '-w' || a[0] === '-u') a.shift();
      fl.push(a.shift());
    }
    const c = this.findC(a.shift() || '');
    if (!c) return this.err('Error response from daemon: No such container');
    if (c.status !== 'running')
      return this.err(`Error response from daemon: container ${c.id} is not running`);
    if (!a.length || (/^(sh|bash|\/bin\/sh|\/bin\/bash)$/.test(a[0]) && a.length === 1)) {
      this.inside = c;
      return { out: C.d + '(you are now inside the container — type exit to leave)' + C.o, code: 0 };
    }
    return this.inCont(a.join(' '), c);
  }
  inCont(line, c = this.inside) {
    const [cmd, ...x] = line.split(/\s+/);
    const img = this.dk.images[c.image];
    const env = { PATH: '/usr/local/bin:/usr/bin:/bin', HOSTNAME: c.id, ...img.env, ...c.env };
    const r = (o, code = 0) => {
      if (code === 0) this.ok.push(line);
      this.outs.push(o);
      this.last = { line, code, out: o };
      return o;
    };
    if (cmd === 'exit') {
      this.inside = null;
      return r('');
    }
    if (cmd === 'env' || cmd === 'printenv')
      return r(
        x[0]
          ? (env[x[0]] ?? '')
          : Object.entries(env)
              .map(([k, v]) => k + '=' + v)
              .join('\n'),
      );
    if (cmd === 'hostname') return r(c.id);
    if (cmd === 'whoami') return r(img.user || 'root');
    if (cmd === 'pwd') return r(img.workdir || '/');
    if (cmd === 'ls') {
      const d = (x.filter(t => !t.startsWith('-'))[0] || img.workdir || '/').replace(/\/$/, '');
      const ks = new Set(
        Object.keys(img.files)
          .filter(f => f.startsWith(d + '/'))
          .map(f => f.slice(d.length + 1).split('/')[0]),
      );
      return r([...ks].sort().join('  ') || '');
    }
    if (cmd === 'cat') {
      const p = x[0].startsWith('/') ? x[0] : (img.workdir || '') + '/' + x[0];
      return img.files[p] !== undefined
        ? r(img.files[p])
        : r(C.r + `cat: ${x[0]}: No such file or directory` + C.o, 1);
    }
    if (cmd === 'ps')
      return r(`PID   USER     COMMAND\n    1 root     ${c.cmd || img.cmd}\n   12 root     ${line}`);
    if (cmd === 'curl') {
      const u = x.find(t => !t.startsWith('-')) || '';
      const port = +((u.match(/:(\d+)/) || [])[1] || 80);
      if (port === c.port) return r(JSON.stringify((img.app && img.app.body) || { status: 'ok' }));
      return r(C.r + `curl: (7) Failed to connect to localhost port ${port}: Connection refused` + C.o, 7);
    }
    if (cmd === 'python' || cmd === 'python3') return r('Python 3.12.7');
    if (cmd === 'pip' && x[0] === 'list')
      return r(['Package    Version', ...(img.deps || []).map(d => pad(d, 10) + ' latest')].join('\n'));
    return r(C.r + `sh: ${cmd}: not found` + C.o, 127);
  }
  dk_inspect(a) {
    const c = this.findC(a.filter(t => !t.startsWith('-'))[0] || '');
    if (!c) {
      const im = this.dk.images[normImg(a[0] || '')];
      if (im)
        return JSON.stringify(
          [
            {
              Id: 'sha256:' + im.id,
              Config: {
                Env: Object.entries(im.env).map(([k, v]) => k + '=' + v),
                Cmd: [im.cmd],
                ExposedPorts: Object.fromEntries((im.expose || []).map(p => [p + '/tcp', {}])),
                WorkingDir: im.workdir || '',
              },
              Size: im.size,
            },
          ],
          null,
          2,
        );
      return this.err('Error: No such object');
    }
    return JSON.stringify(
      [
        {
          Id: c.id,
          Name: '/' + c.name,
          State: { Status: c.status, Running: c.status === 'running', ExitCode: c.exit },
          Config: {
            Image: c.image,
            Env: Object.entries({ ...this.dk.images[c.image].env, ...c.env }).map(([k, v]) => k + '=' + v),
            Cmd: [c.cmd || this.dk.images[c.image].cmd],
          },
          HostConfig: {
            PortBindings: Object.fromEntries(c.ports.map(([h, p]) => [p + '/tcp', [{ HostPort: h }]])),
          },
          Mounts: c.vols.map(v => ({ Source: v.split(':')[0], Destination: v.split(':')[1] })),
          NetworkSettings: { Networks: { [c.net]: {} } },
        },
      ],
      null,
      2,
    );
  }
  dk_network(a) {
    if (a[0] === 'create') {
      this.dk.nets.push(a[1]);
      return hex(64);
    }
    if (a[0] === 'ls')
      return [
        'NETWORK ID     NAME      DRIVER',
        ...this.dk.nets.map(n => `${hex(12)}   ${pad(n, 9)} bridge`),
      ].join('\n');
    if (a[0] === 'connect') {
      const c = this.findC(a[2]);
      if (c) c.net = a[1];
      return '';
    }
    return '';
  }
  dk_volume(a) {
    if (a[0] === 'create') {
      this.dk.vols[a[1]] = { init: false };
      return a[1];
    }
    if (a[0] === 'ls')
      return ['DRIVER    VOLUME NAME', ...Object.keys(this.dk.vols).map(v => 'local     ' + v)].join('\n');
    if (a[0] === 'rm') {
      delete this.dk.vols[a[1]];
      return a[1];
    }
    return '';
  }
  dk_system(a) {
    if (a[0] === 'prune') {
      const n = this.dk.cs.filter(c => c.status !== 'running').length;
      this.dk.cs = this.dk.cs.filter(c => c.status === 'running');
      return `Deleted Containers: ${n}\nTotal reclaimed space: 1.2GB`;
    }
    if (a[0] === 'df')
      return (
        'TYPE         TOTAL   ACTIVE   SIZE\nImages       ' +
        Object.keys(this.dk.images).length +
        '       -        ' +
        human(Object.values(this.dk.images).reduce((a, i) => a + i.size, 0))
      );
    return '';
  }
  dk_stats() {
    return [
      'CONTAINER ID   NAME        CPU %   MEM USAGE',
      ...this.dk.cs
        .filter(c => c.status === 'running')
        .map(
          c =>
            `${c.id}   ${pad(c.name, 11)} ${(Math.random() * 3).toFixed(2)}%   ${Math.round(20 + Math.random() * 80)}MiB`,
        ),
    ].join('\n');
  }
  dk_build(a, stdin) {
    const { fl, pos, val } = this.flags(a, 't,f,tag,file');
    const tag = normImg(val.t || val.tag || '');
    const ctx = this.res(pos[0] || '.');
    const df = this.res(val.f || val.file || ctx + '/Dockerfile');
    if (!this.isFile(df))
      return this.err(
        `ERROR: failed to solve: failed to read dockerfile: open Dockerfile: no such file or directory`,
      );
    const ign = this.isFile(ctx + '/.dockerignore')
      ? this.fs[ctx + '/.dockerignore']
          .split('\n')
          .map(s => s.trim())
          .filter(s => s && !s.startsWith('#'))
      : [];
    const ignored = p =>
      ign.some(g => {
        g = g.replace(/^\.?\//, '').replace(/\/$/, '');
        const r = p.slice(ctx.length + 1);
        return (
          globRe(g).test(r) ||
          r.startsWith(g + '/') ||
          globRe(g).test(r.split('/')[0]) ||
          globRe('**/' + g).test(r)
        );
      });
    const lines = this.fs[df]
      .split('\n')
      .map(l => l.trim())
      .filter(l => l && !l.startsWith('#'));
    const steps = [];
    let img = null,
      key = '',
      miss = false,
      wd = '/',
      env = {},
      deps = [],
      files = {},
      expose = [],
      cmd = null,
      entry = null,
      user = null,
      size = 0,
      ctxSize = 0;
    const out = [];
    const t0 = Date.now();
    for (const f of this.walk(ctx)) if (!ignored(f)) ctxSize += this.size(f);
    out.push(
      `[+] Building (simulated)`,
      ` => [internal] load build definition from Dockerfile`,
      ` => [internal] load .dockerignore`,
      ` => [internal] load build context  ${C.d}transferring context: ${human(ctxSize)}${C.o}`,
    );
    const total = lines.filter(l => /^(FROM|RUN|COPY|ADD|WORKDIR)/i.test(l)).length;
    let n = 0;
    for (const l of lines) {
      const [ins, ...r] = l.split(/\s+/);
      const I = ins.toUpperCase();
      const arg = r.join(' ');
      if (I === 'FROM') {
        const ref = normImg(r[0]);
        if (!baseOf(ref))
          return this.err(
            out.join('\n') +
              `\nERROR: failed to solve: ${ref}: failed to resolve source metadata for docker.io/library/${ref}: pull access denied, repository does not exist or may require authorization`,
          );
        this.pullImg(ref);
        const b = this.dk.images[ref];
        size = b.size;
        key = ref;
        n++;
        out.push(` => [${n}/${total}] FROM docker.io/library/${ref}`);
        img = ref;
        continue;
      }
      if (!img)
        return this.err(
          'ERROR: failed to solve: no build stage in current context (Dockerfile must start with FROM)',
        );
      if (I === 'WORKDIR') {
        wd = arg.startsWith('/') ? arg : wd.replace(/\/$/, '') + '/' + arg;
        key += '|W' + wd;
        n++;
        out.push(` => ${miss || !this.dk.cache.has(key) ? '' : 'CACHED '}[${n}/${total}] WORKDIR ${wd}`);
        this.dk.cache.has(key) || (miss = true);
        this.dk.cache.add(key);
        continue;
      }
      if (I === 'ENV') {
        const m = arg.match(/^(\w+)[= ](.*)$/);
        if (m) env[m[1]] = m[2].replace(/^"|"$/g, '');
        key += '|E' + arg;
        continue;
      }
      if (I === 'EXPOSE') {
        expose.push(...r);
        continue;
      }
      if (I === 'USER') {
        user = r[0];
        continue;
      }
      if (I === 'ARG' || I === 'LABEL' || I === 'HEALTHCHECK') continue;
      if (I === 'CMD' || I === 'ENTRYPOINT') {
        let v = arg;
        try {
          if (v.startsWith('[')) v = JSON.parse(v).join(' ');
        } catch {
          return this.err(`ERROR: failed to parse ${I}: invalid JSON array ${arg}`);
        }
        if (I === 'CMD') cmd = v;
        else entry = v;
        continue;
      }
      if (I === 'COPY' || I === 'ADD') {
        const srcs = r.filter(s => !s.startsWith('--'));
        const dst = srcs.pop();
        let h = '';
        const added = {};
        for (const s of srcs) {
          const p = this.res(ctx + '/' + s);
          if (this.isFile(p) && !ignored(p)) {
            h += p + this.fs[p];
            const to =
              dst.endsWith('/') || dst === '.' || srcs.length > 1
                ? (dst.startsWith('/') ? dst : wd + '/' + dst).replace(/\/\.?$/, '') +
                  '/' +
                  p.split('/').pop()
                : dst.startsWith('/')
                  ? dst
                  : wd + '/' + dst;
            added[to.replace(/\/\.\//, '/')] = this.fs[p];
            size += this.size(p);
          } else if (this.isDir(p)) {
            for (const f of this.walk(p)) {
              if (ignored(f)) continue;
              h += f + this.fs[f];
              const base = (dst.startsWith('/') ? dst : wd.replace(/\/$/, '') + '/' + dst).replace(
                /\/\.?$/,
                '',
              );
              added[base + f.slice(p.length)] = this.fs[f];
              size += this.size(f);
            }
          } else
            return this.err(
              out.join('\n') +
                `\n${C.r}ERROR: failed to solve: failed to compute cache key: failed to calculate checksum of ref: "/${s}": not found${C.o}`,
            );
        }
        key += '|C' + arg + '#' + h.length + ':' + [...h].reduce((a, c) => (a * 31 + c.charCodeAt(0)) | 0, 0);
        n++;
        const hit = !miss && this.dk.cache.has(key);
        if (!hit) miss = true;
        this.dk.cache.add(key);
        steps.push({ i: l, cached: hit });
        out.push(` => ${hit ? C.g + 'CACHED ' + C.o : ''}[${n}/${total}] ${l}`);
        Object.assign(files, added);
        continue;
      }
      if (I === 'RUN') {
        key += '|R' + arg;
        n++;
        const hit = !miss && this.dk.cache.has(key);
        if (!hit) miss = true;
        this.dk.cache.add(key);
        steps.push({ i: l, cached: hit });
        const pm = arg.match(/pip3? install(.*)/);
        if (pm) {
          const rr = pm[1].match(/-r\s+(\S+)/);
          let pk = pm[1]
            .replace(/-r\s+\S+/, '')
            .split(/\s+/)
            .filter(t => t && !t.startsWith('-'));
          if (rr) {
            const rp = rr[1].startsWith('/') ? rr[1] : wd.replace(/\/$/, '') + '/' + rr[1];
            if (files[rp] === undefined)
              return this.err(
                out.join('\n') +
                  ` => ERROR [${n}/${total}] ${l}\n${C.r}ERROR: Could not open requirements file: [Errno 2] No such file or directory: '${rr[1]}'\nERROR: failed to solve: process "/bin/sh -c ${arg}" did not complete successfully: exit code: 1${C.o}`,
              );
            pk = pk.concat(
              files[rp]
                .split('\n')
                .map(s => s.trim().split(/[=<>]/)[0])
                .filter(Boolean),
            );
          }
          deps.push(...pk);
          size += pk.length * 14e6;
        }
        if (/npm (ci|install)/.test(arg)) {
          size += 80e6;
          deps.push('node_modules');
        }
        if (/apt-get install/.test(arg)) size += 60e6;
        out.push(
          ` => ${hit ? C.g + 'CACHED ' + C.o : ''}[${n}/${total}] ${l}${hit ? '' : C.d + '  ' + (1 + Math.random() * 9).toFixed(1) + 's' + C.o}`,
        );
        continue;
      }
      return this.err(`ERROR: failed to solve: dockerfile parse error on line: unknown instruction: ${ins}`);
    }
    if (!tag || tag === ':latest') {
      out.push(' => exporting to image', '  => writing image sha256:' + hex(16));
    } else out.push(' => exporting to image', `  => naming to docker.io/library/${tag}`);
    const appFile = Object.keys(this.apps).find(
      f => (cmd || entry || '').includes(f.replace(/\.py$/, '')) || (cmd || entry || '').includes(f),
    );
    const base = this.dk.images[img];
    const im = {
      id: hex(12),
      size,
      env,
      files,
      deps,
      expose,
      cmd: [entry, cmd].filter(Boolean).join(' ') || base.cmd,
      workdir: wd,
      user,
      created: 'Less than a second ago',
      kind: appFile ? 'app' : base.kind,
      port: base.port,
      app: appFile ? { ...this.apps[appFile], file: appFile } : null,
      steps,
    };
    if (tag && tag !== ':latest') this.dk.images[tag] = im;
    this.dk.lastBuild = { tag, steps, size, ctxSize };
    this.dk.builds = (this.dk.builds || 0) + 1;
    out.push(`${C.g}✓ built ${tag || '<none>'} — ${human(size)}${C.o}`);
    return out.join('\n');
  }
  compose(a) {
    const { fl, pos, val } = this.flags(a, 'f,file');
    const sub = pos[0];
    const fp = [val.f, 'compose.yaml', 'compose.yml', 'docker-compose.yml', 'docker-compose.yaml']
      .filter(Boolean)
      .map(p => this.res(p))
      .find(p => this.isFile(p));
    if (!fp) return this.err('no configuration file provided: not found');
    let y;
    try {
      y = yaml(this.fs[fp]);
    } catch (e) {
      return this.err('yaml: ' + e.message);
    }
    const proj =
      this.cwd
        .split('/')
        .pop()
        .replace(/[^a-z0-9]/gi, '')
        .toLowerCase() || 'app';
    const svcs = y.services || {};
    if (typeof svcs !== 'object' || !Object.keys(svcs).length) return this.err('services must be a mapping');
    if (sub === 'up') {
      const out = [];
      const order = [];
      const seen = new Set();
      const visit = s => {
        if (seen.has(s)) return;
        seen.add(s);
        const dep = svcs[s].depends_on;
        for (const d of Array.isArray(dep) ? dep : Object.keys(dep || {})) if (svcs[d]) visit(d);
        order.push(s);
      };
      Object.keys(svcs).forEach(visit);
      for (const s of order) {
        const d = svcs[s] || {};
        let ref = d.image;
        if (d.build) {
          const ctx = typeof d.build === 'string' ? d.build : d.build.context || '.';
          ref = `${proj}-${s}:latest`;
          const r = this.dk_build(['-t', ref, ctx]);
          if (this.last && r.code) return r;
          if (typeof r === 'object' && r.code) return { out: out.join('\n') + '\n' + r.out, code: 1 };
        }
        if (!ref)
          return this.err(
            `service "${s}" has neither an image nor a build context specified: invalid compose project`,
          );
        if (!this.dk.images[normImg(ref)] && !this.pullImg(ref))
          return this.err(`Error response from daemon: pull access denied for ${ref}`);
        const name = d.container_name || `${proj}-${s}-1`;
        this.dk.cs = this.dk.cs.filter(c => c.name !== name);
        const ports = (d.ports || []).map(p => String(p).replace(/"/g, '').split(':').slice(-2));
        const c = this.mkC({
          name,
          image: ref,
          ports,
          env: envList(d.environment),
          vols: (d.volumes || []).map(String),
          compose: proj,
          net: proj + '_default',
          cmd: d.command || '',
        });
        c.svc = s;
        for (const v of c.vols) {
          const n = v.split(':')[0];
          if (!n.startsWith('.') && !n.startsWith('/') && !this.dk.vols[n]) this.dk.vols[n] = { init: false };
        }
        if (d.env_file) {
          const p = this.res(d.env_file);
          if (this.isFile(p))
            Object.assign(c.env, envList(this.fs[p].split('\n').filter(l => l && !l.startsWith('#'))));
        }
        this.dk.cs.push(c);
        this.boot(c);
        out.push(
          ` ${c.status === 'running' ? C.g + '✔' : C.r + '✘'}${C.o} Container ${name}  ${c.status === 'running' ? 'Started' : 'Exited (' + c.exit + ')'}`,
        );
      }
      if (!this.dk.nets.includes(proj + '_default')) this.dk.nets.push(proj + '_default');
      this.dk.composeUps = (this.dk.composeUps || 0) + 1;
      return out.join('\n');
    }
    if (sub === 'down') {
      const n = this.dk.cs.filter(c => c.compose === proj).length;
      this.dk.cs = this.dk.cs.filter(c => c.compose !== proj);
      if (a.includes('-v'))
        for (const s of Object.values(svcs))
          for (const v of s.volumes || []) delete this.dk.vols[String(v).split(':')[0]];
      return ` ✔ ${n} containers removed`;
    }
    if (sub === 'ps')
      return [
        'NAME                 SERVICE   STATUS              PORTS',
        ...this.dk.cs
          .filter(c => c.compose === proj)
          .map(
            c =>
              `${pad(c.name, 20)} ${pad(c.svc, 9)} ${pad(c.status === 'running' ? 'running' : 'exited (' + c.exit + ')', 19)} ${c.ports.map(([h, p]) => `0.0.0.0:${h}->${p}/tcp`).join(', ')}`,
          ),
      ].join('\n');
    if (sub === 'logs') {
      const s = pos[1];
      return this.dk.cs
        .filter(c => c.compose === proj && (!s || c.svc === s))
        .map(c => c.logs.map(l => `${C.b}${c.svc}-1${C.o}  | ${l}`).join('\n'))
        .join('\n');
    }
    if (sub === 'restart' || sub === 'start') {
      for (const c of this.dk.cs.filter(c => c.compose === proj && (!pos[1] || c.svc === pos[1])))
        this.boot(c);
      return ' ✔ restarted';
    }
    if (sub === 'config') return JSON.stringify(y, null, 2);
    return this.err(`unknown docker compose command: ${sub}`);
  }
}
