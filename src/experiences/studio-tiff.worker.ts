import { decode } from 'tiff';
import { checkImageSize } from './studio-image-limits';
import { decodeInWorker, encodePixels } from './studio-image-worker';

// The TIFF decoder accepts orientation 1. Read the original orientation first and
// normalize the inline SHORT tag in our worker's private copy before decoding pixels.
function normalizeOrientation(buffer: ArrayBuffer) {
  const view = new DataView(buffer);
  const little = view.getUint16(0) === 0x4949;
  const directory = view.getUint32(4, little);
  const count = view.getUint16(directory, little);
  for (let i = 0; i < count; i++) {
    const entry = directory + 2 + i * 12;
    if (view.getUint16(entry, little) !== 274) continue;
    if (view.getUint16(entry + 2, little) !== 3 || view.getUint32(entry + 4, little) !== 1) break;
    view.setUint16(entry + 8, 1, little);
    return;
  }
  throw new Error('This TIFF stores orientation in an unsupported form.');
}

decodeInWorker(async file => {
  const buffer = await file.arrayBuffer();
  const pages = [0];
  const [header] = decode(buffer, { pages, ignoreImageData: true });
  if (!header) throw new Error('This TIFF has no readable page.');
  const { width, height, orientation } = header;
  checkImageSize(width, height);
  if (orientation >= 2 && orientation <= 8) normalizeOrientation(buffer);
  const [page] = decode(buffer, { pages });
  const pixels = new ImageData(width, height);
  const rgb = page.type === 2;
  const palette = page.type === 3 ? page.palette : undefined;
  const max = page.data instanceof Float32Array || page.data instanceof Float64Array ? 1 : 2 ** page.bitsPerSample - 1;
  const channels = page.samplesPerPixel;
  for (let offset = 0, dest = 0; dest < pixels.data.length; offset += channels, dest += 4) {
    const value = page.data[offset];
    if (palette) {
      const colour = palette[value];
      if (!colour) throw new Error('This TIFF contains an invalid palette.');
      pixels.data[dest] = colour[0] / 257;
      pixels.data[dest + 1] = colour[1] / 257;
      pixels.data[dest + 2] = colour[2] / 257;
    } else {
      pixels.data[dest] = value * 255 / max;
      pixels.data[dest + 1] = (rgb ? page.data[offset + 1] : value) * 255 / max;
      pixels.data[dest + 2] = (rgb ? page.data[offset + 2] : value) * 255 / max;
    }
    pixels.data[dest + 3] = page.alpha ? page.data[offset + channels - 1] * 255 / max : 255;
  }
  return encodePixels(pixels, orientation);
});
