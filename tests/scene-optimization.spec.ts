import { expect, test, type Page } from '@playwright/test';

async function show(page: Page, route: string, scene: string) {
  await page.goto(`./#vision/${route}`);
  await expect(page.locator('.vision-stage')).toHaveAttribute('data-ready-scene', scene);
  await expect(page.locator('.vision-stage')).toHaveAttribute('data-engine', 'WebGL2');
}

test('the same selected photo and measured map are reused on WebGL2 revisits', async ({ page }) => {
  await page.setViewportSize({ width: 960, height: 600 });
  await page.addInitScript(() => {
    let uploads = 0;
    Object.defineProperty(window, 'sceneUploads', { get: () => uploads });
    const upload = WebGL2RenderingContext.prototype.texImage2D;
    Object.defineProperty(WebGL2RenderingContext.prototype, 'texImage2D', {
      value(this: WebGL2RenderingContext, ...parameters: Parameters<typeof upload>) {
        uploads++;
        return upload.apply(this, parameters);
      },
    });
  });
  const count = () => page.evaluate(() => (window as unknown as { sceneUploads: number }).sceneUploads);
  await show(page, 'myopia', 'street-depth');
  const depth = await count();
  expect(depth).toBeGreaterThan(1);
  await show(page, 'domestic-dog', 'dog-colours');
  const withDog = await count();
  expect(withDog - depth).toBe(1);
  await show(page, 'hyperopia', 'street-depth');
  expect(await count()).toBe(withDog);
  await show(page, 'domestic-dog', 'dog-colours');
  expect(await count()).toBe(withDog);
  await page.getByRole('button', { name: 'Show original photograph' }).press('Enter');
  expect(await count()).toBe(withDog);
});

test('a slow decode from a previous route leaves the newly selected photograph active', async ({ page }) => {
  await page.setViewportSize({ width: 960, height: 600 });
  await page.addInitScript(() => {
    const makeBitmap = window.createImageBitmap;
    let release: (() => void) | undefined;
    Object.defineProperty(window, 'finishSlowBitmap', { get: () => release });
    window.createImageBitmap = (async (source: ImageBitmapSource, ...args: unknown[]) => {
      if (source instanceof HTMLImageElement && source.currentSrc.includes('dog-colours-')) {
        const captured = await makeBitmap(source);
        await new Promise<void>(resolve => { release = resolve; });
        return captured;
      }
      return (makeBitmap as (source: ImageBitmapSource, ...args: unknown[]) => Promise<ImageBitmap>)(source, ...args);
    }) as typeof createImageBitmap;
  });
  await page.goto('./#vision/domestic-dog');
  await page.waitForFunction(() => Boolean((window as unknown as { finishSlowBitmap?: () => void }).finishSlowBitmap));
  await show(page, 'eagle', 'eagle-terrain');
  await page.evaluate(() => (window as unknown as { finishSlowBitmap: () => void }).finishSlowBitmap());
  await page.evaluate(() => new Promise(resolve => requestAnimationFrame(() => requestAnimationFrame(resolve))));
  await expect(page.locator('.vision-stage')).toHaveAttribute('data-ready-scene', 'eagle-terrain');
  await expect(page.getByRole('heading', { level: 1 })).toHaveText('Wedge-tailed eagle');
});

test('WebGL2 can upload the decoded photo when ImageBitmap preparation fails', async ({ page }) => {
  await page.addInitScript(() => { window.createImageBitmap = () => Promise.reject(new Error('ImageBitmap unavailable')); });
  await show(page, 'protanopia', 'city');
  await expect(page.locator('.vision-stage canvas')).toHaveAttribute('data-effect', 'protan');
});
