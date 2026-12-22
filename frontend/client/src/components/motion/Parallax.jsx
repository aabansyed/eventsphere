import { motion, useScroll, useTransform } from 'framer-motion';
import { useRef } from 'react';

/** Andar ki image scroll ke saath halki si upar neeche chalti hai (depth ka ehsaas). */
export default function Parallax({ children, speed = 0.12, className = '' }) {
  const ref = useRef(null);
  const { scrollYProgress } = useScroll({ target: ref, offset: ['start end', 'end start'] });
  const y = useTransform(scrollYProgress, [0, 1], [`-${speed * 100}%`, `${speed * 100}%`]);
  return (
    <div ref={ref} className={`overflow-hidden ${className}`}>
      <motion.div style={{ y, scale: 1 + speed * 2.2 }} className="h-full w-full">
        {children}
      </motion.div>
    </div>
  );
}