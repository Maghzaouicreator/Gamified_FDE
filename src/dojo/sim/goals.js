/* Mission goal checks */
class Sim extends GitSim {
  check(gl) {
    const any = (re, arr) => arr.some(l => new RegExp(re, 'i').test(l));
    const g = this.g;
    if (gl.ran && !any(gl.ran, this.ok)) return false;
    if (gl.typed && !any(gl.typed, this.hist)) return false;
    if (
      gl.out &&
      !any(
        gl.out,
        this.outs.map(o => o.replace(/\x1b./g, '')),
      )
    )
      return false;
    if (gl.cwd && this.cwd !== this.res(gl.cwd)) return false;
    if (gl.file) {
      const p = this.res(gl.file);
      if (!this.isFile(p)) return false;
      if (gl.has && !new RegExp(gl.has, 'm').test(this.fs[p])) return false;
      if (gl.not && new RegExp(gl.not, 'm').test(this.fs[p])) return false;
    }
    if (gl.dir && !this.isDir(this.res(gl.dir))) return false;
    if (gl.nofile && this.isFile(this.res(gl.nofile))) return false;
    if (gl.exec && !(this.modes[this.res(gl.exec)] || '').includes('x')) return false;
    if (gl.env && this.env[gl.env[0]] !== gl.env[1]) return false;
    if (gl.noproc && this.procs.some(p => p.cmd.includes(gl.noproc))) return false;
    if (gl.disk && (this.used() / this.disk) * 100 >= gl.disk) return false;
    if (gl.svc && !this.services[gl.svc]?.up) return false;
    if (gl.status && String(this.lastStatus) !== String(gl.status)) return false;
    if (gl.git) {
      if (!g) return false;
      const q = gl.git;
      const head = g.br[g.head];
      if (q.commits !== undefined && [...(head ? this.anc(head) : [])].length < q.commits) return false;
      if (q.branch && !(q.branch in g.br)) return false;
      if (q.on && g.head !== q.on) return false;
      if (q.clean && (this.dirty() || Object.keys(this.work()).some(p => !(p in g.idx) && !this.ignored(p))))
        return false;
      if (q.staged && g.idx[q.staged] === undefined) return false;
      if (q.tracked && !(q.tracked in g.idx && q.tracked in this.headTree())) return false;
      if (q.untracked && (q.untracked in this.headTree() || q.untracked in g.idx)) return false;
      if (q.msg && !(head && new RegExp(q.msg, 'i').test(g.cm[head].msg))) return false;
      if (q.merged && !(head && this.anc(head).has(g.br[q.merged]))) return false;
      if (q.mergeCommit && !(head && g.cm[head].parents.length > 1)) return false;
      if (q.pushed && g.remote?.origin?.br[q.pushed] !== g.br[q.pushed]) return false;
      if (q.tag && !(q.tag in g.tags)) return false;
      if (q.remote && !g.remote[q.remote]) return false;
      if (q.noConflict && g.merging) return false;
      if (q.tree) {
        const t = head ? g.cm[head].tree : {};
        for (const [p, re] of Object.entries(q.tree)) {
          if (re === null ? p in t : !(p in t && new RegExp(re, 'm').test(t[p]))) return false;
        }
      }
      if (q.headIs && !(head && new RegExp(q.headIs, 'i').test(g.cm[head].msg))) return false;
      if (q.lastNot && head && new RegExp(q.lastNot, 'i').test(g.cm[head].msg)) return false;
      if (q.count !== undefined && (head ? [...this.anc(head)].length : 0) !== q.count) return false;
      if (q.stash !== undefined && g.stash.length < q.stash) return false;
    }
    if (gl.dk) {
      const q = gl.dk,
        d = this.dk;
      const run = d.cs.filter(c => c.status === 'running');
      if (q.image && !d.images[normImg(q.image)]) return false;
      if (
        q.running &&
        !run.some(c => c.image.startsWith(q.running) || c.name === q.running || c.svc === q.running)
      )
        return false;
      if (q.name && !d.cs.some(c => c.name === q.name && (!q.up || c.status === 'running'))) return false;
      if (q.port && !run.some(c => c.ports.some(([h, p]) => h + ':' + p === q.port))) return false;
      if (q.none && d.cs.length) return false;
      if (q.gone && (d.cs.some(c => c.name === q.gone) || !(d.ever || []).includes(q.gone))) return false;
      if (q.mount && !run.some(c => c.vols.some(v => v.startsWith(q.mount)))) return false;
      if (q.noRunning && run.length) return false;
      if (
        q.cached &&
        !(d.lastBuild && d.lastBuild.steps.some(s => new RegExp(q.cached, 'i').test(s.i) && s.cached))
      )
        return false;
      if (q.maxSize && !(d.lastBuild && d.lastBuild.size < q.maxSize)) return false;
      if (q.env && !run.some(c => c.env[q.env] !== undefined)) return false;
      if (q.vol && !d.vols[q.vol]) return false;
      if (q.pushed && !(d.pushed || []).some(r => r.includes(q.pushed))) return false;
      if (q.compose && run.filter(c => c.compose).length < q.compose) return false;
      if (
        q.serving &&
        !run.some(c => {
          const cp = c.ports.find(([h]) => +h === +q.serving);
          return cp && !this.reply(c, +cp[1], '/').err;
        })
      )
        return false;
      if (q.allUp && d.cs.some(c => c.status !== 'running')) return false;
      if (q.net && !d.nets.includes(q.net)) return false;
      if (q.exec && !this.ok.some(l => /docker exec/.test(l))) return false;
      if (q.dbInit && !Object.values(d.vols).some(v => v.init)) return false;
    }
    if (gl.api && this.apiCalls < gl.api) return false;
    if (
      gl.curl &&
      !(this.curls || []).some(c =>
        new RegExp(gl.curl, 'i').test(c.m + ' ' + c.url + ' ' + JSON.stringify(c.hdr) + ' ' + (c.body || '')),
      )
    )
      return false;
    return true;
  }
}
