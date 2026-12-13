import { ArrowRight } from 'lucide-react';
import { Link } from 'react-router-dom';
import PublicLayout from '../../components/layout/PublicLayout';
import CursorGlow from '../../components/motion/CursorGlow';
import Float from '../../components/motion/Float';
import Magnetic from '../../components/motion/Magnetic';
import Reveal from '../../components/motion/Reveal';
import { useTheme } from '../../context/ThemeContext';

export default function NotFoundPage() {
  const { theme, themeId } = useTheme();
  const isLuxe = themeId === 'midnightLuxe';
  const glow = isLuxe ? 'rgba(212,175,55,0.2)' : 'rgba(66,214,197,0.16)';

  return (
    <PublicLayout>
      <section className="relative flex min-h-[78vh] items-center justify-center overflow-hidden px-6 py-24">
        <div className="pointer-events-none absolute inset-0" aria-hidden="true">
          <Float distance={16} duration={8}>
            <div className="absolute left-[8%] top-[10%] h-[380px] w-[380px] rounded-full blur-3xl" style={{ background: glow }} />
          </Float>
          <Float distance={20} duration={10} delay={1}>
            <div className="absolute bottom-[5%] right-[6%] h-[320px] w-[320px] rounded-full blur-3xl" style={{ background: glow }} />
          </Float>
        </div>
        <CursorGlow color={glow} size={480} />

        <div className="relative z-10 text-center">
          <Reveal y={20}>
            <div
              className={`font-display text-[clamp(120px,26vw,340px)] italic leading-none ${theme.growGradientClass}`}
              aria-hidden="true"
            >
              404
            </div>
          </Reveal>
          <Reveal delay={0.15}>
            <h1 className="mt-2 text-3xl text-white sm:text-5xl">This page wandered off the exhibition floor.</h1>
          </Reveal>
          <Reveal delay={0.25}>
            <p className={`mx-auto mt-4 max-w-md text-base leading-relaxed ${theme.textMutedClass}`}>
              The link may be broken or the page may have moved. Let&rsquo;s get you back to the show.
            </p>
          </Reveal>
          <Reveal delay={0.35}>
            <div className="mt-8 flex flex-wrap items-center justify-center gap-4">
              <Magnetic>
                <Link to="/" className={`inline-flex items-center gap-2 rounded-full px-7 py-3.5 text-sm ${theme.primaryBtnClass}`}>
                  Back to home <ArrowRight className="h-4 w-4" />
                </Link>
              </Magnetic>
              <Magnetic>
                <Link to="/events" className={`inline-flex items-center gap-2 rounded-full px-7 py-3.5 text-sm ${theme.outlineBtnClass}`}>
                  Browse expos
                </Link>
              </Magnetic>
            </div>
          </Reveal>
        </div>
      </section>
    </PublicLayout>
  );
}