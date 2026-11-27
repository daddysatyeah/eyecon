import { devices, expect, test, type Page } from '@playwright/test';

async function currentImage(page: Page) {
  return page.locator('.vision-image').evaluate((image: HTMLImageElement) => image.currentSrc);
}

async function ready(page: Page, engine = 'WebGL2') {
  await expect(page.locator('.vision-stage')).toHaveAttribute('data-engine', engine);
}

test('desktop entry zooms to the gallery, requests fullscreen and has a working exit', async ({ page }) => {
  await page.setViewportSize({ width: 1440, height: 900 });
  await page.goto('./');
  await expect(page.getByRole('heading', { level: 1 })).toHaveText(/Not everyone sees\s*what you see\./);
  await expect(page.locator('.opening img')).toBeVisible();
  await page.getByRole('button', { name: 'Enter experience' }).click();
  await expect(page.locator('.opening')).toHaveClass(/opening--entering/);
  await expect(page.getByRole('heading', { level: 1 })).toHaveText('Explore');
  await expect(page.getByRole('heading', { level: 1 })).toBeFocused();
  const exit = page.getByRole('button', { name: 'Exit fullscreen' });
  await expect(exit).toBeVisible();
  await expect.poll(() => page.evaluate(() => Boolean(document.fullscreenElement))).toBe(true);
  await exit.click();
  await expect(page.getByRole('button', { name: 'Enter fullscreen' })).toBeVisible();
  await expect(page.locator('.category-card')).toHaveCount(4);
  await page.getByRole('button', { name: /01 Humans/ }).click();
  await ready(page);
});

test('reduced motion and skip entry work when browser fullscreen is unavailable', async ({ page }) => {
  await page.emulateMedia({ reducedMotion: 'reduce' });
  await page.addInitScript(() => Object.defineProperty(document, 'fullscreenEnabled', { value: false }));
  await page.goto('./');
  await page.getByRole('button', { name: 'Enter experience' }).click();
  await expect(page.getByRole('heading', { level: 1 })).toHaveText('Explore');
  await expect(page.locator('.opening--entering')).toHaveCount(0);
  await page.getByRole('button', { name: 'Enter fullscreen' }).click();
  await expect(page.getByRole('status')).toContainText('using the full browser viewport');
  await page.getByRole('button', { name: 'EYECON home' }).click();
  await page.emulateMedia({ reducedMotion: 'no-preference' });
  await page.getByRole('button', { name: 'Skip transition' }).click();
  await expect(page.getByRole('heading', { level: 1 })).toHaveText('Explore');
});

test('category controls open the appropriate scenes and preserve browser history', async ({ page }) => {
  await page.setViewportSize({ width: 960, height: 600 });
  await page.goto('./#explore');
  await page.getByRole('button', { name: /01 Humans/ }).click();
  await ready(page);
  await page.getByRole('button', { name: 'Perspectives', exact: true }).click();
  for (const [category, perspective, scene] of [['Animals', 'Domestic dog', 'india-courtyard'], ['Birds', 'American barn owl', 'india-dusk'], ['Fish', 'Four-eyed fish', 'water']]) {
    await page.getByRole('button', { name: category, exact: true }).click();
    await expect(page.getByRole('heading', { level: 1 })).toHaveText(perspective);
    await expect(page.locator('.vision-stage')).toHaveAttribute('data-ready-scene', scene);
    expect(await currentImage(page)).toContain(`/media/${scene}-`);
    await page.getByRole('button', { name: 'Perspective information' }).click();
    const dialog = page.getByRole('dialog', { name: perspective });
    await expect(dialog.getByRole('heading', { name: 'Limitations' })).toBeVisible();
    await expect(dialog.getByRole('link').first()).toHaveAttribute('href', /^https:\/\//);
    await page.keyboard.press('Escape');
    await expect(dialog).toHaveCount(0);
  }
  await page.getByRole('button', { name: 'Hide controls' }).click();
  await expect(page.getByRole('navigation')).toHaveCount(0);
  await expect(page.getByRole('button', { name: 'Show controls' })).toBeFocused();
  await page.keyboard.press('Escape');
  await expect(page.getByRole('button', { name: 'Hide controls' })).toBeFocused();
  await page.getByRole('button', { name: 'Live', exact: true }).click();
  await expect(page.getByRole('heading', { name: 'Live Vision.' })).toBeVisible();
  await expect(page).toHaveURL(/#live$/);
  await page.goBack();
  await expect(page).toHaveURL(/#vision\/four-eyed-fish$/);
});

test('comparison is draggable, keyboard-operable, and uses a shared source', async ({ page }) => {
  await page.setViewportSize({ width: 1440, height: 900 });
  await page.goto('./#vision/protanopia');
  await ready(page);
  const originalSource = await currentImage(page);
  const split = page.getByRole('slider', { name: 'Original and simulated comparison' });
  await split.press('ArrowRight');
  await expect(split).toHaveValue('46');
  const track = (await split.boundingBox())!;
  await page.mouse.move(track.x + track.width * .46, track.y + track.height / 2);
  await page.mouse.down();
  await page.mouse.move(track.x + track.width * .69, track.y + track.height / 2, { steps: 7 });
  await page.mouse.up();
  expect(Number(await split.inputValue())).toBeGreaterThan(60);
  await page.getByRole('button', { name: 'Side-by-side comparison' }).click();
  await expect(page.locator('.side-guide')).toBeVisible();
  expect(await currentImage(page)).toBe(originalSource);
  const reveal = page.getByRole('button', { name: 'Show original photograph' });
  await reveal.focus();
  await page.keyboard.press('Space');
  await expect(reveal).toHaveAttribute('aria-pressed', 'true');
  await page.keyboard.press('Space');
  await expect(reveal).toHaveAttribute('aria-pressed', 'false');
  const button = (await reveal.boundingBox())!;
  await page.mouse.move(button.x + button.width / 2, button.y + button.height / 2);
  await page.mouse.down();
  await expect(reveal).toHaveAttribute('aria-pressed', 'true');
  await expect.poll(async () => await page.locator('.side-guide').textContent()).toBe('OriginalOriginal');
  await new Promise(resolve => setTimeout(resolve, 310));
  await page.mouse.up();
  await expect(reveal).toHaveAttribute('aria-pressed', 'false');
  expect(await currentImage(page)).toBe(originalSource);
});

test('Canvas fallback draws distinct pixel results and restores the original', async ({ page }) => {
  await page.addInitScript(() => {
    const getContext = HTMLCanvasElement.prototype.getContext as (...args: unknown[]) => RenderingContext | null;
    Object.defineProperty(HTMLCanvasElement.prototype, 'getContext', {
      value(this: HTMLCanvasElement, mode: string, ...options: unknown[]) {
        return mode === 'webgl2' ? null : getContext.apply(this, [mode, ...options]);
      },
    });
  });
  await page.goto('./#vision/protanopia');
  await ready(page, 'Canvas 2D');
  const single = page.getByRole('button', { name: 'Single view' });
  await single.click();
  const pixels = () => page.locator('.vision-stage canvas').evaluate((canvas: HTMLCanvasElement) => {
    const ctx = canvas.getContext('2d')!;
    const data = ctx.getImageData(0, 0, canvas.width, canvas.height).data;
    return Array.from({ length: 128 }, (_, i) => data[Math.floor(data.length / (4 * 128) * i) * 4]);
  });
  const protan = await pixels();
  const baseline = page.getByRole('button', { name: /Typical vision/ });
  await baseline.click();
  await expect.poll(pixels).not.toEqual(protan);
  const original = await pixels();
  await page.getByRole('button', { name: /Tritanopia/ }).click();
  await expect.poll(pixels).not.toEqual(original);
  expect(await pixels()).not.toEqual(protan);
  await page.getByRole('button', { name: 'Show original photograph' }).press('Enter');
  await expect.poll(pixels).toEqual(original);
});

test('WebGL context loss switches the current view to the Canvas renderer', async ({ page }) => {
  await page.setViewportSize({ width: 864, height: 486 });
  await page.goto('./#vision/myopia');
  await ready(page);
  const before = await currentImage(page);
  await page.locator('.vision-stage canvas').evaluate((node: HTMLCanvasElement) => {
    node.getContext('webgl2')!.getExtension('WEBGL_lose_context')!.loseContext();
  });
  await ready(page, 'Canvas 2D');
  expect(await currentImage(page)).toBe(before);
  await expect(page.locator('.vision-stage canvas')).toHaveAttribute('data-effect', 'myopia');
  await page.getByRole('slider', { name: 'Far-point vergence' }).press('End');
  await expect(page.locator('.vision-stage canvas')).toHaveAttribute('data-parameter', '0.4');
});

test('a missing depth map keeps the original photo and discloses the missing input', async ({ page }) => {
  await page.setViewportSize({ width: 864, height: 486 });
  await page.route('**/street-depth-inverse.png', route => route.abort('failed'));
  await page.goto('./#vision/hyperopia');
  await expect(page.getByText('Measured depth is unavailable. The original photograph is shown.')).toBeVisible();
  await expect(page.locator('.vision-stage')).toHaveAttribute('data-ready-scene', 'street-depth');
  expect(await currentImage(page)).toContain('street-depth-');
});

test('scene cues stay on the illustrated side and the detailed study exposes a physical result', async ({ page }) => {
  await page.setViewportSize({ width: 960, height: 600 });
  await page.goto('./#vision/archerfish');
  await ready(page);
  const source = await currentImage(page);
  const plot = page.locator('.scene-illustration');
  const incidence = page.getByRole('slider', { name: 'Air incidence angle' });
  await expect(plot).toHaveAttribute('data-value', '45');
  await incidence.press('Home');
  await expect(plot).toHaveAttribute('data-value', '0');
  await page.getByRole('button', { name: 'Side-by-side comparison' }).click();
  await expect(page.locator('.side-guide')).toContainText('Illustration');
  await expect(plot).toHaveCSS('clip-path', 'inset(0px 0px 0px 50%)');
  await page.getByRole('button', { name: 'Swipe comparison' }).click();
  const divider = page.getByRole('slider', { name: 'Original and illustrated comparison' });
  await divider.press('End');
  await expect(plot).toBeHidden();
  await divider.press('Home');
  await expect(plot).toBeVisible();
  expect(await currentImage(page)).toBe(source);
  await page.getByRole('button', { name: 'Perspective information' }).click();
  const dialog = page.getByRole('dialog', { name: 'Sevenspot archerfish' });
  await dialog.getByText('Open the detailed illustration').click();
  const diagram = dialog.locator('.study-details').getByRole('img');
  await expect(diagram).toHaveAccessibleName(/32(?:\.[01])?°/);
  await dialog.getByRole('slider', { name: 'Air incidence angle' }).press('Home');
  await expect(diagram).toHaveAccessibleName(/0° bends to 0°/);
});

test.describe('iPhone-sized touch emulation', () => {
  const { viewport, userAgent, deviceScaleFactor, hasTouch, isMobile } = devices['iPhone 13'];
  test.use({ viewport, userAgent, deviceScaleFactor, hasTouch, isMobile, reducedMotion: 'reduce' });

  test('portrait scene, bottom sheet, keyboard focus return and touch swipe', async ({ page }) => {
    await page.goto('./');
    await expect.poll(() => page.locator('.opening img').evaluate((image: HTMLImageElement) => image.currentSrc)).toContain('hero-eye-mobile-900.webp');
    await page.getByRole('button', { name: 'Skip transition' }).tap();
    await expect(page.getByRole('heading', { level: 1 })).toHaveText('Explore');
    await page.getByRole('button', { name: /01 Humans/ }).tap();
    await ready(page);
    await expect(page.getByRole('button', { name: 'Side-by-side comparison' })).toHaveCount(0);
    const split = page.getByRole('slider', { name: 'Original and simulated comparison' });
    const area = (await split.boundingBox())!;
    await page.touchscreen.tap(area.x + area.width * .64, area.y + area.height / 2);
    await expect.poll(async () => Number(await split.inputValue())).toBeGreaterThan(55);
    const opener = page.getByRole('button', { name: 'Perspectives', exact: true });
    await opener.tap();
    const sheet = page.getByRole('dialog', { name: 'Perspectives' });
    await expect(sheet).toBeVisible();
    await page.keyboard.press('Escape');
    await expect(sheet).toHaveCount(0);
    await expect(opener).toBeFocused();
    await page.locator('.scene-touch').evaluate(scene => {
      const touch = (x: number) => new Touch({ identifier: 1, target: scene, clientX: x, clientY: 285 });
      scene.dispatchEvent(new TouchEvent('touchstart', { bubbles: true, touches: [touch(280)] }));
      scene.dispatchEvent(new TouchEvent('touchend', { bubbles: true, changedTouches: [touch(120)] }));
    });
    await expect(page.getByRole('heading', { level: 1 })).toHaveText('Tritanopia');
    await page.getByRole('button', { name: 'Next perspective' }).tap();
    await expect(page.getByRole('heading', { level: 1 })).toHaveText('Astigmatism');
    expect(await page.evaluate(() => document.documentElement.scrollWidth)).toBe(390);
  });
});

test.describe('Android-sized touch emulation', () => {
  const { userAgent, deviceScaleFactor, hasTouch, isMobile } = devices['Pixel 7'];
  test.use({ userAgent, deviceScaleFactor, hasTouch, isMobile, viewport: { width: 839, height: 393 }, reducedMotion: 'reduce' });

  test('landscape keeps the scene and sheet operable without horizontal overflow', async ({ page }) => {
    await page.goto('./#vision/four-eyed-fish');
    await ready(page);
    const before = await currentImage(page);
    await expect(page.getByRole('heading', { level: 1 })).toHaveText('Four-eyed fish');
    await page.getByRole('button', { name: 'Perspectives', exact: true }).tap();
    await expect(page.getByRole('dialog', { name: 'Perspectives' })).toBeVisible();
    await page.getByRole('button', { name: 'Close perspective selector' }).tap();
    await page.getByRole('button', { name: 'Single view' }).tap();
    expect(await currentImage(page)).toBe(before);
    expect(await page.evaluate(() => document.documentElement.scrollWidth)).toBe(839);
  });
});
