import { devices, expect, test, type Page } from '@playwright/test';

test.use({ launchOptions: { args: [
  ...(process.env.EYECON_HARDWARE ? ['--use-angle=d3d11', '--enable-gpu', '--ignore-gpu-blocklist'] : ['--use-angle=swiftshader', '--enable-unsafe-swiftshader']),
  '--use-fake-device-for-media-stream', '--use-fake-ui-for-media-stream',
] } });

async function imageBytes(page: Page, width: number, height: number, mime = 'image/png') {
  const base64 = await page.evaluate(({ width, height, mime }) => {
    const canvas = document.createElement('canvas');
    canvas.width = width; canvas.height = height;
    const context = canvas.getContext('2d')!;
    context.fillStyle = '#c03939'; context.fillRect(0, 0, width / 2, height);
    context.fillStyle = '#35a061'; context.fillRect(width / 2, 0, width / 2, height);
    return canvas.toDataURL(mime).split(',')[1];
  }, { width, height, mime });
  return Buffer.from(base64, 'base64');
}

test('desktop Live has local connection guidance and never opens a desktop camera', async ({ page }) => {
  await page.addInitScript(() => {
    if (!navigator.mediaDevices) return;
    navigator.mediaDevices.getUserMedia = () => { throw new Error('Desktop camera requested'); };
  });
  const errors: string[] = [];
  page.on('pageerror', error => errors.push(error.message));
  await page.goto('./#live');
  await expect(page.getByRole('heading', { name: 'Live Vision.' })).toBeVisible();
  await expect(page.getByRole('heading', { name: 'Local preview' })).toBeVisible();
  await expect(page.getByRole('button', { name: 'Start camera' })).toHaveCount(0);
  await expect(page.getByRole('img', { name: 'QR code for the mobile Live Vision link' })).toHaveCount(0);
  expect(errors).toEqual([]);
});

test.describe('camera input on a phone-sized viewport', () => {
  const { viewport, userAgent, deviceScaleFactor, hasTouch, isMobile } = devices['iPhone 13'];
  test.use({ viewport, userAgent, deviceScaleFactor, hasTouch, isMobile, permissions: ['camera'], reducedMotion: 'reduce' });

  test('Live starts only on request, renders measured frames, switches cameras and sends an original to Studio', async ({ page }) => {
    await page.addInitScript(() => {
      const state: { constraints: MediaStreamConstraints[]; streams: MediaStream[] } = { constraints: [], streams: [] };
      Object.defineProperty(window, 'cameraProbe', { value: state });
      const original = navigator.mediaDevices.getUserMedia.bind(navigator.mediaDevices);
      navigator.mediaDevices.getUserMedia = async options => {
        state.constraints.push(options!);
        const result = await original(options);
        state.streams.push(result);
        return result;
      };
    });
    const calls = () => page.evaluate(() => (window as unknown as { cameraProbe: { constraints: MediaStreamConstraints[] } }).cameraProbe.constraints);
    await page.goto('./#live');
    await expect(page.getByRole('button', { name: 'Start camera' })).toBeVisible();
    expect(await calls()).toHaveLength(0);
    await page.getByRole('button', { name: 'Start camera' }).tap();
    await expect(page.locator('.local-camera-stage')).toHaveAttribute('data-engine', 'WebGL2');
    await expect(page.getByLabel('Measured rendering rate')).toContainText(/\d+ rendered FPS/);
    console.log('Fake phone stream WebGL2 cadence:', await page.getByLabel('Measured rendering rate').textContent());
    await page.getByRole('button', { name: 'Typical vision' }).tap();
    await page.getByRole('button', { name: /Protanopia/ }).tap();
    await page.getByRole('button', { name: 'Back to camera' }).tap();
    await page.getByRole('button', { name: 'Swipe comparison' }).tap();
    await expect(page.getByRole('slider', { name: 'Original and simulated comparison' })).toBeVisible();
    await page.getByRole('button', { name: 'Switch camera' }).tap();
    await expect.poll(async () => (await calls()).length).toBe(2);
    const requests = await calls();
    expect(requests.every(options => options.audio === false)).toBe(true);
    expect(requests[1].video).toMatchObject({ facingMode: { ideal: 'user' } });
    await page.getByRole('button', { name: 'Capture original and open in Studio' }).tap();
    await expect(page).toHaveURL(/#studio$/);
    await expect(page.locator('.studio-title')).toContainText('Camera capture.png');
    await expect.poll(() => page.evaluate(() => (window as unknown as { cameraProbe: { streams: MediaStream[] } }).cameraProbe.streams
      .flatMap(stream => stream.getTracks().map(track => track.readyState)))).toEqual(['ended', 'ended']);
  });

  test('permission denial offers recovery and leaves comparison controls absent', async ({ page }) => {
    await page.addInitScript(() => { navigator.mediaDevices.getUserMedia = async () => { throw new DOMException('Denied', 'NotAllowedError'); }; });
    await page.goto('./#live');
    await page.getByRole('button', { name: 'Start camera' }).tap();
    await expect(page.getByRole('alert')).toContainText('Allow Camera for EYECON');
    await expect(page.getByRole('button', { name: 'Try camera again' })).toBeVisible();
    await expect(page.locator('.local-camera-stage canvas')).toHaveCount(0);
  });

  test('Canvas camera fallback still renders and releases its frame scheduler on backgrounding', async ({ page }) => {
    await page.addInitScript(() => {
      const original = HTMLCanvasElement.prototype.getContext;
      Object.defineProperty(HTMLCanvasElement.prototype, 'getContext', {
        value(this: HTMLCanvasElement, mode: string, ...args: unknown[]) {
          return mode === 'webgl2' ? null : Reflect.apply(original, this, [mode, ...args]);
        },
      });
    });
    await page.goto('./#live');
    await page.getByRole('button', { name: 'Start camera' }).tap();
    await expect(page.locator('.local-camera-stage')).toHaveAttribute('data-engine', 'Canvas 2D');
    console.log('Fake phone stream Canvas cadence:', await page.getByLabel('Measured rendering rate').textContent());
    await page.evaluate(() => {
      Object.defineProperty(document, 'hidden', { configurable: true, value: true });
      document.dispatchEvent(new Event('visibilitychange'));
    });
    await expect(page.getByRole('button', { name: 'Resume camera' })).toBeVisible();
    await expect(page.locator('.local-camera-stage canvas')).toHaveCount(0);
    await expect.poll(() => page.locator('video').evaluate(video => (video as HTMLVideoElement).srcObject)).toBeNull();
  });

  test('sustained slow delivery lowers automatic resolution and explicit targets reset the scale', async ({ page }) => {
    await page.addInitScript(() => {
      const original = HTMLVideoElement.prototype.requestVideoFrameCallback;
      HTMLVideoElement.prototype.requestVideoFrameCallback = function(callback) {
        // Exercise the actual renderer on repeatable, sparse input timestamps.
        return original.call(this, (now, frame) => callback(now, { ...frame, mediaTime: Math.floor(frame.mediaTime * 6) / 6 }));
      };
      const settings = MediaStreamTrack.prototype.getSettings;
      MediaStreamTrack.prototype.getSettings = function() { return { ...settings.call(this), frameRate: 30 }; };
      const sizes: number[] = [];
      Object.defineProperty(window, 'constraintWidths', { value: sizes });
      const apply = MediaStreamTrack.prototype.applyConstraints;
      MediaStreamTrack.prototype.applyConstraints = function(constraints) {
        const width = constraints?.width;
        if (width && typeof width === 'object' && width.ideal) sizes.push(width.ideal);
        return apply.call(this, constraints);
      };
    });
    await page.goto('./#live');
    await page.getByRole('button', { name: 'Start camera' }).tap();
    const canvas = page.locator('.local-camera-stage canvas');
    const edge = () => canvas.evaluate(element => Math.max((element as HTMLCanvasElement).width, (element as HTMLCanvasElement).height));
    await expect.poll(edge).toBe(1280);
    let automatic = 0;
    await expect.poll(async () => {
      automatic = await edge();
      return automatic >= 560 && automatic < 1100;
    }).toBe(true);
    await expect(page.getByLabel('Measured rendering rate')).toHaveText(/[3-8] rendered FPS/);
    expect(await page.evaluate(() => (window as unknown as { constraintWidths: number[] }).constraintWidths)).toContain(960);
    await page.getByRole('button', { name: 'Camera quality' }).tap();
    await page.getByLabel('Resolution target').selectOption('1080');
    await page.getByLabel('Frame rate target').selectOption('30');
    await expect.poll(edge).toBe(1920);
    await expect(page.getByRole('dialog')).toContainText(/1920 rendered/);
    console.log('Throttled fixture automatic render edge:', automatic, 'px; manual render edge:', await edge(), 'px');
  });

  for (const [mode, engine] of [['1', 'WebGL2'], ['canvas', 'Canvas 2D']] as const) {
    test(`sparse video callbacks recover on ${engine} and a stopped media clock reports zero`, async ({ page }) => {
      await page.addInitScript(() => {
        const request = HTMLVideoElement.prototype.requestVideoFrameCallback;
        const cancel = HTMLVideoElement.prototype.cancelVideoFrameCallback;
        const pending = new Map<number, number>();
        let next = 0;
        let last = -Infinity;
        let frozen = false;
        const currentTime = Object.getOwnPropertyDescriptor(HTMLMediaElement.prototype, 'currentTime')!;
        let frozenTime = 0;
        Object.defineProperty(HTMLMediaElement.prototype, 'currentTime', { ...currentTime,
          get() { return frozen ? frozenTime : currentTime.get!.call(this); } });
        const quality = HTMLVideoElement.prototype.getVideoPlaybackQuality;
        HTMLVideoElement.prototype.getVideoPlaybackQuality = function() {
          return frozen ? { totalVideoFrames: 0 } as VideoPlaybackQuality : quality.call(this);
        };
        Object.defineProperty(window, 'freezeCameraClock', { value: () => {
          frozenTime = document.querySelector('video')!.currentTime;
          frozen = true;
        } });
        HTMLVideoElement.prototype.requestVideoFrameCallback = function(callback) {
          const id = ++next;
          const deliver: VideoFrameRequestCallback = (now, frame) => {
            if (frozen || now - last < 950) pending.set(id, request.call(this, deliver));
            else { pending.delete(id); last = now; callback(now, frame); }
          };
          pending.set(id, request.call(this, deliver));
          return id;
        };
        HTMLVideoElement.prototype.cancelVideoFrameCallback = function(id) {
          const native = pending.get(id);
          if (native != null) cancel.call(this, native);
          pending.delete(id);
        };
      });
      await page.goto(`./?camera-check=${mode}#live`);
      await page.getByRole('button', { name: 'Start camera' }).tap();
      const cadence = page.getByLabel('Measured rendering rate');
      await expect(page.locator('.local-camera-stage')).toHaveAttribute('data-engine', engine);
      await expect.poll(async () => parseInt(await cadence.innerText(), 10)).toBeGreaterThan(10);
      console.log(`${engine} with sparse callbacks:`, await cadence.innerText());
      await page.getByRole('button', { name: 'Camera quality' }).tap();
      await expect(page.getByRole('dialog')).toContainText(/playback counter|media clock/);
      await page.evaluate(() => (window as unknown as { freezeCameraClock: () => void }).freezeCameraClock());
      await expect(cadence).toHaveText('0 rendered FPS');
    });
  }

  test('landscape Live keeps an accessible exit and viewport fallback without a fullscreen API', async ({ page }) => {
    await page.setViewportSize({ width: 844, height: 390 });
    await page.addInitScript(() => Object.defineProperty(document, 'fullscreenEnabled', { value: false }));
    await page.goto('./#live');
    await page.locator('.live-camera').getByRole('button', { name: 'Enter fullscreen' }).focus();
    await page.keyboard.press('Enter');
    await expect(page.getByText('Browser fullscreen is unavailable. The camera fills the browser viewport.')).toBeVisible();
    await page.getByRole('button', { name: 'Exit Live Vision' }).tap();
    await expect(page).toHaveURL(/#explore$/);
  });
});

test('Studio keeps native export dimensions, supports both comparisons and exposes every catalogue state', async ({ page }) => {
  await page.setViewportSize({ width: 1280, height: 820 });
  await page.goto('./#studio');
  const input = page.locator('input[type=file]').first();
  await input.setInputFiles({ name: 'reference.png', mimeType: 'image/png', buffer: await imageBytes(page, 641, 359) });
  await expect(page.locator('.studio-title')).toContainText('641 × 359');
  const catalogue = page.locator('.studio-selector');
  await page.getByRole('button', { name: 'Perspectives', exact: true }).click();
  await catalogue.getByRole('button', { name: /Protanopia/ }).click();
  await expect(page.getByRole('slider', { name: 'Original and simulated comparison' })).toBeVisible();
  await page.getByRole('button', { name: 'Side-by-side comparison' }).click();
  await expect(page.locator('.studio-side-labels')).toContainText('Simulated');
  await page.getByRole('button', { name: 'Export or share' }).click();
  const modal = page.getByRole('dialog', { name: 'Export photograph' });
  await modal.getByRole('button', { name: 'Prepare file' }).click();
  await expect(modal.getByRole('status')).toContainText('641 × 359');
  await modal.getByLabel('Composition').selectOption('labelled');
  await modal.getByLabel('Format').selectOption('jpeg');
  await modal.getByRole('button', { name: 'Prepare file' }).click();
  await expect(modal.getByRole('status')).toContainText('1282 × 386');
  const download = page.waitForEvent('download');
  await modal.getByRole('link', { name: 'Download file' }).click();
  expect((await download).suggestedFilename()).toBe('eyecon-protanopia.jpg');
  await modal.getByRole('button', { name: 'Close dialog' }).click();
  const tabs = catalogue.getByRole('group', { name: 'Studio categories' });
  for (const [name, count] of [['Humans', 12], ['Animals', 10], ['Birds', 10], ['Fish', 10]] as const) {
    await tabs.getByRole('button', { name }).click();
    await expect(catalogue.locator('.perspective-row')).toHaveCount(count);
  }
  await tabs.getByRole('button', { name: 'Humans' }).click();
  await catalogue.getByRole('button', { name: /Myopia.*registered depth/i }).click();
  await expect(catalogue.getByRole('link', { name: 'Open in Explore' })).toHaveAttribute('href', '#vision/myopia');
  await expect(page.getByRole('button', { name: 'Export or share' })).toBeDisabled();
  await tabs.getByRole('button', { name: 'Animals' }).click();
  await catalogue.getByRole('button', { name: /Western honeybee.*specialized imagery/i }).click();
  await expect(catalogue.getByRole('link', { name: 'Open in Explore' })).toHaveAttribute('href', '#vision/honeybee');
  await page.getByRole('button', { name: 'Remove photograph' }).click();
  await expect(page.getByRole('button', { name: 'Choose photograph' })).toBeVisible();
  await expect(page.locator('.studio-picture canvas')).toHaveCount(0);
});

test('Studio decodes EXIF orientation and preserves an existing image after a corrupt import', async ({ page }) => {
  await page.goto('./#studio');
  const jpeg = await imageBytes(page, 120, 50, 'image/jpeg');
  const exif = Buffer.from('ffe1002245786966000049492a0008000000010012010300010000000600000000000000', 'hex');
  const rotation = Buffer.concat([jpeg.subarray(0, 2), exif, jpeg.subarray(2)]);
  const input = page.locator('input[type=file]').first();
  await input.setInputFiles({ name: 'rotation.jpg', mimeType: 'image/jpeg', buffer: rotation });
  await expect(page.locator('.studio-title')).toContainText('50 × 120');
  await input.setInputFiles({ name: 'broken.heic', mimeType: 'image/heic', buffer: Buffer.from('not an image') });
  await expect(page.getByRole('alert')).toContainText('HEIC or HEIF photograph could not be opened');
  await expect(page.locator('.studio-title')).toContainText('rotation.jpg');
});

test('Studio exports a decodable capped two-panel PNG on Canvas and offers a share fallback', async ({ page }) => {
  await page.addInitScript(() => {
    const original = HTMLCanvasElement.prototype.getContext;
    Object.defineProperty(HTMLCanvasElement.prototype, 'getContext', {
      value(this: HTMLCanvasElement, mode: string, ...args: unknown[]) {
        return mode === 'webgl2' ? null : Reflect.apply(original, this, [mode, ...args]);
      },
    });
    Object.defineProperty(navigator, 'canShare', { value: () => false });
  });
  await page.setViewportSize({ width: 1360, height: 820 });
  await page.goto('./#studio');
  await page.locator('input[type=file]').first().setInputFiles({ name: 'large.png', mimeType: 'image/png',
    buffer: await imageBytes(page, 4033, 3025) });
  await expect(page.locator('.studio-title')).toContainText('4033 × 3025');
  await expect(page.locator('.studio-picture')).toHaveAttribute('data-engine', 'Canvas 2D');
  await page.getByRole('button', { name: 'Perspectives', exact: true }).click();
  await page.locator('.studio-selector').getByRole('button', { name: /Protanopia/ }).click();
  await page.getByRole('button', { name: 'Export or share' }).click();
  const modal = page.getByRole('dialog', { name: 'Export photograph' });
  await modal.getByLabel('Composition').selectOption('side');
  await modal.getByRole('button', { name: 'Prepare file' }).click();
  await expect(modal.getByRole('status')).toContainText('reduced to fit this renderer');
  const file = modal.getByRole('link', { name: 'Download file' });
  const result = await file.evaluate(async link => {
    const blob = await (await fetch((link as HTMLAnchorElement).href)).blob();
    const photo = await createImageBitmap(blob);
    const canvas = document.createElement('canvas');
    const context = canvas.getContext('2d')!;
    canvas.width = photo.width; canvas.height = photo.height;
    context.drawImage(photo, 0, 0);
    const point = (fraction: number) => [...context.getImageData(Math.floor(photo.width * fraction), Math.floor(photo.height / 2), 1, 1).data];
    const result = { width: photo.width, height: photo.height, original: point(.125), changed: point(.625), type: blob.type };
    photo.close();
    return result;
  });
  expect(result.width * result.height).toBeLessThanOrEqual(4_500_000);
  expect(result.width).toBeGreaterThan(2000);
  expect(result.original).toEqual([192, 57, 57, 255]);
  expect(result.changed).not.toEqual(result.original);
  expect(result.type).toBe('image/png');
  console.log('Decoded Canvas comparison export:', JSON.stringify(result));
  await modal.getByRole('button', { name: 'Share file' }).click();
  await expect(modal.getByText('Direct file sharing is unavailable. Download the file to share it.')).toBeVisible();
  const url = await file.getAttribute('href');
  await modal.getByRole('button', { name: 'Close dialog' }).click();
  expect(await page.evaluate(async url => fetch(url!).then(() => false, () => true), url)).toBe(true);
});

test('Beyond Sight loads eight real environments on demand and releases audio on exit', async ({ page }) => {
  await page.addInitScript(() => {
    const probe: { media: HTMLMediaElement[]; contexts: AudioContext[]; panners: PannerNode[] } = { media: [], contexts: [], panners: [] };
    Object.defineProperty(window, 'soundProbe', { value: probe });
    const source = AudioContext.prototype.createMediaElementSource;
    AudioContext.prototype.createMediaElementSource = function(media) {
      probe.media.push(media); probe.contexts.push(this);
      return source.call(this, media);
    };
    window.PannerNode = class extends PannerNode {
      constructor(context: BaseAudioContext, options?: PannerOptions) { super(context, options); probe.panners.push(this); }
    };
  });
  await page.goto('./#beyond-sight');
  await expect(page.getByRole('button', { name: 'Start experience' })).toBeVisible();
  const count = () => page.evaluate(() => (window as unknown as { soundProbe: { media: HTMLMediaElement[] } }).soundProbe.media.length);
  expect(await count()).toBe(0);
  await page.getByRole('button', { name: 'Start experience' }).click();
  await expect(page.getByRole('button', { name: 'Pause sound' })).toBeVisible();
  await expect.poll(() => page.evaluate(() => (window as unknown as { soundProbe: { media: HTMLMediaElement[] } }).soundProbe.media[0]?.currentTime ?? 0)).toBeGreaterThan(0);
  await page.evaluate(() => {
    (window as unknown as { soundProbe: { media: HTMLMediaElement[] } }).soundProbe.media[0].currentTime = 12;
  });
  await expect.poll(() => page.evaluate(() => (window as unknown as { soundProbe: { panners: PannerNode[] } }).soundProbe.panners[0]?.panningModel)).toBe('HRTF');
  await page.getByRole('button', { name: 'Show sound sources' }).click();
  await expect(page.locator('.sound-map-source--active')).toHaveText('Passing crowd');
  await page.getByRole('slider', { name: 'Master volume' }).focus();
  await page.keyboard.press('End');
  await expect(page.getByRole('slider', { name: 'Master volume' })).toHaveValue('1');
  await page.getByRole('button', { name: 'Guided', exact: true }).click();
  await expect(page.locator('.sound-guidance')).toBeVisible();
  await page.getByRole('button', { name: 'Pure immersion', exact: true }).click();
  await expect(page.locator('.sound-guidance')).toHaveCount(0);
  await page.getByRole('button', { name: 'Mute audio' }).click();
  await expect(page.getByRole('button', { name: 'Unmute audio' })).toBeVisible();
  for (const name of ['Rural Indian Village', 'Deep Forest', 'Ocean Shore', 'Indian Railway Station', 'Indian Monsoon', 'Indian City', 'Midnight Silence']) {
    await page.getByRole('button', { name: 'Choose environment' }).click();
    const chooser = page.getByRole('dialog', { name: 'Choose an environment' });
    await expect(chooser.locator('.perspective-row')).toHaveCount(8);
    await chooser.getByRole('button', { name: new RegExp(name) }).click();
    await expect(page.getByRole('heading', { name, exact: true })).toBeVisible();
    await expect.poll(() => page.evaluate(() => {
      const media = (window as unknown as { soundProbe: { media: HTMLMediaElement[] } }).soundProbe.media.at(-1);
      return Boolean(media && !media.paused && media.currentTime > 0);
    })).toBe(true);
  }
  expect(await count()).toBe(8);
  await page.getByRole('button', { name: 'Pause sound' }).click();
  await expect(page.getByRole('button', { name: 'Play sound' })).toBeVisible();
  await page.getByRole('button', { name: 'Play sound' }).click();
  await expect(page.getByRole('button', { name: 'Pause sound' })).toBeVisible();
  await page.evaluate(() => {
    Object.defineProperty(document, 'hidden', { configurable: true, value: true });
    document.dispatchEvent(new Event('visibilitychange'));
  });
  await expect(page.getByRole('button', { name: 'Play sound' })).toBeVisible();
  await page.getByRole('button', { name: 'Exit Beyond Sight' }).click();
  await expect(page).toHaveURL(/#explore$/);
  await expect.poll(() => page.evaluate(() => {
    const probe = (window as unknown as { soundProbe: { media: HTMLMediaElement[]; contexts: AudioContext[] } }).soundProbe;
    return probe.media.every(media => media.paused && !media.hasAttribute('src')) && probe.contexts.every(context => context.state === 'closed');
  })).toBe(true);
});

test('Beyond Sight plays and releases the recorded stereo bed without Web Audio', async ({ page }) => {
  await page.addInitScript(() => {
    Object.defineProperty(window, 'AudioContext', { value: undefined });
    const play = HTMLMediaElement.prototype.play;
    HTMLMediaElement.prototype.play = function() {
      Object.defineProperty(window, 'stereoProbe', { configurable: true, value: this });
      return play.call(this);
    };
  });
  await page.goto('./#beyond-sight/monsoon');
  await page.getByRole('button', { name: 'Start experience' }).click();
  await expect(page.getByText('Stereo recording · spatial cues unavailable in this browser')).toBeVisible();
  await expect(page.getByRole('button', { name: 'Show sound sources' })).toHaveCount(0);
  const state = () => page.evaluate(() => {
    const element = (window as unknown as { stereoProbe: HTMLAudioElement }).stereoProbe;
    return { active: !element.paused, time: element.currentTime, muted: element.muted, url: element.getAttribute('src') };
  });
  await expect.poll(async () => (await state()).time).toBeGreaterThan(0);
  await page.getByRole('button', { name: 'Mute audio' }).click();
  await expect.poll(async () => (await state()).muted).toBe(true);
  await page.getByRole('button', { name: 'Exit Beyond Sight' }).click();
  await expect.poll(async () => (await state()).url).toBeNull();
  expect((await state()).active).toBe(false);
});
