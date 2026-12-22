import { motion, useScroll, useSpring } from 'framer-motion';
import { ArrowRight, Check } from 'lucide-react';
import { useRef } from 'react';
import { Link, useParams } from 'react-router-dom';
import Img from '../../components/common/Img';
import PublicLayout from '../../components/layout/PublicLayout';
import Reveal from '../../components/motion/Reveal';
import SplitText from '../../components/motion/SplitText';
import TiltCard from '../../components/motion/TiltCard';
import { FEATURES } from '../../config/featuresData';
import { useTheme } from '../../context/ThemeContext';
import NotFoundPage from './NotFoundPage';

const EASE = [0.22, 1, 0.36, 1];

/** 3D glass preview: peeche ke parde aur aage rows alag-alag gehrai par. */
function GlassPreview({ mock, icon: Icon, accent }) {
  return (
    <div style={{ perspective: 1200 }}>
      <TiltCard max={11} className="fx-3d relative mx-auto w-full max-w-md py-6">
        <div className="absolute inset-x-10 top-0 bottom-12 rounded-3xl border border-white/10 bg-white/[0.03]" style={{ transform: 'translateZ(-70px) rotate(-6deg)' }} />
        <div className="absolute inset-x-5 top-3 bottom-8 rounded-3xl" style={{ transform: 'translateZ(-35px) rotate(4deg)', background: `linear-gradient(140deg, ${accent}55, transparent 70%)` }} />
        <div className="fx-glass relative rounded-3xl p-6 sm:p-8" style={{ transform: 'translateZ(0px)' }}>
          <div className="flex items-center justify-between gap-3">
            <span className="text-[11px] font-semibold uppercase tracking-[0.22em] text-zinc-300">{mock.label}</span>
            <span className="text-[10px] uppercase tracking-[0.18em] text-zinc-500">Example</span>
          </div>
          <dl className="mt-5 space-y-2.5">
            {mock.rows.map(([k, v], i) => (
              <motion.div
                key={`${k}-${v}`}
                initial={{ opacity: 0, x: 30 }}
                whileInView={{ opacity: 1, x: 0 }}
                viewport={{ once: true }}
                transition={{ delay: 0.25 + i * 0.12, duration: 0.6, ease: EASE }}
                className="flex items-center justify-between gap-4 rounded-2xl border border-white/10 bg-black/30 px-4 py-3.5"
              >
                <dt className="text-xs text-zinc-400">{k}</dt>
                <dd className="text-right text-sm font-medium text-white">{v}</dd>
              </motion.div>
            ))}
          </dl>
        </div>
        <span
          className="fx-glass fx-float absolute -right-2 -top-1 flex h-16 w-16 items-center justify-center rounded-2xl sm:-right-6"
          style={{ transform: 'translateZ(70px)' }}
        >
          <Icon className="h-7 w-7" style={{ color: accent }} />
        </span>
      </TiltCard>
    </div>
  );
}

/** Scroll ke saath line bharti hai aur glass cards dono taraf se aate hain. */
function Timeline({ steps, accent }) {
  const ref = useRef(null);
  const { scrollYProgress } = useScroll({ target: ref, offset: ['start 75%', 'end 60%'] });
  const fill = useSpring(scrollYProgress, { stiffness: 90, damping: 24 });
  return (
    <ol ref={ref} className="relative mt-16 space-y-10">
      <span aria-hidden="true" className="absolute bottom-0 left-5 top-0 w-px bg-white/10 lg:left-1/2" />
      <motion.span
        aria-hidden="true"
        className="absolute bottom-0 left-5 top-0 w-[2px] origin-top lg:left-1/2"
        style={{ scaleY: fill, backgroundColor: accent, boxShadow: `0 0 18px ${accent}` }}
      />
      {steps.map((s, i) => (
        <li key={s.title} className={`relative pl-14 lg:w-1/2 lg:pl-0 ${i % 2 ? 'lg:ml-auto lg:pl-14' : 'lg:pr-14'}`}>
          <span
            aria-hidden="true"
            className={`absolute left-5 top-8 h-3.5 w-3.5 -translate-x-1/2 rounded-full border-2 bg-black ${i % 2 ? 'lg:left-0' : 'lg:left-full'}`}
            style={{ borderColor: accent }}
          />
          <motion.div
            initial={{ opacity: 0, x: i % 2 ? 60 : -60, rotateY: i % 2 ? -18 : 18 }}
            whileInView={{ opacity: 1, x: 0, rotateY: 0 }}
            viewport={{ once: true, margin: '-80px' }}
            transition={{ duration: 0.8, ease: EASE }}
            whileHover={{ y: -6 }}
            style={{ transformPerspective: 1000 }}
            className="fx-glass rounded-3xl p-7"
          >
            <span className="font-display text-4xl italic" style={{ color: accent }}>0{i + 1}</span>
            <h3 className="mt-2 text-xl font-semibold text-white">{s.title}</h3>
            <p className="mt-2 text-sm leading-relaxed text-zinc-300">{s.desc}</p>
          </motion.div>
        </li>
      ))}
    </ol>
  );
}

/** Home ke feature card par click karne se khulne wala page. */
export default function FeatureDetailPage() {
  const { slug } = useParams();
  const { theme, themeId } = useTheme();
  const index = FEATURES.findIndex((f) => f.slug === slug);
  if (index < 0) return <NotFoundPage />;
  const feature = FEATURES[index];
  const next = FEATURES[(index + 1) % FEATURES.length];
  const luxe = themeId === 'midnightLuxe';
  const accent = luxe ? '#D4AF37' : '#42D6C5';
  const second = luxe ? '#B76E3C' : '#477BFF';
  const Icon = feature.icon;

  return (
    <PublicLayout>
      <div className="fx-page overflow-x-clip">
        <span className="fx-orb" style={{ width: 420, height: 420, left: -140, top: 120, background: accent }} />
        <span className="fx-orb" style={{ width: 380, height: 380, right: -120, top: 900, background: second, animationDelay: '-6s' }} />
        <span className="fx-orb" style={{ width: 460, height: 460, left: -160, top: 1900, background: second, animationDelay: '-3s' }} />
        <span className="fx-orb" style={{ width: 400, height: 400, right: -140, top: 2900, background: accent, animationDelay: '-9s' }} />

        {/* Hero */}
        <section className="relative px-6 pb-24 pt-16 lg:px-12 lg:pt-24">
          <div className="mx-auto grid max-w-[1280px] items-center gap-16 lg:grid-cols-2">
            <div>
              <nav aria-label="Breadcrumb" className="mb-10 flex gap-2 text-xs text-zinc-400">
                <Link to="/" className="hover:text-white">Home</Link>
                <span className="text-zinc-600">/</span>
                <span className="text-zinc-200">{feature.title}</span>
              </nav>
              <p className={`text-[11px] font-semibold uppercase tracking-[0.24em] ${theme.accentTextClass}`}>
                Feature 0{index + 1} of 0{FEATURES.length}
              </p>
              <h1 className="font-display mt-4 text-5xl leading-[1.04] text-white sm:text-7xl">
                <SplitText text={feature.title} delay={0.2} stagger={0.08} />
              </h1>
              <Reveal delay={0.4} y={18}>
                <p className="mt-6 max-w-lg text-xl leading-snug text-white">{feature.tagline}</p>
                <p className={`mt-4 max-w-lg leading-relaxed ${theme.textMutedClass}`}>{feature.desc}</p>
                <Link to="/get-started" className={`mt-9 inline-flex items-center gap-2 rounded-full px-8 py-4 text-sm font-semibold ${theme.primaryBtnClass}`}>
                  Get started <ArrowRight className="h-4 w-4" />
                </Link>
              </Reveal>
            </div>

            <motion.div
              initial={{ opacity: 0, rotateY: -28, x: 60 }}
              animate={{ opacity: 1, rotateY: 0, x: 0 }}
              transition={{ delay: 0.5, duration: 1.1, ease: EASE }}
              style={{ transformPerspective: 1400 }}
            >
              <TiltCard max={9} className="fx-3d relative mx-auto max-w-[540px] pb-6">
                <div className="overflow-hidden rounded-[32px] border border-white/15 shadow-[0_40px_90px_rgba(0,0,0,0.55)]">
                  <Img image={feature.image} alt={feature.title} loading="eager" className="aspect-[4/3] w-full object-cover" />
                </div>
                {feature.points.map((p, i) => (
                  <div
                    key={p}
                    className={`absolute ${['left-3 -top-5 lg:-left-8', 'right-3 top-[52%] lg:-right-3', 'bottom-0 left-6 lg:-left-3'][i]}`}
                    style={{ transform: `translateZ(${60 + i * 18}px)` }}
                  >
                    <span className="fx-glass fx-chip fx-float flex items-center gap-2.5 rounded-2xl px-4 py-3 text-xs font-medium text-white sm:text-sm" style={{ animationDelay: `${-i * 2}s` }}>
                      <Check className="h-4 w-4 shrink-0" style={{ color: accent }} /> {p}
                    </span>
                  </div>
                ))}
              </TiltCard>
            </motion.div>
          </div>
        </section>

        {/* Card par likhi teeno baaton ki poori detail */}
        {feature.details.map((d, i) => (
          <section key={d.title} className="border-t border-white/10 px-6 py-24 lg:px-12">
            <div className="mx-auto grid max-w-[1180px] items-center gap-16 lg:grid-cols-2">
              <Reveal x={i % 2 ? 40 : -40} y={0} className={i % 2 ? 'lg:order-2' : ''}>
                <span className="font-display text-6xl italic" style={{ color: accent }}>0{i + 1}</span>
                <h2 className="font-display mt-3 text-4xl leading-[1.1] text-white sm:text-5xl">{d.title}</h2>
                <p className="mt-6 max-w-lg text-base leading-relaxed text-zinc-300">{d.text}</p>
                <ul className="mt-8 max-w-lg space-y-3">
                  {d.facts.map((f) => (
                    <li key={f} className="flex items-start gap-3 text-sm text-zinc-200">
                      <span className="fx-glass mt-0.5 flex h-5 w-5 shrink-0 items-center justify-center rounded-full">
                        <Check className="h-3 w-3" style={{ color: accent }} />
                      </span>
                      {f}
                    </li>
                  ))}
                </ul>
              </Reveal>
              <motion.div
                initial={{ opacity: 0, y: 60, rotateX: 22 }}
                whileInView={{ opacity: 1, y: 0, rotateX: 0 }}
                viewport={{ once: true, margin: '-100px' }}
                transition={{ duration: 1, ease: EASE }}
                style={{ transformPerspective: 1200 }}
              >
                <GlassPreview mock={d.mock} icon={Icon} accent={accent} />
              </motion.div>
            </div>
          </section>
        ))}

        {/* Steps */}
        <section className="border-t border-white/10 px-6 py-28 lg:px-12">
          <div className="mx-auto max-w-[1080px]">
            <Reveal className="text-center">
              <span className={`text-[11px] font-semibold uppercase tracking-[0.24em] ${theme.accentTextClass}`}>Step by step</span>
              <h2 className="font-display mt-3 text-4xl text-white sm:text-6xl">How it works</h2>
            </Reveal>
            <Timeline steps={feature.steps} accent={accent} />
          </div>
        </section>

        {/* Agla feature */}
        <section className="border-t border-white/10 px-6 py-20 lg:px-12">
          <Link to={`/features/${next.slug}`} className="fx-glass group mx-auto flex max-w-[1180px] flex-wrap items-center justify-between gap-6 rounded-[32px] p-8 transition-transform duration-500 hover:-translate-y-2 sm:p-12">
            <div>
              <p className="text-[11px] uppercase tracking-[0.24em] text-zinc-400">Next feature</p>
              <p className="font-display mt-3 text-4xl text-white sm:text-5xl">{next.title}</p>
              <p className="mt-3 max-w-lg text-sm leading-relaxed text-zinc-300">{next.desc}</p>
            </div>
            <span className="fx-glass flex h-16 w-16 items-center justify-center rounded-full transition-transform duration-500 group-hover:translate-x-2">
              <ArrowRight className="h-6 w-6" style={{ color: accent }} />
            </span>
          </Link>
        </section>
      </div>
    </PublicLayout>
  );
}