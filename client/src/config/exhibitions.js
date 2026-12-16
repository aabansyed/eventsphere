// Exhibition registration form ke options — Exhibitor portal aur state dono yahin se padhte hain.

export const OTHER_TOPIC = 'Other';
export const EXHIBITION_TYPES = ['Workshop', 'Event'];
export const FEE_OPTIONS = ['Free', 'Paid'];

// Har booth par ek din mein ye fixed slots hote hain
export const TIME_SLOTS = [
  '09:00 – 10:30 AM',
  '11:00 AM – 12:30 PM',
  '02:00 – 03:30 PM',
  '04:00 – 05:30 PM',
];

// Testing ke liye: 0 rehne dein. Agar 30 kar dein to app aise chalegi jaise 30 din aage ho gaye hain,
// aur jo exhibitions khatam ho jati hain wo Admin > Events se hat jaati hain aur booth/slot free ho jata hai.
export const DEMO_TIME_OFFSET_DAYS = 0;

const pad = (n) => String(n).padStart(2, '0');
export const toIsoDate = (d) => `${d.getFullYear()}-${pad(d.getMonth() + 1)}-${pad(d.getDate())}`;

// Kal se agle `count` din (booking aaj ke liye nahi hoti)
export const getBookableDates = (count = 14) => {
  const out = [];
  const base = new Date();
  for (let i = 1; i <= count; i += 1) {
    const d = new Date(base.getFullYear(), base.getMonth(), base.getDate() + i);
    out.push(toIsoDate(d));
  }
  return out;
};

// "2026-12-24" -> "Dec 24, 2026"
export const formatDate = (iso) => {
  if (!iso) return '';
  const [y, m, d] = iso.split('-').map(Number);
  return new Date(y, m - 1, d).toLocaleDateString('en-US', { month: 'short', day: '2-digit', year: 'numeric' });
};

// "2026-12-24" -> "Thu, Dec 24"
export const formatDateLong = (iso) => {
  if (!iso) return '';
  const [y, m, d] = iso.split('-').map(Number);
  return new Date(y, m - 1, d).toLocaleDateString('en-US', { weekday: 'short', month: 'short', day: '2-digit' });
};

// Abhi ka waqt (DEMO_TIME_OFFSET_DAYS ke saath)
export const getNow = () => new Date(Date.now() + DEMO_TIME_OFFSET_DAYS * 24 * 60 * 60 * 1000);

// Slot ka start/end minute nikalta hai: "11:00 AM – 12:30 PM" -> end 12:30 PM
const parseSlotEnd = (slot) => {
  const parts = String(slot || '').split('–');
  const last = parts[parts.length - 1] || '';
  const m = last.match(/(\d{1,2}):(\d{2})\s*(AM|PM)/i);
  if (!m) return null;
  let h = Number(m[1]) % 12;
  if (m[3].toUpperCase() === 'PM') h += 12;
  return { h, min: Number(m[2]) };
};

// Kya is exhibition ka date + time slot khatam ho chuka hai?
export const isExhibitionOver = (isoDate, timeSlot, now = getNow()) => {
  if (!isoDate) return false;
  const [y, m, d] = isoDate.split('-').map(Number);
  const end = parseSlotEnd(timeSlot);
  const endAt = end ? new Date(y, m - 1, d, end.h, end.min) : new Date(y, m - 1, d, 23, 59);
  return now >= endAt;
};