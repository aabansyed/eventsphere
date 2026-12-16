import { Search, X } from 'lucide-react';
import { useEffect } from 'react';
import { useTheme } from '../../context/ThemeContext';

/** Page ke upar search bar. */
export function SearchBar({ value, onChange, placeholder = 'Search…' }) {
  const { theme } = useTheme();
  return (
    <div className="relative w-full sm:w-72">
      <Search className="w-3.5 h-3.5 absolute left-3 top-1/2 -translate-y-1/2 text-zinc-500" />
      <input
        type="text"
        value={value}
        onChange={(e) => onChange(e.target.value)}
        placeholder={placeholder}
        className={`w-full pl-9 pr-3 py-2 rounded-full text-xs border ${theme.inputClass}`}
      />
    </div>
  );
}

/** All / Pending / Approved / Rejected jaise filter buttons (har button par count). */
export function FilterTabs({ options, value, onChange, counts = {} }) {
  const { theme } = useTheme();
  return (
    <div className="flex flex-wrap gap-2">
      {options.map((opt) => (
        <button
          key={opt}
          type="button"
          onClick={() => onChange(opt)}
          className={`px-3.5 py-1.5 rounded-full text-xs border cursor-pointer ${
            value === opt ? theme.sidebarActiveClass : 'border-white/10 text-zinc-400 hover:text-white'
          }`}
        >
          {opt}
          {counts[opt] !== undefined && <span className="ml-1.5 opacity-70">{counts[opt]}</span>}
        </button>
      ))}
    </div>
  );
}

/** Table ke action buttons (icon + label). tone: neutral | ok | danger | warn */
export function ActionBtn({ icon: Icon, label, onClick, tone = 'neutral', href, disabled = false }) {
  const tones = {
    neutral: 'border-white/15 text-zinc-300 hover:bg-white/10',
    ok: 'bg-emerald-500/15 border-emerald-500/35 text-emerald-200 hover:bg-emerald-500/25',
    danger: 'bg-rose-500/15 border-rose-500/35 text-rose-200 hover:bg-rose-500/25',
    warn: 'bg-amber-500/15 border-amber-500/35 text-amber-200 hover:bg-amber-500/25',
  };
  const cls = `inline-flex items-center gap-1 px-2.5 py-1.5 rounded-lg border text-[11px] font-medium cursor-pointer disabled:opacity-40 disabled:cursor-not-allowed ${tones[tone]}`;
  if (href) {
    return (
      <a href={href} target="_blank" rel="noopener noreferrer" className={cls} title={label}>
        <Icon className="w-3.5 h-3.5" /> {label}
      </a>
    );
  }
  return (
    <button type="button" onClick={onClick} disabled={disabled} className={cls} title={label}>
      <Icon className="w-3.5 h-3.5" /> {label}
    </button>
  );
}

/** Detail popup. Escape ya bahar click se band hota hai. */
export function DetailModal({ open, title, subtitle, onClose, children, footer }) {
  const { theme } = useTheme();

  useEffect(() => {
    if (!open) return undefined;
    const onKey = (e) => e.key === 'Escape' && onClose();
    window.addEventListener('keydown', onKey);
    return () => window.removeEventListener('keydown', onKey);
  }, [open, onClose]);

  if (!open) return null;
  return (
    <div className="fixed inset-0 z-[70] flex items-center justify-center p-4 bg-black/70" onClick={onClose}>
      <div
        role="dialog"
        aria-modal="true"
        onClick={(e) => e.stopPropagation()}
        className={`w-full max-w-xl max-h-[88vh] overflow-y-auto rounded-2xl border p-6 space-y-4 ${theme.cardClass}`}
      >
        <div className="flex items-start justify-between gap-4">
          <div className="min-w-0">
            <h3 className="text-lg font-bold text-white break-words">{title}</h3>
            {subtitle && <p className="text-xs text-zinc-400 mt-0.5 break-words">{subtitle}</p>}
          </div>
          <button type="button" onClick={onClose} className="p-1.5 rounded-lg hover:bg-white/10 text-zinc-300 cursor-pointer" aria-label="Close">
            <X className="w-4 h-4" />
          </button>
        </div>
        {children}
        {footer && <div className="flex flex-wrap gap-2 pt-2 border-t border-white/10">{footer}</div>}
      </div>
    </div>
  );
}

/** Detail popup ki "Label: value" grid. */
export function DetailGrid({ rows }) {
  return (
    <dl className="grid grid-cols-1 sm:grid-cols-2 gap-x-6 gap-y-3 text-xs">
      {rows
        .filter(([, v]) => v !== undefined && v !== null && v !== '')
        .map(([k, v]) => (
          <div key={k} className="min-w-0">
            <dt className="text-[10px] uppercase tracking-wider text-zinc-500">{k}</dt>
            <dd className="text-zinc-100 mt-0.5 break-words">{v}</dd>
          </div>
        ))}
    </dl>
  );
}

export function EmptyRow({ colSpan, text }) {
  return (
    <tr>
      <td colSpan={colSpan} className="py-10 text-center text-xs text-zinc-500">
        {text}
      </td>
    </tr>
  );
}

export const matches = (query, ...fields) => {
  const q = query.trim().toLowerCase();
  if (!q) return true;
  return fields.some((f) => String(f || '').toLowerCase().includes(q));
};