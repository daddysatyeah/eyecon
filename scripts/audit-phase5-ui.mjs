import { mkdir, readFile, writeFile } from 'node:fs/promises';
import { chromium, devices } from 'playwright';

const origin = process.argv[2] ?? 'http://127.0.0.1:4173/';
const output = process.argv[3] ?? '.preview/phase5-ui';
const axeSource = await readFile(process.argv[4] ?? '.preview/package/axe.min.js', 'utf8');
const profileFlags = ['--use-angle=d3d11', '--enable-gpu', '--ignore-gpu-blocklist',
  '--use-fake-device-for-media-stream', '--use-fake-ui-for-media-stream'];
const sizes = [
  { id: 'desktop', viewport: { width: 1440, height: 900 }, inspect: true, capture: true },
  { id: 'iphone', ...devices['iPhone 15'], inspect: true, capture: true },
  { id: 'compact', ...devices['iPhone 13'], viewport: { width: 320, height: 568 }, capture: true },
  { id: 'landscape', ...devices['iPhone 15'], viewport: { width: 852, height: 393 }, capture: true },
  { id: 'android', ...devices['Pixel 7'], viewport: { width: 412, height: 839 }, capture: true },
  { id: 'tablet', ...devices['iPad (gen 7)'], viewport: { width: 810, height: 1080 }, capture: true },
];
const routes = [
  ['home', '', '.opening h1'], ['explore', 'explore', '.gallery h1'],
  ['perspective', 'vision/protanopia', '.vision-stage[data-ready-scene]'],
  ['live', 'live', 'main h1'], ['studio', 'studio', 'main h1'],
  ['beyond', 'beyond-sight/forest', 'main h1'],
];

async function audit(page, id, name, inspect, capture) {
  await page.evaluate(async () => {
    await document.fonts.ready;
    const images = [...document.querySelectorAll('main img, dialog[open] img')].filter(image => {
      const box = image.getBoundingClientRect();
      return box.bottom > 0 && box.top < innerHeight;
    });
    for (const image of images) image.loading = 'eager';
    await Promise.allSettled(images.map(image => image.decode()));
  });
  const geometry = await page.evaluate(() => {
    const element = document.documentElement;
    const dialog = document.querySelector('dialog[open]');
    const controls = [...(dialog ?? document).querySelectorAll('button:not(:disabled),a[href],select,input[type=range]')].flatMap(control => {
      const box = control.getBoundingClientRect();
      if (!box.width || !box.height || getComputedStyle(control).visibility === 'hidden') return [];
      const name = control.getAttribute('aria-label') || control.labels?.[0]?.textContent.trim() || control.textContent.trim().replace(/\s+/g, ' ');
      const x = box.left + box.width / 2;
      const y = box.top + box.height / 2;
      let inView = x > 0 && x < innerWidth && y > 0 && y < innerHeight;
      for (let parent = control.parentElement; inView && parent && parent !== document.body; parent = parent.parentElement) {
        const css = getComputedStyle(parent);
        const bounds = parent.getBoundingClientRect();
        if (css.overflowY !== 'visible' && (y < bounds.top || y > bounds.bottom)) inView = false;
        if (css.overflowX !== 'visible' && (x < bounds.left || x > bounds.right)) inView = false;
      }
      const cover = inView && document.elementFromPoint(x, y);
      return [{ name, width: Math.round(box.width), height: Math.round(box.height), top: Math.round(box.top),
        right: Math.round(box.right), inView, covered: Boolean(cover && cover.closest('button, a, input, select') !== control &&
          !control.contains(cover)), blocker: cover && !control.contains(cover) ? String(cover.className.baseVal ?? cover.className) : undefined }];
    });
    return { width: innerWidth, height: innerHeight, scrollWidth: element.scrollWidth, scrollHeight: element.scrollHeight,
      clippedMedia: [...document.querySelectorAll('main img')].filter(image => image.complete && image.currentSrc && !image.naturalWidth)
        .map(image => new URL(image.currentSrc).pathname),
      small: controls.filter(control => control.inView && Math.min(control.height, control.width) < 24),
      blocked: controls.filter(control => control.covered && control.name).slice(0, 15) };
  });
  let axe;
  if (inspect) {
    await page.evaluate(axeSource);
    axe = await page.evaluate(async () => {
      const results = await window.axe.run({ runOnly: { type: 'tag', values: ['wcag2a', 'wcag2aa', 'wcag21a', 'wcag21aa', 'wcag22aa'] } });
      const nodes = items => items.map(item => ({ id: item.id, impact: item.impact, nodes: item.nodes.map(node => ({ target: node.target, reason: node.failureSummary })) }));
      return { version: results.testEngine.version, violations: nodes(results.violations), incomplete: nodes(results.incomplete), rulesPassed: results.passes.length };
    });
  }
  if (capture) await page.screenshot({ path: `${output}/${id}-${name}.jpg`, type: 'jpeg', quality: 91, scale: 'css', animations: 'disabled' });
  const policyViolations = await page.evaluate(() => window.securityAudit);
  return { id, name, geometry, axe, policyViolations };
}

await mkdir(output, { recursive: true });
const browser = await chromium.launch({ args: profileFlags });
const results = [];
try {
  for (const { id, inspect, capture, ...size } of sizes) {
    const context = await browser.newContext({ ...size, reducedMotion: 'reduce', permissions: ['camera'] });
    try {
      const page = await context.newPage();
      const errors = [];
      page.on('pageerror', error => errors.push(error.message));
      await page.addInitScript(() => {
        window.securityAudit = [];
        document.addEventListener('securitypolicyviolation', event => window.securityAudit.push({
          directive: event.effectiveDirective, blocked: event.blockedURI.split(':')[0],
        }));
      });
      for (const [name, route, ready] of routes) {
        await page.goto(origin);
        if (route) await page.goto(new URL('#' + route, origin).href);
        await page.locator(ready).waitFor();
        results.push(await audit(page, id, name, inspect, capture));
        if (name === 'perspective' && inspect) {
          await page.getByRole('button', { name: 'Perspective information' }).first().click();
          await page.getByRole('dialog', { name: 'Protanopia' }).waitFor();
          results.push(await audit(page, id, 'perspective-information', true, capture));
          await page.getByRole('button', { name: 'Close dialog' }).click();
        }
        if (name === 'live' && size.hasTouch && id !== 'tablet') {
          await page.getByRole('button', { name: 'Start camera' }).click();
          await page.locator('.local-camera-stage[data-engine]').waitFor();
          results.push(await audit(page, id, 'live-active', inspect, capture));
        }
        if (name === 'studio') {
          const photo = Buffer.from(await (await fetch(new URL('media/central-lines-1280.webp', origin))).arrayBuffer());
          await page.locator('input[type=file]').first().setInputFiles({ name: 'Licensed audit photo.webp', buffer: photo, mimeType: 'image/webp' });
          await page.locator('.studio-picture[data-engine]').waitFor();
          results.push(await audit(page, id, 'studio-active', inspect, capture));
          if (inspect) {
            await page.getByRole('button', { name: 'Export or share' }).click();
            await page.getByRole('dialog', { name: 'Export photograph' }).waitFor();
            results.push(await audit(page, id, 'studio-export', true, capture));
          }
        }
        if (name === 'beyond') {
          if (inspect) {
            await page.getByRole('button', { name: 'Choose environment' }).click();
            await page.getByRole('dialog', { name: 'Choose an environment' }).waitFor();
            results.push(await audit(page, id, 'beyond-picker', true, capture));
            await page.getByRole('button', { name: 'Close dialog' }).click();
          }
          await page.getByRole('button', { name: 'Start experience' }).click();
          await page.getByRole('button', { name: 'Pause sound' }).waitFor();
          await page.getByRole('button', { name: 'Guided', exact: true }).click();
          await page.getByText('Opening recording…').waitFor({ state: 'hidden' });
          results.push(await audit(page, id, 'beyond-guided', inspect, capture));
        }
      }
      if (errors.length) results.push({ id, errors });
    } catch (error) {
      results.push({ id, error: error.message });
    } finally {
      await context.close();
    }
    console.log(id, 'completed');
    await writeFile(`${output}/audit.json`, JSON.stringify({ version: browser.version(), results }, null, 2) + '\n');
  }
} finally { await browser.close(); }
