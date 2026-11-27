import type { Frame } from './model';

export const phase3EffectIds = {
  myopia: 8, hyperopia: 9, achromatopsia: 10, glaucoma: 11, macular: 12,
  retinopathy: 13, streak: 14, spider: 15, pigeon: 16, cormorant: 17,
};

const { myopia, hyperopia, achromatopsia, glaucoma, macular, retinopathy, streak, spider, pigeon, cormorant } = phase3EffectIds;
const threshold = .065;
const depthRadius = .058;
const depthScale = .38;
const sources = [[.32, .37, .019, .027], [.62, .6, .036, .017], [.7, .27, .019, .032], [.41, .74, .022, .011]] as const;

export const isDepthEffect = (effect: Frame['effect']) => effect === 'myopia' || effect === 'hyperopia';

export function defocusError(effect: 'myopia' | 'hyperopia', objectVergence: number, setting: number) {
  return Math.max(0, effect === 'myopia' ? setting - objectVergence : objectVergence - setting);
}

export const phase3Fragment = `
uniform sampler2D depthMap;
uniform bool hasDepth;
uniform float depthInverseMaximum;
uniform float parameter;

vec2 readDepth(vec2 uv) {
  vec2 rg = texture(depthMap, crop.xy + clamp(uv, 0.0, 1.0) * crop.zw).rg;
  return vec2(rg.r * depthInverseMaximum, rg.g);
}

vec3 depthDefocus(vec2 uv, vec3 c, vec2 scale) {
  if (!hasDepth) return displayRGB(c);
  vec2 here = readDepth(uv);
  float error = max(0.0, effect == ${myopia} ? parameter - here.x : here.x - parameter);
  if (here.y < 0.5 || error < 0.006) return displayRGB(c);
  float radius = ${depthRadius} * sqrt(min(1.0, error / ${depthScale}));
  vec3 sum = c * 1.5;
  float weight = 1.5;
  for (int i = 0; i < 12; i++) {
    float angle = float(i) * 2.39996323;
    vec2 q = uv + vec2(cos(angle), sin(angle)) * scale * radius * sqrt((float(i) + 0.5) / 12.0);
    vec2 neighbour = readDepth(q);
    float w = neighbour.y * (1.0 - smoothstep(${threshold / 2}, ${threshold}, abs(neighbour.x - here.x)));
    if (w > 0.001) {
      sum += linearRGB(samplePhoto(q)) * w;
      weight += w;
    }
  }
  return displayRGB(sum / weight);
}

float ellipseMask(vec2 p, vec2 center, vec2 size) {
  return 1.0 - smoothstep(0.20, 1.0, length((p - center) / size));
}

vec3 phase3Effect(vec2 uv, vec3 original, vec3 c, vec2 scale) {
  if (effect == ${myopia} || effect == ${hyperopia}) return depthDefocus(uv, c, scale);
  if (effect == ${achromatopsia}) return displayRGB(vec3(luma(mix(c, blur(uv, scale * 0.010, false), 0.84))));
  if (effect == ${glaucoma}) {
    vec2 p = uv - vec2(parameter / 100.0, 0);
    float mask = max(ellipseMask(p, vec2(0.33, 0.35), vec2(0.35, 0.19)), ellipseMask(p, vec2(0.70, 0.67), vec2(0.29, 0.23)) * 0.85);
    if (mask < 0.002) return original;
    vec3 broad = blur(uv, scale * 0.039, false);
    return displayRGB(mix(c, broad * 0.86 + vec3(luma(broad) * 0.14), mask * 0.94));
  }
  if (effect == ${macular}) {
    vec2 p = (uv - vec2(0.5 + parameter / 100.0, 0.49)) / scale;
    float amount = 1.0 - smoothstep(0.045, 0.29, length(p));
    if (amount < 0.002) return original;
    vec2 warped = uv + vec2(sin(p.y * 25.0), sin(p.x * 24.0)) * scale * amount * 0.025;
    return displayRGB(mix(linearRGB(samplePhoto(warped)), blur(warped, scale * 0.027, false), amount * 0.83));
  }
  if (effect == ${retinopathy}) {
    vec2 p = uv - vec2(parameter * 0.026, parameter * 0.015);
    float opacity = 0.0;
    ${sources.map(([x, y, rx, ry]) => `opacity += ellipseMask(vec2(p.x + sin((p.y - ${y}) * 52.0) * 0.012, p.y), vec2(${x}, ${y}), vec2(${rx}, ${ry})) * 0.52;`).join('\n    ')}
    opacity += ellipseMask(p, vec2(0.54, 0.44), vec2(0.125, 0.085)) * 0.27;
    return original * (1.0 - min(0.72, opacity)) + vec3(0.025, 0.016, 0.012) * opacity;
  }
  if (effect == ${streak}) {
    float amount = smoothstep(0.055, 0.26, abs(uv.y - (0.5 + parameter / 100.0)));
    if (amount < 0.002) return original;
    return displayRGB(mix(c, blur(uv, scale * 0.014, false), amount * 0.92));
  }
  if (effect == ${spider}) {
    float amount = smoothstep(0.095, 0.19, length((uv - vec2(0.5 + parameter / 100.0, 0.49)) / scale));
    if (amount < 0.002) return original;
    return displayRGB(mix(c, blur(uv, scale * 0.029, false), amount * 0.93));
  }
  if (effect == ${pigeon}) {
    float shift = parameter < 1.5 ? 0.0 : parameter < 2.5 ? 0.060 : 0.092;
    return samplePhoto(vec2(0.5 + (uv.x - 0.5) * (1.0 - shift), uv.y * (1.0 - shift) + shift));
  }
  if (effect == ${cormorant}) {
    float amount = smoothstep(waterline - 0.02, waterline + 0.07, uv.y);
    float radius = parameter < 0.5 ? 0.0 : parameter < 1.5 ? 0.038 : 0.008;
    if (radius < 0.001 || amount < 0.002) return original;
    return displayRGB(mix(c, blur(uv, scale * radius, false), amount * 0.94));
  }
  return original;
}`;

type Pixel = [number, number, number];
const soft = (start: number, end: number, value: number) => {
  const t = Math.min(1, Math.max(0, (value - start) / (end - start)));
  return t * t * (3 - 2 * t);
};
const ellipseMask = (x: number, y: number, cx: number, cy: number, rx: number, ry: number) =>
  1 - soft(.2, 1, Math.sqrt(((x - cx) / rx) ** 2 + ((y - cy) / ry) ** 2));
const circle = (x: number, y: number) => Math.sqrt(x * x + y * y);
const mixing = (a: Pixel, b: Pixel, t: number): Pixel => [a[0] + (b[0] - a[0]) * t, a[1] + (b[1] - a[1]) * t, a[2] + (b[2] - a[2]) * t];
const luma = (c: Pixel) => .2126 * c[0] + .7152 * c[1] + .0722 * c[2];
const directions = Array.from({ length: 8 }, (_, i) => [Math.cos(i * Math.PI / 4), Math.sin(i * Math.PI / 4)]);
const kernel = Array.from({ length: 12 }, (_, i) => {
  const r = Math.sqrt((i + .5) / 12);
  return [r * Math.cos(i * 2.39996323), r * Math.sin(i * 2.39996323)];
});

export function transformPhase3(input: ImageData, output: ImageData, frame: Frame, water: number, depth: ImageData | undefined,
  linear: Float32Array, byte: (value: number) => number) {
  const { width, height, data } = input;
  const dest = output.data;
  const scale = Math.min(width, height);
  const mode = frame.effect;
  const p = frame.parameter;
  const d = depth?.data;
  const depthScaleFactor = (frame.scene.depth?.inverseMaximum ?? 1) / 255;
  const pixelIndex = (x: number, y: number) => 4 * (
    Math.min(height - 1, Math.max(0, Math.round(y))) * width + Math.min(width - 1, Math.max(0, Math.round(x))));
  const components = (i: number): Pixel => [linear[data[i]], linear[data[i + 1]], linear[data[i + 2]]];
  const circleBlur = (x: number, y: number, r: number) => {
    const sum: Pixel = [0, 0, 0];
    for (const [dx, dy] of directions) {
      const j = pixelIndex(x + dx * r, y + dy * r);
      sum[0] += linear[data[j]] / 8; sum[1] += linear[data[j + 1]] / 8; sum[2] += linear[data[j + 2]] / 8;
    }
    return sum;
  };
  const offset = p / 100;
  const pigeonShift = p < 1.5 ? 0 : p < 2.5 ? .06 : .092;
  const refocusRadius = p < .5 ? 0 : p < 1.5 ? .038 : .008;
  for (let y = 0; y < height; y++) {
    const v = y / height;
    for (let x = 0; x < width; x++) {
      const u = x / width;
      const i = (y * width + x) * 4;
      let c: Pixel | undefined;
      let j = i;
      if (mode === 'myopia' || mode === 'hyperopia') {
        if (d && d[i + 1] > 128) {
          const object = d[i] * depthScaleFactor;
          const error = defocusError(mode, object, p);
          if (error >= .006) {
            const r = scale * depthRadius * Math.sqrt(Math.min(1, error / depthScale));
            const total = components(i);
            total[0] *= 1.5; total[1] *= 1.5; total[2] *= 1.5;
            let weight = 1.5;
            for (const [dx, dy] of kernel) {
              const q = pixelIndex(x + dx * r, y + dy * r);
              const w = (d[q + 1] / 255) * (1 - soft(threshold / 2, threshold, Math.abs(d[q] * depthScaleFactor - object)));
              if (w > .001) {
                total[0] += linear[data[q]] * w; total[1] += linear[data[q + 1]] * w; total[2] += linear[data[q + 2]] * w;
                weight += w;
              }
            }
            c = [total[0] / weight, total[1] / weight, total[2] / weight];
          }
        }
      } else if (mode === 'achromatopsia') {
        const gray = luma(mixing(components(i), circleBlur(x, y, scale * .01), .84));
        c = [gray, gray, gray];
      } else if (mode === 'glaucoma') {
        const mask = Math.max(ellipseMask(u - offset, v, .33, .35, .35, .19), .85 * ellipseMask(u - offset, v, .70, .67, .29, .23));
        if (mask >= .002) {
          const broad = circleBlur(x, y, scale * .039);
          const gray = luma(broad);
          c = mixing(components(i), mixing(broad, [gray, gray, gray], .14), mask * .94);
        }
      } else if (mode === 'macular') {
        const ax = (x - width * (.5 + offset)) / scale, ay = (y - height * .49) / scale;
        const amount = 1 - soft(.045, .29, circle(ax, ay));
        if (amount >= .002) {
          const qx = x + Math.sin(ay * 25) * scale * amount * .025, qy = y + Math.sin(ax * 24) * scale * amount * .025;
          c = mixing(components(pixelIndex(qx, qy)), circleBlur(qx, qy, scale * .027), amount * .83);
        }
      } else if (mode === 'retinopathy') {
        const sx = u - p * .026, sy = v - p * .015;
        let opacity = ellipseMask(sx, sy, .54, .44, .125, .085) * .27;
        for (const [cx, cy, rx, ry] of sources) opacity += ellipseMask(sx + Math.sin((sy - cy) * 52) * .012, sy, cx, cy, rx, ry) * .52;
        const transmittance = 1 - Math.min(.72, opacity);
        dest[i] = data[i] * transmittance + 6.375 * opacity;
        dest[i + 1] = data[i + 1] * transmittance + 4.08 * opacity;
        dest[i + 2] = data[i + 2] * transmittance + 3.06 * opacity;
        dest[i + 3] = 255;
        continue;
      } else if (mode === 'streak' || mode === 'spider' || mode === 'cormorant') {
        const amount = mode === 'streak' ? soft(.055, .26, Math.abs(v - (.5 + offset)))
          : mode === 'spider' ? soft(.095, .19, circle((x - width * (.5 + offset)) / scale, (y - height * .49) / scale))
          : soft(water - .02, water + .07, v);
        const radius = mode === 'streak' ? .014 : mode === 'spider' ? .029 : refocusRadius;
        if (amount >= .002 && radius > 0) c = mixing(components(i), circleBlur(x, y, scale * radius), amount * .93);
      } else if (mode === 'pigeon') {
        j = pixelIndex(width / 2 + (x - width / 2) * (1 - pigeonShift), y * (1 - pigeonShift) + height * pigeonShift);
      }
      dest[i] = c ? byte(c[0]) : data[j];
      dest[i + 1] = c ? byte(c[1]) : data[j + 1];
      dest[i + 2] = c ? byte(c[2]) : data[j + 2];
      dest[i + 3] = 255;
    }
  }
}
