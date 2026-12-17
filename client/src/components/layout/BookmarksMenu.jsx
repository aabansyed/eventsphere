import { AnimatePresence, motion } from 'framer-motion';
import { Bookmark, Trash2 } from 'lucide-react';
import { useEffect, useRef, useState } from 'react';
import { Link } from 'react-router-dom';
import { useAppState } from '../../context/AppStateContext';
import { useTheme } from '../../context/ThemeContext';

/** Header ka bookmark button: saved events ki list. */
export default function BookmarksMenu() {
  const { themeId } = useTheme();
  const { expos, bookmarkedExpoIds, registeredExpoIds, toggleBookmarkExpo } = useAppState();
  const [open, setOpen] = useState(false);
  const wrapRef = useRef(null);
  const isLuxe = themeId === 'midnightLuxe';
  const registered = expos.filter((e) => registeredExpoIds.includes(e.id));
  const saved = expos.filter((e) => bookmarkedExpoIds.includes(e.id) && !registeredExpoIds.includes(e.id));
  const total = registered.length + saved.length;
  const groups = [
    { title: 'Registered', items: registered, removable: false },
    { title: 'Saved', items: saved, removable: true },
  ].filter((g) => g.items.length > 0);

  // Bahar click ya Esc par band
  useEffect(() => {
    if (!open) return;
    const onDown = (e) => {
      if (wrapRef.current && !wrapRef.current.contains(e.target)) setOpen(false);
    };
    const onKey = (e) => e.key === 'Escape' && setOpen(false);
    document.addEventListener('pointerdown', onDown);
    document.addEventListener('keydown', onKey);
    return () => {
      document.removeEventListener('pointerdown', onDown);
      document.removeEventListener('keydown', onKey);
    };
  }, [open]);

  return (
    <div ref={wrapRef} className="relative">
      <button
        type="button"
        onClick={() => setOpen((o) => !o)}
        aria-label="Bookmarked events"
        aria-expanded={open}
        title="Bookmarked events"
        className="relative flex h-9 w-9 shrink-0 sm:h-10 sm:w-10 cursor-pointer items-center justify-center rounded-full border border-white/15 bg-white/[0.04] text-white/85 transition hover:bg-white/[0.09]"
      >
        <Bookmark className="h-[16px] w-[16px]" />
        {total > 0 && (
          <span
            className={`absolute -right-1 -top-1 flex h-[18px] min-w-[18px] items-center justify-center rounded-full px-1 text-[10px] font-bold text-[#0b0b0d] ${
              isLuxe ? 'bg-[#D4AF37]' : 'bg-[#42D6C5]'
            }`}
          >
            {total}
          </span>
        )}
      </button>

      <AnimatePresence>
        {open && (
          <motion.div
            initial={{ opacity: 0, y: -8, scale: 0.97 }}
            animate={{ opacity: 1, y: 0, scale: 1 }}
            exit={{ opacity: 0, y: -8, scale: 0.97 }}
            transition={{ duration: 0.2 }}
            className={`fixed inset-x-4 top-[76px] z-50 overflow-hidden rounded-2xl border shadow-[0_24px_70px_rgba(0,0,0,0.6)] backdrop-blur-2xl sm:absolute sm:inset-x-auto sm:right-0 sm:top-auto sm:mt-3 sm:w-[360px] ${
              isLuxe ? 'border-white/10 bg-[#141414] sm:bg-[#141414]/95' : 'border-[#477BFF]/25 bg-[#0F1A2E] sm:bg-[#0F1A2E]/95'
            }`}
          >
            <h3 className="border-b border-white/10 px-5 py-4 text-[15px] font-semibold text-white">Bookmarked events</h3>
            {total === 0 ? (
              <p className="px-5 py-10 text-center text-xs text-zinc-500">
                Nothing here yet. Register for an event or tap its bookmark icon.
              </p>
            ) : (
              <div data-lenis-prevent className="max-h-[360px] overflow-y-auto py-1.5">
                {groups.map((group) => (
                  <div key={group.title}>
                    <p className={`px-5 pb-1 pt-3 text-[10px] font-semibold uppercase tracking-[0.2em] ${isLuxe ? 'text-[#D4AF37]' : 'text-[#42D6C5]'}`}>
                      {group.title}
                    </p>
                    <ul>
                      {group.items.map((expo) => (
                        <li key={expo.id} className="flex items-center gap-3 px-5 py-3 transition hover:bg-white/[0.04]">
                          <Link to={`/events/${expo.id}`} onClick={() => setOpen(false)} className="min-w-0 flex-1">
                            <p className="truncate text-[13px] font-medium text-white">{expo.title}</p>
                            <p className="mt-0.5 text-xs text-zinc-400">
                              {[expo.date, expo.city].filter(Boolean).join(' · ')}
                            </p>
                          </Link>
                          {group.removable && (
                            <button
                              type="button"
                              onClick={() => toggleBookmarkExpo(expo.id)}
                              aria-label={`Remove ${expo.title} from bookmarks`}
                              className="cursor-pointer rounded-full p-2 text-zinc-500 transition hover:text-rose-300"
                            >
                              <Trash2 className="h-3.5 w-3.5" />
                            </button>
                          )}
                        </li>
                      ))}
                    </ul>
                  </div>
                ))}
              </div>
            )}
          </motion.div>
        )}
      </AnimatePresence>
    </div>
  );
}