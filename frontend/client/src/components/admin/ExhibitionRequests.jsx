import { Check, Eye, Trash2, X } from 'lucide-react';
import { useState } from 'react';
import { formatDate } from '../../config/exhibitions';
import { useAppState } from '../../context/AppStateContext';
import StatusBadge from '../common/StatusBadge';
import { ActionButton, Card, DetailList, EmptyState, FilterTabs, Modal, PageHeader, SearchBox, confirmDelete, useFilter } from './AdminUi';

const FILTERS = ['All', 'Pending', 'Approved', 'Rejected', 'Completed'];

/** Exhibitors ki "Register Exhibition" requests: approve / reject / view / delete. */
export default function ExhibitionRequests({ globalQuery }) {
  const { applications, reviewApplication, deleteApplication } = useAppState();
  const [filter, setFilter] = useState('All');
  const [local, setLocal] = useState('');
  const [view, setView] = useState(null);
  const [error, setError] = useState('');
  const [busyId, setBusyId] = useState('');

  const q = useFilter(globalQuery, local);
  const counts = FILTERS.reduce((acc, f) => ({ ...acc, [f]: f === 'All' ? applications.length : applications.filter((a) => a.status === f).length }), {});
  const rows = applications.filter(
    (a) =>
      (filter === 'All' || a.status === filter) &&
      (!q || [a.companyName, a.topic, a.boothId, a.type, a.email].some((v) => String(v || '').toLowerCase().includes(q)))
  );

  const run = async (id, promise) => {
    setBusyId(id);
    const res = await promise;
    setBusyId('');
    setError(res.ok ? '' : res.error);
    return res;
  };

  const remove = async (a) => {
    if (!confirmDelete(`"${a.topic}" by ${a.companyName}`)) return;
    const res = await run(a.id, deleteApplication(a.id));
    if (res.ok) setView(null);
  };

  const current = view && (applications.find((a) => a.id === view.id) || view);
  const pending = (a) => a.status === 'Pending';

  const decide = (a) => (
    <>
      <ActionButton icon={Check} label="Approve" tone="ok" disabled={!pending(a) || busyId === a.id} onClick={() => run(a.id, reviewApplication(a.id, 'Approved'))} />
      <ActionButton icon={X} label="Reject" tone="no" disabled={!pending(a) || busyId === a.id} onClick={() => run(a.id, reviewApplication(a.id, 'Rejected'))} />
    </>
  );

  return (
    <div className="space-y-6">
      <PageHeader title="Exhibition Requests" subtitle="Workshops and events submitted by exhibitors. Approved requests are published on the Events page." />
      <Card className="space-y-4">
        <div className="flex flex-wrap items-center justify-between gap-3">
          <FilterTabs options={FILTERS} value={filter} onChange={setFilter} counts={counts} />
          <SearchBox value={local} onChange={setLocal} placeholder="Search company, topic, booth…" />
        </div>
        {error && <p role="alert" className="text-xs text-rose-300">{error}</p>}

        {rows.length === 0 ? (
          <EmptyState>{applications.length ? 'No requests match your filter.' : 'No exhibition requests yet.'}</EmptyState>
        ) : (
          <div className="overflow-x-auto">
            <table className="w-full text-left text-xs">
              <thead className="text-zinc-400 border-b border-white/10">
                <tr>
                  <th className="pb-3 pr-3">Company</th>
                  <th className="pb-3 pr-3">Topic</th>
                  <th className="pb-3 pr-3">Type / Fee</th>
                  <th className="pb-3 pr-3">Booth</th>
                  <th className="pb-3 pr-3">Date & slot</th>
                  <th className="pb-3 pr-3">Status</th>
                  <th className="pb-3 text-right">Actions</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-white/10">
                {rows.map((a) => (
                  <tr key={a.id}>
                    <td className="py-3 pr-3"><div className="text-white font-semibold">{a.companyName || '—'}</div><div className="text-zinc-500">{a.email}</div></td>
                    <td className="py-3 pr-3 text-white max-w-[200px] truncate">{a.topic}</td>
                    <td className="py-3 pr-3 text-zinc-300">{a.type}<div className="text-zinc-500">{a.fee === 'Paid' ? `Paid $${a.feeAmount}` : 'Free'}</div></td>
                    <td className="py-3 pr-3 text-zinc-300">{a.boothId || '—'}{a.floor && <div className="text-zinc-500">{a.floor}</div>}</td>
                    <td className="py-3 pr-3 text-zinc-300 whitespace-nowrap">{a.date ? formatDate(a.date) : '—'}<div className="text-zinc-500">{a.timeSlot}</div></td>
                    <td className="py-3 pr-3"><StatusBadge status={a.status} /></td>
                    <td className="py-3">
                      <div className="flex flex-wrap justify-end gap-1.5">
                        <ActionButton icon={Eye} label="View" onClick={() => setView(a)} />
                        {decide(a)}
                        <ActionButton icon={Trash2} label="Delete" tone="no" disabled={busyId === a.id} onClick={() => remove(a)} />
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
          title={current.topic}
          onClose={() => setView(null)}
          footer={
            <>
              <ActionButton icon={Trash2} label="Delete" tone="no" onClick={() => remove(current)} />
              {decide(current)}
            </>
          }
        >
          <StatusBadge status={current.status} />
          <DetailList
            rows={[
              ['Company', current.companyName],
              ['Contact', current.contactName],
              ['Email', current.email],
              ['Industry', current.category],
              ['City', current.city],
              ['Type', current.type],
              ['Fee', current.fee === 'Paid' ? `Paid · $${current.feeAmount}` : 'Free'],
              ['Booth', current.boothId ? `${current.boothId}${current.floor ? ` · ${current.floor}` : ''}${current.boothSize ? ` · ${current.boothSize}` : ''}` : ''],
              ['Date', current.date ? formatDate(current.date) : ''],
              ['Time slot', current.timeSlot],
              ['Submitted', current.submittedAt],
            ]}
          />
          <div>
            <div className="text-[10px] uppercase tracking-[0.18em] text-zinc-500 mb-1.5">Description</div>
            <p className="text-sm text-zinc-200 whitespace-pre-wrap rounded-xl bg-black/25 border border-white/10 p-4">{current.description}</p>
          </div>
        </Modal>
      )}
    </div>
  );
}
