// Theme ke hisaab se images: Midnight Luxe = gold-*, Noir Modern = blue-*
// Sari files client/public/images/themed/ mein hain. Koi image badalni ho to usi naam se nayi file rakh dein.

const PREFIX = { midnightLuxe: 'gold', noirModern: 'blue' };

// Data mein jo purane image paths likhe hain, wo yahan themed image ban jate hain
const SLOT_FOR = {
  '/images/hero-auditorium.jpg': 'hero',
  '/images/hero-globe-skyline.jpg': 'hero',
  '/images/expo-summit-hall.jpg': 'summit',
  '/images/expo-convention-ext.jpg': 'convention',
  '/images/expo-keynote-arena.jpg': 'keynote',
  '/images/expo-global-skyline.jpg': 'skyline',
};

export const themed = (slot) => `/images/themed/{theme}-${slot}.jpg`;

export function resolveImage(path, themeId) {
  if (!path) return path;
  const full = SLOT_FOR[path] ? themed(SLOT_FOR[path]) : path;
  return full.replace('{theme}', PREFIX[themeId] || 'gold');
}

// Jin events ka official poster hai (event detail page par dikhta hai)
export const EVENT_POSTERS = {
  'expo-3': themed('poster-fintech'),
  'expo-4': themed('poster-mena'),
};