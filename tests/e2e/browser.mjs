// Shared browser helpers: a static server, a ready-to-play page, and a robot that solves reps.
import fs from 'node:fs';
import http from 'node:http';
import path from 'node:path';
import { fileURLToPath } from 'node:url';
import { chromium } from 'playwright';
import { dojo } from '../helpers.mjs';

const WEB = fileURLToPath(new URL('../../web/', import.meta.url));
const TYPES = {
  '.html': 'text/html',
  '.js': 'text/javascript',
  '.css': 'text/css',
  '.json': 'application/json',
  '.svg': 'image/svg+xml',
  '.wasm': 'application/wasm',
};

export function serve() {
  const server = http.createServer((req, res) => {
    const file = path.join(WEB, decodeURIComponent(new URL(req.url, 'http://x').pathname));
    const target = file.endsWith(path.sep) ? file + 'index.html' : file;
    if (!target.startsWith(WEB) || !fs.existsSync(target)) return res.writeHead(404).end();
    res.writeHead(200, { 'content-type': TYPES[path.extname(target)] || 'application/octet-stream' });
    fs.createReadStream(target).pipe(res);
  });
  return new Promise(ok =>
    server.listen(0, '127.0.0.1', () => ok({ server, url: `http://127.0.0.1:${server.address().port}/` })),
  );
}

export const launch = () =>
  chromium.launch({ executablePath: process.env.CHROME_PATH || undefined, args: ['--no-sandbox'] });

/** Open the app as a returning player. Every outside request is blocked, so the app must be self-contained. */
export async function openApp(
  browser,
  url,
  { save = {}, viewport = { width: 1280, height: 860 }, deviceScaleFactor = 1 } = {},
) {
  const context = await browser.newContext({ viewport, deviceScaleFactor });
  const page = await context.newPage();
  const errors = [];
  page.on('pageerror', e => errors.push(e.stack || String(e)));
  await page.route(/^https?:\/\/(?!127\.0\.0\.1)/, route => route.abort());
  await page.addInitScript(state => {
    if (!localStorage.getItem('fde-forward-v1'))
      localStorage.setItem(
        'fde-forward-v1',
        JSON.stringify({ onb: true, cs: 'Tester', sound: false, ...state }),
      );
  }, save);
  await page.goto(url);
  await page.waitForFunction(() => window.DJ && window.DJ.data && document.querySelector('#map .nd'));
  await page.waitForTimeout(800);
  await closeLayers(page);
  return { page, context, errors };
}

export const closeLayers = page =>
  page.evaluate(() => {
    for (const layer of [...document.querySelectorAll('.layer')])
      layer._close ? layer._close() : layer.remove();
  });

export const track = id => dojo.tracks.find(t => t.id === id);
const plain = answers => [].concat(answers).find(a => !a.startsWith('/'));
const first = a => (Array.isArray(a) ? a[0] : a);

async function next(page) {
  // Celebration layers can cover the footer, so click the button itself.
  await page.waitForSelector('.djx #djgo:not([disabled])', { timeout: 10000 });
  await page.evaluate(() => document.querySelector('.djx #djgo').click());
  await page.waitForTimeout(60);
}

const good = page => page.waitForSelector('.djx #djf.good', { timeout: 120000 });

/** Solve one rep the way a perfect student would. */
export async function solve(page, rep) {
  const click = selector => page.evaluate(s => document.querySelector(s).click(), selector);
  switch (rep.k) {
    case 'learn':
      if (rep.run) {
        await click('#lrun');
        await page.waitForFunction(() => document.querySelector('#lout')?.innerText.trim(), null, {
          timeout: 120000,
        });
      }
      return next(page);
    case 'mcq':
      await click(`.opt[data-i="${rep.a}"]`);
      break;
    case 'bug':
      await click(`.bl[data-i="${rep.line}"]`);
      break;
    case 'blank':
      for (const answer of rep.ans)
        await page.evaluate(
          a => [...document.querySelectorAll('.tok')].find(b => !b.disabled && b.textContent === a).click(),
          first(answer),
        );
      break;
    case 'order':
      for (const line of rep.lines)
        await page.evaluate(
          l => [...document.querySelectorAll('.ol.src')].find(b => b.textContent === l).click(),
          line,
        );
      break;
    case 'type':
      await page.fill('#tin', rep.show || plain(rep.a));
      break;
    case 'flash':
      await next(page);
      await click('#fy');
      return next(page);
    case 'match':
      for (let i = 0; i < rep.pairs.length; i++) {
        await click(`.mt[data-s="l"][data-i="${i}"]`);
        await click(`.mt[data-s="r"][data-i="${i}"]`);
      }
      await good(page);
      return next(page);
    case 'explain':
      await page.fill(
        '#xa',
        'It keeps the work predictable, testable and easy to hand over to the client team.',
      );
      await next(page);
      await click('#sy');
      return next(page);
    case 'code':
      await page.evaluate(code => {
        const cm = document.querySelector('#djb .CodeMirror');
        if (cm) cm.CodeMirror.setValue(code);
        else document.querySelector('#djb .edta').value = code;
      }, rep.sol);
      await click('#sub');
      await good(page);
      return next(page);
    case 'term':
      for (const line of rep.sol) {
        if (await page.isDisabled('#ti')) break;
        await page.fill('#ti', line);
        await page.press('#ti', 'Enter');
      }
      await good(page);
      return next(page);
    default:
      throw new Error(`no robot for rep type ${rep.k}`);
  }
  await next(page); // check
  await good(page);
  return next(page); // continue
}
