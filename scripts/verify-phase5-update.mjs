import assert from 'node:assert/strict';
import { readFile, writeFile } from 'node:fs/promises';
import { createServer } from 'node:http';
import { extname, resolve, sep } from 'node:path';
import { chromium } from 'playwright';
import { waitForBrowser } from './wait-for-browser.mjs';

const before = resolve(process.argv[2] ?? '.preview/phase5-reference-build');
const after = resolve(process.argv[3] ?? '.preview/phase5-build');
const output = process.argv[4] ?? '.preview/phase5-update.json';
const mime = { '.html': 'text/html', '.js': 'text/javascript', '.css': 'text/css', '.svg': 'image/svg+xml', '.png': 'image/png',
  '.webmanifest': 'application/manifest+json', '.woff': 'font/woff', '.woff2': 'font/woff2', '.txt': 'text/plain', '.webp': 'image/webp' };
const prefix = '/eyecon/';
let folder = before;
const server = createServer(async (request, response) => {
  try {
    const path = decodeURIComponent(new URL(request.url, 'http://localhost').pathname);
    if (!path.startsWith(prefix)) { response.writeHead(404).end(); return; }
    const file = resolve(folder, path.slice(prefix.length) || 'index.html');
    if (!file.startsWith(folder + sep)) { response.writeHead(404).end(); return; }
    const body = await readFile(file);
    response.writeHead(200, { 'Content-Type': mime[extname(file)] ?? 'application/octet-stream', 'Cache-Control': 'no-cache',
      'Content-Length': body.length }).end(body);
  } catch { response.writeHead(404).end(); }
});
await new Promise(resolve => server.listen(0, '127.0.0.1', resolve));
const origin = `http://127.0.0.1:${server.address().port}${prefix}`;
const browser = await chromium.launch();
try {
  const context = await browser.newContext({ reducedMotion: 'reduce' });
  const page = await context.newPage();
  await page.goto(origin);
  await page.waitForFunction(() => Boolean(navigator.serviceWorker.controller));
  const names = page => page.evaluate(() => caches.keys());
  const oldShell = (await names(page)).find(name => name.includes('shell-'));
  assert(oldShell);
  await page.goto(`${origin}#vision/protanopia`);
  await page.locator('.vision-stage[data-ready-scene="city"]').waitFor();
  const photo = await page.locator('.vision-image').evaluate(image => image.currentSrc);
  await waitForBrowser(page, async url => Boolean(await caches.match(url)), photo, 'visited photograph cached');
  folder = after;
  await page.evaluate(async () => (await navigator.serviceWorker.ready).update());
  await waitForBrowser(page, async () => Boolean((await navigator.serviceWorker.getRegistration())?.waiting), undefined, 'replacement worker waiting');
  const both = (await names(page)).filter(name => name.includes('shell-'));
  assert.equal(both.length, 2);
  assert(both.includes(oldShell));
  const newShell = both.find(name => name !== oldShell);
  await context.setOffline(true);
  await page.reload();
  await page.locator('.vision-stage[data-ready-scene="city"]').waitFor();
  assert.equal(await page.locator('meta[http-equiv="Content-Security-Policy"]').count(), 0);
  await context.setOffline(false);
  await page.close();
  const updated = await context.newPage();
  await updated.goto(origin);
  await waitForBrowser(updated, async expected => Boolean(navigator.serviceWorker.controller) &&
    (await caches.keys()).filter(name => name.includes('shell-')).join() === expected, newShell, 'new worker active and obsolete shell removed');
  await updated.locator('.opening h1').waitFor();
  const policy = await updated.locator('meta[http-equiv="Content-Security-Policy"]').getAttribute('content');
  assert.match(policy, /script-src 'self'/);
  const cached = await updated.evaluate(async name => {
    const cache = await caches.open(name);
    const url = new URL('index.html', document.baseURI).href;
    const response = await cache.match(url, { ignoreVary: true });
    const html = await response?.text() ?? '';
    return { indexHasPolicy: html.includes('Content-Security-Policy'),
      indexModule: html.match(/assets\/index-[^" ]+\.js/)?.[0],
      controller: navigator.serviceWorker.controller?.state, url, keys: (await cache.keys()).slice(0, 5).map(key => key.url) };
  }, newShell);
  assert(cached.indexHasPolicy, JSON.stringify(cached));
  const blocked = await updated.evaluate(() => new Promise(resolve => {
    const timeout = setTimeout(() => resolve(null), 2000);
    document.addEventListener('securitypolicyviolation', event => {
      clearTimeout(timeout);
      resolve({ directive: event.effectiveDirective, inlineExecuted: window.eyecTestInline === true });
    }, { once: true });
    const probe = document.createElement('script');
    probe.textContent = 'window.eyecTestInline = true;';
    document.head.append(probe);
  }));
  assert.deepEqual(blocked, { directive: 'script-src-elem', inlineExecuted: false });
  await context.setOffline(true);
  await updated.goto(`${origin}#studio`);
  const offlineResponse = await updated.reload();
  await updated.getByRole('button', { name: 'Choose photograph' }).waitFor();
  const offlineMeta = await updated.locator('meta[http-equiv="Content-Security-Policy"]').all();
  assert.equal(offlineMeta.length, 1, JSON.stringify({ cached, servedByWorker: offlineResponse?.fromServiceWorker(),
    offlineBodyHasPolicy: (await offlineResponse?.text().catch(() => '') || '').includes('Content-Security-Policy'),
    name: await names(updated), scripts: await updated.locator('script[src]').evaluateAll(scripts => scripts.map(script => script.src)) }));
  assert.equal(await offlineMeta[0].getAttribute('content'), policy);
  assert(await updated.evaluate(async url => Boolean(await caches.match(url)), photo));
  await context.setOffline(false);
  await updated.goto(`${origin}#vision/falcon`);
  await updated.locator('.vision-stage[data-ready-scene]').waitFor();
  const result = { browser: browser.version(), oldShell, newShell, oldShellServedOfflineWhileWaiting: true,
    obsoleteShellRemoved: true, previouslyVisitedPhotoRetained: true, offlineStudioLoaded: true, onlineRecovery: true, policy, blocked };
  await writeFile(output, JSON.stringify(result, null, 2) + '\n');
  console.log(result);
} finally {
  await browser.close();
  server.close();
}
