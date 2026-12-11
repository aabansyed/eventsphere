import { motion, useAnimationFrame, useMotionValue } from 'framer-motion';
import { useRef } from 'react';

/**
 * Cards ki ek patti jo lagatar chalti rehti hai. Mouse upar aaye to ruk jati hai.
 * reverse = ulti taraf, speed = pixels per second
 */
export default function Marquee({ children, reverse = false, speed = 45, className = '' }) {
  const x = useMotionValue(0);
  const trackRef = useRef(null);
  const paused = useRef(false);

  useAnimationFrame((_, delta) => {
    if (paused.current || !trackRef.current) return;
    const half = trackRef.current.scrollWidth / 2;
    if (!half) return;
    let next = x.get() + (reverse ? 1 : -1) * (speed * delta) / 1000;
    if (next <= -half) next += half;
    if (next > 0) next -= half;
    x.set(next);
  });

  return (
    <div
      className={`overflow-hidden ${className}`}
      onMouseEnter={() => (paused.current = true)}
      onMouseLeave={() => (paused.current = false)}
    >
      <motion.div ref={trackRef} style={{ x }} className="flex w-max gap-4">
        {children}
        {children}
      </motion.div>
    </div>
  );
}