import { X } from 'lucide-react';
import { useEffect, useMemo, useRef, useState } from 'react';
import { createPortal } from 'react-dom';
import { useAppState } from '../../context/AppStateContext';
import { useTheme } from '../../context/ThemeContext';
import {
  EXHIBITION_TYPES,
  FEE_OPTIONS,
  OTHER_TOPIC,
  TIME_SLOTS,
  formatDateLong,
  getBookableDates,
} from '../../config/exhibitions';
import { MAX_SEATS, MIN_EXHIBITION_SEATS } from '../../config/seats';
import { EXHIBITION_CATEGORIES } from '../../data/mockData';
import { readImageFile } from '../../utils/image';
import BoothPicker from './BoothPicker';

const TOPICS = EXHIBITION_CATEGORIES.map((c) => c.name);

const EMPTY = {
  topic: '',
  otherTopic: '',
  description: '',
  type: EXHIBITION_TYPES[0],
  fee: FEE_OPTIONS[0],
  feeAmount: '',
  seats: '',
  boothId: '',
  date: '',
  timeSlot: '',
  poster: '',
};

/**
 * "Register Exhibitions" modal.
 * Booth -> Date -> Time slot cascade hota hai:
 *  - Booth dropdown mein sirf Available booths aate hain.
 *  - Date booth select hone ke baad khulti hai.
 *  - Time slot date select hone ke baad khulta hai (jo slot pehle se liya ja chuka wo nahi dikhta).
 */
export default function RegisterExhibitionModal({ open, onClose }) {
  const { theme } = useTheme();
  const { booths, submitExhibition, getFreeSlots, refreshPublic } = useAppState();
  const [form, setForm] = useState(EMPTY);
  const [error, setError] = useState('');
  const [busy, setBusy] = useState(false);
  const [freeSlots, setFreeSlots] = useState([]);
  const [slotsLoading, setSlotsLoading] = useState(false);

  const closeRef = useRef(onClose);
  closeRef.current = onClose;

  // Sirf open hone par form reset hota hai (parent re-render par nahi)
  useEffect(() => {
    if (!open) return undefined;
    setForm(EMPTY);
    refreshPublic(); // booth list taza karo: sirf abhi Available booths dikhein
    setError('');
    const onKey = (e) => e.key === 'Escape' && closeRef.current();
    window.addEventListener('keydown', onKey);
    const prev = document.body.style.overflow;
    document.body.style.overflow = 'hidden';
    return () => {
      window.removeEventListener('keydown', onKey);
      document.body.style.overflow = prev;
    };
  }, [open]);

  const availableBooths = useMemo(() => booths.filter((b) => b.status === 'Available'), [booths]);
  const dates = useMemo(() => getBookableDates(14), []);

  // Cascade ka akhri step: us booth + date par kaun se slots free hain (backend se)
  useEffect(() => {
    if (!form.boothId || !form.date) {
      setFreeSlots([]);
      return undefined;
    }
    let cancelled = false;
    setSlotsLoading(true);
    getFreeSlots(form.boothId, form.date).then((slots) => {
      if (!cancelled) {
        setFreeSlots(slots);
        setSlotsLoading(false);
      }
    });
    return () => {
      cancelled = true;
    };
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [form.boothId, form.date]);

  if (!open) return null;

  const seatsOutOfRange =
    form.seats !== '' && (Number(form.seats) < MIN_EXHIBITION_SEATS || Number(form.seats) > MAX_SEATS);

  const pickPoster = async (e) => {
    const input = e.target;
    const file = input.files?.[0];
    if (!file) return;
    setError('');
    const res = await readImageFile(file, { maxSide: 1200, maxMB: 5 });
    if (!res.ok) {
      input.value = '';
      setError(res.error);
      setForm((p) => ({ ...p, poster: '' }));
      return;
    }
    setForm((p) => ({ ...p, poster: res.dataUrl }));
  };

  const set = (key) => (e) => {
    setError('');
    setForm((p) => ({ ...p, [key]: e.target.value }));
  };

  // Cascade: upar wali field badalne par neeche wali reset
  const setBooth = (id) => {
    setError('');
    setForm((p) => ({ ...p, boothId: id, date: '', timeSlot: '' }));
  };
  const setDate = (e) => {
    setError('');
    setForm((p) => ({ ...p, date: e.target.value, timeSlot: '' }));
  };

  const submit = async (e) => {
    e.preventDefault();
    if (!form.boothId) {
      setError('Please choose a booth.');
      return;
    }
    const topic = form.topic === OTHER_TOPIC ? form.otherTopic : form.topic;
    setBusy(true);
    const res = await submitExhibition({ ...form, topic });
    setBusy(false);
    if (!res.ok) {
      setError(res.error);
      return;
    }
    onClose();
  };

  const labelCls = 'block text-xs font-medium text-zinc-300 mb-1.5';
  const inputCls = `w-full px-4 py-2.5 rounded-xl text-sm border ${theme.inputClass} disabled:opacity-50 disabled:cursor-not-allowed`;

  return createPortal(
    <div
      className="fixed inset-0 z-[80] flex items-start sm:items-center justify-center overflow-y-auto bg-black/70 backdrop-blur-sm p-4"
      onMouseDown={(e) => e.target === e.currentTarget && onClose()}
      role="dialog"
      aria-modal="true"
      aria-labelledby="register-exhibition-title"
    >
      <form
        onSubmit={submit}
        className={`w-full max-w-4xl my-auto rounded-2xl border p-6 sm:p-8 space-y-5 ${theme.cardClass}`}
      >
        <div className="flex items-start justify-between gap-4 border-b border-white/10 pb-4">
          <div>
            <h2 id="register-exhibition-title" className="text-xl font-bold text-white">Register Exhibition</h2>
            <p className="text-xs text-zinc-400 mt-1">
              The organizer reviews your request. Once approved it is published on the Events page.
            </p>
          </div>
          <button
            type="button"
            onClick={onClose}
            aria-label="Close"
            className="p-2 rounded-lg text-zinc-400 hover:text-white hover:bg-white/10 cursor-pointer"
          >
            <X className="w-4 h-4" />
          </button>
        </div>

        {error && (
          <div role="alert" className="text-xs text-rose-300 bg-rose-500/15 border border-rose-500/35 rounded-xl px-3.5 py-2.5">
            {error}
          </div>
        )}

        <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
          <div className="md:col-span-2">
            <label className={labelCls} htmlFor="ex-topic">Heading / Topic</label>
            <select id="ex-topic" required value={form.topic} onChange={set('topic')} className={inputCls}>
              <option value="" disabled>Select a topic</option>
              {TOPICS.map((t) => (
                <option key={t} value={t}>{t}</option>
              ))}
              <option value={OTHER_TOPIC}>{OTHER_TOPIC}</option>
            </select>
          </div>

          {form.topic === OTHER_TOPIC && (
            <div className="md:col-span-2">
              <label className={labelCls} htmlFor="ex-other">Your topic</label>
              <input
                id="ex-other"
                type="text"
                required
                maxLength={80}
                value={form.otherTopic}
                onChange={set('otherTopic')}
                placeholder="Enter your own topic"
                className={inputCls}
              />
            </div>
          )}

          <div className="md:col-span-2">
            <label className={labelCls} htmlFor="ex-desc">Description / Overview</label>
            <textarea
              id="ex-desc"
              required
              rows={4}
              maxLength={1000}
              value={form.description}
              onChange={set('description')}
              placeholder="What will visitors see or learn? (at least 10 words)"
              className={inputCls}
            />
          </div>

          <div className="md:col-span-2">
            <label className={labelCls} htmlFor="ex-poster">Official poster</label>
            <input
              id="ex-poster"
              type="file"
              required={!form.poster}
              accept="image/jpeg,image/png,image/webp"
              onChange={pickPoster}
              className={`${inputCls} cursor-pointer file:mr-3 file:rounded-full file:border-0 file:bg-white/10 file:px-3 file:py-1 file:text-xs file:text-white`}
            />
            <p className="mt-1 text-xs text-zinc-500">JPG, PNG or WEBP, up to 5 MB. Shown on your event page after approval.</p>
            {form.poster && (
              <img src={form.poster} alt="Poster preview" className="mt-3 max-h-48 rounded-xl border border-white/10" />
            )}
          </div>

          <div>
            <label className={labelCls} htmlFor="ex-type">Type</label>
            <select id="ex-type" value={form.type} onChange={set('type')} className={inputCls}>
              {EXHIBITION_TYPES.map((t) => (
                <option key={t} value={t}>{t}</option>
              ))}
            </select>
          </div>

          <div>
            <label className={labelCls} htmlFor="ex-fee">Fee</label>
            <select id="ex-fee" value={form.fee} onChange={set('fee')} className={inputCls}>
              {FEE_OPTIONS.map((t) => (
                <option key={t} value={t}>{t}</option>
              ))}
            </select>
          </div>

          {form.fee === 'Paid' && (
            <div className="md:col-span-2">
              <label className={labelCls} htmlFor="ex-amount">Fee amount (USD)</label>
              <input
                id="ex-amount"
                type="number"
                required
                min={1}
                max={10000}
                step={1}
                value={form.feeAmount}
                onChange={set('feeAmount')}
                placeholder="e.g. 49"
                className={inputCls}
              />
            </div>
          )}

          <div className="md:col-span-2">
            <label className={labelCls} htmlFor="ex-seats">Seats</label>
            <input
              id="ex-seats"
              type="number"
              required
              min={MIN_EXHIBITION_SEATS}
              max={MAX_SEATS}
              step={1}
              value={form.seats}
              onChange={set('seats')}
              placeholder={`e.g. 200 (max ${MAX_SEATS})`}
              className={inputCls}
            />
            <p className={`mt-1 text-xs ${seatsOutOfRange ? 'text-rose-300' : 'text-zinc-500'}`}>
              Minimum {MIN_EXHIBITION_SEATS} seats. One room can hold at most {MAX_SEATS}.
            </p>
          </div>

          <div className="md:col-span-2">
            <span id="ex-booth" className={labelCls}>Booth</span>
            <BoothPicker booths={availableBooths} value={form.boothId} onChange={setBooth} />
          </div>

          <div>
            <label className={labelCls} htmlFor="ex-date">Date</label>
            <select
              id="ex-date"
              required
              disabled={!form.boothId}
              value={form.date}
              onChange={setDate}
              className={inputCls}
            >
              <option value="" disabled>{form.boothId ? 'Select a date' : 'Select a booth first'}</option>
              {dates.map((d) => (
                <option key={d} value={d}>{formatDateLong(d)}</option>
              ))}
            </select>
          </div>

          <div>
            <label className={labelCls} htmlFor="ex-slot">Time slot</label>
            <select
              id="ex-slot"
              required
              disabled={!form.date}
              value={form.timeSlot}
              onChange={set('timeSlot')}
              className={inputCls}
            >
              <option value="" disabled>
                {!form.date ? 'Select a date first' : slotsLoading ? 'Loading slots…' : freeSlots.length ? 'Select a time slot' : 'No slots left on this date'}
              </option>
              {freeSlots.map((s) => (
                <option key={s} value={s}>{s}</option>
              ))}
            </select>
          </div>
        </div>

        <div className="flex flex-col-reverse sm:flex-row sm:justify-end gap-3 pt-2 border-t border-white/10">
          <button
            type="button"
            onClick={onClose}
            className="px-6 py-2.5 rounded-full text-sm font-semibold border border-white/15 text-zinc-300 hover:text-white cursor-pointer"
          >
            Cancel
          </button>
          <button type="submit" disabled={busy} className={`px-6 py-2.5 rounded-full text-sm font-semibold cursor-pointer disabled:opacity-60 ${theme.primaryBtnClass}`}>
            {busy ? 'Submitting…' : 'Submit for approval'}
          </button>
        </div>
      </form>
    </div>,
    document.body
  );
}