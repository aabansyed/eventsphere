import { useState } from 'react';
import { ArrowRight, Check } from 'lucide-react';
import { useCountUp } from './fx';
import TiltCard from '../motion/TiltCard';

// Isometric helpers. Floor diamond: L(90,215) T(260,130) R(430,215) B(260,300). Wall height 120.
const P = (s, t) => [90 + 170 * (s + t), 215 + 85 * (t - s)];
const up = ([x, y], h) => [x, y - h];
const pts = (a) => a.map((p) => p.join(',')).join(' ');
const Rw = (u, v) => [260 + 170 * u, 130 + 85 * u - v]; // right back wall plane
function box(s, t, ds, dt, h) {
  const a = P(s, t);
  const b = P(s + ds, t);
  const c = P(s + ds, t + dt);
  const d = P(s, t + dt);
  return {
    top: pts([up(a, h), up(b, h), up(c, h), up(d, h)]),
    right: pts([d, c, up(c, h), up(d, h)]),
    left: pts([a, d, up(d, h), up(a, h)]),
  };
}

const PEDESTALS = [[0.2, 0.18], [0.42, 0.18], [0.64, 0.18]];
const COUNTER = box(0.5, 0.62, 0.36, 0.14, 38);

/** The booth is "built" layer by layer as checklist steps are completed. */
export default function StandBuilder({ boothId, items, onNavigate }) {
  const [active, setActive] = useState(null);
  const done = items.filter((i) => i.done).length;
  const pct = Math.round((done / items.length) * 100);
  const shown = useCountUp(pct);
  const cls = (i) => `sb-layer ${items[i].done ? 'is-done' : 'is-ghost'} ${active === i ? 'is-active' : ''}`;
  const sty = (i) => ({ '--d': `${0.25 + i * 0.17}s` });
  const sign = [Rw(0.16, 60), Rw(0.84, 60), Rw(0.84, 104), Rw(0.16, 104)];
  const [sx, sy] = Rw(0.5, 70);

  return (
    <section className="portal-card sb-card">
      <div className="sb-stage">
        <div className="sb-head">
          <div>
            <div className="portal-label">Your stand</div>
            <h2 className="portal-h2">Booth {boothId}, being built</h2>
          </div>
          <div className="sb-pct portal-num">{shown}<small>%</small></div>
        </div>

        <TiltCard max={5} className="fx-tilt">
        <svg viewBox="60 0 400 320" className="sb-svg" role="img" aria-label={`Isometric view of booth ${boothId}, ${pct}% ready`}>
          <defs>
            <linearGradient id="sbBeam" x1="0" y1="0" x2="0" y2="1">
              <stop offset="0" stopColor="var(--p-accent)" stopOpacity=".5" />
              <stop offset="1" stopColor="var(--p-accent)" stopOpacity="0" />
            </linearGradient>
          </defs>

          {items[0].done && (
            <>
              <ellipse className="sb-ripple" cx="260" cy="228" rx="150" ry="75" />
              <ellipse className="sb-ripple r2" cx="260" cy="228" rx="150" ry="75" />
            </>
          )}

          {/* 0 floor */}
          <g className={cls(0)} style={sty(0)}>
            <polygon className="sb-floor" points="90,215 260,130 430,215 260,300" />
            <polygon className="sb-carpet" points={pts([P(0.06, 0.06), P(0.94, 0.06), P(0.94, 0.94), P(0.06, 0.94)])} />
            {[0.25, 0.5, 0.75].map((k) => (
              <g key={k} className="sb-grid">
                <line x1={P(k, 0)[0]} y1={P(k, 0)[1]} x2={P(k, 1)[0]} y2={P(k, 1)[1]} />
                <line x1={P(0, k)[0]} y1={P(0, k)[1]} x2={P(1, k)[0]} y2={P(1, k)[1]} />
              </g>
            ))}
          </g>

          {/* 1 walls */}
          <g className={cls(1)} style={sty(1)}>
            <polygon className="sb-wall wl" points="90,215 260,130 260,10 90,95" />
            <polygon className="sb-wall wr" points="260,130 430,215 430,95 260,10" />
            {[0.25, 0.5, 0.75].map((u) => (
              <g key={u} className="sb-grid">
                <line x1={90 + 170 * u} y1={215 - 85 * u} x2={90 + 170 * u} y2={95 - 85 * u} />
                <line x1={260 + 170 * u} y1={130 + 85 * u} x2={260 + 170 * u} y2={10 + 85 * u} />
              </g>
            ))}
          </g>

          {/* 2 signage */}
          <g className={cls(2)} style={sty(2)}>
            <polygon className="sb-sign" points={pts(sign)} />
            <text className="sb-sign-t" transform={`translate(${sx} ${sy}) matrix(1 .5 0 1 0 0)`} textAnchor="middle">{boothId}</text>
          </g>

          {/* 3 product pedestals */}
          <g className={cls(3)} style={sty(3)}>
            {PEDESTALS.map(([s, t], i) => {
              const b = box(s, t, 0.11, 0.11, 26);
              const [cx, cy] = P(s + 0.055, t + 0.055);
              return (
                <g key={i}>
                  <polygon className="sb-bl" points={b.left} />
                  <polygon className="sb-br" points={b.right} />
                  <polygon className="sb-bt" points={b.top} />
                  <circle className="sb-orb" cx={cx} cy={cy - 42} r="7" style={{ animationDelay: `${i * 0.5}s` }} />
                </g>
              );
            })}
          </g>

          {/* 4 reception counter */}
          <g className={cls(4)} style={sty(4)}>
            <polygon className="sb-bl" points={COUNTER.left} />
            <polygon className="sb-br" points={COUNTER.right} />
            <polygon className="sb-bt" points={COUNTER.top} />
          </g>

          {/* 5 lighting */}
          <g className={cls(5)} style={sty(5)}>
            {PEDESTALS.map(([s, t], i) => {
              const [x, y] = P(s + 0.055, t + 0.055);
              return (
                <g key={i}>
                  <polygon className="sb-beam" points={`${x},${y - 112} ${x - 26},${y - 30} ${x + 26},${y - 30}`} />
                  <rect className="sb-lamp" x={x - 7} y={y - 118} width="14" height="7" rx="2" />
                </g>
              );
            })}
          </g>
        </svg>
        </TiltCard>
      </div>

      <ul className="sb-list">
        {items.map((it, i) => (
          <li key={it.label}>
            <button
              type="button"
              className={`sb-item ${it.done ? 'is-done' : ''}`}
              onMouseEnter={() => setActive(i)}
              onMouseLeave={() => setActive(null)}
              onFocus={() => setActive(i)}
              onBlur={() => setActive(null)}
              onClick={() => onNavigate(it.tab)}
            >
              <span className="sb-check">{it.done && <Check className="w-3 h-3" />}</span>
              <span className="min-w-0 flex-1">
                <span className="sb-item-t">{it.label}</span>
                <span className="sb-item-s">{it.layer}</span>
              </span>
              {!it.done && <ArrowRight className="w-3.5 h-3.5 sb-go" />}
            </button>
          </li>
        ))}
      </ul>
    </section>
  );
}