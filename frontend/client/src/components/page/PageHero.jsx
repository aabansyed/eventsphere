import { motion, useScroll, useTransform } from 'framer-motion';
import { useRef } from 'react';
import { Link } from 'react-router-dom';
import { useTheme } from '../../context/ThemeContext';
import MatteBackdrop from '../hero/MatteBackdrop';
import CountUp from '../motion/CountUp';
import Reveal from '../motion/Reveal';
import SplitText from '../motion/SplitText';

/**
 * Andar ke pages ka matte hero: flat stage, breadcrumb, numbered eyebrow, bara serif title
 * (italic accent ke saath), dayen taraf optional 3D `visual` aur key numbers.
 *
 * Props: index ("02"), crumb ("Events"), parent ({label, to}), eyebrow, title, accent, description,
 *        meta ([{ value, label }]), visual (node, sirf badi screen par), children
 * (`image` prop purane code ke liye accept hota hai lekin ab photo nahi lagti.)
 */
export default function PageHero({ index, crumb, parent, eyebrow, title, accent, description, meta = [], visual, children }) {
  const { theme } = useTheme();
  const ref = useRef(null);
  const { scrollYProgress } = useScroll({ target: ref, offset: ['start start', 'end start'] });
  const bgY = useTransform(scrollYProgress, [0, 1], [0, 120]);
  const contentY = useTransform(scrollYProgress, [0, 1], [0, 70]);
  const contentOpacity = useTransform(scrollYProgress, [0, 0.8], [1, 0]);

  const titleWords = title.split(' ').length;

  return (
    <section ref={ref} className="relative isolate overflow-hidden border-b border-white/10">
      <motion.div style={{ y: bgY }} className="absolute inset-0 -z-10" aria-hidden="true">
        <MatteBackdrop />
      </motion.div>

      <motion.div
        style={{ y: contentY, opacity: contentOpacity }}
        className="mx-auto grid max-w-[1380px] gap-12 px-6 pb-20 pt-16 lg:grid-cols-12 lg:px-12 lg:pb-24 lg:pt-24"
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

        {/* 3D visual + key numbers */}
        {(visual || meta.length > 0) && (
          <Reveal delay={0.4} x={30} y={0} className="hidden lg:col-span-4 lg:flex lg:flex-col lg:justify-end lg:gap-4">
            {visual}
            {meta.length > 0 && (
              <dl className="w-full">
                {meta.map((m) => (
                  <div key={m.label} className="flex items-baseline justify-between gap-6 border-t border-white/15 py-4">
                    <dt className="text-[11px] uppercase tracking-[0.2em] text-zinc-400">{m.label}</dt>
                    <dd className="font-display text-4xl text-white">
                      <CountUp value={m.value} />
                    </dd>
                  </div>
                ))}
              </dl>
            )}
          </Reveal>
        )}
      </motion.div>
    </section>
  );
}