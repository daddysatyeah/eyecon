import type { Effect, Scene } from '../library';
import { phase3EffectIds } from './phase3-model';

export type Comparison = 'single' | 'split' | 'side';
type FrameScene = Pick<Scene, 'focalPoint' | 'waterline' | 'depth'> & { id: Scene['id'] | 'local' };
export type VisionSource = HTMLImageElement | HTMLVideoElement;

export interface Frame<SourceScene extends FrameScene = FrameScene> {
  effect: Effect;
  parameter: number;
  comparison: Comparison;
  split: number;
  reveal: boolean;
  scene: SourceScene;
}

export interface Renderer {
  useCachedImage?(image: HTMLImageElement): boolean;
  useImage(image: HTMLImageElement, bitmap?: ImageBitmap): void;
  useVideo(video: HTMLVideoElement): void;
  useDepth(image?: HTMLImageElement): void;
  draw(frame: Frame, width: number, height: number, scale: number): void;
  dispose(): void;
}

export const effectId: Record<Effect, number> = {
  reference: 0, protan: 1, tritan: 2, astigmatism: 3, cataract: 4, dog: 5, owl: 6, anableps: 7,
  ...phase3EffectIds,
  'cat-aperture': 18,
};

// Rows of the Machado 2009 severity-1 matrices, applied in linear sRGB.
export const colorMatrices = {
  protan: [.152286, 1.052583, -.204868, .114503, .786281, .099216, -.003882, -.048116, 1.051998],
  tritan: [1.255528, -.076749, -.178779, -.078411, .930809, .147602, .004733, .691367, .303900],
};

export function sourceDimensions(image: VisionSource): [number, number] {
  return 'videoWidth' in image ? [image.videoWidth, image.videoHeight] : [image.naturalWidth, image.naturalHeight];
}

export function cover(
  image: VisionSource, width: number, height: number, point: Scene['focalPoint'],
): [number, number, number, number] {
  const [sourceWidth, sourceHeight] = sourceDimensions(image);
  const ratio = Math.max(width / sourceWidth, height / sourceHeight);
  const croppedWidth = width / ratio / sourceWidth;
  const croppedHeight = height / ratio / sourceHeight;
  return [(1 - croppedWidth) * point[0], (1 - croppedHeight) * point[1], croppedWidth, croppedHeight];
}

export function waterlinePosition(scene: FrameScene, crop: ReturnType<typeof cover>) {
  return Math.max(.1, Math.min(.9, ((scene.waterline ?? .5) - crop[1]) / crop[3]));
}

export function decode(s: number) {
  return s <= .04045 ? s / 12.92 : ((s + .055) / 1.055) ** 2.4;
}

export function encode(l: number) {
  const clamped = Math.max(0, Math.min(1, l));
  return clamped <= .0031308 ? clamped * 12.92 : 1.055 * clamped ** (1 / 2.4) - .055;
}
