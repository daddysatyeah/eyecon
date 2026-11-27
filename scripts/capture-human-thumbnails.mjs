import assert from 'node:assert/strict';
import { mkdir } from 'node:fs/promises';
import { join } from 'node:path';
import { chromium } from 'playwright';
import { readLibrary } from './read-library.mjs';

const output = process.argv[2] ?? '.preview/phase32-human-thumbnails';
const base = process.env.EYECON_PREVIEW_URL ?? 'http://127.0.0.1:4173/';
const { perspectives } = await readLibrary();
await mkdir(output, { recursive: true });
const browser = await chromium.launch({ args: ['--use-angle=swiftshader', '--enable-unsafe-swiftshader'] });
try {
  for (const item of perspectives.filter(({ category }) => category === 'humans')) {
    const page = await browser.newPage({ viewport: { width: 640, height: 640 }, reducedMotion: 'reduce' });
    await page.goto(`${base}#vision/${item.id}`);
    const stage = page.locator(`.vision-stage[data-engine="WebGL2"][data-ready-scene="${item.scene}"]`);
    const canvas = stage.locator(`canvas[data-effect="${item.effect}"]`);
    await canvas.waitFor();
    const view = page.getByRole('button', { name: 'Single view' });
    const isColourComparison = item.id === 'protanopia' || item.id === 'tritanopia';
    if (isColourComparison) await page.locator('.comparison-input').fill('50');
    else if (await view.count()) await view.click();
    if (item.id === 'myopia' || item.id === 'hyperopia') {
      await page.getByRole('button', { name: 'Perspectives', exact: true }).click();
      await page.getByRole('slider', { name: item.adjustment.label }).fill(item.id === 'myopia' ? '.4' : '.05');
      await page.getByRole('button', { name: 'Back to scene' }).click();
    }
    const clip = await stage.boundingBox();
    assert(clip?.width === 640 && clip.height === 640);
    if (item.id !== 'monocular-vision') {
      await page.addStyleTag({ content: 'body * { visibility: hidden !important; } .vision-stage canvas { visibility: visible !important; }' });
    } else {
      await page.addStyleTag({ content: 'body * { visibility: hidden !important; } .vision-stage canvas, .cue-study-art, .cue-study-art * { visibility: visible !important; } .scene-example { inset: 0 !important; } .cue-study-art { height: 400px !important; }' });
      await page.locator('.cue-study-art').waitFor();
    }
    await page.evaluate(async () => {
      await document.fonts.ready;
      await new Promise(resolve => requestAnimationFrame(() => requestAnimationFrame(resolve)));
    });
    await page.screenshot({ path: join(output, `${item.id}.png`), clip, animations: 'disabled' });
    await page.close();
  }
} finally {
  await browser.close();
}
