import { devices, expect, test } from '@playwright/test';

test('the creator profile is exclusive to the opening and restores keyboard focus', async ({ page }) => {
  await page.goto('./');
  const creator = page.getByRole('button', { name: 'by SATYEAH' });
  await creator.click();
  const profile = page.getByRole('dialog', { name: 'SATYEAH.' });
  await expect(profile.getByText('Creator of EYECON')).toBeVisible();
  await expect(profile.getByAltText('Portrait of SATYEAH')).toBeVisible();
  await expect(creator.locator('img')).toHaveCount(0);
  for (const [name, href] of [
    ['LinkedIn', 'https://www.linkedin.com/in/daddysatyeah'],
    ['GitHub', 'https://github.com/daddysatyeah'],
    ['Credly', 'https://www.credly.com/users/daddysatyeah'],
  ]) await expect(profile.getByRole('link', { name })).toHaveAttribute('href', href);
  await expect(profile.getByRole('link')).toHaveCount(3);
  await page.keyboard.press('Escape');
  await expect(profile).toHaveCount(0);
  await expect(creator).toBeFocused();
  for (const route of ['explore', 'vision/typical', 'studio', 'live', 'beyond-sight']) {
    await page.goto(`./#${route}`);
    await expect(creator).toHaveCount(0);
  }
});

test('colour blindness shares one scene and keeps three independently selectable routes', async ({ page }) => {
  await page.goto('./#vision/protanopia');
  await page.getByRole('button', { name: 'Perspectives', exact: true }).click();
  const group = page.getByRole('list', { name: 'Colour blindness' });
  await expect(group.getByRole('button')).toHaveCount(3);
  await group.getByRole('button', { name: /Tritanopia/ }).click();
  await expect(page).toHaveURL(/#vision\/tritanopia$/);
  await group.getByRole('button', { name: /achromatopsia/i }).click();
  await expect(page).toHaveURL(/#vision\/achromatopsia$/);
  await expect(page.locator('.vision-stage')).toHaveAttribute('data-ready-scene', 'india-market');
});

test('the full-scene cat comparison follows a drag and keeps its original aligned', async ({ page }) => {
  await page.goto('./#vision/domestic-cat');
  const slider = page.getByRole('slider', { name: 'Original and illustrated comparison' });
  const scene = page.locator('.vision-stage');
  await expect(scene).toHaveAttribute('data-ready-scene', 'india-courtyard');
  const photo = scene.locator('img.vision-image');
  const original = await photo.evaluate((image: HTMLImageElement) => image.currentSrc);
  const bounds = (await slider.boundingBox())!;
  const y = bounds.y + bounds.height / 2;
  await page.mouse.move(bounds.x + bounds.width * .45, y);
  await page.mouse.down();
  await page.mouse.move(bounds.x + bounds.width * .27, y, { steps: 6 });
  await page.mouse.up();
  await expect(slider).toHaveAttribute('aria-valuetext', /2\d% original/);
  expect(await photo.evaluate((image: HTMLImageElement) => image.currentSrc)).toBe(original);
});

for (const isMobile of [false, true]) {
  test(`the ${isMobile ? 'mobile sheet' : 'desktop sidebar'} leaves the photograph room when closed`, async ({ browser, baseURL }) => {
    const context = await browser.newContext({ baseURL, reducedMotion: 'reduce',
      ...(isMobile ? devices['iPhone 15'] : { viewport: { width: 1440, height: 900 } }) });
    try {
      const page = await context.newPage();
      await page.goto('./#vision/protanopia');
      const open = page.getByRole('button', { name: 'Perspectives', exact: true });
      const explorePane = page.getByRole(isMobile ? 'dialog' : 'complementary', { name: 'Perspectives' });
      await expect(explorePane).toHaveCount(0);
      await open.click();
      await expect(explorePane).toBeVisible();
      await explorePane.getByRole('button', { name: 'Close perspective selector' }).click();
      await expect(open).toBeFocused();

      await page.goto('./#studio');
      await expect(page.locator('.topbar')).toContainText('Studio');
      const encoded = await page.evaluate(() => {
        const surface = document.createElement('canvas');
        surface.width = 960; surface.height = 540;
        surface.getContext('2d')!.fillRect(0, 0, 480, 270);
        return surface.toDataURL('image/png').split(',')[1];
      });
      await page.locator('input[type=file]').first().setInputFiles({ name: 'wide.png', mimeType: 'image/png', buffer: Buffer.from(encoded, 'base64') });
      const studioPane = page.getByRole(isMobile ? 'dialog' : 'complementary', { name: isMobile ? 'Studio perspectives' : 'Perspectives' });
      await expect(studioPane).toHaveCount(0);
      const picture = page.locator('.studio-picture');
      await expect.poll(async () => (await picture.boundingBox())?.width ?? 0).toBeGreaterThan(isMobile ? 380 : 1250);
      const bounds = (await picture.boundingBox())!;
      expect(bounds.width / bounds.height).toBeCloseTo(960 / 540, 1);
      await open.click();
      await expect(studioPane).toBeVisible();
      await studioPane.getByRole('button', { name: /Protanopia/ }).click();
      await studioPane.getByRole('button', { name: isMobile ? 'Back to photograph' : 'Close perspective selector' }).click();
      await expect(open).toBeFocused();
      expect((await picture.boundingBox())?.width).toBe(bounds.width);
      const divider = page.getByRole('slider', { name: 'Original and simulated comparison' });
      await divider.press('ArrowRight');
      await expect(divider).toHaveValue('51');
    } finally { await context.close(); }
  });
}
