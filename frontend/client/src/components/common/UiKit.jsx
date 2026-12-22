import { Search, X } from 'lucide-react';
import { useEffect } from 'react';
import { useTheme } from '../../context/ThemeContext';

/** Page ka title + (optional) right side actions */
export function PageHeader({ title, subtitle, children }) {
  const { theme } = useTheme();
  return (
    <div className="flex flex-wrap items-start justify-between gap-4">
      <div>
        <h2 className="text-xl font-bold text-white">{title}</h2>
        {subtitle && <p className={`text-sm mt-1 ${theme.textMutedClass}`}>{subtitle}</p>}
      </div>
      {children}
    </div>
  );
}

export function SearchBox({ value, onChange, placeholder = 'Search…' }) {
  const { theme } = useTheme();
  return (
    <div className="relative w-full sm:w-72">
      <Search className="w-4 h-4 text-zinc-500 absolute left-3.5 top-1/2 -translate-y-1/2" />
      <input
        type="search"
        value={value}
        onChange={(e) => onChange(e.target.value)}
        placeholder={placeholder}
        aria-label={placeholder}
        className={`w-full pl-10 pr-4 py-2.5 rounded-xl text-sm border ${theme.inputClass}`}
      />
    </div>
  );
}

/** All / Pending / Approved ... chips with counts */
export function FilterTabs({ options, value, onChange, counts = {} }) {
  const { theme } = useTheme();
  return (
    <div className="flex flex-wrap gap-2" role="tablist">
      {options.map((o) => {
        const active = value === o;
        return (
          <button
            key={o}
            type="button"
            role="tab"
            aria-selected={active}
            onClick={() => onChange(o)}
            className={`px-3.5 py-1.5 rounded-full text-xs font-semibold border cursor-pointer transition ${
              active ? theme.primaryBtnClass : 'border-white/15 text-zinc-300 hover:text-white hover:border-white/30'
            }`}
          >
            {o}
            {counts[o] !== undefined && <span className="ml-1.5 opacity-70">{counts[o]}</span>}
          </button>
        );
      })}
    </div>
  );
}

const TONES = {
  ok: 'bg-emerald-500/15 border-emerald-500/35 text-emerald-200',
  no: 'bg-rose-500/15 border-rose-500/35 text-rose-200',
  info: 'bg-sky-500/15 border-sky-500/35 text-sky-200',
  neutral: 'bg-white/5 border-white/15 text-zinc-200',
};

/** Table row ka chhota action button (icon + text) */
export function ActionButton({ icon: Icon, label, tone = 'neutral', onClick, disabled, href, title }) {
  const cls = `inline-flex items-center gap-1 px-2.5 py-1.5 rounded-lg border text-[11px] font-medium whitespace-nowrap cursor-pointer disabled:opacity-40 disabled:cursor-not-allowed ${TONES[tone]}`;
  const content = (
    <>
      {Icon && <Icon className="w-3.5 h-3.5" />} {label}
    </>
  );
  if (href) {
    return (
      <a href={href} target="_blank" rel="noreferrer" title={title || label} className={cls}>
        {content}
      </a>
    );
  }
  return (
    <button type="button" onClick={onClick} disabled={disabled} title={title || label} className={cls}>
      {content}
    </button>
  );
}

export function Card({ children, className = '' }) {
  const { theme } = useTheme();
  return <div className={`rounded-2xl border p-5 sm:p-6 ${theme.cardClass} ${className}`}>{children}</div>;
}

export function EmptyState({ children }) {
  const { theme } = useTheme();
  return <p className={`text-sm py-8 text-center ${theme.textMutedClass}`}>{children}</p>;
}

/** Key/value list for "View details" */
export function DetailList({ rows }) {
  return (
    <dl className="grid grid-cols-1 sm:grid-cols-2 gap-x-6 gap-y-3 text-sm">
      {rows
        .filter(([, v]) => v !== undefined && v !== null && v !== '')
        .map(([k, v]) => (
          <div key={k} className="min-w-0">
            <dt className="text-[10px] uppercase tracking-[0.18em] text-zinc-500">{k}</dt>
            <dd className="text-white break-words mt-0.5">{v}</dd>
          </div>
        ))}
    </dl>
  );
}

export function Modal({ title, onClose, children, footer }) {
  const { theme } = useTheme();
  useEffect(() => {
    const onKey = (e) => e.key === 'Escape' && onClose();
    window.addEventListener('keydown', onKey);
    const prev = document.body.style.overflow;
    document.body.style.overflow = 'hidden';
    return () => {
      window.removeEventListener('keydown', onKey);
      document.body.style.overflow = prev;
    };
  }, [onClose]);

  return (
    <div
      className="fixed inset-0 z-[80] flex items-start sm:items-center justify-center overflow-y-auto bg-black/70 backdrop-blur-sm p-4"
      onMouseDown={(e) => e.target === e.currentTarget && onClose()}
      role="dialog"
      aria-modal="true"
      aria-label={title}
    >
      <div className={`w-full max-w-2xl my-auto rounded-2xl border p-6 sm:p-7 space-y-5 ${theme.cardClass}`}>
        <div className="flex items-start justify-between gap-4 border-b border-white/10 pb-4">
          <h3 className="text-lg font-bold text-white">{title}</h3>
          <button type="button" onClick={onClose} aria-label="Close" className="p-2 rounded-lg text-zinc-400 hover:text-white hover:bg-white/10 cursor-pointer">
            <X className="w-4 h-4" />
          </button>
        </div>
        {children}
        {footer && <div className="flex flex-wrap justify-end gap-2 pt-4 border-t border-white/10">{footer}</div>}
      </div>
    </div>
  );
}

export const confirmDelete = (what) => window.confirm(`Delete ${what}? This cannot be undone.`);

export const fmtDateTime = (v) => (v ? new Date(v).toLocaleString('en-US', { month: 'short', day: '2-digit', year: 'numeric', hour: 'numeric', minute: '2-digit' }) : '');

export const useFilter = (global, local) => (local.trim() || global || '').trim().toLowerCase();
