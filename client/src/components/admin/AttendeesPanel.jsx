import { Check, Clock, Eye, Trash2, X } from 'lucide-react';
import { useEffect, useState } from 'react';
import { useAppState } from '../../context/AppStateContext';
import { useTheme } from '../../context/ThemeContext';
import StatusBadge from '../common/StatusBadge';
import { ActionBtn, DetailGrid, DetailModal, EmptyRow, FilterTabs, SearchBar, matches } from './AdminUi';

const FILTERS = ['All', 'Pending', 'Approved', 'Rejected'];
const ROLES = ['Attendee', 'Exhibitor', 'Admin / Organizer'];

/** Admin > Attendees: users ki table, role badalna, status filters, view / accept / reject / pending / delete. */
export default function AttendeesPanel({ searchQuery = '' }) {
  const { theme } = useTheme();
  const { users, updateUserRole, updateUserStatus, deleteUser, user: me } = useAppState();
  const [filter, setFilter] = useState('All');
  const [query, setQuery] = useState(searchQuery);
  useEffect(() => {
    setQuery(searchQuery);
  }, [searchQuery]);
  const [openId, setOpenId] = useState(null);
  const [error, setError] = useState('');

  const counts = FILTERS.reduce((acc, f) => ({ ...acc, [f]: f === 'All' ? users.length : users.filter((u) => u.status === f).length }), {});

  const rows = users.filter((u) => (filter === 'All' || u.status === filter) && matches(query, u.name, u.email, u.role));
  const open = users.find((u) => u.id === openId);

  const remove = async (u) => {
    if (!window.confirm(`Delete ${u.name}? Their login account will be removed too.`)) return;
    const res = await deleteUser(u.id);
    if (!res.ok) setError(res.error);
    else {
      setError('');
      if (openId === u.id) setOpenId(null);
    }
  };

  const statusButtons = (u) => (
    <>
      <ActionBtn icon={Check} label="Accept" tone="ok" disabled={u.status === 'Approved'} onClick={() => updateUserStatus(u.id, 'Approved')} />
      <ActionBtn icon={X} label="Reject" tone="danger" disabled={u.status === 'Rejected'} onClick={() => updateUserStatus(u.id, 'Rejected')} />
      <ActionBtn icon={Clock} label="Pending" tone="warn" disabled={u.status === 'Pending'} onClick={() => updateUserStatus(u.id, 'Pending')} />
    </>
  );

  return (
    <div className={`rounded-2xl border p-6 space-y-5 ${theme.cardClass}`}>
      <div className="flex flex-wrap items-center justify-between gap-4">
        <div>
          <h2 className="text-lg font-bold text-white">Registered Attendees & Platform Users</h2>
          <p className="text-xs text-zinc-400 mt-0.5">{users.length} accounts</p>
        </div>
        <SearchBar value={query} onChange={setQuery} placeholder="Search name, email, role…" />
      </div>

      <FilterTabs options={FILTERS} value={filter} onChange={setFilter} counts={counts} />

      {error && (
        <div className="px-4 py-2.5 rounded-xl bg-rose-500/15 border border-rose-500/35 text-xs text-rose-200">{error}</div>
      )}

      <div className="overflow-x-auto">
        <table className="w-full text-left text-xs">
          <thead className="text-zinc-400 border-b border-white/10">
            <tr>
              <th className="pb-3">Name & Email</th>
              <th className="pb-3">Assigned Role</th>
              <th className="pb-3">Joined</th>
              <th className="pb-3">Status</th>
              <th className="pb-3 text-right">Actions</th>
            </tr>
          </thead>
          <tbody className="divide-y divide-white/10">
            {rows.length === 0 && <EmptyRow colSpan={5} text="No users match." />}
            {rows.map((u) => (
              <tr key={u.id}>
                <td className="py-3.5 pr-3">
                  <div className="font-semibold text-white">{u.name}</div>
                  <div className="text-zinc-400">{u.email}</div>
                </td>
                <td className="py-3.5 pr-3">
                  <select
                    value={u.role}
                    onChange={(e) => updateUserRole(u.id, e.target.value)}
                    className={`px-2.5 py-1 rounded-lg text-xs border ${theme.inputClass}`}
                  >
                    {ROLES.map((r) => (
                      <option key={r}>{r}</option>
                    ))}
                  </select>
                </td>
                <td className="py-3.5 pr-3 text-zinc-400 whitespace-nowrap">{u.joined}</td>
                <td className="py-3.5 pr-3">
                  <StatusBadge status={u.status} />
                </td>
                <td className="py-3.5 text-right">
                  <div className="flex flex-wrap justify-end gap-1.5">
                    <ActionBtn icon={Eye} label="View" onClick={() => setOpenId(u.id)} />
                    {statusButtons(u)}
                    <ActionBtn
                      icon={Trash2}
                      label="Delete"
                      tone="danger"
                      disabled={me && me.email.toLowerCase() === u.email.toLowerCase()}
                      onClick={() => remove(u)}
                    />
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
        title={open?.name}
        subtitle={open?.email}
        footer={
          open && (
            <>
              {statusButtons(open)}
              <ActionBtn
                icon={Trash2}
                label="Delete"
                tone="danger"
                disabled={me && me.email.toLowerCase() === open.email.toLowerCase()}
                onClick={() => remove(open)}
              />
            </>
          )
        }
      >
        {open && (
          <>
            <div>
              <StatusBadge status={open.status} />
            </div>
            <DetailGrid rows={[['Name', open.name], ['Email', open.email], ['Role', open.role], ['Joined', open.joined], ['Account ID', open.id]]} />
            <label className="block text-xs">
              <span className="text-[10px] uppercase tracking-wider text-zinc-500">Change role</span>
              <select
                value={open.role}
                onChange={(e) => updateUserRole(open.id, e.target.value)}
                className={`mt-1 w-full px-3 py-2 rounded-xl text-xs border ${theme.inputClass}`}
              >
                {ROLES.map((r) => (
                  <option key={r}>{r}</option>
                ))}
              </select>
            </label>
          </>
        )}
      </DetailModal>
    </div>
  );
}