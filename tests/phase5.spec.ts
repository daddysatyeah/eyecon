import { devices, expect, test } from '@playwright/test';

test.use({ launchOptions: { args: ['--use-fake-device-for-media-stream', '--use-fake-ui-for-media-stream',
  ...(process.env.EYECON_HARDWARE ? ['--use-angle=d3d11', '--enable-gpu', '--ignore-gpu-blocklist'] : ['--use-angle=swiftshader', '--enable-unsafe-swiftshader'])] } });

test('direct destinations, browser history and the keyboard skip control retain their routes', async ({ page }) => {
  await page.goto('./');
  const homeHeading = page.locator('main h1');
  await expect(homeHeading).toBeVisible();
  await page.keyboard.press('Tab');
  await expect(page.getByRole('link', { name: 'Skip to content' })).toBeFocused();
  await page.keyboard.press('Enter');
  await expect(homeHeading).toBeFocused();
  expect(new URL(page.url()).hash).toBe('');
  await page.goto('./#explore');
  const dock = page.getByRole('navigation', { name: 'Main navigation' });
  for (const [label, hash] of [['Live', '#live'], ['Studio', '#studio'], ['Beyond Sight', '#beyond-sight']] as const) {
    await dock.getByRole('button', { name: label, exact: true }).click();
    await expect(dock.getByRole('button', { name: label, exact: true })).toHaveAttribute('aria-current', 'page');
    expect(new URL(page.url()).hash).toBe(hash);
    await expect(page.locator('main h1')).toBeVisible();
  }
  await page.goBack();
  await expect(page.getByRole('button', { name: 'Choose photograph' })).toBeVisible();
  await page.goForward();
  await expect(page.getByRole('button', { name: 'Start experience' })).toBeVisible();
  await page.reload();
  await expect(page.getByRole('button', { name: 'Start experience' })).toBeVisible();
  await expect(page.getByRole('button', { name: 'Pause sound' })).toHaveCount(0);
});

test('a missing experience bundle has recovery and leaves other destinations usable', async ({ page }) => {
  await page.route(url => /\/Studio(?:[-.]|\.tsx)/.test(url.pathname), route => route.abort());
  await page.goto('./#studio');
  await expect(page.getByRole('heading', { name: 'This experience could not open.' })).toBeVisible();
  await expect(page.getByRole('button', { name: 'Reload EYECON' })).toBeVisible();
  await page.getByRole('navigation', { name: 'Main navigation' }).getByRole('button', { name: 'Explore' }).click();
  await expect(page.getByRole('heading', { name: /Choose a perspective/ })).toBeVisible();
});

test.describe('short touch layouts', () => {
  const { userAgent, deviceScaleFactor, hasTouch, isMobile } = devices['iPhone 15'];
  test.use({ userAgent, deviceScaleFactor, hasTouch, isMobile, reducedMotion: 'reduce' });

  test('compact and landscape listening controls remain above the dock and tappable', async ({ page }) => {
    await page.setViewportSize({ width: 320, height: 568 });
    await page.goto('./#beyond-sight/forest');
    const choose = page.getByRole('button', { name: 'Choose environment' });
    await expect(choose).toBeInViewport({ ratio: 1 });
    await choose.tap({ trial: true });
    await page.setViewportSize({ width: 852, height: 393 });
    await choose.tap();
    const chooser = page.getByRole('dialog', { name: 'Choose an environment' });
    await chooser.getByRole('button', { name: /Indian Monsoon/ }).tap();
    await expect(page).toHaveURL(/#beyond-sight\/monsoon$/);
    await page.getByRole('button', { name: 'Start experience' }).tap();
    await page.getByRole('button', { name: 'Guided', exact: true }).tap();
    const toolbar = await page.locator('.sound-toolbar').boundingBox();
    const dock = await page.locator('.dock').boundingBox();
    expect(toolbar!.y + toolbar!.height).toBeLessThanOrEqual(dock!.y);
    await page.getByRole('button', { name: 'Mute audio' }).tap();
    await expect(page.getByRole('button', { name: 'Unmute audio' })).toBeVisible();
  });

  test('landscape Studio keeps photo and export controls in view', async ({ page, request }) => {
    await page.setViewportSize({ width: 852, height: 393 });
    await page.goto('./#studio');
    const sample = await request.get('./media/central-lines-1280.webp');
    expect(sample.ok()).toBe(true);
    await page.locator('input[type=file]').first().setInputFiles({
      name: 'Licensed audit photograph.webp', mimeType: 'image/webp', buffer: await sample.body(),
    });
    await expect(page.locator('.studio-picture canvas')).toBeInViewport({ ratio: 1 });
    const exportButton = page.getByRole('button', { name: 'Export or share' });
    const dock = await page.locator('.dock').boundingBox();
    const control = await exportButton.boundingBox();
    expect(control!.y + control!.height).toBeLessThan(dock!.y);
    await page.getByRole('button', { name: 'Perspectives', exact: true }).tap();
    await expect(page.getByRole('dialog', { name: 'Studio perspectives' })).toBeVisible();
    await page.getByRole('button', { name: 'Back to photograph' }).tap();
    await exportButton.tap();
    await expect(page.getByRole('dialog', { name: 'Export photograph' })).toBeVisible();
  });
});

test('Studio replacement and route exit release all personal photo and export URLs', async ({ page }) => {
  await page.addInitScript(() => {
    const resources = new Set<string>();
    Object.defineProperty(window, 'studioUrls', { value: resources });
    const create = URL.createObjectURL;
    const revoke = URL.revokeObjectURL;
    URL.createObjectURL = blob => { const url = create(blob); resources.add(url); return url; };
    URL.revokeObjectURL = url => { resources.delete(url); revoke(url); };
  });
  const destinations = new Set<string>();
  page.on('request', request => { if (request.url().startsWith('http')) destinations.add(new URL(request.url()).origin); });
  await page.goto('./#studio');
  const liveUrls = () => page.evaluate(() => (window as unknown as { studioUrls: Set<string> }).studioUrls.size);
  for (const [width, height, format] of [[640, 380, 'png'], [480, 640, 'jpeg'], [360, 510, 'webp']] as const) {
    const base64 = await page.evaluate(({ width, height, format }) => {
      const canvas = document.createElement('canvas');
      canvas.width = width; canvas.height = height;
      const paint = canvas.getContext('2d')!;
      paint.fillStyle = '#537a36'; paint.fillRect(0, 0, width, height);
      return canvas.toDataURL(`image/${format}`).split(',')[1];
    }, { width, height, format });
    await page.locator('input[type=file]').first().setInputFiles({ name: `fixture.${format}`, mimeType: `image/${format}`, buffer: Buffer.from(base64, 'base64') });
    await expect(page.locator('.studio-title')).toContainText(`${width} × ${height}`);
    await expect.poll(liveUrls).toBe(1);
    await page.getByRole('button', { name: 'Export or share' }).click();
    const modal = page.getByRole('dialog', { name: 'Export photograph' });
    const labelledJpeg = format === 'jpeg';
    if (labelledJpeg) {
      await modal.getByLabel('Format').selectOption('jpeg');
      await modal.getByLabel('Composition').selectOption('labelled');
    }
    await modal.getByRole('button', { name: 'Prepare file' }).click();
    const download = modal.getByRole('link', { name: 'Download file' });
    await expect(download).toBeVisible();
    await expect.poll(liveUrls).toBe(2);
    const decoded = await download.evaluate(async target => {
      const blob = await (await fetch((target as HTMLAnchorElement).href)).blob();
      const image = await createImageBitmap(blob);
      const canvas = document.createElement('canvas');
      canvas.width = canvas.height = 1;
      const paint = canvas.getContext('2d')!;
      paint.drawImage(image, Math.floor(image.width / 3), Math.floor(image.height / 3), 1, 1, 0, 0, 1, 1);
      const record = { width: image.width, height: image.height, type: blob.type, rgba: [...paint.getImageData(0, 0, 1, 1).data] };
      image.close();
      return record;
    });
    expect(decoded.width).toBe(labelledJpeg ? width * 2 : width);
    expect(decoded.height).toBe(labelledJpeg ? height + Math.max(20, Math.round(height * .075)) : height);
    expect(decoded.type).toBe(labelledJpeg ? 'image/jpeg' : 'image/png');
    expect(decoded.rgba.map((value, index) => Math.abs(value - [83, 122, 54, 255][index])).every(delta => delta <= 5)).toBe(true);
    await modal.getByRole('button', { name: 'Close dialog' }).click();
    await expect.poll(liveUrls).toBe(1);
  }
  await page.getByRole('navigation', { name: 'Main navigation' }).getByRole('button', { name: 'Explore' }).click();
  await expect.poll(liveUrls).toBe(0);
  await page.goBack();
  await expect(page.getByRole('button', { name: 'Choose photograph' })).toBeVisible();
  expect([...destinations]).toEqual([new URL(page.url()).origin]);
});

test.describe('mobile camera perspective coverage', () => {
  const { viewport, userAgent, deviceScaleFactor, hasTouch, isMobile } = devices['iPhone 15'];
  test.use({ viewport, userAgent, deviceScaleFactor, hasTouch, isMobile, permissions: ['camera'], reducedMotion: 'reduce' });

  test('every enabled Live perspective renders with science notes and the same camera', async ({ page }) => {
    test.setTimeout(60_000);
    const errors: string[] = [];
    page.on('pageerror', error => errors.push(error.message));
    await page.goto('./#live');
    await page.getByRole('button', { name: 'Start camera' }).tap();
    await expect(page.locator('.local-camera-stage')).toHaveAttribute('data-engine', 'WebGL2');
    for (const name of ['Typical vision', 'Protanopia', 'Tritanopia', 'Complete achromatopsia', 'Domestic dog', 'Cataracts', 'Astigmatism', 'Glaucoma']) {
      await page.locator('.live-model button').first().tap();
      const picker = page.getByRole('dialog', { name: 'Camera perspectives' });
      await expect(picker.locator('.perspective-row')).toHaveCount(8);
      await picker.locator('.perspective-row').filter({ has: page.getByText(name, { exact: true }) }).tap();
      if (name === 'Astigmatism') {
        await picker.getByRole('slider').focus();
        await page.keyboard.press('End');
        await expect(picker.getByRole('slider')).toHaveValue('180');
      }
      await picker.getByRole('button', { name: 'Back to camera' }).tap();
      await expect(page.locator('.live-model')).toContainText(name);
      await page.getByRole('button', { name: 'Perspective information' }).tap();
      const dialog = page.getByRole('dialog', { name });
      await expect(dialog.getByRole('link', { name: 'Open in Explore' })).toBeVisible();
      await dialog.getByRole('button', { name: 'Close dialog' }).tap();
    }
    await expect(page.getByLabel('Measured rendering rate')).toHaveText(/\d+ rendered FPS/);
    expect(errors).toEqual([]);
  });
});
