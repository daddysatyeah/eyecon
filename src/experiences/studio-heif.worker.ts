import createHeif from 'libheif-js/libheif-wasm/libheif-bundle.mjs';
import { checkImageSize } from './studio-image-limits';
import { decodeInWorker, encodePixels } from './studio-image-worker';

decodeInWorker(async file => {
  const heif = await createHeif();
  const decoder = new heif.HeifDecoder();
  const images = decoder.decode(new Uint8Array(await file.arrayBuffer()));
  const primary = images[0];
  if (!primary) throw new Error('No still photograph was found in this HEIC or HEIF file.');
  try {
    const width = primary.get_width(), height = primary.get_height();
    checkImageSize(width, height);
    const image = new ImageData(width, height);
    await new Promise<void>((resolve, reject) => primary.display(image, result => {
      if (result) resolve(); else reject(new Error('The HEIF codec could not decode this still photograph.'));
    }));
    return await encodePixels(image);
  } finally { images.forEach(image => image.free()); }
});
