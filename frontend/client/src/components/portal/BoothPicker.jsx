import { AnimatePresence, motion } from 'framer-motion';
import { Check, Layers, Maximize2, Zap } from 'lucide-react';
import { useEffect, useRef, useState } from 'react';
import { gsap, prefersReducedMotion } from '../../lib/gsap';
import BoothModel, { boothKind } from '../three/BoothModel';
import './fx3d.css';

const BLURB = {
  island: 'Open on all four sides. Overhead truss, hanging sign and a showcase plinth.',
  corner: 'Two open sides with a back and side wall. Great for demos and queues.',
  standard: 'Compact back-wall booth with a counter and one showcase plinth.',
};

/** Chhota top-down nakshा: har kind ka alag, taake tile se hi farq dikhe */
function Glyph({ kind }) {
  return (
    <svg viewBox="0 0 64 48" className="bp-glyph" aria-hidden="true">
      {kind === 'island' && (
        <>
          <rect x="10" y="6" width="44" height="36" rx="4" className="g-line" />
          {[[12, 8], [52, 8], [12, 40], [52, 40]].map(([x, y]) => <circle key={x + '-' + y} cx={x} cy={y} r="2.4" className="g-fill" />)}
          <circle cx="32" cy="24" r="7" className="g-fill" />
          <rect x="16" y="32" width="10" height="5" rx="1.5" className="g-line" />
          <rect x="38" y="32" width="10" height="5" rx="1.5" className="g-line" />
        </>
      )}
      {kind === 'corner' && (
        <>
          <path d="M10 40 V8 H54" className="g-wall" />
          <rect x="28" y="30" width="22" height="6" rx="2" className="g-line" />
          <circle cx="24" cy="22" r="5" className="g-fill" />
        </>
      )}
      {kind === 'standard' && (
        <>
          <path d="M14 8 H50" className="g-wall" />
          <rect x="22" y="28" width="20" height="7" rx="2" className="g-line" />
          <circle cx="42" cy="19" r="4.5" className="g-fill" />
        </>
      )}
    </svg>
  );
}

/**
 * Booth chunne ka 3D picker (dropdown ki jagah).
 * Tile par hover/focus = us booth ka 3D preview, click = select. Selected booth ka poora design right side par.
 */
export default function BoothPicker({ booths, value, onChange }) {
  const [hoverId, setHoverId] = useState(null);
  const listRef = useRef(null);
  const previewId = hoverId || value || booths[0]?.id;
  const preview = booths.find((b) => b.id === previewId) || booths[0];

  useEffect(() => {
    if (!listRef.current || prefersReducedMotion()) return undefined;
    const ctx = gsap.context(() => {
      gsap.fromTo('.bp-tile', { opacity: 0, y: 14, scale: 0.94 }, { opacity: 1, y: 0, scale: 1, duration: 0.5, stagger: 0.045, ease: 'back.out(1.6)', clearProps: 'transform,opacity' });
    }, listRef);
    return () => ctx.revert();
  }, []);

  if (!booths.length) {
    return <div className="bp-empty">No booths are available right now.</div>;
  }

  const onKey = (e) => {
    if (!['ArrowRight', 'ArrowDown', 'ArrowLeft', 'ArrowUp'].includes(e.key)) return;
    e.preventDefault();
    if (!booths.length) return;
    const i = booths.findIndex((b) => b.id === (value || booths[0].id));
    const step = e.key === 'ArrowRight' || e.key === 'ArrowDown' ? 1 : -1;
    const next = booths[(i + step + booths.length) % booths.length];
    onChange(next.id);
    listRef.current?.querySelector(`[data-id="${next.id}"]`)?.focus();
  };

  const kind = boothKind(preview.size);

  return (
    <div className="bp">
      <div className="bp-list" ref={listRef} role="radiogroup" aria-label="Choose a booth" onKeyDown={onKey}>
        {booths.map((b, idx) => {
          const on = value === b.id;
          return (
            <button
              type="button"
              key={b.id}
              role="radio"
              aria-checked={on}
              data-id={b.id}
              tabIndex={on || (!value && idx === 0) ? 0 : -1}
              className={`bp-tile ${on ? 'is-on' : ''}`}
              onClick={() => onChange(b.id)}
              onMouseEnter={() => setHoverId(b.id)}
              onMouseLeave={() => setHoverId(null)}
              onFocus={() => setHoverId(b.id)}
              onBlur={() => setHoverId(null)}
            >
              {on && <motion.span layoutId="bp-ring" className="bp-ring" transition={{ type: 'spring', stiffness: 380, damping: 30 }} />}
              <Glyph kind={boothKind(b.size)} />
              <b>{b.id}</b>
              <small>{b.size.split(' ').slice(-1)[0]} · {b.floor}</small>
              {on && <Check className="bp-check" />}
            </button>
          );
        })}
      </div>

      <div className="bp-stage">
        <AnimatePresence mode="wait">
          <motion.div
            key={preview.id}
            className="bp-3d"
            initial={{ opacity: 0, rotateY: -35, scale: 0.9 }}
            animate={{ opacity: 1, rotateY: 0, scale: 1 }}
            exit={{ opacity: 0, rotateY: 35, scale: 0.92 }}
            transition={{ duration: 0.35, ease: [0.2, 0.7, 0.2, 1] }}
          >
            <BoothModel boothId={preview.id} size={preview.size} status={preview.status} />
          </motion.div>
        </AnimatePresence>
        <AnimatePresence mode="wait">
          <motion.div
            key={preview.id + 'i'}
            className="bp-info"
            initial={{ opacity: 0, y: 10 }}
            animate={{ opacity: 1, y: 0 }}
            exit={{ opacity: 0, y: -6 }}
            transition={{ duration: 0.25 }}
          >
            <div className="bp-info-top">
              <strong>Booth {preview.id}</strong>
              <span className={`bp-tag ${value === preview.id ? 'is-sel' : ''}`}>
                {value === preview.id ? 'Selected' : value ? 'Preview' : 'Tap to select'}
              </span>
            </div>
            <p>{BLURB[kind]}</p>
            <ul>
              <li><Layers /> {preview.floor} · {preview.zone}</li>
              <li><Maximize2 /> {preview.size}</li>
              {preview.power && <li><Zap /> {preview.power}</li>}
            </ul>
            {preview.price != null && <em>{typeof preview.price === 'number' ? `$${preview.price.toLocaleString()}` : preview.price}</em>}
          </motion.div>
        </AnimatePresence>
      </div>
    </div>
  );
}