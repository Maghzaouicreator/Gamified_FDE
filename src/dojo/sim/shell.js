/* Filesystem, processes and the Linux commands */
class ShellSim {
  constructor(setup = {}) {
    this.fs = {};
    this.dirs = new Set(['/', '/home', HOME, '/tmp', '/var', '/var/log', '/etc', '/usr', '/usr/bin']);
    this.sizes = {};
    this.modes = {};
    this.cwd = HOME;
    this.env = { HOME, USER: 'fde', PATH: '/usr/local/bin:/usr/bin:/bin', SHELL: '/bin/bash' };
    this.hist = [];
    this.ok = [];
    this.outs = [];
    this.procs = [];
    this.services = {};
    this.api = setup.api || [];
    this.apiCalls = 0;
    this.apps = setup.apps || {};
    this.disk = setup.disk || 20e9;
    this.inside = null;
    this.edits = {};
    for (const [p, c] of Object.entries(setup.fs || {})) this.write(this.res(p), c);
    for (const [p, s] of Object.entries(setup.sizes || {})) this.sizes[this.res(p)] = s;
    for (const d of setup.dirs || []) this.mkdirp(this.res(d));
    if (setup.cwd) {
      this.cwd = this.res(setup.cwd);
      this.mkdirp(this.cwd);
    }
    this.procs = (setup.procs || []).map(p => ({ ...p }));
    this.services = JSON.parse(JSON.stringify(setup.services || {}));
    Object.assign(this.env, setup.env || {});
    this.dk = {
      images: {},
      cs: [],
      nets: ['bridge', 'host', 'none'],
      vols: {},
      cache: new Set(),
      lastBuild: null,
      login: false,
    };
    for (const i of setup.images || []) this.pullImg(i);
    for (const c of setup.containers || []) this.dk.cs.push(this.mkC(c));
    this.g = null;
    if (setup.git) this.gitSeed(setup.git);
  }
  res(p) {
    if (!p) return this.cwd;
    p = String(p);
    if (p === '~' || p.startsWith('~/')) p = HOME + p.slice(1);
    if (!p.startsWith('/')) p = this.cwd.replace(/\/$/, '') + '/' + p;
    const o = [];
    for (const s of p.split('/')) {
      if (!s || s === '.') continue;
      if (s === '..') o.pop();
      else o.push(s);
    }
    return '/' + o.join('/');
  }
  mkdirp(p) {
    const s = p.split('/').filter(Boolean);
    let c = '';
    for (const x of s) {
      c += '/' + x;
      this.dirs.add(c);
    }
    this.dirs.add('/');
  }
  write(p, c) {
    this.mkdirp(p.slice(0, p.lastIndexOf('/')) || '/');
    this.fs[p] = c;
    delete this.sizes[p];
  }
  isDir(p) {
    return this.dirs.has(p);
  }
  isFile(p) {
    return p in this.fs;
  }
  size(p) {
    return this.sizes[p] ?? (this.fs[p] || '').length;
  }
  kids(d) {
    const pre = d === '/' ? '/' : d + '/';
    const s = new Set();
    for (const p of [...Object.keys(this.fs), ...this.dirs]) {
      if (p.startsWith(pre) && p !== d) {
        const n = p.slice(pre.length).split('/')[0];
        if (n) s.add(n);
      }
    }
    return [...s].sort();
  }
  walk(d) {
    const pre = d === '/' ? '/' : d + '/';
    return Object.keys(this.fs)
      .filter(p => p.startsWith(pre))
      .sort();
  }
  rel(p) {
    const r = this.g?.root;
    return r && p.startsWith(r + '/') ? p.slice(r.length + 1) : p;
  }
  run(line) {
    line = line.trim();
    if (!line) return '';
    this.hist.push(line);
    if (this.inside) return this.inCont(line);
    const toks = tokenize(line, this.env);
    const chains = [];
    let cur = [],
      ops = [];
    for (const t of toks) {
      if (t && t.op && ['&&', '||', ';'].includes(t.op)) {
        chains.push(cur);
        ops.push(t.op);
        cur = [];
      } else cur.push(t);
    }
    chains.push(cur);
    let out = [],
      code = 0;
    for (let i = 0; i < chains.length; i++) {
      if (i > 0 && ((ops[i - 1] === '&&' && code !== 0) || (ops[i - 1] === '||' && code === 0))) continue;
      const r = this.pipe(chains[i]);
      code = r.code;
      if (r.out !== '') out.push(r.out);
    }
    const o = out.join('\n');
    if (code === 0) this.ok.push(line);
    this.outs.push(o);
    this.last = { line, code, out: o };
    return o;
  }
  pipe(toks) {
    const segs = [[]];
    let redir = null;
    for (let i = 0; i < toks.length; i++) {
      const t = toks[i];
      if (t && t.op === '|') segs.push([]);
      else if (t && (t.op === '>' || t.op === '>>')) {
        redir = { op: t.op, f: toks[i + 1] };
        i++;
      } else if (t && t.op) {
      } else segs[segs.length - 1].push(t);
    }
    let stdin = null,
      r = { out: '', code: 0 };
    for (const s of segs) {
      if (!s.length) continue;
      const asg = s[0].match && s[0].match(/^(\w+)=(.*)$/);
      if (asg && s.length === 1) {
        this.env[asg[1]] = asg[2];
        r = { out: '', code: 0 };
        continue;
      }
      r = this.exec(s, stdin);
      stdin = r.out;
    }
    if (redir && redir.f) {
      const p = this.res(redir.f);
      if (this.isDir(p)) return { out: C.r + 'bash: ' + redir.f + ': Is a directory' + C.o, code: 1 };
      const txt = r.out.replace(/\x1b./g, '');
      this.write(
        p,
        (redir.op === '>>' && this.fs[p] ? this.fs[p].replace(/\n?$/, '\n') : '') + txt + (txt ? '\n' : ''),
      );
      this.edits[p] = 1;
      return { out: '', code: r.code };
    }
    return r;
  }
  err(m, code = 1) {
    return { out: C.r + m + C.o, code };
  }
  exec(a, stdin) {
    const [c, ...x] = a;
    const f = this['c_' + c.replace(/[^\w]/g, '_')];
    if (c === 'sudo') return this.exec(x, stdin);
    if (c.startsWith('./') || (c.startsWith('/') && this.isFile(this.res(c))))
      return this.script(this.res(c), true);
    if (!f) return this.err(`bash: ${c}: command not found`, 127);
    try {
      const r = f.call(this, x, stdin, a);
      return typeof r === 'string' ? { out: r, code: 0 } : r;
    } catch (e) {
      return this.err(String(e.message || e));
    }
  }
  flags(x, withVal = '') {
    const fl = new Set(),
      pos = [],
      val = {};
    for (let i = 0; i < x.length; i++) {
      const t = x[i];
      if (t.startsWith('--')) {
        const [k, v] = t.slice(2).split('=');
        if (v !== undefined) val[k] = v;
        else if (withVal.split(',').includes(k) && i + 1 < x.length) {
          val[k] = x[++i];
        } else fl.add(k);
      } else if (t.startsWith('-') && t.length > 1 && !/^-\d/.test(t)) {
        const ks = t.slice(1);
        if (withVal.split(',').includes(ks[0])) {
          if (ks.length === 1) {
            if (i + 1 < x.length) val[ks] = x[++i];
          } else val[ks[0]] = ks.slice(1);
        } else for (const k of ks) fl.add(k);
      } else pos.push(t);
    }
    return { fl, pos, val };
  }
  input(files, stdin, cmd) {
    if (!files.length) return stdin ?? '';
    let o = [];
    for (const f of files) {
      const p = this.res(f);
      if (this.isDir(p)) throw new Error(`${cmd}: ${f}: Is a directory`);
      if (!this.isFile(p)) throw new Error(`${cmd}: ${f}: No such file or directory`);
      o.push(this.fs[p].replace(/\n$/, ''));
    }
    return o.join('\n');
  }
  c_pwd() {
    return this.cwd;
  }
  c_whoami() {
    return 'fde';
  }
  c_clear() {
    return { out: '\x1bCLEAR', code: 0 };
  }
  c_history() {
    return this.hist.map((h, i) => `${String(i + 1).padStart(4)}  ${h}`).join('\n');
  }
  c_echo(x) {
    const n = x[0] === '-n' || x[0] === '-e';
    return x.slice(n ? 1 : 0).join(' ');
  }
  c_cd(x) {
    const p = this.res(x[0] || HOME);
    if (!this.isDir(p)) return this.err(`bash: cd: ${x[0]}: No such file or directory`);
    this.cwd = p;
    return '';
  }
  c_ls(x) {
    const { fl, pos } = this.flags(x);
    const tg = pos.length ? pos : ['.'];
    const out = [];
    for (const t of tg) {
      const p = this.res(t);
      if (this.isFile(p)) {
        out.push(t);
        continue;
      }
      if (!this.isDir(p)) return this.err(`ls: cannot access '${t}': No such file or directory`, 2);
      let k = this.kids(p);
      if (!fl.has('a')) k = k.filter(n => !n.startsWith('.'));
      else k = ['.', '..', ...k];
      if (fl.has('l')) {
        out.push('total ' + k.length * 4);
        for (const n of k) {
          const q = p === '/' ? '/' + n : p + '/' + n;
          const d = n === '.' || n === '..' || this.isDir(q);
          const sz = d ? 4096 : this.size(q);
          out.push(
            `${d ? 'd' : '-'}${this.modes[q] || (d ? 'rwxr-xr-x' : 'rw-r--r--')} 1 fde fde ${pad(fl.has('h') ? human(sz) : sz, 8)} Dec  6 09:41 ${d ? C.b + n + C.o : (this.modes[q] || '').includes('x') ? C.g + n + C.o : n}`,
          );
        }
      } else
        out.push(k.map(n => (this.isDir(p === '/' ? '/' + n : p + '/' + n) ? C.b + n + C.o : n)).join('  '));
    }
    return out.join('\n');
  }
  c_mkdir(x) {
    const { fl, pos } = this.flags(x);
    if (!pos.length) return this.err('mkdir: missing operand');
    for (const t of pos) {
      const p = this.res(t);
      const par = p.slice(0, p.lastIndexOf('/')) || '/';
      if (this.isDir(p) && !fl.has('p'))
        return this.err(`mkdir: cannot create directory '${t}': File exists`);
      if (!fl.has('p') && !this.isDir(par))
        return this.err(`mkdir: cannot create directory '${t}': No such file or directory`);
      this.mkdirp(p);
    }
    return '';
  }
  c_touch(x) {
    for (const t of x) {
      const p = this.res(t);
      if (!this.isFile(p)) this.write(p, '');
    }
    return '';
  }
  c_cat(x, stdin) {
    return this.input(
      x.filter(t => !t.startsWith('-')),
      stdin,
      'cat',
    );
  }
  c_less(x, s) {
    return this.c_cat(x, s);
  }
  c_more(x, s) {
    return this.c_cat(x, s);
  }
  c_head(x, stdin) {
    x = x.flatMap(t => (/^-\d+$/.test(t) ? ['-n', t.slice(1)] : [t]));
    const { pos, val, fl } = this.flags(x, 'n');
    let n = +(val.n || 10);
    for (const f of fl) if (/\d/.test(f)) n = +[...fl].join('');
    return this.input(pos, stdin, 'head').split('\n').slice(0, n).join('\n');
  }
  c_tail(x, stdin) {
    x = x.flatMap(t => (/^-\d+$/.test(t) ? ['-n', t.slice(1)] : [t]));
    const { pos, val } = this.flags(x, 'n');
    const sv = String(val.n || 10);
    const n = +sv.replace('+', '');
    const l = this.input(pos, stdin, 'tail').split('\n');
    return (sv.startsWith('+') ? l.slice(n - 1) : l.slice(-n)).join('\n');
  }
  c_wc(x, stdin) {
    const { fl, pos } = this.flags(x);
    const t = this.input(pos, stdin, 'wc');
    const l = t ? t.split('\n').length : 0;
    if (fl.has('l')) return String(l) + (pos[0] ? ' ' + pos[0] : '');
    if (fl.has('w')) return String(t.split(/\s+/).filter(Boolean).length);
    return `${l} ${t.split(/\s+/).filter(Boolean).length} ${t.length}${pos[0] ? ' ' + pos[0] : ''}`;
  }
  c_grep(x, stdin) {
    const { fl, pos } = this.flags(x);
    const pat = pos.shift();
    if (pat === undefined) return this.err('usage: grep [OPTION]... PATTERNS [FILE]...', 2);
    let re;
    try {
      re = new RegExp(pat, fl.has('i') ? 'i' : '');
    } catch {
      re = new RegExp(pat.replace(/[.*+?^${}()|[\]\\]/g, '\\$&'), fl.has('i') ? 'i' : '');
    }
    let srcs = [];
    if (fl.has('r') || fl.has('R')) {
      for (const t of pos.length ? pos : ['.'])
        for (const f of this.walk(this.res(t))) srcs.push([this.rel2(f), this.fs[f]]);
    } else if (pos.length) {
      for (const t of pos) {
        const p = this.res(t);
        if (!this.isFile(p)) return this.err(`grep: ${t}: No such file or directory`, 2);
        srcs.push([t, this.fs[p]]);
      }
    } else srcs = [[null, stdin || '']];
    const multi = srcs.length > 1 || fl.has('r');
    let o = [],
      cnt = 0;
    for (const [n, t] of srcs) {
      let c = 0;
      t.replace(/\n$/, '')
        .split('\n')
        .forEach((l, i) => {
          if (re.test(l) !== fl.has('v')) {
            c++;
            if (!fl.has('c') && !fl.has('l'))
              o.push(
                (multi && n ? C.m + n + C.o + ':' : '') +
                  (fl.has('n') ? C.g + (i + 1) + C.o + ':' : '') +
                  (fl.has('v')
                    ? l
                    : l.replace(new RegExp(re.source, 'g' + (fl.has('i') ? 'i' : '')), m => C.r + m + C.o)),
              );
          }
        });
      if (fl.has('c')) o.push((multi && n ? n + ':' : '') + c);
      if (fl.has('l') && c) o.push(n);
      cnt += c;
    }
    return { out: o.join('\n'), code: cnt ? 0 : 1 };
  }
  rel2(f) {
    return f.startsWith(this.cwd + '/') ? f.slice(this.cwd.length + 1) : f;
  }
  c_sort(x, stdin) {
    const { fl, pos } = this.flags(x, 'k,t');
    let l = this.input(pos, stdin, 'sort')
      .split('\n')
      .filter(s => s !== '');
    const num = s => parseFloat(s.trim().split(/\s+/)[0]) || 0;
    l.sort(fl.has('n') ? (a, b) => num(a) - num(b) : (a, b) => (a < b ? -1 : a > b ? 1 : 0));
    if (fl.has('r')) l.reverse();
    if (fl.has('u')) l = [...new Set(l)];
    return l.join('\n');
  }
  c_uniq(x, stdin) {
    const { fl, pos } = this.flags(x);
    const l = this.input(pos, stdin, 'uniq').split('\n');
    const o = [];
    for (const s of l) {
      if (o.length && o[o.length - 1][0] === s) o[o.length - 1][1]++;
      else o.push([s, 1]);
    }
    return o.map(([s, n]) => (fl.has('c') ? `${String(n).padStart(7)} ${s}` : s)).join('\n');
  }
  c_cut(x, stdin) {
    const { pos, val } = this.flags(x, 'd,f');
    const d = val.d ?? '\t';
    const fs = String(val.f || '1')
      .split(',')
      .map(Number);
    return this.input(pos, stdin, 'cut')
      .split('\n')
      .map(l => {
        const p = l.split(d);
        return fs.map(i => p[i - 1] ?? '').join(d);
      })
      .join('\n');
  }
  c_tr(x, stdin) {
    const [a, b] = x;
    return (stdin || '')
      .split('')
      .map(ch => {
        const i = (a || '').indexOf(ch);
        return i >= 0 ? ((b || '')[Math.min(i, (b || '').length - 1)] ?? '') : ch;
      })
      .join('');
  }
  c_rm(x) {
    const { fl, pos } = this.flags(x);
    if (!pos.length) return this.err('rm: missing operand');
    for (const t of pos) {
      const p = this.res(t);
      if (this.isDir(p)) {
        if (!fl.has('r') && !fl.has('R')) return this.err(`rm: cannot remove '${t}': Is a directory`);
        for (const f of this.walk(p)) {
          delete this.fs[f];
          delete this.sizes[f];
        }
        for (const d of [...this.dirs]) if (d === p || d.startsWith(p + '/')) this.dirs.delete(d);
      } else if (this.isFile(p)) {
        delete this.fs[p];
        delete this.sizes[p];
      } else if (!fl.has('f')) return this.err(`rm: cannot remove '${t}': No such file or directory`);
    }
    return '';
  }
  c_rmdir(x) {
    for (const t of x) {
      const p = this.res(t);
      if (this.kids(p).length) return this.err(`rmdir: failed to remove '${t}': Directory not empty`);
      this.dirs.delete(p);
    }
    return '';
  }
  c_cp(x) {
    const { fl, pos } = this.flags(x);
    if (pos.length < 2) return this.err('cp: missing destination file operand');
    const dst = this.res(pos.pop());
    for (const t of pos) {
      const p = this.res(t);
      if (this.isDir(p)) {
        if (!fl.has('r')) return this.err(`cp: -r not specified; omitting directory '${t}'`);
        const base = this.isDir(dst) ? dst + '/' + p.split('/').pop() : dst;
        this.mkdirp(base);
        for (const f of this.walk(p)) this.write(base + f.slice(p.length), this.fs[f]);
      } else if (this.isFile(p)) {
        const d = this.isDir(dst) ? dst + '/' + p.split('/').pop() : dst;
        this.write(d, this.fs[p]);
        if (this.sizes[p]) this.sizes[d] = this.sizes[p];
      } else return this.err(`cp: cannot stat '${t}': No such file or directory`);
    }
    return '';
  }
  c_mv(x) {
    const { pos } = this.flags(x);
    if (pos.length < 2) return this.err('mv: missing destination file operand');
    const dst = this.res(pos.pop());
    for (const t of pos) {
      const p = this.res(t);
      if (this.isDir(p)) {
        const base = this.isDir(dst) ? dst + '/' + p.split('/').pop() : dst;
        this.mkdirp(base);
        for (const f of this.walk(p)) {
          this.write(base + f.slice(p.length), this.fs[f]);
          delete this.fs[f];
        }
        for (const d of [...this.dirs])
          if (d === p || d.startsWith(p + '/')) {
            this.dirs.delete(d);
            this.dirs.add(base + d.slice(p.length));
          }
      } else if (this.isFile(p)) {
        const d = this.isDir(dst) ? dst + '/' + p.split('/').pop() : dst;
        const sz = this.sizes[p];
        this.write(d, this.fs[p]);
        if (sz) this.sizes[d] = sz;
        delete this.fs[p];
        delete this.sizes[p];
        if (this.modes[p]) {
          this.modes[d] = this.modes[p];
          delete this.modes[p];
        }
      } else return this.err(`mv: cannot stat '${t}': No such file or directory`);
    }
    return '';
  }
  c_chmod(x) {
    const [m, ...fs] = x;
    for (const t of fs) {
      const p = this.res(t);
      if (!this.isFile(p) && !this.isDir(p))
        return this.err(`chmod: cannot access '${t}': No such file or directory`);
      let cur = this.modes[p] || 'rw-r--r--';
      if (/^\d{3}$/.test(m))
        cur = m
          .split('')
          .map(d => {
            d = +d;
            return (d & 4 ? 'r' : '-') + (d & 2 ? 'w' : '-') + (d & 1 ? 'x' : '-');
          })
          .join('');
      else if (/\+x/.test(m)) cur = cur.replace(/^(..).(..).(..)./, '$1x$2x$3x').replace(/-x/g, '-x');
      else if (/-x/.test(m)) cur = cur.replace(/x/g, '-');
      this.modes[p] = cur;
    }
    return '';
  }
  c_find(x) {
    let start = '.',
      i = 0;
    if (x[0] && !x[0].startsWith('-')) {
      start = x[0];
      i = 1;
    }
    let name = null,
      type = null,
      size = null;
    for (; i < x.length; i++) {
      if (x[i] === '-name' || x[i] === '-iname') name = globRe(x[++i]);
      else if (x[i] === '-type') type = x[++i];
      else if (x[i] === '-size') size = x[++i];
    }
    const root = this.res(start);
    const pre = root === '/' ? '/' : root + '/';
    let all = [
      ...this.walk(root).map(p => [p, 'f']),
      ...[...this.dirs].filter(d => d.startsWith(pre)).map(p => [p, 'd']),
    ];
    const sz = s => {
      const m = s.match(/^([+-]?)(\d+)([kMG]?)$/);
      if (!m) return () => true;
      const n = +m[2] * ({ k: 1e3, M: 1e6, G: 1e9 }[m[3]] || 512);
      return p => (m[1] === '+' ? this.size(p) > n : m[1] === '-' ? this.size(p) < n : true);
    };
    const sf = size ? sz(size) : () => true;
    all = all.filter(
      ([p, t]) => (!type || t === type) && (!name || name.test(p.split('/').pop())) && (t === 'd' || sf(p)),
    );
    return all
      .map(([p]) =>
        start === '.' ? './' + p.slice(pre.length) : start.replace(/\/$/, '') + p.slice(root.length),
      )
      .sort()
      .join('\n');
  }
  c_du(x) {
    const { fl, pos } = this.flags(x);
    const tg = pos.length ? pos : ['.'];
    const o = [];
    for (let t of tg) {
      if (t.endsWith('*')) {
        const d = this.res(t.slice(0, -1) || '.');
        for (const k of this.kids(d)) o.push([this.res((t.slice(0, -1) || './') + k), t.slice(0, -1) + k]);
        continue;
      }
      o.push([this.res(t), t]);
    }
    return o
      .map(([p, t]) => {
        const s = this.isFile(p) ? this.size(p) : this.walk(p).reduce((a, f) => a + this.size(f), 0);
        return `${pad(fl.has('h') ? human(s) : Math.ceil(s / 1024), 8)}${t}`;
      })
      .join('\n');
  }
  used() {
    return Object.keys(this.fs).reduce((a, f) => a + this.size(f), 0) + this.disk * 0.35;
  }
  c_df(x) {
    const u = Math.min(this.used(), this.disk);
    const pct = Math.round((u / this.disk) * 100);
    return `Filesystem      Size  Used Avail Use% Mounted on\n/dev/root       ${pad(human(this.disk), 5)} ${pad(human(u), 5)} ${pad(human(this.disk - u), 5)} ${pct >= 95 ? C.r : ''}${String(pct).padStart(3)}%${C.o} /`;
  }
  c_ps(x) {
    const h = 'USER       PID %CPU %MEM COMMAND';
    return [
      h,
      ...this.procs.map(
        p =>
          `${pad(p.user || 'fde', 8)} ${String(p.pid).padStart(5)} ${String(p.cpu ?? 0.1).padStart(4)} ${String(p.mem ?? 0.4).padStart(4)} ${p.cmd}`,
      ),
    ].join('\n');
  }
  c_top() {
    return (
      'top - load average: 3.91\n' +
      this.c_ps([])
        .split('\n')
        .slice(0, 1)
        .concat(
          [...this.procs]
            .sort((a, b) => (b.cpu || 0) - (a.cpu || 0))
            .map(
              p =>
                `${pad(p.user || 'fde', 8)} ${String(p.pid).padStart(5)} ${String(p.cpu ?? 0.1).padStart(4)} ${String(p.mem ?? 0.4).padStart(4)} ${p.cmd}`,
            ),
        )
        .join('\n')
    );
  }
  c_kill(x) {
    const { pos } = this.flags(x);
    for (const t of pos) {
      const i = this.procs.findIndex(p => String(p.pid) === t);
      if (i < 0) return this.err(`bash: kill: (${t}) - No such process`);
      this.procs.splice(i, 1);
      this.killed = (this.killed || []).concat(t);
    }
    return '';
  }
  c_pkill(x) {
    const n = x.filter(t => !t.startsWith('-'))[0];
    const b = this.procs.length;
    this.procs = this.procs.filter(p => !p.cmd.includes(n));
    return { out: '', code: b === this.procs.length ? 1 : 0 };
  }
  c_env() {
    return Object.entries(this.env)
      .map(([k, v]) => k + '=' + v)
      .join('\n');
  }
  c_printenv(x) {
    return x[0] ? (this.env[x[0]] ?? '') : this.c_env();
  }
  c_export(x) {
    for (const t of x) {
      const [k, ...v] = t.split('=');
      if (v.length) this.env[k] = v.join('=');
    }
    return '';
  }
  c_unset(x) {
    for (const k of x) delete this.env[k];
    return '';
  }
  c_which(x) {
    return x
      .map(c => (this['c_' + c] ? '/usr/bin/' + c : ''))
      .filter(Boolean)
      .join('\n');
  }
  c_date() {
    return 'Sun Dec  6 09:41:00 UTC 2026';
  }
  c_uptime() {
    return ' 09:41:00 up 41 days,  3:12,  1 user,  load average: 3.91, 2.80, 1.97';
  }
  c_man(x) {
    return `${(x[0] || '').toUpperCase()}(1)  — try '${x[0]} --help' or ask Sensei. Real man pages are long; in the field, 'tldr ${x[0]}' is faster.`;
  }
  c_tldr(x) {
    const T = {
      grep: 'grep -rn "pattern" dir   # search recursively with line numbers',
      tar: 'tar -czf out.tar.gz dir   # create\ntar -xzf file.tar.gz       # extract',
      find: 'find . -name "*.log" -size +100M',
      chmod: 'chmod +x script.sh',
      docker: 'docker ps -a | docker logs -f NAME | docker exec -it NAME sh',
      git: 'git switch -c feature | git add -p | git commit -m "msg"',
    };
    return T[x[0]] || 'No tldr page for ' + x[0];
  }
  c_ssh(x) {
    const h = x.filter(t => !t.startsWith('-')).pop() || '';
    return {
      out: `${C.y}ssh: connect to host ${h.split('@').pop()} port 22: simulated. In this dojo you are already on the box.${C.o}`,
      code: 0,
    };
  }
  c_systemctl(x) {
    const [a, n] = x;
    const s = this.services[n?.replace('.service', '')];
    if (!s) return this.err(`Unit ${n}.service could not be found.`, 5);
    if (a === 'status')
      return `${s.up ? C.g + '●' : C.r + '×'}${C.o} ${n}.service - ${s.desc || n}\n     Active: ${s.up ? C.g + 'active (running)' : C.r + 'failed (Result: exit-code)'}${C.o}\n${(
        s.log || []
      )
        .slice(-3)
        .map(l => '    ' + l)
        .join('\n')}`;
    if (a === 'restart' || a === 'start') {
      if (s.need && !this.cond(s.need)) {
        s.up = false;
        s.log = (s.log || []).concat([s.fail || 'start failed']);
        return this.err(`Job for ${n}.service failed. See "journalctl -u ${n}" for details.`);
      }
      s.up = true;
      s.log = (s.log || []).concat(['Started ' + n + '.']);
      return '';
    }
    if (a === 'stop') {
      s.up = false;
      return '';
    }
    return '';
  }
  c_journalctl(x) {
    const n = x[x.indexOf('-u') + 1];
    const s = this.services[(n || '').replace('.service', '')];
    return s ? (s.log || []).join('\n') : '-- No entries --';
  }
  cond(c) {
    if (c.diskBelow) return (this.used() / this.disk) * 100 < c.diskBelow;
    if (c.noProc) return !this.procs.some(p => p.cmd.includes(c.noProc));
    return true;
  }
  c_truncate(x) {
    const { pos, val } = this.flags(x, 's');
    for (const t of pos) {
      const p = this.res(t);
      if (this.isFile(p)) {
        this.fs[p] = '';
        delete this.sizes[p];
      }
    }
    return '';
  }
  c_bash(x) {
    return x[0] ? this.script(this.res(x[0]), false) : '';
  }
  c_sh(x) {
    return this.c_bash(x);
  }
  script(p, needX) {
    if (!this.isFile(p)) return this.err(`bash: ${p}: No such file or directory`, 127);
    if (needX && !(this.modes[p] || '').includes('x'))
      return this.err(`bash: ${this.rel2(p)}: Permission denied`, 126);
    const o = [];
    let code = 0;
    for (const l of this.fs[p].split('\n')) {
      const t = l.trim();
      if (!t || t.startsWith('#')) continue;
      const r = this.run(t);
      this.hist.pop();
      if (r) o.push(r);
      code = this.last.code;
    }
    this.ran = (this.ran || []).concat(p);
    return { out: o.join('\n'), code };
  }
  c_python3(x) {
    if (x[0] === '--version' || x[0] === '-V') return 'Python 3.12.7';
    if (x[0] === '-m' && x[1] === 'venv') {
      const d = this.res(x[2] || '.venv');
      this.mkdirp(d + '/bin');
      this.write(d + '/bin/activate', '# venv');
      this.write(d + '/pyvenv.cfg', 'home = /usr/bin');
      return '';
    }
    if (x[0] === '-m' && x[1] === 'pip') return this.c_pip(x.slice(2));
    return 'Python 3.12.7 (simulated) — use the code editor lessons for real Python.';
  }
  c_python(x) {
    return this.c_python3(x);
  }
  c_source(x) {
    if (/activate/.test(x[0] || '')) {
      this.env.VIRTUAL_ENV = this.res(x[0]).replace(/\/bin\/activate$/, '');
      return '';
    }
    return '';
  }
  c_pip(x) {
    if (x[0] === 'install') {
      const pk = x.slice(1).filter(t => !t.startsWith('-'));
      if (x.includes('-r')) {
        const f = this.res(x[x.indexOf('-r') + 1]);
        if (!this.isFile(f))
          return this.err(
            `ERROR: Could not open requirements file: No such file or directory: '${x[x.indexOf('-r') + 1]}'`,
          );
        pk.push(...this.fs[f].split('\n').filter(Boolean));
      }
      this.pipd = (this.pipd || []).concat(pk);
      return (
        pk
          .filter(p => !p.endsWith('.txt'))
          .map(p => `Collecting ${p}`)
          .join('\n') +
        `\n${C.g}Successfully installed ${pk.filter(p => !p.endsWith('.txt')).join(' ')}${C.o}`
      );
    }
    if (x[0] === 'freeze') return (this.pipd || []).join('\n');
    return '';
  }
  c_pip3(x) {
    return this.c_pip(x);
  }
  c_nano(x) {
    return { out: '\x1bEDIT ' + this.res(x[0] || 'untitled'), code: 0 };
  }
  c_vim(x) {
    return this.c_nano(x);
  }
  c_code(x) {
    return this.c_nano(x);
  }
  c_ss() {
    return this.c_netstat();
  }
  c_netstat() {
    const r = ['Proto Local Address    State'];
    for (const c of this.dk.cs.filter(c => c.status === 'running'))
      for (const [h] of c.ports) r.push(`tcp   0.0.0.0:${pad(h, 8)} LISTEN   docker-proxy (${c.name})`);
    for (const p of this.procs.filter(p => p.port))
      r.push(`tcp   0.0.0.0:${pad(p.port, 8)} LISTEN   ${p.cmd.split(' ')[0]} (pid ${p.pid})`);
    return r.join('\n');
  }
  c_lsof(x) {
    const port = (x.join(' ').match(/:(\d+)/) || [])[1];
    const p = this.procs.find(p => String(p.port) === port);
    return p ? `COMMAND  PID USER\n${pad(p.cmd.split(' ')[0], 8)} ${p.pid} fde` : { out: '', code: 1 };
  }
  c_jq(x, stdin) {
    const raw = x.includes('-r');
    const f = x.filter(t => t !== '-r')[0] || '.';
    let d;
    try {
      d = JSON.parse(stdin.replace(/\x1b./g, '').replace(/^[\s\S]*?\r?\n\r?\n(?=[\[{])/, ''));
    } catch {
      return this.err('jq: error: input is not valid JSON', 5);
    }
    try {
      return jq(d, f)
        .map(v => jfmt(v, raw))
        .join('\n');
    } catch (e) {
      return this.err('jq: error: ' + e.message, 3);
    }
  }
}
