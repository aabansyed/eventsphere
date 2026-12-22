import { useGSAP } from '@gsap/react';
import { useRef } from 'react';
import { useTheme } from '../../context/ThemeContext';
import { gsap, prefersReducedMotion } from '../../lib/gsap';

const WORDS = ['Plan', 'Connect', 'Grow', 'Exhibit', 'Discover'];

function Row({ rowRef, theme, offset = 0 }) {
  return (
    <div ref={rowRef} className="flex w-max items-center gap-10 whitespace-nowrap font-display text-[clamp(72px,13vw,190px)] leading-[1.02]">
      {[...WORDS, ...WORDS].map((w, i) => {
        const filled = (i + offset) % 2 === 0;
        return (
          <span key={`${w}-${i}`} className="flex items-center gap-10">
            <span
              className={filled ? '' : 'bigtype-outline'}
              style={filled ? { color: theme.textMainHex } : { '--bt-stroke': theme.accentHex }}
            >
              {w}
            </span>
            <span style={{ color: theme.accentHex }} className="text-[0.4em]">
              ✦
            </span>
          </span>
        );
      })}
    </div>
  );
}

/** GSAP ScrollTrigger: bade lafzon ki do qataren, scroll karne par ek doosri ki ulti taraf sarakti hain. */
export default function HomeBigType() {
  const { theme } = useTheme();
  const section = useRef(null);
  const a = useRef(null);
  const b = useRef(null);

  useGSAP(
    () => {
      if (prefersReducedMotion()) return;
      const trigger = { trigger: section.current, start: 'top bottom', end: 'bottom top', scrub: true };
      gsap.fromTo(a.current, { xPercent: 0 }, { xPercent: -45, ease: 'none', scrollTrigger: trigger });
      gsap.fromTo(b.current, { xPercent: -45 }, { xPercent: 0, ease: 'none', scrollTrigger: trigger });
    },
    { scope: section },
  );

  return (
    <section ref={section} aria-hidden="true" className="relative select-none overflow-hidden border-y border-white/10 py-14">
      <Row rowRef={a} theme={theme} />
      <Row rowRef={b} theme={theme} offset={1} />
    </section>
  );
}