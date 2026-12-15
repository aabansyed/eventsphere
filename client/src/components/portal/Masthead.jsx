import { useNow } from './fx';

const greet = (h) => (h < 12 ? 'Good morning' : h < 18 ? 'Good afternoon' : 'Good evening');

/** Editorial masthead: letter-by-letter greeting, live clock, scrolling ticker tape. */
export default function Masthead({ name, role, marquee }) {
  const now = useNow(1000);
  const h = now.getHours();
  const pad = (n) => String(n).padStart(2, '0');
  const date = now.toLocaleDateString('en-GB', {
    weekday: 'long',
    day: 'numeric',
    month: 'long',
    year: 'numeric',
  });
  const word = `${greet(h)},`;
  const tape = [...marquee, ...marquee];

  return (
    <header className="portal-masthead">
      <div className="flex flex-wrap items-end justify-between gap-x-8 gap-y-5">
        <div className="min-w-0">
          <div className="portal-label flex items-center gap-3">
            <span className="portal-rule" />
            {role} · {date}
          </div>
          <h1 className="portal-greeting font-display">
            <span className="block" aria-label={word}>
              {[...word].map((c, i) => (
                <span key={`${word}-${i}`} className="pg-char" style={{ animationDelay: `${0.3 + i * 0.035}s` }}>
                  {c === ' ' ? '\u00A0' : c}
                </span>
              ))}
            </span>
            <em className="block pg-name">
              {name}
              <span className="pg-dot">.</span>
            </em>
          </h1>
        </div>

        <div className="portal-clock" role="timer" aria-label="Local time">
          <span>{pad(h)}</span>
          <i>:</i>
          <span>{pad(now.getMinutes())}</span>
          <i className="pc-sec">:</i>
          <span className="pc-sec">{pad(now.getSeconds())}</span>
        </div>
      </div>

      <div className="portal-marquee" aria-hidden="true">
        <div className="pm-track">
          {tape.map((t, i) => (
            <span key={i}>
              {t}
              <b>◆</b>
            </span>
          ))}
        </div>
      </div>
    </header>
  );
}