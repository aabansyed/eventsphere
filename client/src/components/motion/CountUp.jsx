import { animate, useInView } from 'framer-motion';
import { useEffect, useRef } from 'react';

/**
 * "500+", "250K+", "50+" jaisi values ko 0 se ginti karke dikhata hai (jab screen par aaye).
 */
export default function CountUp({ value, duration = 1.8 }) {
  const ref = useRef(null);
  const inView = useInView(ref, { once: true });
  const match = String(value).match(/^([^0-9]*)([\d.,]+)(.*)$/);

  useEffect(() => {
    if (!inView || !match || !ref.current) return;
    const [, prefix, num, suffix] = match;
    const target = parseFloat(num.replace(/,/g, ''));
    const decimals = (num.split('.')[1] || '').length;
    const controls = animate(0, target, {
      duration,
      ease: 'easeOut',
      onUpdate: (v) => {
        if (ref.current) ref.current.textContent = `${prefix}${v.toFixed(decimals)}${suffix}`;
      },
    });
    return () => controls.stop();
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [inView, value]);

  if (!match) return <span>{value}</span>;
  return (
    <span ref={ref}>
      {match[1]}0{match[3]}
    </span>
  );
}