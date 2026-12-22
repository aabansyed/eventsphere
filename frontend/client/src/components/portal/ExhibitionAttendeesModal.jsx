import { Check, Flag, Trash2, X } from 'lucide-react';
import { useEffect, useState } from 'react';
import { useAppState } from '../../context/AppStateContext';
import { useTheme } from '../../context/ThemeContext';
import StatusBadge from '../common/StatusBadge';
import { ActionButton, EmptyState, Modal, confirmDelete } from '../common/UiKit';

const cap = (s) => s.charAt(0).toUpperCase() + s.slice(1);

/** Exhibitor apni exhibition ke registered attendees manage karta hai: approve / reject / cancel / remove / report. */
export default function ExhibitionAttendeesModal({ exhibition, onClose }) {
  const { theme } = useTheme();
  const { fetchRegistrations, setRegistrationStatus, removeRegistration, reportAttendees } = useAppState();
  const [rows, setRows] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');
  const [ok, setOk] = useState('');
  const [busyId, setBusyId] = useState('');
  const [reporting, setReporting] = useState(false);
  const [complaint, setComplaint] = useState('');
  const [picked, setPicked] = useState([]); // report ke liye chune hue emails

  const load = async () => {
    const res = await fetchRegistrations(exhibition.id);
    setLoading(false);
    if (res.ok) setRows(res.data);
    else setError(res.error);
  };

  useEffect(() => {
    load();
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [exhibition.id]);

  const act = async (id, fn, done) => {
    setBusyId(id);
    setOk('');
    const res = await fn();
    setBusyId('');
    setError(res.ok ? '' : res.error);
    if (res.ok) {
      setOk(done);
      await load();
    }
  };

  const sendReport = async () => {
    if (!complaint.trim()) return setError('Write the complaint first.');
    setBusyId('report');
    const res = await reportAttendees(exhibition.id, complaint.trim(), picked);
    setBusyId('');
    setError(res.ok ? '' : res.error);
    if (res.ok) {
      setOk('Report sent to the organizer.');
      setReporting(false);
      setComplaint('');
      setPicked([]);
    }
    return undefined;
  };

  const counts = rows.reduce((acc, r) => ({ ...acc, [r.status]: (acc[r.status] || 0) + 1 }), {});

  return (
    <Modal
      title={`Attendees · ${exhibition.topic}`}
      onClose={onClose}
      footer={
        <>
          <ActionButton icon={Flag} label={reporting ? 'Cancel report' : 'Report to organizer'} onClick={() => { setReporting((v) => !v); setError(''); }} />
        </>
      }
    >
      <p className="text-xs text-zinc-400">
        {rows.length} registered · {counts.approved || 0} approved · {(counts.rejected || 0) + (counts.cancelled || 0)} rejected/cancelled.
        Rejecting, cancelling or removing an attendee refunds their payment and frees the seat.
      </p>
      {error && <p role="alert" className="text-xs text-rose-300">{error}</p>}
      {ok && <p role="status" className="text-xs text-emerald-300">{ok}</p>}

      {reporting && (
        <div className="space-y-2 rounded-xl border border-white/10 bg-black/25 p-4">
          <label className="block text-xs text-zinc-300" htmlFor="complaint">What happened?</label>
          <textarea id="complaint" rows={3} value={complaint} onChange={(e) => setComplaint(e.target.value)} className={`w-full rounded-xl border px-3 py-2 text-sm ${theme.inputClass}`} />
          <p className="text-[11px] text-zinc-500">Tick the attendees this is about (optional):</p>
          <div className="flex flex-wrap gap-2">
            {rows.map((r) => (
              <label key={r.id} className="flex cursor-pointer items-center gap-1.5 rounded-full border border-white/15 px-3 py-1 text-[11px] text-zinc-200">
                <input type="checkbox" checked={picked.includes(r.email)} onChange={() => setPicked((p) => (p.includes(r.email) ? p.filter((x) => x !== r.email) : [...p, r.email]))} />
                {r.email}
              </label>
            ))}
          </div>
          <ActionButton icon={Flag} label={busyId === 'report' ? 'Sending…' : 'Send report'} tone="no" disabled={busyId === 'report'} onClick={sendReport} />
        </div>
      )}

      {loading ? (
        <p className="text-sm text-zinc-400">Loading…</p>
      ) : rows.length === 0 ? (
        <EmptyState>No attendee has registered yet.</EmptyState>
      ) : (
        <div className="overflow-x-auto">
          <table className="w-full text-left text-xs">
            <thead className="border-b border-white/10 text-zinc-400">
              <tr>
                <th className="pb-2 pr-3">Attendee</th>
                <th className="pb-2 pr-3">Ticket</th>
                <th className="pb-2 pr-3">Status</th>
                <th className="pb-2 text-right">Actions</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-white/10">
              {rows.map((r) => {
                const final = r.status === 'rejected' || r.status === 'cancelled';
                return (
                  <tr key={r.id}>
                    <td className="py-2.5 pr-3"><div className="text-white">{r.name}</div><div className="text-zinc-500">{r.email}</div></td>
                    <td className="py-2.5 pr-3 font-mono text-zinc-300">{r.ticketNo}</td>
                    <td className="py-2.5 pr-3"><StatusBadge status={cap(r.status)} /></td>
                    <td className="py-2.5">
                      <div className="flex flex-wrap justify-end gap-1.5">
                        <ActionButton icon={Check} label="Approve" tone="ok" disabled={final || r.status === 'approved' || busyId === r.id} onClick={() => act(r.id, () => setRegistrationStatus(r.id, 'approved'), 'Registration approved.')} />
                        <ActionButton icon={X} label="Reject" tone="no" disabled={final || busyId === r.id} onClick={() => act(r.id, () => setRegistrationStatus(r.id, 'rejected'), 'Registration rejected and refunded.')} />
                        <ActionButton icon={Trash2} label="Remove" tone="no" disabled={busyId === r.id} onClick={() => confirmDelete(`${r.name} from this exhibition`) && act(r.id, () => removeRegistration(r.id), 'Attendee removed.')} />
                      </div>
                    </td>
                  </tr>
                );
              })}
            </tbody>
          </table>
        </div>
      )}
    </Modal>
  );
}
