import { expect, test } from '@playwright/test';
import { categories, perspectives } from '../src/library';

test('Studio routes all 42 compatibility entries and preserves a 12 MP native export', async ({ page }) => {
  test.setTimeout(90_000);
  await page.setViewportSize({ width: 1320, height: 820 });
  await page.addInitScript(() => {
    const probe: { payload?: ShareData } = {};
    Object.defineProperty(window, 'shareProbe', { value: probe });
    Object.defineProperty(navigator, 'canShare', { value: (data: ShareData) => data.files?.length === 1 });
    Object.defineProperty(navigator, 'share', { value: async (data: ShareData) => { probe.payload = data; } });
  });
  await page.goto('./#studio');
  await page.locator('.studio-scene').evaluate(async scene => {
    const canvas = document.createElement('canvas');
    canvas.width = 4032; canvas.height = 3024;
    const paint = canvas.getContext('2d')!;
    paint.fillStyle = '#ca4242'; paint.fillRect(0, 0, 2016, 3024);
    paint.fillStyle = '#388137'; paint.fillRect(2016, 0, 2016, 3024);
    const bitmap = await new Promise<Blob>(resolve => canvas.toBlob(blob => resolve(blob!), 'image/png'));
    const transfer = new DataTransfer();
    transfer.items.add(new File([bitmap], 'large photo.png', { type: 'image/png' }));
    scene.dispatchEvent(new DragEvent('drop', { bubbles: true, cancelable: true, dataTransfer: transfer }));
  });
  await expect(page.locator('.studio-title')).toContainText('4032 × 3024');
  await expect(page.locator('.studio-picture')).toHaveAttribute('data-engine', 'WebGL2');

  const exportButton = page.getByRole('button', { name: 'Export or share' });
  const catalogue = page.locator('.studio-selector');
  await page.getByRole('button', { name: 'Perspectives', exact: true }).click();
  const statuses: Record<string, number> = {};
  for (const category of categories) {
    await catalogue.getByRole('button', { name: category.name, exact: true }).click();
    const entries = perspectives.filter(item => item.category === category.id);
    await expect(catalogue.locator('.perspective-row')).toHaveCount(entries.length);
    for (const item of entries) {
      const row = catalogue.locator('.perspective-row').filter({ has: page.getByText(item.name, { exact: true }) });
      await row.click();
      await expect(row).toHaveAttribute('aria-current', 'true');
      const status = await row.locator('.compatibility-state').textContent() ?? '';
      statuses[status] = (statuses[status] ?? 0) + 1;
      if (status === 'Supported' || status === 'Illustrative on personal images') {
        await expect(exportButton).toBeEnabled();
        await expect(catalogue.getByRole('link', { name: 'Open in Explore' })).toHaveCount(0);
      } else {
        await expect(exportButton).toBeDisabled();
        await expect(catalogue.getByRole('link', { name: 'Open in Explore' })).toHaveAttribute('href', `#vision/${item.id}`);
      }
    }
  }
  expect(statuses).toEqual({ 'Supported': 5, 'Illustrative on personal images': 6,
    'Requires registered depth': 2, 'Requires specialized imagery': 7, 'Explore demonstration': 22 });
  await catalogue.getByRole('button', { name: 'Humans', exact: true }).click();
  await catalogue.getByRole('button', { name: /Protanopia/ }).click();
  await exportButton.click();
  const modal = page.getByRole('dialog', { name: 'Export photograph' });
  await modal.getByRole('button', { name: 'Prepare file' }).click();
  await expect(modal.getByRole('status')).toHaveText('Output · 4032 × 3024', { timeout: 25_000 });
  await modal.getByRole('button', { name: 'Share file' }).click();
  const output = await page.evaluate(async () => {
    const probe = (window as unknown as { shareProbe: { payload: ShareData } }).shareProbe;
    const file = probe.payload.files![0];
    const bitmap = await createImageBitmap(file);
    const dimensions = { width: bitmap.width, height: bitmap.height, type: file.type, name: file.name };
    bitmap.close();
    return dimensions;
  });
  expect(output).toEqual({ width: 4032, height: 3024, type: 'image/png', name: 'eyecon-protanopia.png' });
  console.log('Studio compatibility counts and high-resolution file handoff:', JSON.stringify({ statuses, output }));
});
