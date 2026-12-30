// Films the real app: saves numbered JPEGs and a shots.json with their names, for video/stage.html.
import fs from 'node:fs';
import { closeLayers, launch, openApp, serve, solve, track } from '../tests/e2e/browser.mjs';

const OUT = new URL('./footage/', import.meta.url).pathname;
const CODEMIRROR = process.env.CODEMIRROR; // optional: an unpacked codemirror@5.65.16 npm package
fs.rmSync(OUT, { recursive: true, force: true });
fs.mkdirSync(OUT, { recursive: true });

const site = await serve();
const browser = await launch();
const shots = {};

const day = n => new Date(Date.now() - n * 864e5).toISOString().slice(0, 10);
const done = ids =>
  Object.fromEntries(ids.map(id => [id, { done: 1, last: Date.now(), crowns: 3, perfect: true }]));
const lessons = (id, n) =>
  Object.fromEntries(
    track(id)
      .lessons.slice(0, n)
      .map(l => [l.id, { s: 3, n: 1, t: Date.now(), best: 200 }]),
  );
const save = {
  cs: 'Momo',
  xp: 4200,
  gems: 640,
  streak: 12,
  best: 12,
  lastGoal: day(1),
  login: { last: day(0), idx: 2 },
  lastSeen: day(0),
  nodes: done([
    ...[
      'introduction',
      'delta',
      'roles--responsabilities',
      'fde-tiers',
      'from-x-to-fde',
      'embedded-engineering',
    ],
    ...['learn-a-language', 'python', 'javascript--typescript'],
  ]),
  bosses: { origin: 1 },
  dojo: {
    l: {
      ...lessons('py', 7),
      ...lessons('git', 5),
      ...lessons('docker', 6),
      ...lessons('sql', 3),
      ...lessons('sh', 7),
    },
    srs: Object.fromEntries(
      ['git1#2', 'git1#4', 'git2#2', 'git3#2', 'py1#1', 'py1#2', 'py2#1'].map(k => [k, { b: 1, due: 0 }]),
    ),
    kata: { streak: 4 },
    boss: { sh: 1 },
    speed: { py: 21 },
    stats: { run: 214, pass: 96, cmd: 388, reps: 512, cards: 64 },
  },
};

async function open(viewport) {
  const app = await openApp(browser, site.url, { save, viewport, deviceScaleFactor: 2 });
  if (CODEMIRROR)
    await app.page.route(/cdnjs\.cloudflare\.com\/ajax\/libs\/codemirror/, route => {
      const name = route.request().url().split('5.65.16/')[1].replace('.min.', '.');
      const file = /^codemirror\./.test(name) ? `lib/${name}` : name;
      return route.fulfill({ path: `${CODEMIRROR}/${file}` });
    });
  return app;
}

// Everything is filmed at 2x so it stays sharp when the camera moves in.
async function recorder(page, name) {
  shots[name] = [];
  return async () => {
    const file = `${name}-${String(shots[name].length).padStart(3, '0')}.jpg`;
    await page.screenshot({ path: OUT + file, type: 'jpeg', quality: 93 });
    shots[name].push(file);
  };
}

const start = (page, id, n, mode) =>
  page.evaluate(([t, i, m]) => DJ_start(DJ.__t(t), DJ.__t(t).lessons[i] || null, m), [id, n, mode]);
const press = (page, selector) => page.evaluate(s => document.querySelector(s).click(), selector);

const { page } = await open({ width: 1280, height: 800 });

// Map
let snap = await recorder(page, 'map');
await page.evaluate(() => go('map'));
await page.waitForTimeout(600);
await closeLayers(page);
for (let i = 0; i < 40; i++) {
  await page.evaluate(y => scrollTo(0, y), 40 + 1500 * (0.5 - Math.cos((Math.PI * i) / 39) / 2));
  await page.waitForTimeout(40);
  await snap();
}

// Python: type a solution, run the tests
const code = track('py').lessons[2];
await start(page, 'py', 2);
await press(page, '.djx #djgo');
for (const rep of code.reps.slice(0, 3)) await solve(page, rep);
await page.waitForTimeout(900);
snap = await recorder(page, 'code');
const rep = code.reps[3];
const type = text =>
  page.evaluate(t => {
    const cm = document.querySelector('#djb .CodeMirror')?.CodeMirror;
    if (!cm) return (document.querySelector('#djb .edta').value = t);
    cm.setValue(t);
    cm.focus();
    cm.setCursor(cm.lineCount(), 0);
  }, text);
const signature = rep.sol.indexOf('\n') + 1;
for (let n = signature; n <= rep.sol.length; n += 3) {
  await type(rep.sol.slice(0, n));
  await snap();
}
await type(rep.sol);
await snap();
await press(page, '#sub');
await page.waitForSelector('.djx #djf.good', { timeout: 120000 });
for (let i = 0; i < 24; i++) {
  await snap();
  await page.waitForTimeout(30);
}
await closeLayers(page);

// Docker: build, run, call
const dock = track('docker').lessons[3];
await start(page, 'docker', 3);
await press(page, '.djx #djgo');
await solve(page, dock.reps[0]);
await page.waitForSelector('#ti');
snap = await recorder(page, 'term');
const [setup, live] = [dock.reps[1].sol.slice(0, -3), dock.reps[1].sol.slice(-3)];
for (const line of [...setup, 'clear']) {
  await page.fill('#ti', line);
  await page.press('#ti', 'Enter');
}
await page.waitForTimeout(1500);
await snap();
for (const line of live) {
  for (let n = 2; n < line.length + 2; n += 2) {
    await page.fill('#ti', line.slice(0, n));
    await snap();
  }
  await page.press('#ti', 'Enter');
  for (let i = 0; i < 9; i++) {
    await page.waitForTimeout(30);
    await snap();
  }
}
for (let i = 0; i < 24; i++) {
  await page.waitForTimeout(30);
  await snap();
}
await closeLayers(page);

// Stills
for (const [name, setUp] of [
  ['hub', () => page.evaluate(() => ((DJ.cur = null), go('dojo')))],
  ['track', () => page.evaluate(() => DJ.open('py'))],
]) {
  await setUp();
  await page.waitForTimeout(500);
  await page.evaluate(() => scrollTo(0, 0));
  await closeLayers(page);
  snap = await recorder(page, name);
  await snap();
}
await page.evaluate(() => go('dojo'));
await start(page, 'git', 5);
await press(page, '.djx #djgo');
for (const r of track('git').lessons[5].reps) await solve(page, r);
await page.waitForSelector('.djend');
snap = await recorder(page, 'end');
for (let i = 0; i < 30; i++) {
  await snap();
  await page.waitForTimeout(30);
}
await page.context().close();

// Incident: the clock is simulated, so the client's messages arrive on cue
const incident = await open({ width: 1280, height: 800 });
await incident.page.clock.install();
await start(incident.page, 'docker', 99, 'boss');
await incident.page.clock.runFor(500);
await incident.page.waitForTimeout(900);
snap = await recorder(incident.page, 'boss');
await snap();
await press(incident.page, '.djx #djgo');
for (const seconds of [1, 92, 210, 181]) {
  await incident.page.clock.runFor(seconds * 1000);
  await incident.page.waitForTimeout(700);
  await incident.page.evaluate(() => (document.querySelector('#djslack').scrollTop = 1e6));
  await snap();
}
await incident.page.context().close();

// Phone
const phone = await open({ width: 390, height: 844 });
for (const [name, hash] of [
  ['phone-map', 'map'],
  ['phone-dojo', 'dojo'],
]) {
  await phone.page.evaluate(h => ((DJ.cur = null), go(h)), hash);
  await phone.page.waitForTimeout(600);
  await closeLayers(phone.page);
  await phone.page.evaluate(() => scrollTo(0, 0));
  snap = await recorder(phone.page, name);
  await snap();
}

fs.writeFileSync(OUT + 'shots.json', JSON.stringify(shots));
console.log(
  Object.entries(shots)
    .map(([k, v]) => `${k}: ${v.length}`)
    .join('\n'),
);
await browser.close();
site.server.close();
