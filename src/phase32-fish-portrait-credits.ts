const ccBy = 'https://creativecommons.org/licenses/by/4.0/';
const ccBySa = 'https://creativecommons.org/licenses/by-sa/4.0/';
const survey = 'https://repository.library.noaa.gov/view/noaa/16391';
const noaaCopyright = 'https://www.fisheries.noaa.gov/national/about-us/website-policies-and-disclaimers#copyright-policy';

export const fishPortraitCredits = {
  'four-eyed-fish': [
    'Anableps anableps 01.jpg · Portrait crop',
    'H. Zell',
    'https://commons.wikimedia.org/wiki/File:Anableps_anableps_01.jpg',
    'CC BY-SA 3.0',
    'https://creativecommons.org/licenses/by-sa/3.0/',
  ],
  barreleye: [
    'Barreleye specimen · Survey Fishes, p. 68 · Portrait crop',
    'Daniel J. Kamikawa / NOAA Fisheries',
    survey,
    'U.S. public domain',
    survey,
  ],
  goldfish: [
    'Carassius auratus auratus (goldfish) 1.jpg · Portrait crop',
    'James St. John',
    'https://commons.wikimedia.org/wiki/File:Carassius_auratus_auratus_(goldfish)_1.jpg',
    'CC BY 2.0',
    'https://creativecommons.org/licenses/by/2.0/',
  ],
  lanternfish: [
    'Evermann’s lanternfish · Parasite 25:58, Fig. 1A · Portrait crop',
    'Susumu Ohtsuka, Jun Nishikawa and Geoffrey A. Boxshall',
    'https://www.parasite-journal.org/articles/parasite/pdf/2018/01/parasite180123.pdf',
    'CC BY 4.0',
    ccBy,
  ],
  archerfish: [
    'Toxotes chatareus 4zz.jpg · Portrait crop',
    'David J. Stang',
    'https://commons.wikimedia.org/wiki/File:Toxotes_chatareus_4zz.jpg',
    'CC BY-SA 4.0',
    ccBySa,
  ],
  hammerhead: [
    'Scalloped hammerhead shark · Portrait crop',
    'NOAA Fisheries',
    'https://www.fisheries.noaa.gov/species/scalloped-hammerhead-shark',
    'U.S. public domain',
    noaaCopyright,
  ],
  triggerfish: [
    'Picasso Triggerfish - Rhinecanthus aculeatus.jpg · Portrait crop',
    'Francois Libert',
    'https://commons.wikimedia.org/wiki/File:Picasso_Triggerfish_-_Rhinecanthus_aculeatus.jpg',
    'CC BY-SA 2.0',
    'https://creativecommons.org/licenses/by-sa/2.0/',
  ],
  loosejaw: [
    'Shortnose loosejaw specimen · Survey Fishes, p. 101 · Portrait crop',
    'Daniel J. Kamikawa / NOAA Fisheries',
    survey,
    'U.S. public domain',
    survey,
  ],
  cavefish: [
    'Live Pachón cavefish · Subterranean Biology 21, Fig. 2A · Portrait crop and contrast adjustment',
    'Luis Espinasa, Natalie Bonaroti, Jae Wong, Karen Pottin, Eric Queinnec and Sylvie Rétaux',
    'https://doi.org/10.3897/subtbiol.21.11046',
    'CC BY 4.0',
    ccBy,
  ],
  zebrafish: [
    'Six-day-old zebrafish larva · Frontiers in Physics 9, Fig. 1B · Portrait crop',
    'Haider Zaki, Enkeleida Lushi and Kristen E. Severi',
    'https://doi.org/10.3389/fphy.2021.678600',
    'CC BY 4.0',
    ccBy,
  ],
} as const;
