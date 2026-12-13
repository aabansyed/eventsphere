import { motion, useScroll, useTransform } from 'framer-motion';
import { useRef } from 'react';
import { useTheme } from '../../context/ThemeContext';
import CursorGlow from '../motion/CursorGlow';
import Float from '../motion/Float';
import Reveal from '../motion/Reveal';
import SplitText from '../motion/SplitText';

/**
 * Andar ke pages ka animated hero: tairti hui roshni, grid, lafz-by-lafz title,
 * mouse ke peeche glow, aur scroll par halka parallax.
 * children = hero ke neeche ka extra hissa (buttons ya search bar).
 */
export default function PageHero({ eyebrow, title, description, children }) {
  const { theme, themeId } = useTheme();
  const isLuxe = themeId === 'midnightLuxe';
  const ref = useRef(null);
  const { scrollYProgress } = useScroll({ target: ref, offset: ['start start', 'end start'] });
  const contentY = useTransform(scrollYProgress, [0, 1], [0, 90]);
  const contentOpacity = useTransform(scrollYProgress, [0, 0.8], [1, 0]);
  const orbY = useTransform(scrollYProgress, [0, 1], [0, 160]);

  const c1 = isLuxe ? 'rgba(212,175,55,0.20)' : 'rgba(66,214,197,0.16)';
  const c2 = isLuxe ? 'rgba(200,142,50,0.14)' : 'rgba(71,123,255,0.18)';

  return (
    <section ref={ref} className="relative overflow-hidden border-b border-white/10">
      <motion.div style={{ y: orbY }} className="pointer-events-none absolute inset-0" aria-hidden="true">
        <Float distance={14} duration={7}>
          <div className="absolute -left-24 top-[-120px] h-[420px] w-[420px] rounded-full blur-3xl" style={{ background: c1 }} />
        </Float>
        <Float distance={18} duration={9} delay={1}>
          <div className="absolute right-[-120px] top-10 h-[360px] w-[360px] rounded-full blur-3xl" style={{ background: c2 }} />
        </Float>
        <div
          className="absolute inset-0 opacity-[0.07]"
          style={{
            backgroundImage:
              'linear-gradient(to right,#fff 1px,transparent 1px),linear-gradient(to bottom,#fff 1px,transparent 1px)',
            backgroundSize: '64px 64px',
            WebkitMaskImage: 'radial-gradient(ellipse at 50% 0%, black, transparent 70%)',
            maskImage: 'radial-gradient(ellipse at 50% 0%, black, transparent 70%)',
          }}
        />
      </motion.div>
      <CursorGlow color={c1} size={520} />

      <motion.div
        style={{ y: contentY, opacity: contentOpacity }}
        className="relative z-10 mx-auto max-w-[1380px] px-6 py-16 lg:px-12 lg:py-24"
      >
        <Reveal y={12}>
          <span className={`text-xs font-semibold uppercase tracking-[0.2em] ${theme.accentTextClass}`}>{eyebrow}</span>
        </Reveal>
        <h1 className="mt-3 max-w-4xl text-4xl font-bold leading-[1.08] tracking-[-0.02em] text-white sm:text-5xl lg:text-6xl">
          <SplitText text={title} delay={0.1} stagger={0.06} />
        </h1>
        {description && (
          <Reveal delay={0.5} y={16}>
            <p className={`mt-5 max-w-2xl text-base leading-relaxed sm:text-lg ${theme.textMutedClass}`}>{description}</p>
          </Reveal>
        )}
        {children && (
          <Reveal delay={0.65} y={16} className="mt-8">
            {children}
          </Reveal>
        )}
      </motion.div>
    </section>
  );
}