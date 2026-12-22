import { useEffect } from 'react';

/**
 * Mouse jis card par ho, us card ke andar mouse ki position (--mx, --my) set karta hai.
 * Border ki chamak CSS (index.css) is se banati hai.
 */
export default function SpotlightEffect() {
  useEffect(() => {
    const onMove = (e) => {
      const t = e.target;
      if (!(t instanceof Element)) return;
      const card = t.closest('.spot-card');
      if (!card) return;
      const r = card.getBoundingClientRect();
      card.style.setProperty('--mx', `${e.clientX - r.left}px`);
      card.style.setProperty('--my', `${e.clientY - r.top}px`);
    };
    document.addEventListener('pointermove', onMove, { passive: true });
    return () => document.removeEventListener('pointermove', onMove);
  }, []);
  return null;
}