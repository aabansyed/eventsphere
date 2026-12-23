import { motion } from 'framer-motion';
import { Send } from 'lucide-react';
import { useState } from 'react';
import PublicLayout from '../../components/layout/PublicLayout';
import PortalOrb from '../../components/portal/PortalOrb';
import { useAppState } from '../../context/AppStateContext';
import { useTheme } from '../../context/ThemeContext';
import { contactApi } from '../../services/api';
import {
  LIMITS,
  clean,
  rateLimit,
  validateEmail,
  validateName,
  validateText,
  waitText,
} from '../../utils/validation';
import './contact.css';

const OTHER = 'Other';

// Topic ke hisaab se envelope par desk ka naam
const TOPICS = {
  'Attendee Feedback': 'Delegate Concierge',
  'Exhibitor Pavilion Inquiry': 'Exhibitor Desk',
  'Organizer Enterprise Demo': 'Organizer Desk',
  'Technical Support': 'Support Desk',
  [OTHER]: 'Front Desk',
};

const DESKS = [
  { label: 'Exhibitor & organizer desk', value: 'operations@eventsphere.io' },
  { label: 'Global delegate concierge', value: '+1 (312) 555-0194' },
  { label: 'Exhibition operations HQ', value: '2301 S King Drive, Chicago, IL' },
];

const EMPTY = {
  name: '',
  email: '',
  category: 'Attendee Feedback',
  otherTopic: '',
  subject: '',
  message: '',
  company: '', // honeypot: insaan ko nahi dikhta
};

const check = (form) => {
  const errors = {
    name: validateName(form.name),
    email: validateEmail(form.email),
    otherTopic:
      form.category === OTHER ? validateText(form.otherTopic, { label: 'Your topic', min: 3, max: 60 }) : '',
    subject: validateText(form.subject, { label: 'Subject', min: 3, max: LIMITS.subject }),
    message: validateText(form.message, { label: 'Message', min: 10, max: LIMITS.message }),
  };
  return Object.fromEntries(Object.entries(errors).filter(([, v]) => v));
};

function Field({ id, label, error, extra, children }) {
  return (
    <div className={`cx-field ${error ? 'bad' : ''}`}>
      <label htmlFor={id}>
        <span>{label}</span>
        {extra && <span>{extra}</span>}
      </label>
      {children}
      {error && <p className="cx-err" role="alert">{error}</p>}
    </div>
  );
}

export default function ContactPage() {
  const { theme } = useTheme();
  const { addNotification } = useAppState();
  const [form, setForm] = useState(EMPTY);
  const [errors, setErrors] = useState({});
  const [formError, setFormError] = useState('');
  const [sending, setSending] = useState(false);
  const [sent, setSent] = useState(null); // { ticketId, emailSent, email }

  const bind = (key) => ({
    id: `cx-${key}`,
    name: key,
    value: form[key],
    disabled: sending || Boolean(sent),
    'aria-invalid': Boolean(errors[key]),
    onChange: (e) => {
      setForm((f) => ({ ...f, [key]: e.target.value }));
      setErrors((prev) => ({ ...prev, [key]: undefined }));
      setFormError('');
    },
    // Field chhorte hi us ki galti dikha do
    onBlur: () => setErrors((prev) => ({ ...prev, [key]: form[key] ? check(form)[key] : prev[key] })),
  });

  const submit = async (e) => {
    e.preventDefault();
    if (sending) return;
    const found = check(form);
    setErrors(found);
    if (Object.keys(found).length) return;

    const limit = rateLimit('contact', 3, 10 * 60 * 1000);
    if (!limit.ok) {
      setFormError(`Too many messages. Please try again in ${waitText(limit.retryInSec)}.`);
      return;
    }

    const payload = {
      name: clean(form.name),
      email: clean(form.email),
      category: form.category === OTHER ? clean(form.otherTopic) : form.category,
      subject: clean(form.subject),
      message: clean(form.message),
      company: form.company,
    };
    setSending(true);
    let res;
    try {
      res = await contactApi.submit(payload);
    } catch (err) {
      // 400 / 429 / server band: api client error throw karta hai
      setFormError(err.message);
      return;
    } finally {
      setSending(false);
    }
    if (!form.company) {
      // Lead backend mein save ho chuki hai: Admin > Contact Leads mein dikhegi
      addNotification('Feedback Submitted', `Support reference ${res.ticketId} created.`);
    }
    setSent({ ticketId: res.ticketId, emailSent: res.emailSent, email: payload.email });
  };

  const reset = () => {
    setForm(EMPTY);
    setErrors({});
    setSent(null);
  };

  const needed = ['name', 'email', 'subject', 'message', ...(form.category === OTHER ? ['otherTopic'] : [])];
  const invalid = check(form);
  const percent = Math.round((needed.filter((k) => !invalid[k]).length / needed.length) * 100);
  const today = new Date().toLocaleDateString('en-US', { month: 'short', day: '2-digit' });

  return (
    <PublicLayout>
      <div className="cx" style={{ '--c-accent': theme.accentHex, '--c-surface': theme.surfaceHex }}>
        <div className="cx-wrap">
          <header style={{ position: 'relative' }}>
            <PortalOrb />
            <p className="cx-kicker">Contact & feedback · The dispatch desk</p>
            <h1 className="cx-title font-display">
              Write to us.
              <br />
              <em>We write back.</em>
            </h1>
            <p className="cx-lead">
              Passes, booth bookings or organizer tools: fill in the letter and watch it get addressed to the right
              desk. We respond within 24 hours.
            </p>
          </header>

          <div className="cx-grid">
            <form className="cx-letter" onSubmit={submit} noValidate>
              <span className="cx-airmail" aria-hidden="true" />

              <div className="cx-row two">
                <Field id="cx-name" label="Full name" error={errors.name}>
                  <input {...bind('name')} type="text" maxLength={LIMITS.name} autoComplete="name" placeholder="Alex Mercer" />
                </Field>
                <Field id="cx-email" label="Email address" error={errors.email}>
                  <input {...bind('email')} type="email" maxLength={LIMITS.email} autoComplete="email" placeholder="alex@enterprise.com" />
                </Field>
              </div>

              <div className="cx-row two">
                <Field id="cx-category" label="Topic">
                  <select {...bind('category')}>
                    {Object.keys(TOPICS).map((t) => (
                      <option key={t} value={t}>{t}</option>
                    ))}
                  </select>
                </Field>
                {form.category === OTHER && (
                  <Field id="cx-otherTopic" label="Your topic" error={errors.otherTopic}>
                    <input {...bind('otherTopic')} type="text" maxLength={60} placeholder="Type your topic" />
                  </Field>
                )}
              </div>

              <div className="cx-row">
                <Field id="cx-subject" label="Subject" error={errors.subject}>
                  <input {...bind('subject')} type="text" maxLength={LIMITS.subject} placeholder="Booth A-102 specification inquiry" />
                </Field>
                <Field id="cx-message" label="Message" error={errors.message} extra={`${form.message.length}/${LIMITS.message}`}>
                  <textarea {...bind('message')} rows={5} maxLength={LIMITS.message} placeholder="Tell us about your event, booth requirement or feedback" />
                </Field>
              </div>

              <div className="cx-trap" aria-hidden="true">
                <input {...bind('company')} type="text" tabIndex={-1} autoComplete="off" />
              </div>

              {formError && <p className="cx-err" role="alert" style={{ marginBottom: 16 }}>{formError}</p>}

              <div className="cx-foot">
                <div className="cx-meter">
                  Letter {percent}% ready
                  <i><b style={{ width: `${percent}%` }} /></i>
                </div>
                {sent ? (
                  <button type="button" onClick={reset} className={`cursor-pointer rounded-full px-7 py-3 text-sm ${theme.outlineBtnClass}`}>
                    Write another
                  </button>
                ) : (
                  <button
                    type="submit"
                    disabled={sending}
                    className={`inline-flex cursor-pointer items-center gap-2 rounded-full px-8 py-3.5 text-sm font-semibold disabled:opacity-60 ${theme.primaryBtnClass}`}
                  >
                    <Send className="h-4 w-4" />
                    {sending ? 'Sending…' : 'Seal & send'}
                  </button>
                )}
              </div>
            </form>

            <aside className="cx-side">
              <motion.div
                className="cx-env"
                animate={sent ? { rotate: -2, y: -8 } : { rotate: 0, y: 0 }}
                transition={{ type: 'spring', stiffness: 160, damping: 14 }}
              >
                <div className="cx-from">{form.name || 'Your name'}<br />{form.email || 'your@email.com'}</div>
                <div className="cx-mark" aria-hidden="true">EventSphere<br />{today}</div>
                <div className="cx-stamp" aria-hidden="true">Priority<br />24h</div>
                <div className="cx-addr">
                  <small>To</small>
                  <div className="to font-display">{TOPICS[form.category]}</div>
                  <small>Regarding</small>
                  <div className="text-sm">{form.subject || 'Your subject appears here'}</div>
                </div>
                {sent && (
                  <motion.div
                    className="cx-sent font-display"
                    initial={{ scale: 2.4, opacity: 0, rotate: -24 }}
                    animate={{ scale: 1, opacity: 1, rotate: -10 }}
                    transition={{ type: 'spring', stiffness: 220, damping: 16 }}
                  >
                    Sent
                  </motion.div>
                )}
              </motion.div>

              <ol className="cx-route">
                <li className={sent ? 'on' : ''}>
                  {sent ? `Received · reference ${sent.ticketId}` : 'We receive your letter'}
                </li>
                <li className={sent?.emailSent ? 'on' : ''}>
                  {!sent && 'A thank-you email reaches your inbox'}
                  {sent?.emailSent && `Thank-you email sent to ${sent.email}`}
                  {sent && !sent.emailSent && 'Confirmation email could not be sent right now. Please note your reference.'}
                </li>
                <li>Our team responds within 24 hours</li>
              </ol>
              <p className="sr-only" aria-live="polite">{sent ? `Message sent. Reference ${sent.ticketId}.` : ''}</p>
            </aside>
          </div>

          <section className="cx-desks">
            {DESKS.map((d) => (
              <div key={d.label} className="cx-desk">
                <span>{d.label}</span>
                <strong className="font-display">{d.value}</strong>
              </div>
            ))}
          </section>
        </div>
      </div>
    </PublicLayout>
  );
}