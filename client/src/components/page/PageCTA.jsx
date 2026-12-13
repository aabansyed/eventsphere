import { ArrowRight } from 'lucide-react';
import { Link } from 'react-router-dom';
import { useTheme } from '../../context/ThemeContext';
import Magnetic from '../motion/Magnetic';
import Reveal from '../motion/Reveal';
import ScrollWords from '../motion/ScrollWords';

/** Har page ke aakhir ka bara call-to-action (headline ke lafz scroll par roshan hote hain). */
export default function PageCTA({
  title = 'Ready to make your next expo unforgettable?',
  primary = { to: '/get-started', label: 'Get started' },
  secondary = { to: '/events', label: 'Explore expos' },
}) {
  const { theme, themeId } = useTheme();
  const glow = themeId === 'midnightLuxe' ? 'rgba(212,175,55,0.14)' : 'rgba(66,214,197,0.12)';
  return (
    <section className="relative overflow-hidden border-t border-white/10">
      <div
        className="pointer-events-none absolute inset-0"
        style={{ background: `radial-gradient(ellipse at 50% 100%, ${glow}, transparent 65%)` }}
      />
      <div className="relative mx-auto flex max-w-[1000px] flex-col items-center gap-10 px-6 py-32 text-center">
        <ScrollWords text={title} className="text-4xl font-bold leading-[1.1] text-white sm:text-6xl" />
        <Reveal delay={0.1}>
          <div className="flex flex-wrap items-center justify-center gap-4">
            <Magnetic>
              <Link to={primary.to} className={`inline-flex items-center gap-2 rounded-full px-8 py-4 text-base ${theme.primaryBtnClass}`}>
                {primary.label} <ArrowRight className="h-4 w-4" />
              </Link>
            </Magnetic>
            {secondary && (
              <Magnetic>
                <Link to={secondary.to} className={`inline-flex items-center gap-2 rounded-full px-8 py-4 text-base backdrop-blur-md ${theme.secondaryBtnClass}`}>
                  {secondary.label}
                </Link>
              </Magnetic>
            )}
          </div>
        </Reveal>
      </div>
    </section>
  );
}