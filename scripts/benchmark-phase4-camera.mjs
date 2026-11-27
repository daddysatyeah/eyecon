import assert from 'node:assert/strict';
import { writeFile } from 'node:fs/promises';
import { setTimeout as delay } from 'node:timers/promises';
import { chromium, devices } from 'playwright';

const live = new URL('#live', process.argv[2] ?? 'http://127.0.0.1:4173/').href;
const cameraFlags = ['--use-fake-device-for-media-stream', '--use-fake-ui-for-media-stream'];
const profiles = [
  { name: 'Direct3D11 Auto', args: ['--use-angle=d3d11', '--enable-gpu', '--ignore-gpu-blocklist', '--disable-software-rasterizer'] },
  { name: 'SwiftShader Auto', args: ['--use-angle=swiftshader', '--enable-unsafe-swiftshader'] },
  { name: 'Forced Canvas Auto', args: ['--use-angle=swiftshader', '--enable-unsafe-swiftshader'], fallback: true },
];

async function measure(profile) {
  const browser = await chromium.launch({ args: [...cameraFlags, ...profile.args] });
  try {
    const page = await browser.newPage({ ...devices['iPhone 13'], permissions: ['camera'], reducedMotion: 'reduce' });
    await page.addInitScript(fallback => {
      const probe = { tracks: [], allocationSizes: [], updates: 0 };
      window.cameraBenchmark = probe;
      const requestCamera = navigator.mediaDevices.getUserMedia.bind(navigator.mediaDevices);
      navigator.mediaDevices.getUserMedia = async constraints => {
        const stream = await requestCamera(constraints);
        probe.tracks.push(...stream.getVideoTracks());
        return stream;
      };
      if (fallback) {
        const getContext = HTMLCanvasElement.prototype.getContext;
        HTMLCanvasElement.prototype.getContext = function(mode, ...args) {
          return mode === 'webgl2' ? null : getContext.call(this, mode, ...args);
        };
      }
      for (const method of ['texImage2D', 'texSubImage2D']) {
        const original = WebGL2RenderingContext.prototype[method];
        WebGL2RenderingContext.prototype[method] = function(...args) {
          const video = args.at(-1);
          if (video instanceof HTMLVideoElement) {
            if (method === 'texImage2D') probe.allocationSizes.push([video.videoWidth, video.videoHeight]);
            else probe.updates++;
          }
          return original.apply(this, args);
        };
      }
    }, Boolean(profile.fallback));
    await page.goto(live);
    const began = performance.now();
    await page.getByRole('button', { name: 'Start camera' }).tap();
    const stage = page.locator('.local-camera-stage');
    const canvas = stage.locator('canvas');
    await stage.locator('canvas[width]:not([width="0"])').waitFor();
    await page.waitForFunction(() => document.querySelector('[aria-label="Measured rendering rate"]')?.textContent.includes('rendered FPS'));
    const firstReportedSampleMs = Math.round(performance.now() - began);
    async function sample() {
      const samples = [];
      for (let index = 0; index < 5; index++) {
        samples.push(await canvas.evaluate(canvas => ({
          fps: Number.parseInt(document.querySelector('[aria-label="Measured rendering rate"]').textContent, 10),
          width: canvas.width, height: canvas.height,
        })));
        await delay(1100);
      }
      return { samples, medianFps: samples.map(sample => sample.fps).sort((a, b) => a - b)[2] };
    }
    const reference = await sample();
    await page.getByRole('button', { name: 'Typical vision' }).tap();
    await page.getByRole('button', { name: /Protanopia/ }).tap();
    await page.getByRole('button', { name: 'Back to camera' }).tap();
    await delay(1200);
    const protanopia = await sample();
    const details = await canvas.evaluate(canvas => {
      const gl = canvas.getContext('webgl2');
      const adapter = gl?.getExtension('WEBGL_debug_renderer_info');
      const { tracks, allocationSizes, updates } = window.cameraBenchmark;
      const { width, height, frameRate } = tracks[0].getSettings();
      return { adapter: adapter ? gl.getParameter(adapter.UNMASKED_RENDERER_WEBGL) : null,
        camera: { width, height, frameRate }, allocationSizes, updates };
    });
    const engine = await stage.getAttribute('data-engine');
    assert.equal(engine, profile.fallback ? 'Canvas 2D' : 'WebGL2');
    if (engine === 'WebGL2') {
      assert(details.allocationSizes.length >= 1);
      assert(details.allocationSizes.every((size, index) => index === 0 || size.join() !== details.allocationSizes[index - 1].join()));
      assert(details.updates > 0);
    }
    await page.getByRole('button', { name: 'Exit Live Vision' }).tap();
    await stage.waitFor({ state: 'detached' });
    assert(await page.evaluate(() => window.cameraBenchmark.tracks.every(track => track.readyState === 'ended')));
    return { profile: profile.name, version: browser.version(), engine, firstReportedSampleMs,
      reference, protanopia, ...details, released: true };
  } finally { await browser.close(); }
}

const results = [];
for (const profile of profiles) {
  const result = await measure(profile);
  results.push(result);
  console.log(JSON.stringify(result));
}
await writeFile('docs/phase4-camera-performance.json', JSON.stringify({
  fixture: 'Chromium synthetic camera in 390 × 664 phone viewport on the Windows test host', results,
}, null, 2) + '\n');
