import assert from 'node:assert/strict';
import { spawn } from 'node:child_process';
import { setTimeout as sleep } from 'node:timers/promises';
import { devices, webkit } from 'playwright';
import { readLibrary } from './read-library.mjs';

const root = 'http://127.0.0.1:4183/eyecon/';
const server = spawn(process.execPath, ['node_modules/vite/bin/vite.js', 'preview', '--host', '127.0.0.1', '--port', '4183', '--strictPort', '--base', '/eyecon/'], {
  stdio: ['ignore', 'ignore', 'inherit'], windowsHide: true,
});
try {
  let ready = false;
  for (let attempt = 0; attempt < 65 && !ready; attempt++) {
    try { ready = (await fetch(root)).ok; } catch { await sleep(200); }
  }
  assert(ready, 'Production preview did not start');
  const browser = await webkit.launch();
  try {
    const { perspectives } = await readLibrary();
    const page = await browser.newPage({ ...devices['iPhone 13'], reducedMotion: 'reduce' });
    const errors = [];
    page.on('pageerror', error => errors.push(error.message));
    page.on('response', response => { if (response.status() >= 400) errors.push(`${response.status()} ${response.url()}`); });
    const routes = ['typical', 'domestic-cat', 'pit-viper', 'triggerfish', 'eagle', 'barreleye', 'honeybee', 'eagle'];
    for (const id of routes) {
      const expectedScene = perspectives.find(item => item.id === id).scene;
      await page.goto(`${root}#vision/${id}`);
      await page.locator(`.vision-stage[data-ready-scene="${expectedScene}"][data-engine="WebGL2"]`).waitFor();
      await page.getByRole('button', { name: 'Perspectives', exact: true }).tap();
      const sheet = page.getByRole('dialog', { name: 'Perspectives', exact: true });
      const portrait = sheet.locator('[aria-current] img');
      await portrait.evaluate(photo => photo.decode());
      assert.match(await portrait.evaluate(photo => photo.currentSrc), new RegExp(`/eyecon/media/perspectives/${id}\\.webp$`));
      assert.equal(await portrait.evaluate(photo => photo.getBoundingClientRect().width), 44);
      await page.getByRole('button', { name: 'Back to scene' }).tap();
      assert.equal(await page.evaluate(() => document.documentElement.scrollWidth === innerWidth), true);
      if (id === 'honeybee') {
        await page.locator('.scene-bandpass').evaluate(photo => photo.decode());
        await page.getByRole('slider', { name: 'Flower photograph' }).press('Home');
        assert.equal(await page.locator('.scene-bandpass').count(), 0);
      }
      if (id === 'pit-viper') {
        const mask = page.locator('.thermal-scene-mask');
        await mask.waitFor();
        const url = await mask.evaluate(node => getComputedStyle(node).maskImage);
        assert.match(url, /\/eyecon\/media\/desert-prey-mask\.png/);
        await page.getByRole('slider', { name: 'Sand temperature' }).fill('34');
        await page.locator('.thermal-scene[data-thermal-contrast="0.000000"]').waitFor();
        await page.evaluate(() => new Promise(resolve => requestAnimationFrame(() => requestAnimationFrame(resolve))));
        assert.equal(await mask.evaluate(node => getComputedStyle(node).opacity), '0');
      }
      if (id === 'triggerfish') {
        await page.getByRole('slider', { name: 'Pattern frequency' }).fill('.5');
        await page.locator('[data-stimulus="colour"][data-contrast="1.0000"]').waitFor();
      }
    }
    const detail = page.locator('.eagle-detail canvas');
    await detail.last().waitFor();
    const slider = page.getByRole('slider', { name: 'Assumed detail width' });
    await slider.fill('.1');
    await page.locator('.eagle-detail canvas[data-samples="26"]').waitFor();
    await page.getByRole('button', { name: 'Swipe comparison' }).tap();
    await page.getByRole('slider', { name: 'Original and illustrated comparison' }).fill('100');
    await page.locator('[data-scene-illustration="eagle"]').waitFor({ state: 'hidden' });
    await page.getByRole('button', { name: 'Perspective information' }).tap();
    await page.getByText('Open the grating study', { exact: true }).tap();
    await page.locator('.study-details svg[role="img"]').waitFor();
    assert.deepEqual(errors, []);
    console.log(`WebKit ${browser.version()} passed ${routes.length} production route visits, mobile thumbnail decode, paired captures, registered mask delivery, stripe contrast, angular sampling, clipping and the optional study.`);
  } finally { await browser.close(); }
} finally { server.kill(); }
