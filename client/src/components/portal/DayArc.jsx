import { useNow } from './fx';

// `at` = decimal hour. Sample running order; swap for real sessions later.
const DAY = [
  { at: 9, name: 'Doors open' },
  { at: 10.5, name: 'Opening keynote' },
  { at: 12.5, name: 'Networking lunch' },
  { at: 14, name: 'Industry panels' },
  { at: 17.5, name: 'Doors close' },
];
const START = 8;
const END = 18;
const R = 120;
const ARC = Math.PI * R;

const pt = (f) => [150 - R * Math.cos(f * Math.PI), 150 - R * Math.sin(f * Math.PI)];

export default function DayArc() {
  const now = useNow(1000);
  const hr = now.getHours() + now.getMinutes() / 60 + now.getSeconds() / 3600;
  const f = Math.max(0, Math.min(1, (hr - START) / (END - START)));
  const live = hr >= START && hr <= END;
  const next = DAY.find((s) => s.at > hr);
  const mins = next ? Math.round((next.at - hr) * 60) : 0;
  const eta = mins >= 60 ? `${Math.floor(mins / 60)}h ${mins % 60}m` : `${mins}m`;
  const hh = String(now.getHours()).padStart(2, '0');
  const mm = String(now.getMinutes()).padStart(2, '0');

  return (
    <section className="portal-card arc-card">
      <div className="portal-label">Day dial</div>
      <h2 className="portal-h2">The day so far</h2>
      <svg viewBox="0 0 300 178" className="arc-svg" role="img" aria-label="Progress of the show day">
        <path d="M30 150 A120 120 0 0 1 270 150" className="arc-track" />
        <path
          d="M30 150 A120 120 0 0 1 270 150"
          className="arc-prog"
          style={{ '--len': ARC, '--off': ARC * (1 - f) }}
        />
        {DAY.map((s) => {
          const [x, y] = pt((s.at - START) / (END - START));
          return <circle key={s.at} cx={x} cy={y} r="3.4" className={`arc-tick ${s.at <= hr ? 'is-past' : ''}`}><title>{s.name}</title></circle>;
        })}
        <g className="arc-needle" style={{ '--rot': `${-90 + f * 180}deg` }}>
          <line x1="150" y1="150" x2="150" y2="44" />
          <circle cx="150" cy="40" r="4.5" />
        </g>
        <circle cx="150" cy="150" r="6" className="arc-hub" />
        <text x="30" y="170" className="arc-end" textAnchor="middle">08</text>
        <text x="270" y="170" className="arc-end" textAnchor="middle">18</text>
      </svg>
      <div className="arc-read">
        <div className="portal-num arc-time">{hh}:{mm}</div>
        <div className="arc-next">
          {!live ? (hr < START ? 'Show day starts at 08:00' : 'Show day complete') : next ? <><b>{next.name}</b> in {eta}</> : 'Wrapping up'}
        </div>
      </div>
    </section>
  );
}