import { useMemo, useRef } from 'react';
import './auth.css';

const ROLE_INFO = {
  attendee: { chip: 'Attendee', zones: 'Halls A & B · Keynote' },
  exhibitor: { chip: 'Exhibitor', zones: 'Exhibitor floor · Load-in' },
  admin: { chip: 'Organizer', zones: 'All areas · Control room' },
};

function hashSeed(str) {
  let h = 2166136261;
  for (let i = 0; i < str.length; i += 1) {
    h ^= str.charCodeAt(i);
    h = Math.imul(h, 16777619);
  }
  return h >>> 0;
}

/** Deterministic QR-style pattern from the email, so the pass visibly "belongs" to the person typing. */
function QrArt({ seed }) {
  const N = 21;
  const cells = useMemo(() => {
    let h = hashSeed(seed || 'eventsphere');
    const rnd = () => {
      h ^= h << 13; h ^= h >>> 17; h ^= h << 5;
      return (h >>> 0) / 4294967296;
    };
    const out = [];
    for (let y = 0; y < N; y += 1) {
      for (let x = 0; x < N; x += 1) {
        const inFinder = (x < 8 && y < 8) || (x > N - 9 && y < 8) || (x < 8 && y > N - 9);
        if (!inFinder && rnd() > 0.52) out.push([x, y]);
      }
    }
    return out;
  }, [seed]);
  const finder = (x, y) => (
    <g key={`${x}-${y}`}>
      <rect x={x} y={y} width="7" height="7" fill="#111" />
      <rect x={x + 1} y={y + 1} width="5" height="5" fill="#fff" />
      <rect x={x + 2} y={y + 2} width="3" height="3" fill="#111" />
    </g>
  );
  return (
    <svg viewBox={`0 0 ${N} ${N}`} className="pass-qr" shapeRendering="crispEdges" aria-hidden="true">
      {cells.map(([x, y]) => <rect key={`${x}.${y}`} x={x} y={y} width="1" height="1" fill="#111" />)}
      {finder(0, 0)}{finder(N - 7, 0)}{finder(0, N - 7)}
    </svg>
  );
}

export default function PassCard({ name, email, role = 'attendee', company }) {
  const ref = useRef(null);
  const info = ROLE_INFO[role] || ROLE_INFO.attendee;
  const id = `ES-26-${hashSeed(email || 'guest').toString(36).toUpperCase().padStart(6, '0').slice(0, 6)}`;

  const onMove = (e) => {
    const el = ref.current;
    if (!el) return;
    const r = el.getBoundingClientRect();
    const px = (e.clientX - r.left) / r.width;
    const py = (e.clientY - r.top) / r.height;
    el.style.setProperty('--ry', `${(px - 0.5) * 16}deg`);
    el.style.setProperty('--rx', `${(0.5 - py) * 12}deg`);
    el.style.setProperty('--gx', `${px * 100}%`);
    el.style.setProperty('--gy', `${py * 100}%`);
  };
  const onLeave = () => {
    const el = ref.current;
    if (!el) return;
    ['--rx', '--ry'].forEach((k) => el.style.setProperty(k, '0deg'));
  };

  return (
    <div className="pass-float" onPointerMove={onMove} onPointerLeave={onLeave}>
      <div className="pass" ref={ref}>
        <div className="pass-slot" />
        <div className="pass-top">
          <div className="pass-brand"><span>Event<b>Sphere</b></span></div>
          <span className="pass-chip">{info.chip}</span>
        </div>
        <div className={`pass-name ${name ? '' : 'is-empty'}`}>{name || 'Your name here'}</div>
        <div className="pass-sub">{company ? `${company} · ` : ''}{email || 'you@company.com'}</div>
        <div className="pass-foil" />
        <div className="pass-body">
          <QrArt seed={email || name} />
          <div className="pass-meta">
            <div><span>Pass ID</span><b>{id}</b></div>
            <div><span>Access</span><b>{info.zones}</b></div>
            <div><span>Valid</span><b>2026 season</b></div>
          </div>
        </div>
      </div>
    </div>
  );
}