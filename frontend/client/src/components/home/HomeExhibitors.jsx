import { useAppState } from '../../context/AppStateContext';
import { useTheme } from '../../context/ThemeContext';
import Aurora from '../motion/Aurora';
import GsapHeading from '../motion/GsapHeading';
import Marquee from '../motion/Marquee';
import Reveal from '../motion/Reveal';

function ExhibitorCard({ exh, theme }) {
  const initials = String(exh?.name || '?')
    .split(' ')
    .filter(Boolean)
    .slice(0, 2)
    .map((w) => w[0])
    .join('');
  return (
    <div
      className={`flex w-[300px] shrink-0 items-center gap-3 rounded-2xl border p-4 transition-transform duration-300 ${theme.cardClass}`}
    >
      <span className={`flex h-11 w-11 shrink-0 items-center justify-center rounded-xl border text-sm font-bold ${theme.iconBoxClass}`}>
        {initials}
      </span>
      <span className="min-w-0">
        <span className="block truncate text-sm font-semibold text-white">{exh?.name}</span>
        <span className={`block truncate text-xs ${theme.textMutedClass}`}>{exh?.tagline || exh?.category}</span>
        <span className="block text-[11px] text-zinc-500">{exh?.country}</span>
      </span>
    </div>
  );
}

export default function HomeExhibitors() {
  const { theme, themeId } = useTheme();
  const isLuxe = themeId === 'midnightLuxe';
  const { exhibitors } = useAppState();
  // Database mein abhi koi approved exhibitor nahi (ya list load ho rahi hai): section chhupa do, warna `% 0` se crash hota hai
  if (!exhibitors.length) return null;
  const fill = (offset) =>
    Array.from({ length: Math.max(8, exhibitors.length) }, (_, i) => exhibitors[(i + offset) % exhibitors.length]);

  return (
    <section className={`relative overflow-hidden border-t border-white/10 py-24 ${theme.surfaceClass}`}>
      <Aurora colors={isLuxe ? ['#D4AF37', '#7C3AED', '#F59E0B'] : ['#42D6C5', '#477BFF', '#7C3AED']} />
      <div className="mx-auto mb-12 flex max-w-[1380px] flex-col justify-between gap-6 px-6 md:flex-row md:items-end lg:px-12">
        <Reveal>
          <span className={`text-xs font-semibold uppercase tracking-[0.2em] ${theme.accentTextClass}`}>Exhibitors</span>
          <GsapHeading
            text="Trusted by brands from 50+ countries."
            className="mt-2 max-w-xl text-4xl font-bold leading-[1.1] text-white sm:text-5xl"
          />
        </Reveal>
      </div>

      <div className="relative space-y-4">
        <Marquee speed={40}>
          {fill(0).map((exh, i) => (
            <ExhibitorCard key={`a-${i}`} exh={exh} theme={theme} />
          ))}
        </Marquee>
        <Marquee speed={40} reverse>
          {fill(3).map((exh, i) => (
            <ExhibitorCard key={`b-${i}`} exh={exh} theme={theme} />
          ))}
        </Marquee>
      </div>
    </section>
  );
}