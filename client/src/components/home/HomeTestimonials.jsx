import { Quote, Star } from 'lucide-react';
import { useTheme } from '../../context/ThemeContext';
import Marquee from '../motion/Marquee';
import Reveal from '../motion/Reveal';

// DEMO CONTENT: asli feedback milte hi in naamon aur baaton ko replace kar dein.
const TESTIMONIALS = [
  {
    quote: 'Choosing our booth on the live floor plan took two minutes. Last year it took a week of emails.',
    name: 'Maya Chen',
    role: 'Head of Events, Vanguard Robotics',
  },
  {
    quote: 'The schedule builder kept our keynote, workshops and room changes in sync without a single spreadsheet.',
    name: 'Daniel Okafor',
    role: 'Programme Director, Expo Organizer',
  },
  {
    quote: 'As a delegate I planned both days from my phone: bookmarks, reminders and meeting requests in one place.',
    name: 'Sofia Ramirez',
    role: 'Procurement Lead, Aurelia MedSystems',
  },
  {
    quote: 'Approvals used to sit in a shared sheet. Now every application has a clear status and a clear owner.',
    name: 'Tariq Mahmood',
    role: 'Operations Manager, Expo Organizer',
  },
  {
    quote: 'Buyers could message us straight from our profile, which made follow-ups far easier after the show.',
    name: 'Elena Petrova',
    role: 'Sales Director, Kinetix Cloud Security',
  },
  {
    quote: 'The analytics gave our sponsors real numbers on booth traffic instead of guesses.',
    name: 'James Whitfield',
    role: 'Partnerships Lead, Apex Sensors',
  },
];

function TestimonialCard({ t, theme }) {
  const initials = t.name
    .split(' ')
    .map((w) => w[0])
    .join('');
  return (
    <figure className={`flex w-[340px] shrink-0 flex-col justify-between gap-6 rounded-2xl border p-6 sm:w-[400px] ${theme.cardClass}`}>
      <div>
        <div className="mb-4 flex items-center justify-between">
          <div className="flex gap-0.5">
            {Array.from({ length: 5 }).map((_, i) => (
              <Star key={i} className={`h-4 w-4 fill-current ${theme.accentTextClass}`} />
            ))}
          </div>
          <Quote className="h-6 w-6 text-white/15" />
        </div>
        <blockquote className="text-[15px] leading-relaxed text-zinc-200">&ldquo;{t.quote}&rdquo;</blockquote>
      </div>
      <figcaption className="flex items-center gap-3 border-t border-white/10 pt-4">
        <span className={`flex h-10 w-10 items-center justify-center rounded-full border text-sm font-semibold ${theme.iconBoxClass}`}>
          {initials}
        </span>
        <span>
          <span className="block text-sm font-semibold text-white">{t.name}</span>
          <span className={`block text-xs ${theme.textMutedClass}`}>{t.role}</span>
        </span>
      </figcaption>
    </figure>
  );
}

export default function HomeTestimonials() {
  const { theme } = useTheme();
  const first = TESTIMONIALS.slice(0, 3);
  const second = TESTIMONIALS.slice(3);
  return (
    <section className={`overflow-hidden border-t border-white/10 py-24 ${theme.surfaceClass}`}>
      <Reveal className="mx-auto mb-12 max-w-2xl px-6 text-center">
        <span className={`text-xs font-semibold uppercase tracking-[0.2em] ${theme.accentTextClass}`}>Testimonials</span>
        <h2 className="mt-2 text-4xl leading-[1.1] text-white sm:text-5xl">What the people on the floor say.</h2>
      </Reveal>

      <div className="space-y-5">
        <Marquee speed={35}>
          {[...first, ...second].map((t) => (
            <TestimonialCard key={`a-${t.name}`} t={t} theme={theme} />
          ))}
        </Marquee>
        <Marquee speed={35} reverse>
          {[...second, ...first].map((t) => (
            <TestimonialCard key={`b-${t.name}`} t={t} theme={theme} />
          ))}
        </Marquee>
      </div>
    </section>
  );
}