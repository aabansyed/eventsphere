import { motion, useScroll, useSpring, useTransform } from 'framer-motion';

/** 2D: gol likha hua badge, page scroll ke saath ghoomta hai. */
export default function SpinBadge({ text = 'SCROLL • EXPLORE • DISCOVER • ', className = '' }) {
  const { scrollY } = useScroll();
  const rotate = useSpring(useTransform(scrollY, [0, 1500], [0, 360]), { stiffness: 60, damping: 20 });
  return (
    <motion.div style={{ rotate }} className={`h-[112px] w-[112px] ${className}`} aria-hidden="true">
      <svg viewBox="0 0 120 120" className="h-full w-full">
        <defs>
          <path id="spin-badge-circle" d="M60,60 m-44,0 a44,44 0 1,1 88,0 a44,44 0 1,1 -88,0" />
        </defs>
        <text fill="currentColor" fontSize="11.5" letterSpacing="3.4" fontWeight="600">
          <textPath href="#spin-badge-circle">{text.repeat(2)}</textPath>
        </text>
        <circle cx="60" cy="60" r="4" fill="currentColor" />
      </svg>
    </motion.div>
  );
}