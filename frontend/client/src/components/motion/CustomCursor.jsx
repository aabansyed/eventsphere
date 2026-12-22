import { AnimatePresence, motion, useMotionValue, useSpring } from 'framer-motion';
import { useEffect, useState } from 'react';
import { useLocation } from 'react-router-dom';
import { useTheme } from '../../context/ThemeContext';

const INTERACTIVE = 'a, button, [role="button"], select, summary, label';

/**
 * Chhota dot + ring. Links par ring bara hota hai, aur jis element par
 * data-cursor="view" ho (events/exhibitor cards) us par ring mein "View" likha aata hai.
 * Sirf mouse wale devices par chalta hai (touch par nahi).
 */
export default function CustomCursor() {
  const { pathname } = useLocation();
  const { themeId } = useTheme();
  const [finePointer, setFinePointer] = useState(false);
  const [mode, setMode] = useState('default'); // default | link | view | text
  const [label, setLabel] = useState('View');
  const [pressed, setPressed] = useState(false);
  const [visible, setVisible] = useState(false);

  const x = useMotionValue(-100);
  const y = useMotionValue(-100);
  const rx = useSpring(x, { stiffness: 220, damping: 24, mass: 0.45 });
  const ry = useSpring(y, { stiffness: 220, damping: 24, mass: 0.45 });

  const active = finePointer && !pathname.startsWith('/dashboard');
  const accent = themeId === 'midnightLuxe' ? '240,200,110' : '66,214,197';

  useEffect(() => {
    const mq = window.matchMedia('(hover: hover) and (pointer: fine)');
    const update = () => setFinePointer(mq.matches);
    update();
    mq.addEventListener('change', update);
    return () => mq.removeEventListener('change', update);
  }, []);

  useEffect(() => {
    if (!active) return;
    const root = document.documentElement;
    root.classList.add('has-custom-cursor');

    const move = (e) => {
      x.set(e.clientX);
      y.set(e.clientY);
      setVisible(true);
    };
    const over = (e) => {
      const t = e.target;
      if (!(t instanceof Element)) return;
      if (t.closest('input, textarea, [contenteditable="true"]')) return setMode('text');
      const special = t.closest('[data-cursor]');
      if (special) {
        setMode(special.dataset.cursor);
        setLabel(special.dataset.cursorLabel || 'View');
        return;
      }
      setMode(t.closest(INTERACTIVE) ? 'link' : 'default');
    };
    const down = () => setPressed(true);
    const up = () => setPressed(false);
    const leave = () => setVisible(false);

    window.addEventListener('pointermove', move, { passive: true });
    document.addEventListener('pointerover', over);
    window.addEventListener('pointerdown', down);
    window.addEventListener('pointerup', up);
    root.addEventListener('pointerleave', leave);
    return () => {
      root.classList.remove('has-custom-cursor');
      window.removeEventListener('pointermove', move);
      document.removeEventListener('pointerover', over);
      window.removeEventListener('pointerdown', down);
      window.removeEventListener('pointerup', up);
      root.removeEventListener('pointerleave', leave);
    };
  }, [active, x, y]);

  if (!active) return null;

  const shown = visible && mode !== 'text';
  const ringSize = mode === 'view' ? 92 : mode === 'link' ? 58 : 34;
  const ringBg = mode === 'view' ? `rgba(${accent},0.95)` : mode === 'link' ? `rgba(${accent},0.14)` : 'rgba(0,0,0,0)';

  return (
    <>
      {/* Ring */}
      <motion.div aria-hidden="true" style={{ x: rx, y: ry }} className="pointer-events-none fixed left-0 top-0 z-[10001]">
        <motion.div
          animate={{
            width: ringSize,
            height: ringSize,
            opacity: shown ? 1 : 0,
            scale: pressed ? 0.88 : 1,
            backgroundColor: ringBg,
            borderColor: `rgba(${accent},${mode === 'view' ? 0 : 0.7})`,
          }}
          transition={{ type: 'spring', stiffness: 300, damping: 26 }}
          className="absolute flex -translate-x-1/2 -translate-y-1/2 items-center justify-center overflow-hidden rounded-full border"
        >
          <AnimatePresence>
            {mode === 'view' && (
              <motion.span
                initial={{ opacity: 0, scale: 0.6 }}
                animate={{ opacity: 1, scale: 1 }}
                exit={{ opacity: 0, scale: 0.6 }}
                transition={{ duration: 0.18 }}
                className="text-[13px] font-semibold tracking-wide text-[#0b0b0d]"
              >
                {label}
              </motion.span>
            )}
          </AnimatePresence>
        </motion.div>
      </motion.div>

      {/* Dot */}
      <motion.div aria-hidden="true" style={{ x, y }} className="pointer-events-none fixed left-0 top-0 z-[10002]">
        <motion.span
          animate={{ scale: mode === 'link' || mode === 'view' ? 0 : 1, opacity: shown ? 1 : 0 }}
          transition={{ duration: 0.15 }}
          style={{ backgroundColor: `rgb(${accent})` }}
          className="absolute h-1.5 w-1.5 -translate-x-1/2 -translate-y-1/2 rounded-full"
        />
      </motion.div>
    </>
  );
}