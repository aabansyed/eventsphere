import { CheckCircle2, Send } from 'lucide-react';
import { useState } from 'react';
import PublicLayout from '../../components/layout/PublicLayout';
import Reveal from '../../components/motion/Reveal';
import PageHero from '../../components/page/PageHero';
import { PAGE_IMAGES } from '../../config/homeImages';
import { useAppState } from '../../context/AppStateContext';
import { useTheme } from '../../context/ThemeContext';
import { contactApi } from '../../services/api';

const DESKS = [
  { label: 'Exhibitor & organizer desk', value: 'operations@eventsphere.io' },
  { label: 'Global delegate concierge', value: '+1 (312) 555-0194' },
  { label: 'Exhibition operations HQ', value: '2301 S King Drive, Chicago, IL' },
];

// Underline-style fields: box nahi, sirf neeche ek line
const field =
  'w-full border-0 border-b border-white/20 bg-transparent py-3 text-sm text-white outline-none transition placeholder:text-zinc-600 focus:border-[#F0C86E]';
const label = 'block text-[11px] font-medium uppercase tracking-[0.18em] text-zinc-400';

export default function ContactPage() {
  const { theme } = useTheme();
  const { addNotification, addContactLead } = useAppState();

  const [form, setForm] = useState({
    name: '',
    email: '',
    category: 'Attendee Feedback',
    subject: '',
    message: '',
  });
  const [errors, setErrors] = useState({});
  const [submittedTicket, setSubmittedTicket] = useState(null);

  const validate = () => {
    const next = {};
    if (!form.name.trim()) next.name = 'Full name is required';
    if (!form.email.includes('@')) next.email = 'Valid email address is required';
    if (!form.subject.trim()) next.subject = 'Subject is required';
    if (form.message.trim().length < 10) next.message = 'Please enter at least 10 characters';
    setErrors(next);
    return Object.keys(next).length === 0;
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    if (!validate()) return;
    const res = await contactApi.submit(form);
    // Admin portal ke "Contact Leads" mein bhi ye message dikhega
    addContactLead({ ...form, ticketId: res.ticketId });
    setSubmittedTicket(res.ticketId);
    addNotification('Feedback Submitted', `Support reference ${res.ticketId} created.`);
  };

  const plain = { boxShadow: 'none' };

  return (
    <PublicLayout>
      <PageHero
        index="06"
        crumb="Contact"
        eyebrow="Contact & feedback"
        title="Let's talk about"
        accent="your next expo."
        description="Questions about passes, booth bookings or organizer tools? Write to us and the right desk will reply."
        image={PAGE_IMAGES.contact}
      />

      <div className="mx-auto max-w-[1380px] px-6 py-20 lg:px-12">
        <div className="grid gap-16 lg:grid-cols-12">
          {/* Desks */}
          <div className="lg:col-span-5">
            <Reveal>
              <span className={`text-[11px] font-semibold uppercase tracking-[0.24em] ${theme.accentTextClass}`}>
                Reach us directly
              </span>
            </Reveal>
            <div className="mt-6">
              {DESKS.map((d, i) => (
                <Reveal key={d.label} delay={i * 0.1} y={20}>
                  <div className="border-t border-white/15 py-7">
                    <p className="text-[11px] uppercase tracking-[0.18em] text-zinc-500">{d.label}</p>
                    <p className="font-display mt-2 break-words text-3xl text-white">{d.value}</p>
                  </div>
                </Reveal>
              ))}
              <div className="border-t border-white/15" />
            </div>
          </div>

          {/* Form */}
          <Reveal x={40} y={0} delay={0.1} className="lg:col-span-7">
            {submittedTicket ? (
              <div className="py-10">
                <CheckCircle2 className={`mb-6 h-10 w-10 ${theme.accentTextClass}`} />
                <h2 className="text-5xl text-white">Thank you for writing in.</h2>
                <p className={`mt-4 max-w-md text-base leading-relaxed ${theme.textMutedClass}`}>
                  Your message is logged under reference{' '}
                  <span className="font-semibold text-white">{submittedTicket}</span>. Our team will follow up at{' '}
                  {form.email}.
                </p>
                <button
                  type="button"
                  onClick={() => {
                    setSubmittedTicket(null);
                    setForm({ name: '', email: '', category: 'Attendee Feedback', subject: '', message: '' });
                  }}
                  className={`mt-8 cursor-pointer rounded-full px-7 py-3 text-sm ${theme.outlineBtnClass}`}
                >
                  Send another message
                </button>
              </div>
            ) : (
              <form onSubmit={handleSubmit} className="space-y-8" noValidate>
                <h2 className="text-4xl text-white sm:text-5xl">Send an inquiry.</h2>

                <div className="grid gap-8 sm:grid-cols-2">
                  <div>
                    <label className={label}>Full name</label>
                    <input
                      type="text"
                      value={form.name}
                      onChange={(e) => setForm({ ...form, name: e.target.value })}
                      placeholder="Alex Mercer"
                      style={plain}
                      className={field}
                    />
                    {errors.name && <p className="mt-1 text-xs text-rose-400">{errors.name}</p>}
                  </div>
                  <div>
                    <label className={label}>Email address</label>
                    <input
                      type="email"
                      value={form.email}
                      onChange={(e) => setForm({ ...form, email: e.target.value })}
                      placeholder="alex@enterprise.com"
                      style={plain}
                      className={field}
                    />
                    {errors.email && <p className="mt-1 text-xs text-rose-400">{errors.email}</p>}
                  </div>
                </div>

                <div className="grid gap-8 sm:grid-cols-2">
                  <div>
                    <label className={label}>Topic</label>
                    <select
                      value={form.category}
                      onChange={(e) => setForm({ ...form, category: e.target.value })}
                      style={plain}
                      className={`${field} cursor-pointer`}
                    >
                      <option className="bg-[#171717]">Attendee Feedback</option>
                      <option className="bg-[#171717]">Exhibitor Pavilion Inquiry</option>
                      <option className="bg-[#171717]">Organizer Enterprise Demo</option>
                      <option className="bg-[#171717]">Technical Support</option>
                    </select>
                  </div>
                  <div>
                    <label className={label}>Subject</label>
                    <input
                      type="text"
                      value={form.subject}
                      onChange={(e) => setForm({ ...form, subject: e.target.value })}
                      placeholder="Booth A-102 specification inquiry"
                      style={plain}
                      className={field}
                    />
                    {errors.subject && <p className="mt-1 text-xs text-rose-400">{errors.subject}</p>}
                  </div>
                </div>

                <div>
                  <label className={label}>Message</label>
                  <textarea
                    rows={4}
                    value={form.message}
                    onChange={(e) => setForm({ ...form, message: e.target.value })}
                    placeholder="Tell us about your event, booth requirement or feedback"
                    style={plain}
                    className={`${field} resize-none`}
                  />
                  {errors.message && <p className="mt-1 text-xs text-rose-400">{errors.message}</p>}
                </div>

                <button
                  type="submit"
                  className={`inline-flex cursor-pointer items-center gap-2 rounded-full px-8 py-3.5 text-sm font-semibold ${theme.primaryBtnClass}`}
                >
                  <Send className="h-4 w-4" />
                  <span>Send message</span>
                </button>
              </form>
            )}
          </Reveal>
        </div>
      </div>
    </PublicLayout>
  );
}