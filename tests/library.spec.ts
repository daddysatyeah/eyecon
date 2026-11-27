import { expect, test, type BrowserContext, type Page } from '@playwright/test';
import { perspectives, type Perspective } from '../src/library';

type Probe = { contexts: number; losses: number };
type Region = { x: number; y: number; radius: number };

async function installProbe(page: Page, forceCanvas: boolean) {
  await page.addInitScript(force => {
    const probe: Probe = { contexts: 0, losses: 0 };
    Object.defineProperty(window, '__eyeconProbe', { value: probe });
    const get = HTMLCanvasElement.prototype.getContext as (...args: unknown[]) => RenderingContext | null;
    const observed = new WeakSet<HTMLCanvasElement>();
    Object.defineProperty(HTMLCanvasElement.prototype, 'getContext', {
      value(this: HTMLCanvasElement, mode: string, options?: Record<string, unknown>) {
        if (mode !== 'webgl2') return get.apply(this, [mode, options]);
        if (force) return null;
        const context = get.apply(this, [mode, { ...options, preserveDrawingBuffer: true }]);
        if (context && !observed.has(this)) {
          observed.add(this);
          probe.contexts++;
          this.addEventListener('webglcontextlost', () => probe.losses++);
        }
        return context;
      },
    });
  }, forceCanvas);
}

const probe = (page: Page) => page.evaluate(() => (window as unknown as { __eyeconProbe: Probe }).__eyeconProbe);
const canvas = (page: Page) => page.locator('.vision-stage canvas');
const originalButton = (page: Page) => page.getByRole('button', { name: 'Show original photograph' });

async function afterPaint(page: Page, change: () => Promise<unknown>) {
  const before = await canvas(page).getAttribute('data-frame');
  await change();
  await expect(canvas(page)).not.toHaveAttribute('data-frame', before!);
}

async function navigate(page: Page, item: Perspective, engine: string) {
  await page.goto(`./#vision/${item.id}`);
  await expect(page.getByRole('heading', { level: 1 })).toHaveText(item.name);
  await expect(page.locator('.vision-stage')).toHaveAttribute('data-ready-scene', item.scene);
  await expect(page.locator('.vision-stage')).toHaveAttribute('data-engine', engine);
  await expect(canvas(page)).toHaveAttribute('data-effect', item.effect);
  const sceneParameter = item.studyOnly && item.effect === 'reference' ? 0 : item.adjustment?.initial ?? 0;
  await expect(canvas(page)).toHaveAttribute('data-parameter', String(sceneParameter));
  if ((!item.illustration || item.studyOnly) && !item.standalone && item.effect !== 'reference') {
    const single = page.getByRole('button', { name: 'Single view' });
    if (await single.getAttribute('aria-pressed') !== 'true') await afterPaint(page, () => single.click());
  }
}

async function sample(page: Page, engine: string, region?: Region) {
  return canvas(page).evaluate((node: HTMLCanvasElement, { engine, region }) => {
    const { width: w, height: h } = node;
    let rgba: Uint8Array | Uint8ClampedArray;
    if (engine === 'WebGL2') {
      const gl = node.getContext('webgl2')!;
      rgba = new Uint8Array(w * h * 4);
      gl.readPixels(0, 0, w, h, gl.RGBA, gl.UNSIGNED_BYTE, rgba);
    } else rgba = node.getContext('2d')!.getImageData(0, 0, w, h).data;
    const sampled: number[] = [];
    const y0 = region ? Math.floor((region.y - region.radius) * h) : 4;
    const y1 = region ? Math.floor((region.y + region.radius) * h) : h - 4;
    const x0 = region ? Math.floor((region.x - region.radius) * w) : 4;
    const x1 = region ? Math.floor((region.x + region.radius) * w) : w - 4;
    const step = region ? 1 : 7;
    for (let y = y0; y < y1; y += step) {
      for (let x = x0; x < x1; x += step) {
        const i = ((engine === 'WebGL2' ? h - 1 - y : y) * w + x) * 4;
        sampled.push(rgba[i], rgba[i + 1], rgba[i + 2]);
      }
    }
    return sampled;
  }, { engine, region });
}

function difference(a: number[], b: number[]) {
  expect(a.length).toBe(b.length);
  let absolute = 0, changed = 0;
  for (let i = 0; i < a.length; i++) {
    const d = Math.abs(a[i] - b[i]);
    absolute += d;
    if (d >= 3) changed++;
  }
  return { mean: absolute / a.length, fraction: changed / a.length };
}

function source(page: Page) {
  return page.locator('.vision-image').evaluate((image: HTMLImageElement) => image.currentSrc);
}

test('library includes 42 unique routes and four populated categories', () => {
  expect(perspectives).toHaveLength(42);
  expect(new Set(perspectives.map(item => item.id)).size).toBe(42);
  for (const [category, minimum] of Object.entries({ humans: 12, animals: 10, birds: 10, fish: 10 })) {
    expect(perspectives.filter(item => item.category === category)).toHaveLength(minimum);
  }
  for (const item of perspectives) {
    expect(item.sources.length).toBeGreaterThan(0);
    expect(item.method.length).toBeGreaterThan(35);
    expect(item.limitation.length).toBeGreaterThan(35);
    expect(item.observation.trim().length).toBeGreaterThan(30);
  }
});

for (const engine of ['WebGL2', 'Canvas 2D']) {
  test.describe(engine, () => {
    let page: Page;
    let context: BrowserContext;

    test.beforeAll(async ({ browser, baseURL }) => {
      context = await browser.newContext({ baseURL, viewport: { width: 864, height: 486 }, reducedMotion: 'reduce' });
      page = await context.newPage();
      await installProbe(page, engine === 'Canvas 2D');
    });

    test.afterAll(async () => { await context?.close(); });

    for (const item of perspectives) {
      test(`${item.category} · ${item.name}`, async () => {
        await navigate(page, item, engine);
        const initialFrame = await canvas(page).getAttribute('data-frame');
        const activePhoto = await source(page);
        expect(activePhoto).toContain(`/media/${item.scene}-`);
        const simulated = await sample(page, engine);
        expect(Math.max(...simulated)).toBeGreaterThan(45);

        const illustration = page.locator('.scene-illustration');
        const onSceneIllustration = item.studyOnly ? undefined : item.illustration;
        const reveal = originalButton(page);
        if (item.effect === 'reference' && !onSceneIllustration) {
          await expect(reveal).toHaveCount(0);
        } else {
          if (onSceneIllustration) {
            await expect(illustration).toHaveAttribute('data-scene-illustration', onSceneIllustration);
            await expect(illustration.locator('figcaption, .example-label')).toContainText(/\S/);
          }
          await afterPaint(page, () => reveal.press('Enter'));
          expect(await source(page)).toBe(activePhoto);
          await expect(reveal).toHaveAttribute('aria-pressed', 'true');
          const preserved = await sample(page, engine);
          if (onSceneIllustration) {
            await expect(illustration).toHaveCount(0);
            expect(difference(simulated, preserved).mean).toBeLessThan(.01);
          } else {
            expect(difference(simulated, preserved).fraction).toBeGreaterThan(.002);
          }
          await afterPaint(page, () => reveal.press('Enter'));
          expect(difference(simulated, await sample(page, engine)).mean).toBeLessThan(.1);
        }

        if (item.adjustment && item.id !== 'eagle' && (!item.studyOnly || item.effect !== 'reference')) {
          const adjustment = page.getByRole('slider', { name: item.adjustment.label, exact: true });
          await expect(adjustment).toBeVisible();
          await adjustment.press('Home');
          await expect(adjustment).toHaveValue(String(item.adjustment.min));
          await expect(canvas(page)).toHaveAttribute('data-parameter', String(item.adjustment.min));
          const first = onSceneIllustration ? await illustration.innerHTML() : await sample(page, engine);
          await adjustment.press('End');
          await expect(adjustment).toHaveValue(String(item.adjustment.max));
          await expect(canvas(page)).toHaveAttribute('data-parameter', String(item.adjustment.max));
          if (onSceneIllustration) expect(await illustration.innerHTML()).not.toEqual(first);
          else if (item.effect === 'astigmatism') {
            expect(difference(first as number[], await sample(page, engine)).mean).toBeLessThan(.3);
          } else expect(difference(first as number[], await sample(page, engine)).fraction).toBeGreaterThan(.001);
          await adjustment.press('ArrowRight');
          await expect(adjustment).toHaveValue(String(item.adjustment.max));
          if (item.effect === 'astigmatism') {
            await adjustment.fill('90');
            await expect(canvas(page)).toHaveAttribute('data-parameter', '90');
            expect(difference(first as number[], await sample(page, engine)).fraction).toBeGreaterThan(.005);
          }
        }

        await page.getByRole('button', { name: 'Perspective information' }).click();
        const dialog = page.getByRole('dialog', { name: item.name });
        await expect(dialog.getByRole('heading', { name: 'What to notice' })).toBeVisible();
        await expect(dialog.getByText(item.observation, { exact: true })).toBeVisible();
        await expect(dialog.getByRole('heading', { name: 'Limitations' })).toBeVisible();
        await expect(dialog.getByRole('heading', { name: 'Sources' })).toBeVisible();
        await expect(dialog.getByRole('link').first()).toHaveAttribute('href', item.sources[0].url);
        if (item.illustration) {
          const study = dialog.locator(`details[data-study="${item.illustration}"]`);
          await expect(study.locator('figure')).toBeHidden();
          await study.locator('summary').click();
          await expect(study.getByRole('img')).toHaveAccessibleName(/\S/);
        }
        await page.keyboard.press('Escape');
        await expect(dialog).toHaveCount(0);
        expect(Number(await canvas(page).getAttribute('data-frame'))).toBeGreaterThanOrEqual(Number(initialFrame));
      });
    }

    test('registered street depth exchanges near and far defocus and preserves invalid data', async () => {
      const near = { x: 880 / 1760, y: 750 / 990, radius: .013 };
      const far = { x: 1205 / 1760, y: 375 / 990, radius: .013 };
      const invalid = { x: 580 / 1760, y: 375 / 990, radius: .01 };
      const compare = async (id: string) => {
        await navigate(page, perspectives.find(item => item.id === id)!, engine);
        const rendered = await Promise.all([sample(page, engine, near), sample(page, engine, far), sample(page, engine, invalid)]);
        await afterPaint(page, () => originalButton(page).press('Enter'));
        const raw = await Promise.all([sample(page, engine, near), sample(page, engine, far), sample(page, engine, invalid)]);
        return rendered.map((pixels, i) => difference(pixels, raw[i]).mean);
      };
      const myopia = await compare('myopia');
      const hyperopia = await compare('hyperopia');
      console.log(`${engine} measured-depth region differences (near/far/unknown)`, myopia.map(n => n.toFixed(2)), hyperopia.map(n => n.toFixed(2)));
      expect(myopia[1]).toBeGreaterThan(myopia[0] + 1.2);
      expect(hyperopia[0]).toBeGreaterThan(hyperopia[1] + 1.2);
      expect(myopia[2]).toBeLessThan(.25);
      expect(hyperopia[2]).toBeLessThan(.25);
    });

    test('scene changes reuse renderer resources and static frames settle', async () => {
      for (const id of ['myopia', 'honeybee', 'four-eyed-fish', 'macular-degeneration']) {
        await navigate(page, perspectives.find(item => item.id === id)!, engine);
        await expect(canvas(page)).toHaveCount(1);
      }
      const settled = await canvas(page).evaluate(async (node: HTMLCanvasElement) => {
        let observed = node.dataset.frame;
        let stable = 0;
        for (let i = 0; i < 30; i++) {
          await new Promise<void>(resolve => requestAnimationFrame(() => resolve()));
          stable = node.dataset.frame === observed ? stable + 1 : 0;
          observed = node.dataset.frame;
          if (stable === 8) return observed;
        }
        throw new Error('The renderer did not settle over eight consecutive animation frames.');
      });
      await expect(canvas(page)).toHaveAttribute('data-frame', settled!);
      expect(await probe(page)).toEqual({ contexts: engine === 'WebGL2' ? 1 : 0, losses: 0 });
      await page.getByRole('button', { name: 'EYECON home' }).click();
      await expect(canvas(page)).toHaveCount(0);
      if (engine === 'WebGL2') await expect.poll(async () => (await probe(page)).losses).toBe(1);
    });
  });
}
