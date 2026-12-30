/* audio & fx */
let AC = null;
function ac() {
  if (!AC) {
    try {
      AC = new (window.AudioContext || window.webkitAudioContext)();
    } catch {
      AC = null;
    }
  }
  if (AC && AC.state === 'suspended') AC.resume().catch(() => {});
  return AC;
}
function tone(f, d = 0.12, type = 'sine', v = 0.07, at = 0) {
  if (!S || !S.sound) return;
  const a = ac();
  if (!a) return;
  const t = a.currentTime + at,
    o = a.createOscillator(),
    g = a.createGain();
  o.type = type;
  o.frequency.setValueAtTime(f, t);
  g.gain.setValueAtTime(0, t);
  g.gain.linearRampToValueAtTime(v, t + 0.01);
  g.gain.exponentialRampToValueAtTime(0.0001, t + d);
  o.connect(g);
  g.connect(a.destination);
  o.start(t);
  o.stop(t + d + 0.05);
}
function noise(d = 0.2, v = 0.12, at = 0) {
  if (!S || !S.sound) return;
  const a = ac();
  if (!a) return;
  const b = a.createBuffer(1, a.sampleRate * d, a.sampleRate),
    x = b.getChannelData(0);
  for (let i = 0; i < x.length; i++) x[i] = (Math.random() * 2 - 1) * (1 - i / x.length);
  const s = a.createBufferSource(),
    g = a.createGain();
  g.gain.value = v;
  s.buffer = b;
  s.connect(g);
  g.connect(a.destination);
  s.start(a.currentTime + at);
}
const SFX = {
  tap: () => tone(700, 0.05, 'triangle', 0.04),
  ok: () => [523, 659, 784].forEach((f, i) => tone(f, 0.16, 'triangle', 0.08, i * 0.06)),
  bad: () => {
    tone(200, 0.22, 'sawtooth', 0.05);
    tone(150, 0.3, 'sawtooth', 0.05, 0.09);
  },
  coin: () => {
    tone(988, 0.08, 'square', 0.035);
    tone(1319, 0.2, 'square', 0.035, 0.07);
  },
  lvl: () => {
    [523, 659, 784, 1047, 1319, 1568].forEach((f, i) => tone(f, 0.28, 'triangle', 0.07, i * 0.08));
    [523, 659, 784, 1047].forEach(f => tone(f, 1.1, 'sine', 0.04, 0.55));
  },
  combo: n => tone(440 * Math.pow(1.07, Math.min(n, 24)), 0.12, 'square', 0.035),
  hit: () => {
    noise(0.25, 0.18);
    tone(90, 0.3, 'sawtooth', 0.08);
  },
  chest: () => {
    noise(0.5, 0.06);
    [784, 988, 1175, 1568].forEach((f, i) => tone(f, 0.3, 'triangle', 0.06, 0.5 + i * 0.07));
  },
  win: () => {
    [392, 523, 659, 784, 1047].forEach((f, i) => tone(f, 0.3, 'square', 0.04, i * 0.12));
    tone(1047, 1.2, 'triangle', 0.06, 0.7);
  },
  tick: () => tone(1200, 0.03, 'square', 0.02),
  whoosh: () => noise(0.3, 0.05),
};
const buzz = p => {
  try {
    navigator.vibrate && navigator.vibrate(p);
  } catch {}
};
const fx = $('#fx'),
  fc = fx.getContext('2d');
let parts = [],
  fxOn = false;
function sizeFx() {
  fx.width = innerWidth * devicePixelRatio;
  fx.height = innerHeight * devicePixelRatio;
}
addEventListener('resize', sizeFx);
sizeFx();
const reduce = matchMedia('(prefers-reduced-motion: reduce)').matches;
function confetti(n = 120, x = innerWidth / 2, y = innerHeight / 3) {
  if (reduce) return;
  const cs = ['#ff5a4e', '#ffc83d', '#ff4fa3', '#2f8fff', '#22b07d', '#9b6bff', '#fff'];
  for (let i = 0; i < n; i++) {
    const a = Math.random() * Math.PI * 2,
      v = 4 + Math.random() * 9;
    parts.push({
      x,
      y,
      vx: Math.cos(a) * v,
      vy: Math.sin(a) * v - 6,
      r: Math.random() * Math.PI,
      vr: (Math.random() - 0.5) * 0.4,
      w: 6 + Math.random() * 7,
      h: 4 + Math.random() * 5,
      c: rnd(cs),
      l: 120 + Math.random() * 60,
    });
  }
  if (!fxOn) {
    fxOn = true;
    requestAnimationFrame(tickFx);
  }
}
function tickFx() {
  fc.setTransform(devicePixelRatio, 0, 0, devicePixelRatio, 0, 0);
  fc.clearRect(0, 0, innerWidth, innerHeight);
  parts = parts.filter(p => p.l-- > 0 && p.y < innerHeight + 40);
  for (const p of parts) {
    p.vy += 0.28;
    p.vx *= 0.99;
    p.x += p.vx;
    p.y += p.vy;
    p.r += p.vr;
    fc.save();
    fc.translate(p.x, p.y);
    fc.rotate(p.r);
    fc.fillStyle = p.c;
    fc.fillRect(-p.w / 2, -p.h / 2, p.w, p.h);
    fc.restore();
  }
  if (parts.length) requestAnimationFrame(tickFx);
  else {
    fxOn = false;
    fc.clearRect(0, 0, innerWidth, innerHeight);
  }
}
function floatTxt(t, x, y, c) {
  const e = document.createElement('div');
  e.className = 'float';
  e.textContent = t;
  e.style.left = (x ?? innerWidth / 2 - 30) + 'px';
  e.style.top = (y ?? innerHeight / 2) + 'px';
  if (c) e.style.color = c;
  document.body.appendChild(e);
  setTimeout(() => e.remove(), 1300);
}
function toast(html, icn = 'spark', col = 'var(--coral)') {
  const e = document.createElement('div');
  e.className = 'toast';
  e.innerHTML = `<span style="color:${col}">${ic(icn)}</span><div>${html}</div>`;
  $('#toasts').appendChild(e);
  setTimeout(() => {
    e.style.transition = '.3s';
    e.style.opacity = 0;
    setTimeout(() => e.remove(), 300);
  }, 3800);
}
