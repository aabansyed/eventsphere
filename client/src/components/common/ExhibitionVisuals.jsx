import { useTheme } from '../../context/ThemeContext';
import Img from './Img';

const FALLBACK_IMAGES = [
  '/images/expo-summit-hall.jpg',
  '/images/expo-convention-ext.jpg',
  '/images/expo-keynote-arena.jpg',
  '/images/expo-global-skyline.jpg',
];

/**
 * Photorealistic Exhibition Media Card using verified local photography assets
 * with subtle theme-matched vignette grading.
 */
export function ExpoHallIllustration({ src, alt = 'EventSphere Exhibition Pavilion', variant = 0, className = 'w-full h-44' }) {
  const { themeId } = useTheme();
  const isLuxe = themeId === 'midnightLuxe';
  const imageSrc = src || FALLBACK_IMAGES[variant % FALLBACK_IMAGES.length];

  return (
    <div className={`relative overflow-hidden rounded-xl bg-black/40 ${className}`}>
      <Img
        src={imageSrc}
        alt={alt}
        className="w-full h-full object-cover transition-transform duration-500 group-hover:scale-105"
      />
      <div
        className="absolute inset-0 pointer-events-none"
        style={{
          background: isLuxe
            ? 'linear-gradient(180deg, rgba(23,23,23,0.08) 0%, rgba(23,23,23,0.55) 100%)'
            : 'linear-gradient(180deg, rgba(11,18,32,0.08) 0%, rgba(11,18,32,0.58) 100%)',
        }}
      />
    </div>
  );
}