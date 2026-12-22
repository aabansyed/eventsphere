import { useState } from 'react';
import { AnimatePresence, motion } from 'framer-motion';
import BoothModel from '../three/BoothModel';
import { prefersReducedMotion } from './fx';
import './fx3d.css';

// Fixed floor-plan geometry (viewBox 800 x 420). Both halls are 4 x 2 booths plus a service strip.
const HALL_A = { x: 20, y: 36, w: 400, h: 336 };
const HALL_B = { x: 440, y: 36, w: 340, h: 336 };

function layout(booths) {
  const out = [];
  const a = booths.filter((b) => b.hall === 'Hall A');
  a.slice(0, 8).forEach((b, i) => {
    const col = i % 4;
    const row = Math.floor(i / 4);
    out.push({ ...b, x: 36 + col * 96, y: row === 0 ? 96 : 238, w: 80, h: 96 });
  });
  const bb = booths.filter((b) => b.hall === 'Hall B');
  bb.slice(0, 8).forEach((b, i) => {
    const col = i % 4;
    const row = Math.floor(i / 4);
    out.push({ ...b, x: 456 + col * 80, y: row === 0 ? 96 : 238, w: 68, h: 96 });
  });
  return out;
}

const DOTS = [
  { p: 'M36 215 L404 215 L430 215 L764 215', d: 16, b: -2 },
  { p: 'M764 215 L430 215 L36 215', d: 19, b: -9 },
  { p: 'M430 372 L430 215 L430 60', d: 11, b: -4 },
  { p: 'M430 60 L430 215 L100 215', d: 15, b: -7 },
  { p: 'M120 372 L120 215 L404 215', d: 13, b: -1 },
  { p: 'M600 372 L600 215 L456 215', d: 12, b: -6 },
  { p: 'M456 215 L764 215 L764 372', d: 17, b: -11 },
];

export default function HallRadar({ booths, pendingBoothIds = [], onOpen }) {
  const [hover, setHover] = useState(null);
  const [pickedId, setPickedId] = useState(null);
  const placed = layout(booths);
  const count = (s) => booths.filter((b) => b.status === s).length;
  const booked = count('Booked');
  const reduce = prefersReducedMotion();
  const info = hover || null;
  const picked = booths.find((b) => b.id === pickedId) || booths[0] || null;
  const zones = [];
  booths.forEach((b) => {
    let z = zones.find((x) => x.name === b.zone);
    if (!z) zones.push((z = { name: b.zone, hall: b.hall, floor: b.floor, total: 0, booked: 0 }));
    z.total += 1;
    if (b.status === 'Booked') z.booked += 1;
  });

  return (
    <section className="portal-card hr-card">
      <div className="hr-head">
        <div>
          <div className="portal-label">Live floor</div>
          <h2 className="portal-h2">The Floor</h2>
        </div>
        <div className="hr-legend">
          <span><i className="lg-booked" />Booked {booked}</span>
          <span><i className="lg-reserved" />Reserved {count('Reserved')}</span>
          <span><i className="lg-available" />Open {count('Available')}</span>
        </div>
      </div>

      <div className="hr-svg-wrap">
      <svg className="hr-svg" viewBox="0 0 800 420" role="img" aria-label="Exhibition floor plan">
        <defs>
          <linearGradient id="hrScan" x1="0" x2="1">
            <stop offset="0" stopColor="var(--p-accent)" stopOpacity="0" />
            <stop offset="1" stopColor="var(--p-accent)" stopOpacity="0.28" />
          </linearGradient>
        </defs>

        {[HALL_A, HALL_B].map((h, i) => (
          <g key={i}>
            <rect className="hr-hall hr-hall-in" x={h.x} y={h.y} width={h.w} height={h.h} rx="14" />
            <rect className="hr-hall" x={h.x + 5} y={h.y + 5} width={h.w - 10} height={h.h - 10} rx="10" opacity=".45" />
            <text className="hr-hall-name" x={h.x + 18} y={h.y + 40}>
{i === 0 ? 'FLOOR 1 · BOOTHS A1–A8' : 'FLOOR 2 · BOOTHS B1–B8'}
            </text>
          </g>
        ))}

        <line className="hr-aisle" x1="36" y1="215" x2="404" y2="215" />
        <line className="hr-aisle" x1="456" y1="215" x2="764" y2="215" />
        <line className="hr-aisle" x1="430" y1="52" x2="430" y2="372" />

        {/* service strips */}
        <g>
          <rect className="hr-stage" x="36" y="342" width="368" height="22" rx="6" />
          <text className="hr-stage-t" x="220" y="357" textAnchor="middle">REGISTRATION · LOUNGE</text>
          <rect className="hr-stage" x="456" y="342" width="308" height="22" rx="6" />
          <text className="hr-stage-t" x="610" y="357" textAnchor="middle">KEYNOTE STAGE</text>
        </g>

        {/* entrances */}
        {[130, 600].map((x) => (
          <g key={x} className="hr-door">
            <path d={`M${x - 14} 372 L${x} 386 L${x + 14} 372`} />
            <text x={x} y="404" textAnchor="middle">ENTRANCE</text>
          </g>
        ))}

        {placed.map((b) => {
          const status = b.status.toLowerCase();
          const pending = pendingBoothIds.includes(b.id);
          return (
            <g
              key={b.id}
              className={`hr-booth is-${status} hr-flash ${picked?.id === b.id ? 'is-picked' : ''}`}
              role="button"
              tabIndex={0}
              aria-label={`Booth ${b.id}, ${b.status}`}
              onKeyDown={(e) => (e.key === 'Enter' || e.key === ' ') && (e.preventDefault(), setPickedId(b.id))}
              style={{ '--bx': b.x }}
              onMouseEnter={() => setHover(b)}
              onMouseLeave={() => setHover(null)}
              onClick={(e) => { setPickedId(b.id); onOpen?.(e); }}
            >
              <rect className="b" x={b.x} y={b.y} width={b.w} height={b.h} rx="7" />
              <text className="hr-id" x={b.x + 9} y={b.y + 20}>{b.id}</text>
              <text className="hr-sz" x={b.x + 9} y={b.y + b.h - 10}>{b.size.split(' ')[0]}</text>
              {pending && !reduce && (
                <rect className="hr-ping" x={b.x - 3} y={b.y - 3} width={b.w + 6} height={b.h + 6} rx="9" />
              )}
            </g>
          );
        })}

        {!reduce && (
          <>
            <g className="hr-scan" aria-hidden="true">
              <rect x="-110" y="30" width="110" height="348" fill="url(#hrScan)" />
              <rect x="0" y="30" width="2" height="348" fill="var(--p-accent)" />
            </g>
            {DOTS.map((d, i) => (
              <circle key={i} r="3.2" className="hr-dot">
                <animateMotion dur={`${d.d}s`} begin={`${d.b}s`} repeatCount="indefinite" path={d.p} />
              </circle>
            ))}
          </>
        )}
      </svg>
      </div>

      <div className="hr-zones">
        {zones.map((z, i) => (
          <div key={z.name} className="hr-zone">
            <div className="hr-zone-top">
              <span>{z.name}</span>
              <b>{z.booked}/{z.total}</b>
            </div>
            <div className="hr-zone-bar"><i style={{ '--w': `${(z.booked / z.total) * 100}%`, animationDelay: `${0.6 + i * 0.1}s` }} /></div>
<small>{z.floor ? `${z.floor} · ` : ''}{z.hall}</small>
          </div>
        ))}
      </div>

      <div className="hr-info">
        {info ? (
          <>
            <b>{info.id}</b>
            <span>{info.floor ? `${info.floor} · ` : ''}{info.zone} · {info.size}</span>
            <span className={`hr-st is-${info.status.toLowerCase()}`}>{info.status}</span>
            <em>{info.exhibitorName || info.price}</em>
          </>
        ) : (
          <span>Hover a booth to inspect it, click to open its 3D view. Pulsing outlines are booths with an exhibition waiting for approval.</span>
        )}
      </div>

      {picked && (
        <div className="hr-inspect">
          <AnimatePresence mode="wait">
            <motion.div
              key={picked.id}
              className="hi-3d"
              initial={{ opacity: 0, rotateY: -30, scale: 0.92 }}
              animate={{ opacity: 1, rotateY: 0, scale: 1 }}
              exit={{ opacity: 0, rotateY: 30, scale: 0.94 }}
              transition={{ duration: 0.35, ease: [0.2, 0.7, 0.2, 1] }}
            >
              <BoothModel boothId={picked.id} size={picked.size} status={picked.status} />
            </motion.div>
          </AnimatePresence>
          <AnimatePresence mode="wait">
            <motion.div
              key={picked.id + 'b'}
              className="hi-body"
              initial={{ opacity: 0, x: 18 }}
              animate={{ opacity: 1, x: 0 }}
              exit={{ opacity: 0, x: -12 }}
              transition={{ duration: 0.25 }}
            >
              <div className="portal-label">Booth inspector</div>
              <h3>{picked.id}</h3>
              <span className={`hr-st is-${picked.status.toLowerCase()}`}>{picked.status}</span>
              <dl>
                <dt>Location</dt><dd>{picked.floor ? `${picked.floor} · ` : ''}{picked.hall}</dd>
                <dt>Zone</dt><dd>{picked.zone}</dd>
                <dt>Size</dt><dd>{picked.size}</dd>
                {picked.power && (<><dt>Power</dt><dd>{picked.power}</dd></>)}
                <dt>Price</dt><dd>{typeof picked.price === 'number' ? `$${picked.price.toLocaleString()}` : picked.price}</dd>
                <dt>Exhibitor</dt><dd>{picked.exhibitorName || 'Not assigned'}</dd>
                {pendingBoothIds.includes(picked.id) && (<><dt>Request</dt><dd>Exhibition awaiting approval</dd></>)}
              </dl>
            </motion.div>
          </AnimatePresence>
        </div>
      )}
    </section>
  );
}