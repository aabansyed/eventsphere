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