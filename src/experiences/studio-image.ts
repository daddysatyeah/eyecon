import type { Frame } from '../vision/model';
import { openLocalRenderer } from './local-renderer';
import { checkImageSize } from './studio-image-limits';

export const studioFormatList = 'JPEG, PNG, HEIC, HEIF, WebP, AVIF, BMP, TIFF and GIF (first frame)';
export const studioFileAccept = '.jpg,.jpeg,.png,.heic,.heif,.webp,.avif,.bmp,.tiff,.tif,.gif,image/jpeg,image/png,image/heic,image/heif,image/webp,image/avif,image/bmp,image/tiff,image/gif';

async function decode(url: string) {
  const image = new Image();
  image.decoding = 'async';
  image.src = url;
  await image.decode();
  if (!image.naturalWidth || !image.naturalHeight) throw new Error('The photograph has no readable dimensions.');
  return image;
}

function encode(canvas: HTMLCanvasElement, format: string, quality?: number) {
  return new Promise<Blob>((resolve, reject) => {
    canvas.toBlob(blob => blob ? resolve(blob) : reject(new Error('This browser could not encode the image.')), format, quality);
  });
}

function workerDecode(file: Blob, kind: 'heif' | 'tiff', signal?: AbortSignal) {
  signal?.throwIfAborted();
  const worker = kind === 'heif'
    ? new Worker(new URL('./studio-heif.worker.ts', import.meta.url), { type: 'module' })
    : new Worker(new URL('./studio-tiff.worker.ts', import.meta.url), { type: 'module' });
  return new Promise<Blob>((resolve, reject) => {
    function finish(error?: unknown, blob?: Blob) {
      clearTimeout(timer);
      signal?.removeEventListener('abort', abort);
      worker.terminate();
      if (blob) resolve(blob); else reject(error);
    }
    const abort = () => finish(signal?.reason);
    const timer = setTimeout(() => finish(new Error('Decoding took too long on this device. Try a smaller photograph.')), 35_000);
    worker.onmessage = (event: MessageEvent<{ blob?: Blob; error?: string }>) =>
      finish(new Error(event.data.error || 'Image decoding failed.'), event.data.blob);
    worker.onerror = () => finish(new Error('The local decoder is unavailable. Go online once to load it, then retry.'));
    signal?.addEventListener('abort', abort, { once: true });
    worker.postMessage(file);
  });
}

async function gifPoster(file: Blob) {
  // Blob-based ImageBitmap decoding takes the animation's default or first frame.
  const bitmap = await createImageBitmap(file);
  const canvas = document.createElement('canvas');
  try {
    checkImageSize(bitmap.width, bitmap.height);
    canvas.width = bitmap.width; canvas.height = bitmap.height;
    canvas.getContext('2d')!.drawImage(bitmap, 0, 0);
    return await encode(canvas, 'image/png');
  } finally {
    bitmap.close();
    canvas.width = canvas.height = 0;
  }
}

export async function readPhoto(file: Blob, name: string, signal?: AbortSignal) {
  if (!file.size || file.size > 65 * 1024 * 1024) throw new Error('Choose a photograph under 65 MB.');
  const acceptable = /^(image\/(jpeg|png|webp|avif|hei[cf]|(?:x-)?bmp|tiff?|gif))$/i.test(file.type) ||
    /\.(jpe?g|png|webp|avif|hei[cf]|bmp|tiff?|gif)$/i.test(name);
  if (!acceptable) throw new Error(`Choose a photograph in one of these formats: ${studioFormatList}.`);
  const header = await file.slice(0, 32).arrayBuffer();
  const signature = new TextDecoder().decode(header);
  const gif = signature.startsWith('GIF87a') || signature.startsWith('GIF89a') || /gif$/i.test(file.type || name);
  const kind = /hei[cf]$/i.test(file.type) || /\.hei[cf]$/i.test(name) ||
    (signature.slice(4, 8) === 'ftyp' && /heic|heix|hevc|hevx|mif1|msf1/.test(signature.slice(8))) ? 'heif'
    : /tiff?$/i.test(file.type) || /\.tiff?$/i.test(name) || /^(II\*\x00|MM\x00\*)/.test(signature) ? 'tiff' : undefined;
  signal?.throwIfAborted();
  let original = URL.createObjectURL(file);
  let alternate: string | undefined;
  try {
    let preview: HTMLImageElement;
    if (gif) {
      URL.revokeObjectURL(original);
      original = URL.createObjectURL(await gifPoster(file));
      preview = await decode(original);
    } else {
      try { preview = await decode(original); }
      catch (error) {
        if (!kind) throw error;
        URL.revokeObjectURL(original);
        original = URL.createObjectURL(await workerDecode(file, kind, signal));
        preview = await decode(original);
      }
    }
    signal?.throwIfAborted();
    const width = preview.naturalWidth;
    const height = preview.naturalHeight;
    checkImageSize(width, height);
    const scale = Math.min(1, 4000 / Math.max(width, height), Math.sqrt(9_000_000 / (width * height)));
    if (scale < 1) {
      const buffer = document.createElement('canvas');
      try {
        buffer.width = Math.max(1, Math.floor(width * scale));
        buffer.height = Math.max(1, Math.floor(height * scale));
        const context = buffer.getContext('2d')!;
        context.imageSmoothingQuality = 'high';
        context.drawImage(preview, 0, 0, buffer.width, buffer.height);
        alternate = URL.createObjectURL(await encode(buffer, 'image/webp', .95));
        preview = await decode(alternate);
      } finally { buffer.width = buffer.height = 0; }
    }
    return { original, preview, name, width, height, release() {
      URL.revokeObjectURL(original);
      if (alternate) URL.revokeObjectURL(alternate);
      preview.removeAttribute('src');
    } };
  } catch (error) {
    URL.revokeObjectURL(original);
    if (alternate) URL.revokeObjectURL(alternate);
    signal?.throwIfAborted();
    if (error instanceof Error && /too large|too long|decoder is unavailable/.test(error.message)) throw error;
    throw new Error(kind
      ? `This ${kind === 'heif' ? 'HEIC or HEIF' : 'TIFF'} photograph could not be opened. The file may be damaged or use an unsupported codec. Try exporting a JPEG or PNG copy.`
      : 'This photograph could not be opened. Try a different file or save the photo again as JPEG or PNG.');
  }
}

export type StudioPhoto = Awaited<ReturnType<typeof readPhoto>>;
export type ExportStyle = 'simulation' | 'side' | 'labelled';
export type FileStyle = 'png' | 'jpeg';

export async function exportPhoto(photo: StudioPhoto, frame: Frame, perspective: string, style: ExportStyle, format: FileStyle) {
  let source = await decode(photo.original);
  const panels = style === 'simulation' ? 1 : 2;
  const footer = style === 'labelled';
  const highQuality = { edge: 8192, pixels: 21_000_000 };
  const cpuQuality = { edge: 4096, pixels: 4_500_000 };
  let pipeline = openLocalRenderer(undefined, false, highQuality);
  const resizedSource = document.createElement('canvas');
  const composition = document.createElement('canvas');
  let resizedUrl: string | undefined;
  try {
    // A user file may be larger than the device's texture dimension even when the requested output fits.
    const gl = pipeline.engine === 'WebGL2' ? pipeline.canvas.getContext('webgl2') : null;
    const sourceLimit = gl ? Math.min(8192, gl.getParameter(gl.MAX_TEXTURE_SIZE)) : 4096;
    const inputScale = Math.min(1, sourceLimit / Math.max(photo.width, photo.height), Math.sqrt(24_000_000 / (photo.width * photo.height)));
    if (inputScale < 1) {
      resizedSource.width = Math.max(1, Math.floor(photo.width * inputScale));
      resizedSource.height = Math.max(1, Math.floor(photo.height * inputScale));
      const context = resizedSource.getContext('2d')!;
      context.imageSmoothingQuality = 'high';
      context.drawImage(source, 0, 0, resizedSource.width, resizedSource.height);
      resizedUrl = URL.createObjectURL(await encode(resizedSource, 'image/webp', .97));
      source = await decode(resizedUrl);
    }
    function draw(limits: { edge: number; pixels: number }) {
      const layoutWidth = photo.width * panels;
      const ratio = Math.min(inputScale, limits.edge / Math.max(layoutWidth, photo.height * (footer ? 1.08 : 1)),
        Math.sqrt(limits.pixels / (layoutWidth * photo.height * (footer ? 1.08 : 1))));
      const width = Math.max(1, Math.floor(photo.width * ratio)) * panels;
      const height = Math.max(1, Math.floor(photo.height * ratio));
      pipeline.renderer.useImage(source);
      pipeline.renderer.draw({ ...frame, comparison: panels === 2 ? 'side' : 'single', reveal: false }, width, height, 1);
    }
    if (pipeline.engine === 'WebGL2') {
      try { draw(highQuality); }
      catch { pipeline.close(); pipeline = openLocalRenderer(undefined, true, cpuQuality); draw(cpuQuality); }
    } else {
      pipeline.close();
      pipeline = openLocalRenderer(undefined, true, cpuQuality);
      draw(cpuQuality);
    }
    const output = pipeline.canvas;
    if (footer) {
      const inset = Math.max(5, Math.round(output.width * .018));
      const band = Math.max(20, Math.round(output.height * .075));
      composition.width = output.width;
      composition.height = output.height + band;
      const context = composition.getContext('2d', { alpha: false })!;
      context.fillStyle = '#0b0c0a';
      context.fillRect(0, 0, composition.width, composition.height);
      context.drawImage(output, 0, 0);
      context.fillStyle = '#f5f5f5';
      context.font = `600 ${Math.max(10, Math.floor(band * .42))}px sans-serif`;
      context.textBaseline = 'middle';
      context.fillText('Original', inset, output.height + band / 2, output.width / 2 - inset * 2);
      context.fillText(perspective, output.width / 2 + inset, output.height + band / 2, output.width / 2 - inset * 2);
    }
    const canvas = footer ? composition : output;
    const blob = await encode(canvas, format === 'png' ? 'image/png' : 'image/jpeg', .95);
    return { blob, width: canvas.width, height: canvas.height, reduced: output.height < photo.height || output.width < photo.width * panels,
      filename: `eyecon-${perspective.toLowerCase().replace(/[^a-z0-9]+/g, '-') }.${format === 'png' ? 'png' : 'jpg'}` };
  } finally {
    pipeline.close();
    if (resizedUrl) URL.revokeObjectURL(resizedUrl);
    resizedSource.width = resizedSource.height = composition.width = composition.height = 0;
  }
}
