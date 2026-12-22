import { motion } from 'framer-motion';
import { useTheme } from '../../context/ThemeContext';

/** Pills ki jagah saaf underline tabs (sarakti hui line ke saath). */
export function UnderlineTabs({ tabs, value, onChange, id }) {
  const { themeId } = useTheme();
  const line = themeId === 'midnightLuxe' ? 'bg-[#D4AF37]' : 'bg-[#42D6C5]';
  return (
    <div role="tablist" className="flex flex-wrap gap-x-9 gap-y-2">
      {tabs.map((t) => {
        const active = t.id === value;
        return (
          <button
            key={t.id}
            type="button"
            role="tab"
            aria-selected={active}
            onClick={() => onChange(t.id)}
            className={`relative cursor-pointer pb-4 text-sm font-medium transition sm:text-[15px] ${
              active ? 'text-white' : 'text-zinc-500 hover:text-zinc-200'
            }`}
          >
            {t.label}
            {t.count != null && <sup className="ml-1.5 text-[10px] text-zinc-500">{t.count}</sup>}
            {active && (
              <motion.span
                layoutId={`tab-${id}`}
                transition={{ type: 'spring', stiffness: 380, damping: 32 }}
                className={`absolute inset-x-0 -bottom-px h-[2px] ${line}`}
              />
            )}
          </button>
        );
      })}
    </div>
  );
}

/** Chhote text filters: active option ke aage ek chhota dot. */
export function TextFilters({ options, value, onChange, label }) {
  const { themeId } = useTheme();
  const dot = themeId === 'midnightLuxe' ? 'bg-[#D4AF37]' : 'bg-[#42D6C5]';
  return (
    <div className="flex flex-wrap items-center gap-x-6 gap-y-2" role="group" aria-label={label}>
      {options.map((o) => {
        const active = o === value;
        return (
          <button
            key={o}
            type="button"
            onClick={() => onChange(o)}
            aria-pressed={active}
            className={`flex cursor-pointer items-center gap-2 text-[11px] font-medium uppercase tracking-[0.18em] transition ${
              active ? 'text-white' : 'text-zinc-500 hover:text-zinc-200'
            }`}
          >
            <span className={`h-1.5 w-1.5 rounded-full transition ${active ? dot : 'bg-transparent'}`} />
            {o}
          </button>
        );
      })}
    </div>
  );
}