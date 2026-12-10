export default function MidnightLuxeBackdrop() {
  // Deterministic audience silhouettes in perspective rows
  const audienceRows = [
    { y: 695, count: 34, scale: 0.72, opacity: 0.45 },
    { y: 725, count: 30, scale: 0.86, opacity: 0.65 },
    { y: 760, count: 26, scale: 1.02, opacity: 0.85 },
    { y: 805, count: 22, scale: 1.2, opacity: 0.96 },
  ];

  return (
    <div className="absolute inset-0 overflow-hidden pointer-events-none select-none bg-[#070709]">
      {/* Warm luxury ambient glows */}
      <div
        className="absolute -top-32 -left-24 w-[620px] h-[520px] rounded-full opacity-35 blur-[120px]"
        style={{
          background: 'radial-gradient(circle, rgba(212,162,72,0.28) 0%, rgba(7,7,9,0) 70%)',
        }}
      />
      <div
        className="absolute top-[10%] right-[14%] w-[640px] h-[540px] rounded-full opacity-60 blur-[110px]"
        style={{
          background:
            'radial-gradient(circle, rgba(46,91,184,0.38) 0%, rgba(212,162,72,0.16) 45%, rgba(7,7,9,0) 75%)',
        }}
      />

      {/* Auditorium Stage & Gold Ribbons Vector Scene */}
      <svg
        viewBox="0 0 1600 900"
        preserveAspectRatio="xMidYMid slice"
        className="absolute inset-0 w-full h-full"
        xmlns="http://www.w3.org/2000/svg"
      >
        <defs>
          <linearGradient id="ml-stage-screen" x1="0" y1="0" x2="1" y2="1">
            <stop offset="0%" stopColor="#13254D" />
            <stop offset="45%" stopColor="#264C96" />
            <stop offset="75%" stopColor="#1B356B" />
            <stop offset="100%" stopColor="#0C1732" />
          </linearGradient>

          <radialGradient id="ml-screen-glow" cx="50%" cy="50%" r="55%">
            <stop offset="0%" stopColor="#7AB3FF" stopOpacity="0.48" />
            <stop offset="55%" stopColor="#2A58B5" stopOpacity="0.22" />
            <stop offset="100%" stopColor="#070709" stopOpacity="0" />
          </radialGradient>

          <linearGradient id="ml-gold-ribbon" x1="0" y1="0" x2="1" y2="1">
            <stop offset="0%" stopColor="#F5D37E" stopOpacity="0.65" />
            <stop offset="45%" stopColor="#C98F32" stopOpacity="0.35" />
            <stop offset="100%" stopColor="#2B1D0A" stopOpacity="0.05" />
          </linearGradient>

          <linearGradient id="ml-gold-line" x1="0" y1="0" x2="1" y2="0">
            <stop offset="0%" stopColor="#F4D382" stopOpacity="0" />
            <stop offset="50%" stopColor="#F4D382" stopOpacity="0.7" />
            <stop offset="100%" stopColor="#C28628" stopOpacity="0" />
          </linearGradient>

          <linearGradient id="ml-banner-grad" x1="0" y1="0" x2="0" y2="1">
            <stop offset="0%" stopColor="#16284F" stopOpacity="0.95" />
            <stop offset="100%" stopColor="#090D18" stopOpacity="0.9" />
          </linearGradient>

          <linearGradient id="ml-beam" x1="0" y1="0" x2="0" y2="1">
            <stop offset="0%" stopColor="#E9C375" stopOpacity="0.24" />
            <stop offset="100%" stopColor="#E9C375" stopOpacity="0" />
          </linearGradient>
        </defs>

        {/* Subtle flowing dark satin waves on left */}
        <path
          d="M-80 180 C160 120, 260 280, 120 430 C-10 570, 180 760, 420 880 L-80 920 Z"
          fill="#110E0A"
          opacity="0.75"
        />
        <path
          d="M-40 160 C180 100, 290 270, 140 420"
          stroke="url(#ml-gold-line)"
          strokeWidth="1.5"
          fill="none"
          opacity="0.35"
        />

        {/* Conference Stage Perspective Architecture (Right-Center) */}
        <g transform="translate(110, 0)">
          {/* Subtle light beams from ceiling */}
          <polygon points="820,45 640,660 980,660" fill="url(#ml-beam)" opacity="0.55" />
          <polygon points="1030,55 900,660 1240,660" fill="url(#ml-beam)" opacity="0.4" />

          {/* Overhead Circular Lighting Truss Rigs */}
          <g stroke="#B89B64" strokeOpacity="0.32" fill="none">
            <ellipse cx="955" cy="96" rx="225" ry="52" strokeWidth="5" />
            <ellipse cx="955" cy="96" rx="205" ry="44" strokeWidth="1.5" strokeDasharray="8 10" />
            <ellipse cx="955" cy="128" rx="165" ry="36" strokeWidth="3.5" strokeOpacity="0.45" />
            <ellipse cx="955" cy="154" rx="115" ry="24" strokeWidth="2" strokeOpacity="0.5" />
          </g>

          {/* Truss ring spotlight nodes */}
          {Array.from({ length: 16 }).map((_, idx) => {
            const angle = (idx / 16) * Math.PI * 2;
            const cx = 955 + Math.cos(angle) * 215;
            const cy = 96 + Math.sin(angle) * 48;
            return (
              <circle
                key={idx}
                cx={cx}
                cy={cy}
                r="2.6"
                fill="#FFE09C"
                opacity={Math.sin(angle) > 0 ? 0.85 : 0.35}
              />
            );
          })}

          {/* Vertical Hanging Banners */}
          <g>
            {/* Left banner */}
            <rect x="655" y="210" width="46" height="190" rx="2" fill="url(#ml-banner-grad)" stroke="#3B5B9C" strokeOpacity="0.45" />
            <circle cx="678" cy="272" r="10" fill="#E5B85C" fillOpacity="0.25" stroke="#E5B85C" strokeWidth="1.2" />
            <rect x="665" y="294" width="26" height="3" rx="1.5" fill="#DCE6FF" opacity="0.55" />
            <rect x="669" y="302" width="18" height="2" rx="1" fill="#DCE6FF" opacity="0.35" />

            {/* Mid-left banner */}
            <rect x="718" y="245" width="38" height="150" rx="2" fill="url(#ml-banner-grad)" stroke="#3B5B9C" strokeOpacity="0.35" />
            <circle cx="737" cy="296" r="8" fill="#E5B85C" fillOpacity="0.22" stroke="#E5B85C" strokeWidth="1" />

            {/* Mid-right banner */}
            <rect x="1154" y="220" width="48" height="185" rx="2" fill="url(#ml-banner-grad)" stroke="#3B5B9C" strokeOpacity="0.45" />
            <circle cx="1178" cy="278" r="10" fill="#E5B85C" fillOpacity="0.25" stroke="#E5B85C" strokeWidth="1.2" />
            <rect x="1164" y="299" width="28" height="3" rx="1.5" fill="#DCE6FF" opacity="0.55" />

            {/* Far-right vertical pillar */}
            <rect x="1268" y="130" width="22" height="450" fill="#171619" opacity="0.85" />
            <rect x="1287" y="130" width="3" height="450" fill="#E5B85C" opacity="0.22" />
          </g>

          {/* Main Stage Screen Ambient Glow */}
          <ellipse cx="955" cy="365" rx="290" ry="175" fill="url(#ml-screen-glow)" />

          {/* Main Stage LED Screen */}
          <g>
            <rect
              x="770"
              y="240"
              width="370"
              height="225"
              rx="4"
              fill="url(#ml-stage-screen)"
              stroke="#5A87D6"
              strokeOpacity="0.45"
              strokeWidth="1.5"
            />
            {/* Abstract digital wave inside screen */}
            <path
              d="M770 400 C850 350, 920 430, 1010 355 C1065 310, 1110 340, 1140 315 L1140 465 L770 465 Z"
              fill="#0A1530"
              opacity="0.6"
            />
            {/* Center Hexagon Logo on Stage Screen */}
            <g transform="translate(955, 326)">
              <path
                d="M0 -30 L26 -15 V15 L0 30 L-26 15 V-15 Z"
                fill="rgba(229,184,92,0.14)"
                stroke="#F2CA72"
                strokeWidth="3.2"
              />
              <path
                d="M0 -18 L15 -9 V9 L0 18 L-15 9 V-9 Z"
                fill="rgba(229,184,92,0.2)"
                stroke="#F2CA72"
                strokeWidth="1.6"
              />
              <circle cx="0" cy="0" r="5" fill="#F2CA72" />
            </g>
            <text
              x="955"
              y="392"
              textAnchor="middle"
              fill="#FFFFFF"
              fontSize="24"
              fontWeight="600"
              fontFamily="Plus Jakarta Sans, Inter, sans-serif"
              letterSpacing="-0.5"
              opacity="0.92"
            >
              Event<tspan fill="#E5C072" fontWeight="400">Sphere</tspan>
            </text>
          </g>

          {/* Stage Floor & Presenters */}
          <rect x="740" y="485" width="430" height="32" rx="3" fill="#0B0E17" />
          <line x1="740" y1="485" x2="1170" y2="485" stroke="#85A7E8" strokeOpacity="0.45" strokeWidth="1.5" />

          {/* Speaker silhouettes on stage */}
          {[835, 895, 955, 1020, 1085].map((sx, i) => (
            <g key={i} transform={`translate(${sx}, 460)`} opacity="0.9">
              <circle cx="0" cy="0" r="4.5" fill="#0A0B0F" />
              <path d="M-7 18 C-7 8, 7 8, 7 18 L8 28 H-8 Z" fill="#0A0B0F" />
            </g>
          ))}

          {/* Seated Auditorium Audience Rows */}
          {audienceRows.map((row, rowIdx) =>
            Array.from({ length: row.count }).map((_, colIdx) => {
              const x = 510 + colIdx * (820 / row.count) + (rowIdx % 2 === 0 ? 0 : 12);
              const jitterY = ((colIdx * 7 + rowIdx * 13) % 9) - 4;
              return (
                <g
                  key={`${rowIdx}-${colIdx}`}
                  transform={`translate(${x}, ${row.y + jitterY}) scale(${row.scale})`}
                  opacity={row.opacity}
                >
                  <circle cx="0" cy="-16" r="8" fill="#0B0A0D" />
                  <path
                    d="M-15 16 C-15 -3, 15 -3, 15 16 Z"
                    fill="#09080A"
                    stroke="#E5B85C"
                    strokeOpacity="0.12"
                    strokeWidth="0.8"
                  />
                </g>
              );
            })
          )}
        </g>

        {/* Sweeping Golden Satin Waves on Right & Bottom */}
        <path
          d="M1160 890 C1310 810, 1450 690, 1620 470 L1620 910 Z"
          fill="url(#ml-gold-ribbon)"
          opacity="0.42"
        />
        <path
          d="M1060 905 C1260 855, 1460 725, 1615 445"
          stroke="url(#ml-gold-line)"
          strokeWidth="2.4"
          fill="none"
          opacity="0.7"
        />
        <path
          d="M1360 120 C1475 210, 1555 310, 1620 420"
          stroke="url(#ml-gold-line)"
          strokeWidth="2"
          fill="none"
          opacity="0.55"
        />
      </svg>

      {/* Left & Bottom Seamless Vignette Mask for High Text Readability */}
      <div
        className="absolute inset-0"
        style={{
          background:
            'linear-gradient(90deg, #070709 0%, #070709 30%, rgba(7,7,9,0.82) 48%, rgba(7,7,9,0.22) 72%, rgba(7,7,9,0.35) 100%)',
        }}
      />
      <div
        className="absolute inset-x-0 bottom-0 h-36"
        style={{
          background: 'linear-gradient(to top, #070709 0%, rgba(7,7,9,0.6) 45%, transparent 100%)',
        }}
      />
    </div>
  );
}
