/* terminal mission */
R.term = (r, el, c) => {
  const sim = new Sim(JSON.parse(JSON.stringify(r.setup || {})));
  const goals = r.goals;
  const met = goals.map(() => false);
  let hi = 0,
    fileOpen = null;
  const legend = c.mode === 'legend';
  const showFiles = r.files !== false && (r.files || Object.keys(r.setup?.fs || {}).length);
  el.innerHTML = `<div class="tw ${showFiles ? 'withf' : ''}"><div class="tbrief"><h3 class="djh3">${esc(r.t || 'Terminal mission')}</h3><div class="djmd">${md(r.q)}</div><ol class="goals">${goals.map((g, i) => `<li data-g="${i}"><span class="gd"></span><span>${md(g.t).replace(/^<p>|<\/p>$/g, '')}</span></li>`).join('')}</ol><div class="hintrow">${!legend && r.hints ? `<button class="hintb" id="hb">${ic('bulb')} Hint</button>` : ''}<button class="hintb" id="cheat">${ic('keys')} Cheatsheet</button></div><div id="hint"></div></div><div class="tside">${showFiles ? `<div class="files"><div class="fh">${ic('doc')} Files <span class="muted">click to edit</span></div><div id="ftree"></div><div id="fed" hidden></div></div>` : ''}<div class="term" id="term"><div class="tout" id="tout" aria-live="polite"></div><label class="tin"><span class="tp" id="tp"></span><input id="ti" autocomplete="off" autocapitalize="off" spellcheck="false" aria-label="Terminal input"></label></div></div></div>`;
  const out = $('#tout', el),
    inp = $('#ti', el),
    tp = $('#tp', el);
  const prompt = () =>
    sim.inside
      ? `root@${sim.inside.id.slice(0, 12)}:${sim.dk.images[sim.inside.image]?.workdir || '/'}#`
      : `fde@field:${sim.cwd.replace(HOME, '~')}${sim.g && (sim.cwd === sim.g.root || sim.cwd.startsWith(sim.g.root + '/')) ? ` <span class="ab">(${sim.g.head}${sim.g.merging ? '|MERGING' : ''})</span>` : ''}$`;
  const print = html => {
    out.insertAdjacentHTML('beforeend', html);
    out.scrollTop = 1e9;
  };
  const setP = () => (tp.innerHTML = prompt());
  setP();
  print(
    `<div class="ad">${esc(r.motd || 'Simulated shell. Type real commands; help lists what works.')}</div>`,
  );
  const tree = () => {
    const ft = $('#ftree', el);
    if (!ft) return;
    const root = r.root ? sim.res(r.root) : sim.g?.root || sim.cwd;
    const fs = sim.walk(root).filter(f => !f.includes('/.git/'));
    ft.innerHTML =
      fs
        .map(
          f =>
            `<button class="fi ${fileOpen === f ? 'on' : ''}" data-f="${esc(f)}">${ic('doc')}<span>${esc(f.slice(root.length + 1))}</span>${sim.sizes[f] ? `<small>${human(sim.size(f))}</small>` : ''}</button>`,
        )
        .join('') + `<button class="fi new" id="nf">+ New file</button>`;
    $$('.fi[data-f]', ft).forEach(b => (b.onclick = () => openF(b.dataset.f)));
    $('#nf', ft).onclick = () => {
      const box = $('#fed', el);
      box.hidden = false;
      box.innerHTML = `<label class="nfl">Name <input id="nfn" placeholder="e.g. Dockerfile" autocapitalize="off" spellcheck="false"></label><button class="btn sm" id="nfo">Create</button>`;
      const i = $('#nfn', box);
      i.focus();
      const mk = () => {
        const n = i.value.trim();
        if (!n) return;
        const pth = sim.res((r.root ? sim.res(r.root) : sim.g?.root || sim.cwd) + '/' + n);
        if (!sim.isFile(pth)) sim.write(pth, '');
        openF(pth);
      };
      $('#nfo', box).onclick = mk;
      i.onkeydown = e => {
        if (e.key === 'Enter') mk();
      };
    };
  };
  const openF = f => {
    fileOpen = f;
    tree();
    const box = $('#fed', el);
    box.hidden = false;
    const lang = /Dockerfile/.test(f)
      ? 'docker'
      : /\.ya?ml$/.test(f)
        ? 'yaml'
        : /\.py$/.test(f)
          ? 'py'
          : /\.js$/.test(f)
            ? 'js'
            : /\.json$/.test(f)
              ? 'json'
              : 'sh';
    box.innerHTML = `<div class="fbar"><b>${esc(f.split('/').pop())}</b><span class="grow"></span><button class="btn sm" id="fsave">Save</button><button class="ebtn" id="fx" aria-label="Close file">${ic('x')}</button></div><div class="ed sm" id="fe"></div>`;
    const e = editor($('#fe', box), sim.fs[f] ?? '', lang, () => save2());
    const save2 = () => {
      sim.write(f, e.get());
      sim.edits[f] = 1;
      SFX.coin();
      print(`<div class="ad">saved ${esc(f.replace(HOME, '~'))}</div>`);
      $('#fsave', box).textContent = 'Saved';
      setTimeout(() => {
        const b = $('#fsave', box);
        b && (b.textContent = 'Save');
      }, 900);
      eval2();
      tree();
    };
    $('#fsave', box).onclick = save2;
    $('#fx', box).onclick = () => {
      fileOpen = null;
      box.hidden = true;
      tree();
    };
  };
  const eval2 = () => {
    let newly = 0;
    goals.forEach((g, i) => {
      if (!met[i] && sim.check(g)) {
        met[i] = true;
        newly++;
        const li = $(`li[data-g="${i}"]`, el);
        li.classList.add('ok');
        li.querySelector('.gd').innerHTML = ic('check');
        SFX.coin();
        buzz(15);
        const b = li.getBoundingClientRect();
        floatTxt('+5 XP', b.left + 20, b.top, 'var(--ok)');
      }
    });
    if (goals.length && met.every(Boolean)) {
      inp.disabled = true;
      setTimeout(() => {
        SFX.ok();
        confetti(80);
        c.foot.className = 'djf good';
        c.foot.innerHTML = `<div class="fbm">${ic('check', 'fbi')}<div><b>Mission complete.</b>${r.e ? `<div class="fbe">${md(r.e)}</div>` : ''}</div></div><button class="btn" id="djgo">Continue ${ic('play')}</button>`;
        $('#djgo', c.foot).onclick = () => c.pass();
        $('#djgo', c.foot).focus();
      }, 350);
    }
  };
  const hist = [];
  let hp = 0;
  inp.onkeydown = e => {
    if (e.key === 'Enter') {
      e.preventDefault();
      const v = inp.value;
      inp.value = '';
      hist.push(v);
      hp = hist.length;
      print(`<div class="tl"><span class="tp">${prompt()}</span> ${esc(v)}</div>`);
      if (v.trim() === 'help') {
        print(
          `<div class="ad">${esc(r.help || 'Works here: ls cd pwd cat echo mkdir touch rm cp mv grep head tail wc sort uniq cut find chmod ps kill df du env export curl jq git docker docker compose systemctl')}</div>`,
        );
        return;
      }
      DS().stats.cmd++;
      const o = sim.run(v);
      if (o === '\x1bCLEAR') {
        out.innerHTML = '';
        setP();
        return;
      }
      if (o.startsWith('\x1bEDIT ')) {
        const f = o.slice(6);
        if (!sim.isFile(f)) sim.write(f, '');
        if ($('#fed', el)) openF(f);
        else print(`<div class="ad">Use the Files panel to edit.</div>`);
        setP();
        return;
      }
      if (o) print(`<div class="to">${ansi(o)}</div>`);
      setP();
      tree();
      eval2();
    } else if (e.key === 'ArrowUp') {
      e.preventDefault();
      if (hp > 0) {
        hp--;
        inp.value = hist[hp];
      }
    } else if (e.key === 'ArrowDown') {
      e.preventDefault();
      hp = Math.min(hist.length, hp + 1);
      inp.value = hist[hp] || '';
    } else if (e.key === 'Tab') {
      e.preventDefault();
      const w = inp.value.split(' ');
      const last = w.pop();
      const base = last.includes('/') ? last.slice(0, last.lastIndexOf('/') + 1) : '';
      const dir = sim.res(base || '.');
      const m = sim.kids(dir).filter(k => k.startsWith(last.slice(base.length)));
      if (m.length === 1) {
        w.push(base + m[0] + (sim.isDir(sim.res(base + m[0])) ? '/' : ''));
        inp.value = w.join(' ');
      } else if (m.length > 1) print(`<div class="to">${esc(m.join('  '))}</div>`);
    } else if (e.key === 'l' && e.ctrlKey) {
      e.preventDefault();
      out.innerHTML = '';
    }
  };
  $('#term', el).onclick = e => {
    if (!getSelection().toString() && !e.target.closest('a,button')) inp.focus();
  };
  setTimeout(() => inp.focus({ preventScroll: true }), 100);
  tree();
  const hb = $('#hb', el);
  hb &&
    (hb.onclick = () => {
      const h = r.hints[hi];
      $('#hint', el).insertAdjacentHTML(
        'beforeend',
        `<div class="djtip">${ic('bulb')}<div>${md(h)}</div></div>`,
      );
      hi++;
      if (hi >= r.hints.length) hb.remove();
    });
  $('#cheat', el).onclick = () => {
    const t = DJ.data.cheats[c.track.id] || DJ.data.cheats.sh;
    const p = layer(
      `${closeBtn}<div class="mh" style="--rc:${c.track.color}"><small>${esc(c.track.name)}</small><h2>Cheatsheet</h2></div><div class="cheat">${t.map(([k, v]) => `<div><code>${esc(k)}</code><span>${esc(v)}</span></div>`).join('')}</div>`,
    );
  };
  c.foot.innerHTML = `<span class="muted grow">${goals.length === 1 ? '1 objective' : goals.length + ' objectives'}. Tick them all to continue.</span><button class="btn w sm" id="skip">Skip for now</button>`;
  $('#skip', c.foot).onclick = () => c.grade(false, 'Skipped. It comes back at the end of the lesson.');
  if (r.pre) for (const l of r.pre) sim.run(l);
  sim.hist = [];
  sim.ok = [];
  sim.outs = [];
  if (r.preOut) print(`<div class="to">${ansi(r.preOut)}</div>`);
};
