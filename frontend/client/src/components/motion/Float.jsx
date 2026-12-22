import { motion } from 'framer-motion';

/**
 * Element hawa mein halka sa upar neeche tairta rehta hai.
 */
export default function Float({ children, delay = 0, distance = 8, duration = 5, className = '' }) {
  return (
    <motion.div
      className={className}
      animate={{ y: [0, -distance, 0] }}
      transition={{ duration, delay, repeat: Infinity, ease: 'easeInOut' }}
    >
      {children}
    </motion.div>
  );
}