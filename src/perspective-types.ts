export type CategoryId = 'humans' | 'animals' | 'birds' | 'fish';

export type Effect = 'reference' | 'protan' | 'tritan' | 'astigmatism' | 'cataract' | 'dog' | 'owl' | 'anableps'
  | 'myopia' | 'hyperopia' | 'achromatopsia' | 'glaucoma' | 'macular' | 'retinopathy' | 'streak' | 'spider' | 'pigeon' | 'cormorant' | 'cat-aperture';

export type Illustration = 'stereo' | 'aperture' | 'chameleon' | 'thermal' | 'dragonfly' | 'bee' | 'polarization' | 'mantis'
  | 'eagle' | 'woodcock' | 'hummingbird' | 'starling' | 'falcon' | 'oilbird' | 'budgerigar'
  | 'barreleye' | 'goldfish' | 'lanternfish' | 'archerfish' | 'hammerhead' | 'triggerfish' | 'loosejaw' | 'cavefish' | 'zebrafish';

export type SceneId = 'city' | 'field' | 'forest' | 'water' | 'street-depth' | 'grassland' | 'mountains' | 'reef' | 'cavern' | 'river' | 'honeybee-visible'
  | 'dog-colours' | 'open-water' | 'under-surface' | 'falcon-ridge' | 'crossing-lights' | 'central-lines'
  | 'eagle-terrain' | 'owl-twilight' | 'horse-pasture' | 'chameleon-vegetation' | 'dragonfly-wetland' | 'deep-pelagic'
  | 'desert-prey' | 'hawaii-reef' | 'deep-aleutian' | 'deep-pacific' | 'deep-atlantic'
  | 'seagrass-mediterranean' | 'flynn-reef' | 'canberra-reeds' | 'scarlet-gilia' | 'oilbird-cave'
  | 'woodcock-litter' | 'budgerigar-range' | 'assam-stream' | 'owl-prairie'
  | 'india-street' | 'india-market' | 'india-night-traffic' | 'india-crowd' | 'india-shop' | 'india-roofs' | 'india-courtyard' | 'india-dusk';

export interface Scene {
  id: SceneId;
  name: string;
  alt: string;
  focalPoint: readonly [number, number];
  mobileFocalPoint?: readonly [number, number];
  aspect?: number;
  widths: number[];
  waterline?: number;
  depth?: { file: string; inverseMaximum: number };
}

export interface Adjustment {
  label: string;
  min: number;
  max: number;
  step: number;
  initial: number;
  unit: string;
  values?: readonly string[];
}

interface Source { label: string; url: string }

export interface Perspective {
  id: string;
  category: CategoryId;
  name: string;
  taxon?: string;
  trait: string;
  effect: Effect;
  scene: SceneId;
  description: string;
  method: string;
  limitation: string;
  sources: Source[];
  adjustment?: Adjustment;
  secondaryAdjustment?: Adjustment;
  studyAdjustment?: Adjustment;
  illustration?: Illustration;
  studyOnly?: boolean;
  otherwiseIllustrative?: boolean;
  standalone?: boolean;
}

export function adjustmentText(adjustment: Adjustment, value: number) {
  return adjustment.values?.[Math.round((value - adjustment.min) / adjustment.step)] ?? `${Number(value.toFixed(2))}${adjustment.unit}`;
}
