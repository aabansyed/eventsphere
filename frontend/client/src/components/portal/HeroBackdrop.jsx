import { useEffect, useRef, useState } from 'react';
import { createPortal } from 'react-dom';
import { useTheme } from '../../context/ThemeContext';
import { gsap, isLowPower, prefersReducedMotion } from '../../lib/gsap';
import './hero.css';

const IMAGES = {
  midnightLuxe: '/images/expo-keynote-arena.jpg',
  noirModern: '/images/expo-global-skyline.jpg',
};

/**
 * Greeting ke peeche image: page ke bilkul upar (header ke peeche bhi) se lekar
 * `anchorRef` wale element ke neeche tak. Image `.portal-shell` mein portal hoti hai,
 * warna entry animation wale parents usay chhote box mein band kar dete hain.
 */
export default function HeroBackdrop({ anchorRef }) {
  const { themeId } = useTheme();
  const [shell, setShell] = useState(null);
  const [height, setHeight] = useState(440);
  const par = useRef(null);

  // Mouse ke saath image halki si khiskti hai (GSAP quickTo)
  useEffect(() => {
    if (!shell || !par.current || prefersReducedMotion() || isLowPower()) return undefined;
    const x = gsap.quickTo(par.current, 'x', { duration: 1.2, ease: 'power3.out' });
    const y = gsap.quickTo(par.current, 'y', { duration: 1.2, ease: 'power3.out' });
    const move = (e) => {
      x((e.clientX / window.innerWidth - 0.5) * -26);
      y((e.clientY / window.innerHeight - 0.5) * -14);
    };
    window.addEventListener('mousemove', move);
    return () => window.removeEventListener('mousemove', move);
  }, [shell]);

  useEffect(() => {
    const anchor = anchorRef.current;
    const column = anchor?.closest('.portal-shell');
    if (!column) return undefined;
    setShell(column);
    // offsetTop use karte hain taake entry animation (transform) naap na bigade
    const measure = () => {
      let top = 0;
      for (let el = anchor; el && el !== column; el = el.offsetParent) top += el.offsetTop;
      setHeight(top + anchor.offsetHeight + 8);
    };
    const observer = new ResizeObserver(measure);
    observer.observe(anchor);
    observer.observe(column);
    measure();
    return () => observer.disconnect();
  }, [anchorRef]);

  if (!shell) return null;
  return createPortal(
    <div className={`portal-hero-bg ${themeId === 'noirModern' ? 'is-noir' : 'is-luxe'}`} style={{ height }} aria-hidden="true">
      <div ref={par} className="phb-par">
        <img src={IMAGES[themeId] || IMAGES.midnightLuxe} alt="" />
      </div>
    </div>,
    shell
  );
}