import { Check, Eye, Trash2, X } from 'lucide-react';
import { useState } from 'react';
import { useAppState } from '../../context/AppStateContext';
import StatusBadge from '../common/StatusBadge';
import { ActionButton, Card, DetailList, EmptyState, FilterTabs, Modal, PageHeader, SearchBox, confirmDelete, fmtDateTime, useFilter } from './AdminUi';

const FILTERS = ['All', 'Pending', 'Approved', 'Rejected'];
const ROLES = ['Attendee', 'Exhibitor', 'Admin / Organizer'];

/** Platform ke saare users: status filter, role change, view details, delete. */
export default function AttendeesManager({ globalQuery }) {
  const { users, user: me, updateUserRole, updateUserStatus, deleteUser, getUserDetails } = useAppState();
  const [filter, setFilter] = useState('All');
  const [local, setLocal] = useState('');
  const [view, setView] = useState(null); // { id, loading, data, error }
  const [error, setError] = useState('');
  const [busyId, setBusyId] = useState('');

  const q = useFilter(globalQuery, local);
  const counts = FILTERS.reduce((acc, f) => ({ ...acc, [f]: f === 'All' ? users.length : users.filter((u) => u.status === f).length }), {});
  const rows = users.filter(
    (u) => (filter === 'All' || u.status === filter) && (!q || [u.name, u.email, u.role].some((v) => String(v).toLowerCase().includes(q)))
  );

  const run = async (id, promise) => {
    setBusyId(id);
    const res = await promise;
    setBusyId('');
    setError(res.ok ? '' : res.error);
    return res;
  };

  const open = async (u) => {
    setView({ id: u.id, loading: true });
    const res = await getUserDetails(u.id);
    setView({ id: u.id, loading: false, data: res.data, error: res.ok ? '' : res.error });
  };

  const remove = async (u) => {
    if (!confirmDelete(`${u.name} (${u.email}) and all of their registrations`)) return;
    const res = await run(u.id, deleteUser(u.id));
    if (res.ok) setView(null);
  };

  const isMe = (u) => u.id === me?.id;

  const decideButtons = (u) => (
    <>
      <ActionButton icon={Check} label="Accept" tone="ok" disabled={isMe(u) || busyId === u.id || u.status === 'Approved'} onClick={() => run(u.id, updateUserStatus(u.id, 'approved'))} />
      <ActionButton icon={X} label="Reject" tone="no" disabled={isMe(u) || busyId === u.id || u.status === 'Rejected'} onClick={() => run(u.id, updateUserStatus(u.id, 'rejected'))} />
    </>
  );

  const d = view?.data;

  return (
    <div className="space-y-6">
      <PageHeader title="Attendees" subtitle="Everyone with an account. Rejected users cannot sign in." />
      <Card className="space-y-4">
        <div className="flex flex-wrap items-center justify-between gap-3">
          <FilterTabs options={FILTERS} value={filter} onChange={setFilter} counts={counts} />
          <SearchBox value={local} onChange={setLocal} placeholder="Search name, email, role…" />
        </div>
        {error && <p role="alert" className="text-xs text-rose-300">{error}</p>}

        {rows.length === 0 ? (
          <EmptyState>No users match your filter.</EmptyState>
        ) : (
          <div className="overflow-x-auto">
            <table className="w-full text-left text-xs">
              <thead className="text-zinc-400 border-b border-white/10">
                <tr>
                  <th className="pb-3 pr-3">Name</th>
                  <th className="pb-3 pr-3">Email</th>
                  <th className="pb-3 pr-3">Role</th>
                  <th className="pb-3 pr-3">Status</th>
                  <th className="pb-3 pr-3">Joined</th>
                  <th className="pb-3 text-right">Actions</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-white/10">
                {rows.map((u) => (
                  <tr key={u.id}>
                    <td className="py-3 pr-3 text-white font-semibold">{u.name}{isMe(u) && <span className="ml-2 text-[10px] text-zinc-500">(you)</span>}</td>
                    <td className="py-3 pr-3 text-zinc-300">{u.email}</td>
                    <td className="py-3 pr-3">
                      <select
                        value={u.role}
                        disabled={isMe(u) || busyId === u.id}
                        onChange={(e) => run(u.id, updateUserRole(u.id, e.target.value))}
                        aria-label={`Role for ${u.name}`}
                        className="bg-black/30 border border-white/15 rounded-lg px-2 py-1.5 text-xs text-white cursor-pointer disabled:opacity-50"
                      >
                        {ROLES.map((r) => <option key={r} value={r}>{r}</option>)}
                      </select>
                    </td>
                    <td className="py-3 pr-3"><StatusBadge status={u.status} /></td>
                    <td className="py-3 pr-3 text-zinc-300 whitespace-nowrap">{u.joined}</td>
                    <td className="py-3">
                      <div className="flex flex-wrap justify-end gap-1.5">
                        <ActionButton icon={Eye} label="View" onClick={() => open(u)} />
                        {decideButtons(u)}
                        <ActionButton icon={Trash2} label="Delete" tone="no" disabled={isMe(u) || busyId === u.id} onClick={() => remove(u)} />
                      </div>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        )}
      </Card>

      {view && (
        <Modal title={d?.name || 'User details'} onClose={() => setView(null)}>
          {view.loading ? (
            <p className="text-sm text-zinc-400">Loading…</p>
          ) : view.error ? (
            <p role="alert" className="text-sm text-rose-300">{view.error}</p>
          ) : (
            <>
              <div className="flex items-center gap-2"><StatusBadge status={d.status} /><span className="text-xs text-zinc-400">{d.role}</span></div>
              <DetailList rows={[['Email', d.email], ['Joined', d.joined], ['Wallet', `${d.currency} ${d.wallet}`], ['Registrations', d.registrationList.length]]} />
              {d.company && (
                <div>
                  <div className="text-[10px] uppercase tracking-[0.18em] text-zinc-500 mb-2">Company</div>
                  <DetailList rows={[['Name', d.company.name], ['Request status', d.company.status], ['Industry', d.company.category], ['Location', [d.company.city, d.company.country].filter(Boolean).join(', ')], ['Website', d.company.website]]} />
                </div>
              )}
              <div>
                <div className="text-[10px] uppercase tracking-[0.18em] text-zinc-500 mb-2">Registered events</div>
                {d.registrationList.length === 0 ? (
                  <p className="text-sm text-zinc-400">No event registrations.</p>
                ) : (
                  <ul className="space-y-1.5 text-sm">
                    {d.registrationList.map((r, i) => (
                      <li key={i} className="flex justify-between gap-3 rounded-lg bg-black/25 border border-white/10 px-3 py-2">
                        <span className="text-white truncate">{r.title}</span>
                        <span className="text-zinc-400 whitespace-nowrap">{fmtDateTime(r.registeredAt)}{r.paid > 0 ? ` · paid ${r.paid}` : ''}</span>
                      </li>
                    ))}
                  </ul>
                )}
              </div>
            </>
          )}
        </Modal>
      )}
    </div>
  );
}
