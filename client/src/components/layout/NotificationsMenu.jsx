import { AnimatePresence, motion } from 'framer-motion';
import { ArrowUpRight, Bell, BellOff, CalendarDays, CheckCheck, ClipboardCheck, FileDown, LogIn, MapPin, MessageSquare } from 'lucide-react';
import { useEffect, useRef, useState } from 'react';
import { useAppState } from '../../context/AppStateContext';
import { useTheme } from '../../context/ThemeContext';

// Title ke lafz se icon aur khulne wala tab
const KINDS = [
  { re: /message/i, icon: MessageSquare, tab: { admin: 'messages', exhibitor: 'messages' } },
  { re: /exhibitor (application|request|signup)/i, icon: ClipboardCheck, tab: { admin: 'exhibitor-requests' } },
  { re: /exhibition|application|request|approv|reject/i, icon: ClipboardCheck, tab: { admin: 'applications', exhibitor: 'exhibitions' } },
  { re: /booth/i, icon: MapPin, tab: { exhibitor: 'exhibitions' } },
  { re: /seat|keynote|event|expo|session/i, icon: CalendarDays, tab: { admin: 'events' } },
  { re: /report|export/i, icon: FileDown, tab: {} },
  { re: /sign/i, icon: LogIn, tab: {} },
];
const kindOf = (title) => KINDS.find((k) => k.re.test(title)) || { icon: Bell, tab: {} };

export default function NotificationsMenu({ variant, onSelectTab }) {
  const { theme, themeId } = useTheme();
  const { notifications, markAllNotificationsRead } = useAppState();
  const [open, setOpen] = useState(false);
  const [filter, setFilter] = useState('All');
  const boxRef = useRef(null);
  const isLuxe = themeId === 'midnightLuxe';

  // Har portal ko sirf apni (aur sab wali) notifications
  const mine = notifications.filter((n) => !n.role || n.role === 'all' || n.role === variant);
  const unread = mine.filter((n) => n.unread).length;
  const list = filter === 'Unread' ? mine.filter((n) => n.unread) : mine;

  useEffect(() => {
    if (!open) return undefined;
    const onDown = (e) => !boxRef.current?.contains(e.target) && setOpen(false);
    const onKey = (e) => e.key === 'Escape' && setOpen(false);
    window.addEventListener('pointerdown', onDown);
    window.addEventListener('keydown', onKey);
    return () => {
      window.removeEventListener('pointerdown', onDown);
      window.removeEventListener('keydown', onKey);
    };
  }, [open]);

  return (
    <div ref={boxRef} className="relative">
      <button
        type="button"
        onClick={() => setOpen((p) => !p)}
        aria-label={`Notifications, ${unread} unread`}
        aria-expanded={open}
        className="relative w-10 h-10 rounded-full border border-white/15 bg-white/[0.04] hover:bg-white/[0.08] flex items-center justify-center text-white cursor-pointer"
      >
        <Bell className="w-4 h-4" />
        {unread > 0 && (
          <span className="absolute -top-0.5 -right-0.5 min-w-[16px] h-4 px-1 rounded-full bg-rose-500 text-[10px] font-bold text-white flex items-center justify-center">
            {unread > 9 ? '9+' : unread}
          </span>
        )}
      </button>

      <AnimatePresence>
        {open && (
          <motion.div
            initial={{ opacity: 0, y: -8, scale: 0.97 }}
            animate={{ opacity: 1, y: 0, scale: 1 }}
            exit={{ opacity: 0, y: -8, scale: 0.97 }}
            transition={{ duration: 0.18 }}
            role="dialog"
            aria-label="Notifications"
            className={`fixed inset-x-3 top-[66px] sm:absolute sm:inset-x-auto sm:right-0 sm:top-full sm:mt-3 sm:w-[380px] origin-top-right overflow-hidden rounded-3xl border shadow-[0_30px_70px_rgba(0,0,0,0.6)] z-50 ${
              isLuxe ? 'bg-[#161616] border-[#D4AF37]/30' : 'bg-[#0F1A2E] border-[#477BFF]/35'
            }`}
          >
            <div className={`px-5 pt-4 pb-3 border-b border-white/10 bg-gradient-to-br ${isLuxe ? 'from-[#D4AF37]/15' : 'from-[#477BFF]/20'} to-transparent`}>
              <div className="flex items-center justify-between gap-3">
                <div>
                  <h3 className="font-display text-2xl text-white leading-none">Notifications</h3>
                  <p className="mt-1.5 text-[11px] text-zinc-400">{unread ? `${unread} unread update${unread > 1 ? 's' : ''}` : 'You are all caught up'}</p>
                </div>
                <button
                  type="button"
                  onClick={markAllNotificationsRead}
                  disabled={!unread}
                  className={`inline-flex items-center gap-1.5 text-[11px] font-semibold cursor-pointer disabled:opacity-40 disabled:cursor-default ${theme.accentTextClass}`}
                >
                  <CheckCheck className="w-3.5 h-3.5" /> Mark all read
                </button>
              </div>
              <div className="mt-3 flex gap-1.5">
                {['All', 'Unread'].map((f) => (
                  <button
                    key={f}
                    type="button"
                    onClick={() => setFilter(f)}
                    className={`px-3 py-1 rounded-full text-[11px] font-semibold border cursor-pointer transition ${
                      filter === f ? `border-transparent ${theme.primaryBtnClass}` : 'border-white/10 text-zinc-400 hover:text-white'
                    }`}
                  >
                    {f}
                  </button>
                ))}
              </div>
            </div>

            <ul data-lenis-prevent className="max-h-[55vh] overflow-y-auto p-2">
              {list.length === 0 && (
                <li className="flex flex-col items-center gap-2 py-10 text-xs text-zinc-400">
                  <BellOff className="w-6 h-6" />
                  Nothing here right now
                </li>
              )}
              {list.map((n) => {
                const { icon: Icon, tab } = kindOf(n.title);
                const target = tab[variant];
                return (
                  <li key={n.id}>
                    <button
                      type="button"
                      onClick={() => {
                        if (!target) return;
                        onSelectTab(target);
                        setOpen(false);
                      }}
                      className={`group flex w-full items-start gap-3 rounded-2xl p-3 text-left transition hover:bg-white/[0.06] ${
                        target ? 'cursor-pointer' : 'cursor-default'
                      } ${n.unread ? 'bg-white/[0.04]' : ''}`}
                    >
                      <span className={`grid h-9 w-9 shrink-0 place-items-center rounded-xl border border-white/10 bg-black/25 ${theme.accentTextClass}`}>
                        <Icon className="w-4 h-4" />
                      </span>
                      <span className="min-w-0 flex-1">
                        <span className="flex items-start justify-between gap-2">
                          <span className="text-[13px] font-semibold text-white">{n.title}</span>
                          <span className="shrink-0 pt-0.5 text-[10px] text-zinc-500">{n.time}</span>
                        </span>
                        <span className="mt-0.5 block text-xs leading-relaxed text-zinc-400 break-words">{n.detail}</span>
                      </span>
                      <span className="flex w-3 shrink-0 flex-col items-center gap-2 pt-1.5">
                        {n.unread && <span className="h-2 w-2 rounded-full" style={{ background: theme.accentHex }} />}
                        {target && <ArrowUpRight className="w-3 h-3 text-zinc-500 opacity-0 group-hover:opacity-100" />}
                      </span>
                    </button>
                  </li>
                );
              })}
            </ul>
          </motion.div>
        )}
      </AnimatePresence>
    </div>
  );
}