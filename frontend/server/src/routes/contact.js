import { randomInt } from 'node:crypto';
import { Router } from 'express';
import { rateLimit } from 'express-rate-limit';
import { sendThankYou } from '../utils/mailer.js';

const router = Router();

// Rules client/src/utils/validation.js jaise hi hain. Server par dobara check zaroori hai.
const NAME_RE = /^\p{L}[\p{L}\p{M} .'-]{1,59}$/u;
const EMAIL_RE = /^[A-Za-z0-9._%+-]{1,64}@(?:[A-Za-z0-9](?:[A-Za-z0-9-]{0,61}[A-Za-z0-9])?\.)+[A-Za-z]{2,24}$/;
const HTML_RE = /<\s*\/?\s*[a-z!][^>]*>|<\s*script|javascript\s*:/i;
// eslint-disable-next-line no-control-regex
const CONTROL_RE = /[\u0000-\u0008\u000B\u000C\u000E-\u001F\u007F\u202A-\u202E\u2066-\u2069]/g;

const clean = (v) => (typeof v === 'string' ? v.replace(CONTROL_RE, '').trim() : '');
const textOk = (v, min, max) => v.length >= min && v.length <= max && !HTML_RE.test(v);

// Ek IP se 15 minute mein 5 messages
const limiter = rateLimit({
  windowMs: 15 * 60 * 1000,
  limit: 5,
  standardHeaders: 'draft-7',
  legacyHeaders: false,
  message: { message: 'Too many messages. Please try again in 15 minutes.' },
});

// Ek email address par 24 ghante mein 3 thank-you emails (memory mein, restart par reset)
const sentTo = new Map();
const DAY = 24 * 60 * 60 * 1000;
const mayEmail = (email) => {
  const now = Date.now();
  if (sentTo.size > 5000) sentTo.clear();
  const hits = (sentTo.get(email) || []).filter((t) => now - t < DAY);
  if (hits.length >= 3) return false;
  sentTo.set(email, [...hits, now]);
  return true;
};

router.post('/', limiter, async (req, res) => {
  const body = req.body || {};
  const ticketId = `TKT-${randomInt(100000, 1000000)}`;

  // Honeypot: ye field insaan ko dikhti hi nahi, sirf bots bharte hain
  if (clean(body.company)) return res.status(201).json({ ticketId, emailSent: false });

  const name = clean(body.name);
  const email = clean(body.email).toLowerCase();
  const category = clean(body.category);
  const subject = clean(body.subject);
  const message = clean(body.message);

  const valid =
    NAME_RE.test(name) &&
    email.length <= 254 &&
    !email.includes('..') &&
    EMAIL_RE.test(email) &&
    textOk(category, 3, 60) &&
    textOk(subject, 3, 120) &&
    textOk(message, 10, 2000);
  if (!valid) return res.status(400).json({ message: 'Please check the form fields and try again.' });

  let emailSent = false;
  try {
    if (mayEmail(email)) emailSent = await sendThankYou({ name, email, ticketId });
  } catch (err) {
    console.error('Thank-you email failed:', err.message);
  }
  return res.status(201).json({ ticketId, emailSent });
});

export default router;