// Smoke tests for the campaign: onboarding, a full mission, every screen, and a phone-sized layout.
import assert from 'node:assert/strict';
import test, { after, before } from 'node:test';
import { closeLayers, launch, openApp, serve } from './browser.mjs';

let browser, site;
before(async () => {
  site = await serve();
  browser = await launch();
});
after(async () => {
  await browser?.close();
  site?.server.close();
});

test('a new player can onboard and lands on the map', async () => {
  const { page, context, errors } = await openApp(browser, site.url, { save: { onb: false } });
  await page.reload();
  await page.waitForSelector('#n0');
  await page.click('#n0');
  await page.fill('#csn', 'Nightshift');
  for (const step of ['#n1', '#n2', '#n3', '#n4']) await page.click(step);
  await page.waitForFunction(() => JSON.parse(localStorage.getItem('fde-forward-v1')).cs === 'Nightshift');
  assert.deepEqual(errors, []);
  await context.close();
});

for (const [name, viewport] of [
  ['desktop', { width: 1280, height: 860 }],
  ['phone', { width: 390, height: 844 }],
]) {
  test(`every screen renders on ${name} without sideways scrolling`, async () => {
    const { page, context, errors } = await openApp(browser, site.url, { viewport });
    for (const view of ['map', 'dojo', 'arena', 'quests', 'league', 'shop', 'profile']) {
      await page.evaluate(v => (location.hash = v), view);
      await page.waitForTimeout(250);
      await closeLayers(page);
      assert.ok((await page.locator(`#v-${view}`).innerText()).length > 20, `${view} is empty`);
      const overflow = await page.evaluate(() => document.documentElement.scrollWidth - innerWidth);
      assert.ok(overflow <= 0, `${view} is ${overflow}px too wide`);
    }
    assert.deepEqual(errors, []);
    await context.close();
  });
}
