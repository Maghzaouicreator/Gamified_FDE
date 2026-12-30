/* ONBOARDING */
function typeTxt(el, t, cb) {
  let i = 0;
  el.textContent = '';
  const iv = setInterval(
    () => {
      el.textContent = t.slice(0, ++i);
      if (i % 3 === 0) SFX.tick();
      if (i >= t.length) {
        clearInterval(iv);
        cb && cb();
      }
    },
    reduce ? 0 : 22,
  );
}
function onboard(edit) {
  let step = edit ? 1 : 0;
  const st = { cs: S.cs, cls: S.cls, tier: S.tier, goal: S.goal, col: S.col };
  const p = layer(`<div class="onb" id="ob"></div>`, '');
  const ob = $('#ob', p);
  const draw = () => {
    if (step === 0) {
      ob.innerHTML = `<div style="width:120px">${avatar(0, 'eng', 'none', 'width="120" height="120"')}</div><span class="pill">${ic('spark')}Incoming transmission</span><h2>Operative, you're being forward deployed.</h2><p class="tx" id="tx"></p><button class="btn" id="n0" style="opacity:0">Accept mission</button>`;
      typeTxt(
        $('#tx', ob),
        '97 missions. 14 regions. 14 clients who do not trust you yet. Learn everything a Forward Deployed Engineer needs, beat every boss, and earn your place in the field.',
        () => {
          const b = $('#n0', ob);
          if (b) b.style.opacity = 1;
        },
      );
      $('#n0', ob).onclick = () => {
        ac();
        SFX.ok();
        step = 1;
        draw();
      };
    } else if (step === 1) {
      ob.innerHTML = `<h2>Choose your callsign</h2><div style="width:110px">${avatar(st.col, st.cls, 'none', 'width="110" height="110"')}</div><input type="text" id="csn" maxlength="20" value="${esc(st.cs)}" placeholder="e.g. Nightshift" aria-label="Callsign" style="max-width:320px;text-align:center;font-size:20px"><div class="swatch">${COLORS.map((c, i) => `<button style="background:${c}" data-c="${i}" aria-pressed="${st.col === i}" aria-label="Colour ${i + 1}"></button>`).join('')}</div><button class="btn" id="n1">Next</button>`;
      $$('[data-c]', ob).forEach(
        b =>
          (b.onclick = () => {
            st.col = +b.dataset.c;
            st.cs = $('#csn', ob).value;
            SFX.tap();
            draw();
          }),
      );
      $('#n1', ob).onclick = () => {
        const v = $('#csn', ob).value.trim();
        if (!v) {
          $('#csn', ob).focus();
          return toast('Pick a callsign first.', 'user');
        }
        st.cs = v.slice(0, 20);
        step = 2;
        SFX.ok();
        draw();
      };
      $('#csn', ob).focus();
    } else if (step === 2) {
      ob.innerHTML = `<h2>Where are you coming from?</h2><p class="muted" style="margin:0">Each class gets an XP perk. FDEs come from all three.</p><div class="pick">${Object.entries(
        CLASSES,
      )
        .map(
          ([k, c]) =>
            `<button data-k="${k}" aria-pressed="${st.cls === k}"><div style="width:56px">${avatar(st.col, k, 'none', 'width="56" height="56"')}</div><b>${c.n}</b><small>${c.d}</small><span class="pill">${ic('bolt')}${c.perk}</span></button>`,
        )
        .join('')}</div><button class="btn" id="n2">Next</button>`;
      $$('[data-k]', ob).forEach(
        b =>
          (b.onclick = () => {
            st.cls = b.dataset.k;
            SFX.tap();
            draw();
          }),
      );
      $('#n2', ob).onclick = () => {
        step = 3;
        SFX.ok();
        draw();
      };
    } else if (step === 3) {
      ob.innerHTML = `<h2>Which FDE tier are you chasing?</h2><div class="pick">${Object.entries(TIERS)
        .map(
          ([k, t]) =>
            `<button data-k="${k}" aria-pressed="${st.tier === k}"><b>${t.n}</b><small>${t.d}</small></button>`,
        )
        .join('')}</div><button class="btn" id="n3">Next</button>`;
      $$('[data-k]', ob).forEach(
        b =>
          (b.onclick = () => {
            st.tier = b.dataset.k;
            SFX.tap();
            draw();
          }),
      );
      $('#n3', ob).onclick = () => {
        step = 4;
        SFX.ok();
        draw();
      };
    } else {
      ob.innerHTML = `<h2>Daily training goal</h2><div class="pick">${[
        [50, 'Casual', 'About 10 min a day'],
        [100, 'Regular', 'About 20 min'],
        [150, 'Serious', 'About 30 min'],
        [250, 'Insane', '45+ min'],
      ]
        .map(
          ([v, n, d]) =>
            `<button data-g="${v}" aria-pressed="${st.goal === v}"><b>${n}</b><small>${v} XP · ${d}</small></button>`,
        )
        .join('')}</div><button class="btn g" id="n4">${edit ? 'Save' : 'Deploy me'}</button>`;
      $$('[data-g]', ob).forEach(
        b =>
          (b.onclick = () => {
            st.goal = +b.dataset.g;
            SFX.tap();
            draw();
          }),
      );
      $('#n4', ob).onclick = () => {
        Object.assign(S, st);
        const first = !S.onb;
        S.onb = true;
        save();
        pushLB();
        pushPresence();
        p.parentElement._close();
        SFX.lvl();
        confetti(220);
        renderAll();
        if (first) {
          dailyCheck();
          setTimeout(() => {
            scrollToCur();
            toast('<b>Start here.</b> Tap the glowing node to begin your first mission.', 'star');
          }, 500);
        }
      };
    }
  };
  draw();
}
