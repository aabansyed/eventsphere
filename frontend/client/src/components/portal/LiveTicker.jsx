import { useEffect, useRef, useState } from 'react';
import { prefersReducedMotion, useNow } from './fx';

/** Simulated live feed: a new row slides in every few seconds from `pool`. */
export default function LiveTicker({ pool, title = 'Live feed', eyebrow = 'Activity', every = 3600, max = 6 }) {
  const now = useNow(1000);
  const idx = useRef(0);
  const uid = useRef(0);
  const make = (offsetSec = 0) => {
    const item = pool[idx.current % Math.max(pool.length, 1)] || { tone: 'info', title: 'Waiting for activity', meta: '' };
    idx.current += 1;
    uid.current += 1;
    return { ...item, id: uid.current, born: Date.now() - offsetSec * 1000 };
  };
  const [feed, setFeed] = useState(() => [make(95), make(48), make(21), make(6)].reverse());

  useEffect(() => {
    if (prefersReducedMotion()) return undefined;
    const t = setInterval(() => setFeed((f) => [make(0), ...f].slice(0, max)), every);
    return () => clearInterval(t);
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [every, max]);

  const ago = (born) => {
    const s = Math.max(0, Math.round((now.getTime() - born) / 1000));
    return s < 5 ? 'just now' : s < 60 ? `${s}s ago` : `${Math.floor(s / 60)}m ago`;
  };

  return (
    <section className="portal-card tk-card">
      <div className="tk-head">
        <div>
          <div className="portal-label">{eyebrow}</div>
          <h2 className="portal-h2">{title}</h2>
        </div>
        <span className="tk-live"><i className="portal-pulse" />LIVE</span>
      </div>
      <ul className="tk-list">
        {feed.map((it, i) => (
          <li key={it.id} className={`tk-item ${i === 0 ? 'is-new' : ''}`}>
            <i className={`tk-dot tone-${it.tone || 'info'}`} />
            <div className="min-w-0">
              <div className="tk-title">{it.title}</div>
              <div className="tk-meta">{it.meta}</div>
            </div>
            <time>{ago(it.born)}</time>
          </li>
        ))}
      </ul>
    </section>
  );
}