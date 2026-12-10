import { useState } from 'react';
import { useTheme } from '../../context/ThemeContext';

const SERIES_BY_RANGE = {
  'Last 30 Days': {
    badge: '+24.8%',
    points: [28, 34, 30, 46, 42, 65, 58, 86, 82],
    labels: ['W1', 'W2', 'W3', 'W4', 'W5', 'W6', 'W7', 'W8', 'Now'],
  },
  'Last 90 Days': {
    badge: '+41.2%',
    points: [20, 26, 38, 35, 54, 62, 74, 80, 94],
    labels: ['M1', 'M1.5', 'M2', 'M2.5', 'M3', 'M3.5', 'M4', 'M4.5', 'Now'],
  },
};

export default function PerformanceAreaChart({ title = 'Performance Overview' }) {
  const { theme, themeId } = useTheme();
  const [range, setRange] = useState('Last 30 Days');
  const isLuxe = themeId === 'midnightLuxe';
  const stroke = isLuxe ? '#D4AF37' : '#477BFF';
  const glow = isLuxe ? '#F5E6C8' : '#42D6C5';

  const data = SERIES_BY_RANGE[range];
  const width = 420;
  const height = 165;
  const max = 100;
  const min = 0;

  const coords = data.points.map((v, i) => ({
    x: 12 + (i / (data.points.length - 1)) * (width - 24),
    y: height - 22 - ((v - min) / (max - min)) * (height - 46),
  }));

  const linePath = coords
    .map((c, i) => {
      if (i === 0) return `M ${c.x} ${c.y}`;
      const prev = coords[i - 1];
      const cx = (prev.x + c.x) / 2;
      return `C ${cx} ${prev.y}, ${cx} ${c.y}, ${c.x} ${c.y}`;
    })
    .join(' ');

  const areaPath = `${linePath} L ${coords[coords.length - 1].x} ${height - 14} L ${coords[0].x} ${height - 14} Z`;
  const peak = coords[coords.length - 2];

  return (
    <div className={`rounded-2xl border p-5 flex flex-col justify-between ${theme.cardClass}`}>
      <div className="flex items-center justify-between gap-2 mb-3">
        <h3 className="text-base font-bold text-white">{title}</h3>
        <select
          value={range}
          onChange={(e) => setRange(e.target.value)}
          aria-label="Chart time range"
          className={`px-3 py-1 rounded-lg text-xs border ${theme.inputClass}`}
        >
          <option>Last 30 Days</option>
          <option>Last 90 Days</option>
        </select>
      </div>

      <div className="relative">
        <svg viewBox={`0 0 ${width} ${height}`} className="w-full h-44 overflow-visible">
          <defs>
            <linearGradient id={`perf-grad-${themeId}`} x1="0" y1="0" x2="0" y2="1">
              <stop offset="0%" stopColor={stroke} stopOpacity="0.38" />
              <stop offset="100%" stopColor={stroke} stopOpacity="0" />
            </linearGradient>
          </defs>

          {/* Subtle grid lines */}
          {[36, 76, 116].map((gy) => (
            <line
              key={gy}
              x1="10"
              y1={gy}
              x2={width - 10}
              y2={gy}
              stroke="rgba(255,255,255,0.06)"
              strokeDasharray="4 4"
            />
          ))}

          <path d={areaPath} fill={`url(#perf-grad-${themeId})`} />
          <path d={linePath} fill="none" stroke={stroke} strokeWidth="2.8" strokeLinecap="round" />

          {/* Highlight Node */}
          <circle cx={peak.x} cy={peak.y} r="9" fill={glow} fillOpacity="0.2" />
          <circle cx={peak.x} cy={peak.y} r="4.2" fill="#FFFFFF" stroke={stroke} strokeWidth="2" />

          {/* Floating +24.8% Pill */}
          <g transform={`translate(${peak.x - 28}, ${peak.y - 30})`}>
            <rect
              width="58"
              height="22"
              rx="11"
              fill={isLuxe ? '#262014' : '#18263B'}
              stroke={glow}
              strokeOpacity="0.55"
            />
            <text
              x="29"
              y="14.5"
              textAnchor="middle"
              fill="#FFFFFF"
              fontSize="10.5"
              fontWeight="600"
            >
              {data.badge}
            </text>
          </g>
        </svg>
      </div>
    </div>
  );
}
