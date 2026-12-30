// Plays the whole Dojo in a real browser: every lesson, then every incident.
import assert from 'node:assert/strict';
import test, { after, before } from 'node:test';
import { dojo } from '../helpers.mjs';
import { closeLayers, launch, openApp, serve, solve } from './browser.mjs';

let browser, site;
before(async () => {
  site = await serve();
  browser = await launch();
});
after(async () => {
  await browser?.close();
  site?.server.close();
});

const only = process.env.TRACK?.split(',');

for (const track of dojo.tracks.filter(t => !only || only.includes(t.id))) {
  test(`${track.name}: ${track.lessons.length} lessons and the incident`, { timeout: 600000 }, async t => {
    const { page, context, errors } = await openApp(browser, site.url);
    for (const [i, lesson] of track.lessons.entries()) {
      await t.test(lesson.t, async () => {
        await page.evaluate(([id, n]) => DJ_start(DJ.__t(id), DJ.__t(id).lessons[n]), [track.id, i]);
        await page.evaluate(() => document.querySelector('.djx #djgo').click());
        for (const rep of lesson.reps) await solve(page, rep);
        await page.waitForSelector('.djend .djstars');
        assert.equal(await page.locator('.djend .djstars .on').count(), 3, 'a perfect run earns 3 stars');
        await closeLayers(page);
      });
    }
    await t.test(`Incident: ${track.boss.t}`, async () => {
      await page.evaluate(id => DJ_start(DJ.__t(id), null, 'boss'), track.id);
      await page.evaluate(() => document.querySelector('.djx #djgo').click());
      for (const rep of track.boss.steps) await solve(page, rep);
      await page.waitForSelector('.djend .djstars');
      await closeLayers(page);
      const saved = await page.evaluate(() => JSON.parse(localStorage.getItem('fde-forward-v1')).dojo);
      assert.equal(saved.boss[track.id], 1);
      assert.equal(
        Object.keys(saved.l).filter(id => track.lessons.some(l => l.id === id)).length,
        track.lessons.length,
      );
    });
    assert.deepEqual(errors, []);
    await context.close();
  });
}
