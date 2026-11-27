import assert from 'node:assert/strict';
import { spawn } from 'node:child_process';
import { access, mkdir, readFile, writeFile } from 'node:fs/promises';
import { join } from 'node:path';
import { setTimeout as sleep } from 'node:timers/promises';
import { chromium, devices } from 'playwright';
import { readLibrary } from './read-library.mjs';

const [directory = 'dist', output = 'docs/screenshots/phase31', savedCatalog] = process.argv.slice(2);
const immersive = process.env.EYECON_CAPTURE_IMMERSIVE === '1';
const only = new Set((process.env.EYECON_CAPTURE_ROUTES ?? '').split(',').filter(Boolean));
const { perspectives } = savedCatalog ? JSON.parse(await readFile(savedCatalog, 'utf8')) : await readLibrary();
const base = 'http://127.0.0.1:4181/eyecon/';
const server = spawn(process.execPath, ['node_modules/vite/bin/vite.js', 'preview', '--host', '127.0.0.1', '--port', '4181', '--strictPort', '--base', '/eyecon/', '--outDir', directory], {
  stdio: ['ignore', 'ignore', 'inherit'], windowsHide: true,
});

async function record(page, item, kind) {
  const stage = page.locator(`.vision-stage[data-ready-scene="${item.scene}"]`);
  await page.goto(`${base}#vision/${item.id}`);
  await page.getByRole('heading', { name: item.name, exact: true, level: 1 }).waitFor();
  await stage.locator(`canvas[data-effect="${item.effect}"]`).waitFor();
  const selector = page.getByRole('button', { name: 'Close perspective selector' });
  if (await selector.isVisible()) await selector.click();
  const comparison = page.getByRole('button', { name: 'Swipe comparison' });
  if (immersive && item.illustration) {
    await page.getByRole('button', { name: 'Single view' }).click();
    if (item.id === 'eagle') await page.locator('.eagle-detail canvas[data-samples]').last().waitFor();
    if (item.id === 'pit-viper') await page.locator('.thermal-scene-mask').waitFor();
  } else if (await comparison.count() && await comparison.getAttribute('aria-pressed') !== 'true') await comparison.click();
  const divider = page.locator('.comparison-input');
  if (await divider.count()) {
    await divider.fill(kind === 'desktop' ? '45' : '40');
    await page.evaluate(() => new Promise(resolve => requestAnimationFrame(() => requestAnimationFrame(resolve))));
  }
  await page.locator('main img').evaluateAll(images => Promise.all(images.map(image => image.decode())));
  await page.evaluate(() => document.fonts.ready);
  assert.equal(await stage.getAttribute('data-engine'), 'WebGL2');
  assert.equal(await page.evaluate(() => document.documentElement.scrollWidth === innerWidth), true);
  await page.screenshot({ path: join(output, `${item.id}-${kind}.jpg`), type: 'jpeg', quality: 93, animations: 'disabled', scale: 'css', timeout: 45_000 });
  // Prepared studies also get an uncompressed view of their figures for mobile review.
  if (!immersive && item.illustration && kind === 'mobile') {
    await page.getByRole('button', { name: 'Single view' }).click();
    await page.getByRole('button', { name: 'Single view', pressed: true }).waitFor();
    await page.screenshot({ path: join(output, `${item.id}-mobile-figure.jpg`), type: 'jpeg', quality: 93, animations: 'disabled', scale: 'css', timeout: 45_000 });
  }
}

async function recordInterface(page, kind) {
  for (const id of only.size ? [] : ['protanopia', 'domestic-cat', 'eagle', 'barreleye']) {
    await page.goto(`${base}#vision/${id}`);
    await page.locator('.vision-stage[data-ready-scene]').waitFor();
    const opener = page.getByRole('button', { name: 'Perspectives', exact: true });
    if (await opener.isVisible()) await opener.click();
    await page.locator('.selector-list').waitFor();
    await page.evaluate(async () => {
      await document.fonts.ready;
      const list = document.querySelector('.selector-list');
      const bounds = list.getBoundingClientRect();
      const visible = [...list.querySelectorAll('img')].filter(photo => photo.getBoundingClientRect().bottom > bounds.top && photo.getBoundingClientRect().top < bounds.bottom);
      await Promise.all(visible.map(photo => photo.decode()));
    });
    await page.screenshot({ path: join(output, `selector-${id}-${kind}.jpg`), type: 'jpeg', quality: 93, animations: 'disabled', scale: 'css' });
    if (kind === 'mobile') await page.getByRole('button', { name: 'Back to scene' }).click();
    if (id === 'eagle' && kind === 'desktop') {
      await page.getByRole('button', { name: 'Close perspective selector' }).click();
      for (const name of ['Swipe comparison', 'Side-by-side comparison']) {
        await page.getByRole('button', { name }).click();
        await page.locator('.eagle-detail canvas[data-samples]').last().waitFor();
        await page.screenshot({ path: join(output, name.startsWith('Swipe') ? 'eagle-swipe.jpg' : 'eagle-side.jpg'), type: 'jpeg', quality: 93 });
      }
      await page.getByRole('button', { name: 'Perspective information' }).click();
      const summary = page.getByText('Open the grating study', { exact: true });
      await summary.click();
      await page.locator('.study-details figure').scrollIntoViewIfNeeded();
      await page.screenshot({ path: join(output, 'eagle-optional-study.jpg'), type: 'jpeg', quality: 93 });
    }
  }

  if (process.env.EYECON_CAPTURE_FINAL === '1') {
    for (const [id, control, lo, hi] of [
      ['pit-viper', 'Sand temperature', '34', '42'],
      ['triggerfish', 'Pattern frequency', '.5', '5'],
      ['four-eyed-fish', 'Field to inspect', '1', '2'],
    ]) {
      if (only.size && !only.has(id)) continue;
      await page.goto(`${base}#vision/${id}`);
      await page.locator('.vision-stage[data-ready-scene]').waitFor();
      const railClose = page.getByRole('button', { name: 'Close perspective selector' });
      if (await railClose.isVisible()) await railClose.click();
      await page.getByRole('button', { name: 'Single view' }).click();
      if (id === 'pit-viper') await page.locator('.thermal-scene-mask').waitFor();
      for (const [variation, value] of [['first', lo], ['second', hi]]) {
        await page.getByRole('slider', { name: control }).fill(value);
        await page.evaluate(() => new Promise(resolve => requestAnimationFrame(() => requestAnimationFrame(resolve))));
        await page.screenshot({ path: join(output, `${id}-${kind}-${variation}.jpg`), type: 'jpeg', quality: 93, animations: 'disabled', scale: 'css' });
      }
      if (id === 'pit-viper') {
        await page.getByRole('button', { name: 'Show original photograph' }).press('Enter');
        await page.locator('.thermal-scene').waitFor({ state: 'detached' });
        await page.screenshot({ path: join(output, `pit-viper-${kind}-original.jpg`), type: 'jpeg', quality: 93, animations: 'disabled', scale: 'css' });
      }
    }
  }
}

try {
  let ready = false;
  for (let attempt = 0; attempt < 65 && !ready; attempt++) {
    try { ready = (await fetch(base)).status === 200; } catch { await sleep(200); }
  }
  assert(ready, 'Production preview did not start');
  await mkdir(output, { recursive: true });
  const browser = await chromium.launch({ args: process.env.EYECON_HARDWARE
    ? ['--use-angle=d3d11', '--enable-gpu', '--ignore-gpu-blocklist', '--disable-software-rasterizer']
    : ['--use-angle=swiftshader', '--enable-unsafe-swiftshader'] });
  try {
    for (const [kind, options] of Object.entries({ desktop: { viewport: { width: 1280, height: 800 } }, mobile: devices['iPhone 13'] })) {
      const page = await browser.newPage({ ...options, reducedMotion: 'reduce' });
      for (const item of perspectives) {
        if (only.size && !only.has(item.id)) continue;
        if (immersive && ['1', kind].includes(process.env.EYECON_CAPTURE_RESUME) &&
          await access(join(output, `${item.id}-${kind}.jpg`)).then(() => true, () => false)) continue;
        await record(page, item, kind);
        console.log(`Captured ${kind}: ${item.id}`);
      }
      if (immersive) await recordInterface(page, kind);
      await page.close();
    }
  } finally { await browser.close(); }
  if (!only.size) {
    const rows = perspectives.map(item => `| ${item.name} | [Desktop](${item.id}-desktop.jpg) | [Mobile](${item.id}-mobile.jpg) |${immersive ? '' : ` ${item.illustration ? `[Mobile figure](${item.id}-mobile-figure.jpg)` : ''} |`}`);
    await writeFile(join(output, 'README.md'), ['# EYECON. scene comparison captures', '',
      immersive
        ? 'Production Explore captures at 1280 × 800 and 390 × 664 CSS pixels. The 24 educational study perspectives open in single view so their scene cues are visible. The optical and colour models appear in swipe comparison where applicable.'
        : 'Browser-rendered comparison at 1280 × 800 and 390 × 664 CSS pixels. Typical vision is the untransformed reference. For prepared illustrations, the right side shows the study figure on the same photograph. The additional mobile figures show the full-width study.', '',
      immersive ? '| Perspective | Desktop | Mobile |' : '| Perspective | Desktop | Mobile | Prepared figure |',
      immersive ? '| --- | --- | --- |' : '| --- | --- | --- | --- |', ...rows, '',
      ...(immersive ? [
        '## Selector and comparison', '',
        '| Category | Desktop | Mobile |', '| --- | --- | --- |',
        ...[['Humans', 'protanopia'], ['Animals', 'domestic-cat'], ['Birds', 'eagle'], ['Fish', 'barreleye']].map(([name, id]) => `| ${name} | [Desktop](selector-${id}-desktop.jpg) | [Mobile](selector-${id}-mobile.jpg) |`), '',
        '[Eagle swipe](eagle-swipe.jpg) · [Eagle side by side](eagle-side.jpg) · [Optional grating study](eagle-optional-study.jpg)', '',
      ] : [])].join('\n'));
  }
} finally { server.kill(); }
