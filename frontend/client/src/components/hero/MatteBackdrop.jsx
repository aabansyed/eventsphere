import { useTheme } from '../../context/ThemeContext';
import { resolveImage } from '../../config/themeImages';
import './matte.css';

/** Hero ka flat matte stage: seedha rang, bada nara hua disc aur halki grid. Photo ya glow nahi. */
export default function MatteBackdrop({ photo = false }) {
  const { theme, themeId } = useTheme();
  return (
    <div
      className="pointer-events-none absolute inset-0 select-none overflow-hidden transition-colors duration-700"
      style={{ background: theme.bgHex }}
    >
      {/* Photo + halki animations (sirf photo=true par, yani home hero) */}
      {photo && (
        <div className="matte-photo" aria-hidden="true">
          <img src={resolveImage('/images/hero-auditorium.jpg', themeId)} alt="" decoding="async" />
          <span className="matte-sweep" style={{ '--c': theme.accentHex }} />
          <span className="matte-orb matte-orb-a" style={{ '--c': theme.accentHex }} />
          <span className="matte-orb matte-orb-b" style={{ '--c': theme.accentHex }} />
          {Array.from({ length: 14 }, (_, i) => (
            <i key={i} className="matte-dust" style={{ '--x': `${(i * 37) % 100}%`, '--d': `${9 + (i % 5) * 2.5}s`, '--w': `${-i * 1.7}s`, '--c': theme.accentHex }} />
          ))}
          <div className="matte-shade" style={{ '--bg': theme.bgHex }} />
        </div>
      )}
      {/* bada flat disc (stage) */}
      <div
        className="absolute -right-[12%] top-1/2 h-[78vw] max-h-[980px] w-[78vw] max-w-[980px] -translate-y-1/2 rounded-full transition-colors duration-700"
        style={{ background: photo ? `${theme.surfaceHex}cc` : theme.surfaceHex }}
      />
      <div
        className="absolute -right-[4%] top-1/2 h-[56vw] max-h-[700px] w-[56vw] max-w-[700px] -translate-y-1/2 rounded-full border transition-colors duration-700"
        style={{ borderColor: `${theme.accentHex}22` }}
      />
      {/* halki grid, kinaron par fade */}
      <div
        className="absolute inset-0 opacity-[0.55]"
        style={{
          backgroundImage:
            'linear-gradient(rgba(255,255,255,0.035) 1px, transparent 1px), linear-gradient(90deg, rgba(255,255,255,0.035) 1px, transparent 1px)',
          backgroundSize: '72px 72px',
          maskImage: 'radial-gradient(ellipse at 70% 50%, black 20%, transparent 72%)',
          WebkitMaskImage: 'radial-gradient(ellipse at 70% 50%, black 20%, transparent 72%)',
        }}
      />
      {/* neeche section se jodne wala fade */}
      <div
        className="absolute inset-x-0 bottom-0 h-40 transition-colors duration-700"
        style={{ background: `linear-gradient(to top, ${theme.bgHex}, transparent)` }}
      />
    </div>
  );
}