export function decodeInWorker(decode: (file: Blob) => Promise<Blob>) {
  self.addEventListener('message', async (event: MessageEvent<Blob>) => {
    try { self.postMessage({ blob: await decode(event.data) }); }
    catch (error) { self.postMessage({ error: error instanceof Error ? error.message : 'Image decoding failed.' }); }
  });
}

export async function encodePixels(image: ImageData, orientation = 1) {
  const { width, height } = image;
  const swap = orientation >= 5 && orientation <= 8;
  const canvas = new OffscreenCanvas(swap ? height : width, swap ? width : height);
  const context = canvas.getContext('2d');
  if (!context) throw new Error('This browser cannot prepare the decoded image.');
  if (orientation < 2 || orientation > 8) context.putImageData(image, 0, 0);
  else {
    const transforms = [
      [-1, 0, 0, 1, width, 0], [-1, 0, 0, -1, width, height], [1, 0, 0, -1, 0, height],
      [0, 1, 1, 0, 0, 0], [0, 1, -1, 0, height, 0], [0, -1, -1, 0, height, width], [0, -1, 1, 0, 0, width],
    ] as const;
    const bitmap = await createImageBitmap(image);
    const [a, b, c, d, e, f] = transforms[orientation - 2];
    try { context.setTransform(a, b, c, d, e, f); context.drawImage(bitmap, 0, 0); }
    finally { bitmap.close(); }
  }
  return canvas.convertToBlob({ type: 'image/png' });
}
