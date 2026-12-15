import { useEffect, useState } from 'react';
import { useTheme } from '../../context/ThemeContext';
import { prefersReducedMotion } from './fx';

const KEY = 'eventsphere_portal_intro';

/** Plays once per browser session: theatre curtains (Luxe) or a boot scan (Noir). */
export default function PortalIntro() {
  const { themeId } = useTheme();
  const [show, setShow] = useState(() => {
    try {
      return !prefersReducedMotion() && !sessionStorage.getItem(KEY);
    } catch {
      return false;
    }
  });

  useEffect(() => {
    if (!show) return undefined;
    try {
      sessionStorage.setItem(KEY, '1');
    } catch {
      /* ignore */
    }
    const id = setTimeout(() => setShow(false), 2600);
    return () => clearTimeout(id);
  }, [show]);

  if (!show) return null;

  return themeId === 'midnightLuxe' ? (
    <div className="intro intro-luxe" aria-hidden="true">
      <div className="curtain cl" />
      <div className="curtain cr" />
      <div className="intro-mark font-display">EventSphere</div>
    </div>
  ) : (
    <div className="intro intro-noir" aria-hidden="true">
      <div className="in-scan" />
      <div className="in-mono">
        SYSTEM ONLINE<span className="in-blink">_</span>
      </div>
    </div>
  );
}