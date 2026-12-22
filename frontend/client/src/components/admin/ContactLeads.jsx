import { Eye, Mail, MailOpen, Trash2 } from 'lucide-react';
import { useState } from 'react';
import { useAppState } from '../../context/AppStateContext';
import StatusBadge from '../common/StatusBadge';
import { ActionButton, Card, DetailList, EmptyState, FilterTabs, Modal, PageHeader, SearchBox, confirmDelete, fmtDateTime, useFilter } from './AdminUi';

// Gmail compose window kholta hai: to, subject aur purana message pehle se bhara hua
export const gmailReplyUrl = (lead) => {
  const body = `Hi ${lead.name},\n\n\n\n---\nOn ${fmtDateTime(lead.createdAt)} you wrote:\n${lead.message}`;
  return `https://mail.google.com/mail/?view=cm&fs=1&to=${encodeURIComponent(lead.email)}&su=${encodeURIComponent(`Re: ${lead.subject}`)}&body=${encodeURIComponent(body)}`;
};

export default function ContactLeads({ globalQuery }) {
  const { contactLeads, markLeadRead, deleteLead } = useAppState();
  const [filter, setFilter] = useState('All');
  const [local, setLocal] = useState('');
  const [view, setView] = useState(null);
  const [error, setError] = useState('');

  const q = useFilter(globalQuery, local);
  const counts = {
    All: contactLeads.length,
    Unread: contactLeads.filter((l) => !l.isRead).length,
    Read: contactLeads.filter((l) => l.isRead).length,
  };
  const rows = contactLeads.filter((l) => {
    if (filter === 'Unread' && l.isRead) return false;
    if (filter === 'Read' && !l.isRead) return false;
    return !q || [l.name, l.email, l.subject, l.category, l.message].some((v) => String(v).toLowerCase().includes(q));
  });

  const run = async (promise) => {
    const res = await promise;
    setError(res.ok ? '' : res.error);
    return res;
  };

  const openLead = async (lead) => {
    setView(lead);
    if (!lead.isRead) await run(markLeadRead(lead.id, true));
  };

  const remove = async (lead) => {
    if (!confirmDelete(`the message from ${lead.name}`)) return;
    const res = await run(deleteLead(lead.id));
    if (res.ok) setView(null);
  };

  const current = view && (contactLeads.find((l) => l.id === view.id) || view);

  return (
    <div className="space-y-6">
      <PageHeader title="Contact Leads" subtitle="Messages sent from the public Contact page." />
      <Card className="space-y-4">
        <div className="flex flex-wrap items-center justify-between gap-3">
          <FilterTabs options={['All', 'Unread', 'Read']} value={filter} onChange={setFilter} counts={counts} />
          <SearchBox value={local} onChange={setLocal} placeholder="Search name, email, subject…" />
        </div>
        {error && <p role="alert" className="text-xs text-rose-300">{error}</p>}

        {rows.length === 0 ? (
          <EmptyState>{contactLeads.length ? 'No messages match your filter.' : 'No contact messages yet.'}</EmptyState>
        ) : (
          <div className="overflow-x-auto">
            <table className="w-full text-left text-xs">
              <thead className="text-zinc-400 border-b border-white/10">
                <tr>
                  <th className="pb-3 pr-3">Status</th>
                  <th className="pb-3 pr-3">From</th>
                  <th className="pb-3 pr-3">Subject</th>
                  <th className="pb-3 pr-3">Received</th>
                  <th className="pb-3 text-right">Actions</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-white/10">
                {rows.map((l) => (
                  <tr key={l.id} className={l.isRead ? '' : 'bg-white/[0.03]'}>
                    <td className="py-3 pr-3"><StatusBadge status={l.isRead ? 'Read' : 'Unread'} /></td>
                    <td className="py-3 pr-3">
                      <div className={`text-white ${l.isRead ? '' : 'font-semibold'}`}>{l.name}</div>
                      <div className="text-zinc-400">{l.email}</div>
                    </td>
                    <td className="py-3 pr-3 max-w-[260px]">
                      <div className="text-white truncate">{l.subject}</div>
                      <div className="text-zinc-500">{l.category}</div>
                    </td>
                    <td className="py-3 pr-3 text-zinc-300 whitespace-nowrap">{fmtDateTime(l.createdAt)}</td>
                    <td className="py-3">
                      <div className="flex flex-wrap justify-end gap-1.5">
                        <ActionButton icon={Eye} label="View" onClick={() => openLead(l)} />
                        <ActionButton
                          icon={l.isRead ? Mail : MailOpen}
                          label={l.isRead ? 'Mark unread' : 'Mark as read'}
                          onClick={() => run(markLeadRead(l.id, !l.isRead))}
                        />
                        <ActionButton icon={Mail} label="Reply on Gmail" tone="info" href={gmailReplyUrl(l)} />
                        <ActionButton icon={Trash2} label="Delete" tone="no" onClick={() => remove(l)} />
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
          title={current.subject}
          onClose={() => setView(null)}
          footer={
            <>
              <ActionButton icon={Trash2} label="Delete" tone="no" onClick={() => remove(current)} />
              <ActionButton icon={Mail} label="Reply on Gmail" tone="info" href={gmailReplyUrl(current)} />
            </>
          }
        >
          <DetailList
            rows={[
              ['From', current.name],
              ['Email', current.email],
              ['Category', current.category],
              ['Received', fmtDateTime(current.createdAt)],
            ]}
          />
          <div>
            <div className="text-[10px] uppercase tracking-[0.18em] text-zinc-500 mb-1.5">Message</div>
            <p className="text-sm text-zinc-200 whitespace-pre-wrap rounded-xl bg-black/25 border border-white/10 p-4">{current.message}</p>
          </div>
        </Modal>
      )}
    </div>
  );
}
