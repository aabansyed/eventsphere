// 3D scenes ke matte rang (har theme ka apna). Matte = roughness zyada, metalness 0, rang halke aur flat.
export const PALETTES_3D = {
  midnightLuxe: {
    floor: '#2B2622',
    strip: '#35302A',
    // brass, haddi (bone), terracotta, sage, umber
    booths: ['#C2A266', '#D9CCB0', '#B5654A', '#8A9A78', '#4A433A'],
    sphere: '#E9DDC3',
    ring: '#C2A266',
    visitor: '#EADFC8',
    status: { available: '#8A9A78', reserved: '#CF9B4E', booked: '#B4604B' },
    light: { key: '#FFEBCB', fill: '#7A6A58', ground: '#0E0D0B' },
    accent: '#C2A266',
  },
  noirModern: {
    floor: '#1E252E',
    strip: '#27303B',
    // denim, mist, sage-teal, clay coral, slate
    booths: ['#6F8FC9', '#CBD5E3', '#78B5AA', '#C98873', '#3B4656'],
    sphere: '#E7ECF3',
    ring: '#6F8FC9',
    visitor: '#DDE5F0',
    status: { available: '#78B5AA', reserved: '#D4A85F', booked: '#C27A6A' },
    light: { key: '#EAF1FF', fill: '#566175', ground: '#080B0F' },
    accent: '#78B5AA',
  },
};