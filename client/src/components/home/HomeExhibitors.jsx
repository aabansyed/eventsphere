import { ArrowRight } from 'lucide-react';
import { Link } from 'react-router-dom';
import { useAppState } from '../../context/AppStateContext';
import { useTheme } from '../../context/ThemeContext';
import Magnetic from '../motion/Magnetic';
import Marquee from '../motion/Marquee';
import Reveal from '../motion/Reveal';

function ExhibitorCard({ exh, theme }) {
  const initials = exh.name
    .split(' ')
    .slice(0, 2)
    .map((w) => w[0])
    .join('');
  return (
    <Link
      to="/exhibitors"
      className={`flex w-[300px] shrink-0 items-center gap-3 rounded-2xl border p-4 transition-transform duration-300 hover:-translate-y-1 ${theme.cardClass}`}
    >
      <span className={`flex h-11 w-11 shrink-0 items-center justify-center rounded-xl border text-sm font-bold ${theme.iconBoxClass}`}>
        {initials}
      </span>
      <span className="min-w-0">
        <span className="block truncate text-sm font-semibold text-white">{exh.name}</span>
        <span className={`block truncate text-xs ${theme.textMutedClass}`}>{exh.tagline}</span>
        <span className="block text-[11px] text-zinc-500">{exh.country}</span>
      </span>
    </Link>
  );
}

export default function HomeExhibitors() {
  const { theme } = useTheme();
  const { exhibitors } = useAppState();
  const fill = (offset) =>
    Array.from({ length: Math.max(8, exhibitors.length) }, (_, i) => exhibitors[(i + offset) % exhibitors.length]);

  return (
    <section className={`overflow-hidden border-t border-white/10 py-24 ${theme.surfaceClass}`}>
      <div className="mx-auto mb-12 flex max-w-[1380px] flex-col justify-between gap-6 px-6 md:flex-row md:items-end lg:px-12">
        <Reveal>
          <span className={`text-xs font-semibold uppercase tracking-[0.2em] ${theme.accentTextClass}`}>Exhibitors</span>
          <h2 className="mt-2 max-w-xl text-4xl font-bold leading-[1.1] text-white sm:text-5xl">
            Trusted by brands from 50+ countries.
          </h2>
        </Reveal>
        <Reveal delay={0.1}>
          <Magnetic>
            <Link
              to="/exhibitors"
              className={`inline-flex items-center gap-2 rounded-full px-6 py-3 text-sm ${theme.primaryBtnClass}`}
            >
              Browse the directory <ArrowRight className="h-4 w-4" />
            </Link>
          </Magnetic>
        </Reveal>
      </div>

      <div className="space-y-4">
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