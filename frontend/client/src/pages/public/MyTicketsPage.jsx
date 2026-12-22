import { Download, Mail, Ticket } from 'lucide-react';
import { useState } from 'react';
import { Link, Navigate } from 'react-router-dom';
import StatusBadge from '../../components/common/StatusBadge';
import PublicLayout from '../../components/layout/PublicLayout';
import { useAppState } from '../../context/AppStateContext';
import { useTheme } from '../../context/ThemeContext';

const symbol = (cur) => (!cur || cur === 'USD' ? '$' : `${cur} `);

/** Attendee ki saari tickets: ticket number, status, PDF download aur email. */
export default function MyTicketsPage() {
  const { theme } = useTheme();
  const { user, myTickets: tickets, downloadTicket, emailTicket } = useAppState();
  const [busy, setBusy] = useState('');
  const [notice, setNotice] = useState(null); // { id, ok, text }
  const [emailFor, setEmailFor] = useState(null); // registrationId
  const [email, setEmail] = useState('');

  if (!user) return <Navigate to="/signin" replace />;
  if (user.role !== 'attendee') return <Navigate to={user.role === 'admin' ? '/dashboard/admin' : '/dashboard/exhibitor'} replace />;

  const say = (id, res, okText) => setNotice({ id, ok: res.ok, text: res.ok ? okText : res.error });

  const download = async (t) => {
    setBusy(t.registrationId);
    const res = await downloadTicket(t.registrationId, t.ticketNo);
    setBusy('');
    say(t.registrationId, res, 'Ticket downloaded.');
  };

  const sendEmail = async (t) => {
    if (email.trim() && !/^\S+@\S+\.\S+$/.test(email.trim())) {
      return setNotice({ id: t.registrationId, ok: false, text: 'Enter a valid email address.' });
    }
    setBusy(t.registrationId);
    const res = await emailTicket(t.registrationId, email.trim());
    setBusy('');
    say(t.registrationId, res, `Ticket sent to ${res.sentTo}.`);
    if (res.ok) {
      setEmailFor(null);
      setEmail('');
    }
    return undefined;
  };

  return (
    <PublicLayout>
      <div className="mx-auto max-w-[1000px] px-6 pb-24 pt-32 sm:pt-36">
        <div className="flex items-center gap-3">
          <Ticket className={`h-6 w-6 ${theme.accentTextClass}`} />
          <h1 className="text-3xl font-semibold text-white">My tickets</h1>
        </div>
        <p className="mt-2 text-zinc-400">Every event you registered for. Download the PDF or have it emailed to you.</p>

        {tickets.length === 0 ? (
          <div className={`mt-10 rounded-2xl border p-10 text-center ${theme.cardClass}`}>
            <p className="text-zinc-300">You have no tickets yet.</p>
            <Link to="/events" className={`mt-5 inline-flex rounded-full px-6 py-2.5 text-sm font-semibold ${theme.primaryBtnClass}`}>
              Browse events
            </Link>
          </div>
        ) : (
          <div className="mt-8 space-y-5">
            {tickets.map((t) => (
              <article key={t.registrationId} className={`rounded-2xl border p-6 ${theme.cardClass}`}>
                <div className="flex flex-wrap items-start justify-between gap-3">
                  <div className="min-w-0">
                    <Link to={`/events/${t.expo.id}`} className="text-lg font-semibold text-white hover:underline">
                      {t.expo.title}
                    </Link>
                    <div className="mt-1 text-xs text-zinc-400">{t.expo.exhibitorName || t.expo.category}</div>
                  </div>
                  <StatusBadge status={t.status.charAt(0).toUpperCase() + t.status.slice(1)} />
                </div>

                <dl className="mt-5 grid grid-cols-2 gap-x-6 gap-y-3 text-sm sm:grid-cols-4">
                  {[
                    ['Ticket no', <span className="font-mono tracking-wider">{t.ticketNo}</span>],
                    ['Date', t.expo.slotDate ? t.expo.date : t.expo.date],
                    ['Time', t.expo.timeSlot || 'All day'],
                    ['Venue', t.expo.venue],
                    ['Booth', t.expo.boothId],
                    ['Price', t.paid > 0 ? `${symbol(t.expo.currency)}${t.paid}` : 'Free'],
                    ['Registered', new Date(t.registeredAt).toLocaleDateString('en-US', { month: 'short', day: '2-digit', year: 'numeric' })],
                    ['Event status', t.eventStatus],
                  ]
                    .filter(([, v]) => v)
                    .map(([k, v]) => (
                      <div key={k} className="min-w-0">
                        <dt className="text-[10px] uppercase tracking-[0.18em] text-zinc-500">{k}</dt>
                        <dd className="mt-0.5 break-words text-white">{v}</dd>
                      </div>
                    ))}
                </dl>

                <div className="mt-5 flex flex-wrap items-center gap-2 border-t border-white/10 pt-4">
                  <button
                    type="button"
                    disabled={!t.ticketAvailable || busy === t.registrationId}
                    onClick={() => download(t)}
                    className={`inline-flex cursor-pointer items-center gap-2 rounded-full px-5 py-2 text-xs font-semibold disabled:cursor-not-allowed disabled:opacity-50 ${theme.primaryBtnClass}`}
                  >
                    <Download className="h-3.5 w-3.5" /> Download PDF
                  </button>
                  <button
                    type="button"
                    disabled={!t.ticketAvailable}
                    onClick={() => {
                      setEmailFor(emailFor === t.registrationId ? null : t.registrationId);
                      setNotice(null);
                    }}
                    className="inline-flex cursor-pointer items-center gap-2 rounded-full border border-white/20 px-5 py-2 text-xs font-semibold text-zinc-200 hover:text-white disabled:cursor-not-allowed disabled:opacity-50"
                  >
                    <Mail className="h-3.5 w-3.5" /> Email ticket
                  </button>
                  {!t.ticketAvailable && (
                    <span className="text-xs text-zinc-500">
                      {t.status !== 'approved' ? `Ticket unavailable: registration ${t.status}.` : 'Ticket unavailable: this event has ended.'}
                    </span>
                  )}
                </div>

                {emailFor === t.registrationId && (
                  <div className="mt-3 flex flex-wrap items-center gap-2">
                    <input
                      type="email"
                      value={email}
                      onChange={(e) => setEmail(e.target.value)}
                      placeholder={`Leave empty to send to ${user.email}`}
                      aria-label="Send ticket to this email"
                      className={`min-w-[240px] flex-1 rounded-xl border px-4 py-2.5 text-sm ${theme.inputClass}`}
                    />
                    <button
                      type="button"
                      disabled={busy === t.registrationId}
                      onClick={() => sendEmail(t)}
                      className={`cursor-pointer rounded-full px-5 py-2.5 text-xs font-semibold disabled:opacity-60 ${theme.primaryBtnClass}`}
                    >
                      {busy === t.registrationId ? 'Sending…' : 'Send'}
                    </button>
                  </div>
                )}

                {notice?.id === t.registrationId && (
                  <p role="status" className={`mt-3 text-xs ${notice.ok ? 'text-emerald-300' : 'text-rose-300'}`}>{notice.text}</p>
                )}
              </article>
            ))}
          </div>
        )}
      </div>
    </PublicLayout>
  );
}
