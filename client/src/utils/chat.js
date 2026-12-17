/** Small helpers shared by the admin Messages page and the exhibitor Messages tab. */

export const chatKey = (email) => String(email || '').trim().toLowerCase();

export const initials = (name) =>
  String(name || '?')
    .split(/\s+/)
    .filter(Boolean)
    .slice(0, 2)
    .map((p) => p[0].toUpperCase())
    .join('') || '?';

const sameDay = (a, b) => a.toDateString() === b.toDateString();

/** "10:20 AM" today, "Yesterday", or "Oct 17". */
export function chatTime(iso, { withTime = true } = {}) {
  const d = new Date(iso);
  if (Number.isNaN(d.getTime())) return '';
  const now = new Date();
  const time = d.toLocaleTimeString('en-US', { hour: 'numeric', minute: '2-digit' });
  if (sameDay(d, now)) return time;
  const y = new Date(now);
  y.setDate(now.getDate() - 1);
  if (sameDay(d, y)) return withTime ? `Yesterday ${time}` : 'Yesterday';
  const date = d.toLocaleDateString('en-US', { month: 'short', day: 'numeric' });
  return withTime ? `${date}, ${time}` : date;
}

export function dayLabel(iso) {
  const d = new Date(iso);
  const now = new Date();
  if (sameDay(d, now)) return 'Today';
  const y = new Date(now);
  y.setDate(now.getDate() - 1);
  if (sameDay(d, y)) return 'Yesterday';
  return d.toLocaleDateString('en-US', { weekday: 'long', month: 'short', day: 'numeric' });
}   