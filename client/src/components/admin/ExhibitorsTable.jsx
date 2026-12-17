import { useEffect, useState } from 'react';
import { useAppState } from '../../context/AppStateContext';
import { useTheme } from '../../context/ThemeContext';
import StatusBadge from '../common/StatusBadge';
import { EmptyRow, SearchBar, matches } from './AdminUi';

/** Admin > Exhibitors: sirf registered (approved) exhibitors ki table + search. */
export default function ExhibitorsTable({ searchQuery = '' }) {
  const { theme } = useTheme();
  const { exhibitors } = useAppState();
  const [query, setQuery] = useState(searchQuery);
  useEffect(() => {
    setQuery(searchQuery);
  }, [searchQuery]);

  const rows = exhibitors.filter((x) => matches(query, x.name, x.category, x.country, x.city, x.email, x.boothId, x.expoName));

  return (
    <div className={`rounded-2xl border p-6 space-y-5 ${theme.cardClass}`}>
      <div className="flex flex-wrap items-center justify-between gap-4">
        <div>
          <h2 className="text-lg font-bold text-white">Registered Exhibitors</h2>
          <p className="text-xs text-zinc-400 mt-0.5">{exhibitors.length} approved exhibitors on the platform.</p>
        </div>
        <SearchBar value={query} onChange={setQuery} placeholder="Search company, country, email…" />
      </div>

      <div className="overflow-x-auto">
        <table className="w-full text-left text-xs">
          <thead className="text-zinc-400 border-b border-white/10">
            <tr>
              <th className="pb-3">Company</th>
              <th className="pb-3">Category</th>
              <th className="pb-3">Location</th>
              <th className="pb-3">Contact</th>
              <th className="pb-3">Booth</th>
              <th className="pb-3">Status</th>
            </tr>
          </thead>
          <tbody className="divide-y divide-white/10">
            {rows.length === 0 && <EmptyRow colSpan={6} text="No exhibitors match your search." />}
            {rows.map((x) => (
              <tr key={x.id}>
                <td className="py-3.5 pr-3">
                  <div className="font-semibold text-white">{x.name}</div>
                  {x.website && <div className="text-zinc-500 truncate max-w-[200px]">{x.website.replace(/^https?:\/\//, '')}</div>}
                </td>
                <td className={`py-3.5 pr-3 ${theme.accentTextClass}`}>{x.category}</td>
                <td className="py-3.5 pr-3 text-zinc-300">{[x.city, x.country].filter(Boolean).join(', ') || '—'}</td>
                <td className="py-3.5 pr-3 text-zinc-300">{x.email || '—'}</td>
                <td className="py-3.5 pr-3 text-white">{x.boothId || '—'}</td>
                <td className="py-3.5">
                  <StatusBadge status="Approved" />
                </td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>
    </div>
  );
}