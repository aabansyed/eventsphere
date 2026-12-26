import { Bot, Mail, Map, Ticket } from 'lucide-react';
import { Link } from 'react-router-dom';
import { useTheme } from '../../context/ThemeContext';

const FEATURES = [
  [Ticket, 'PDF tickets', 'Register for an expo and download your ticket with its QR code.', '/events'],
  [Mail, 'Email updates', 'Account confirmation, password reset codes and tickets arrive in your inbox.', '/events'],
  [Map, 'Booth booking', 'Exhibitors pick a booth and a time slot on the floor plan.', '/exhibitors'],
  [Bot, 'Rocco assistant', 'Ask about exhibitions, exhibitors and booths at any time.', '/contact'],
];

const FAQ = [
  ['How do I register?', 'Create an account with your name, email and password, then press Confirm in the email we send you.'],
  ['Where is my ticket?', 'Open your dashboard after registering. You can download the PDF or send it to your email.'],
  ['I forgot my password.', 'Enter your registered email, type the 6 digit code we send, then set a new password.'],
  ['How do I contact the team?', 'Use the Contact page. The team replies within 24 hours.'],
];

export default function AboutExtras() {
  const { theme } = useTheme();
  const eyebrow = `text-[11px] font-semibold uppercase tracking-[0.24em] ${theme.accentTextClass}`;

  return (
    <>
      <section className="px-6 py-24 lg:px-12">
        <div className="mx-auto max-w-[1380px]">
          <span className={eyebrow}>What you get</span>
          <h2 className="font-display mt-3 text-4xl text-white sm:text-6xl">Everything for show day.</h2>
          <div className="mt-12 grid gap-5 sm:grid-cols-2 lg:grid-cols-4">
            {FEATURES.map(([Icon, title, text, to]) => (
              <Link key={title} to={to} className="group rounded-3xl border border-white/10 bg-white/[0.03] p-7 transition duration-300 hover:-translate-y-2 hover:border-white/30">
                <Icon className={`h-8 w-8 transition duration-300 group-hover:scale-125 ${theme.accentTextClass}`} />
                <div className="mt-8 text-xl font-semibold text-white">{title}</div>
                <p className={`mt-2 text-sm leading-relaxed ${theme.textMutedClass}`}>{text}</p>
              </Link>
            ))}
          </div>
        </div>
      </section>

      <section className="px-6 pb-28 pt-4 lg:px-12">
        <div className="mx-auto max-w-[900px]">
          <span className={eyebrow}>Questions</span>
          <h2 className="font-display mb-8 mt-3 text-4xl text-white sm:text-5xl">Good to know.</h2>
          {FAQ.map(([question, answer]) => (
            <details key={question} className="group border-t border-white/15 py-5 last:border-b">
              <summary className="flex cursor-pointer list-none items-center justify-between gap-4 text-lg font-medium text-white">
                {question}
                <span className={`text-2xl transition duration-300 group-open:rotate-45 ${theme.accentTextClass}`}>+</span>
              </summary>
              <p className={`mt-3 text-sm leading-relaxed ${theme.textMutedClass}`}>{answer}</p>
            </details>
          ))}
          <p className="mt-8 text-[10px] opacity-40">3D model credits (CC BY 4.0 / CC0): Littlest Tokyo by Glen Fox; robot, AI helmet, car, chair, plant and camera from Khronos glTF Sample Assets.</p>
        </div>
      </section>
    </>
  );
}