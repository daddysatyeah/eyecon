import { colorMatrices, cover, decode, effectId, encode, sourceDimensions, waterlinePosition, type Frame, type Renderer, type VisionSource } from './model';
import { transformPhase3 } from './phase3-model';

const toLinear = Float32Array.from({ length: 256 }, (_, i) => decode(i / 255));
const toByte = Uint8ClampedArray.from({ length: 4097 }, (_, i) => encode(i / 4096) * 255);
const byte = (value: number) => toByte[Math.round(Math.max(0, Math.min(1, value)) * 4096)];
const clampIndex = (value: number, limit: number) => Math.max(0, Math.min(limit - 1, Math.round(value)));
const luma = (r: number, g: number, b: number) => .2126 * r + .7152 * g + .0722 * b;

function transform(input: ImageData, output: ImageData, frame: Frame, waterline: number) {
  const { width, height, data } = input;
  const dest = output.data;
  const matrix = frame.effect === 'protan' || frame.effect === 'tritan' ? colorMatrices[frame.effect] : undefined;
  const shortSide = Math.min(width, height);
  const angle = frame.parameter * Math.PI / 180;
  const axisX = Math.cos(angle) * shortSide * .003;
  const axisY = Math.sin(angle) * shortSide * .003;
  const axes = Array.from({ length: 8 }, (_, i) => [Math.cos(i * Math.PI / 4), Math.sin(i * Math.PI / 4)]);
  const index = (x: number, y: number) => (clampIndex(y, height) * width + clampIndex(x, width)) * 4;

  for (let y = 0; y < height; y++) {
    for (let x = 0; x < width; x++) {
      const p = (y * width + x) * 4;
      const r = toLinear[data[p]], g = toLinear[data[p + 1]], b = toLinear[data[p + 2]];
      let red = r, green = g, blue = b;

      if (matrix) {
        red = matrix[0] * r + matrix[1] * g + matrix[2] * b;
        green = matrix[3] * r + matrix[4] * g + matrix[5] * b;
        blue = matrix[6] * r + matrix[7] * g + matrix[8] * b;
      } else if (frame.effect === 'dog') {
        const gray = luma(r, g, b);
        const opponent = Math.max(-.55, Math.min(.55, b - (.37 * r + .63 * g))) * .92;
        red = gray - .45 * opponent;
        green = gray - .18 * opponent;
        blue = gray + 1.05 * opponent;
      } else if (frame.effect === 'astigmatism') {
        red *= .22; green *= .22; blue *= .22;
        for (let tap = -6; tap <= 6; tap++) {
          if (tap === 0) continue;
          const q = index(x + tap * axisX, y + tap * axisY);
          red += toLinear[data[q]] * .065;
          green += toLinear[data[q + 1]] * .065;
          blue += toLinear[data[q + 2]] * .065;
        }
      } else if (frame.effect === 'cat-aperture') {
        const rx = shortSide * (frame.parameter < .5 ? .010 : .0025);
        const ry = shortSide * (frame.parameter < .5 ? .010 : .016);
        red *= .2; green *= .2; blue *= .2;
        for (const [dx, dy] of axes) {
          const q = index(x + dx * rx, y + dy * ry);
          red += toLinear[data[q]] * .1;
          green += toLinear[data[q + 1]] * .1;
          blue += toLinear[data[q + 2]] * .1;
        }
      } else if (frame.effect === 'cataract' || frame.effect === 'owl') {
        const isOwl = frame.effect === 'owl';
        const fineRadius = shortSide * (isOwl ? .006 : .005);
        const broadRadius = shortSide * (isOwl ? .024 : .034);
        let fineR = 0, fineG = 0, fineB = 0, broad = 0, veilR = 0, veilG = 0, veilB = 0;
        for (const [dx, dy] of axes) {
          const close = index(x + dx * fineRadius, y + dy * fineRadius);
          fineR += toLinear[data[close]] / 8;
          fineG += toLinear[data[close + 1]] / 8;
          fineB += toLinear[data[close + 2]] / 8;
          const distant = index(x + dx * broadRadius, y + dy * broadRadius);
          const dr = toLinear[data[distant]], dg = toLinear[data[distant + 1]], db = toLinear[data[distant + 2]];
          if (isOwl) broad += luma(dr, dg, db) / 8;
          else {
            const far = index(x + dx * shortSide * .075, y + dy * shortSide * .075);
            const fr = toLinear[data[far]], fg = toLinear[data[far + 1]], fb = toLinear[data[far + 2]];
            const a = Math.max(0, Math.min(1, (luma(dr, dg, db) - .13) / .51));
            const b = Math.max(0, Math.min(1, (luma(fr, fg, fb) - .13) / .51));
            const nearWeight = a * a * (3 - 2 * a) * .23 / 8;
            const farWeight = b * b * (3 - 2 * b) * .16 / 8;
            veilR += dr * nearWeight + fr * farWeight;
            veilG += dg * nearWeight + fg * farWeight;
            veilB += db * nearWeight + fb * farWeight;
          }
        }
        if (isOwl) {
          const fine = luma(fineR, fineG, fineB);
          const gray = Math.max(0, fine + (fine - broad) * .28) ** .72 * .75;
          red = gray + (fineR - fine) * .14; green = gray + (fineG - fine) * .14; blue = gray + (fineB - fine) * .14;
        } else {
          red = r * .55 + fineR * .20 + veilR + .043;
          green = g * .55 + fineG * .20 + veilG + .043;
          blue = b * .55 + fineB * .20 + veilB + .043;
        }
      } else if (frame.effect === 'anableps') {
        const distance = y / height - waterline;
        const t = Math.max(0, Math.min(1, (distance + .018) / .036));
        const aquatic = t * t * (3 - 2 * t);
        const u = Math.min(1, Math.abs(distance) / .022);
        const edge = 1 - u * u * (3 - 2 * u);
        const shade = frame.parameter < .5 ? 1 - .19 * edge : frame.parameter < 1.5 ? 1 - .68 * aquatic : .32 + .68 * aquatic;
        dest[p] = data[p] * shade;
        dest[p + 1] = data[p + 1] * shade;
        dest[p + 2] = data[p + 2] * shade;
        dest[p + 3] = 255;
        continue;
      }

      dest[p] = byte(red);
      dest[p + 1] = byte(green);
      dest[p + 2] = byte(blue);
      dest[p + 3] = 255;
    }
  }
}

export function createCanvas(canvas: HTMLCanvasElement, limits: { edge: number; pixels: number; exact?: boolean } = { edge: 1152, pixels: 510000 }): Renderer {
  const context = canvas.getContext('2d', { alpha: false });
  if (!context) throw new Error('Canvas 2D is unavailable');
  const original = document.createElement('canvas');
  const filtered = document.createElement('canvas');
  const depthLayer = document.createElement('canvas');
  const sourceContext = original.getContext('2d', { willReadFrequently: true })!;
  const filteredContext = filtered.getContext('2d')!;
  const depthContext = depthLayer.getContext('2d', { willReadFrequently: true })!;
  let image: VisionSource | undefined;
  let video = false;
  let outputPixels: ImageData | undefined;
  let depthImage: HTMLImageElement | undefined;
  let depthPixels: ImageData | undefined;
  let geometry = '';
  let simulation = '';
  let waterline = .5;

  return {
    useImage(source) { image = source; video = false; geometry = ''; },
    useVideo(source) { image = source; video = true; simulation = ''; },
    useDepth(source) { depthImage = source; depthPixels = undefined; geometry = ''; },
    draw(frame, width, height, scale) {
      if (!image) return;
      const side = frame.comparison === 'side';
      const normalizedScale = Math.min(scale, limits.edge / Math.max(width, height), Math.sqrt(limits.pixels / (width * height)));
      const outputWidth = limits.exact && !side
        ? Math.max(1, Math.round(width * normalizedScale))
        : Math.max(2, Math.round(width * normalizedScale / 2) * 2);
      const h = Math.max(1, Math.round(height * normalizedScale));
      const w = side ? outputWidth / 2 : outputWidth;
      const shape = `${w}:${h}:${frame.scene.id}`;

      if (canvas.width !== outputWidth || canvas.height !== h) {
        canvas.width = outputWidth;
        canvas.height = h;
      }
      if (geometry !== shape) {
        original.width = filtered.width = w;
        original.height = filtered.height = h;
        outputPixels = undefined;
      }
      if (geometry !== shape || video) {
        const [naturalWidth, naturalHeight] = sourceDimensions(image);
        const crop = cover(image, w, h, frame.scene.focalPoint);
        const [sx, sy, sw, sh] = crop;
        waterline = waterlinePosition(frame.scene, crop);
        sourceContext.drawImage(image, sx * naturalWidth, sy * naturalHeight,
          sw * naturalWidth, sh * naturalHeight, 0, 0, w, h);
        if (depthImage) {
          depthLayer.width = w; depthLayer.height = h;
          depthContext.imageSmoothingEnabled = false;
          depthContext.drawImage(depthImage, sx * depthImage.naturalWidth, sy * depthImage.naturalHeight,
            sw * depthImage.naturalWidth, sh * depthImage.naturalHeight, 0, 0, w, h);
          depthPixels = depthContext.getImageData(0, 0, w, h);
        }
        geometry = shape;
        simulation = '';
      }
      const originalOnly = frame.reveal || frame.effect === 'reference';
      const key = `${frame.effect}:${frame.parameter}`;
      if (!originalOnly && simulation !== key) {
        const pixels = outputPixels ??= filteredContext.createImageData(w, h);
        const source = sourceContext.getImageData(0, 0, w, h);
        if (effectId[frame.effect] >= 8 && frame.effect !== 'cat-aperture') transformPhase3(source, pixels, frame, waterline, depthPixels, toLinear, byte);
        else transform(source, pixels, frame, waterline);
        filteredContext.putImageData(pixels, 0, 0);
        simulation = key;
      }
      const processed = originalOnly ? original : filtered;
      if (side) {
        context.drawImage(original, 0, 0);
        context.drawImage(processed, w, 0);
      } else {
        context.drawImage(processed, 0, 0);
        const split = Math.round(frame.split * w);
        if (frame.comparison === 'split' && split > 0 && !originalOnly) {
          context.drawImage(original, 0, 0, split, h, 0, 0, split, h);
        }
      }
    },
    dispose() { original.width = filtered.width = depthLayer.width = 0; },
  };
}
