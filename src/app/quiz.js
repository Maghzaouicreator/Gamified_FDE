/* quiz engine */
let comboT = 0;
function setCombo(n) {
  COMBO = n;
  S.stats.bestCombo = Math.max(S.stats.bestCombo, n);
  const c = $('#combo');
  clearTimeout(comboT);
  if (n >= 3) {
    c.textContent = n + 'x COMBO';
    c.classList.add('on');
    SFX.combo(n);
    questTick('combo', n);
    comboT = setTimeout(() => c.classList.remove('on'), 2200);
  } else c.classList.remove('on');
}
function quiz(el, qs, o) {
  if (el._key) removeEventListener('keydown', el._key);
  el._locked = false;
  let queue = qs.slice(),
    hearts = o.hearts ?? 3,
    total = qs.length,
    right = 0,
    wrong = 0,
    maxC = 0;
  const draw = () => {
    if (!queue.length)
      return o.onDone({ pass: true, perfect: wrong === 0, correct: right, wrong, maxCombo: maxC });
    const q = queue[0];
    el.innerHTML = `<div class="qtop">${o.timer ? '' : `<div class="bar"><i style="width:${(right / total) * 100}%"></i></div>`}<span class="hearts">${Array.from({ length: o.hearts ?? 3 }, (_, i) => `<svg class="ic ${i < hearts ? '' : 'e'}"><use href="#i-heart"/></svg>`).join('')}</span></div><div class="qq">${esc(q.q)}</div><div class="opts">${q.o.map((t, i) => `<button class="opt" data-i="${i}"><kbd>${i + 1}</kbd><span>${esc(t)}</span></button>`).join('')}</div><div id="fbk"></div>`;
    const pick = i => {
      if (el._locked) return;
      el._locked = true;
      const ok = i === q.a;
      const bs = $$('.opt', el);
      bs[q.a].classList.add('ok');
      if (!ok) bs[i].classList.add('no');
      if (ok) {
        right++;
        S.stats.correct++;
        setCombo(COMBO + 1);
        maxC = Math.max(maxC, COMBO);
        SFX.ok();
        buzz(15);
        queue.shift();
        const b = bs[i].getBoundingClientRect();
        if (COMBO >= 3) floatTxt(COMBO + 'x!', b.right - 60, b.top, 'var(--coral)');
      } else {
        wrong++;
        S.stats.wrong++;
        hearts--;
        setCombo(0);
        SFX.bad();
        buzz([60, 40, 60]);
        const w = queue.shift();
        if (!o.noRequeue) queue.push(w);
      }
      o.onAnswer && o.onAnswer(ok);
      $('#fbk', el).innerHTML =
        `<div class="fb ${ok ? 'ok' : 'no'}"><b>${ok ? rnd(['Correct!', 'Exactly!', 'Sharp!', 'Nice!', 'Boom!']) : 'Not quite'}</b><span>${ok ? '' : 'Answer: ' + esc(q.o[q.a]) + '. '}${esc(q.e || '')}</span><button class="btn ${ok ? 'k' : ''}" id="cnt2">${hearts <= 0 ? 'See result' : 'Continue'}</button></div>`;
      const c = $('#cnt2', el);
      c.focus();
      c.onclick = () => {
        el._locked = false;
        if (hearts <= 0) return o.onDone({ pass: false, correct: right, wrong });
        draw();
      };
    };
    $$('.opt', el).forEach(b => (b.onclick = () => pick(+b.dataset.i)));
  };
  el._key = e => {
    if (!document.body.contains(el)) return removeEventListener('keydown', el._key);
    const k = +e.key;
    if (k >= 1 && k <= 4 && !el._locked) {
      const b = $$('.opt', el)[k - 1];
      b && b.click();
    }
  };
  addEventListener('keydown', el._key);
  draw();
}
