import { useEffect, useState } from 'react';
import { useTheme } from '../../context/ThemeContext';
import { prefersReducedMotion } from './fx';

/**
 * Portal khulte hi (sign in ya page refresh par) chalne wala opening.
 * Sidebar ke tabs badalne par dobara nahi chalta.
 *  - admin: theatre ke parde (Midnight Luxe) ya boot scan (Noir Modern)
 *  - exhibitor: exhibition hall ka shutter upar uthta hai
 */
export default function PortalIntro({ variant = 'admin' }) {
  const { themeId } = useTheme();
  const [show, setShow] = useState(() => !prefersReducedMotion());

  useEffect(() => {
    if (!show) return undefined;
    const id = setTimeout(() => setShow(false), 3400);
    return () => clearTimeout(id);
  }, [show]);

  if (!show) return null;

  if (variant === 'admin' && themeId !== 'midnightLuxe') {
    return (
      <div className="intro intro-noir" aria-hidden="true">
        <div className="in-scan" />
        <div className="in-mono">
          SYSTEM ONLINE<span className="in-blink">_</span>
        </div>
      </div>
    );
  }

  return variant === 'admin' ? (
    <div className="intro intro-curtains" aria-hidden="true">
      <div className="curtain cl" />
      <div className="curtain cr" />
      <div className="intro-mark font-display">EventSphere</div>
    </div>
  ) : (
    <div className="intro intro-hall" aria-hidden="true">
      <div className="shutter">
        <span className="beam beam-l" />
        <span className="beam beam-r" />
        <div className="shutter-mark">
          <span className="font-display">EventSphere</span>
          <small>Exhibitor hall · now opening</small>
        </div>
        <span className="shutter-bar" />
      </div>
    </div>
  );
}