import { ArrowRight } from 'lucide-react';
import { lazy, Suspense, useEffect, useRef, useState } from 'react';
import { Link } from 'react-router-dom';
import { SPLINE_SCENES } from '../../config/spline';
import { useTheme } from '../../context/ThemeContext';
import { canUseWebGL, isLowPower, prefersReducedMotion, gsap } from '../../lib/gsap';
import Aurora from '../motion/Aurora';
import GsapHeading from '../motion/GsapHeading';
import Magnetic from '../motion/Magnetic';
import { BOOTHS } from '../three/boothData';
import { PALETTES_3D } from '../three/palette3d';
import SplineScene from '../three/SplineScene';
import ThreeBoundary from '../three/ThreeBoundary';
import useInViewFlag from '../three/useInViewFlag';

const BoothScene = lazy(() => import('../three/BoothScene'));

const STEPS = [
  { title: 'Pick your hall', text: 'Start with a bird’s-eye view of the whole venue and every stand on the floor.' },
  { title: 'Choose your booth', text: 'Free, reserved and booked stands rise out of the plan so you can compare at a glance.' },
  { title: 'Watch the crowd flow', text: 'During the show, visitor traffic moves through the aisles in real time.' },
];

/** 3D ka na ho paye (purana browser / reduced motion) to simple 2D grid dikhate hain */
function FlatFallback({ palette }) {
  return (
    <div className="grid h-full w-full place-content-center">
      <div className="grid grid-cols-8 gap-2">
        {BOOTHS.slice(0, 40).map((b) => (
          <span key={b.id} className="h-7 w-7 rounded-md" style={{ background: palette.status[b.status], opacity: 0.85 }} />
        ))}
      </div>
    </div>
  );
}

export default function HomeShowcase3D() {
  const { theme, themeId } = useTheme();
  const palette = PALETTES_3D[themeId] || PALETTES_3D.midnightLuxe;

  const section = useRef(null);
  const stage = useRef(null);
  const bar = useRef(null);
  const progress = useRef(0);
  const visible = useInViewFlag(stage, '200px');
  const [step, setStep] = useState(0);
  const [ok, setOk] = useState(false);
  const [retry, setRetry] = useState(0);

  useEffect(() => {
    setOk(!prefersReducedMotion() && canUseWebGL());
  }, []);

  // Har frame section ki asli position naapte hain: upar ka content der se load ho to bhi sahi chale
  useEffect(() => {
    let last = -1;
    const tick = () => {
      if (!section.current) return;
      const box = section.current.getBoundingClientRect();
      const value = Math.min(1, Math.max(0, -box.top / Math.max(1, box.height - window.innerHeight)));
      if (value === last) return;
      last = value;
      progress.current = value;
      if (bar.current) bar.current.style.transform = `scaleY(${value})`;
      setStep(Math.min(STEPS.length - 1, Math.floor(value * STEPS.length)));
    };
    gsap.ticker.add(tick);
    return () => gsap.ticker.remove(tick);
  }, []);

  const low = typeof window !== 'undefined' && isLowPower();

  return (
    <section ref={section} className="relative h-[320vh] border-t border-white/10">
      <div className="sticky top-0 flex h-screen items-center overflow-hidden pt-16 lg:pt-0">
        <Aurora />

        <div className="relative z-10 mx-auto grid w-full max-w-[1380px] items-center gap-4 px-6 lg:gap-8 lg:grid-cols-[0.9fr_1.1fr] lg:px-12">
          {/* Left: text + steps */}
          <div className="space-y-4 lg:space-y-8">
            <div>
              <span className={`text-xs font-semibold uppercase tracking-[0.2em] ${theme.accentTextClass}`}>Floor plan in 3D</span>
              <GsapHeading
                text="Your expo floor, in 3D."
                className="mt-2 text-4xl font-bold leading-[1.08] text-white sm:text-5xl"
              />
            </div>

            <div className="relative space-y-3 pl-6">
              <span className="absolute bottom-1 left-0 top-1 w-px bg-white/10" />
              <span
                ref={bar}
                className="absolute bottom-1 left-0 top-1 w-px origin-top scale-y-0"
                style={{ background: theme.accentHex }}
              />
              {STEPS.map((s, i) => (
                <div
                  key={s.title}
                  className={`rounded-2xl border p-4 transition-all duration-500 ${
                    i === step ? `${theme.cardClass} translate-x-1 opacity-100` : 'hidden border-transparent opacity-40 lg:block'
                  }`}
                >
                  <div className={`text-xs font-semibold ${theme.accentTextClass}`}>0{i + 1}</div>
                  <h3 className="text-lg font-semibold text-white">{s.title}</h3>
                  <p className={`mt-1 text-sm leading-relaxed ${theme.textMutedClass}`}>{s.text}</p>
                </div>
              ))}
            </div>

            <div className="flex flex-wrap items-center gap-5">
              <Magnetic>
                <Link
                  to="/events"
                  className={`inline-flex items-center gap-2 rounded-full px-6 py-3 text-sm ${theme.primaryBtnClass}`}
                >
                  Explore the floor plan <ArrowRight className="h-4 w-4" />
                </Link>
              </Magnetic>
              <div className="flex items-center gap-4 text-xs text-zinc-300">
                {Object.entries(palette.status).map(([k, c]) => (
                  <span key={k} className="inline-flex items-center gap-1.5 capitalize">
                    <i className="h-2.5 w-2.5 rounded-sm transition-colors duration-700" style={{ background: c }} /> {k}
                  </span>
                ))}
              </div>
            </div>
          </div>

          {/* Right: 3D stage */}
          <div
            ref={stage}
            className="relative h-[34vh] min-h-[220px] lg:h-[74vh] lg:min-h-[320px] [@media(pointer:fine)]:[mask-image:radial-gradient(closest-side,black_70%,transparent)]"
          >
            {SPLINE_SCENES.showcase && ok ? (
              <SplineScene scene={SPLINE_SCENES.showcase} fallback={<FlatFallback palette={palette} />} />
            ) : ok && (!low || visible) && retry < 3 ? (
              <ThreeBoundary fallback={<FlatFallback palette={palette} />}>
                <Suspense fallback={null}>
                  <BoothScene key={retry} onLost={() => setRetry((n) => n + 1)} progress={progress} themeId={themeId} frameloop={visible ? 'always' : 'never'} low={low} />
                </Suspense>
              </ThreeBoundary>
            ) : (
              <FlatFallback palette={palette} />
            )}
          </div>
        </div>
      </div>
    </section>
  );
}