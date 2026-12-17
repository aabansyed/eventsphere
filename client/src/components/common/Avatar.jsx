// User ki uploaded photo; photo na ho to naam ke pehle harf.
const initials = (name) =>
  String(name || '').split(/\s+/).filter(Boolean).slice(0, 2).map((p) => p[0].toUpperCase()).join('') || '?';

export default function Avatar({ name, photo, className = 'h-9 w-9 text-xs' }) {
  return photo ? (
    <img src={photo} alt={name || 'Profile photo'} className={`shrink-0 rounded-full border border-white/20 object-cover ${className}`} />
  ) : (
    <span
      role="img"
      aria-label={name || 'Profile'}
      className={`inline-flex shrink-0 items-center justify-center rounded-full border border-white/20 bg-white/10 font-bold text-white ${className}`}
    >
      {initials(name)}
    </span>
  );
}