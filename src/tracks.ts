export type Track = { id: string; title: string; artist: string; source: number | { uri: string }; cover: number; user?: boolean };

export const covers = [
  require('../assets/covers/still-water.png'),
  require('../assets/covers/morning-fog.png'),
  require('../assets/covers/glass-hours.png'),
  require('../assets/covers/low-tide.png'),
  require('../assets/covers/open-air.png'),
];

// Original ambient pieces synthesized for this app.
export const bundled: Track[] = [
  { id: 'still-water', title: 'Still Water', artist: 'Aura Sessions', source: require('../assets/audio/still-water.mp3'), cover: covers[0] },
  { id: 'morning-fog', title: 'Morning Fog', artist: 'Aura Sessions', source: require('../assets/audio/morning-fog.mp3'), cover: covers[1] },
  { id: 'glass-hours', title: 'Glass Hours', artist: 'Aura Sessions', source: require('../assets/audio/glass-hours.mp3'), cover: covers[2] },
  { id: 'low-tide', title: 'Low Tide', artist: 'Aura Sessions', source: require('../assets/audio/low-tide.mp3'), cover: covers[3] },
];
