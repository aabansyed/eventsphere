import { motion, useScroll, useTransform } from 'framer-motion';
import { useRef } from 'react';
import { Link } from 'react-router-dom';
import { useTheme } from '../../context/ThemeContext';
import Img from '../common/Img';
import CountUp from '../motion/CountUp';
import Reveal from '../motion/Reveal';
import SplitText from '../motion/SplitText';

/**
 * Andar ke pages ka editorial hero: asli photo, breadcrumb, numbered eyebrow,
 * bara serif title (italic accent ke saath) aur dayen taraf key numbers.
 *
 * Props: index ("02"), crumb ("Events"), parent ({label, to} - beech ka breadcrumb), eyebrow, title,
 *        accent (italic gold hissa), description, image ({src, fallback}), meta ([{ value, label }]), children
 */
export default function PageHero({ index, crumb, parent, eyebrow, title, accent, description, image, meta = [], children }) {
  const { theme } = useTheme();
  const ref = useRef(null);
  const { scrollYProgress } = useScroll({ target: ref, offset: ['start start', 'end start'] });
  const imgY = useTransform(scrollYProgress, [0, 1], [0, 140]);
  const imgScale = useTransform(scrollYProgress, [0, 1], [1.04, 1.18]);
  const contentY = useTransform(scrollYProgress, [0, 1], [0, 70]);
  const contentOpacity = useTransform(scrollYProgress, [0, 0.8], [1, 0]);

  const titleWords = title.split(' ').length;

  return (
    <section ref={ref} className="relative isolate overflow-hidden border-b border-white/10">
      {/* Photo + overlays */}
      <motion.div style={{ y: imgY, scale: imgScale }} className="absolute inset-0 -z-10" aria-hidden="true">
        {image && <Img image={image} alt="" loading="eager" className="h-full w-full object-cover" />}
      </motion.div>
      <div className="absolute inset-0 -z-10 bg-gradient-to-r from-black/90 via-black/70 to-black/40" aria-hidden="true" />
      <div
        className="absolute inset-x-0 bottom-0 -z-10 h-40"
        style={{ background: `linear-gradient(to top, ${theme.bgHex}, transparent)` }}
        aria-hidden="true"
      />

      <motion.div
        style={{ y: contentY, opacity: contentOpacity }}
        className="mx-auto grid max-w-[1380px] gap-12 px-6 pb-20 pt-16 lg:grid-cols-12 lg:px-12 lg:pb-28 lg:pt-24"
      >
        <div className="lg:col-span-8">
          {/* Breadcrumb */}
          <Reveal y={10}>
            <nav aria-label="Breadcrumb" className="mb-10 flex items-center gap-2 text-xs text-zinc-400">
              <Link to="/" className="transition hover:text-white">
                Home
              </Link>
              <span className="text-zinc-600">/</span>
              {parent && (
                <>
                  <Link to={parent.to} className="transition hover:text-white">
                    {parent.label}
                  </Link>
                  <span className="text-zinc-600">/</span>
                </>
              )}
              <span className="text-zinc-200">{crumb}</span>
            </nav>
          </Reveal>

          {/* Numbered eyebrow */}
          <Reveal y={10} delay={0.05}>
            <div className="mb-6 flex items-center gap-4">
              {index && <span className={`font-display text-2xl italic ${theme.accentTextClass}`}>{index}</span>}
              <span className="h-px w-12 bg-white/30" />
              <span className="text-[11px] font-semibold uppercase tracking-[0.24em] text-zinc-300">{eyebrow}</span>
            </div>
          </Reveal>

          <h1 className="max-w-4xl text-5xl leading-[1.04] tracking-[-0.02em] text-white sm:text-6xl lg:text-7xl">
            <SplitText text={title} delay={0.1} stagger={0.06} />
            {accent && (
              <>
                {' '}
                <SplitText
                  text={accent}
                  delay={0.1 + titleWords * 0.06}
                  stagger={0.06}
                  className={`italic ${theme.accentTextClass}`}
                />
              </>
            )}
          </h1>

          {description && (
            <Reveal delay={0.55} y={16}>
              <p className="mt-7 max-w-xl text-base leading-relaxed text-zinc-300 sm:text-lg">{description}</p>
            </Reveal>
          )}
          {children && (
            <Reveal delay={0.7} y={16} className="mt-9">
              {children}
            </Reveal>
          )}
        </div>

        {/* Key numbers */}
        {meta.length > 0 && (
          <Reveal delay={0.4} x={30} y={0} className="hidden lg:col-span-4 lg:flex lg:items-end">
            <dl className="w-full">
              {meta.map((m) => (
                <div key={m.label} className="flex items-baseline justify-between gap-6 border-t border-white/20 py-5">
                  <dt className="text-[11px] uppercase tracking-[0.2em] text-zinc-400">{m.label}</dt>
                  <dd className="font-display text-5xl text-white">
                    <CountUp value={m.value} />
                  </dd>
                </div>
              ))}
            </dl>
          </Reveal>
        )}
      </motion.div>
    </section>
  );
}