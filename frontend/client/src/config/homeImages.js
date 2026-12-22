// Home page aur andar ke pages ki images. Har image theme ke saath badalti hai (gold / blue).
// src = themed image, fallback = agar file na mile to purani image (site kabhi khali nahi dikhegi).
import { themed } from './themeImages';

const slot = (name, fallback) => ({ src: themed(name), fallback });

export const HOME_IMAGES = {
  about: slot('networking', '/images/hero-auditorium.jpg'),
  featureBooths: slot('summit', '/images/expo-summit-hall.jpg'),
  featureSchedule: slot('keynote', '/images/expo-keynote-arena.jpg'),
  featureAnalytics: slot('convention', '/images/hero-globe-skyline.jpg'),
  featureAlerts: slot('skyline', '/images/expo-convention-ext.jpg'),
  cta: slot('skyline', '/images/expo-global-skyline.jpg'),
};

export const PAGE_IMAGES = {
  events: slot('keynote', '/images/expo-summit-hall.jpg'),
  about: slot('summit', '/images/expo-global-skyline.jpg'),
  features: slot('convention', '/images/expo-keynote-arena.jpg'),
  exhibitors: slot('hero', '/images/hero-auditorium.jpg'),
  contact: slot('networking', '/images/expo-convention-ext.jpg'),
  auth: slot('keynote', '/images/hero-auditorium.jpg'),
};