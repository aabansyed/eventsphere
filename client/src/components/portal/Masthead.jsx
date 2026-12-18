import { useRef } from 'react';
import { useNow } from './fx';
import HeroBackdrop from './HeroBackdrop';
import PortalOrb from './PortalOrb';

// Waqt ke hisaab se greeting (viewer ki apni ghari)
const greet = (h) => {
  if (h >= 5 && h < 12) return 'Good morning,';
  if (h >= 12 && h < 17) return 'Good afternoon,';
  if (h >= 17 && h < 21) return 'Good to see you this evening,';
  return 'Hey, active in the night?';
};

/** Editorial masthead: letter-by-letter greeting, live clock, scrolling ticker tape. */
export default function Masthead({ name, role, marquee }) {
  const now = useNow(1000);
  const ref = useRef(null);
  const h = now.getHours();
  const pad = (n) => String(n).padStart(2, '0');
  const date = now.toLocaleDateString('en-GB', {
    weekday: 'long',
    day: 'numeric',
    month: 'long',
    year: 'numeric',
  });
  const greeting = greet(h);
  let charIndex = 0;
  const tape = [...marquee, ...marquee];

  return (
    <header ref={ref} className="portal-masthead">
      <PortalOrb />
      <HeroBackdrop anchorRef={ref} />
      <div className="flex flex-wrap items-end justify-between gap-x-8 gap-y-5">
        <div className="min-w-0">
          <div className="portal-label flex items-center gap-3">
            <span className="portal-rule" />
            {role} · {date}
          </div>
          <h1 className={`portal-greeting font-display ${greeting.length > 18 ? 'is-long' : ''}`}>
            <span className="block" aria-label={greeting}>
              {greeting.split(' ').map((word, w) => (
                <span key={`${greeting}-${w}`} className="pg-word" aria-hidden="true">
                  {[...word].map((c, i) => (
                    <span key={i} className="pg-char" style={{ animationDelay: `${0.3 + charIndex++ * 0.03}s` }}>
                      {c}
                    </span>
                  ))}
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