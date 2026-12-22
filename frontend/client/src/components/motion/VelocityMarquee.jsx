import { motion, useAnimationFrame, useMotionValue, useScroll, useSpring, useTransform, useVelocity } from 'motion/react';
import { useRef } from 'react';

const wrap = (min, max, v) => {
  const range = max - min;
  return ((((v - min) % range) + range) % range) + min;
};

/**
 * motion.dev: ticker apni raftaar se chalta hai, scroll jitna tez karo utna tez ho jata hai
 * aur ulta scroll karo to ulta ghoomta hai. children ek baar do, ye khud do copy banata hai.
 */
export default function VelocityMarquee({ children, baseVelocity = -3, className = '' }) {
  const baseX = useMotionValue(0);
  const { scrollY } = useScroll();
  const velocity = useVelocity(scrollY);
  const smooth = useSpring(velocity, { damping: 50, stiffness: 400 });
  const factor = useTransform(smooth, [0, 1000], [0, 5], { clamp: false });
  const x = useTransform(baseX, (v) => `${wrap(-50, 0, v)}%`);
  const dir = useRef(1);

  useAnimationFrame((_, delta) => {
    let move = dir.current * baseVelocity * (delta / 1000);
    const f = factor.get();
    if (f < 0) dir.current = -1;
    else if (f > 0) dir.current = 1;
    move += dir.current * move * f;
    baseX.set(baseX.get() + move);
  });

  return (
    <div className={`overflow-hidden whitespace-nowrap ${className}`}>
      <motion.div style={{ x }} className="flex w-max">
        {[0, 1].map((i) => (
          <div key={i} className="flex shrink-0 items-center" aria-hidden={i === 1}>
            {children}
          </div>
        ))}
      </motion.div>
    </div>
  );
}