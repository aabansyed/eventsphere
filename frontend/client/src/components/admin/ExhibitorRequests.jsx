import { Check, Eye, RotateCcw, Trash2, X } from 'lucide-react';
import { useState } from 'react';
import { fileUrl } from '../../services/api';
import { useAppState } from '../../context/AppStateContext';
import StatusBadge from '../common/StatusBadge';
import { ActionButton, Card, DetailList, EmptyState, FilterTabs, Modal, PageHeader, SearchBox, confirmDelete, useFilter } from './AdminUi';

const FILTERS = ['All', 'Pending', 'Approved', 'Rejected'];

/** "Become an exhibitor" form se aayi requests. */
export default function ExhibitorRequests({ globalQuery }) {
  const { exhibitorRequests, reviewExhibitorRequest, deleteExhibitorRequest } = useAppState();
  const [filter, setFilter] = useState('All');
  const [local, setLocal] = useState('');
  const [view, setView] = useState(null);
  const [error, setError] = useState('');
  const [busyId, setBusyId] = useState('');

  const q = useFilter(globalQuery, local);
  const counts = FILTERS.reduce((acc, f) => ({ ...acc, [f]: f === 'All' ? exhibitorRequests.length : exhibitorRequests.filter((r) => r.status === f).length }), {});
  const rows = exhibitorRequests.filter(
    (r) =>
      (filter === 'All' || r.status === filter) &&
      (!q || [r.companyName, r.contactName, r.email, r.country, r.city, r.category].some((v) => String(v || '').toLowerCase().includes(q)))
  );

  const decide = async (r, status) => {
    setBusyId(r.id);
    const res = await reviewExhibitorRequest(r.id, status);
    setBusyId('');
    setError(res.ok ? '' : res.error);
  };

  const remove = async (r) => {
    if (!confirmDelete(`the request from ${r.companyName}`)) return;
    setBusyId(r.id);
    const res = await deleteExhibitorRequest(r.id);
    setBusyId('');
    setError(res.ok ? '' : res.error);
    if (res.ok) setView(null);
  };

  const current = view && (exhibitorRequests.find((r) => r.id === view.id) || view);

  const buttons = (r) => (
    <>
      <ActionButton icon={Check} label="Accept" tone="ok" disabled={busyId === r.id || r.status === 'Approved'} onClick={() => decide(r, 'Approved')} />
      <ActionButton icon={X} label="Reject" tone="no" disabled={busyId === r.id || r.status === 'Rejected'} onClick={() => decide(r, 'Rejected')} />
    </>
  );

  return (
    <div className="space-y-6">
      <PageHeader title="Exhibitor Requests" subtitle="Companies that filled in the Become an Exhibitor form. Accepting a request gives that user the exhibitor portal." />
      <Card className="space-y-4">
        <div className="flex flex-wrap items-center justify-between gap-3">
          <FilterTabs options={FILTERS} value={filter} onChange={setFilter} counts={counts} />
          <SearchBox value={local} onChange={setLocal} placeholder="Search company, contact, country…" />
        </div>
        {error && <p role="alert" className="text-xs text-rose-300">{error}</p>}

        {rows.length === 0 ? (
          <EmptyState>{exhibitorRequests.length ? 'No requests match your filter.' : 'No exhibitor requests yet.'}</EmptyState>
        ) : (
          <div className="overflow-x-auto">
            <table className="w-full text-left text-xs">
              <thead className="text-zinc-400 border-b border-white/10">
                <tr>
                  <th className="pb-3 pr-3">Company</th>
                  <th className="pb-3 pr-3">Contact</th>
                  <th className="pb-3 pr-3">Location</th>
                  <th className="pb-3 pr-3">Category</th>
                  <th className="pb-3 pr-3">Submitted</th>
                  <th className="pb-3 pr-3">Status</th>
                  <th className="pb-3 text-right">Actions</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-white/10">
                {rows.map((r) => (
                  <tr key={r.id}>
                    <td className="py-3 pr-3 text-white font-semibold">{r.companyName}</td>
                    <td className="py-3 pr-3"><div className="text-white">{r.contactName}</div><div className="text-zinc-400">{r.email}</div></td>
                    <td className="py-3 pr-3 text-zinc-300">{[r.city, r.country].filter(Boolean).join(', ') || '—'}</td>
                    <td className="py-3 pr-3 text-zinc-300">{r.category || '—'}</td>
                    <td className="py-3 pr-3 text-zinc-300 whitespace-nowrap">{r.submittedAt}</td>
                    <td className="py-3 pr-3"><StatusBadge status={r.status} /></td>
                    <td className="py-3">
                      <div className="flex flex-wrap justify-end gap-1.5">
                        <ActionButton icon={Eye} label="View" onClick={() => setView(r)} />
                        {buttons(r)}
                        <ActionButton icon={Trash2} label="Delete" tone="no" disabled={busyId === r.id} onClick={() => remove(r)} />
                      </div>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        )}
      </Card>

      {current && (
        <Modal
          title={current.companyName}
          onClose={() => setView(null)}
          footer={
            <>
              <ActionButton icon={Trash2} label="Delete" tone="no" onClick={() => remove(current)} />
              {current.status !== 'Pending' && <ActionButton icon={RotateCcw} label="Set to pending" onClick={() => decide(current, 'Pending')} />}
              {buttons(current)}
            </>
          }
        >
          <div className="flex items-center gap-3">
            {current.logoUrl && <img src={fileUrl(current.logoUrl)} alt="" className="w-14 h-14 rounded-xl object-cover border border-white/15" />}
            <StatusBadge status={current.status} />
          </div>
          <DetailList
            rows={[
              ['Contact person', current.contactName],
              ['Email', current.email],
              ['Country', current.country],
              ['City', current.city],
              ['Industry', current.category],
              ['Website', current.website],
              ['Interested in', current.expoName],
              ['Submitted', current.submittedAt],
            ]}
          />
          {current.description && (
            <div>
              <div className="text-[10px] uppercase tracking-[0.18em] text-zinc-500 mb-1.5">About the company</div>
              <p className="text-sm text-zinc-200 rounded-xl bg-black/25 border border-white/10 p-4">{current.description}</p>
            </div>
          )}
          <div className="flex flex-wrap gap-2">
            {current.documentUrl && <ActionButton label={`Registration document${current.documentName ? ` (${current.documentName})` : ''}`} href={fileUrl(current.documentUrl)} tone="info" />}
            {current.logoUrl && <ActionButton label="Open logo" href={fileUrl(current.logoUrl)} tone="info" />}
          </div>
        </Modal>
      )}
    </div>
  );
}
