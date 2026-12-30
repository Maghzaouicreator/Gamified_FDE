/* Git: index, commits, branches, three-way merge, remotes */
class GitSim extends DockerSim {
  gitSeed(g) {
    this.c_git(['init'], null, true);
    for (const cm of g.commits || []) {
      if (cm.branch && cm.branch !== this.g.head) {
        if (!(cm.branch in this.g.br)) this.g.br[cm.branch] = this.g.br[this.g.head];
        this.gSwitch(cm.branch, true);
      }
      for (const [p, c] of Object.entries(cm.fs || {})) this.write(this.res(p), c);
      for (const p of cm.rm || []) {
        delete this.fs[this.res(p)];
      }
      this.c_git(['add', '-A']);
      this.c_git(['commit', '-m', cm.m]);
    }
    if (g.at) this.gSwitch(g.at, true);
    for (const [p, c] of Object.entries(g.dirty || {})) this.write(this.res(p), c);
    if (g.remote) {
      this.g.remote = { origin: { url: g.remote, br: { ...this.g.br } } };
    }
    this.hist = [];
    this.ok = [];
  }
  headTree() {
    const id = this.g.br[this.g.head];
    return id ? this.g.cm[id].tree : {};
  }
  work() {
    const o = {};
    const r = this.g.root;
    for (const p of this.walk(r)) {
      const rel = p.slice(r.length + 1);
      if (rel.startsWith('.git/')) continue;
      o[rel] = this.fs[p];
    }
    return o;
  }
  ignored(rel) {
    const gi = this.fs[this.g.root + '/.gitignore'];
    if (!gi) return false;
    return gi
      .split('\n')
      .map(s => s.trim())
      .filter(s => s && !s.startsWith('#'))
      .some(g => {
        const d = g.endsWith('/');
        g = g.replace(/^\//, '').replace(/\/$/, '');
        return d
          ? rel.startsWith(g + '/') || rel.split('/').slice(0, -1).includes(g)
          : globRe(g).test(rel) || globRe(g).test(rel.split('/').pop()) || rel.startsWith(g + '/');
      });
  }
  anc(id) {
    const s = new Set();
    const st = [id];
    while (st.length) {
      const x = st.pop();
      if (!x || s.has(x)) continue;
      s.add(x);
      st.push(...this.g.cm[x].parents);
    }
    return s;
  }
  resolve(ref) {
    const g = this.g;
    if (!ref || ref === 'HEAD') return g.br[g.head];
    let m = ref.match(/^(.*?)~(\d+)$/) || ref.match(/^(.*?)(\^+)$/);
    if (m) {
      let id = this.resolve(m[1] || 'HEAD');
      const k = m[2].startsWith('^') ? m[2].length : +m[2];
      for (let i = 0; i < k && id; i++) id = g.cm[id].parents[0];
      return id;
    }
    if (ref in g.br) return g.br[ref];
    if (ref.startsWith('origin/') && g.remote?.origin) return g.remote.origin.br[ref.slice(7)];
    if (g.tags && ref in g.tags) return g.tags[ref];
    return Object.keys(g.cm).find(k => k.startsWith(ref));
  }
  setWork(tree, prev) {
    const r = this.g.root;
    for (const p of Object.keys(prev)) if (!(p in tree)) delete this.fs[r + '/' + p];
    for (const [p, c] of Object.entries(tree)) this.write(r + '/' + p, c);
  }
  gSwitch(b, quiet) {
    const g = this.g;
    const prev = this.headTree();
    g.head = b;
    const t = this.headTree();
    this.setWork(t, prev);
    g.idx = { ...t };
    return quiet ? '' : `Switched to branch '${b}'`;
  }
  dirty() {
    const w = this.work(),
      h = this.headTree(),
      i = this.g.idx;
    for (const p of new Set([...Object.keys(h), ...Object.keys(i)]))
      if (h[p] !== i[p] || (p in i && w[p] !== i[p])) return true;
    return false;
  }
  c_git(x, stdin, seed) {
    const [s, ...a] = x;
    const g = this.g;
    if (s === '--version') return 'git version 2.47.1';
    if (s === 'init') {
      const root = this.cwd;
      if (g && g.root === root) return `Reinitialized existing Git repository in ${root}/.git/`;
      this.g = {
        root,
        head: 'main',
        br: { main: null },
        cm: {},
        idx: {},
        remote: {},
        stash: [],
        tags: {},
        merging: null,
      };
      this.mkdirp(root + '/.git');
      return `Initialized empty Git repository in ${root}/.git/`;
    }
    if (s === 'config') return '';
    if (s === 'clone')
      return this.err('fatal: (simulated) clone is pre-done in this lesson — the repo is already here.', 128);
    if (!g || !(this.cwd === g.root || this.cwd.startsWith(g.root + '/')))
      return this.err('fatal: not a git repository (or any of the parent directories): .git', 128);
    const f = this['g_' + s.replace(/-/g, '_')];
    if (!f) return this.err(`git: '${s}' is not a git command. See 'git --help'.`);
    return f.call(this, a);
  }
  g_status(a) {
    const g = this.g,
      h = this.headTree(),
      i = g.idx,
      w = this.work();
    const st = [],
      un = [],
      ut = [];
    for (const p of new Set([...Object.keys(h), ...Object.keys(i)]).values()) {
      if (!(p in h) && p in i) st.push(['new file', p]);
      else if (p in h && !(p in i)) st.push(['deleted', p]);
      else if (h[p] !== i[p]) st.push(['modified', p]);
    }
    for (const p of Object.keys(i)) {
      if (!(p in w)) un.push(['deleted', p]);
      else if (w[p] !== i[p]) un.push([g.merging?.conf?.includes(p) ? 'both modified' : 'modified', p]);
    }
    for (const p of Object.keys(w)) if (!(p in i) && !this.ignored(p)) ut.push(p);
    if (a.includes('-s') || a.includes('--short'))
      return [
        ...st.map(([k, p]) => `${C.g}${k[0].toUpperCase()}${C.o}  ${p}`),
        ...un.map(([k, p]) => ` ${C.r}${k[0].toUpperCase()}${C.o} ${p}`),
        ...ut.map(p => `${C.r}??${C.o} ${p}`),
      ].join('\n');
    const o = [`On branch ${g.head}`];
    if (g.merging) o.push(`You have unmerged paths.\n  (fix conflicts and run "git commit")`);
    else if (g.remote?.origin && g.remote.origin.br[g.head] !== undefined) {
      const rid = g.remote.origin.br[g.head],
        lid = g.br[g.head];
      if (rid === lid) o.push(`Your branch is up to date with 'origin/${g.head}'.`);
      else if (this.anc(lid).has(rid))
        o.push(
          `Your branch is ahead of 'origin/${g.head}' by ${[...this.anc(lid)].filter(x => !this.anc(rid).has(x)).length} commit(s).\n  (use "git push" to publish your local commits)`,
        );
    }
    if (!g.br[g.head]) o.push('\nNo commits yet');
    if (st.length)
      o.push(
        '\nChanges to be committed:\n  (use "git restore --staged <file>..." to unstage)',
        ...st.map(([k, p]) => `\t${C.g}${pad(k + ':', 12)}${p}${C.o}`),
      );
    if (un.length)
      o.push(
        '\nChanges not staged for commit:\n  (use "git add <file>..." to update what will be committed)',
        ...un.map(([k, p]) => `\t${C.r}${pad(k + ':', 12)}${p}${C.o}`),
      );
    if (ut.length)
      o.push(
        '\nUntracked files:\n  (use "git add <file>..." to include in what will be committed)',
        ...ut.map(p => `\t${C.r}${p}${C.o}`),
      );
    if (!st.length && !un.length && !ut.length) o.push('nothing to commit, working tree clean');
    else if (!st.length) o.push('\nno changes added to commit (use "git add" and/or "git commit -a")');
    return o.join('\n');
  }
  g_add(a) {
    const g = this.g,
      w = this.work();
    const all = a.includes('-A') || a.includes('--all') || a.includes('.');
    const ps = a.filter(t => !t.startsWith('-'));
    if (!ps.length && !all) return this.err('Nothing specified, nothing added.');
    const relCwd = this.cwd === g.root ? '' : this.cwd.slice(g.root.length + 1) + '/';
    let n = 0;
    for (const t of all ? [''] : ps) {
      const r = t === '' ? '' : this.res(t).slice(g.root.length + 1);
      const match = p => r === '' || p === r || p.startsWith(r + '/') || globRe(relCwd + t).test(p);
      let any = false;
      for (const p of Object.keys(w))
        if (match(p)) {
          if (this.ignored(p) && t !== p && !a.includes('-f')) {
            if (r === p)
              return this.err(
                `The following paths are ignored by one of your .gitignore files:\n${p}\nhint: Use -f if you really want to add them.`,
              );
            continue;
          }
          g.idx[p] = w[p];
          any = true;
          n++;
        }
      for (const p of Object.keys(g.idx))
        if (match(p) && !(p in w)) {
          delete g.idx[p];
          any = true;
        }
      if (!any && t !== '' && !Object.keys(g.idx).some(match))
        return this.err(`fatal: pathspec '${t}' did not match any files`, 128);
    }
    if (g.merging)
      g.merging.conf = (g.merging.conf || []).filter(p => /<<<<<<<|>>>>>>>/.test(g.idx[p] || ''));
    return '';
  }
  g_commit(a) {
    const g = this.g;
    let m = null;
    const i = a.findIndex(t => t === '-m' || t === '-am' || t === '-ma');
    if (i >= 0) m = a[i + 1];
    if (a.includes('-a') || a.includes('-am') || a.includes('-ma')) {
      const w = this.work();
      for (const p of Object.keys(g.idx))
        if (p in w) g.idx[p] = w[p];
        else delete g.idx[p];
    }
    if (a.includes('--amend')) {
      const id = g.br[g.head];
      if (!id) return this.err('fatal: You have nothing to amend.', 128);
      const old = g.cm[id];
      const nid = hex(7);
      g.cm[nid] = { ...old, id: nid, msg: m || old.msg, tree: { ...g.idx } };
      g.br[g.head] = nid;
      return `[${g.head} ${nid}] ${m || old.msg}`;
    }
    if (!m)
      return this.err('error: switch `m\' requires a value (in this dojo always pass -m "message")', 129);
    const h = this.headTree();
    if (g.merging && Object.values(g.idx).some(c => /^<<<<<<< |^>>>>>>> /m.test(c)))
      return this.err(
        "error: Committing is not possible because you have unmerged files.\nhint: Fix them up in the work tree, and then use 'git add <file>'",
        128,
      );
    const same =
      Object.keys(h).length === Object.keys(g.idx).length && Object.keys(h).every(p => h[p] === g.idx[p]);
    if (same && !g.merging)
      return { out: `On branch ${g.head}\nnothing to commit, working tree clean`, code: 1 };
    const id = hex(7);
    const parents = [g.br[g.head]].filter(Boolean);
    if (g.merging) parents.push(g.merging.id);
    const changed = new Set([...Object.keys(h), ...Object.keys(g.idx)].filter(p => h[p] !== g.idx[p]));
    g.cm[id] = { id, msg: m, parents, tree: { ...g.idx }, n: Object.keys(g.cm).length };
    const root = !g.br[g.head];
    g.br[g.head] = id;
    g.merging = null;
    g.commits = (g.commits || 0) + 1;
    return `[${g.head}${root ? ' (root-commit)' : ''} ${id}] ${m}\n ${changed.size} file${changed.size === 1 ? '' : 's'} changed`;
  }
  g_log(a) {
    const g = this.g;
    let id = this.resolve(a.find(t => !t.startsWith('-')) || 'HEAD');
    if (!id) return this.err(`fatal: your current branch '${g.head}' does not have any commits yet`, 128);
    const deco = c => {
      const r = [];
      for (const [b, v] of Object.entries(g.br))
        if (v === c) r.push(b === g.head ? C.b + 'HEAD -> ' + C.g + b + C.o : C.g + b + C.o);
      for (const [b, v] of Object.entries(g.remote?.origin?.br || {}))
        if (v === c) r.push(C.r + 'origin/' + b + C.o);
      for (const [t, v] of Object.entries(g.tags || {})) if (v === c) r.push(C.y + 'tag: ' + t + C.o);
      return r.length ? ' (' + r.join(', ') + ')' : '';
    };
    const all = a.includes('--all');
    let ids;
    if (all || a.includes('--graph')) {
      ids = [
        ...new Set(
          Object.values(g.br)
            .filter(Boolean)
            .flatMap(b => [...this.anc(b)]),
        ),
      ].sort((x, y) => g.cm[y].n - g.cm[x].n);
    } else {
      ids = [];
      while (id) {
        ids.push(id);
        id = g.cm[id].parents[0];
      }
    }
    const n = +(a.find(t => /^-\d+$/.test(t)) || '-999').slice(1);
    ids = ids.slice(0, n);
    if (a.includes('--oneline'))
      return ids
        .map(
          c =>
            `${a.includes('--graph') ? (g.cm[c].parents.length > 1 ? '*   ' : '* ') : ''}${C.y}${c}${C.o}${deco(c)} ${g.cm[c].msg}`,
        )
        .join('\n');
    return ids
      .map(
        c =>
          `${C.y}commit ${c}${hex(33)}${C.o}${deco(c)}\n${g.cm[c].parents.length > 1 ? 'Merge: ' + g.cm[c].parents.join(' ') + '\n' : ''}Author: You <fde@forward.dev>\n\n    ${g.cm[c].msg}\n`,
      )
      .join('\n');
  }
  g_branch(a) {
    const g = this.g;
    const ps = a.filter(t => !t.startsWith('-'));
    if (a.includes('-d') || a.includes('-D')) {
      const b = ps[0];
      if (b === g.head) return this.err(`error: Cannot delete branch '${b}' checked out`);
      if (!(b in g.br)) return this.err(`error: branch '${b}' not found.`);
      if (!a.includes('-D') && !this.anc(g.br[g.head]).has(g.br[b]))
        return this.err(
          `error: The branch '${b}' is not fully merged.\nIf you are sure you want to delete it, run 'git branch -D ${b}'.`,
        );
      delete g.br[b];
      return `Deleted branch ${b}.`;
    }
    if (a.includes('-m') || a.includes('-M')) {
      const [o, nn] = ps.length === 2 ? ps : [g.head, ps[0]];
      g.br[nn] = g.br[o];
      delete g.br[o];
      if (g.head === o) g.head = nn;
      return '';
    }
    if (!ps.length)
      return Object.keys(g.br)
        .sort()
        .map(b => (b === g.head ? `* ${C.g}${b}${C.o}` : `  ${b}`))
        .concat(
          a.includes('-a') || a.includes('-r')
            ? Object.keys(g.remote?.origin?.br || {}).map(b => `  ${C.r}remotes/origin/${b}${C.o}`)
            : [],
        )
        .join('\n');
    if (!g.br[g.head]) return this.err(`fatal: not a valid object name: '${g.head}'`, 128);
    if (ps[0] in g.br) return this.err(`fatal: a branch named '${ps[0]}' already exists`, 128);
    g.br[ps[0]] = this.resolve(ps[1] || 'HEAD');
    return '';
  }
  g_switch(a) {
    const g = this.g;
    const c = a.includes('-c') || a.includes('-b') || a.includes('--create');
    const b = a.filter(t => !t.startsWith('-'))[0];
    if (!b) return this.err('fatal: missing branch or commit argument', 128);
    if (c) {
      if (b in g.br) return this.err(`fatal: a branch named '${b}' already exists`, 128);
      g.br[b] = g.br[g.head];
      g.head = b;
      return `Switched to a new branch '${b}'`;
    }
    if (!(b in g.br)) {
      if (g.remote?.origin?.br[b]) {
        g.br[b] = g.remote.origin.br[b];
        return this.gSwitch(b) + `\nbranch '${b}' set up to track 'origin/${b}'.`;
      }
      return this.err(`fatal: invalid reference: ${b}`, 128);
    }
    if (b === g.head) return `Already on '${b}'`;
    const t = g.cm[g.br[b]]?.tree || {},
      h = this.headTree(),
      w = this.work();
    const bad = Object.keys(w).filter(
      p => ((g.idx[p] !== undefined && w[p] !== g.idx[p]) || g.idx[p] !== h[p]) && t[p] !== h[p],
    );
    if (bad.length)
      return this.err(
        `error: Your local changes to the following files would be overwritten by checkout:\n\t${bad.join('\n\t')}\nPlease commit your changes or stash them before you switch branches.\nAborting`,
      );
    const keep = {};
    for (const p of Object.keys(w)) if (w[p] !== h[p] && t[p] === h[p]) keep[p] = w[p];
    const ki = {};
    for (const p of Object.keys(g.idx)) if (g.idx[p] !== h[p]) ki[p] = g.idx[p];
    const r = this.gSwitch(b);
    for (const [p, c2] of Object.entries(keep)) this.write(g.root + '/' + p, c2);
    Object.assign(g.idx, ki);
    return r;
  }
  g_checkout(a) {
    if (a[0] === '--' || (a.length && a.every(t => t in this.work() || t === '.')))
      return this.g_restore(a.filter(t => t !== '--'));
    return this.g_switch(a.map(t => (t === '-b' ? '-c' : t)));
  }
  g_restore(a) {
    const g = this.g;
    const st = a.includes('--staged') || a.includes('-S');
    const ps = a.filter(t => !t.startsWith('-'));
    const h = this.headTree();
    for (const t of ps) {
      const sel = t === '.' ? Object.keys({ ...g.idx, ...h }) : [this.res(t).slice(g.root.length + 1)];
      for (const p of sel) {
        if (st) {
          if (p in h) g.idx[p] = h[p];
          else delete g.idx[p];
        } else {
          if (!(p in g.idx)) return this.err(`error: pathspec '${t}' did not match any file(s) known to git`);
          this.write(g.root + '/' + p, g.idx[p]);
        }
      }
    }
    return '';
  }
  g_diff(a) {
    const g = this.g;
    const st = a.includes('--staged') || a.includes('--cached');
    const h = this.headTree(),
      w = this.work();
    const A = st ? h : g.idx,
      B = st ? g.idx : w;
    const o = [];
    for (const p of new Set([...Object.keys(A), ...(st ? Object.keys(B) : [])])) {
      if (!st && !(p in B)) continue;
      if (A[p] === B[p]) continue;
      o.push(
        `${C.d}diff --git a/${p} b/${p}${C.o}`,
        `--- a/${p}`,
        `+++ b/${p}`,
        ...lcsDiff(A[p] ?? '', B[p] ?? '').filter(
          (l, i, arr) =>
            !l.startsWith(' ') || arr.slice(Math.max(0, i - 2), i + 3).some(x => !x.startsWith(' ')),
        ),
      );
    }
    if (a.find(t => !t.startsWith('-')) && !st) {
      const r = this.resolve(a.find(t => !t.startsWith('-')));
      const T = g.cm[r]?.tree || {};
      for (const p of Object.keys({ ...T, ...w }))
        if (T[p] !== w[p])
          o.push(
            `--- a/${p}`,
            `+++ b/${p}`,
            ...lcsDiff(T[p] ?? '', w[p] ?? '').filter(l => !l.startsWith(' ')),
          );
    }
    return o.join('\n');
  }
  g_merge(a) {
    const g = this.g;
    if (a.includes('--abort')) {
      if (!g.merging) return this.err('fatal: There is no merge to abort (MERGE_HEAD missing).', 128);
      const t = this.headTree();
      this.setWork(t, this.work());
      g.idx = { ...t };
      g.merging = null;
      return '';
    }
    const b = a.filter(t => !t.startsWith('-'))[0];
    const o = this.resolve(b);
    if (!o) return this.err(`merge: ${b} - not something we can merge`);
    const h = g.br[g.head];
    if (this.anc(h).has(o)) return 'Already up to date.';
    if (this.anc(o).has(h) && !a.includes('--no-ff')) {
      const prev = this.headTree();
      g.br[g.head] = o;
      const t = this.headTree();
      this.setWork(t, prev);
      g.idx = { ...t };
      return `Updating ${h}..${o}\nFast-forward`;
    }
    const ah = this.anc(h);
    let base = null;
    const st = [o];
    const seen = new Set();
    while (st.length) {
      const x = st.shift();
      if (seen.has(x)) continue;
      seen.add(x);
      if (ah.has(x)) {
        base = x;
        break;
      }
      st.push(...g.cm[x].parents);
    }
    const B = base ? g.cm[base].tree : {},
      O = g.cm[h].tree,
      T = g.cm[o].tree;
    const res = {},
      conf = [];
    for (const p of new Set([...Object.keys(B), ...Object.keys(O), ...Object.keys(T)])) {
      const b0 = B[p],
        o0 = O[p],
        t0 = T[p];
      if (o0 === t0) res[p] = o0;
      else if (o0 === b0) res[p] = t0;
      else if (t0 === b0) res[p] = o0;
      else {
        conf.push(p);
        res[p] =
          `<<<<<<< HEAD\n${(o0 ?? '').replace(/\n$/, '')}\n=======\n${(t0 ?? '').replace(/\n$/, '')}\n>>>>>>> ${b}\n`;
      }
      for (const k of Object.keys(res)) if (res[k] === undefined) delete res[k];
    }
    const prev = this.work();
    this.setWork(res, prev);
    g.idx = {};
    for (const [p, c] of Object.entries(res))
      if (!conf.includes(p)) g.idx[p] = c;
      else g.idx[p] = O[p];
    g.merging = { id: o, conf, b };
    if (conf.length)
      return {
        out:
          conf
            .map(p => `Auto-merging ${p}\n${C.r}CONFLICT (content): Merge conflict in ${p}${C.o}`)
            .join('\n') + '\nAutomatic merge failed; fix conflicts and then commit the result.',
        code: 1,
      };
    for (const [p, c] of Object.entries(res)) g.idx[p] = c;
    const r = this.g_commit(['-m', `Merge branch '${b}'`]);
    return "Merge made by the 'ort' strategy.\n" + (typeof r === 'string' ? r : r.out);
  }
  g_reset(a) {
    const g = this.g;
    const mode = a.includes('--hard') ? 'hard' : a.includes('--soft') ? 'soft' : 'mixed';
    const ps = a.filter(t => !t.startsWith('-'));
    if ((ps.length && !this.resolve(ps[0])) || ps.length > 1) {
      const p = ps[ps.length - 1];
      const rel = this.res(p).slice(g.root.length + 1);
      const h = this.headTree();
      if (rel in h) g.idx[rel] = h[rel];
      else delete g.idx[rel];
      return `Unstaged changes after reset:\nM\t${rel}`;
    }
    const id = this.resolve(ps[0] || 'HEAD');
    if (!id) return this.err(`fatal: ambiguous argument '${ps[0]}': unknown revision`, 128);
    const prev = this.work();
    g.br[g.head] = id;
    const t = g.cm[id].tree;
    if (mode !== 'soft') g.idx = { ...t };
    if (mode === 'hard') {
      this.setWork(t, prev);
      return `HEAD is now at ${id} ${g.cm[id].msg}`;
    }
    return '';
  }
  g_revert(a) {
    const g = this.g;
    const id = this.resolve(a.filter(t => !t.startsWith('-'))[0] || 'HEAD');
    if (!id) return this.err('fatal: bad revision', 128);
    const c = g.cm[id],
      P = g.cm[c.parents[0]]?.tree || {};
    const cur = { ...this.headTree() };
    for (const p of new Set([...Object.keys(P), ...Object.keys(c.tree)])) {
      if (P[p] === c.tree[p]) continue;
      if (P[p] === undefined) delete cur[p];
      else cur[p] = P[p];
    }
    const prev = this.work();
    this.setWork(cur, prev);
    g.idx = { ...cur };
    return this.g_commit(['-m', `Revert "${c.msg}"`]);
  }
  g_rm(a) {
    const g = this.g;
    const cached = a.includes('--cached');
    for (const t of a.filter(t => !t.startsWith('-'))) {
      const rel = this.res(t).slice(g.root.length + 1);
      const hit = Object.keys(g.idx).filter(p => p === rel || (a.includes('-r') && p.startsWith(rel + '/')));
      if (!hit.length) return this.err(`fatal: pathspec '${t}' did not match any files`, 128);
      for (const p of hit) {
        delete g.idx[p];
        if (!cached) delete this.fs[g.root + '/' + p];
      }
    }
    return a
      .filter(t => !t.startsWith('-'))
      .map(t => `rm '${t}'`)
      .join('\n');
  }
  g_mv(a) {
    const [s, d] = a;
    const r = this.c_mv([s, d]);
    if (r) return r;
    return this.g_add(['-A']);
  }
  g_stash(a) {
    const g = this.g;
    const sub = a[0] || 'push';
    if (sub === 'push' || sub === 'save' || sub === '-u') {
      const w = this.work(),
        h = this.headTree();
      if (!this.dirty()) return 'No local changes to save';
      const snap = {};
      for (const p of Object.keys({ ...h, ...g.idx })) snap[p] = w[p];
      g.stash.unshift({ w: snap, i: { ...g.idx } });
      this.setWork(h, w);
      for (const p of Object.keys(w)) if (!(p in h) && p in g.idx) delete this.fs[g.root + '/' + p];
      g.idx = { ...h };
      return `Saved working directory and index state WIP on ${g.head}`;
    }
    if (sub === 'list') return g.stash.map((s, i) => `stash@{${i}}: WIP on ${g.head}`).join('\n');
    if (sub === 'pop' || sub === 'apply') {
      const s = g.stash[0];
      if (!s) return this.err('No stash entries found.');
      for (const [p, c] of Object.entries(s.w)) {
        if (c === undefined) delete this.fs[g.root + '/' + p];
        else this.write(g.root + '/' + p, c);
      }
      if (sub === 'pop') g.stash.shift();
      return this.g_status([]);
    }
    if (sub === 'drop') {
      g.stash.shift();
      return 'Dropped stash@{0}';
    }
    return '';
  }
  g_remote(a) {
    const g = this.g;
    if (a[0] === 'add') {
      g.remote[a[1]] = { url: a[2], br: {} };
      return '';
    }
    if (a[0] === '-v')
      return Object.entries(g.remote)
        .map(([n, r]) => `${n}\t${r.url} (fetch)\n${n}\t${r.url} (push)`)
        .join('\n');
    return Object.keys(g.remote).join('\n');
  }
  g_push(a) {
    const g = this.g;
    const ps = a.filter(t => !t.startsWith('-'));
    const rn = ps[0] || 'origin';
    const r = g.remote[rn];
    if (!r)
      return this.err(
        `fatal: '${rn}' does not appear to be a git repository\nfatal: Could not read from remote repository.`,
        128,
      );
    const b = ps[1] || g.head;
    if (ps[1] && g.tags[ps[1]] !== undefined) {
      r.tags = (r.tags || []).concat(ps[1]);
      g.pushes = (g.pushes || 0) + 1;
      return `To ${r.url}\n * [new tag]         ${ps[1]} -> ${ps[1]}`;
    }
    if (a.includes('--tags') && !ps[1]) {
      r.tags = Object.keys(g.tags);
      return (
        `To ${r.url}\n` +
        Object.keys(g.tags)
          .map(t => ` * [new tag]         ${t} -> ${t}`)
          .join('\n')
      );
    }
    if (!g.br[b]) return this.err(`error: src refspec ${b} does not match any`);
    const rid = r.br[b];
    if (
      rid &&
      !this.anc(g.br[b]).has(rid) &&
      !a.includes('--force') &&
      !a.includes('-f') &&
      !a.includes('--force-with-lease')
    )
      return this.err(
        ` ! [rejected]        ${b} -> ${b} (non-fast-forward)\nerror: failed to push some refs\nhint: Updates were rejected because the tip of your current branch is behind its remote counterpart.`,
      );
    r.br[b] = g.br[b];
    g.pushes = (g.pushes || 0) + 1;
    for (const t of a.includes('--tags') ? Object.keys(g.tags) : []) r.tags = (r.tags || []).concat(t);
    if (ps[1] && g.tags[ps[1]]) {
      r.tags = (r.tags || []).concat(ps[1]);
    }
    return `To ${r.url}\n ${rid ? rid + '..' + g.br[b] : '* [new branch]'}      ${b} -> ${b}${a.includes('-u') || a.includes('--set-upstream') ? `\nbranch '${b}' set up to track '${rn}/${b}'.` : ''}`;
  }
  g_pull() {
    return 'Already up to date.';
  }
  g_fetch() {
    return '';
  }
  g_tag(a) {
    const g = this.g;
    const mi = a.indexOf('-m');
    const ps = a.filter((t, i) => !t.startsWith('-') && !(mi >= 0 && i === mi + 1));
    if (!ps.length) return Object.keys(g.tags).join('\n');
    g.tags[ps[0]] = this.resolve(ps[1] || 'HEAD');
    return '';
  }
  g_show(a) {
    const id = this.resolve(a[0] || 'HEAD');
    const c = this.g.cm[id];
    if (!c) return this.err('fatal: bad object', 128);
    const P = this.g.cm[c.parents[0]]?.tree || {};
    const o = [`${C.y}commit ${id}${C.o}`, '', `    ${c.msg}`, ''];
    for (const p of new Set([...Object.keys(P), ...Object.keys(c.tree)]))
      if (P[p] !== c.tree[p])
        o.push(
          `--- a/${p}`,
          `+++ b/${p}`,
          ...lcsDiff(P[p] ?? '', c.tree[p] ?? '').filter(l => !l.startsWith(' ')),
        );
    return o.join('\n');
  }
  g_cherry_pick(a) {
    const id = this.resolve(a[0]);
    const c = this.g.cm[id];
    if (!c) return this.err('fatal: bad revision', 128);
    const P = this.g.cm[c.parents[0]]?.tree || {};
    const cur = { ...this.headTree() };
    for (const p of new Set([...Object.keys(P), ...Object.keys(c.tree)])) {
      if (P[p] === c.tree[p]) continue;
      if (c.tree[p] === undefined) delete cur[p];
      else cur[p] = c.tree[p];
    }
    const prev = this.work();
    this.setWork(cur, prev);
    this.g.idx = { ...cur };
    return this.g_commit(['-m', c.msg]);
  }
}
