import assert from 'node:assert/strict';
import { spawn } from 'node:child_process';
import { writeFile } from 'node:fs/promises';
import { setTimeout as sleep } from 'node:timers/promises';
import { chromium } from 'playwright';

const [directory = 'dist', report = '.preview/scene-timing.json'] = process.argv.slice(2);
const finalExplore = process.env.EYECON_FINAL_BENCHMARK === '1';
const pairedBaseline = process.env.EYECON_TIMING_BASELINE;
const port = 4181;
const base = `http://127.0.0.1:${port}/eyecon/`;
const baselinePort = 4182;
const baselineBase = `http://127.0.0.1:${baselinePort}/eyecon/`;
const serve = (folder, chosenPort) => spawn(process.execPath, ['node_modules/vite/bin/vite.js', 'preview', '--host', '127.0.0.1', '--port', String(chosenPort), '--strictPort', '--base', '/eyecon/', '--outDir', folder], {
  stdio: ['ignore', 'ignore', 'inherit'], windowsHide: true,
});
const preview = serve(directory, port);
const baselinePreview = pairedBaseline ? serve(pairedBaseline, baselinePort) : undefined;

const configurations = [
  { mode: 'software', args: ['--use-angle=swiftshader', '--enable-unsafe-swiftshader'] },
  { mode: 'hardware', args: ['--use-angle=d3d11', '--enable-gpu', '--ignore-gpu-blocklist', '--disable-software-rasterizer'] },
];
if (finalExplore) configurations.push(...configurations.map(config => ({ ...config, phone: true })));

function summary(values) {
  if (!values.length) return null;
  const sorted = values.toSorted((a, b) => a - b);
  const mid = Math.floor(sorted.length / 2);
  return { count: sorted.length, min: sorted[0], median: sorted.length % 2 ? sorted[mid] : (sorted[mid - 1] + sorted[mid]) / 2, max: sorted.at(-1) };
}

async function measure({ mode, args, phone }, root) {
  const profile = phone ? '390×664 at DPR 2, touch emulation' : '960×600 at DPR 1';
  const browser = await chromium.launch({ args });
  try {
    const page = await browser.newPage({ viewport: phone ? { width: 390, height: 664 } : { width: 960, height: 600 },
      deviceScaleFactor: phone ? 2 : 1, hasTouch: Boolean(phone), isMobile: Boolean(phone), reducedMotion: 'reduce' });
    await page.addInitScript(trackResources => {
      window.sceneProbe = { upload: [], renderer: null };
      const proto = WebGL2RenderingContext.prototype;
      const upload = proto.texImage2D;
      if (trackResources) {
        const textures = new Map();
        let peakTextureBytes = 0;
        const create = proto.createTexture;
        const remove = proto.deleteTexture;
        proto.createTexture = function () {
          const texture = create.call(this);
          if (texture) textures.set(texture, 0);
          return texture;
        };
        proto.deleteTexture = function (texture) {
          textures.delete(texture);
          return remove.call(this, texture);
        };
        window.sceneProbe.recordTexture = (context, parameters) => {
          const object = parameters.length === 6 ? parameters[5] : null;
          const width = object ? object.naturalWidth ?? object.width : parameters[3];
          const height = object ? object.naturalHeight ?? object.height : parameters[4];
          const bound = context.getParameter(context.TEXTURE_BINDING_2D);
          if (bound && Number.isFinite(width * height)) {
            textures.set(bound, width * height * 4);
            peakTextureBytes = Math.max(peakTextureBytes, [...textures.values()].reduce((total, bytes) => total + bytes, 0));
          }
        };
        window.sceneProbe.resourceSample = () => ({
          peakTextureBytes,
          liveTextures: textures.size,
          liveTextureBytes: [...textures.values()].reduce((total, bytes) => total + bytes, 0),
        });
      }
      proto.texImage2D = function (...parameters) {
        if (!window.sceneProbe.renderer) {
          const info = this.getExtension('WEBGL_debug_renderer_info');
          window.sceneProbe.renderer = info ? this.getParameter(info.UNMASKED_RENDERER_WEBGL) : this.getParameter(this.RENDERER);
        }
        const start = performance.now();
        try { return upload.apply(this, parameters); }
        finally {
          window.sceneProbe.upload.push(performance.now() - start);
          window.sceneProbe.recordTexture?.(this, parameters);
        }
      };
    }, finalExplore);
    await page.goto(`${root}#vision/protanopia`);
    const stage = page.locator('.vision-stage[data-ready-scene]');
    await stage.waitFor({ timeout: 20_000 });
    const engine = await stage.getAttribute('data-engine');
    const renderer = await page.evaluate(() => window.sceneProbe.renderer);
    const software = /swiftshader|llvmpipe|software|warp|basic render/i.test(renderer ?? '');
    if (engine !== 'WebGL2' || (mode === 'hardware' && (software || !/intel|nvidia|radeon|amd|apple/i.test(renderer ?? ''))) || (mode === 'software' && !software)) {
      return { mode, engine, renderer, browser: browser.version(), status: 'Unavailable under this renderer configuration' };
    }
    const samples = await page.evaluate(async isFinal => {
      // These six source photos and view modes are kept fixed across both builds.
      const routes = isFinal
        ? [['myopia', 'street-depth'], ['hammerhead', 'open-water'], ['domestic-dog', 'dog-colours'], ['achromatopsia', 'field'], ['honeybee', 'honeybee-visible'], ['protanopia', 'city']]
        : [['myopia', 'street-depth'], ['cuttlefish', 'reef'], ['four-eyed-fish', 'water'], ['achromatopsia', 'field'], ['honeybee', 'honeybee-visible'], ['protanopia', 'city']];
      const pause = () => new Promise(resolve => setTimeout(resolve, 300));
      async function select(id, scene) {
        const start = performance.now();
        await new Promise((resolve, reject) => {
          const node = document.querySelector('.vision-stage');
          const observer = new MutationObserver(() => {
            if (node.dataset.readyScene !== scene) return;
            observer.disconnect(); clearTimeout(deadline); resolve();
          });
          const deadline = setTimeout(() => { observer.disconnect(); reject(new Error(`Timed out waiting for ${id}`)); }, 15000);
          observer.observe(node, { attributes: true, attributeFilter: ['data-ready-scene'] });
          location.hash = `vision/${id}`;
        });
        await new Promise(resolve => requestAnimationFrame(() => requestAnimationFrame(resolve)));
        return performance.now() - start;
      }
      async function cycle(sequence = routes) {
        const cases = [];
        for (const [id, scene] of sequence) {
          window.sceneProbe.upload.length = 0;
          const elapsed = await select(id, scene);
          cases.push({ id, elapsed, uploadCalls: [...window.sceneProbe.upload] });
          await pause();
        }
        return cases;
      }
      await pause();
      const timings = { firstPass: await cycle(), revisits: [...await cycle(), ...await cycle()] };
      if (isFinal) timings.cachePressure = await cycle([
        ['eagle', 'eagle-terrain'], ['horse', 'horse-pasture'], ['glaucoma', 'crossing-lights'],
        ['macular-degeneration', 'central-lines'], ['falcon', 'falcon-ridge'],
      ]);
      return timings;
    }, finalExplore);
    const resources = !finalExplore ? undefined : await page.evaluate(async () => {
      const inExplore = window.sceneProbe.resourceSample();
      const thumbnails = performance.getEntriesByType('resource').filter(entry => entry.name.includes('/media/perspectives/'));
      location.hash = 'explore';
      await new Promise(resolve => requestAnimationFrame(() => requestAnimationFrame(resolve)));
      return { inExplore, closedExplore: window.sceneProbe.resourceSample(), thumbnailRequests: thumbnails.length,
        thumbnailEncodedBytes: thumbnails.reduce((total, entry) => total + entry.encodedBodySize, 0) };
    });
    return { mode, profile, engine, renderer, browser: browser.version(), status: 'Measured', resources, ...Object.fromEntries(Object.entries(samples).map(([name, cases]) => [name, {
      switchMilliseconds: summary(cases.map(item => item.elapsed)), uploadMillisecondsPerSwitch: summary(cases.map(item => item.uploadCalls.reduce((sum, cost) => sum + cost, 0))),
      uploadCallCount: cases.reduce((sum, item) => sum + item.uploadCalls.length, 0), cases,
    }])) };
  } finally { await browser.close(); }
}

async function awaitPreview(root) {
  let ready = false;
  for (let attempt = 0; attempt < 65 && !ready; attempt++) {
    try { ready = (await fetch(root)).status === 200; } catch { await sleep(200); }
  }
  assert(ready, `Production server did not start at ${root}`);
}

try {
  await awaitPreview(base);
  if (pairedBaseline) await awaitPreview(baselineBase);
  const results = [];
  for (const [index, configuration] of configurations.entries()) {
    const builds = pairedBaseline ? [['checkpoint', baselineBase], ['final', base]] : [['selected', base]];
    if (pairedBaseline && index % 2) builds.reverse();
    for (const [build, root] of builds) {
      try { results.push({ build, ...await measure(configuration, root) }); }
      catch (error) { results.push({ build, mode: configuration.mode, phone: configuration.phone, status: 'Measurement failed', error: error.message }); }
    }
  }
  await writeFile(report, `${JSON.stringify(results, null, 2)}\n`);
  console.log(JSON.stringify(results.map(({ firstPass, revisits, cachePressure, ...rest }) => ({
    ...rest, firstPass: firstPass && { ...firstPass, cases: undefined }, revisits: revisits && { ...revisits, cases: undefined },
    cachePressure: cachePressure && { ...cachePressure, cases: undefined },
  })), null, 2));
} finally {
  preview.kill();
  baselinePreview?.kill();
}
