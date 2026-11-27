import { expect, test } from '@playwright/test';

test('the creator profile is available after entry and restores keyboard focus', async ({ page }) => {
  await page.goto('./');
  const creator = page.getByRole('button', { name: 'by SATYEAH' });
  await expect(creator).toHaveCount(0);
  await page.goto('./#explore');
  await creator.click();
  const profile = page.getByRole('dialog', { name: 'SATYEAH.' });
  await expect(profile.getByText('Curiosity changes everything.')).toBeVisible();
  for (const [name, href] of [
    ['LinkedIn', 'https://www.linkedin.com/in/daddysatyeah'],
    ['GitHub', 'https://github.com/daddysatyeah'],
    ['Credly', 'https://www.credly.com/users/daddysatyeah'],
  ]) await expect(profile.getByRole('link', { name })).toHaveAttribute('href', href);
  await expect(profile.getByRole('link')).toHaveCount(3);
  await page.keyboard.press('Escape');
  await expect(profile).toHaveCount(0);
  await expect(creator).toBeFocused();
});

test('colour blindness shares one scene and keeps three independently selectable routes', async ({ page }) => {
  await page.goto('./#vision/protanopia');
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
