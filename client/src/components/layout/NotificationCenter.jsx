import { AnimatePresence, motion } from 'framer-motion';
import { Bell, BellRing, CalendarCheck, CheckCheck, FileText, Inbox, LogIn, MapPin, Sparkles, Ticket } from 'lucide-react';
import { useEffect, useRef, useState } from 'react';
import { useAppState } from '../../context/AppStateContext';
import { useTheme } from '../../context/ThemeContext';

// Title ke lafzon se icon chun leta hai
function iconFor(title = '') {
  const t = title.toLowerCase();
  if (t.includes('reminder')) return BellRing;
  if (t.includes('booth')) return MapPin;
  if (t.includes('application')) return FileText;
  if (t.includes('registration') || t.includes('pass')) return Ticket;
  if (t.includes('session') || t.includes('schedule')) return CalendarCheck;
  if (t.includes('signed')) return LogIn;
  return Sparkles;
}

/** Bell button + modern notification panel. */
export default function NotificationCenter() {
  const { themeId, theme } = useTheme();
  const { notifications, markAllNotificationsRead } = useAppState();
  const [open, setOpen] = useState(false);
  const [tab, setTab] = useState('all');
  const wrapRef = useRef(null);
  const isLuxe = themeId === 'midnightLuxe';

  const unread = notifications.filter((n) => n.unread).length;
  const visible = (tab === 'unread' ? notifications.filter((n) => n.unread) : notifications).slice(0, 8);

  const close = () => {
    setOpen(false);
    if (unread > 0) markAllNotificationsRead();
  };

  // Bahar click ya Esc par band
  useEffect(() => {
    if (!open) return;
    const onDown = (e) => {
      if (wrapRef.current && !wrapRef.current.contains(e.target)) close();
    };
    const onKey = (e) => e.key === 'Escape' && close();
    document.addEventListener('pointerdown', onDown);
    document.addEventListener('keydown', onKey);
    return () => {
      document.removeEventListener('pointerdown', onDown);
      document.removeEventListener('keydown', onKey);
    };
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [open, unread]);

  const accentBorder = isLuxe ? 'border-l-[#D4AF37]' : 'border-l-[#42D6C5]';
  const dot = isLuxe ? 'bg-[#D4AF37]' : 'bg-[#42D6C5]';

  return (
    <div ref={wrapRef} className="relative">
      <button
        type="button"
        onClick={() => (open ? close() : setOpen(true))}
        aria-label="Notifications"
        aria-expanded={open}
        className="relative flex h-9 w-9 shrink-0 sm:h-10 sm:w-10 cursor-pointer items-center justify-center rounded-full border border-white/15 bg-white/[0.04] text-white/85 transition hover:bg-white/[0.09]"
      >
        <Bell className="h-[16px] w-[16px]" />
        <AnimatePresence>
          {unread > 0 && (
            <motion.span
              key="badge"
              initial={{ scale: 0 }}
              animate={{ scale: 1 }}
              exit={{ scale: 0 }}
              className={`absolute -right-1 -top-1 flex h-[18px] min-w-[18px] items-center justify-center rounded-full px-1 text-[10px] font-bold text-[#0b0b0d] ${dot}`}
            >
              {unread > 9 ? '9+' : unread}
            </motion.span>
          )}
        </AnimatePresence>
      </button>

      <AnimatePresence>
        {open && (
          <motion.div
            initial={{ opacity: 0, y: -8, scale: 0.97 }}
            animate={{ opacity: 1, y: 0, scale: 1 }}
            exit={{ opacity: 0, y: -8, scale: 0.97 }}
            transition={{ duration: 0.2, ease: [0.22, 1, 0.36, 1] }}
            className={`fixed inset-x-3 top-[76px] z-50 sm:absolute sm:inset-x-auto sm:right-0 sm:top-auto sm:mt-3 sm:w-[390px] origin-top-right overflow-hidden rounded-2xl border shadow-[0_24px_70px_rgba(0,0,0,0.6)] backdrop-blur-2xl ${
              isLuxe ? 'border-white/10 bg-[#141414] sm:bg-[#141414]/95' : 'border-[#477BFF]/25 bg-[#0F1A2E] sm:bg-[#0F1A2E]/95'
            }`}
          >
            {/* Header */}
            <div className="flex items-start justify-between gap-4 border-b border-white/10 px-5 pb-3 pt-4">
              <div>
                <h3 className="text-[15px] font-semibold text-white">Notifications</h3>
                <p className="mt-0.5 text-xs text-zinc-400">
                  {unread > 0 ? `${unread} unread` : 'You are all caught up'}
                </p>
              </div>
              <button
                type="button"
                onClick={() => markAllNotificationsRead()}
                disabled={unread === 0}
                className={`inline-flex cursor-pointer items-center gap-1.5 text-xs font-medium transition disabled:cursor-default disabled:opacity-30 ${theme.accentTextClass} hover:underline`}
              >
                <CheckCheck className="h-3.5 w-3.5" /> Mark all read
              </button>
            </div>

            {/* Tabs */}
            <div className="flex gap-5 border-b border-white/10 px-5">
              {[
                { id: 'all', label: 'All', count: notifications.length },
                { id: 'unread', label: 'Unread', count: unread },
              ].map((t) => (
                <button
                  key={t.id}
                  type="button"
                  onClick={() => setTab(t.id)}
                  className={`relative cursor-pointer py-3 text-xs font-medium transition ${
                    tab === t.id ? 'text-white' : 'text-zinc-500 hover:text-zinc-300'
                  }`}
                >
                  {t.label} <span className="ml-0.5 text-[10px] text-zinc-500">{t.count}</span>
                  {tab === t.id && (
                    <motion.span
                      layoutId="notif-tab"
                      className={`absolute inset-x-0 -bottom-px h-[2px] ${dot}`}
                    />
                  )}
                </button>
              ))}
            </div>

            {/* List */}
            <ul data-lenis-prevent className="max-h-[400px] overflow-y-auto py-1.5">
              {visible.length === 0 ? (
                <li className="flex flex-col items-center gap-2 px-6 py-14 text-center">
                  <Inbox className="h-8 w-8 text-zinc-600" />
                  <p className="text-sm font-medium text-white">Nothing here</p>
                  <p className="text-xs text-zinc-500">New reminders and updates will appear in this panel.</p>
                </li>
              ) : (
                visible.map((n, i) => {
                  const Icon = iconFor(n.title);
                  return (
                    <motion.li
                      key={n.id}
                      initial={{ opacity: 0, x: 10 }}
                      animate={{ opacity: 1, x: 0 }}
                      transition={{ delay: i * 0.04, duration: 0.25 }}
                      className={`flex gap-3.5 border-l-2 px-5 py-3.5 transition hover:bg-white/[0.04] ${
                        n.unread ? `${accentBorder} bg-white/[0.03]` : 'border-l-transparent'
                      }`}
                    >
                      <span
                        className={`mt-0.5 flex h-9 w-9 shrink-0 items-center justify-center rounded-full border ${theme.iconBoxClass}`}
                      >
                        <Icon className="h-4 w-4" />
                      </span>
                      <div className="min-w-0 flex-1">
                        <div className="flex items-start justify-between gap-3">
                          <p className={`text-[13px] leading-snug ${n.unread ? 'font-semibold text-white' : 'font-medium text-zinc-300'}`}>
                            {n.title}
                          </p>
                          <span className="shrink-0 pt-0.5 text-[11px] text-zinc-500">{n.time}</span>
                        </div>
                        <p className="mt-1 line-clamp-2 text-xs leading-relaxed text-zinc-400">{n.detail}</p>
                      </div>
                      {n.unread && <span className={`mt-2 h-2 w-2 shrink-0 rounded-full ${dot}`} />}
                    </motion.li>
                  );
                })
              )}
            </ul>
          </motion.div>
        )}
      </AnimatePresence>
    </div>
  );
}