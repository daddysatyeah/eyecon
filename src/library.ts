import { phase3Perspectives } from './phase3-library';
import { observationHints, reviewedScenes } from './scene-observations';
import { releaseScenes } from './release-scenes';
import type { CategoryId, Perspective, Scene } from './perspective-types';
export type { CategoryId, Effect, Perspective, Scene } from './perspective-types';

export const scenes: Record<Scene['id'], Scene> = {
  ...releaseScenes,
  city: { id: 'city', name: 'Kabukichō, Tokyo', alt: 'A narrow neon-lit lane in Kabukichō with shop signs, pedestrians and detail at different distances', focalPoint: [.5, .5], widths: [1280, 2560, 3840] },
  field: { id: 'field', name: 'Poppy field', alt: 'Red poppies and green vegetation in an open field', focalPoint: [.5, .5], widths: [1280, 2560, 3840] },
  forest: { id: 'forest', name: 'Black Forest', alt: 'A dim, foggy forest with trees, foliage and detail in shadow', focalPoint: [.5, .5], widths: [1280, 2560, 3840] },
  water: { id: 'water', name: 'At the waterline', alt: 'One photograph showing the landscape above and below the waterline', focalPoint: [.5, .62], aspect: 3840 / 2543, widths: [1280, 2560, 3840], waterline: .665 },
  'street-depth': { id: 'street-depth', name: 'Gubelstrasse, Zürich', alt: 'Zürich street with a foreground bicycle, shopfronts and a distant architectural sightline', focalPoint: [.43, .5], widths: [1280, 1760], depth: { file: 'street-depth-inverse.png', inverseMaximum: 1 } },
  grassland: { id: 'grassland', name: 'Grasslands National Park', alt: 'Cloud shadows cross rolling prairie beneath a broad open horizon', focalPoint: [.5, .5], widths: [1280, 2560, 3840] },
  mountains: { id: 'mountains', name: 'Seceda, Dolomites', alt: 'Jagged limestone peaks rise above a sloping alpine meadow and a network of footpaths', focalPoint: [.17, .5], widths: [1280, 2560, 3840] },
  reef: { id: 'reef', name: 'Red Sea coral reef', alt: 'Small fish hover beside a steep orange and purple reef wall in blue water', focalPoint: [.65, .5], widths: [1280, 2560, 3840] },
  cavern: { id: 'cavern', name: 'Cenote Dos Ojos', alt: 'Pale rippled limestone formations emerge from a dark submerged chamber', focalPoint: [.52, .48], widths: [1280, 2560, 3840] },
  river: { id: 'river', name: 'Drina headwaters', alt: 'Sun shafts enter clear water above the stone-covered bed of the Drina headwaters', focalPoint: [.56, .54], widths: [1280, 2560, 3840] },
  'honeybee-visible': { id: 'honeybee-visible', name: 'Rudbeckia flower', alt: 'Visible-light photograph of a yellow Rudbeckia flower', focalPoint: [.5, .5], widths: [640, 1180] },
  'dog-colours': { id: 'dog-colours', name: 'Yuen Long playground', alt: 'An outdoor playground with red and blue-violet slides, green rails and yellow roofing', focalPoint: [.53, .48], aspect: 3840 / 2880, widths: [1280, 2560, 3840] },
  'open-water': { id: 'open-water', name: 'Abrolhos, Brazil', alt: 'A school of pale fish over dark rocks and clear blue ocean water', focalPoint: [.52, .53], aspect: 3840 / 2560, widths: [1280, 2560, 3840] },
  'under-surface': { id: 'under-surface', name: 'Below the surface, Brittany', alt: 'Clear water viewed from below, with sunlight and ripples at the surface', focalPoint: [.50, .48], mobileFocalPoint: [.30, .50], aspect: 3840 / 2563, widths: [1280, 2560, 3840] },
  'falcon-ridge': { id: 'falcon-ridge', name: 'Cir Pass, Dolomites', alt: 'A curving trail with hikers passes between uneven rock formations', focalPoint: [.42, .53], aspect: 3840 / 2563, widths: [1280, 2560, 3840] },
  'crossing-lights': { id: 'crossing-lights', name: 'Shibuya Crossing, Tokyo', alt: 'Pedestrian silhouettes, illuminated signs and crosswalk markings at a wide Tokyo intersection', focalPoint: [.52, .50], aspect: 3840 / 2560, widths: [1280, 2560, 3840] },
  'central-lines': { id: 'central-lines', name: 'Grand Central Terminal', alt: 'Centered arched windows, vertical masonry and repeated lines inside Grand Central Terminal', focalPoint: [.50, .72], aspect: 3840 / 3669, widths: [1280, 2560, 3840] },
  'eagle-terrain': { id: 'eagle-terrain', name: 'Lauterbrunnen Valley', alt: 'An elevated view over tree lines, fields, rock walls and distant buildings in Lauterbrunnen', focalPoint: [.52, .50], aspect: 16 / 9, widths: [1280, 2560, 3840] },
  'owl-twilight': { id: 'owl-twilight', name: 'Börnste woodland at night', alt: 'A low-light woodland path with shadowed foliage and a visible track edge', focalPoint: [.53, .54], aspect: 3 / 2, widths: [1280, 2560, 3840] },
  'horse-pasture': { id: 'horse-pasture', name: 'Amisk Field', alt: 'A fenced pasture with near posts, conifers and a distant tree line', focalPoint: [.53, .59], aspect: 4 / 3, widths: [1280, 2560, 3840] },
  'chameleon-vegetation': { id: 'chameleon-vegetation', name: 'Doñana fern path', alt: 'Dense ferns and layered tree trunks beside a sunlit woodland bend', focalPoint: [.54, .51], aspect: 3 / 2, widths: [1280, 2560, 3840] },
  'dragonfly-wetland': { id: 'dragonfly-wetland', name: 'Lake Mead reed margin', alt: 'Fine vertical reeds, ripples and reflections at a shallow wetland edge', focalPoint: [.52, .50], aspect: 3840 / 3500, widths: [1280, 2560, 3840] },
  'deep-pelagic': { id: 'deep-pelagic', name: 'Open water at 500 m', alt: 'A small silver deep-sea smelt seen under expedition lighting against dark open water', focalPoint: [.55, .50], aspect: 16 / 9, widths: [1280, 1920] },
  'desert-prey': { id: 'desert-prey', name: 'Southern California desert', alt: 'A desert kangaroo rat at ground level on coarse sand in warm early light', focalPoint: [.55, .83], mobileFocalPoint: [.46, .58], aspect: 2048 / 1435, widths: [1280, 2048] },
  'hawaii-reef': { id: 'hawaii-reef', name: 'Hawaiʻi Island reef flat', alt: 'Small fish and low coral heads over shallow sandy reef in blue ocean light', focalPoint: [.52, .59], aspect: 4 / 3, widths: [1280, 2560, 3840] },
  'deep-aleutian': { id: 'deep-aleutian', name: 'Aleutian open water · 700 m', alt: 'A translucent red and white siphonophore and marine snow filmed with expedition light in dark Aleutian water', focalPoint: [.56, .48], aspect: 16 / 9, widths: [1280, 1920] },
  'deep-pacific': { id: 'deep-pacific', name: 'Pacific open water · 901 m', alt: 'A translucent lacey siphonophore photographed with expedition light in deep Pacific water', focalPoint: [.57, .63], aspect: 2779 / 2111, widths: [1280, 2560, 2779] },
  'deep-atlantic': { id: 'deep-atlantic', name: 'Atlantic open water · 700 m', alt: 'A diagonal translucent siphonophore seen under expedition light in dark Atlantic water', focalPoint: [.42, .47], mobileFocalPoint: [.37, .48], aspect: 16 / 9, widths: [1280, 1920] },
  'seagrass-mediterranean': { id: 'seagrass-mediterranean', name: 'La Ciotat seagrass, Mediterranean', alt: 'A low underwater view across Mediterranean seagrass into open blue water', focalPoint: [.57, .51], aspect: 4 / 3, widths: [1280, 2560, 3840] },
  'flynn-reef': { id: 'flynn-reef', name: 'Flynn Reef, Great Barrier Reef', alt: 'Reef fish above a coral slope with small crevices and blue open water', focalPoint: [.52, .48], aspect: 4 / 3, widths: [1280, 2560, 3840] },
  'canberra-reeds': { id: 'canberra-reeds', name: 'Still water, Canberra', alt: 'Sparse reeds and their reflections seen just above a still pool', focalPoint: [.46, .54], aspect: 1850 / 1200, widths: [960, 1850] },
  'scarlet-gilia': { id: 'scarlet-gilia', name: 'Scarlet gilia, Sierra Nevada', alt: 'Close view of a red tubular flower and buds in morning light', focalPoint: [.49, .47], aspect: 2400 / 1840, widths: [1280, 2400] },
  'oilbird-cave': { id: 'oilbird-cave', name: 'Cueva del Guácharo, Venezuela', alt: 'Layered limestone inside the dim Cueva del Guácharo near Caripe, Venezuela', focalPoint: [.50, .5], aspect: 1.5, widths: [1280, 2560, 3840] },
  'woodcock-litter': { id: 'woodcock-litter', name: 'Carpathian forest floor', alt: 'A low view over moist leaf litter, bark and moss in a Carpathian forest', focalPoint: [.49, .56], aspect: 1.5, widths: [1280, 2560, 3840] },
  'budgerigar-range': { id: 'budgerigar-range', name: 'West MacDonnell Ranges', alt: 'Sunlit grasses and scattered trees on a dry open Australian plain below a ridge', focalPoint: [.5, .53], aspect: 6016 / 4016, widths: [1280, 2560, 3840] },
  'assam-stream': { id: 'assam-stream', name: 'Khalihamari stream, Assam', alt: 'Actual shallow underwater zebrafish habitat with roots, suspended sediment and sunlight', focalPoint: [.44, .5], mobileFocalPoint: [.36, .5], aspect: 1200 / 740, widths: [800, 1200] },
  'owl-prairie': { id: 'owl-prairie', name: 'Minnesota prairie at dusk', alt: 'A tree and textured open prairie at dusk under a distant panel of pale clouds', focalPoint: [.59, .53], mobileFocalPoint: [.67, .53], aspect: 1.5, widths: [1280, 2400] },
};

export interface Category {
  id: CategoryId;
  name: string;
  number: string;
  description: string;
  focalPoint: string;
  initial: string;
}

export const categories: Category[] = [
  { id: 'humans', name: 'Humans', number: '01', description: 'How sight varies across people', focalPoint: '52% 50%', initial: 'protanopia' },
  { id: 'animals', name: 'Animals', number: '02', description: 'Seeing in a different spectrum', focalPoint: '51% 48%', initial: 'domestic-dog' },
  { id: 'birds', name: 'Birds', number: '03', description: 'Finding detail in the dark', focalPoint: '50% 50%', initial: 'barn-owl' },
  { id: 'fish', name: 'Fish', number: '04', description: 'Seeing at the waterline', focalPoint: '54% 45%', initial: 'four-eyed-fish' },
];

const machado = { label: 'Machado, Oliveira & Fernandes (2009)', url: 'https://pubmed.ncbi.nlm.nih.gov/19834201/' };

const openingPerspectives: Perspective[] = [
  {
    id: 'typical', category: 'humans', name: 'Typical vision', trait: 'Photographic reference', effect: 'reference', scene: 'city',
    description: 'An unchanged version of the source photograph provides a reference for comparison.',
    method: 'The renderer shows the image in standard RGB without a simulation transform.',
    limitation: 'The camera, display and viewing conditions all shape this reference. Individual human vision varies.',
    sources: [{ label: 'W3C · sRGB and linear light', url: 'https://www.w3.org/TR/css-color-4/#predefined-sRGB-linear' }],
  },
  {
    id: 'protanopia', category: 'humans', name: 'Protanopia', trait: 'Red–green colour vision', effect: 'protan', scene: 'city',
    description: 'Without the usual long-wavelength cone signal, some reds and greens are harder to tell apart. Reds can also appear darker.',
    method: 'The scene uses the published Machado 1.0 protan transform in linear sRGB. Compare the produce on either side of the divider.',
    limitation: 'This educational approximation represents colour confusions on an RGB display. Personal experience and viewing conditions vary.', sources: [machado],
  },
  {
    id: 'tritanopia', category: 'humans', name: 'Tritanopia', trait: 'Blue–yellow colour vision', effect: 'tritan', scene: 'city',
    description: 'The usual short-wavelength cone signal is absent. Some blues and greens are harder to distinguish, as are some yellows and pinks.',
    method: 'The scene uses the published Machado 1.0 tritan transform in linear sRGB.',
    limitation: 'This educational approximation represents colour confusions on an RGB display. Personal experience and viewing conditions vary.', sources: [machado],
  },
  {
    id: 'astigmatism', category: 'humans', name: 'Astigmatism', trait: 'Directional optical blur', effect: 'astigmatism', scene: 'city',
    description: 'Differences in optical power across orientations can make some edges look less sharp than others.',
    method: 'An elongated point-spread kernel redistributes light along an adjustable axis. Rotate it and look at the vertical and horizontal edges.',
    limitation: 'The angle describes the on-screen demonstration. The blur does not model a prescription, corneal geometry or accommodation.',
    sources: [
      { label: 'National Eye Institute · Refractive errors', url: 'https://www.nei.nih.gov/eye-health-information/eye-conditions-and-diseases/refractive-errors/types-refractive-errors' },
      { label: 'Adaptive optics study of astigmatic blur', url: 'https://pmc.ncbi.nlm.nih.gov/articles/PMC3458847/' },
    ],
    adjustment: { label: 'Blur direction', min: 0, max: 180, step: 5, initial: 25, unit: '°' },
  },
  {
    id: 'cataracts', category: 'humans', name: 'Cataracts', trait: 'Light scatter and glare', effect: 'cataract', scene: 'city',
    description: 'A clouded lens can scatter light, reducing contrast and producing glare around bright objects.',
    method: 'A broad scattering kernel spreads light from bright features across surrounding pixels. The veil softens local contrast.',
    limitation: 'The effect illustrates one optical mechanism. Cataract type, severity, colour changes and glare differ between people.',
    sources: [
      { label: 'National Eye Institute · Cataracts', url: 'https://www.nei.nih.gov/eye-health-information/eye-conditions-and-diseases/cataracts' },
      { label: 'Study of retinal light scatter in cataracts', url: 'https://pubmed.ncbi.nlm.nih.gov/16565008/' },
    ],
  },
  {
    id: 'domestic-dog', category: 'animals', name: 'Domestic dog', taxon: 'Canis lupus familiaris', trait: 'Two cone classes', effect: 'dog', scene: 'field', otherwiseIllustrative: true,
    description: 'Behavioural experiments indicate that dogs have two cone classes for colour vision. Some colours that humans distinguish readily are harder for dogs to separate.',
    method: 'A qualitative blue–yellow display map retains a luminance channel and a single opponent colour axis across the courtyard photograph.',
    limitation: 'RGB pixels lack the spectral data needed to predict canine cone responses. This illustrates a colour discrimination pattern, without modelling acuity or field of view.',
    sources: [
      { label: 'Neitz, Geist & Jacobs (1989)', url: 'https://pubmed.ncbi.nlm.nih.gov/2487095/' },
      { label: 'Kasparson et al. · Colour cues and brightness (2013)', url: 'https://pubmed.ncbi.nlm.nih.gov/23864600/' },
    ],
  },
  {
    id: 'barn-owl', category: 'birds', name: 'American barn owl', taxon: 'Tyto furcata pratincola', trait: 'Spatial detail in dim light', effect: 'owl', scene: 'forest', otherwiseIllustrative: true,
    description: 'Lab experiments with American barn owls (Tyto furcata pratincola) found that dimmer conditions shifted their peak sensitivity toward coarser patterns and lowered peak contrast sensitivity.',
    method: 'The illustration suppresses fine texture and redistributes tonal contrast in the dusk photograph. Compare the ripples with the larger shoreline shapes.',
    limitation: 'The scene is an illustration of spatial contrast. Display luminance, angular size and dark adaptation are uncalibrated on ordinary screens.',
    sources: [{ label: 'Orlowski, Harmening & Wagner (2012)', url: 'https://pubmed.ncbi.nlm.nih.gov/23220576/' }],
  },
  {
    id: 'four-eyed-fish', category: 'fish', name: 'Four-eyed fish', taxon: 'Anableps anableps', trait: 'Aerial and aquatic vision', effect: 'anableps', scene: 'water', otherwiseIllustrative: true,
    description: 'The greater four-eyed fish (Anableps anableps) swims at the surface. Each eye can receive light from air and water through separate optical regions.',
    method: 'Both fields are drawn from one split-level photograph with fixed image coordinates. Isolate the aerial or aquatic field to see how they can supply two views across the surface.',
    limitation: 'The boundary follows the approximate centre of the photographed waterline. The shading identifies the two fields without adjusting the optics or claiming a measured visual field.',
    sources: [{ label: 'Perez et al. (2017) · Eye development', url: 'https://pmc.ncbi.nlm.nih.gov/articles/PMC5394668/' }],
    adjustment: { label: 'Field to inspect', min: 0, max: 2, step: 1, initial: 0, unit: '', values: ['Both fields', 'Aerial field', 'Aquatic field'] },
  },
];

export const perspectives = categories.flatMap(({ id }) => [...openingPerspectives, ...phase3Perspectives].filter(item => item.category === id))
  .map(item => ({ ...item, scene: reviewedScenes[item.id] ?? item.scene, observation: observationHints[item.id] }));

export const asset = (name: string) => `${import.meta.env.BASE_URL}media/${name}`;

export function srcSet(name: string, widths: number[]) {
  return widths.map(width => `${asset(`${name}-${width}.webp`)} ${width}w`).join(', ');
}

export function sceneImageSizes(scene: Scene) {
  if (!scene.aspect) return '100vw';
  // Match the viewer's two-times backing-scale ceiling on high-density portrait displays.
  const densityLimit = Math.min(1, 2 / (window.devicePixelRatio || 1));
  return `(max-aspect-ratio: 4/5) calc(100svh * ${(scene.aspect * densityLimit).toFixed(3)}), 100vw`;
}
