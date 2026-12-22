import { CalendarClock, CalendarDays, MapPin } from 'lucide-react';
import { useMemo } from 'react';
import { formatDateLong, getNow, toIsoDate } from '../../config/exhibitions';
import { useAppState } from '../../context/AppStateContext';
import { useTheme } from '../../context/ThemeContext';
import Avatar from '../common/Avatar';
import { matches } from './AdminUi';

const SLOT_ORDER = ['09:00', '11:00', '02:00', '04:00'];
const slotRank = (slot) => {
  const i = SLOT_ORDER.findIndex((s) => String(slot).startsWith(s));
  return i === -1 ? 99 : i;
};

/**
 * Admin > Exhibition: sirf wo exhibitions jo approve (finalize) ho chuki hain.
 * Date ke hisaab se group, har slot mein kaun si exhibition, kis exhibitor ki, kis booth par.
 * Yahan edit/delete nahi hai. Jab exhibition ka waqt guzar jata hai to wo khud hat jati hai aur booth/slot free ho jata hai.
 */
export default function AdminEventsPanel({ searchQuery = '' }) {
  const { theme } = useTheme();
  const { expos, getPhoto } = useAppState();

  const finalized = useMemo(
    () =>
      expos
        .filter((e) => e.applicationId && e.isoDate)
        .filter((e) => matches(searchQuery, e.title, e.exhibitorName, e.boothId, e.type, e.city))
        .sort((a, b) => (a.isoDate === b.isoDate ? slotRank(a.timeSlot) - slotRank(b.timeSlot) : a.isoDate.localeCompare(b.isoDate))),
    [expos, searchQuery]
  );

  const groups = useMemo(() => {
    const map = new Map();
    finalized.forEach((e) => map.set(e.isoDate, [...(map.get(e.isoDate) || []), e]));
    return [...map.entries()];
  }, [finalized]);

  const today = toIsoDate(getNow());
  const todayCount = finalized.filter((e) => e.isoDate === today).length;

  return (
    <div className="space-y-5">
      <div className={`rounded-2xl border p-6 ${theme.cardClass}`}>
        <div className="flex flex-wrap items-center justify-between gap-4">
          <div>
            <h2 className="text-lg font-bold text-white">Finalized Exhibition Schedule</h2>
            <p className="text-xs text-zinc-400 mt-0.5 max-w-xl">
              Approved exhibitions only, in date and time order. A finished exhibition leaves this list on its own and its booth,
              date and slot become free for new bookings.
            </p>
          </div>
          <div className="flex gap-3 text-xs">
            <div className="rounded-xl bg-black/25 border border-white/10 px-4 py-2.5">
              <div className="text-zinc-500 text-[10px] uppercase tracking-wider">Live</div>
              <div className="text-white text-xl font-bold leading-tight">{finalized.length}</div>
            </div>
            <div className="rounded-xl bg-black/25 border border-white/10 px-4 py-2.5">
              <div className="text-zinc-500 text-[10px] uppercase tracking-wider">Today</div>
              <div className="text-white text-xl font-bold leading-tight">{todayCount}</div>
            </div>
          </div>
        </div>
      </div>

      {groups.length === 0 && (
        <div className={`rounded-2xl border p-10 text-center text-sm text-zinc-400 ${theme.cardClass}`}>
          <CalendarClock className={`w-8 h-8 mx-auto mb-3 ${theme.accentTextClass}`} />
          No finalized exhibitions yet. Approve one from the Exhibition Request page and it will appear here.
        </div>
      )}

      {groups.map(([iso, items]) => (
        <section key={iso} className={`rounded-2xl border overflow-hidden ${theme.cardClass}`}>
          <header className="flex items-center justify-between px-6 py-3.5 border-b border-white/10 bg-black/20">
            <div className="flex items-center gap-2.5">
              <CalendarDays className={`w-4 h-4 ${theme.accentTextClass}`} />
              <span className="text-sm font-bold text-white">{formatDateLong(iso)}</span>
              {iso === today && <span className="px-2 py-0.5 rounded-full text-[10px] font-semibold bg-emerald-500/15 border border-emerald-500/35 text-emerald-300">Today</span>}
            </div>
            <span className="text-xs text-zinc-400">
              {items.length} exhibition{items.length === 1 ? '' : 's'}
            </span>
          </header>

          <div className="overflow-x-auto">
            <table className="w-full text-left text-xs">
              <thead className="text-zinc-500 border-b border-white/10">
                <tr>
                  <th className="px-6 py-2.5 font-medium">Time slot</th>
                  <th className="py-2.5 pr-3 font-medium">Exhibition</th>
                  <th className="py-2.5 pr-3 font-medium">Exhibitor</th>
                  <th className="py-2.5 pr-3 font-medium">Booth</th>
                  <th className="py-2.5 pr-3 font-medium">Type</th>
                  <th className="py-2.5 pr-3 font-medium">Seats</th>
                  <th className="py-2.5 pr-6 font-medium">Fee</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-white/10">
                {items.map((e) => (
                  <tr key={e.id}>
                    <td className="px-6 py-3.5 whitespace-nowrap text-white font-semibold">{e.timeSlot}</td>
                    <td className="py-3.5 pr-3 max-w-[260px]">
                      <div className="text-white font-semibold truncate">{e.title}</div>
                      <div className="text-zinc-400 truncate">{e.category}</div>
                    </td>
                    <td className="py-3.5 pr-3">
                      <div className="inline-flex items-center gap-1.5 text-zinc-100">
                        <Avatar name={e.exhibitorName} photo={getPhoto(e.exhibitorEmail)} className="h-7 w-7 text-[10px]" /> {e.exhibitorName}
                      </div>
                      {e.city && <div className="text-zinc-500 mt-0.5">{e.city}</div>}
                    </td>
                    <td className="py-3.5 pr-3 whitespace-nowrap">
                      <div className="inline-flex items-center gap-1.5 text-zinc-100">
                        <MapPin className="w-3.5 h-3.5 text-zinc-500" /> Booth {e.boothId}
                      </div>
                      {e.floor && <div className="text-zinc-500 mt-0.5">{e.floor}</div>}
                    </td>
                    <td className="py-3.5 pr-3 text-zinc-300">{e.type}</td>
                    <td className="py-3.5 pr-3 text-zinc-300">{e.seatsTotal}</td>
                    <td className="py-3.5 pr-6 text-zinc-300 whitespace-nowrap">{e.fee === 'Paid' ? e.ticketPrice : 'Free'}</td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </section>
      ))}
    </div>
  );
}