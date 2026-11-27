import type { Scene } from './perspective-types';

export const releaseScenes = {
  'india-street': { id: 'india-street', name: "Chandni Chowk, Delhi", alt: "A pedestrian, storefronts, scooters and cars in daylight on a Delhi street", focalPoint: [0.52,0.54], aspect: 5184 / 2912, widths: [1280,2560,3840] },
  'india-market': { id: 'india-market', name: "Vegetable market, Mysuru", alt: "Vendors surrounded by orange carrots, red produce and green vegetables in Mysuru", focalPoint: [0.52,0.67], aspect: 5193 / 3462, widths: [1280,2560,3840] },
  'india-night-traffic': { id: 'india-night-traffic', name: "Connaught Place, Delhi", alt: "Motorcycles and bright traffic lights reflected on a wet Delhi road at night", focalPoint: [0.42,0.5], aspect: 3072 / 2048, widths: [1280,2560,3072] },
  'india-crowd': { id: 'india-crowd', name: "Old Delhi market street", alt: "Rickshaws and pedestrians in a crowded Delhi market street", focalPoint: [0.5,0.53], aspect: 2272 / 1704, widths: [1280,2272] },
  'india-shop': { id: 'india-shop', name: "Paan shop, Secunderabad", alt: "A paan shopkeeper facing the camera, with the shop visible behind him", focalPoint: [0.5,0.36], aspect: 1325 / 2000, widths: [800,1325] },
  'india-roofs': { id: 'india-roofs', name: "Brahmani Puri, Jodhpur", alt: "Fort masonry and densely layered rooftops in Jodhpur", focalPoint: [0.48,0.53], aspect: 5472 / 3648, widths: [1280,2560,3840] },
  'india-courtyard': { id: 'india-courtyard', name: "Courtyard, Kerala", alt: "Stone paving, flowering plants and a gate at the end of a Kerala courtyard", focalPoint: [0.55,0.57], aspect: 4640 / 3472, widths: [1280,2560,3840] },
  'india-dusk': { id: 'india-dusk', name: "Lake Pichola, Udaipur", alt: "Rippled water and shadowed shoreline structures in fading light at Lake Pichola", focalPoint: [0.5,0.53], aspect: 4000 / 3000, widths: [1280,2560,3840] },
} satisfies Record<string, Scene>;

export const releaseSceneCredits = {
  'india-street': ["Chandni Chowk, Old Delhi","Deeporaj","https://commons.wikimedia.org/wiki/File:Chandni_Chowk%2C_Old_Delhi.JPG","CC BY-SA 4.0","https://creativecommons.org/licenses/by-sa/4.0/"],
  'india-market': ["Vegetable Market (13298406555)","David Brossard","https://commons.wikimedia.org/wiki/File:Vegetable_Market_(13298406555).jpg","CC BY-SA 2.0","https://creativecommons.org/licenses/by-sa/2.0/"],
  'india-night-traffic': ["Delhi, India, Rain, Street at night","Vyacheslav Argenberg","https://commons.wikimedia.org/wiki/File:Delhi%2C_India%2C_Rain%2C_Street_at_night.jpg","CC BY 4.0","https://creativecommons.org/licenses/by/4.0/"],
  'india-crowd': ["India - Delhi - 045 - Busy streets of Old Delhi (2146057903)","McKay Savage","https://commons.wikimedia.org/wiki/File:India_-_Delhi_-_045_-_Busy_streets_of_Old_Delhi_(2146057903).jpg","CC BY 2.0","https://creativecommons.org/licenses/by/2.0/"],
  'india-shop': ["Portrait of a Pan Shop Owner (17051683395)","pangalactic gargleblaster and the heart of gold","https://commons.wikimedia.org/wiki/File:Portrait_of_a_Pan_Shop_Owner_(17051683395).jpg","CC0 1.0","https://creativecommons.org/publicdomain/zero/1.0/"],
  'india-roofs': ["Jodhpur-Mehrangarh Fort-06-Blue city-20131011","Daniel VILLAFRUELA","https://commons.wikimedia.org/wiki/File:Jodhpur-Mehrangarh_Fort-06-Blue_city-20131011.jpg","CC BY-SA 3.0","https://creativecommons.org/licenses/by-sa/3.0/"],
  'india-courtyard': ["A courtyard","Eigen023","https://commons.wikimedia.org/wiki/File:A_courtyard.jpg","CC BY-SA 4.0","https://creativecommons.org/licenses/by-sa/4.0/"],
  'india-dusk': ["Night lake","HEMLATA PANERY","https://commons.wikimedia.org/wiki/File:Night_lake.jpg","CC BY-SA 4.0","https://creativecommons.org/licenses/by-sa/4.0/"],
} as const;
