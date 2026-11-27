import { expect, test } from '@playwright/test';
import { categories, perspectives } from '../src/library';

test('every selector thumbnail decodes, stays aligned and preserves the accessible row name', async ({ page }) => {
  await page.setViewportSize({ width: 1280, height: 800 });
  await page.goto('./#vision/typical');
  await page.getByRole('button', { name: 'Perspectives', exact: true }).click();
  const selector = page.getByRole('complementary', { name: 'Perspectives' });
  const bytes = new Set<string>();
  for (const category of categories) {
    await selector.getByRole('button', { name: category.name, exact: true }).click();
    const items = perspectives.filter(item => item.category === category.id);
    await expect(selector.locator('.perspective-row')).toHaveCount(items.length);
    for (const item of items) {
      const row = selector.getByRole('button', { name: `${item.name} ${item.trait}`, exact: true });
      const image = row.locator('img');
      await image.scrollIntoViewIfNeeded();
      const decoded = await image.evaluate(async element => {
        const image = element as HTMLImageElement;
        await image.decode();
        const canvas = document.createElement('canvas');
        canvas.width = canvas.height = 24;
        canvas.getContext('2d')!.drawImage(image, 0, 0, 24, 24);
        return { source: image.currentSrc, width: image.naturalWidth, height: image.naturalHeight, key: canvas.toDataURL() };
      });
      expect(decoded.source).toContain(`/media/perspectives/${item.id}.webp`);
      expect(decoded.width).toBe(decoded.height);
      expect(decoded.width).toBeGreaterThanOrEqual(144);
      expect(bytes.has(decoded.key)).toBe(false);
      bytes.add(decoded.key);
      await expect(image).toHaveCSS('width', '52px');
      await expect(image).toHaveAttribute('alt', '');
    }
  }
  expect(bytes.size).toBe(42);
});

test('eagle compares identical scene detail under two sampling limits and keeps the lab study optional', async ({ page }) => {
  await page.setViewportSize({ width: 1280, height: 800 });
  await page.goto('./#vision/eagle');
  const optics = page.locator('.eagle-detail canvas');
  const angle = page.getByRole('slider', { name: 'Assumed detail width' });
  await expect(optics.first()).toHaveAttribute('data-samples', '27');
  await expect(optics.last()).toHaveAttribute('data-samples', '118');
  const initial = await optics.evaluateAll(nodes => nodes.map(node => (node as HTMLCanvasElement).toDataURL()));
  expect(initial[0]).not.toBe(initial[1]);
  await angle.press('Home');
  await expect(optics.first()).toHaveAttribute('data-samples', '6');
  await expect(optics.last()).toHaveAttribute('data-samples', '26');
  const minimum = await optics.evaluateAll(nodes => nodes.map(node => (node as HTMLCanvasElement).toDataURL()));
  expect(initial[0]).not.toBe(minimum[0]);
  expect(initial[1]).not.toBe(minimum[1]);
  await angle.press('End');
  await expect(optics.first()).toHaveAttribute('data-samples', '96');
  await expect(optics.last()).toHaveAttribute('data-samples', '422');
  await page.getByRole('button', { name: 'Show original photograph' }).press('Enter');
  await expect(optics).toHaveCount(0);
  await page.getByRole('button', { name: 'Perspective information' }).click();
  const note = page.getByRole('dialog', { name: 'Wedge-tailed eagle' });
  const diagram = note.locator('.study-details').getByRole('img');
  await expect(diagram).toHaveCount(0);
  await note.getByText('Open the grating study', { exact: true }).click();
  await expect(diagram).toHaveAccessibleName(/132–143 cycles per degree/);
  await expect(note.getByRole('heading', { name: 'Selector photograph' })).toBeVisible();
});

test('honeybee switches between the actual paired captures and masks the UV exposure during comparison', async ({ page }) => {
  await page.goto('./#vision/honeybee');
  const layer = page.locator('[data-scene-illustration="bee"]');
  const uv = layer.locator('img');
  const adjustment = page.getByRole('slider', { name: 'Flower photograph' });
  await expect(uv).toHaveAttribute('src', /honeybee-uv-/);
  await uv.evaluate(image => (image as HTMLImageElement).decode());
  await adjustment.press('Home');
  await expect(uv).toHaveCount(0);
  await adjustment.press('End');
  await expect(uv).toBeVisible();
  await page.getByRole('button', { name: 'Swipe comparison' }).click();
  await page.getByRole('slider', { name: 'Original and illustrated comparison' }).fill('63');
  await expect(layer).toHaveCSS('clip-path', 'inset(0px 0px 0px 63%)');
  await page.getByRole('button', { name: 'Show original photograph' }).press('Enter');
  await expect(uv).toHaveCount(0);
});

test('portrait scene captions clear the title on compact screens', async ({ page }) => {
  for (const viewport of [{ width: 390, height: 664 }, { width: 320, height: 568 }]) {
    await page.setViewportSize(viewport);
    for (const id of ['cuttlefish', 'hummingbird', 'hammerhead']) {
      await page.goto(`./#vision/${id}`);
      const caption = page.locator('.cue-study figcaption');
      const trait = page.locator('.sim-trait');
      await expect(caption).toBeVisible();
      await page.evaluate(() => document.fonts.ready);
      const bounds = (await caption.boundingBox())!;
      expect(bounds.y + bounds.height).toBeLessThan((await trait.boundingBox())!.y);
      await expect(page.locator('.scene-adjustment input')).toBeVisible();
    }
  }
});
