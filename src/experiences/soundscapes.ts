export interface Soundscape {
  id: string;
  name: string;
  place: string;
  bed: string;
  photoPosition?: string;
  accents: { file: string; name: string; x: number; z: number; at: number; repeat: number; moving?: boolean }[];
  guidance: [string, string, string];
}

export const soundscapes: Soundscape[] = [
  { id: 'market', name: 'Indian Street Market', place: 'Kolkata and Mumbai · Field recordings',
    bed: 'market-bed', photoPosition: '48% 73%', accents: [{ file: 'market-accent', name: 'Passing crowd', x: -3, z: -2, at: 10, repeat: 64, moving: true }],
    guidance: ['Pick out one nearby voice amid the crowd.', 'Follow the passing crowd as its position changes.', 'Listen for the space between a close sound and the broader market.'] },
  { id: 'village', name: 'Rural Indian Village', place: 'Uttar Pradesh · Field recordings',
    bed: 'village-bed', photoPosition: '53% 55%', accents: [{ file: 'village-accent', name: 'Hand pump', x: 3, z: -2, at: 15, repeat: 87 }],
    guidance: ['Notice the quiet rhythm of the animals and birds.', 'Locate the repeated hand-pump strokes to your right.', 'Which sounds stay in one place while the background changes?'] },
  { id: 'forest', name: 'Deep Forest', place: 'Woodland · Field recordings',
    bed: 'forest-bed', accents: [{ file: 'forest-creek', name: 'Flowing water', x: -3, z: -3, at: 6, repeat: 73 },
      { file: 'forest-steps', name: 'Forest footsteps', x: 3, z: -2, at: 24, repeat: 93, moving: true }],
    guidance: ['Follow the birds between pauses in their calls.', 'Find the flowing water and listen for its consistent direction.', 'Notice how a closer sound changes the sense of space.'] },
  { id: 'ocean', name: 'Ocean Shore', place: 'Outer Banks · Recorded shoreline',
    bed: 'ocean-bed', accents: [{ file: 'ocean-break', name: 'Breaking surf', x: 2, z: -2, at: 18, repeat: 79 }],
    guidance: ['Follow one wave from its first swell through its retreat.', 'Listen for the nearer breaking water against the broad shoreline.', 'Notice how the rhythm changes from one wave to the next.'] },
  { id: 'railway', name: 'Indian Railway Station', place: 'New Delhi · Recorded platform',
    bed: 'railway-bed', accents: [{ file: 'railway-accent', name: 'Passing train', x: -4, z: -3, at: 18, repeat: 99, moving: true }],
    guidance: ['Use the voices and footsteps to locate the platform around you.', 'Follow the train as the sound moves across the scene.', 'Listen for what stays audible as the train recedes.'] },
  { id: 'monsoon', name: 'Indian Monsoon', place: 'Kolkata · Roof rain and recorded monsoon thunder',
    bed: 'monsoon-bed', accents: [{ file: 'monsoon-thunder', name: 'Rolling thunder', x: -3, z: -4, at: 22, repeat: 116 },
      { file: 'monsoon-thunder-distant', name: 'Distant thunder', x: 3, z: -7, at: 65, repeat: 131 }],
    guidance: ['Notice the steady texture of the rain.', 'Pick out the closer drips and listen for their rhythm.', 'Listen for changes in distance as the storm shifts.'] },
  { id: 'city', name: 'Indian City', place: 'Chennai · Recorded traffic',
    bed: 'city-bed', photoPosition: '48% 71%', accents: [{ file: 'city-accent', name: 'Passing vehicle', x: -4, z: -2, at: 15, repeat: 69, moving: true }],
    guidance: ['Identify one vehicle and follow its movement.', 'Hear how the close pass separates from the broader road.', 'Listen for the gaps between groups of traffic.'] },
  { id: 'midnight', name: 'Midnight Silence', place: 'Nighttime · Field recordings',
    bed: 'midnight-bed', accents: [{ file: 'midnight-owl', name: 'Distant owl', x: 3, z: -5, at: 20, repeat: 86 }],
    guidance: ['Give your attention a moment to settle into the quiet.', 'Locate a single call amid the steady insect sounds.', 'Listen to the intervals. What changes during an apparent pause?'] },
];
