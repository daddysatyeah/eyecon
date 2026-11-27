export function checkImageSize(width: number, height: number) {
  if (!Number.isSafeInteger(width) || !Number.isSafeInteger(height) || width < 1 || height < 1) {
    throw new Error('The photograph has no readable dimensions.');
  }
  if (Math.max(width, height) > 16_384 || width * height > 50_000_000) {
    throw new Error('This photograph is too large. Choose an image up to 50 megapixels and 16,384 pixels per side.');
  }
}
