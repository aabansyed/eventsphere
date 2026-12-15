import { AnimatePresence, motion } from 'framer-motion';
import { ArrowUpRight, CornerDownLeft, Search } from 'lucide-react';
import { useEffect, useMemo, useRef, useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { FEATURES } from '../../config/featuresData';
import { useAppState } from '../../context/AppStateContext';
import { useTheme } from '../../context/ThemeContext';

const PAGES = [
  { label: 'Home', hint: 'Page', to: '/' },
  { label: 'Events & expos', hint: 'Page', to: '/events' },
  { label: 'Interactive floor plan', hint: 'Events', to: '/events#floor-plan' },
  { label: 'Schedule & workshops', hint: 'Events', to: '/events#schedule' },
  { label: 'Exhibitor directory', hint: 'Page', to: '/exhibitors' },
  { label: 'About EventSphere', hint: 'Page', to: '/about' },
  { label: 'Features', hint: 'Page', to: '/features' },
  { label: 'Virtual venue tour', hint: 'Page', to: '/tour' },
  { label: 'Contact', hint: 'Page', to: '/contact' },
  { label: 'Sign in', hint: 'Account', to: '/signin' },
  { label: 'Create an account', hint: 'Account', to: '/get-started' },
];

/** Ctrl/Cmd + K se khulne wala search: pages, events, exhibitors aur features ek jagah. */
export default function SearchPalette({ open, onClose }) {
  const navigate = useNavigate();
  const { expos, exhibitors } = useAppState();
  const { themeId } = useTheme();
  const isLuxe = themeId === 'midnightLuxe';
  const [q, setQ] = useState('');
  const [cursor, setCursor] = useState(0);
  const inputRef = useRef(null);

  useEffect(() => {
    if (!open) return;
    setQ('');
    setCursor(0);
    const t = setTimeout(() => inputRef.current?.focus(), 60);
    document.documentElement.style.overflow = 'hidden';
    return () => {
      clearTimeout(t);
      document.documentElement.style.overflow = '';
    };
  }, [open]);

  const groups = useMemo(() => {
    const term = q.trim().toLowerCase();
    const match = (...fields) => !term || fields.some((f) => String(f || '').toLowerCase().includes(term));
    const limit = term ? 5 : 4;
    return [
      { title: 'Pages', items: PAGES.filter((p) => match(p.label, p.hint)).slice(0, term ? 6 : 6) },
      {
        title: 'Events',
        items: expos
          .filter((e) => match(e.title, e.city, e.category))
          .map((e) => ({ label: e.title, hint: `${e.city} · ${e.date}`, to: `/events/${e.id}` }))
          .slice(0, limit),
      },
      {
        title: 'Exhibitors',
        items: exhibitors
          .filter((e) => match(e.name, e.tagline, e.boothId, e.category))
          .map((e) => ({ label: e.name, hint: `Booth ${e.boothId} · ${e.category}`, to: `/exhibitors?highlight=${e.id}` }))
          .slice(0, limit),
      },
      {
        title: 'Features',
        items: FEATURES.filter((f) => match(f.title, f.desc))
          .map((f) => ({ label: f.title, hint: 'Feature', to: `/features/${f.slug}` }))
          .slice(0, limit),
      },
    ].filter((g) => g.items.length > 0);
  }, [q, expos, exhibitors]);

  const flat = groups.flatMap((g) => g.items);

  useEffect(() => {
    document.getElementById(`sp-item-${cursor}`)?.scrollIntoView({ block: 'nearest' });
  }, [cursor]);

  const go = (item) => {
    if (!item) return;
    onClose();
    navigate(item.to);
  };

  const onKeyDown = (e) => {
    if (e.key === 'ArrowDown') {
      e.preventDefault();
      setCursor((c) => Math.min(c + 1, flat.length - 1));
    } else if (e.key === 'ArrowUp') {
      e.preventDefault();
      setCursor((c) => Math.max(c - 1, 0));
    } else if (e.key === 'Enter') {
      e.preventDefault();
      go(flat[cursor]);
    } else if (e.key === 'Escape') {
      onClose();
    }
  };

  const accentBar = isLuxe ? 'bg-[#D4AF37]' : 'bg-[#42D6C5]';
  let running = -1;

  return (
    <AnimatePresence>
      {open && (
        <motion.div
          initial={{ opacity: 0 }}
          animate={{ opacity: 1 }}
          exit={{ opacity: 0 }}
          transition={{ duration: 0.2 }}
          className="fixed inset-0 z-[9995] flex items-start justify-center bg-black/70 px-4 pt-[12vh] backdrop-blur-md"
          onMouseDown={(e) => e.target === e.currentTarget && onClose()}
        >
          <motion.div
            initial={{ opacity: 0, y: -16, scale: 0.97 }}
            animate={{ opacity: 1, y: 0, scale: 1 }}
            exit={{ opacity: 0, y: -16, scale: 0.97 }}
            transition={{ duration: 0.25, ease: [0.22, 1, 0.36, 1] }}
            role="dialog"
            aria-label="Search"
            className={`w-full max-w-xl overflow-hidden rounded-2xl border shadow-[0_30px_90px_rgba(0,0,0,0.65)] ${
              isLuxe ? 'border-white/10 bg-[#141414]' : 'border-[#477BFF]/25 bg-[#0F1A2E]'
            }`}
          >
            <div className="flex items-center gap-3 border-b border-white/10 px-5">
              <Search className="h-4 w-4 shrink-0 text-zinc-400" />
              <input
                ref={inputRef}
                value={q}
                onChange={(e) => {
                  setQ(e.target.value);
                  setCursor(0);
                }}
                onKeyDown={onKeyDown}
                placeholder="Search expos, exhibitors, features, pages…"
                style={{ boxShadow: 'none' }}
                className="h-14 flex-1 bg-transparent text-[15px] text-white outline-none placeholder:text-zinc-500"
              />
              <kbd className="rounded border border-white/15 px-1.5 py-0.5 text-[10px] text-zinc-400">Esc</kbd>
            </div>

            <div data-lenis-prevent className="max-h-[52vh] overflow-y-auto py-2">
              {flat.length === 0 ? (
                <p className="px-6 py-12 text-center text-sm text-zinc-500">
                  No results for &ldquo;{q}&rdquo;. Try an expo, a company or a feature name.
                </p>
              ) : (
                groups.map((g) => (
                  <div key={g.title} className="pb-2">
                    <p className="px-5 pb-1 pt-3 text-[10px] font-semibold uppercase tracking-[0.22em] text-zinc-500">
                      {g.title}
                    </p>
                    {g.items.map((item) => {
                      running += 1;
                      const idx = running;
                      const on = idx === cursor;
                      return (
                        <button
                          key={`${g.title}-${item.to}-${item.label}`}
                          id={`sp-item-${idx}`}
                          type="button"
                          onMouseEnter={() => setCursor(idx)}
                          onClick={() => go(item)}
                          className={`relative flex w-full cursor-pointer items-center justify-between gap-4 px-5 py-3 text-left transition ${
                            on ? 'bg-white/[0.06]' : ''
                          }`}
                        >
                          {on && <span className={`absolute inset-y-2 left-0 w-[2px] ${accentBar}`} />}
                          <span className="min-w-0">
                            <span className="block truncate text-sm font-medium text-white">{item.label}</span>
                            <span className="block truncate text-xs text-zinc-500">{item.hint}</span>
                          </span>
                          <ArrowUpRight className={`h-4 w-4 shrink-0 transition ${on ? 'text-white' : 'text-zinc-600'}`} />
                        </button>
                      );
                    })}
                  </div>
                ))
              )}
            </div>

            <div className="flex items-center justify-between border-t border-white/10 px-5 py-3 text-[11px] text-zinc-500">
              <span className="flex items-center gap-3">
                <span>
                  <kbd className="rounded border border-white/15 px-1">↑</kbd> <kbd className="rounded border border-white/15 px-1">↓</kbd> to move
                </span>
                <span className="inline-flex items-center gap-1">
                  <CornerDownLeft className="h-3 w-3" /> to open
                </span>
              </span>
              <span>EventSphere</span>
            </div>
          </motion.div>
        </motion.div>
      )}
    </AnimatePresence>
  );
}