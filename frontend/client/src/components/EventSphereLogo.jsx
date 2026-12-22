export default function EventSphereLogo({ themeId, sphereWordColor }) {
  const isLuxe = themeId === 'midnightLuxe';
  const gradId = isLuxe ? 'es-hex-gold' : 'es-hex-blue';

  return (
    <a href="#home" className="inline-flex items-center gap-2.5 group select-none">
      <svg
        width="32"
        height="34"
        viewBox="0 0 36 38"
        fill="none"
        xmlns="http://www.w3.org/2000/svg"
        className="transition-transform duration-300 group-hover:scale-105"
      >
        <defs>
          <linearGradient id={gradId} x1="4" y1="2" x2="32" y2="36" gradientUnits="userSpaceOnUse">
            {isLuxe ? (
              <>
                <stop offset="0%" stopColor="#F8D882" />
                <stop offset="50%" stopColor="#DCA43E" />
                <stop offset="100%" stopColor="#A9701B" />
              </>
            ) : (
              <>
                <stop offset="0%" stopColor="#66C7FF" />
                <stop offset="50%" stopColor="#2680F5" />
                <stop offset="100%" stopColor="#1245B8" />
              </>
            )}
          </linearGradient>
        </defs>
        <path
          d="M18 2L32.5 10.4V27.6L18 36L3.5 27.6V10.4L18 2Z"
          stroke={`url(#${gradId})`}
          strokeWidth="2.8"
          fill={isLuxe ? 'rgba(229,184,92,0.10)' : 'rgba(56,189,248,0.12)'}
        />
        <path
          d="M18 8.5L27 13.7V24.3L18 29.5L9 24.3V13.7L18 8.5Z"
          fill={`url(#${gradId})`}
          fillOpacity="0.22"
          stroke={`url(#${gradId})`}
          strokeWidth="1.6"
        />
        <circle cx="18" cy="19" r="3.6" fill={`url(#${gradId})`} />
        <path
          d="M18 15.4V8.5M21.2 20.8L27 24.3M14.8 20.8L9 24.3"
          stroke={`url(#${gradId})`}
          strokeWidth="1.6"
          strokeLinecap="round"
        />
      </svg>
      <span className="text-[20px] tracking-[-0.02em] leading-none">
        <span className="font-bold text-white">Event</span>
        <span className={`font-medium transition-colors duration-300 ${sphereWordColor}`}>
          Sphere
        </span>
      </span>
    </a>
  );
}
