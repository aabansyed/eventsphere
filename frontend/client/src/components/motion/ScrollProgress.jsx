import { motion, useScroll, useSpring } from 'framer-motion';

/** Page ke sab se upar ek patli line jo scroll ke saath bharti hai. */
export default function ScrollProgress() {
  const { scrollYProgress } = useScroll();
  const scaleX = useSpring(scrollYProgress, { stiffness: 120, damping: 28, mass: 0.3 });
  return (
    <motion.div
      style={{ scaleX }}
      className="fixed inset-x-0 top-0 z-[60] h-[3px] origin-left bg-gradient-to-r from-[#D4AF37] via-[#F0C86E] to-[#42D6C5]"
    />
  );
}