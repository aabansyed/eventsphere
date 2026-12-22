// Saare forms ke validation rules ek jagah. Har validator error message deta hai, sahi ho to ''.
// Yaad rahe: browser ki checks sirf user ki madad ke liye hain, asli suraksha server par hoti hai.

export const LIMITS = { name: 60, email: 254, subject: 120, message: 2000, short: 80, description: 1000 };

const NAME_RE = /^\p{L}[\p{L}\p{M} .'-]{1,59}$/u;
const EMAIL_RE = /^[A-Za-z0-9._%+-]{1,64}@(?:[A-Za-z0-9](?:[A-Za-z0-9-]{0,61}[A-Za-z0-9])?\.)+[A-Za-z]{2,24}$/;
const WEBSITE_RE = /^(https?:\/\/)?([A-Za-z0-9-]+\.)+[A-Za-z]{2,24}(:\d{2,5})?([/?#][^\s<>"']*)?$/i;
const HTML_RE = /<\s*\/?\s*[a-z!][^>]*>|<\s*script|javascript\s*:/i;
// eslint-disable-next-line no-control-regex
const CONTROL_RE = /[\u0000-\u0008\u000B\u000C\u000E-\u001F\u007F\u202A-\u202E\u2066-\u2069]/g;

/** Chhupe hue control characters hata kar trim karta hai. */
export const clean = (value) => String(value ?? '').replace(CONTROL_RE, '').trim();

export const validateName = (value, label = 'Full name') => {
  const v = clean(value);
  if (!v) return `${label} is required.`;
  return NAME_RE.test(v) ? '' : `${label}: use 2-60 letters, spaces, dots, apostrophes or hyphens.`;
};

export const validateEmail = (value) => {
  const v = clean(value);
  if (!v) return 'Email address is required.';
  return v.length <= LIMITS.email && !v.includes('..') && EMAIL_RE.test(v) ? '' : 'Enter a valid email address.';
};

export const validateText = (value, { label = 'This field', min = 1, max = LIMITS.short, required = true } = {}) => {
  const v = clean(value);
  if (!v) return required ? `${label} is required.` : '';
  if (HTML_RE.test(v)) return `${label} cannot contain HTML or scripts.`;
  if (v.length < min) return `${label} needs at least ${min} characters.`;
  return v.length > max ? `${label} can be at most ${max} characters.` : '';
};

/** Lafz gintay hain (sirf nishan / dashes lafz nahi mane jate). */
export const countWords = (value) => clean(value).split(/\s+/).filter((w) => /[\p{L}\p{N}]/u.test(w)).length;

/** Phone optional hai: 7 se 15 digits, shuru mein + aur beech mein space / dash chalta hai. */
export const validatePhone = (value) => {
  const v = clean(value);
  if (!v) return '';
  const digits = v.replace(/\D/g, '').length;
  return /^\+?[0-9][0-9 ()-]*$/.test(v) && digits >= 7 && digits <= 15 ? '' : 'Enter a valid phone number, like +92 300 1234567.';
};

export const validateWebsite = (value) => {
  const v = clean(value);
  if (!v) return '';
  return v.length <= 200 && WEBSITE_RE.test(v) ? '' : 'Enter a valid website, like example.com.';
};

/** Sirf naye passwords ke liye (purane accounts sign in kar sakte hain). */
export const validateNewPassword = (value) => {
  const v = String(value || '');
  if (v.length < 8 || v.length > 72) return 'Use 8 to 72 characters.';
  return /[A-Za-z]/.test(v) && /\d/.test(v) ? '' : 'Include at least one letter and one number.';
};

/**
 * Browser-side rate limit: `windowMs` mein zyada se zyada `max` baar.
 * Return: { ok: true } ya { ok: false, retryInSec }.
 */
export function rateLimit(key, max, windowMs) {
  const storageKey = `eventsphere_rl_${key}`;
  const now = Date.now();
  let hits = [];
  try {
    hits = JSON.parse(localStorage.getItem(storageKey) || '[]').filter((t) => now - t < windowMs);
  } catch {
    hits = [];
  }
  if (hits.length >= max) return { ok: false, retryInSec: Math.ceil((windowMs - (now - hits[0])) / 1000) };
  try {
    localStorage.setItem(storageKey, JSON.stringify([...hits, now]));
  } catch {
    // Ignore storage errors
  }
  return { ok: true };
}

export const waitText = (sec) => (sec > 90 ? `${Math.ceil(sec / 60)} minutes` : `${sec} seconds`);