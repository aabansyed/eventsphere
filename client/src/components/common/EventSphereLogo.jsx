import { Link } from 'react-router-dom';
import { useTheme } from '../../context/ThemeContext';

export default function EventSphereLogo({ to = '/' }) {
  const { themeId, theme } = useTheme();
  const isLuxe = themeId === 'midnightLuxe';
  const gradId = isLuxe ? 'es-brand-luxe' : 'es-brand-noir';

  return (
    <Link to={to} className="inline-flex items-center gap-2 sm:gap-2.5 group select-none shrink-0">
      <svg
        width="32"
        height="34"
        viewBox="0 0 36 38"
        fill="none"
        xmlns="http://www.w3.org/2000/svg"
        className="h-[30px] w-[28px] sm:h-[34px] sm:w-[32px] transition-transform duration-300 group-hover:scale-105"
      >
        <defs>
          <linearGradient id={gradId} x1="4" y1="2" x2="32" y2="36" gradientUnits="userSpaceOnUse">
            {isLuxe ? (
              <>
                <stop offset="0%" stopColor="#F5E6C8" />
                <stop offset="50%" stopColor="#D4AF37" />
                <stop offset="100%" stopColor="#A6821E" />
              </>
            ) : (
              <>
                <stop offset="0%" stopColor="#42D6C5" />
                <stop offset="55%" stopColor="#477BFF" />
                <stop offset="100%" stopColor="#2654D8" />
              </>
            )}
          </linearGradient>
        </defs>
        <path
          d="M18 2L32.5 10.4V27.6L18 36L3.5 27.6V10.4L18 2Z"
          stroke={`url(#${gradId})`}
          strokeWidth="2.6"
          fill={isLuxe ? 'rgba(212,175,55,0.10)' : 'rgba(71,123,255,0.12)'}
        />
        <path
          d="M18 8.5L27 13.7V24.3L18 29.5L9 24.3V13.7L18 8.5Z"
          fill={`url(#${gradId})`}
          fillOpacity="0.22"
          stroke={`url(#${gradId})`}
          strokeWidth="1.5"
        />
        <circle cx="18" cy="19" r="3.4" fill={`url(#${gradId})`} />
        <path
          d="M18 15.6V8.5M21.2 20.8L27 24.3M14.8 20.8L9 24.3"
          stroke={`url(#${gradId})`}
          strokeWidth="1.5"
          strokeLinecap="round"
        />
      </svg>
      <span className="max-[299px]:hidden max-[359px]:text-[15px] text-[17px] sm:text-[20px] tracking-[-0.02em] leading-none">
        <span className="font-bold text-white">Event</span>
        <span className={`font-medium transition-colors duration-300 ${theme.sphereWordClass}`}>
          Sphere
        </span>
      </span>
    </Link>
  );
}