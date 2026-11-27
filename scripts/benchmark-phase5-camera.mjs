import assert from 'node:assert/strict';
import { writeFile } from 'node:fs/promises';
import { resolve } from 'node:path';
import { setTimeout as delay } from 'node:timers/promises';
import { chromium, devices } from 'playwright';

const live = new URL('#live', process.argv[2] ?? 'http://127.0.0.1:4173/').href;
const output = process.argv[3] ?? '.preview/phase5-camera.json';
const fixture = resolve(process.argv[4] ?? '.preview/phase5-camera-60.y4m');
const intel = ['--use-angle=d3d11', '--enable-gpu', '--ignore-gpu-blocklist', '--disable-software-rasterizer'];
const software = ['--use-angle=swiftshader', '--enable-unsafe-swiftshader'];
const profiles = [
  { id: 'intel-30', args: intel, rate: '30', resolution: '720', seconds: 15 },
  { id: 'intel-60', args: intel, rate: '60', resolution: '720', seconds: 45 },
  { id: 'software-auto', args: software, rate: 'auto', resolution: 'auto', seconds: 12 },
  { id: 'canvas-auto', args: software, fallback: true, rate: 'auto', resolution: 'auto', seconds: 12 },
];

function distribution(values) {
  if (!values.length) return null;
  const sorted = [...values].sort((a, b) => a - b);
  const pick = p => +sorted[Math.min(sorted.length - 1, Math.floor((sorted.length - 1) * p))].toFixed(2);
  return { p10: pick(.1), p50: pick(.5), p95: pick(.95) };
}

async function measure(profile) {
  const browser = await chromium.launch({ args: [...profile.args, '--use-fake-device-for-media-stream',
    '--use-fake-ui-for-media-stream', `--use-file-for-fake-video-capture=${fixture}`] });
  try {
    const context = await browser.newContext({ ...devices['iPhone 15'], permissions: ['camera'], reducedMotion: 'reduce' });
    await context.addInitScript(fallback => {
      const probe = { tracks: [], callback: [], draws: [], uploads: [], sizes: [], framebuffers: 0, current: undefined };
      window.cameraAudit = probe;
      const camera = navigator.mediaDevices.getUserMedia.bind(navigator.mediaDevices);
      navigator.mediaDevices.getUserMedia = async constraints => {
        const media = await camera(constraints);
        const track = media.getVideoTracks()[0];
        probe.tracks.push({ track, constraints });
        return media;
      };
      const requestFrame = HTMLVideoElement.prototype.requestVideoFrameCallback;
      HTMLVideoElement.prototype.requestVideoFrameCallback = function(callback) {
        if (!this.matches('.camera-source')) return requestFrame.call(this, callback);
        return requestFrame.call(this, (now, frame) => {
          const presented = { now: performance.now(), media: frame.mediaTime, index: frame.presentedFrames,
            captureTime: frame.captureTime, decodeDuration: frame.processingDuration };
          probe.current = presented;
          probe.callback.push(presented);
          callback(now, frame);
        });
      };
      function record(canvas) {
        if (!canvas.parentElement?.matches('.local-camera-stage')) return;
        const now = performance.now();
        const frame = probe.current;
        probe.draws.push({ now, width: canvas.width, height: canvas.height, callbackWork: frame && now - frame.now,
          captureToSubmission: frame?.captureTime != null ? now - frame.captureTime : undefined });
      }
      if (fallback) {
        const context = HTMLCanvasElement.prototype.getContext;
        HTMLCanvasElement.prototype.getContext = function(type, ...args) {
          return type === 'webgl2' ? null : context.call(this, type, ...args);
        };
      }
      const draw2d = CanvasRenderingContext2D.prototype.drawImage;
      CanvasRenderingContext2D.prototype.drawImage = function(...args) {
        draw2d.apply(this, args);
        record(this.canvas);
      };
      const gl = WebGL2RenderingContext.prototype;
      const draw = gl.drawArrays;
      gl.drawArrays = function(...args) {
        draw.apply(this, args);
        record(this.canvas);
      };
      for (const method of ['texImage2D', 'texSubImage2D']) {
        const upload = gl[method];
        gl[method] = function(...args) {
          const begin = performance.now();
          upload.apply(this, args);
          const video = args.at(-1);
          if (!(video instanceof HTMLVideoElement)) return;
          if (method === 'texImage2D') probe.sizes.push([video.videoWidth, video.videoHeight]);
          else probe.uploads.push(performance.now() - begin);
        };
      }
      const framebuffer = gl.createFramebuffer;
      gl.createFramebuffer = function() { probe.framebuffers++; return framebuffer.call(this); };
    }, Boolean(profile.fallback));
    const page = await context.newPage();
    const cdp = await context.newCDPSession(page);
    await page.goto(live);
    await page.getByRole('button', { name: 'Camera quality' }).tap();
    await page.getByLabel('Resolution target').selectOption(profile.resolution);
    await page.getByLabel('Frame rate target').selectOption(profile.rate);
    await page.getByRole('button', { name: 'Close dialog' }).tap();
    await page.getByRole('button', { name: 'Start camera' }).tap();
    await page.locator('.local-camera-stage[data-engine]').waitFor();
    await page.getByRole('button', { name: 'Typical vision' }).tap();
    await page.getByRole('button', { name: /Protanopia/ }).tap();
    await page.getByRole('button', { name: 'Back to camera' }).tap();
    const start = await page.evaluate(() => performance.now());
    const heap = [];
    const reading = await cdp.send('Runtime.getHeapUsage');
    heap.push({ seconds: 0, ...reading });
    for (const second of [Math.floor(profile.seconds / 2), profile.seconds]) {
      await delay((second - heap.at(-1).seconds) * 1000);
      heap.push({ seconds: second, ...await cdp.send('Runtime.getHeapUsage') });
    }
    const result = await page.evaluate(started => {
      const { callback, draws, uploads, sizes, tracks, framebuffers } = window.cameraAudit;
      const { track, constraints } = tracks[0];
      const { width, height, frameRate } = track.getSettings();
      const video = document.querySelector('.camera-source');
      const canvas = document.querySelector('.local-camera-stage canvas');
      const gl = canvas.getContext('webgl2');
      const adapter = gl?.getExtension('WEBGL_debug_renderer_info');
      return { elapsed: (performance.now() - started) / 1000, dimensions: [canvas.width, canvas.height],
        adapter: adapter ? gl.getParameter(adapter.UNMASKED_RENDERER_WEBGL) : null, constraints: constraints.video,
        delivered: { width, height, frameRate }, presented: callback.filter(sample => sample.now >= started),
        draw: draws.filter(sample => sample.now >= started), uploads, sizes, framebuffers,
        playbackQuality: video.getVideoPlaybackQuality() };
    }, start);
    await page.getByRole('button', { name: 'Exit Live Vision' }).tap();
    await page.locator('.local-camera-stage').waitFor({ state: 'detached' });
    assert(await page.evaluate(() => window.cameraAudit.tracks.every(({ track }) => track.readyState === 'ended')));
    const { draw, presented, uploads, ...summary } = result;
    const first = presented[0];
    const last = presented.at(-1);
    const presentedCount = first && last ? last.index - first.index + 1 : 0;
    const drawRate = draw.length / result.elapsed;
    return { id: profile.id, version: browser.version(), workload: 'Protanopia', durationSeconds: +result.elapsed.toFixed(2),
      settings: { resolution: profile.resolution, rate: profile.rate }, ...summary, observedFrames: presentedCount,
      observedFPS: +(presentedCount / result.elapsed).toFixed(2), renderedFrames: draw.length, renderedFPS: +drawRate.toFixed(2),
      observedWithoutRender: Math.max(0, presentedCount - draw.length), contextEnded: true, heap,
      drawIntervalMs: distribution(draw.slice(1).map((sample, index) => sample.now - draw[index].now)),
      callbackSubmissionMs: distribution(draw.map(sample => sample.callbackWork).filter(Number.isFinite)),
      captureSubmissionMs: distribution(draw.map(sample => sample.captureToSubmission).filter(Number.isFinite)),
      videoUploadCallMs: distribution(uploads), uploadCount: uploads.length };
  } finally { await browser.close(); }
}

const results = [];
for (const profile of profiles) {
  const result = await measure(profile);
  results.push(result);
  console.log(result.id, result.observedFPS, result.renderedFPS, result.delivered, result.dimensions);
  await writeFile(output, JSON.stringify({ fixture: 'FFmpeg testsrc2, yuv420p Y4M, 1280 × 720, 60 FPS, 120 frames',
    host: 'Windows Chromium, iPhone 15 viewport, no physical camera', results }, null, 2) + '\n');
}
