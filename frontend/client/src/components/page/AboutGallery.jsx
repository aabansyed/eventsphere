import { motion, useReducedMotion, useScroll, useTransform } from 'framer-motion';
import { useRef } from 'react';
import { useTheme } from '../../context/ThemeContext';

const COLUMNS = [
  ['expo-summit-hall', 'expo-keynote-arena'],
  ['hero-auditorium', 'expo-global-skyline'],
  ['expo-convention-ext', 'expo-summit-hall'],
];

// teen columns scroll ke saath ulti simt mein chalte hain, upar bara nara
export default function AboutGallery() {
  const { theme } = useTheme();
  const ref = useRef(null);
  const still = useReducedMotion();
  const { scrollYProgress } = useScroll({ target: ref, offset: ['start end', 'end start'] });
  const up = useTransform(scrollYProgress, [0, 1], still ? [0, 0] : [80, -220]);
  const down = useTransform(scrollYProgress, [0, 1], still ? [0, 0] : [-220, 80]);

  return (
    <section ref={ref} className="relative h-[90vh] min-h-[520px] overflow-hidden">
      <div className="grid h-full grid-cols-3 gap-3 px-3 opacity-60 sm:gap-5">
        {COLUMNS.map((images, i) => (
          <motion.div key={images[0]} style={{ y: i === 1 ? down : up }} className="flex flex-col gap-3 sm:gap-5">
            {images.map((name) => (
              <div key={name} className="h-[55vh] shrink-0 rounded-3xl bg-cover bg-center" style={{ backgroundImage: `url(/images/${name}.jpg)` }} />
            ))}
          </motion.div>
        ))}
      </div>
      <div className="absolute inset-0 flex flex-col items-center justify-center bg-black/45 px-6 text-center">
        {['Plan.', 'Connect.', 'Grow.'].map((word, i) => (
          <motion.div
            key={word}
            initial={{ opacity: 0, x: i % 2 ? 120 : -120, filter: 'blur(12px)' }}
            whileInView={{ opacity: 1, x: 0, filter: 'blur(0px)' }}
            viewport={{ amount: 0.8 }}
            transition={{ duration: 0.8, delay: i * 0.15 }}
            className={`font-display text-6xl leading-none sm:text-9xl ${i === 1 ? `italic ${theme.accentTextClass}` : 'text-white'}`}
          >
            {word}
          </motion.div>
        ))}
      </div>
    </section>
  );
}