import { useState } from 'react';
import { EXHIBITION_TYPES, FEE_OPTIONS } from '../../config/exhibitions';
import { useAppState } from '../../context/AppStateContext';
import { useTheme } from '../../context/ThemeContext';
import { ActionButton, Modal } from '../common/UiKit';

/** Apni exhibition ki details badlo. Booth, date aur time slot lock hain (admin approval ke baad badle nahi jate). */
export default function EditExhibitionModal({ exhibition, onClose }) {
  const { theme } = useTheme();
  const { updateExhibition } = useAppState();
  const [form, setForm] = useState({
    topic: exhibition.topic,
    description: exhibition.description,
    type: exhibition.type,
    fee: exhibition.fee,
    feeAmount: exhibition.feeAmount || '',
  });
  const [error, setError] = useState('');
  const [busy, setBusy] = useState(false);
  const set = (k) => (e) => setForm((f) => ({ ...f, [k]: e.target.value }));
  const cls = `w-full rounded-xl border px-4 py-2.5 text-sm ${theme.inputClass}`;
  const label = 'mb-1.5 block text-xs font-medium text-zinc-300';

  const save = async () => {
    setBusy(true);
    const res = await updateExhibition(exhibition.id, {
      topic: form.topic,
      description: form.description,
      type: form.type,
      fee: form.fee,
      feeAmount: form.fee === 'Paid' ? Number(form.feeAmount) : 0,
    });
    setBusy(false);
    if (res.ok) onClose();
    else setError(res.error);
  };

  return (
    <Modal title="Edit exhibition" onClose={onClose} footer={<ActionButton label={busy ? 'Saving…' : 'Save changes'} tone="ok" disabled={busy} onClick={save} />}>
      <p className="text-xs text-zinc-400">
        Booth {exhibition.boothId}, {exhibition.date} and {exhibition.timeSlot} are locked. The fee cannot change once attendees have registered.
      </p>
      {error && <p role="alert" className="text-xs text-rose-300">{error}</p>}
      <div className="grid grid-cols-1 gap-4 md:grid-cols-2">
        <div className="md:col-span-2"><label className={label} htmlFor="ed-topic">Topic</label><input id="ed-topic" value={form.topic} onChange={set('topic')} maxLength={120} className={cls} /></div>
        <div className="md:col-span-2"><label className={label} htmlFor="ed-desc">Description</label><textarea id="ed-desc" rows={4} value={form.description} onChange={set('description')} className={cls} /></div>
        <div><label className={label} htmlFor="ed-type">Type</label><select id="ed-type" value={form.type} onChange={set('type')} className={cls}>{EXHIBITION_TYPES.map((t) => <option key={t}>{t}</option>)}</select></div>
        <div><label className={label} htmlFor="ed-fee">Fee</label><select id="ed-fee" value={form.fee} onChange={set('fee')} className={cls}>{FEE_OPTIONS.map((t) => <option key={t}>{t}</option>)}</select></div>
        {form.fee === 'Paid' && (
          <div className="md:col-span-2"><label className={label} htmlFor="ed-amount">Fee amount (USD)</label><input id="ed-amount" type="number" min={1} value={form.feeAmount} onChange={set('feeAmount')} className={cls} /></div>
        )}
      </div>
    </Modal>
  );
}
