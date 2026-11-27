import { perspectives } from '../library';
import type { Perspective } from '../perspective-types';

export type Compatibility = { state: 'supported' | 'limited' | 'depth' | 'specialized' | 'prepared'; note: string };

const supported = new Set(['typical', 'protanopia', 'tritanopia', 'astigmatism', 'cataracts']);
const limited: Record<string, string> = {
  achromatopsia: 'An RGB luminance and spatial-detail example. Individual acuity, light sensitivity and adaptation vary.',
  glaucoma: 'Authored regions of reduced detail. Use a fixed gaze to explore the example field.',
  'macular-degeneration': 'An example of central distortion and reduced detail at an assumed fixation point.',
  'diabetic-retinopathy': 'Simulated vitreous shadows illustrate one possible symptom.',
  'domestic-dog': 'A display approximation of dichromacy using the RGB colours already recorded.',
  'jumping-spider': 'A moveable window illustrates central inspection using detail already present in the photograph.',
};

const specialized: Record<string, string> = {
  honeybee: 'Requires matched visible and ultraviolet-bandpass exposures.',
  hummingbird: 'The study uses ultraviolet plus visible test stimuli.',
  'pit-viper': 'The lesson uses authored thermal contrast and a registered subject mask. Camera RGB has no thermal channel.',
  cuttlefish: 'The experiment requires controlled polarization stimuli.',
  lanternfish: 'Requires controlled spectra to illustrate the studied filter.',
  loosejaw: 'The lesson isolates a far-red illumination and sensitivity example.',
  zebrafish: 'Requires controlled ultraviolet and visible test stimuli.',
};

export function studioCompatibility(perspective: Perspective): Compatibility {
  if (supported.has(perspective.id)) return { state: 'supported', note: perspective.limitation };
  if (limited[perspective.id]) return { state: 'limited', note: limited[perspective.id] };
  if (perspective.id === 'myopia' || perspective.id === 'hyperopia') {
    return { state: 'depth', note: 'Requires registered, reliable inverse-metre depth and a validity map. Explore has a measured example.' };
  }
  if (specialized[perspective.id]) return { state: 'specialized', note: specialized[perspective.id] };
  return { state: 'prepared', note: 'Explore uses a controlled scene or an authored study to demonstrate this characteristic.' };
}

export const compatibilityLabels: Record<Compatibility['state'], string> = {
  supported: 'Supported',
  limited: 'Illustrative on personal images',
  depth: 'Requires registered depth',
  specialized: 'Requires specialized imagery',
  prepared: 'Explore demonstration',
};

export function canApply(perspective: Perspective) {
  const { state } = studioCompatibility(perspective);
  return state === 'supported' || state === 'limited';
}

const cameraIds = ['typical', 'protanopia', 'tritanopia', 'achromatopsia', 'domestic-dog', 'cataracts', 'astigmatism', 'glaucoma'];
export const livePerspectives = cameraIds.map(id => perspectives.find(item => item.id === id)!);
