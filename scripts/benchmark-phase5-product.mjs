import { readFile, readdir, stat, writeFile } from 'node:fs/promises';
import { join } from 'node:path';
import { gzipSync } from 'node:zlib';
import { chromium, devices } from 'playwright';

const before = process.argv[2] ?? 'http://127.0.0.1:4173/';
const after = process.argv[3] ?? 'http://127.0.0.1:4192/';
const output = process.argv[4] ?? '.preview/phase5-product.json';
const roots = ['.preview/phase5-reference-build', process.argv[5] ?? '.preview/phase5-release-build'];
const configs = [
  { id: 'desktop', viewport: { width: 1440, height: 900 }, cpu: 1, latency: 0, bytesPerSecond: -1 },
  { id: 'mobile-shaped', ...devices['iPhone 15'], cpu: 4, latency: 60, bytesPerSecond: 1_250_000 },
];

async function inventory(root) {
  const files = (await readdir(root, { recursive: true, withFileTypes: true })).filter(entry => entry.isFile());
  const sizes = {};
  let entryScript;
  for (const file of files) {
    const path = join(file.parentPath, file.name);
    const type = file.name.split('.').at(-1);
    const size = (await stat(path)).size;
    const bucket = sizes[type] ??= { files: 0, bytes: 0 };
    bucket.files++;
    bucket.bytes += size;
    if (file.name.startsWith('index-') && type === 'js') {
      const source = await readFile(path);
      entryScript = { bytes: size, gzipBytes: gzipSync(source).length };
    }
  }
  return { entryScript, files: sizes };
}

const browser = await chromium.launch({ args: ['--use-angle=d3d11', '--enable-gpu', '--ignore-gpu-blocklist'] });
async function load(base, design) {
  const { id, cpu, latency, bytesPerSecond, ...device } = design;
  const context = await browser.newContext({ ...device, reducedMotion: 'reduce', serviceWorkers: 'block' });
  try {
    const page = await context.newPage();
    const session = await context.newCDPSession(page);
    await session.send('Network.enable');
    await session.send('Network.setCacheDisabled', { cacheDisabled: true });
    await session.send('Emulation.setCPUThrottlingRate', { rate: cpu });
    if (latency) await session.send('Network.emulateNetworkConditions', { offline: false, latency,
      downloadThroughput: bytesPerSecond, uploadThroughput: bytesPerSecond });
    await page.addInitScript(() => {
      const events = { lcp: [], longTasks: [] };
      window.loadAudit = events;
      new PerformanceObserver(list => events.lcp.push(...list.getEntries().map(entry => entry.startTime)))
        .observe({ type: 'largest-contentful-paint', buffered: true });
      new PerformanceObserver(list => events.longTasks.push(...list.getEntries().map(entry => entry.duration)))
        .observe({ type: 'longtask', buffered: true });
    });
    await page.goto(base, { waitUntil: 'load' });
    await page.locator('.opening h1').waitFor();
    await page.locator('.opening img').evaluate(image => image.decode());
    await page.evaluate(async () => {
      await document.fonts.ready;
      await new Promise(resolve => requestAnimationFrame(() => requestAnimationFrame(resolve)));
    });
    await page.waitForFunction(() => window.loadAudit.lcp.length > 0);
    return await page.evaluate(() => {
      const resources = performance.getEntriesByType('resource').map(entry => {
        const url = new URL(entry.name);
        return { path: url.protocol === 'data:' ? '[embedded asset]' : url.pathname,
          transfer: entry.transferSize, encoded: entry.encodedBodySize, kind: entry.initiatorType };
      });
      const navigation = performance.getEntriesByType('navigation')[0];
      const round = number => +number.toFixed(2);
      const events = window.loadAudit;
      return { domContentLoadedMs: round(navigation.domContentLoadedEventEnd), loadMs: round(navigation.loadEventEnd),
        lcpMs: round(events.lcp.at(-1)), navigationBytes: navigation.transferSize,
        resourceBytes: resources.reduce((total, resource) => total + resource.transfer, 0),
        blockingMs: round(events.longTasks.reduce((total, duration) => total + Math.max(0, duration - 50), 0)),
        resources };
    });
  } finally { await context.close(); }
}

async function transition(base) {
  const context = await browser.newContext({ viewport: { width: 1440, height: 900 }, reducedMotion: 'reduce' });
  try {
    const page = await context.newPage();
    const session = await context.newCDPSession(page);
    await context.addInitScript(() => {
      const audit = { texturesCreated: 0, texturesDeleted: 0 };
      window.renderAudit = audit;
      const gl = WebGL2RenderingContext.prototype;
      const create = gl.createTexture;
      const remove = gl.deleteTexture;
      gl.createTexture = function() { audit.texturesCreated++; return create.call(this); };
      gl.deleteTexture = function(texture) { audit.texturesDeleted++; return remove.call(this, texture); };
    });
    await page.goto(`${base}#explore`);
    const start = await session.send('Runtime.getHeapUsage');
    const loops = [];
    for (let loop = 0; loop < 3; loop++) {
      const times = [];
      for (const [id, scene] of [['myopia', 'street-depth'], ['domestic-dog', 'dog-colours'], ['eagle', 'eagle-terrain'],
        ['triggerfish', 'hawaii-reef'], ['protanopia', 'city']]) {
        const begin = performance.now();
        await page.evaluate(id => { location.hash = `vision/${id}`; }, id);
        await page.locator(`.vision-stage[data-ready-scene="${scene}"]`).waitFor();
        times.push({ id, millis: +(performance.now() - begin).toFixed(2) });
      }
      await page.evaluate(() => { location.hash = 'studio'; });
      await page.getByRole('button', { name: 'Choose photograph' }).waitFor();
      const heap = await session.send('Runtime.getHeapUsage');
      loops.push({ times, heap, textures: await page.evaluate(() => ({ ...window.renderAudit })) });
    }
    return { start, loops };
  } finally { await context.close(); }
}

try {
  const comparisons = [];
  for (const design of configs) {
    const samples = [];
    for (const [id, base] of [['before', before], ['after', after], ['after', after], ['before', before], ['before', before], ['after', after]]) {
      samples.push({ id, ...await load(base, design) });
    }
    comparisons.push({ profile: design.id, cpu: design.cpu, latency: design.latency, bytesPerSecond: design.bytesPerSecond, samples });
    console.log(design.id, samples.map(sample => [sample.id, sample.lcpMs, sample.resourceBytes]));
  }
  const result = { browser: browser.version(), coldLoadsWithWorkerBlocked: comparisons,
    buildInventory: await Promise.all(roots.map(inventory)), sceneTransitions: { before: await transition(before), after: await transition(after) } };
  await writeFile(output, JSON.stringify(result, null, 2) + '\n');
  console.log('Recorded both build inventories and three repeated scene loops per build.');
} finally { await browser.close(); }
