import { motion, useMotionValue, useSpring } from 'framer-motion';
import { useEffect, useRef } from 'react';

/**
 * Hero section mein mouse ke peeche ek naram roshni chalti hai.
 * Parent element (section) relative hona chahiye.
 */
export default function CursorGlow({ color = 'rgba(212,175,55,0.18)', size = 560 }) {
  const wrapRef = useRef(null);
  const x = useMotionValue(-1000);
  const y = useMotionValue(-1000);
  const sx = useSpring(x, { stiffness: 90, damping: 20, mass: 0.6 });
  const sy = useSpring(y, { stiffness: 90, damping: 20, mass: 0.6 });

  useEffect(() => {
    const parent = wrapRef.current?.parentElement;
    if (!parent) return;
    const onMove = (e) => {
      const r = parent.getBoundingClientRect();
      x.set(e.clientX - r.left - size / 2);
      y.set(e.clientY - r.top - size / 2);
    };
    parent.addEventListener('mousemove', onMove);
    return () => parent.removeEventListener('mousemove', onMove);
  }, [x, y, size]);

  return (
    <div ref={wrapRef} className="pointer-events-none absolute inset-0 z-[1] overflow-hidden" aria-hidden="true">
      <motion.div
        style={{
          x: sx,
          y: sy,
          width: size,
          height: size,
          background: `radial-gradient(circle, ${color} 0%, transparent 65%)`,
        }}
        className="absolute left-0 top-0 rounded-full"
      />
    </div>
  );
}