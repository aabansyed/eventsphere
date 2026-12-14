// Home page ki images. src = aap ki download ki hui nayi image,
// fallback = jab tak nayi image na ho, purani image chalegi (site kabhi khali nahi dikhegi).
// Nayi images yahan rakhein: client/public/images/home/
export const HOME_IMAGES = {
  about: { src: '/images/home/about-crowd.jpg', fallback: '/images/hero-auditorium.jpg' },
  featureBooths: { src: '/images/home/feature-booths.jpg', fallback: '/images/expo-summit-hall.jpg' },
  featureSchedule: { src: '/images/home/feature-schedule.jpg', fallback: '/images/expo-keynote-arena.jpg' },
  featureAnalytics: { src: '/images/home/feature-analytics.jpg', fallback: '/images/hero-globe-skyline.jpg' },
  featureAlerts: { src: '/images/home/feature-alerts.jpg', fallback: '/images/expo-convention-ext.jpg' },
  cta: { src: '/images/home/cta-night.jpg', fallback: '/images/expo-global-skyline.jpg' },
};

// Andar ke pages ke hero ki photos. Nayi photo yahan rakhein: client/public/images/pages/
export const PAGE_IMAGES = {
  events: { src: '/images/pages/events.jpg', fallback: '/images/expo-summit-hall.jpg' },
  exhibitors: { src: '/images/pages/exhibitors.jpg', fallback: '/images/hero-auditorium.jpg' },
  about: { src: '/images/pages/about.jpg', fallback: '/images/expo-global-skyline.jpg' },
  features: { src: '/images/pages/features.jpg', fallback: '/images/hero-globe-skyline.jpg' },
  contact: { src: '/images/pages/contact.jpg', fallback: '/images/expo-convention-ext.jpg' },
  auth: { src: '/images/pages/auth.jpg', fallback: '/images/hero-auditorium.jpg' },
};