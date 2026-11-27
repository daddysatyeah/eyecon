# EYECON. asset licenses

## Studio codec notices

HEIC and HEIF fallback uses `libheif-js` 1.23.5 (LGPL-3.0), which includes libheif and its bundled codec notices. TIFF fallback uses `tiff` 7.1.3 and its MIT-licensed dependencies. The production build includes the upstream notices at `licenses/studio-codecs.txt`. The workers load as separate files. The EYECON source and lockfile identify the exact packages. To build against a compatible modified version, replace the corresponding npm dependency and rebuild with `npm run build`. [libheif-js source and build scripts](https://github.com/catdad-experiments/libheif-js) · [libheif source](https://github.com/strukturag/libheif) · [TIFF decoder source](https://github.com/image-js/tiff)

## Release scene photographs

The listed WebPs were proportionally resized from the credited files, with metadata stripped. The source licence applies to each set of derivatives. Width is listed in pixels and no variant exceeds the original width.

| Scene and delivered widths | Photographer and source | Original dimensions | Licence |
| --- | --- | --- | --- |
| `india-street` · 1280, 2560, 3840 px wide | Deeporaj, [Chandni Chowk, Old Delhi.JPG](https://commons.wikimedia.org/wiki/File:Chandni_Chowk%2C_Old_Delhi.JPG) | 5,184 × 2,912 | [CC BY-SA 4.0](https://creativecommons.org/licenses/by-sa/4.0/) |
| `india-market` · 1280, 2560, 3840 px wide | David Brossard, [Vegetable Market (13298406555).jpg](https://commons.wikimedia.org/wiki/File:Vegetable_Market_(13298406555).jpg) | 5,193 × 3,462 | [CC BY-SA 2.0](https://creativecommons.org/licenses/by-sa/2.0/) |
| `india-night-traffic` · 1280, 2560, 3072 px wide | Vyacheslav Argenberg, [Delhi, India, Rain, Street at night.jpg](https://commons.wikimedia.org/wiki/File:Delhi%2C_India%2C_Rain%2C_Street_at_night.jpg) | 3,072 × 2,048 | [CC BY 4.0](https://creativecommons.org/licenses/by/4.0/) |
| `india-crowd` · 1280, 2272 px wide | McKay Savage, [India - Delhi - 045 - Busy streets of Old Delhi (2146057903).jpg](https://commons.wikimedia.org/wiki/File:India_-_Delhi_-_045_-_Busy_streets_of_Old_Delhi_(2146057903).jpg) | 2,272 × 1,704 | [CC BY 2.0](https://creativecommons.org/licenses/by/2.0/) |
| `india-shop` · 800, 1325 px wide | pangalactic gargleblaster and the heart of gold, [Portrait of a Pan Shop Owner (17051683395).jpg](https://commons.wikimedia.org/wiki/File:Portrait_of_a_Pan_Shop_Owner_(17051683395).jpg) | 1,325 × 2,000 | [CC0 1.0](https://creativecommons.org/publicdomain/zero/1.0/) |
| `india-roofs` · 1280, 2560, 3840 px wide | Daniel VILLAFRUELA, [Jodhpur-Mehrangarh Fort-06-Blue city-20131011.jpg](https://commons.wikimedia.org/wiki/File:Jodhpur-Mehrangarh_Fort-06-Blue_city-20131011.jpg) | 5,472 × 3,648 | [CC BY-SA 3.0](https://creativecommons.org/licenses/by-sa/3.0/) |
| `india-courtyard` · 1280, 2560, 3840 px wide | Eigen023, [A courtyard.jpg](https://commons.wikimedia.org/wiki/File:A_courtyard.jpg) | 4,640 × 3,472 | [CC BY-SA 4.0](https://creativecommons.org/licenses/by-sa/4.0/) |
| `india-dusk` · 1280, 2560, 3840 px wide | HEMLATA PANERY, [Night lake.jpg](https://commons.wikimedia.org/wiki/File:Night_lake.jpg) | 4,000 × 3,000 | [CC BY-SA 4.0](https://creativecommons.org/licenses/by-sa/4.0/) |

The measured Zürich source remains in use for myopia and hypermetropia. The archerfish backdrop reuses the separately credited Brittany underwater photograph. The Secunderabad shopkeeper is the subject of the source photograph. The macular degeneration example models an effect on the viewer’s perception.

## Phase 5 distribution check

The production package retains the existing 176 WebP files and 18 field-recorded AAC files. The asset audit matches each perspective to its photo variants and each wildlife thumbnail to its source record. The review verified all eight field-recording scene records and retains the CC attribution, change notices and applicable ShareAlike terms. The project code and React-family MIT texts now ship alongside the existing font, Lucide and QR notices. [Source inventory](docs/phase5-references.json) · [React, React DOM and Scheduler](public/licenses/react.txt) · [EYECON code](public/licenses/eyecon.txt)

## Phase 4 field recordings and environment photographs

- Eight stereo environment beds and ten mono positional cues use field recordings. Source records identify the recordist, original format where documented, acquisition format, excerpt, edits and specific redistribution terms. Recordings distributed under CC BY 4.0 retain attribution and a change notice. The other recordings are CC0 or public domain as recorded in the individual entries. [Indian field recordings](docs/phase4-audio-india.md) · [Nature and monsoon recordings](docs/phase4-audio-nature.md)
- Sixteen responsive WebP files come from eight photographs. Their records identify the individual copyright holders, location, source and file changes. CC BY-SA derivatives retain the particular source licence. The photos illustrate the setting while audio can combine multiple documented recording locations. [India photo credits](docs/phase4-photos-india.md) · [Nature and monsoon photo credits](docs/phase4-audio-nature.md#photography-attribution)
- Production includes the credit records under `credits/` and links to them from Beyond Sight’s listening information. App icons are raster derivatives of the project’s existing iris mark. The browser QR generator is Kazuhiko Arase’s `qrcode-generator` under MIT. [Packaged licence](public/licenses/qrcode-generator.txt)

## Phase 3.3 Explore scenes

Fourteen source photographs were added for habitat, viewpoint or comparison corrections. The Western diamondback uses a separately stored registered alpha mask derived from its credited visible-light photograph. The Assam frame is a credited research dataset crop. All 30 wildlife identification thumbnails and 12 human visual examples retain their Phase 3.2 sources. [Photographic sources, original sizes, author credits, edits and rights](docs/phase33-sources.md)

## Phase 3.2 selector images and photographic studies

- The 30 wildlife thumbnails are cropped derivatives of photographs of the named taxa. Per-file records identify the authors, sources, edits, and licences. These include research and survey photographs for species and life stages that are rarely photographed in the wild. The individual ShareAlike terms apply to the derived WebPs. [Animal portraits](docs/phase32-animal-portraits.md) · [Bird portraits](docs/phase32-bird-portraits.md) · [Fish portraits](docs/phase32-fish-portraits.md)
- The 12 human thumbnails are cropped or resized photographs rendered by EYECON at 640 × 640 and encoded as 168 × 168 WebPs. They inherit the photography licences in this file. [Thumbnail methods and source map](docs/phase32-human-thumbnails.md)
- `eagle-rooftops.webp` is an 800 × 500 crop from `eagle-terrain-3840.webp`. Both scene samples use this same crop by kuhnmi under [CC BY 2.0](https://creativecommons.org/licenses/by/2.0/). [Original photograph](https://commons.wikimedia.org/wiki/File:Lauterbrunnen_Valley_(50094290591).jpg)
- `cat-stem-detail.webp` is a 1,080 × 465 crop from `field-3840.webp` by Lutz Blohm. The crop retains [CC BY-SA 2.0](https://creativecommons.org/licenses/by-sa/2.0/). [Original photograph](https://www.flickr.com/photos/pixelshowmeine/53767271233/)
- `goldfish-stone-detail.webp` is an 885 × 565 crop from `river-3840.webp` by Liquid Art, with Jovana Milanko in the source metadata. The crop retains [CC BY-SA 4.0](https://creativecommons.org/licenses/by-sa/4.0/). [Original photograph](https://commons.wikimedia.org/wiki/File:Drina_River_Starting_Point_Underwater_-_The_place_where_Piva_and_Tara_river_waters_meet.jpg)
- The flower scene reuses the existing matched Rudbeckia visible and UV-bandpass assets detailed below, including their registration and source credit.

Photographic rights remain with the attributed creators. The repository’s software license applies separately. ShareAlike photo derivatives distributed by EYECON retain the license shown below. The site serves the prepared photographs locally.

## Opening and category photography

| Use and local files | Photograph and author | Published original | Source used to prepare variants | License | EYECON adaptations |
| --- | --- | --- | --- | --- | --- |
| Opening, `hero-eye-{1280,2400,3840}.webp` and `hero-eye-mobile-900.webp` | [Right human eye](https://unsplash.com/photos/right-human-eye-_mzSK1mUnRE), Liam Welch | 5,184 × 2,916 | [Wikimedia Commons file](https://commons.wikimedia.org/wiki/File:Close_up_eye_(Unsplash).jpg), 3,840 × 2,160 Wikimedia rendition | [CC0 1.0](https://creativecommons.org/publicdomain/zero/1.0/), verified on Commons against the December 2015 Unsplash publication | Monochrome grade, local tonal shading, detail contrast, portrait crop, resizing, WebP encoding |
| Humans, `eye-humans-{640,1280}.webp` | [Iris Macro, Eye close-up](https://commons.wikimedia.org/wiki/File:Iris_Macro,_Eye_close-up_(11622304153).jpg), Matt Ming | 3,973 × 2,150 | Original camera photograph from the [Commons file](https://commons.wikimedia.org/wiki/File:Iris_Macro,_Eye_close-up_(11622304153).jpg) | [CC BY 2.0](https://creativecommons.org/licenses/by/2.0/) | Portrait crop, colour and contrast grade, resizing, WebP encoding |
| Animals, `eye-animals-{640,1280}.webp` | [Cat Eye Macro](https://commons.wikimedia.org/wiki/File:Cat_Eye_Macro.jpg), Leon Sorokin | 4,928 × 3,264 | [Wikimedia Commons file](https://commons.wikimedia.org/wiki/File:Cat_Eye_Macro.jpg), 3,840 × 2,543 Wikimedia rendition | [CC BY-SA 3.0](https://creativecommons.org/licenses/by-sa/3.0/) | Portrait crop, colour and contrast grade, resizing, WebP encoding |
| Birds, `eye-birds-{640,1280}.webp` | [Arara-vermelha — PARNA da Serra da Capivara](https://commons.wikimedia.org/wiki/File:Eye_of_the_Bird.jpg), LeonardoRamos | 4,244 × 2,829 | [Wikimedia Commons file](https://commons.wikimedia.org/wiki/File:Eye_of_the_Bird.jpg), 3,840 × 2,560 Wikimedia rendition | [CC BY-SA 4.0](https://creativecommons.org/licenses/by-sa/4.0/) | Portrait crop, colour and contrast grade, resizing, WebP encoding |
| Fish, `eye-fish-{640,1280}.webp` | [Fish Eye](https://commons.wikimedia.org/wiki/File:Fish_Eye_(23776771701).jpg), incidencematrix | 6,000 × 4,000 | [Wikimedia Commons file](https://commons.wikimedia.org/wiki/File:Fish_Eye_(23776771701).jpg), 3,840 × 2,560 Wikimedia rendition | [CC BY 2.0](https://creativecommons.org/licenses/by/2.0/) | Portrait crop, colour and contrast grade, resizing, WebP encoding |

The opening desktop images are 1,280 × 720, 2,400 × 1,350 and 3,840 × 2,160. The mobile composition is 900 × 1,600 and uses the same photograph. Every category portrait has 640 × 800 and 1,280 × 1,600 variants. All variants were cropped or reduced from their source dimensions.

## Prepared environments

Each scene is one genuine photograph used as the common source for its original and simulated views. The filenames below refer to locally hosted WebP derivatives. The 1280, 2560 and 3840 px editions were encoded from the corresponding 3840 px Wikimedia Commons image deliveries with no upscaling. Each edition retains its source composition and uses sRGB. Viewport crops and the interactive render are presentation changes. The variants and photographic adaptations retain the credit and license shown here.

| Scene and asset prefix | Original photograph and photographer | Original resolution | Redistribution license |
| --- | --- | --- | --- |
| Kabukichō street, `city-*` | [Colorful neon street signs in Kabukichō, Shinjuku, Tokyo](https://commons.wikimedia.org/wiki/File:Colorful_neon_street_signs_in_Kabukich%C5%8D,_Shinjuku,_Tokyo.jpg) by Basile Morin | 6,521 × 4,347 | [CC BY-SA 4.0](https://creativecommons.org/licenses/by-sa/4.0/) |
| Poppy field, `field-*` | [alles blüt](https://www.flickr.com/photos/pixelshowmeine/53767271233/) by Lutz Blohm, [rights verified by Wikimedia Commons](https://commons.wikimedia.org/wiki/File:Alles_bl%C3%BCt_-_Flickr_-_Lutz_Blohm.jpg) | 9,504 × 6,336 | [CC BY-SA 2.0](https://creativecommons.org/licenses/by-sa/2.0/) |
| Black Forest, `forest-*` | [Enchanted forest](https://commons.wikimedia.org/wiki/File:Enchanted_forest.jpg) by Klausrxt | 7,952 × 5,304 | [CC BY-SA 4.0](https://creativecommons.org/licenses/by-sa/4.0/) |
| Waterline, `water-*` | [Over under](https://commons.wikimedia.org/wiki/File:Over_under.jpg) by Albert Kok | 4,928 × 3,264 | [CC BY-SA 3.0](https://creativecommons.org/licenses/by-sa/3.0/) |

The source for the waterline photo leaves the location and water type unspecified. EYECON uses the over/under composition to illustrate the physical interface between air and water. The scene is illustrative of that interface and carries no habitat identification.

## Phase 3 scenes and measured channels

| Local assets | Creator and original | Source dimensions and derivatives | License |
| --- | --- | --- | --- |
| `street-depth-{1280,1760}.webp`, `street-depth-inverse.png` | [Gubelstrasse, Zürich, ZüriPano dataset](https://huggingface.co/datasets/prs-eth/ZuriPano), PaGeR authors | 4,096 × 2,048 panoramic camera frame and registered Leica scanner measurements. Rectilinear crop at 1,760 × 990, reduced to 1,280 × 720 for the smaller photo. Depth keeps its registration and validity mask. [Dataset revision, calibration samples and reproduction](docs/phase3-depth-source.md) | [CC BY 4.0](https://creativecommons.org/licenses/by/4.0/) |
| `mountains-*` | [The Dolomites from Seceda](https://commons.wikimedia.org/wiki/File:Odle,_Puez,_Sella_and_Langkofel_groups_from_Seceda,_South_Tyrol.jpg), NorbertNagel | 8,461 × 3,500. 1,280, 2,560 and 3,840 px WebPs from the 3,840 px standard delivery. | [CC BY-SA 4.0](https://creativecommons.org/licenses/by-sa/4.0/) |
| `grassland-*` | [Grasslands National Park](https://commons.wikimedia.org/wiki/File:Cloud_shadows_over_hills_in_Grasslands_National_Park.jpg), Ethan Sahagun | 4,654 × 2,909. 1,280, 2,560 and 3,840 px WebPs from the 3,840 px standard delivery. | [CC BY-SA 4.0](https://creativecommons.org/licenses/by-sa/4.0/) |
| `reef-*` | [Red Sea coral reef](https://commons.wikimedia.org/wiki/File:Gesundes_Korallenriff_im_Roten_Meer_1.jpg), Mausemarie | 4,000 × 3,000. 1,280, 2,560 and 3,840 px WebPs from the 3,840 px standard delivery. | [CC BY-SA 4.0](https://creativecommons.org/licenses/by-sa/4.0/) |
| `cavern-*` | [Cenote Dos Ojos](https://commons.wikimedia.org/wiki/File:Cenote_Dos_Ojos,_Yucat%C3%A1n,_M%C3%A9xico,_2025-12-23,_DD_41.jpg), Diego Delso, [delso.photo](https://delso.photo/) | 7,911 × 5,274. 1,280, 2,560 and 3,840 px WebPs from the 3,840 px standard delivery. Credit is also adjacent to the scene in the simulator. | [CC BY-SA 4.0](https://creativecommons.org/licenses/by-sa/4.0/) |
| `river-*` | [Drina headwaters underwater](https://commons.wikimedia.org/wiki/File:Drina_River_Starting_Point_Underwater_-_The_place_where_Piva_and_Tara_river_waters_meet.jpg), Liquid Art, with Jovana Milanko in embedded metadata | 4,200 × 2,800. 1,280, 2,560 and 3,840 px WebPs from the 3,840 px standard delivery. | [CC BY-SA 4.0](https://creativecommons.org/licenses/by-sa/4.0/) |
| `honeybee-{visible,uv}-{640,1180}.webp` | [Rudbeckia visible and UV-bandpass composite](https://commons.wikimedia.org/wiki/File:Flor_de_Rudbeckia_con_patrones_UV_vistos_con_filtro_paso_de_banda.jpg), Brandon Antonio Segura Torres and Priscilla Vieto Bonilla | 4,961 × 2,039 composite. Visually registered 1,180 × 1,416 crops from a 3,840 × 1,578 delivery, plus 640 × 768 derivatives. The creator describes the UV bandpass. Calibration, passband and possible fluorescence contribution are unspecified. | [CC BY-SA 4.0](https://creativecommons.org/licenses/by-sa/4.0/) |

Phase 3 raster preparation uses sRGB and WebP for photographic frames, lossless PNG for the numeric depth channels, and no enlargement above the source crop’s resolution. The [environment source record](docs/phase3-scene-sources.md) lists the full Wikimedia captions, pixel dimensions and framing decisions. The [research audit](docs/phase3-science-audit.md) records the paired flower registration. Original analytical diagrams are part of the [project software license](LICENSE). Phase 3 screenshots include the attributed photography under the same photographic terms.

## Phase 3.1 scene photographs

Twelve verified camera photographs were added for Explore. WebP conversion, downsampling, and any source crop are documented in the linked records. The new derivatives retain their source terms. The archived Phase 3 captures and the Phase 3.1 before-and-after pairs use both sets of credits.

| Local prefix | Photographer | Redistribution terms |
| --- | --- | --- |
| `eagle-terrain-*` | kuhnmi | CC BY 2.0 |
| `owl-twilight-*` | Dietmar Rabich / Wikimedia Commons. WebP and resizing by EYECON. | CC BY-SA 4.0 |
| `horse-pasture-*` | Ben Fedyniak | CC BY-SA 4.0 |
| `chameleon-vegetation-*` | Dacowars | CC BY-SA 4.0 |
| `dragonfly-wetland-*` | Andrew Cattoir / U.S. National Park Service | U.S. public domain |
| `dog-colours-*` | Peachyeung316 | CC BY-SA 4.0 |
| `open-water-*` | RobertoCostaPinto | CC BY-SA 4.0 |
| `under-surface-*` | Olivier Dugornay / Ifremer | CC BY 4.0 |
| `falcon-ridge-*` | Wolfgang Moroder | CC BY-SA 3.0 |
| `central-lines-*` | D. Benjamin Miller | CC0 1.0 |
| `crossing-lights-*` | Yiannis Theologos Michellis | CC0 1.0 |
| `deep-pelagic-*` | NOAA Ocean Exploration, Windows to the Deep 2021 | U.S. public domain with requested credit |

Original source links, exact image sizes, licences, colour preparation, and framing decisions are in the individual asset records. The Gubelstrasse and Drina headwaters photos were also reassigned to lessons for which their cues are useful. [Terrestrial scene sources](docs/phase31-landscape-sources.md) · [Additional scene sources](docs/phase31-additional-sources.md) · [Scene audit](SCENE-AUDIT.md)

## Interface assets

| Asset | Creator and source | License |
| --- | --- | --- |
| Manrope | [Manrope project authors](https://github.com/sharanda/manrope) | [SIL OFL 1.1](public/licenses/manrope.txt) |
| Instrument Serif | [Instrument Serif project authors](https://github.com/Instrument/instrument-serif) | [SIL OFL 1.1](public/licenses/instrument-serif.txt) |
| Space Mono | [Space Mono project authors](https://github.com/googlefonts/spacemono) | [SIL OFL 1.1](public/licenses/space-mono.txt) |
| Interface icons | [Lucide Contributors and Cole Bemis](https://github.com/lucide-icons/lucide) | [ISC with Feather MIT notices](public/licenses/lucide.txt) |
| EYECON iris mark and favicon | Original project artwork, vector | [Project software license](LICENSE) |

Fonts and interface icons are bundled locally. The desktop and mobile screenshot files in `docs/screenshots` include these assets and excerpts of the photographs credited above. The original photographic license terms continue to apply to those photographic excerpts.
