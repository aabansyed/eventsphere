import { Check, Clock, Eye, X } from 'lucide-react';
import { useState } from 'react';
import { useAppState } from '../../context/AppStateContext';
import { fileUrl } from '../../services/api';
import { useTheme } from '../../context/ThemeContext';
import StatusBadge from '../common/StatusBadge';
import { ActionBtn, DetailGrid, DetailModal, EmptyRow, FilterTabs, SearchBar, matches } from './AdminUi';

const FILTERS = ['All', 'Pending', 'Approved', 'Rejected'];

/** Admin > Exhibitor Requests: "Become an Exhibitor" form se aayi requests. */
export default function ExhibitorRequestsPanel() {
  const { theme } = useTheme();
  const { applications, setRequestStatus } = useAppState();
  const [filter, setFilter] = useState('All');
  const [query, setQuery] = useState('');
  const [openId, setOpenId] = useState(null);

  // Exhibition registrations (Applications page) alag hain, yahan sirf signup requests
  const requests = applications.filter((a) => a.kind !== 'exhibition');

  const counts = FILTERS.reduce((acc, f) => ({ ...acc, [f]: f === 'All' ? requests.length : requests.filter((r) => r.status === f).length }), {});

  const rows = requests.filter(
    (r) =>
      (filter === 'All' || r.status === filter) &&
      matches(query, r.companyName, r.contactName, r.email, r.category, r.country, r.city, r.expoName)
  );

  const open = requests.find((r) => r.id === openId);

  const decisionButtons = (r) => (
    <>
      <ActionBtn icon={Check} label="Accept" tone="ok" disabled={r.status === 'Approved'} onClick={() => setRequestStatus(r.id, 'Approved')} />
      <ActionBtn icon={X} label="Reject" tone="danger" disabled={r.status === 'Rejected'} onClick={() => setRequestStatus(r.id, 'Rejected')} />
      <ActionBtn icon={Clock} label="Pending" tone="warn" disabled={r.status === 'Pending'} onClick={() => setRequestStatus(r.id, 'Pending')} />
    </>
  );

  return (
    <div className={`rounded-2xl border p-6 space-y-5 ${theme.cardClass}`}>
      <div className="flex flex-wrap items-center justify-between gap-4">
        <div>
          <h2 className="text-lg font-bold text-white">Exhibitor Requests</h2>
          <p className="text-xs text-zinc-400 mt-0.5">Companies that filled in the Become an Exhibitor form. Accepted ones move to the Exhibitors page.</p>
        </div>
        <SearchBar value={query} onChange={setQuery} placeholder="Search company, contact, email…" />
      </div>

      <FilterTabs options={FILTERS} value={filter} onChange={setFilter} counts={counts} />

      <div className="overflow-x-auto">
        <table className="w-full text-left text-xs">
          <thead className="text-zinc-400 border-b border-white/10">
            <tr>
              <th className="pb-3">Company</th>
              <th className="pb-3">Contact</th>
              <th className="pb-3">Target expo</th>
              <th className="pb-3">Submitted</th>
              <th className="pb-3">Status</th>
              <th className="pb-3 text-right">Actions</th>
            </tr>
          </thead>
          <tbody className="divide-y divide-white/10">
            {rows.length === 0 && <EmptyRow colSpan={6} text="No exhibitor requests match." />}
            {rows.map((r) => (
              <tr key={r.id}>
                <td className="py-3.5 pr-3">
                  <div className="font-semibold text-white">{r.companyName}</div>
                  <div className="text-zinc-400">{r.category}{r.country ? ` • ${r.country}` : ''}</div>
                </td>
                <td className="py-3.5 pr-3">
                  <div className="text-zinc-100">{r.contactName}</div>
                  <div className="text-zinc-400">{r.email}</div>
                </td>
                <td className="py-3.5 pr-3 text-zinc-300 max-w-[220px] truncate">{r.expoName || '—'}</td>
                <td className="py-3.5 pr-3 text-zinc-400 whitespace-nowrap">{r.submittedAt}</td>
                <td className="py-3.5 pr-3">
                  <StatusBadge status={r.status} />
                </td>
                <td className="py-3.5 text-right">
                  <div className="flex flex-wrap justify-end gap-1.5">
                    <ActionBtn icon={Eye} label="View" onClick={() => setOpenId(r.id)} />
                    {decisionButtons(r)}
                  </div>
                </td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>

      <DetailModal
        open={Boolean(open)}
        onClose={() => setOpenId(null)}
        title={open?.companyName}
        subtitle={open ? `Exhibitor request · submitted ${open.submittedAt}` : ''}
        footer={open && decisionButtons(open)}
      >
        {open && (
          <>
            <div>
              <StatusBadge status={open.status} />
            </div>
            <DetailGrid
              rows={[
                ['Contact person', open.contactName],
                ['Email', open.email],
                ['Company website', open.website],
                ['Country', open.country],
                ['City', open.city],
                ['Industry', open.category],
                ['Target expo', open.expoName],
              ]}
            />
            <div>
              <div className="text-[10px] uppercase tracking-wider text-zinc-500 mb-1">Registration documents</div>
              {(open.files || []).length === 0 && <p className="text-sm text-zinc-400">No file uploaded.</p>}
              <div className="flex flex-col items-start gap-1">
                {(open.files || []).map((f) => (
                  <a key={f.url} href={fileUrl(f.url)} target="_blank" rel="noreferrer" className="text-sm text-amber-300 underline break-all">
                    {f.name}
                  </a>
                ))}
              </div>
            </div>
            {open.notes && (
              <div>
                <div className="text-[10px] uppercase tracking-wider text-zinc-500 mb-1">Notes</div>
                <p className="text-sm text-zinc-100 rounded-xl bg-black/25 border border-white/10 p-4">{open.notes}</p>
              </div>
            )}
          </>
        )}
      </DetailModal>
    </div>
  );
}