import type { Frame } from '../vision/model';
import { openLocalRenderer } from './local-renderer';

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

export async function readPhoto(file: Blob, name: string) {
  if (!file.size || file.size > 65 * 1024 * 1024) throw new Error('Choose a photograph under 65 MB.');
  const acceptable = /^(image\/(jpeg|png|webp|avif|heic|heif))$/i.test(file.type) ||
    ((!file.type || file.type === 'application/octet-stream') && /\.(jpe?g|png|webp|avif|hei[cf])$/i.test(name));
  if (!acceptable) throw new Error('Choose a JPEG, PNG, WebP, AVIF or a browser-readable HEIC photograph.');
  const original = URL.createObjectURL(file);
  let alternate: string | undefined;
  try {
    let preview = await decode(original);
    const width = preview.naturalWidth;
    const height = preview.naturalHeight;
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
  } catch {
    URL.revokeObjectURL(original);
    if (alternate) URL.revokeObjectURL(alternate);
    throw new Error(/hei[cf]/i.test(file.type + name)
      ? 'This browser could not decode HEIC. Save or share the photograph as JPEG from Photos, then import it again.'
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
