import { Eye, Mail, MailOpen, Reply, Trash2 } from 'lucide-react';
import { useEffect, useState } from 'react';
import { useAppState } from '../../context/AppStateContext';
import { useTheme } from '../../context/ThemeContext';
import StatusBadge from '../common/StatusBadge';
import { ActionBtn, DetailGrid, DetailModal, EmptyRow, FilterTabs, SearchBar, matches } from './AdminUi';

const FILTERS = ['All', 'Unread', 'Read'];

const fmtDateTime = (iso) =>
  new Date(iso).toLocaleString('en-US', { month: 'short', day: '2-digit', year: 'numeric', hour: '2-digit', minute: '2-digit' });

// Gmail compose window kholta hai: To aur Subject pehle se bhare hote hain
const gmailLink = (lead) => {
  const body = `Hi ${lead.name},\n\nThank you for contacting EventSphere (ref ${lead.ticketId}).\n\n\n\n--- Your message ---\n${lead.message}`;
  return `https://mail.google.com/mail/?view=cm&fs=1&to=${encodeURIComponent(lead.email)}&su=${encodeURIComponent(
    `Re: ${lead.subject}`
  )}&body=${encodeURIComponent(body)}`;
};

export default function ContactLeadsPanel({ searchQuery = '' }) {
  const { theme } = useTheme();
  const { contactLeads, setContactLeadRead, deleteContactLead } = useAppState();
  const [filter, setFilter] = useState('All');
  const [query, setQuery] = useState(searchQuery);
  useEffect(() => {
    setQuery(searchQuery);
  }, [searchQuery]);
  const [openId, setOpenId] = useState(null);

  const counts = {
    All: contactLeads.length,
    Unread: contactLeads.filter((l) => l.status === 'Unread').length,
    Read: contactLeads.filter((l) => l.status === 'Read').length,
  };

  const rows = contactLeads.filter(
    (l) =>
      (filter === 'All' || l.status === filter) &&
      matches(query, l.name, l.email, l.subject, l.category, l.message, l.ticketId)
  );

  const openLead = contactLeads.find((l) => l.id === openId);

  const view = (lead) => {
    setOpenId(lead.id);
    if (lead.status === 'Unread') setContactLeadRead(lead.id, true); // detail kholte hi read ho jata hai
  };

  const remove = (lead) => {
    if (window.confirm(`Delete the message from ${lead.name}?`)) {
      deleteContactLead(lead.id);
      if (openId === lead.id) setOpenId(null);
    }
  };

  return (
    <div className={`rounded-2xl border p-6 space-y-5 ${theme.cardClass}`}>
      <div className="flex flex-wrap items-center justify-between gap-4">
        <div>
          <h2 className="text-lg font-bold text-white">Contact Leads</h2>
          <p className="text-xs text-zinc-400 mt-0.5">Messages sent from the public Contact page.</p>
        </div>
        <SearchBar value={query} onChange={setQuery} placeholder="Search name, email, subject…" />
      </div>

      <FilterTabs options={FILTERS} value={filter} onChange={setFilter} counts={counts} />

      <div className="overflow-x-auto">
        <table className="w-full text-left text-xs">
          <thead className="text-zinc-400 border-b border-white/10">
            <tr>
              <th className="pb-3">From</th>
              <th className="pb-3">Topic & Subject</th>
              <th className="pb-3">Received</th>
              <th className="pb-3">Status</th>
              <th className="pb-3 text-right">Actions</th>
            </tr>
          </thead>
          <tbody className="divide-y divide-white/10">
            {rows.length === 0 && <EmptyRow colSpan={5} text="No contact messages match." />}
            {rows.map((lead) => (
              <tr key={lead.id} className={lead.status === 'Unread' ? 'bg-white/[0.03]' : ''}>
                <td className="py-3.5 pr-3">
                  <div className={`text-white ${lead.status === 'Unread' ? 'font-bold' : 'font-semibold'}`}>{lead.name}</div>
                  <div className="text-zinc-400">{lead.email}</div>
                </td>
                <td className="py-3.5 pr-3 max-w-[280px]">
                  <div className="text-zinc-300">{lead.category}</div>
                  <div className="text-white truncate">{lead.subject}</div>
                </td>
                <td className="py-3.5 pr-3 text-zinc-400 whitespace-nowrap">{fmtDateTime(lead.submittedAt)}</td>
                <td className="py-3.5 pr-3">
                  <StatusBadge status={lead.status} />
                </td>
                <td className="py-3.5 text-right">
                  <div className="flex flex-wrap justify-end gap-1.5">
                    <ActionBtn icon={Eye} label="View" onClick={() => view(lead)} />
                    {lead.status === 'Unread' ? (
                      <ActionBtn icon={MailOpen} label="Mark read" tone="ok" onClick={() => setContactLeadRead(lead.id, true)} />
                    ) : (
                      <ActionBtn icon={Mail} label="Mark unread" tone="warn" onClick={() => setContactLeadRead(lead.id, false)} />
                    )}
                    <ActionBtn icon={Reply} label="Reply on Gmail" href={gmailLink(lead)} />
                    <ActionBtn icon={Trash2} label="Delete" tone="danger" onClick={() => remove(lead)} />
                  </div>
                </td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>

      <DetailModal
        open={Boolean(openLead)}
        onClose={() => setOpenId(null)}
        title={openLead?.subject}
        subtitle={openLead ? `Ref ${openLead.ticketId} · ${fmtDateTime(openLead.submittedAt)}` : ''}
        footer={
          openLead && (
            <>
              <ActionBtn icon={Reply} label="Reply on Gmail" tone="ok" href={gmailLink(openLead)} />
              <ActionBtn
                icon={openLead.status === 'Read' ? Mail : MailOpen}
                label={openLead.status === 'Read' ? 'Mark unread' : 'Mark read'}
                onClick={() => setContactLeadRead(openLead.id, openLead.status !== 'Read')}
              />
              <ActionBtn icon={Trash2} label="Delete" tone="danger" onClick={() => remove(openLead)} />
            </>
          )
        }
      >
        {openLead && (
          <>
            <DetailGrid rows={[['Name', openLead.name], ['Email', openLead.email], ['Topic', openLead.category], ['Status', openLead.status]]} />
            <div>
              <div className="text-[10px] uppercase tracking-wider text-zinc-500 mb-1">Message</div>
              <p className="text-sm text-zinc-100 whitespace-pre-wrap leading-relaxed rounded-xl bg-black/25 border border-white/10 p-4">
                {openLead.message}
              </p>
            </div>
          </>
        )}
      </DetailModal>
    </div>
  );
}