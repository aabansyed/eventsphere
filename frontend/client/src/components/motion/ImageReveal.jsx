import { useGSAP } from '@gsap/react';
import { useRef } from 'react';
import { gsap, prefersReducedMotion } from '../../lib/gsap';

/**
 * GSAP: image pehle clip-path se "khulti" hai, phir scroll ke saath andar ki image halki si parallax karti hai.
 * children ek image honi chahiye jo poori jagah le (h-full w-full object-cover).
 */
export default function ImageReveal({ children, className = '' }) {
  const wrap = useRef(null);
  const inner = useRef(null);

  useGSAP(
    () => {
      if (prefersReducedMotion()) return;
      gsap.fromTo(
        wrap.current,
        { clipPath: 'inset(14% 14% 14% 14% round 40px)' },
        {
          clipPath: 'inset(0% 0% 0% 0% round 28px)',
          ease: 'power3.out',
          scrollTrigger: { trigger: wrap.current, start: 'top 90%', end: 'top 35%', scrub: 0.6 },
        },
      );
      gsap.fromTo(
        inner.current,
        { scale: 1.35, yPercent: -8 },
        {
          scale: 1.05,
          yPercent: 8,
          ease: 'none',
          scrollTrigger: { trigger: wrap.current, start: 'top bottom', end: 'bottom top', scrub: true },
        },
      );
    },
    { scope: wrap },
  );

  return (
    <div ref={wrap} className={`overflow-hidden ${className}`}>
      <div ref={inner} className="h-full w-full will-change-transform">
        {children}
      </div>
    </div>
  );
}