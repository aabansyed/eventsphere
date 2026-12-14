import { motion, useScroll, useTransform } from 'framer-motion';
import { ArrowRight, CheckCircle2 } from 'lucide-react';
import { useRef } from 'react';
import { Link } from 'react-router-dom';
import { FEATURES } from "../../config/featuresData";
import { useTheme } from '../../context/ThemeContext';
import Img from '../common/Img';
import Magnetic from '../motion/Magnetic';
import Reveal from '../motion/Reveal';

function FeatureCard({ feature, index, total, progress, isLuxe, theme }) {
  const Icon = feature.icon;
  const scale = useTransform(progress, [index / total, 1], [1, 1 - (total - 1 - index) * 0.05]);
  return (
    <div className="sticky top-0 flex h-screen items-center justify-center">
      <motion.div
        style={{ scale, top: `calc(${index} * 26px)` }}
        data-cursor="view"
        className={`group relative grid h-[540px] w-full max-w-[1180px] origin-top grid-cols-1 overflow-hidden rounded-[32px] border border-white/10 shadow-[0_30px_80px_rgba(0,0,0,0.55)] md:grid-cols-2 ${
          isLuxe ? 'bg-[#14110D]' : 'bg-[#0A1730]'
        }`}
      >
        {/* Poora card clickable (stretched link) */}
        <Link
          to={`/features/${feature.slug}`}
          aria-label={`Explore ${feature.title}`}
          className="absolute inset-0 z-10"
        />

        <div className="flex flex-col justify-center gap-5 p-8 sm:p-12">
          <span className={`flex h-12 w-12 items-center justify-center rounded-xl border ${theme.iconBoxClass}`}>
            <Icon className="h-6 w-6" />
          </span>
          <span className={`text-xs font-semibold uppercase tracking-[0.2em] ${theme.accentTextClass}`}>
            0{index + 1} / 0{total}
          </span>
          <h3 className="text-3xl font-bold text-white sm:text-4xl">{feature.title}</h3>
          <p className={`text-base leading-relaxed ${theme.textMutedClass}`}>{feature.desc}</p>
          <ul className="space-y-2 text-sm text-zinc-300">
            {feature.points.map((p) => (
              <li key={p} className="flex items-center gap-2">
                <CheckCircle2 className={`h-4 w-4 shrink-0 ${theme.accentTextClass}`} /> {p}
              </li>
            ))}
          </ul>
          <span className="mt-2 inline-flex items-center gap-2 text-sm font-medium text-white">
            <span className="underline-offset-4 group-hover:underline">Explore {feature.title}</span>
            <ArrowRight className="h-4 w-4 transition-transform group-hover:translate-x-1.5" />
          </span>
        </div>
        <div className="relative hidden md:block">
          <Img
            image={feature.image}
            alt={feature.title}
            className="absolute inset-0 h-full w-full object-cover transition-transform duration-700 group-hover:scale-105"
          />
          <div className={`absolute inset-0 bg-gradient-to-r ${isLuxe ? 'from-[#14110D]' : 'from-[#0A1730]'} via-transparent to-transparent`} />
        </div>
      </motion.div>
    </div>
  );
}

export default function HomeFeatures({ showHeader = true }) {
  const { theme, themeId } = useTheme();
  const isLuxe = themeId === 'midnightLuxe';
  const container = useRef(null);
  const { scrollYProgress } = useScroll({ target: container, offset: ['start start', 'end end'] });

  return (
    <section className={`relative px-6 lg:px-12 ${showHeader ? 'border-t border-white/10 pt-24' : 'pt-4'}`}>
      {showHeader && (
        <div className="mx-auto mb-10 flex max-w-[1180px] flex-col justify-between gap-6 md:flex-row md:items-end">
          <Reveal>
            <span className={`text-xs font-semibold uppercase tracking-[0.2em] ${theme.accentTextClass}`}>Features</span>
            <h2 className="mt-2 max-w-xl text-4xl font-bold leading-[1.1] text-white sm:text-5xl">
              Everything a show needs, in one place.
            </h2>
          </Reveal>
          <Reveal delay={0.1}>
            <Magnetic>
              <Link
                to="/features"
                className={`inline-flex items-center gap-2 rounded-full px-6 py-3 text-sm ${theme.primaryBtnClass}`}
              >
                Explore all features <ArrowRight className="h-4 w-4" />
              </Link>
            </Magnetic>
          </Reveal>
        </div>
      )}

      <div ref={container} className="relative">
        {FEATURES.map((f, i) => (
          <FeatureCard
            key={f.slug}
            feature={f}
            index={i}
            total={FEATURES.length}
            progress={scrollYProgress}
            isLuxe={isLuxe}
            theme={theme}
          />
        ))}
      </div>
    </section>
  );
}