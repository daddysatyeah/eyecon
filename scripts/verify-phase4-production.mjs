import assert from 'node:assert/strict';
import { spawn } from 'node:child_process';
import { mkdir, writeFile } from 'node:fs/promises';
import { setTimeout as delay } from 'node:timers/promises';
import { chromium, devices, webkit } from 'playwright';
import jsQR from 'jsqr';
import { waitForBrowser } from './wait-for-browser.mjs';

const root = 'http://127.0.0.1:4183/eyecon/';
const qrRoot = 'http://127.0.0.1:4184/eyecon/';
const output = process.env.EYECON_CAPTURE_DIR ?? 'docs/screenshots/phase4';
const evidenceFile = process.env.EYECON_EVIDENCE_FILE ?? 'docs/phase4-production-evidence.json';
const publications = [];
const cases = { market: 'Indian Street Market', village: 'Rural Indian Village', forest: 'Deep Forest', ocean: 'Ocean Shore',
  railway: 'Indian Railway Station', monsoon: 'Indian Monsoon', city: 'Indian City', midnight: 'Midnight Silence' };

function serve(port, directory) {
  const server = spawn(process.execPath, ['node_modules/vite/bin/vite.js', 'preview', '--host', '127.0.0.1', '--port', String(port), '--strictPort',
    '--base', '/eyecon/', '--outDir', directory], { stdio: ['ignore', 'ignore', 'inherit'], windowsHide: true });
  publications.push(server);
}

async function waitFor(url) {
  for (let attempt = 0; attempt < 65; attempt++) {
    try { if ((await fetch(url)).ok) return; } catch {}
    await delay(180);
  }
  throw Error(`Preview unavailable at ${url}`);
}

async function rendered(page, name) {
  await page.evaluate(async () => {
    await document.fonts.ready;
    const images = [...document.querySelectorAll('main img')].filter(image => {
      const bounds = image.getBoundingClientRect();
      return bounds.bottom > 0 && bounds.top < innerHeight;
    });
    for (const image of images) image.loading = 'eager';
    await Promise.all(images.map(image => image.decode()));
    await new Promise(resolve => requestAnimationFrame(() => requestAnimationFrame(resolve)));
  });
  assert.equal(await page.evaluate(() => document.documentElement.scrollWidth), await page.evaluate(() => innerWidth));
  await page.screenshot({ path: `${output}/${name}.jpg`, type: 'jpeg', quality: 93, animations: 'disabled', scale: 'css' });
}

async function importFixture(page, file = 'central-lines-1280.webp') {
  const response = await fetch(`${root}media/${file}`);
  assert(response.ok);
  await page.locator('input[type=file]').first().setInputFiles({ name: 'Licensed verification photograph.webp',
    mimeType: 'image/webp', buffer: Buffer.from(await response.arrayBuffer()) });
  await page.locator('.studio-picture canvas').waitFor();
}

async function waitForController(page) {
  await page.waitForFunction(() => Boolean(navigator.serviceWorker?.controller), null, { timeout: 15_000 });
}

async function captureDesktop(browser) {
  const context = await browser.newContext({ viewport: { width: 1280, height: 820 }, reducedMotion: 'reduce', permissions: ['clipboard-read', 'clipboard-write'] });
  try {
    const page = await context.newPage();
    await page.goto(`${root}#live`);
    await page.getByRole('heading', { name: 'Local preview' }).waitFor();
    await rendered(page, 'live-desktop-local');
    await page.goto(`${qrRoot}#live`);
    const target = 'https://example.org/portfolio/eyecon/#live';
    const qr = page.getByRole('img', { name: 'QR code for the mobile Live Vision link' });
    await qr.waitFor();
    const image = await qr.evaluate(async svg => {
      const copy = svg.cloneNode(true);
      copy.setAttribute('xmlns', 'http://www.w3.org/2000/svg');
      const url = URL.createObjectURL(new Blob([new XMLSerializer().serializeToString(copy)], { type: 'image/svg+xml' }));
      const image = new Image(); image.src = url;
      try {
        await image.decode();
        const canvas = document.createElement('canvas');
        canvas.width = canvas.height = 492;
        const context = canvas.getContext('2d');
        context.drawImage(image, 0, 0, 492, 492);
        return [...context.getImageData(0, 0, 492, 492).data];
      } finally { URL.revokeObjectURL(url); }
    });
    assert.equal(jsQR(new Uint8ClampedArray(image), 492, 492)?.data, target);
    await page.getByRole('button', { name: 'Copy mobile link' }).click();
    assert.equal(await page.evaluate(() => navigator.clipboard.readText()), target);
    await rendered(page, 'live-desktop-qr-fixture');

    await page.goto(`${root}#studio`);
    await page.getByRole('button', { name: 'Choose photograph' }).waitFor();
    await rendered(page, 'studio-desktop-entry');
    await importFixture(page);
    await page.getByRole('button', { name: /Tritanopia/ }).click();
    await page.getByRole('slider', { name: 'Original and simulated comparison' }).waitFor();
    await rendered(page, 'studio-desktop-comparison');

    await page.goto(`${root}#beyond-sight/market`);
    await page.getByRole('button', { name: 'Start experience' }).waitFor();
    await rendered(page, 'beyond-desktop-entry');
    if (!(await page.locator('.sound-status').count())) {
      await page.getByRole('button', { name: 'Start experience' }).click();
      await page.getByRole('heading', { name: 'Indian Street Market' }).waitFor();
      await page.getByRole('button', { name: 'Guided', exact: true }).click();
      await rendered(page, 'beyond-desktop-guided');
    }
  } finally { await context.close(); }
}

async function captureMobile(browser) {
  const context = await browser.newContext({ ...devices['iPhone 13'], reducedMotion: 'reduce', permissions: ['camera'] });
  try {
    const page = await context.newPage();
    await page.goto(`${root}#live`);
    await page.getByRole('button', { name: 'Start camera' }).waitFor();
    await rendered(page, 'live-mobile-permission');
    await page.getByRole('button', { name: 'Start camera' }).tap();
    await page.locator('.local-camera-stage[data-engine]').waitFor();
    await rendered(page, 'live-mobile-camera-fixture');
    await page.getByRole('button', { name: 'Capture original and open in Studio' }).tap();
    await page.locator('.studio-picture canvas').waitFor();
    await rendered(page, 'studio-mobile-from-camera');
    await page.getByRole('button', { name: 'Perspectives', exact: true }).tap();
    await page.getByRole('button', { name: /Protanopia/ }).tap();
    await rendered(page, 'studio-mobile-catalogue');
    await page.getByRole('button', { name: 'Back to photograph' }).tap();
    await rendered(page, 'studio-mobile-comparison');
    await page.setViewportSize({ width: 844, height: 390 });
    await page.goto(`${root}#live`);
    await page.getByRole('button', { name: 'Start camera' }).tap();
    await page.locator('.local-camera-stage[data-engine]').waitFor();
    await rendered(page, 'live-mobile-landscape-fixture');
    await page.setViewportSize(devices['iPhone 13'].viewport);
    for (const [id, name] of Object.entries(cases)) {
      await page.goto(root);
      await page.goto(`${root}#beyond-sight/${id}`);
      await page.getByText(new RegExp(name + ' ·')).waitFor();
      await rendered(page, `beyond-mobile-${id}`);
    }
    await page.getByRole('button', { name: 'Choose environment' }).tap();
    await page.getByRole('dialog', { name: 'Choose an environment' }).waitFor();
    await rendered(page, 'beyond-mobile-catalogue');
  } finally { await context.close(); }
}

async function offlineCheck(browser) {
  const context = await browser.newContext({ ...devices['iPhone 13'], permissions: ['camera'], reducedMotion: 'reduce' });
  try {
    await context.addInitScript(() => {
      const tracks = [];
      window.testTracks = tracks;
      const connect = AudioContext.prototype.createMediaElementSource;
      AudioContext.prototype.createMediaElementSource = function(element) { tracks.push(element); return connect.call(this, element); };
    });
    const page = await context.newPage();
    const network = new Set();
    page.on('request', request => network.add(new URL(request.url()).protocol === 'blob:' ? 'blob:' : new URL(request.url()).origin));
    page.on('pageerror', error => console.error('Offline page error:', error.message));
    page.on('console', message => { if (message.type() === 'error') console.error('Offline browser:', message.text()); });
    page.on('requestfailed', request => console.error('Offline request failure:', request.url(), request.failure()?.errorText));
    await page.goto(`${root}#beyond-sight/ocean`);
    await waitForController(page);
    await page.reload();
    await waitForBrowser(page, async () => {
      const image = document.querySelector('.sound-photography img');
      return image?.currentSrc && Boolean(await caches.match(image.currentSrc));
    }, undefined, 'Ocean Shore photograph cached');
    const manifest = await page.evaluate(async () => {
      const link = document.querySelector('link[rel="manifest"]');
      const data = await (await fetch(link.href)).json();
      return { display: data.display, scope: new URL(data.scope, link.href).pathname,
        start: new URL(data.start_url, link.href).pathname, icons: data.icons.map(icon => icon.sizes) };
    });
    assert.deepEqual(manifest, { display: 'standalone', scope: '/eyecon/', start: '/eyecon/', icons: ['192x192', '512x512'] });
    const cdp = await context.newCDPSession(page);
    const installability = await cdp.send('Page.getInstallabilityErrors');
    await page.getByRole('button', { name: 'Start experience' }).click();
    await page.waitForFunction(() => window.testTracks.some(element => element.currentTime > .1 && !element.paused));
    await waitForBrowser(page, async () => Boolean(await caches.match(new URL('media/audio/ocean-bed.m4a', document.baseURI))),
      undefined, 'Ocean Shore stereo bed cached');
    await waitForBrowser(page, async () => Boolean(await caches.match(new URL('media/audio/ocean-break.m4a', document.baseURI))),
      undefined, 'Ocean Shore cue cached');
    await page.goto(`${root}#studio`);
    await waitForBrowser(page, async () => {
      const image = document.querySelector('.studio-intro-photo img');
      return image?.currentSrc && Boolean(await caches.match(image.currentSrc));
    }, undefined, 'Studio entry photograph cached');
    await page.goto(`${root}#vision/protanopia`);
    const staged = page.locator('.vision-stage[data-ready-scene="city"]');
    await staged.waitFor();
    await waitForBrowser(page, async () => Boolean(await caches.match(document.querySelector('.vision-image').currentSrc)),
      undefined, 'Explore demonstration photograph cached');
    await context.setOffline(true);
    const reload = await page.reload();
    try { await staged.waitFor({ timeout: 12_000 }); }
    catch (error) {
      console.error('Offline reload:', reload?.status(), await page.locator('body').innerText());
      throw error;
    }
    await page.goto(`${root}#studio`);
    await importFixture(page); // Only this Node test driver fetches the bundled test photograph.
    await page.getByRole('button', { name: 'Export or share' }).click();
    await page.getByRole('button', { name: 'Prepare file' }).click();
    await page.getByRole('link', { name: 'Download file' }).waitFor();
    await page.goto(`${root}#live`);
    await page.getByRole('button', { name: 'Start camera' }).tap();
    await page.waitForFunction(() => document.querySelector('[aria-label="Measured rendering rate"]')?.textContent.includes('rendered FPS'));
    await page.goto(`${root}#studio`);
    await page.getByRole('button', { name: 'Choose photograph' }).waitFor();
    await page.goto(`${root}#beyond-sight/ocean`);
    await page.getByRole('button', { name: 'Start experience' }).click();
    await page.waitForFunction(() => window.testTracks.some(element => element.currentTime > .1 && !element.paused));
    const range = await page.evaluate(async () => {
      const response = await fetch(new URL('media/audio/ocean-bed.m4a', document.baseURI), { headers: { range: 'bytes=0-31' } });
      return { status: response.status, bytes: (await response.arrayBuffer()).byteLength };
    });
    assert.deepEqual(range, { status: 206, bytes: 32 });
    const cache = await page.evaluate(async () => {
      const names = await caches.keys();
      const lists = await Promise.all(names.map(async name => (await (await caches.open(name)).keys()).map(key => key.url)));
      return lists.flat();
    });
    assert(cache.every(url => url.startsWith(root) && !url.startsWith('blob:')));
    assert(!cache.some(url => url.endsWith('city-bed.m4a')));
    await page.reload();
    await page.goto(`${root}#beyond-sight/city`);
    await page.getByRole('button', { name: 'Start experience' }).click();
    await page.getByRole('alert').filter({ hasText: 'previously played environment' }).waitFor();
    assert([...network].every(origin => origin === new URL(root).origin || origin === 'blob:'));
    await page.getByRole('button', { name: 'About EYECON' }).click();
    await page.getByRole('button', { name: 'Clear offline media' }).click();
    await page.getByText('Cached photographs and recordings cleared.').waitFor();
    assert(await page.evaluate(async () => {
      const names = await caches.keys();
      return names.some(name => name.includes('shell-')) && !names.some(name => name.includes('visited-'));
    }));
    return { range, cachedPublicEntries: cache.length, unvisitedAudioError: true, syntheticLive: true, localOnlyRequests: true,
      clearedMediaRetainedShell: true, manifest, browserInstallabilityErrors: installability.installabilityErrors };
  } finally { await context.close(); }
}

async function webkitCheck() {
  const browser = await webkit.launch();
  try {
    const page = await browser.newPage({ ...devices['iPhone 13'], reducedMotion: 'reduce' });
    const errors = [];
    page.on('pageerror', error => errors.push(error.message));
    await page.addInitScript(() => {
      const play = HTMLMediaElement.prototype.play;
      HTMLMediaElement.prototype.play = function() {
        if (this instanceof HTMLAudioElement) window.testAudio = this;
        return play.call(this);
      };
    });
    await page.goto(`${root}#live`);
    await page.getByRole('button', { name: 'Start camera' }).waitFor();
    const capabilities = await page.evaluate(() => ({ camera: Boolean(navigator.mediaDevices?.getUserMedia),
      videoCallback: Boolean(HTMLVideoElement.prototype.requestVideoFrameCallback), serviceWorker: 'serviceWorker' in navigator,
      webAudio: typeof AudioContext === 'function' && typeof PannerNode === 'function' }));
    if (!capabilities.camera) {
      await page.getByRole('button', { name: 'Start camera' }).tap();
      await page.getByRole('alert').waitFor();
    }
    await page.goto(`${root}#studio`);
    await importFixture(page);
    await page.getByRole('button', { name: 'Export or share' }).tap();
    await page.getByRole('button', { name: 'Prepare file' }).tap();
    await page.getByRole('link', { name: 'Download file' }).waitFor();
    await page.goto(`${root}#beyond-sight/monsoon`);
    await page.getByText(/Indian Monsoon ·/).waitFor();
    await page.getByRole('button', { name: 'Choose environment' }).tap();
    await page.getByRole('dialog', { name: 'Choose an environment' }).waitFor();
    assert.equal(await page.locator('.sound-choices li').count(), 8);
    await page.getByRole('button', { name: 'Close dialog' }).tap();
    const aac = await page.evaluate(() => new Audio().canPlayType('audio/mp4; codecs="mp4a.40.2"'));
    let audioPlayback = 'AAC capability absent';
    if (aac) {
      await page.getByRole('button', { name: 'Start experience' }).tap();
      await page.waitForFunction(() => window.testAudio?.currentTime > .15 && !window.testAudio.paused, null, { timeout: 12_000 });
      if (!capabilities.webAudio) await page.getByText('Stereo recording · spatial cues unavailable in this browser').waitFor();
      audioPlayback = capabilities.webAudio ? 'Spatial player passed' : 'Stereo fallback passed';
    }
    assert.deepEqual(errors, []);
    return { version: browser.version(), capabilities, studioExport: true, soundNavigation: true, aac, audioPlayback };
  } finally { await browser.close(); }
}

await mkdir(output, { recursive: true });
serve(4183, process.env.EYECON_PRODUCTION_DIR ?? 'dist');
serve(4184, process.env.EYECON_QR_DIR ?? '.preview/phase4-qr-build');
try {
  await Promise.all([waitFor(root), waitFor(qrRoot)]);
  const browser = await chromium.launch({ args: ['--use-angle=d3d11', '--enable-gpu', '--ignore-gpu-blocklist',
    '--use-fake-device-for-media-stream', '--use-fake-ui-for-media-stream'] });
  try {
    const offlineOnly = process.argv.includes('--offline-only');
    if (!offlineOnly) {
      await captureDesktop(browser);
      await captureMobile(browser);
    }
    const results = { chromium: browser.version(), qr: offlineOnly ? 'Skipped' : 'Independent pixel decoder and clipboard passed', offline: await offlineCheck(browser),
      webkit: await webkitCheck() };
    await writeFile(evidenceFile, JSON.stringify(results, null, 2) + '\n');
    console.log(results);
  } finally { await browser.close(); }
} finally { publications.forEach(server => server.kill()); }
