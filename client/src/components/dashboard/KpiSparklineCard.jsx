import { useTheme } from '../../context/ThemeContext';

/**
 * KPI card matching the EventSphere dashboard design:
 * Left icon badge + bold figure + growth delta + right glowing SVG sparkline.
 */
export default function KpiSparklineCard({
  icon: Icon,
  value,
  label,
  delta,
  points = [18, 28, 22, 36, 30, 48, 42, 60],
  strokeColor,
}) {
  const { theme, themeId } = useTheme();
  const isLuxe = themeId === 'midnightLuxe';
  const color = strokeColor || (isLuxe ? '#D4AF37' : '#477BFF');
  const gradId = `kpi-grad-${label.replace(/\s+/g, '-').toLowerCase()}-${themeId}`;

  // Build smooth SVG polyline/path in 120x52 viewBox
  const width = 120;
  const height = 52;
  const max = Math.max(...points);
  const min = Math.min(...points);
  const coords = points.map((p, i) => {
    const x = (i / (points.length - 1)) * width;
    const y = height - 6 - ((p - min) / (max - min || 1)) * (height - 14);
    return { x, y };
  });

  const linePath = coords
    .map((c, i) => {
      if (i === 0) return `M ${c.x} ${c.y}`;
      const prev = coords[i - 1];
      const cx = (prev.x + c.x) / 2;
      return `C ${cx} ${prev.y}, ${cx} ${c.y}, ${c.x} ${c.y}`;
    })
    .join(' ');

  const areaPath = `${linePath} L ${width} ${height} L 0 ${height} Z`;

  return (
    <div
      className={`rounded-2xl border p-4 sm:p-5 flex items-center justify-between gap-3 transition-all duration-300 ${theme.cardClass}`}
    >
      <div className="min-w-0">
        <div className="flex items-center gap-3 mb-2.5">
          <div
            className={`w-10 h-10 rounded-xl border flex items-center justify-center shrink-0 ${theme.iconBoxClass}`}
          >
            <Icon className="w-[18px] h-[18px]" />
          </div>
          <div>
            <div className="text-2xl font-bold text-white leading-none tracking-tight">
              {value}
            </div>
            <div className={`text-xs mt-1 ${theme.textMutedClass}`}>{label}</div>
          </div>
        </div>
        <div className="text-[11px] font-semibold text-emerald-400">{delta}</div>
      </div>

      {/* Glowing Sparkline */}
      <svg
        width="108"
        height="48"
        viewBox={`0 0 ${width} ${height}`}
        className="shrink-0 overflow-visible"
      >
        <defs>
          <linearGradient id={gradId} x1="0" y1="0" x2="0" y2="1">
            <stop offset="0%" stopColor={color} stopOpacity="0.32" />
            <stop offset="100%" stopColor={color} stopOpacity="0" />
          </linearGradient>
        </defs>
        <path d={areaPath} fill={`url(#${gradId})`} />
        <path
          d={linePath}
          fill="none"
          stroke={color}
          strokeWidth="2.2"
          strokeLinecap="round"
        />
      </svg>
    </div>
  );
}
