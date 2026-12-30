// Renders the promo. `node video/render.mjs` makes the film; `node video/render.mjs 1.5 9 20` saves stills instead.
import { execFileSync, spawn } from 'node:child_process';
import { once } from 'node:events';
import fs from 'node:fs';
import { fileURLToPath } from 'node:url';
import { launch } from '../tests/e2e/browser.mjs';

const here = fileURLToPath(new URL('./', import.meta.url));
const out = here + 'out/';
fs.mkdirSync(out, { recursive: true });
const sprite = fs.readFileSync(here + '../web/sprite.svg', 'utf8');
const shots = JSON.parse(fs.readFileSync(here + 'footage/shots.json', 'utf8'));
const music = process.env.MUSIC; // an audio file you have the rights to use; without it the film is silent
const browser = await launch();

async function stage() {
  const page = await browser.newPage({ viewport: { width: 1920, height: 1080 } });
  page.on('pageerror', e => console.error(e.stack));
  await page.goto('file://' + here + 'stage.html', { waitUntil: 'domcontentloaded' });
  await page.evaluate(([a, b]) => prepare(a, b), [sprite, shots]);
  return page;
}
const still = (page, t) =>
  page.evaluate(s => seek(s), t).then(() => page.screenshot({ type: 'jpeg', quality: 92 }));

const stills = process.argv.slice(2).map(Number);
if (stills.length) {
  const page = await stage();
  for (const t of stills) fs.writeFileSync(`${out}still-${t}.jpg`, await still(page, t));
} else {
  const probe = await stage();
  const { duration, fps } = await probe.evaluate(() => ({ duration: DURATION, fps: FPS }));
  await probe.close();
  const parts = 4;
  const frames = Math.round(duration * fps);
  await Promise.all(
    Array.from({ length: parts }, async (_, n) => {
      const page = await stage();
      const args = `-y -loglevel error -f image2pipe -framerate ${fps} -c:v mjpeg -i - -c:v libx264 -preset medium -crf 19 -pix_fmt yuv420p`;
      const ffmpeg = spawn('ffmpeg', [...args.split(' '), `${out}part-${n}.mp4`], {
        stdio: ['pipe', 'inherit', 'inherit'],
      });
      for (let f = (frames / parts) * n; f < (frames / parts) * (n + 1); f++)
        if (!ffmpeg.stdin.write(await still(page, f / fps))) await once(ffmpeg.stdin, 'drain');
      ffmpeg.stdin.end();
      const [status] = await once(ffmpeg, 'close');
      if (status) throw new Error(`ffmpeg failed on part ${n}`);
      await page.close();
    }),
  );
  fs.writeFileSync(
    out + 'parts.txt',
    Array.from({ length: parts }, (_, n) => `file part-${n}.mp4`).join('\n'),
  );
  const join = `-y -loglevel error -f concat -safe 0 -i ${out}parts.txt`.split(' ');
  if (music)
    join.push(
      '-i',
      music,
      ...`-map 0:v -map 1:a -af afade=t=out:st=${duration - 0.7}:d=0.7 -c:a aac -b:a 192k`.split(' '),
    );
  join.push('-c:v', 'copy', '-t', String(duration), '-movflags', '+faststart', out + 'forward.mp4');
  execFileSync('ffmpeg', join, { stdio: 'inherit' });
}
await browser.close();
