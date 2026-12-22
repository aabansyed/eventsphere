import { animate, inView, stagger } from 'motion';
import { useEffect, useRef } from 'react';

/**
 * motion.dev (vanilla API): andar ke direct children scroll par ek ek karke stagger ke saath aate hain.
 */
export default function StaggerOnView({ children, className = '', y = 26, gap = 0.09, delay = 0 }) {
  const ref = useRef(null);

  useEffect(() => {
    const el = ref.current;
    if (!el || window.matchMedia('(prefers-reduced-motion: reduce)').matches) return undefined;
    const items = Array.from(el.children);
    animate(items, { opacity: 0, y }, { duration: 0 });
    const stop = inView(
      el,
      () => {
        animate(items, { opacity: 1, y: 0 }, { delay: stagger(gap, { startDelay: delay }), duration: 0.8, ease: [0.22, 1, 0.36, 1] });
      },
      { amount: 0.25 },
    );
    return () => stop();
  }, [y, gap, delay]);

  return (
    <div ref={ref} className={className}>
      {children}
    </div>
  );
}