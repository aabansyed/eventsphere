import { CheckCircle2, Mail, MapPin, MessageSquare, Phone, Send } from 'lucide-react';
import { useState } from 'react';
import PublicLayout from '../../components/layout/PublicLayout';
import { useAppState } from '../../context/AppStateContext';
import { useTheme } from '../../context/ThemeContext';
import { contactApi } from '../../services/api';

export default function ContactPage() {
  const { theme } = useTheme();
  const { addNotification } = useAppState();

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
    setSubmittedTicket(res.ticketId);
    addNotification('Feedback Submitted', `Support reference ${res.ticketId} created.`);
  };

  return (
    <PublicLayout>
      <div className="max-w-[1380px] mx-auto px-6 lg:px-12 py-14">
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-10">
          {/* Left Info */}
          <div className="lg:col-span-5 space-y-6">
            <div>
              <span className={`text-xs font-semibold uppercase tracking-[0.16em] ${theme.accentTextClass}`}>
                Contact & Feedback
              </span>
              <h1 className="text-3xl sm:text-4xl font-bold text-white mt-2 mb-3">
                Connect with EventSphere Operations
              </h1>
              <p className={`text-sm leading-relaxed ${theme.textMutedClass}`}>
                Have questions about expo passes, exhibitor pavilion bookings, or organizer tools?
                Submit feedback or contact our regional exhibition desks.
              </p>
            </div>

            <div className="space-y-4">
              {[
                { icon: Mail, title: 'Exhibitor & Organizer Desk', detail: 'operations@eventsphere.io' },
                { icon: Phone, title: 'Global Delegate Concierge', detail: '+1 (312) 555-0194' },
                { icon: MapPin, title: 'Exhibition Operations HQ', detail: '2301 S King Drive, Chicago, IL' },
              ].map((item) => {
                const Icon = item.icon;
                return (
                  <div key={item.title} className={`rounded-2xl border p-4 flex items-center gap-4 ${theme.cardClass}`}>
                    <div className={`w-10 h-10 rounded-xl border flex items-center justify-center shrink-0 ${theme.iconBoxClass}`}>
                      <Icon className="w-4 h-4" />
                    </div>
                    <div>
                      <div className="text-xs text-zinc-400">{item.title}</div>
                      <div className="text-sm font-semibold text-white">{item.detail}</div>
                    </div>
                  </div>
                );
              })}
            </div>
          </div>

          {/* Right Form */}
          <div className="lg:col-span-7">
            <div className={`rounded-3xl border p-6 sm:p-8 ${theme.cardClass}`}>
              {submittedTicket ? (
                <div className="text-center py-10 space-y-4">
                  <CheckCircle2 className={`w-14 h-14 mx-auto ${theme.accentTextClass}`} />
                  <h2 className="text-2xl font-bold text-white">Thank You for Your Feedback</h2>
                  <p className={`text-sm max-w-md mx-auto ${theme.textMutedClass}`}>
                    Your submission has been logged under reference{' '}
                    <span className="text-white font-semibold">{submittedTicket}</span>. Our
                    operations team will follow up via {form.email}.
                  </p>
                  <button
                    type="button"
                    onClick={() => {
                      setSubmittedTicket(null);
                      setForm({
                        name: '',
                        email: '',
                        category: 'Attendee Feedback',
                        subject: '',
                        message: '',
                      });
                    }}
                    className={`px-6 py-2.5 rounded-full text-sm cursor-pointer ${theme.primaryBtnClass}`}
                  >
                    Submit Another Message
                  </button>
                </div>
              ) : (
                <form onSubmit={handleSubmit} className="space-y-4">
                  <div className="flex items-center gap-2 mb-2">
                    <MessageSquare className={`w-5 h-5 ${theme.accentTextClass}`} />
                    <h2 className="text-xl font-bold text-white">Send Inquiry or Feedback</h2>
                  </div>

                  <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                    <div>
                      <label className="block text-xs font-medium text-zinc-300 mb-1.5">Full Name</label>
                      <input
                        type="text"
                        value={form.name}
                        onChange={(e) => setForm({ ...form, name: e.target.value })}
                        placeholder="Alex Mercer"
                        className={`w-full px-4 py-2.5 rounded-xl text-sm border ${theme.inputClass}`}
                      />
                      {errors.name && <p className="text-xs text-rose-400 mt-1">{errors.name}</p>}
                    </div>

                    <div>
                      <label className="block text-xs font-medium text-zinc-300 mb-1.5">Email Address</label>
                      <input
                        type="email"
                        value={form.email}
                        onChange={(e) => setForm({ ...form, email: e.target.value })}
                        placeholder="alex@enterprise.com"
                        className={`w-full px-4 py-2.5 rounded-xl text-sm border ${theme.inputClass}`}
                      />
                      {errors.email && <p className="text-xs text-rose-400 mt-1">{errors.email}</p>}
                    </div>
                  </div>

                  <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                    <div>
                      <label className="block text-xs font-medium text-zinc-300 mb-1.5">Topic</label>
                      <select
                        value={form.category}
                        onChange={(e) => setForm({ ...form, category: e.target.value })}
                        className={`w-full px-4 py-2.5 rounded-xl text-sm border ${theme.inputClass}`}
                      >
                        <option>Attendee Feedback</option>
                        <option>Exhibitor Pavilion Inquiry</option>
                        <option>Organizer Enterprise Demo</option>
                        <option>Technical Support</option>
                      </select>
                    </div>

                    <div>
                      <label className="block text-xs font-medium text-zinc-300 mb-1.5">Subject</label>
                      <input
                        type="text"
                        value={form.subject}
                        onChange={(e) => setForm({ ...form, subject: e.target.value })}
                        placeholder="Booth A-102 specification inquiry"
                        className={`w-full px-4 py-2.5 rounded-xl text-sm border ${theme.inputClass}`}
                      />
                      {errors.subject && <p className="text-xs text-rose-400 mt-1">{errors.subject}</p>}
                    </div>
                  </div>

                  <div>
                    <label className="block text-xs font-medium text-zinc-300 mb-1.5">Message</label>
                    <textarea
                      rows={4}
                      value={form.message}
                      onChange={(e) => setForm({ ...form, message: e.target.value })}
                      placeholder="Tell us about your event, booth requirement, or feedback..."
                      className={`w-full px-4 py-2.5 rounded-xl text-sm border ${theme.inputClass}`}
                    />
                    {errors.message && <p className="text-xs text-rose-400 mt-1">{errors.message}</p>}
                  </div>

                  <button
                    type="submit"
                    className={`inline-flex items-center gap-2 px-7 py-3 rounded-full text-sm font-semibold cursor-pointer ${theme.primaryBtnClass}`}
                  >
                    <Send className="w-4 h-4" />
                    <span>Submit Feedback</span>
                  </button>
                </form>
              )}
            </div>
          </div>
        </div>
      </div>
    </PublicLayout>
  );
}
