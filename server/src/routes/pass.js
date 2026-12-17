import { randomInt } from 'node:crypto';
import { Router } from 'express';
import { rateLimit } from 'express-rate-limit';
import { sendPass } from '../utils/mailer.js';

const router = Router();

const NAME_RE = /^\p{L}[\p{L}\p{M} .'-]{1,59}$/u;
const EMAIL_RE = /^[A-Za-z0-9._%+-]{1,64}@(?:[A-Za-z0-9](?:[A-Za-z0-9-]{0,61}[A-Za-z0-9])?\.)+[A-Za-z]{2,24}$/;
// Links aur HTML mana hain, taake is endpoint se spam na bheja ja sake
const BLOCKED_RE = /[<>]|https?:|www\./i;
// eslint-disable-next-line no-control-regex
const CONTROL_RE = /[\u0000-\u001F\u007F\u202A-\u202E\u2066-\u2069]/g;

const clean = (v) => (typeof v === 'string' ? v.replace(CONTROL_RE, ' ').trim() : '');
const fieldOk = (v, max) => v.length <= max && !BLOCKED_RE.test(v);

const limiter = rateLimit({
  windowMs: 15 * 60 * 1000,
  limit: 10,
  standardHeaders: 'draft-7',
  legacyHeaders: false,
  message: { message: 'Too many requests. Please try again later.' },
});

// Ek email par 24 ghante mein 5 passes
const sentTo = new Map();
const DAY = 24 * 60 * 60 * 1000;
const mayEmail = (email) => {
  const now = Date.now();
  if (sentTo.size > 5000) sentTo.clear();
  const hits = (sentTo.get(email) || []).filter((t) => now - t < DAY);
  if (hits.length >= 5) return false;
  sentTo.set(email, [...hits, now]);
  return true;
};

router.post('/', limiter, async (req, res) => {
  const body = req.body || {};
  const name = clean(body.name);
  const email = clean(body.email).toLowerCase();
  const title = clean(body.title);
  const date = clean(body.date);
  const time = clean(body.time);
  const venue = clean(body.venue);
  const price = Number(body.price) || 0;

  const valid =
    NAME_RE.test(name) &&
    email.length <= 254 &&
    EMAIL_RE.test(email) &&
    title.length >= 3 &&
    fieldOk(title, 120) &&
    fieldOk(date, 60) &&
    fieldOk(time, 60) &&
    fieldOk(venue, 160) &&
    price >= 0 &&
    price <= 10000;
  if (!valid) return res.status(400).json({ message: 'Invalid pass request.' });

  const passId = `ES-${randomInt(100000, 1000000)}`;
  let emailSent = false;
  try {
    if (mayEmail(email)) emailSent = await sendPass({ name, email, passId, title, date, time, venue, price });
  } catch (err) {
    console.error('Pass email failed:', err.message);
  }
  return res.status(201).json({ passId, emailSent });
});

export default router;