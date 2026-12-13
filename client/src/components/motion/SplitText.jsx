import { motion } from 'framer-motion';

/**
 * Headline ke har lafz ko ek ek karke neeche se uthata hai (mask reveal).
 */
export default function SplitText({ text, delay = 0, stagger = 0.09, className = '' }) {
  const words = text.split(' ');
  return (
    <span className="inline-block" aria-label={text}>
      {words.map((word, i) => (
        <span key={i} className="inline-block overflow-hidden pb-[0.12em] pr-[0.08em] align-bottom" aria-hidden="true">
          <motion.span
            className={`inline-block ${className}`}
            initial={{ y: '110%', opacity: 0 }}
            animate={{ y: '0%', opacity: 1 }}
            transition={{ duration: 0.75, delay: delay + i * stagger, ease: [0.22, 1, 0.36, 1] }}
          >
            {word}
            {i < words.length - 1 ? '\u00A0' : ''}
          </motion.span>
        </span>
      ))}
    </span>
  );
}