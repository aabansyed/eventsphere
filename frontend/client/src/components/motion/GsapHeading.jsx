import { useGSAP } from '@gsap/react';
import { useRef } from 'react';
import { gsap, prefersReducedMotion, SplitText } from '../../lib/gsap';

/**
 * GSAP SplitText: heading line-by-line (ya mode="chars" to akshar-akshar) mask ke andar se uthti hai.
 * `text` sirf plain string hona chahiye.
 */
export default function GsapHeading({ as: Tag = 'h2', text, className = '', mode = 'lines', delay = 0 }) {
  const ref = useRef(null);

  useGSAP(
    () => {
      if (prefersReducedMotion() || !ref.current) return;
      SplitText.create(ref.current, {
        type: mode === 'chars' ? 'chars,words,lines' : 'lines,words',
        mask: 'lines',
        autoSplit: true,
        onSplit(self) {
          return gsap.from(mode === 'chars' ? self.chars : self.lines, {
            yPercent: 115,
            rotate: mode === 'chars' ? 8 : 0,
            duration: 1.1,
            delay,
            stagger: mode === 'chars' ? 0.025 : 0.12,
            ease: 'expo.out',
            scrollTrigger: { trigger: ref.current, start: 'top 88%', once: true },
          });
        },
      });
    },
    { scope: ref, dependencies: [text, mode] },
  );

  return (
    <Tag ref={ref} className={className}>
      {text}
    </Tag>
  );
}