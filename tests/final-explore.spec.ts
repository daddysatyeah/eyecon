import { expect, test } from '@playwright/test';

async function preyColour(page: import('@playwright/test').Page) {
  const image = await page.screenshot({ clip: { x: 785, y: 419, width: 65, height: 60 } });
  return page.evaluate(async source => {
    const sample = new Image();
    sample.src = source;
    await sample.decode();
    const canvas = document.createElement('canvas');
    canvas.width = 65;
    canvas.height = 60;
    const context = canvas.getContext('2d')!;
    context.drawImage(sample, 0, 0);
    const pixels = context.getImageData(0, 0, 65, 60).data;
    let redMinusBlue = 0;
    for (let index = 0; index < pixels.length; index += 4) redMinusBlue += pixels[index] - pixels[index + 2];
    return redMinusBlue / (65 * 60);
  }, `data:image/png;base64,${image.toString('base64')}`);
}

for (const engine of ['WebGL2', 'Canvas 2D']) {
  test.describe(engine, () => {
    test.beforeEach(async ({ page }) => {
      if (engine === 'Canvas 2D') {
        await page.addInitScript(() => {
          const original = HTMLCanvasElement.prototype.getContext;
          Object.defineProperty(HTMLCanvasElement.prototype, 'getContext', {
            value(this: HTMLCanvasElement, type: string, ...options: unknown[]) {
              return type === 'webgl2' ? null : Reflect.apply(original, this, [type, ...options]);
            },
          });
        });
      }
    });

    test('the desert cue preserves scene geometry and reverses when prey is cooler', async ({ page }) => {
      await page.setViewportSize({ width: 1280, height: 800 });
      await page.goto('./#vision/pit-viper');
      const stage = page.locator('.vision-stage');
      await expect(stage).toHaveAttribute('data-engine', engine);
      await expect(stage).toHaveAttribute('data-ready-scene', 'desert-prey');
      const photo = stage.locator('.vision-image');
      const source = await photo.evaluate(image => (image as HTMLImageElement).currentSrc);
      const contrast = page.locator('[data-thermal-contrast]');
      await expect(contrast).toHaveAttribute('data-thermal-contrast', '0.172819');
      await expect(contrast.locator('.thermal-scene-mask')).toHaveCSS('mask-position', '55% 83%');
      const warmer = await preyColour(page);
      const prey = page.getByRole('slider', { name: 'Prey temperature' });
      const sand = page.getByRole('slider', { name: 'Sand temperature' });
      await sand.fill('34');
      await expect(contrast).toHaveAttribute('data-thermal-contrast', '0.000000');
      await expect(contrast.locator('.thermal-scene-mask')).toHaveCSS('opacity', '0');
      await prey.press('Home');
      await expect(page.getByText('Prey cooler than sand')).toBeVisible();
      expect(Number(await contrast.getAttribute('data-thermal-contrast'))).toBeLessThan(0);
      expect(warmer - await preyColour(page)).toBeGreaterThan(25);
      await prey.press('End');
      await expect(page.getByText('Prey warmer than sand')).toBeVisible();
      await page.getByRole('button', { name: 'Side-by-side comparison' }).click();
      expect((await contrast.boundingBox())!.x).toBe(640);
      await page.getByRole('button', { name: 'Swipe comparison' }).click();
      await page.getByRole('slider', { name: 'Original and illustrated comparison' }).fill('61');
      await expect(page.locator('.scene-illustration')).toHaveCSS('clip-path', 'inset(0px 0px 0px 61%)');
      await page.getByRole('button', { name: 'Show original photograph' }).press('Enter');
      await expect(contrast).toHaveCount(0);
      expect(await photo.evaluate(image => (image as HTMLImageElement).currentSrc)).toBe(source);
    });

    test('stripe contrast and equal spacing track the triggerfish study example', async ({ page }) => {
      await page.goto('./#vision/triggerfish');
      await expect(page.locator('.vision-stage')).toHaveAttribute('data-engine', engine);
      const color = page.locator('[data-stimulus="colour"]');
      const light = page.locator('[data-stimulus="luminance"]');
      const frequency = page.getByRole('slider', { name: 'Pattern frequency' });
      await expect(light).toHaveAttribute('data-contrast', '1.0000');
      await expect(color).toHaveAttribute('data-contrast', '0.0000');
      await frequency.press('Home');
      await expect(color).toHaveAttribute('data-contrast', '1.0000');
      const coarse = await light.locator('pattern').getAttribute('width');
      await expect(color.locator('pattern')).toHaveAttribute('width', coarse!);
      const stripes = await color.locator('svg').screenshot({ animations: 'disabled' });
      await frequency.press('End');
      await expect(light).toHaveAttribute('data-contrast', '0.0000');
      await expect(color).toHaveAttribute('data-contrast', '0.0000');
      expect(Number(await color.locator('pattern').getAttribute('width'))).toBeLessThan(Number(coarse));
      expect(await color.locator('svg').screenshot({ animations: 'disabled' })).not.toEqual(stripes);
    });
  });
}

test('a missing thermal mask leaves the original scene available', async ({ page }) => {
  await page.route('**/desert-prey-mask.png', route => route.abort());
  await page.goto('./#vision/pit-viper');
  await expect(page.getByRole('status').filter({ hasText: 'The prey mask could not be loaded' })).toBeVisible();
  await expect(page.locator('.vision-stage')).toHaveAttribute('data-ready-scene', 'desert-prey');
  await expect(page.locator('.thermal-scene')).toHaveCount(0);
});

test('the pigeon motion study exposes hold and thrust without a misleading split', async ({ page }) => {
  await page.goto('./#vision/pigeon');
  await expect(page.getByRole('button', { name: 'Swipe comparison' })).toHaveCount(0);
  const phase = page.getByRole('slider', { name: 'Walking phase' });
  await expect(page.locator('.sim-trait')).toContainText('Motion study · thrust');
  await phase.press('Home');
  await expect(page.locator('.sim-trait')).toContainText('Motion study · hold');
  await expect(page.getByRole('button', { name: 'Show original photograph' })).toBeVisible();
});

test('the archerfish ray starts at the displayed water boundary', async ({ page }) => {
  for (const viewport of [{ width: 1280, height: 800 }, { width: 390, height: 664 }]) {
    await page.setViewportSize(viewport);
    await page.goto('./#vision/archerfish');
    const intersection = page.locator('.scene-example--waterline');
    await expect(intersection).toBeAttached();
    const relationship = await intersection.evaluate(element => {
      const relative = element.getBoundingClientRect().top / innerHeight;
      return { relative, expected: Number(getComputedStyle(element).getPropertyValue('--scene-waterline').replace('%', '')) / 100 };
    });
    expect(relationship.expected).toBeGreaterThan(.60);
    expect(relationship.relative).toBeCloseTo(relationship.expected, 2);
  }
});
