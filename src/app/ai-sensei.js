/* AI */
async function ask(prompt, opts = {}) {
  if (!AI) throw new Error('no-ai');
  const r = await AI(prompt, { modelTier: opts.tier || 'default', onText: opts.onText, cache: false });
  return r.text || '';
}
function parseJ(t) {
  const m = String(t).match(/[\[{][\s\S]*[\]}]/);
  if (!m) throw new Error('nojson');
  return JSON.parse(m[0]);
}
function aiErr(e) {
  if (e && e.code === 'rate_limited') toast('Claude needs a breather. Try again in a minute.', 'clock');
  else if (e && e.code === 'not_granted') {
    AI = null;
    toast('Claude features are off for this view.', 'brain');
  } else toast('Claude is unavailable right now.', 'brain');
}
async function genQs(n, k, hard) {
  const t = await ask(
    `Write ${k} multiple-choice question${k > 1 ? 's' : ''} that test practical understanding of "${n.t}" for someone training to become a Forward Deployed Engineer (an engineer embedded with enterprise customers to deploy AI systems).
Topic notes: ${n.d}
${hard ? 'Make it a hard, realistic client scenario where two options look plausible.' : 'Mix concept checks with realistic client scenarios.'}
Each question has exactly 4 short options (under 18 words each) and exactly one correct answer. Vary the position of the correct answer.
Return ONLY JSON, no prose: {"questions":[{"q":"question","o":["a","b","c","d"],"a":0,"e":"one-sentence explanation"}]}`,
    { tier: 'quick' },
  );
  const j = parseJ(t);
  const qs = (j.questions || j)
    .filter(
      q =>
        q &&
        typeof q.q === 'string' &&
        Array.isArray(q.o) &&
        q.o.length === 4 &&
        Number.isInteger(q.a) &&
        q.a >= 0 &&
        q.a < 4,
    )
    .map(q => ({ q: String(q.q), o: q.o.map(String), a: q.a, e: String(q.e || '') }));
  if (!qs.length) throw new Error('empty');
  return qs;
}
async function speak(text, btn) {
  if (!TTS) return;
  try {
    if (btn) btn.innerHTML = ic('sound') + ' Playing…';
    await TTS.speak(text.slice(0, 1900), { voice: 'buttery' });
  } catch (e) {
    if (e && e.code === 'not_granted') TTS = null;
  } finally {
    if (btn) btn.innerHTML = ic('sound') + ' Play briefing';
  }
}

/* ---- Sensei ---- */
function sensei(r, n) {
  const topic = n ? n.t : 'the Forward Deployed Engineer path';
  const hist = [];
  const p = layer(
    `${closeBtn}<div class="mh" style="--rc:#9b6bff"><small>AI mentor · powered by Claude</small><h2>Sensei${n ? ': ' + esc(n.t) : ''}</h2></div><div class="chat" id="ch"><div class="msg ai">Ask me anything about ${esc(topic)}. I'll answer like a senior FDE who has done this at real clients.</div></div><div class="chips2">${["Explain it like I'm a VP", 'Give me a real client scenario', 'What should I build to practice?', 'Quiz me with one question'].map(c => `<button data-c="${esc(c)}">${esc(c)}</button>`).join('')}</div><div class="cin"><textarea id="sin" rows="2" placeholder="Type your question" aria-label="Your question"></textarea><button class="btn" id="ssend" aria-label="Send">${ic('play')}</button></div>`,
    'wide',
  );
  const ch = $('#ch', p),
    inp = $('#sin', p);
  const send = async q => {
    q = q.trim();
    if (!q || p._busy) return;
    p._busy = true;
    inp.value = '';
    const me = document.createElement('div');
    me.className = 'msg me';
    me.textContent = q;
    ch.appendChild(me);
    const a = document.createElement('div');
    a.className = 'msg ai';
    a.textContent = 'Thinking…';
    ch.appendChild(a);
    ch.scrollTop = ch.scrollHeight;
    const transcript = hist.map(h => (h.me ? 'Learner: ' : 'Sensei: ') + h.t).join('\n');
    try {
      const t = await ask(
        `You are "Sensei", a sharp, warm mentor coaching someone to become a Forward Deployed Engineer (FDE): an engineer embedded with enterprise customers to build and deploy AI systems.
Current topic: ${topic}. ${n ? 'Topic notes: ' + n.d : ''}
Learner: background ${CLASSES[S.cls].n}, aiming for ${TIERS[S.tier].n}, level ${lvl(S.xp).l}.
Rules: concrete and practical, use a realistic client example when it helps, under 170 words unless asked for more, plain text with short paragraphs or dashes, no markdown headings or bold. End with one short question that checks understanding.
${transcript ? 'Conversation so far:\n' + transcript + '\n' : ''}Learner: ${q}
Sensei:`,
        {
          onText: ({ text }) => {
            a.textContent = text;
            ch.scrollTop = ch.scrollHeight;
          },
        },
      );
      a.textContent = t;
      hist.push({ me: 1, t: q }, { me: 0, t });
      S.stats.sensei++;
      award(5, r && r.id, { silent: true });
      checkAch();
      save();
    } catch (e) {
      a.textContent = 'Sensei is unavailable right now.';
      aiErr(e);
    }
    p._busy = false;
    ch.scrollTop = ch.scrollHeight;
  };
  $('#ssend', p).onclick = () => send(inp.value);
  inp.onkeydown = e => {
    if (e.key === 'Enter' && !e.shiftKey) {
      e.preventDefault();
      send(inp.value);
    }
  };
  $$('[data-c]', p).forEach(b => (b.onclick = () => send(b.dataset.c)));
  inp.focus();
}
