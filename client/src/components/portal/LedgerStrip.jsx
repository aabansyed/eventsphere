import { useEffect, useRef } from 'react';
import { gsap, prefersReducedMotion } from '../../lib/gsap';
import { useCountUp } from './fx';

function Figure({ value, prefix = '', suffix = '', decimals = 0 }) {
  const isNum = typeof value === 'number';
  const n = useCountUp(isNum ? value : 0, { decimals });
  const shown = isNum ? (decimals ? n : Number(n).toLocaleString('en-US')) : value;
  return (
    <span className="portal-figure">
      {prefix}
      {shown}
      {suffix}
    </span>
  );
}

/** Four headline numbers in one ruled ledger instead of four separate boxes. */
export default function LedgerStrip({ items }) {
  const ref = useRef(null);
  useEffect(() => {
    if (!ref.current || prefersReducedMotion()) return undefined;
    const ctx = gsap.context(() => {
      gsap.from('.ledger-cell', { opacity: 0, y: 26, rotateX: -35, transformPerspective: 700, duration: 0.8, stagger: 0.11, delay: 0.25, ease: 'power3.out', clearProps: 'transform,opacity' });
    }, ref);
    return () => ctx.revert();
  }, []);
  return (
    <section ref={ref} className="portal-card portal-ledger">
      {items.map((it) => (
        <div key={it.label} className="ledger-cell">
          <div className="portal-label">{it.label}</div>
          <Figure value={it.value} prefix={it.prefix} suffix={it.suffix} decimals={it.decimals} />
          {it.bar != null && (
            <div className="ledger-bar">
              <i style={{ '--w': `${Math.max(0, Math.min(100, it.bar))}%` }} />
            </div>
          )}
          <div className="ledger-sub">{it.sub}</div>
        </div>
      ))}
    </section>
  );
}