import { useEffect, useState } from 'react';
import { createPortal } from 'react-dom';
import { useTheme } from '../../context/ThemeContext';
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
      <img src={IMAGES[themeId] || IMAGES.midnightLuxe} alt="" />
    </div>,
    shell
  );
}