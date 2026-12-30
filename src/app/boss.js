/* BOSS */
function bossFace(r, sz = 96) {
  return `<svg viewBox="0 0 24 26" width="${sz}" height="${Math.round((sz * 26) / 24)}" style="shape-rendering:crispEdges"><use href="#b-boss" width="24" height="26"/><use href="#i-boss" x="4" y="3.5" width="16" height="16"/></svg>`;
}
function bossIntro(r) {
  const b = r.boss;
  const beaten = S.bosses[r.id];
  const p = layer(
    `${closeBtn}<div class="mh" style="--rc:${r.color}"><small>${esc(r.name)} · Boss battle</small><h2>${esc(b.name)}</h2></div><div class="bossfx">${bossFace(r)}<div><b>${esc(b.role)}, ${esc(b.company)}</b><p class="muted" style="margin:4px 0 0">${esc(b.scenario)}</p></div></div>
 <div class="grid"><div class="card"><h3>${ic('chat')}Negotiation battle</h3><p class="muted" style="margin-top:0">Claude plays ${esc(b.name)}. Answer in your own words. Strong answers deal damage, weak ones cost you HP. Up to 6 rounds.</p><button class="btn" id="ai" ${AI ? '' : 'disabled'}>${ic('swords')}${AI ? 'Fight' : 'Needs Claude'}</button></div><div class="card"><h3>${ic('bolt')}Gauntlet</h3><p class="muted" style="margin-top:0">10 rapid questions from every mission in this region. 3 hearts. Every right answer hits the boss.</p><button class="btn b" id="gt">${ic('swords')}Run gauntlet</button></div></div>
 <p class="center muted mt">Victory: +250 XP, +100 gems, an Epic crate${beaten ? '' : ', the title "' + esc(BOSSTITLE[r.id]) + '"'}${r.id !== 'boardroom' ? ' and the next region' : ''}.</p>`,
    'wide',
  );
  $('#gt', p).onclick = () => {
    p.parentElement._close();
    gauntlet(r, 'boss');
  };
  const a = $('#ai', p);
  a.onclick = () => {
    if (!AI) return;
    p.parentElement._close();
    bossBattle(r);
  };
  questTick('boss');
}
function bossWin(r) {
  const first = !S.bosses[r.id];
  S.bosses[r.id] = Date.now();
  S.stats.bossWins++;
  if (first && !S.titles.includes(BOSSTITLE[r.id])) S.titles.push(BOSSTITLE[r.id]);
  award(250, r.id, { silent: true });
  gem(100, true);
  setEv('defeated ' + r.boss.name);
  SFX.win();
  confetti(300);
  buzz([80, 50, 80, 50, 200]);
  const nx = D.regions[regionIdx(r.id) + 1];
  celebrate(() => {
    layer(
      `<div><div class="burst">${bossFace(r, 150)}</div><h2>${esc(r.boss.name)} is convinced!</h2><p>+250 XP · +100 gems${first ? ' · new title: ' + esc(BOSSTITLE[r.id]) : ''}</p>${nx ? `<p><b>${esc(nx.name)}</b> is now unlocked.</p>` : '<p><b>You beat the final boss. You are a Forward Deployed Engineer.</b></p>'}<button class="btn g" data-x>Claim Epic crate</button></div>`,
      'cel',
      () => celebrate(() => openCrate('Boss Crate', { min: 'epic' })),
    );
  });
  save();
  renderAll();
}
function bossBattle(r) {
  const b = r.boss;
  let bh = 100,
    ph = 100,
    round = 0;
  const log = [{ w: 'boss', t: b.opener }];
  const MAX = 6;
  const p = layer(
    `${closeBtn}<div class="bossfx"><div id="bf">${bossFace(r, 80)}</div><div class="hp"><label><b>${esc(b.name)}</b><span id="bhv">100 HP</span></label><div class="bar bh"><i id="bhb" style="width:100%"></i></div><label><b>You</b><span id="phv">100 HP</span></label><div class="bar ph"><i id="phb" style="width:100%"></i></div></div></div><div class="chat" id="bch"></div><div id="bin"><div class="cin"><textarea id="bt" rows="3" placeholder="Your answer to ${esc(b.name)}" aria-label="Your answer"></textarea><button class="btn" id="bs" aria-label="Send">${ic('swords')}</button></div><p class="muted" style="font-size:13px;margin:6px 0 0">Round <span id="rd">1</span> of ${MAX}. Be specific: name the tradeoff, the risk and what you'd do first.</p></div>`,
    'wide',
  );
  const ch = $('#bch', p);
  const add = (cls, t) => {
    const d = document.createElement('div');
    d.className = 'msg ' + cls;
    d.textContent = t;
    ch.appendChild(d);
    ch.scrollTop = ch.scrollHeight;
    return d;
  };
  add('ai', b.opener);
  const upd = () => {
    $('#bhb', p).style.width = Math.max(0, bh) + '%';
    $('#phb', p).style.width = Math.max(0, ph) + '%';
    $('#bhv', p).textContent = Math.max(0, bh) + ' HP';
    $('#phv', p).textContent = Math.max(0, ph) + ' HP';
    $('#rd', p).textContent = Math.min(MAX, round + 1);
  };
  const end = win => {
    $('#bin', p).innerHTML =
      `<div class="center mt"><h2>${win ? 'Victory' : 'Defeat'}</h2><p>${win ? 'You won the room.' : 'Regroup, read the coaching above, and try again. No XP lost.'}</p><button class="btn ${win ? 'g' : ''}" id="bx">${win ? 'Collect rewards' : 'Back to map'}</button></div>`;
    $('#bx', p).onclick = () => {
      p.parentElement._close();
      if (win) bossWin(r);
    };
  };
  const send = async () => {
    const v = $('#bt', p).value.trim();
    if (!v || p._busy) return;
    p._busy = true;
    $('#bs', p).disabled = true;
    add('me', v);
    log.push({ w: 'fde', t: v });
    round++;
    const th = add('sys', 'Thinking…');
    const final = round >= MAX;
    try {
      const t =
        await ask(`You are role-playing ${b.name}, ${b.role} at ${b.company}, in a training game for Forward Deployed Engineers (FDEs).
Scenario: ${b.scenario}
Topics this battle tests: ${r.nodes.map(n => n.t).join(', ')}.
Stay in character: demanding, realistic, a little skeptical, but fair. The player is the FDE.
Transcript:
${log.map(l => (l.w === 'boss' ? b.name : 'FDE') + ': ' + l.t).join('\n')}
Score ONLY the FDE's latest message on substance: does it address your concern concretely, show sound judgment on these topics, consider business impact and risk, and stay clear? 0-3 weak, vague or evasive; 4-6 partial; 7-8 strong; 9-10 exceptional and specific. Very short, joking or off-topic answers score 0-2.
Then write your next line in character, at most 55 words. If the score is 7 or more, acknowledge briefly and raise a harder follow-up. If lower, push back on the weakness. ${final ? 'This is your last line: say whether you now trust this FDE.' : ''}
Return ONLY JSON: {"score":0,"coach":"1-2 sentences of coaching to the player, second person, outside the role-play","reply":"your in-character line"}`);
      const j = parseJ(t);
      const sc = Math.max(0, Math.min(10, Math.round(+j.score || 0)));
      th.remove();
      const dmg = sc * 3 + (sc >= 9 ? 12 : sc >= 7 ? 5 : 0),
        hurt = Math.max(0, (6 - sc) * 7);
      bh -= dmg;
      ph -= hurt;
      const c = add(
        'sys',
        `Score ${sc}/10 · ${dmg ? '-' + dmg + ' boss HP' : 'no damage'}${hurt ? ' · you take ' + hurt : ''}\n${String(j.coach || '')}`,
      );
      if (dmg) {
        SFX.hit();
        $('#bf', p).classList.add('hit');
        setTimeout(() => $('#bf', p).classList.remove('hit'), 400);
        floatTxt('-' + dmg, innerWidth / 2, 180, 'var(--bad)');
        if (sc >= 9) floatTxt('CRITICAL!', innerWidth / 2 - 60, 140, 'var(--gold)');
      } else SFX.bad();
      setCombo(sc >= 7 ? COMBO + 1 : 0);
      add('ai', String(j.reply || ''));
      log.push({ w: 'boss', t: String(j.reply || '') });
      upd();
      if (bh <= 0) return end(true);
      if (ph <= 0 || round >= MAX) return end(bh <= 0);
    } catch (e) {
      th.textContent = 'The client stepped out (Claude unavailable). Try again.';
      round--;
      log.pop();
      aiErr(e);
    }
    p._busy = false;
    $('#bs', p).disabled = false;
    $('#bt', p).value = '';
    $('#bt', p).focus();
  };
  $('#bs', p).onclick = send;
  $('#bt', p).onkeydown = e => {
    if (e.key === 'Enter' && (e.metaKey || e.ctrlKey)) send();
  };
  $('#bt', p).focus();
}
function gauntlet(r, kind) {
  const qs = shuffle(r.nodes.flatMap(n => n.q)).slice(0, 10);
  let bh = 100;
  const per = Math.ceil(100 / Math.max(1, qs.length - 2));
  const p = layer(
    `${closeBtn}<div class="mh" style="--rc:${r.color}"><small>${kind === 'boss' ? 'Boss gauntlet' : 'Test out'} · ${esc(r.name)}</small><h2>${kind === 'boss' ? esc(r.boss.name) : 'Prove you know it'}</h2>${kind === 'boss' ? `<div class="hp mt"><div class="bar bh"><i id="gbh" style="width:100%"></i></div></div>` : ''}</div><div id="qz"></div>`,
    'full',
  );
  quiz($('#qz', p), qs, {
    hearts: 3,
    rid: r.id,
    noRequeue: true,
    onAnswer: ok => {
      if (ok && kind === 'boss') {
        bh -= per;
        $('#gbh', p).style.width = Math.max(0, bh) + '%';
        SFX.hit();
      }
    },
    onDone: res => {
      const win = res.pass;
      $('#qz', p).innerHTML =
        `<div class="center"><h2>${win ? (kind === 'boss' ? 'Boss defeated!' : 'Region unlocked!') : 'Not this time'}</h2><p>${res.correct} correct, ${res.wrong} wrong.${win ? '' : ' No XP lost. Try again whenever you like.'}</p><button class="btn ${win ? 'g' : ''}" id="gx">${win ? 'Collect' : 'Back'}</button></div>`;
      $('#gx', p).onclick = () => {
        p.parentElement._close();
        if (!win) return;
        if (kind === 'boss') bossWin(r);
        else {
          S.tested[r.id] = 1;
          r.nodes.forEach(n => {
            if (!S.nodes[n.id]) S.nodes[n.id] = { done: Date.now(), last: Date.now(), crowns: 1, tested: 1 };
          });
          award(r.nodes.length * 20, r.id);
          setEv('tested out of ' + r.name);
          checkAch();
          save();
          renderAll();
          confetti(200);
          SFX.win();
        }
      };
    },
  });
}
function testOut(r) {
  const ri = regionIdx(r.id);
  if (!regUnlocked(ri - 1)) {
    toast('Unlock the previous region first.', 'lock', 'var(--mute)');
    return;
  }
  layer(
    `${closeBtn}<div class="center"><h2>Test out of ${esc(r.name)}?</h2><p>Answer 10 questions with 3 hearts. Pass and every mission here is marked complete at half XP, so you can skip what you already know.</p><div class="foot" style="justify-content:center"><button class="btn w" data-x>Not yet</button><button class="btn" id="go">Start test</button></div></div>`,
  );
  $('#go').onclick = () => {
    $('#go').closest('.layer')._close();
    gauntlet(r, 'test');
  };
}
