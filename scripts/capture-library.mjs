import { mkdir, writeFile } from 'node:fs/promises';
import { join } from 'node:path';
import { chromium, devices } from 'playwright';
import { readLibrary } from './read-library.mjs';

const location = process.env.EYECON_PREVIEW_URL ?? 'http://127.0.0.1:4173/';
const output = 'docs/screenshots/phase3';
const { perspectives, categories } = await readLibrary();
await mkdir(output, { recursive: true });
const browser = await chromium.launch({ args: ['--use-angle=swiftshader', '--enable-unsafe-swiftshader'] });

async function capture(page, perspective, filename) {
  await page.goto(new URL(`#vision/${perspective.id}`, location).href);
  await page.getByRole('heading', { name: perspective.name, exact: true, level: 1 }).waitFor();
  await page.locator(`.vision-stage[data-ready-scene="${perspective.scene}"] canvas[data-effect="${perspective.effect}"]`).waitFor();
  if (perspective.illustration) await page.locator(`[data-prepared="${perspective.illustration}"]`).waitFor();
  await page.locator('main img').evaluateAll(images => Promise.all(images.map(image => image.decode())));
  await page.evaluate(() => document.fonts.ready);
  await page.screenshot({ path: join(output, `${filename}.jpg`), type: 'jpeg', quality: 93, animations: 'disabled', scale: 'css', timeout: 45_000 });
  console.log(`Captured ${filename}`);
}

const phoneExamples = ['myopia', 'macular-degeneration', 'honeybee', 'eagle', 'triggerfish', 'cavefish'];
try {
  const desktop = await browser.newPage({ viewport: { width: 1280, height: 800 }, reducedMotion: 'reduce' });
  for (const perspective of perspectives) await capture(desktop, perspective, perspective.id);
  await desktop.close();
  const phone = await browser.newPage({ ...devices['iPhone 13'], reducedMotion: 'reduce' });
  for (const id of phoneExamples) await capture(phone, perspectives.find(item => item.id === id), `${id}-mobile`);
  await phone.close();
  const rows = perspectives.map(item => `| ${categories.find(category => category.id === item.category).name} | ${item.name} | [Desktop](${item.id}.jpg) | ${phoneExamples.includes(item.id) ? `[Mobile](${item.id}-mobile.jpg)` : ''} |`);
  await writeFile(join(output, 'README.md'), ['# EYECON. Phase 3 rendered perspectives', '',
    'Browser screenshots at 1280 × 800 and selected 390 × 664 iPhone-sized Chromium views. Captured directly from the local simulator.', '',
    '| Category | Perspective | Desktop | Mobile |', '| --- | --- | --- | --- |', ...rows, ''].join('\n'));
} finally {
  await browser.close();
}
