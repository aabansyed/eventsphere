export default function StatusBadge({ status }) {
  const map = {
    Available: 'bg-emerald-500/15 text-emerald-300 border-emerald-500/35',
    Approved: 'bg-emerald-500/15 text-emerald-300 border-emerald-500/35',
    Verified: 'bg-emerald-500/15 text-emerald-300 border-emerald-500/35',
    Active: 'bg-emerald-500/15 text-emerald-300 border-emerald-500/35',
    Resolved: 'bg-emerald-500/15 text-emerald-300 border-emerald-500/35',
    Live: 'bg-emerald-500/15 text-emerald-300 border-emerald-500/35',
    Reserved: 'bg-amber-500/15 text-amber-300 border-amber-500/35',
    Pending: 'bg-amber-500/15 text-amber-300 border-amber-500/35',
    'Pending Review': 'bg-amber-500/15 text-amber-300 border-amber-500/35',
    Featured: 'bg-amber-500/15 text-amber-200 border-amber-400/35',
    Booked: 'bg-sky-500/15 text-sky-300 border-sky-500/35',
    Upcoming: 'bg-sky-500/15 text-sky-300 border-sky-500/35',
    Open: 'bg-sky-500/15 text-sky-300 border-sky-500/35',
    Rejected: 'bg-rose-500/15 text-rose-300 border-rose-500/35',
    High: 'bg-rose-500/15 text-rose-300 border-rose-500/35',
  };

  const cls = map[status] || 'bg-white/10 text-zinc-300 border-white/20';

  return (
    <span
      className={`inline-flex items-center px-2.5 py-0.5 rounded-full text-[11px] font-medium border ${cls}`}
    >
      {status}
    </span>
  );
}
