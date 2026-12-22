import { Check, Eye, Trash2, X } from 'lucide-react';
import { useState } from 'react';
import { formatDate } from '../../config/exhibitions';
import { useAppState } from '../../context/AppStateContext';
import { useTheme } from '../../context/ThemeContext';
import StatusBadge from '../common/StatusBadge';
import Avatar from '../common/Avatar';
import { ActionBtn, DetailGrid, DetailModal, EmptyRow, FilterTabs, matches } from './AdminUi';

const FILTERS = ['All', 'Pending', 'Approved', 'Rejected'];

const feeLabel = (app) => (app.fee === 'Paid' ? `Paid $${app.feeAmount}` : 'Free');

/** Admin > Exhibition Request: "Register Exhibition" form se aayi requests. */
export default function ExhibitionRequestPanel({ searchQuery = '' }) {
  const { theme } = useTheme();
  const { applications, reviewApplication, deleteApplication, getPhoto } = useAppState();
  const [filter, setFilter] = useState('All');
  const [openId, setOpenId] = useState(null);

  const requests = applications.filter((a) => a.kind === 'exhibition');
  const rows = requests.filter(
    (a) =>
      (filter === 'All' || a.status === filter) &&
      matches(searchQuery, a.companyName, a.contactName, a.topic, a.type, a.boothId)
  );
  const openApp = requests.find((a) => a.id === openId);

  const approve = (app) => reviewApplication(app.id, 'Approved', app.preferredBooth);
  const reject = (app) => reviewApplication(app.id, 'Rejected');

  const remove = (app) => {
    const extra = app.status === 'Approved' ? ' It will also be removed from the Events page.' : '';
    if (window.confirm(`Delete the request "${app.topic}" from ${app.companyName}?${extra}`)) {
      deleteApplication(app.id);
      if (openId === app.id) setOpenId(null);
    }
  };

  const actions = (app) => (
    <>
      <ActionBtn icon={Check} label="Approve" tone="ok" disabled={app.status !== 'Pending'} onClick={() => approve(app)} />
      <ActionBtn icon={X} label="Reject" tone="warn" disabled={app.status !== 'Pending'} onClick={() => reject(app)} />
      <ActionBtn icon={Trash2} label="Delete" tone="danger" onClick={() => remove(app)} />
    </>
  );

  return (
    <div className={`rounded-2xl border p-6 space-y-5 ${theme.cardClass}`}>
      <div className="flex flex-wrap items-center justify-between gap-4">
        <h2 className="text-lg font-bold text-white">Exhibition Request</h2>
        <FilterTabs options={FILTERS} value={filter} onChange={setFilter} />
      </div>

      <div className="overflow-x-auto">
        <table className="w-full text-left text-xs">
          <thead className="text-zinc-400 border-b border-white/10">
            <tr>
              <th className="pb-3">Company</th>
              <th className="pb-3">Heading / Topic</th>
              <th className="pb-3">Type</th>
              <th className="pb-3">Fee</th>
              <th className="pb-3">Seats</th>
              <th className="pb-3">Booth</th>
              <th className="pb-3">Date & Time</th>
              <th className="pb-3">Status</th>
              <th className="pb-3 text-right">Actions</th>
            </tr>
          </thead>
          <tbody className="divide-y divide-white/10">
            {rows.length === 0 && <EmptyRow colSpan={9} text="No exhibition requests match." />}
            {rows.map((app) => (
              <tr key={app.id}>
                <td className="py-3.5 pr-3">
                  <div className="flex items-center gap-2.5">
                    <Avatar name={app.companyName} photo={getPhoto(app.email)} className="h-8 w-8 text-[10px]" />
                    <div>
                      <div className="font-semibold text-white">{app.companyName}</div>
                      <div className="text-zinc-400">{app.contactName} • {app.category}</div>
                    </div>
                  </div>
                </td>
                <td className="py-3.5 pr-3 text-white max-w-[200px] truncate">{app.topic}</td>
                <td className="py-3.5 pr-3 text-zinc-300">{app.type}</td>
                <td className="py-3.5 pr-3 text-zinc-300 whitespace-nowrap">{feeLabel(app)}</td>
                <td className="py-3.5 pr-3 text-zinc-300">{app.seats}</td>
                <td className="py-3.5 pr-3 text-white whitespace-nowrap">
                  <div>{app.boothId}</div>
                  <div className="text-zinc-400">{app.boothSize}</div>
                </td>
                <td className="py-3.5 pr-3 text-white whitespace-nowrap">
                  <div>{formatDate(app.date)}</div>
                  <div className="text-zinc-400">{app.timeSlot}</div>
                </td>
                <td className="py-3.5 pr-3"><StatusBadge status={app.status} /></td>
                <td className="py-3.5 text-right">
                  <div className="flex justify-end gap-1.5">
                    <ActionBtn icon={Eye} label="View" onClick={() => setOpenId(app.id)} />
                    {actions(app)}
                  </div>
                </td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>

      <DetailModal
        open={Boolean(openApp)}
        onClose={() => setOpenId(null)}
        title={openApp?.topic}
        subtitle={openApp ? `${openApp.companyName} · submitted ${formatDate(openApp.submittedAt)}` : ''}
        footer={openApp && actions(openApp)}
      >
        {openApp && (
          <>
            <DetailGrid
              rows={[
                ['Company', (
                  <span key="co" className="inline-flex items-center gap-2">
                    <Avatar name={openApp.companyName} photo={getPhoto(openApp.email)} className="h-8 w-8 text-[10px]" />
                    {openApp.companyName}
                  </span>
                )],
                ['Contact person', openApp.contactName],
                ['Email', openApp.email],
                ['City', openApp.city],
                ['Category', openApp.category],
                ['Type', openApp.type],
                ['Fee', feeLabel(openApp)],
                ['Seats', openApp.seats],
                ['Booth', `${openApp.boothId} (${openApp.boothSize})`],
                ['Date', formatDate(openApp.date)],
                ['Time slot', openApp.timeSlot],
                ['Status', openApp.status],
              ]}
            />
            <div>
              <div className="text-[10px] uppercase tracking-wider text-zinc-500 mb-1">Description / Overview</div>
              <p className="text-sm text-zinc-100 whitespace-pre-wrap leading-relaxed rounded-xl bg-black/25 border border-white/10 p-4">
                {openApp.description}
              </p>
            </div>
            <div>
              <div className="text-[10px] uppercase tracking-wider text-zinc-500 mb-1">Official poster</div>
              {openApp.poster ? (
                <img
                  src={openApp.poster}
                  alt={`${openApp.topic} poster`}
                  className="w-full max-w-xs rounded-xl border border-white/10"
                />
              ) : (
                <p className="text-sm text-zinc-400">No poster uploaded.</p>
              )}
            </div>
          </>
        )}
      </DetailModal>
    </div>
  );
}