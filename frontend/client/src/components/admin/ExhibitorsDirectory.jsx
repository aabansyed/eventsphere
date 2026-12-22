import { useState } from 'react';
import { fileUrl } from '../../services/api';
import { useAppState } from '../../context/AppStateContext';
import { Card, EmptyState, PageHeader, SearchBox, useFilter } from './AdminUi';

/** Registered (approved) exhibitors: sirf table + search. */
export default function ExhibitorsDirectory({ globalQuery }) {
  const { exhibitors } = useAppState();
  const [local, setLocal] = useState('');
  const q = useFilter(globalQuery, local);

  const rows = exhibitors.filter(
    (x) => !q || [x.name, x.category, x.country, x.city, x.email, x.boothId].some((v) => String(v || '').toLowerCase().includes(q))
  );

  return (
    <div className="space-y-6">
      <PageHeader title="Exhibitors" subtitle="Companies that are registered and approved as exhibitors.">
        <SearchBox value={local} onChange={setLocal} placeholder="Search company, category, country…" />
      </PageHeader>
      <Card>
        {rows.length === 0 ? (
          <EmptyState>{exhibitors.length ? 'No exhibitors match your search.' : 'No approved exhibitors yet.'}</EmptyState>
        ) : (
          <div className="overflow-x-auto">
            <table className="w-full text-left text-xs">
              <thead className="text-zinc-400 border-b border-white/10">
                <tr>
                  <th className="pb-3 pr-3">Company</th>
                  <th className="pb-3 pr-3">Category</th>
                  <th className="pb-3 pr-3">Location</th>
                  <th className="pb-3 pr-3">Contact</th>
                  <th className="pb-3 pr-3">Website</th>
                  <th className="pb-3">Booth</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-white/10">
                {rows.map((x) => (
                  <tr key={x.id}>
                    <td className="py-3 pr-3">
                      <div className="flex items-center gap-3">
                        <img src={fileUrl(x.image)} alt="" className="w-9 h-9 rounded-lg object-cover border border-white/15" onError={(e) => { e.currentTarget.style.visibility = 'hidden'; }} />
                        <div className="min-w-0">
                          <div className="text-white font-semibold truncate">{x.name}</div>
                          {x.tagline && <div className="text-zinc-500 truncate max-w-[240px]">{x.tagline}</div>}
                        </div>
                      </div>
                    </td>
                    <td className="py-3 pr-3 text-zinc-300">{x.category}</td>
                    <td className="py-3 pr-3 text-zinc-300">{[x.city, x.country].filter(Boolean).join(', ') || '—'}</td>
                    <td className="py-3 pr-3 text-zinc-300">{x.email || '—'}</td>
                    <td className="py-3 pr-3 text-zinc-300">
                      {x.website ? <a href={/^https?:/.test(x.website) ? x.website : `https://${x.website}`} target="_blank" rel="noreferrer" className="underline underline-offset-2">{x.website.replace(/^https?:\/\//, '')}</a> : '—'}
                    </td>
                    <td className="py-3 text-zinc-300">{x.boothId}</td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        )}
      </Card>
    </div>
  );
}
