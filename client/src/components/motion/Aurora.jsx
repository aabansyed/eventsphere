import { motion } from 'framer-motion';
import { useTheme } from '../../context/ThemeContext';

/**
 * 2D: peeche bade, flat, matte "paper-cut" shapes jo dheere tairte aur ghoomte hain.
 * (glow ya blur nahi). `colors` prop purane code ke liye rakha hai, ab theme se rang aate hain.
 */
export default function Aurora({ className = '' }) {
  const { theme } = useTheme();
  return (
    <div aria-hidden="true" className={`pointer-events-none absolute inset-0 overflow-hidden ${className}`}>
      <motion.div
        className="absolute -left-[8%] -top-[14%] h-[520px] w-[520px] rounded-full"
        style={{ background: theme.accentHex, opacity: 0.06 }}
        animate={{ x: [0, 70, -20, 0], y: [0, 50, 90, 0], scale: [1, 1.08, 0.95, 1] }}
        transition={{ duration: 26, repeat: Infinity, ease: 'easeInOut' }}
      />
      <motion.div
        className="absolute -right-[6%] top-[18%] h-[360px] w-[360px] rounded-[64px]"
        style={{ background: theme.surfaceElevatedHex, opacity: 0.7 }}
        animate={{ rotate: [12, 32, 12], y: [0, 40, 0] }}
        transition={{ duration: 32, repeat: Infinity, ease: 'easeInOut' }}
      />
      <motion.div
        className="absolute bottom-[-12%] left-[34%] h-[300px] w-[300px] rounded-full border"
        style={{ borderColor: theme.accentSoftHex, opacity: 0.12 }}
        animate={{ rotate: 360, scale: [1, 1.12, 1] }}
        transition={{ rotate: { duration: 60, repeat: Infinity, ease: 'linear' }, scale: { duration: 18, repeat: Infinity, ease: 'easeInOut' } }}
      />
    </div>
  );
}