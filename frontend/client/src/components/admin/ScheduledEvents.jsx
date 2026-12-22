import { CalendarClock, MapPin, Users } from 'lucide-react';
import { useEffect, useMemo, useState } from 'react';
import { formatDateLong, slotRange } from '../../config/exhibitions';
import { useAppState } from '../../context/AppStateContext';
import StatusBadge from '../common/StatusBadge';
import { Card, EmptyState, PageHeader, SearchBox, useFilter } from './AdminUi';

const todayIso = () => {
  const d = new Date();
  return `${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, '0')}-${String(d.getDate()).padStart(2, '0')}`;
};

/**
 * Sirf finalize (approved) ho chuki exhibitions: kis din, kis time slot, kis booth par, kaun sa exhibitor.
 * Admin yahan se kuch add/edit/delete nahi kar sakta. Event khatam hote hi backend usay hata deta hai
 * aur uska booth, date aur slot dobara free ho jate hain.
 */
export default function ScheduledEvents({ globalQuery }) {
  const { applications, refreshPublic } = useAppState();
  const [local, setLocal] = useState('');
  const [now, setNow] = useState(() => new Date());
  const q = useFilter(globalQuery, local);

  // Har minute "live now" / list refresh (backend khud bhi khatam hui events hata deta hai)
  useEffect(() => {
    const id = setInterval(() => {
      setNow(new Date());
      refreshPublic();
    }, 60000);
    return () => clearInterval(id);
  }, [refreshPublic]);

  const approved = useMemo(
    () =>
      applications
        .filter((a) => a.status === 'Approved')
        .filter((a) => {
          const r = slotRange(a.date, a.timeSlot);
          return !r || r.end > now; // khatam ho chuki event list se nikal do
        })
        .filter(
          (a) =>
            !q || [a.topic, a.companyName, a.boothId, a.floor, a.type].some((v) => String(v).toLowerCase().includes(q))
        )
        .sort((a, b) => `${a.date} ${slotRange(a.date, a.timeSlot)?.start.getTime() || 0}`.localeCompare(`${b.date} ${slotRange(b.date, a.timeSlot)?.start.getTime() || 0}`)),
    [applications, now, q]
  );

  const groups = approved.reduce((acc, a) => {
    (acc[a.date] = acc[a.date] || []).push(a);
    return acc;
  }, {});
  const days = Object.keys(groups).sort();
  const today = todayIso();

  return (
    <div className="space-y-6">
      <PageHeader title="Scheduled Events" subtitle="Approved exhibitions only. Finished events disappear automatically and their booth, date and slot become free again.">
        <SearchBox value={local} onChange={setLocal} placeholder="Search topic, exhibitor, booth…" />
      </PageHeader>

      <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
        {[
          ['Upcoming events', approved.length],
          ['Today', groups[today]?.length || 0],
          ['Booths in use', new Set(approved.map((a) => a.boothId)).size],
        ].map(([label, value]) => (
          <Card key={label}>
            <div className="text-[10px] uppercase tracking-[0.2em] text-zinc-500">{label}</div>
            <div className="text-3xl font-bold text-white mt-1">{value}</div>
          </Card>
        ))}
      </div>

      {days.length === 0 ? (
        <Card><EmptyState>No finalized events scheduled. Approve an exhibition request to see it here.</EmptyState></Card>
      ) : (
        days.map((day) => (
          <Card key={day} className="space-y-4">
            <div className="flex items-center gap-2">
              <CalendarClock className="w-4 h-4 text-zinc-400" />
              <h3 className="text-base font-bold text-white">{formatDateLong(day)}</h3>
              {day === today && <span className="text-[10px] px-2 py-0.5 rounded-full bg-emerald-500/15 border border-emerald-500/35 text-emerald-300">Today</span>}
            </div>
            <div className="divide-y divide-white/10">
              {groups[day].map((a) => {
                const r = slotRange(a.date, a.timeSlot);
                const live = r && r.start <= now && now < r.end;
                return (
                  <div key={a.id} className="py-3.5 grid grid-cols-1 md:grid-cols-12 gap-3 items-center text-sm">
                    <div className="md:col-span-3 text-white font-semibold whitespace-nowrap">{a.timeSlot}</div>
                    <div className="md:col-span-5 min-w-0">
                      <div className="text-white font-medium truncate">{a.topic}</div>
                      <div className="text-xs text-zinc-400">{a.type} · {a.fee === 'Paid' ? `Paid $${a.feeAmount}` : 'Free'}</div>
                    </div>
                    <div className="md:col-span-3 text-xs text-zinc-300 space-y-1">
                      <div className="flex items-center gap-1.5"><Users className="w-3.5 h-3.5 text-zinc-500" />{a.companyName}</div>
                      <div className="flex items-center gap-1.5"><MapPin className="w-3.5 h-3.5 text-zinc-500" />Booth {a.boothId}{a.floor ? ` · ${a.floor}` : ''}</div>
                    </div>
                    <div className="md:col-span-1 md:text-right">
                      <StatusBadge status={live ? 'Open' : 'Approved'} />
                    </div>
                  </div>
                );
              })}
            </div>
          </Card>
        ))
      )}
    </div>
  );
}
