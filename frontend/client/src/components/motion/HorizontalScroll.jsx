import { motion, useScroll, useTransform } from 'framer-motion';
import { useEffect, useRef, useState } from 'react';

/**
 * Neeche scroll karne par cards side mein chalte hain (section screen par ruk jata hai).
 * children = cards ki list.
 */
export default function HorizontalScroll({ children, className = '' }) {
  const sectionRef = useRef(null);
  const trackRef = useRef(null);
  const [distance, setDistance] = useState(0);
  const { scrollYProgress } = useScroll({ target: sectionRef, offset: ['start start', 'end end'] });
  const x = useTransform(scrollYProgress, [0, 1], [0, -distance]);
  const bar = useTransform(scrollYProgress, [0, 1], [0, 1]);

  useEffect(() => {
    const measure = () => {
      if (!trackRef.current) return;
      setDistance(Math.max(0, trackRef.current.scrollWidth - window.innerWidth));
    };
    measure();
    const ro = new ResizeObserver(measure);
    if (trackRef.current) ro.observe(trackRef.current);
    window.addEventListener('resize', measure);
    return () => {
      ro.disconnect();
      window.removeEventListener('resize', measure);
    };
  }, []);

  return (
    <section ref={sectionRef} style={{ height: `calc(100vh + ${distance}px)` }} className={`relative ${className}`}>
      <div className="sticky top-0 flex h-screen flex-col justify-center overflow-hidden">
        <motion.div ref={trackRef} style={{ x }} className="flex w-max items-center gap-6 px-6 lg:px-12">
          {children}
        </motion.div>
        <div className="absolute inset-x-6 bottom-8 h-[2px] bg-white/10 lg:inset-x-12">
          <motion.div style={{ scaleX: bar }} className="h-full origin-left bg-gradient-to-r from-[#D4AF37] to-[#42D6C5]" />
        </div>
      </div>
    </section>
  );
}