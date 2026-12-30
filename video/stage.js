/* Timeline of the promo, cut to its music: about 118 BPM, with a drop at 16.56 s.
   Each scene starts on a beat. Inside a scene, t counts seconds from its start. */
const DURATION = 31.2;
const FPS = 30;
const clamp = (x, a = 0, b = 1) => Math.min(b, Math.max(a, x));
const mix = (a, b, k) => a + (b - a) * k;
const between = (t, from, length) => clamp((t - from) / length);
const smooth = x => x * x * (3 - 2 * x);
const spring = x => (x <= 0 ? 0 : x >= 1 ? 1 : 1 - Math.exp(-7 * x) * Math.cos(9 * x)); // a small, playful overshoot
const pop = (t, at, length = 0.6) => spring((t - at) / length);

const images = {};
const icon = (id, size, style = '') =>
  `<svg class="px" width="${size}" height="${size}" viewBox="0 0 22 22" style="${style}"><use href="#${id}"/></svg>`;
const glyph = (id, size, color) =>
  `<svg class="px" width="${size}" height="${size}" viewBox="0 0 18 18" style="color:${color}"><use href="#${id}"/></svg>`;
const place = (el, { x = 0, y = 0, scale = 1, rotate = 0, opacity = 1 }) => {
  el.style.transform = `translate(${x}px,${y}px) rotate(${rotate}deg) scale(${scale})`;
  el.style.opacity = opacity;
};

/* Words that pop in one after another. `cues` are the times of each word. */
function headline(el, words) {
  el.innerHTML = words.map(w => `<span>${w} </span>`).join('');
  return (t, start, step = 0.14) =>
    [...el.children].forEach((word, i) => {
      const k = pop(t, start + i * step);
      place(word, { y: (1 - k) * 60, scale: 0.7 + 0.3 * k, opacity: between(t, start + i * step, 0.12) });
    });
}

/* Draw part of a 1280 x 800 app frame into a window. The camera looks at (x, y) with a zoom. */
function film(canvas, image, [x, y, zoom]) {
  const width = canvas.width / zoom;
  const height = canvas.height / zoom;
  const left = clamp(x - width / 2, 0, Math.max(0, 1280 - width));
  const top = clamp(y - height / 2, 0, Math.max(0, 800 - height));
  const ctx = canvas.getContext('2d');
  ctx.imageSmoothingQuality = 'high';
  ctx.fillStyle = '#fff';
  ctx.fillRect(0, 0, canvas.width, canvas.height);
  ctx.drawImage(image, left * 2, top * 2, width * 2, height * 2, 0, 0, canvas.width, canvas.height);
}
const camera = (t, stops) => {
  let shot = stops[0].slice(1);
  for (let i = 1; i < stops.length; i++) {
    const [at, ...to] = stops[i];
    const k = smooth(between(t, at, 0.9));
    shot = shot.map((v, n) => mix(v, to[n], k));
  }
  return shot;
};
const frame = (name, position) => images[name][clamp(Math.floor(position), 0, images[name].length - 1)];
const appWindow = '<canvas class="win" width="1560" height="850"></canvas>';
const enter = (t, start) => ({ y: (1 - spring((t - start) / 0.9)) * 700 });

const scenes = [
  {
    from: 0,
    color: '#FFF3D9',
    html: `${[...Array(12)].map(() => `<div class="card">${glyph('i-video', 84, '#C9C9D6')}</div>`).join('')}
      <h1 style="top:330px"></h1><h1 style="top:500px"></h1><div data-plane>${icon('x-plane', 300)}</div>`,
    setup(el) {
      const [a, b] = el.querySelectorAll('h1');
      this.a = headline(a, ['You', "don't", 'learn', 'a', 'job']);
      this.b = headline(b, ['by', 'watching', 'videos.']);
      this.cards = [...el.querySelectorAll('.card')];
      this.plane = el.querySelector('[data-plane]');
    },
    draw(t) {
      this.a(t, 0.15);
      this.b(t, 1.0);
      const hit = 2.5;
      this.cards.forEach((card, i) => {
        const x = 60 + (i % 6) * 305;
        const y = i < 6 ? 70 : 810;
        const reach = hit + (x / 1920) * 0.75;
        const fall = Math.max(0, t - reach);
        const k = pop(t, 0.05 + i * 0.05);
        place(card, {
          x: x + fall * 260,
          y: y + (i < 6 ? -1 : 1) * -40 * fall + 1500 * fall * fall,
          rotate: (i % 2 ? 1 : -1) * 3 + fall * (i % 2 ? 260 : -220),
          scale: k,
        });
      });
      const k = (t - hit) / 1.1;
      place(this.plane, { x: mix(-420, 2100, k), y: 560 - 300 * Math.sin(k * 3.1), rotate: mix(8, -14, k) });
    },
  },
  {
    from: 4.32,
    color: '#BFE3FF',
    html: `<div data-plane>${icon('x-plane', 300)}</div><div class="word" style="top:470px;left:0;right:0;text-align:center">forward</div>
      <h1 style="top:660px;font-size:78px"></h1>${icon('x-spark', 90)}${icon('x-spark', 60)}`,
    setup(el) {
      this.plane = el.querySelector('[data-plane]');
      this.word = el.querySelector('.word');
      this.line = headline(el.querySelector('h1'), [
        'Learn',
        'Forward',
        'Deployed',
        'Engineering',
        'like',
        'a',
        'game.',
      ]);
      this.sparks = [...el.querySelectorAll(':scope > svg')];
    },
    draw(t) {
      const k = spring((t - 0.1) / 1);
      place(this.plane, {
        x: mix(-500, 810, k),
        y: mix(700, 150, k) + Math.sin(t * 3) * 10,
        rotate: mix(25, 0, k) + Math.sin(t * 2) * 3,
      });
      const w = pop(t, 0.35);
      place(this.word, { scale: 0.6 + 0.4 * w, opacity: between(t, 0.35, 0.1) });
      this.line(t, 0.7, 0.07);
      this.sparks.forEach((s, i) => {
        const p = pop(t, 0.9 + i * 0.2);
        place(s, { x: i ? 700 : 1140, y: i ? 330 : 170, scale: p * (1 + 0.15 * Math.sin(t * 6 + i * 2)) });
      });
    },
  },
  {
    from: 6.39,
    color: '#FFE08A',
    html: `<h1 style="top:70px"></h1>${appWindow}`,
    setup(el) {
      this.title = headline(el.querySelector('h1'), ['97 missions.', '14 regions.', 'One path.']);
      this.win = el.querySelector('.win');
    },
    draw(t) {
      this.title(t, 0.15, 0.45);
      place(this.win, enter(t, 0.05));
      film(this.win, frame('map', between(t, 0.6, 1.95) * 39.9), [
        430,
        420,
        mix(1.35, 1.75, smooth(between(t, 0.4, 2.1))),
      ]);
    },
  },
  {
    from: 8.94,
    color: '#A9CBFF',
    html: `<h1 style="top:70px"></h1><h1 style="top:70px"></h1>${appWindow}<div class="pill xp">+15 XP</div>`,
    setup(el) {
      const [a, b] = el.querySelectorAll('h1');
      this.a = a;
      this.b = b;
      this.one = headline(a, ['Write', 'real', 'code.']);
      this.two = headline(b, ['Graded', 'by', 'real', 'tests.']);
      this.win = el.querySelector('.win');
      this.xp = el.querySelector('.xp');
    },
    draw(t) {
      this.one(t, 0.15);
      this.two(t, 2.35, 0.1);
      this.a.style.opacity = 1 - between(t, 2.15, 0.15);
      place(this.win, enter(t, 0.05));
      const total = images.code.length;
      const typed = total - 24;
      const at = t < 2.3 ? between(t, 0.5, 1.6) * (typed - 1) : typed + (t - 2.3) * 14;
      film(
        this.win,
        frame('code', at),
        camera(t, [
          [0, 850, 270, 1.95],
          [2.15, 640, 330, 1.25],
        ]),
      );
      const k = pop(t, 2.8);
      place(this.xp, {
        x: 1480,
        y: 330 - 90 * between(t, 2.8, 1.3),
        scale: k,
        rotate: 6,
        opacity: between(t, 2.8, 0.1),
      });
    },
  },
  {
    from: 13,
    color: '#A8EBC4',
    html: `<h1 style="top:70px"></h1><h1 style="top:70px"></h1>${appWindow}`,
    setup(el) {
      const [a, b] = el.querySelectorAll('h1');
      this.a = a;
      this.one = headline(a, ['Break', 'things.', 'Safely.']);
      this.two = headline(b, ['Git,', 'Linux', 'and', 'Docker,', 'simulated.']);
      this.win = el.querySelector('.win');
    },
    draw(t) {
      this.one(t, 0.15, 0.2);
      this.two(t, 2, 0.08);
      this.a.style.opacity = 1 - between(t, 1.85, 0.15);
      place(this.win, enter(t, 0.05));
      const at = t < 2.4 ? between(t, 0.3, 2.1) * 75 : 76 + (t - 2.4) * 20;
      film(
        this.win,
        frame('term', at),
        camera(t, [
          [0, 860, 440, 1.85],
          [1.9, 640, 400, 1.22],
        ]),
      );
    },
  },
  {
    from: 16.56,
    color: '#C9B8FF',
    html: `<h1 style="top:70px"></h1>${appWindow}
      <div class="msg"><b>Lena Fischer · CTO</b>is the demo stack up?</div>
      <div class="msg"><b>Lena Fischer · CTO</b>projector is on, just need the URL working</div>
      <div class="msg"><b>Lena Fischer · CTO</b>2 minutes!!</div>`,
    setup(el) {
      this.title = headline(el.querySelector('h1'), ['Then', 'a', 'client', 'calls.']);
      this.win = el.querySelector('.win');
      this.messages = [...el.querySelectorAll('.msg')];
    },
    draw(t) {
      this.title(t, 0.05, 0.1);
      place(this.win, enter(t, 0));
      const shake = t > 3.06 ? Math.sin(t * 70) * 7 * Math.exp(-5 * (t - 3.06)) : 0;
      this.win.style.transform += ` translateX(${shake}px)`;
      const step = t < 1.5 ? 0 : t < 2.04 ? 1 : t < 2.6 ? 2 : t < 3.06 ? 3 : 4;
      const start = [640, 330, 1.35];
      film(
        this.win,
        images.boss[step],
        step
          ? camera(t, [
              [0, 640, 330, 1.22],
              [1.4, 900, 250, 1.4],
            ])
          : start,
      );
      [1.02, 2.04, 3.06].forEach((at, i) => {
        const k = pop(t, at);
        place(this.messages[i], {
          x: [90, 1180, 640][i],
          y: [820, 640, 470][i] + (1 - k) * 80,
          scale: (0.6 + 0.4 * k) * (i === 2 ? 1.25 : 1),
          rotate: [-3, 3, -2][i],
          opacity: between(t, at, 0.1),
        });
      });
    },
  },
  {
    from: 20.62,
    color: '#FFC6DA',
    html: `<h1 style="top:70px"></h1><h1 style="top:70px"></h1><canvas class="win" width="1040" height="700" style="left:110px;top:270px;width:1040px;height:700px;border-radius:40px"></canvas>
      <canvas class="phone" width="780" height="1688" style="left:1340px;top:270px"></canvas><div class="belts pill" style="top:900px;left:210px;right:auto;padding:22px 44px">${[
        '#CFCFDB',
        '#FFD23F',
        '#FF9F43',
        '#2BB673',
        '#3B82F6',
        '#9A6B3F',
        '#1A1A1A',
      ]
        .map(c => glyph('i-belt', 84, c))
        .join('')}</div>`,
    setup(el) {
      const [a, b] = el.querySelectorAll('h1');
      this.a = a;
      this.one = headline(a, ['Keep', 'the', 'streak', 'alive.']);
      this.two = headline(b, ['Earn', 'your', 'black', 'belt.']);
      this.win = el.querySelector('.win');
      this.phone = el.querySelector('.phone');
      this.row = el.querySelector('.belts');
      this.belts = [...this.row.children];
    },
    draw(t) {
      this.one(t, 0.15);
      this.two(t, 2.04);
      this.a.style.opacity = 1 - between(t, 1.88, 0.15);
      place(this.win, { ...enter(t, 0.05), rotate: -1.5 });
      if (t < 2.04) film(this.win, frame('end', (t - 0.3) * 16), [640, 270, 1.35]);
      else film(this.win, images.track[0], [360, 330, mix(1.25, 1.4, smooth(between(t, 2.04, 2)))]);
      const r = pop(t, 2.25);
      place(this.row, { y: (1 - r) * 200, opacity: between(t, 2.25, 0.1) });
      this.belts.forEach((belt, i) => {
        const k = pop(t, 2.4 + i * 0.12);
        place(belt, {
          scale: k,
          y: -14 * Math.max(0, Math.sin((t - 2.4 - i * 0.12) * 6)) * Math.exp(-(t - 2.4 - i * 0.12)),
        });
      });
      place(this.phone, { ...enter(t, 0.8), rotate: 3 });
      const ctx = this.phone.getContext('2d');
      ctx.drawImage(images[t < 2.3 ? 'phone-map' : 'phone-dojo'][0], 0, 0, 780, 1688);
    },
  },
  {
    from: 24.66,
    color: '#FFFFFF',
    html: `<div data-plane>${icon('x-plane', 240)}</div><div class="word" style="top:400px;left:0;right:0;text-align:center">forward</div>
      <h1 style="top:575px;font-size:96px"></h1>
      <div class="pill" style="top:760px;left:50%;background:#1a1a1a;color:#fff;font:500 36px 'JetBrains Mono';box-shadow:none">github.com/Maghzaouicreator/Gamified_FDE</div>
      ${['d-py', 'd-sql', 'd-git', 'd-sh', 'd-docker', 'd-api', 'd-llm', 'd-js'].map(i => icon(i, 130)).join('')}`,
    setup(el) {
      this.plane = el.querySelector('[data-plane]');
      this.word = el.querySelector('.word');
      this.line = headline(el.querySelector('h1'), ['Free.', 'Open', 'source.', 'Your', 'move.']);
      this.link = el.querySelector('.pill');
      this.tracks = [...el.querySelectorAll(':scope > svg')];
    },
    draw(t) {
      // The plane hops on the last three notes of the song.
      const hop = [3.94, 4.45, 4.96].reduce((h, at) => h + 60 * Math.sin(Math.PI * between(t, at, 0.4)), 0);
      const k = spring((t - 0.1) / 1);
      place(this.plane, {
        x: mix(-500, 840, k),
        y: mix(500, 130, k) + Math.sin(t * 3) * 10 - hop,
        rotate: mix(20, 0, k),
      });
      const w = pop(t, 0.35);
      place(this.word, { scale: 0.6 + 0.4 * w, opacity: between(t, 0.35, 0.1) });
      this.line(t, 0.7, 0.2);
      const p = pop(t, 2.34);
      place(this.link, { scale: p, opacity: between(t, 2.34, 0.1) });
      this.link.style.transform = `translateX(-50%) ${this.link.style.transform}`;
      this.tracks.forEach((s, i) => {
        const q = pop(t, 1 + i * 0.13);
        const left = i % 2 === 0;
        const row = Math.floor(i / 2);
        place(s, {
          x: left ? 110 + (row % 2) * 150 : 1680 - (row % 2) * 150,
          y: 130 + row * 225 + Math.sin(t * 2.4 + i) * 12,
          scale: q,
          rotate: Math.sin(t * 1.7 + i) * 6,
        });
      });
    },
  },
];

/* Pixel wipe: 60 px blocks of the next colour sweep across, then clear. The cut hides underneath. */
const wipe = document.getElementById('wipe').getContext('2d');
const noise = (x, y) => (((Math.sin(x * 127.1 + y * 311.7) * 43758.5453) % 1) + 1) % 1;
function drawWipe(t) {
  wipe.clearRect(0, 0, 1920, 1080);
  const next = scenes.find(s => s.from > 0 && Math.abs(t - s.from) < 0.4);
  if (!next) return;
  const covering = t < next.from;
  const k = covering ? (t - next.from + 0.4) / 0.4 : (t - next.from) / 0.4;
  wipe.fillStyle = next.color === '#FFFFFF' ? '#FF7A6B' : next.color;
  for (let x = 0; x < 32; x++)
    for (let y = 0; y < 18; y++) {
      const threshold = (x / 32) * 0.65 + noise(x, y) * 0.35;
      if (covering ? k >= threshold : k < threshold) wipe.fillRect(x * 60, y * 60, 60, 60);
    }
}

async function prepare(sprite, shots) {
  document.getElementById('sprite').innerHTML = sprite;
  for (const [name, files] of Object.entries(shots))
    images[name] = await Promise.all(
      files.map(async file => {
        const image = new Image();
        image.src = 'footage/' + file;
        await image.decode();
        return image;
      }),
    );
  for (const scene of scenes) {
    scene.el = document.createElement('div');
    scene.el.className = 'scene';
    scene.el.style.background = scene.color;
    scene.el.innerHTML = scene.html;
    document.body.append(scene.el);
    scene.setup(scene.el);
  }
  await document.fonts.ready;
}

function seek(t) {
  const current = scenes.findLast(s => s.from <= t);
  for (const scene of scenes) scene.el.style.display = scene === current ? '' : 'none';
  current.draw(t - current.from);
  drawWipe(t);
}
