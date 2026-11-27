import { mkdir } from 'node:fs/promises';
import { join } from 'node:path';
import { chromium, devices } from 'playwright';

const location = process.env.EYECON_PREVIEW_URL ?? 'http://127.0.0.1:4173/';
const output = 'docs/screenshots';
await mkdir(output, { recursive: true });
const browser = await chromium.launch({ args: ['--use-angle=swiftshader', '--enable-unsafe-swiftshader'] });

async function capture(page, name) {
  await page.locator('main img').evaluateAll(images => Promise.all(images.map(image => image.decode())));
  await page.evaluate(() => document.fonts.ready);
  await page.screenshot({ path: join(output, `${name}.png`), animations: 'disabled', scale: 'css', timeout: 45_000 });
  console.log(`Captured ${name}`);
}

try {
  const views = [
    ['desktop', { viewport: { width: 1440, height: 900 } }],
    ['mobile', devices['iPhone 13']],
  ];
  for (const [device, options] of views) {
    const page = await browser.newPage({ ...options, reducedMotion: 'reduce' });
    await page.goto(location);
    await page.locator('.opening img').waitFor();
    await capture(page, `${device}-opening`);
    await page.goto(`${location}#explore`);
    await page.locator('.category-card').last().waitFor();
    await capture(page, `${device}-gallery`);
    await page.goto(`${location}#vision/protanopia`);
    await page.locator('.vision-stage[data-engine]').waitFor();
    await capture(page, `${device}-simulator`);
    if (device === 'mobile') {
      await page.getByRole('button', { name: 'Perspectives', exact: true }).click();
      await page.getByRole('dialog', { name: 'Perspectives' }).waitFor();
      await capture(page, 'mobile-selector');
      await page.getByRole('button', { name: 'Close perspective selector' }).click();
      await page.setViewportSize({ width: 844, height: 390 });
      await page.goto(`${location}#vision/four-eyed-fish`);
      await page.locator('.vision-stage[data-engine]').waitFor();
      await capture(page, 'mobile-landscape');
    } else {
      await page.goto(`${location}#vision/four-eyed-fish`);
      await page.locator('.vision-stage[data-engine]').waitFor();
      await capture(page, 'desktop-waterline');
    }
    await page.close();
  }
} finally {
  await browser.close();
}
