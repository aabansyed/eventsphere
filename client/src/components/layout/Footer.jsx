import { ArrowUp, CheckCircle2, Instagram, Linkedin, Send, Twitter, Youtube } from 'lucide-react';
import { useState } from 'react';
import { Link } from 'react-router-dom';
import { useAppState } from '../../context/AppStateContext';
import { useTheme } from '../../context/ThemeContext';
import EventSphereLogo from '../common/EventSphereLogo';
import Magnetic from '../motion/Magnetic';
import Reveal from '../motion/Reveal';

// Apni asli profiles ke link yahan laga dein
const SOCIALS = [
  { label: 'LinkedIn', href: 'https://www.linkedin.com', icon: Linkedin },
  { label: 'X (Twitter)', href: 'https://x.com', icon: Twitter },
  { label: 'Instagram', href: 'https://www.instagram.com', icon: Instagram },
  { label: 'YouTube', href: 'https://www.youtube.com', icon: Youtube },
];

const LINK_GROUPS = [
  {
    title: 'Explore',
    links: [
      { label: 'Events & Expos', to: '/events' },
      { label: 'Exhibitor Directory', to: '/exhibitors' },
      { label: 'Floor Plans', to: '/events#floor-plan' },
      { label: 'Schedule & Workshops', to: '/events#schedule' },
      { label: 'Virtual Venue Tour', to: '/tour' },
    ],
  },
  {
    title: 'For Exhibitors',
    links: [
      { label: 'Apply for Booth Space', to: '/get-started?role=exhibitor' },
      { label: 'Exhibitor Dashboard', to: '/dashboard/exhibitor' },
      { label: 'Organizer Portal', to: '/dashboard/admin' },
      { label: 'Platform Features', to: '/features' },
    ],
  },
  {
    title: 'Company',
    links: [
      { label: 'About EventSphere', to: '/about' },
      { label: 'Contact & Feedback', to: '/contact' },
      { label: 'Sign In', to: '/signin' },
    ],
  },
];

export default function Footer() {
  const { theme, themeId } = useTheme();
  const { addNotification } = useAppState();
  const isLuxe = themeId === 'midnightLuxe';

  const [email, setEmail] = useState('');
  const [error, setError] = useState('');
  const [done, setDone] = useState(false);

  const subscribe = (e) => {
    e.preventDefault();
    if (!/^\S+@\S+\.\S+$/.test(email)) {
      setError('Please enter a valid email address.');
      return;
    }
    setError('');
    setDone(true);
    addNotification('Subscribed', `${email} will receive EventSphere expo updates.`);
  };

  return (
    <footer
      className={`relative overflow-hidden border-t ${
        isLuxe ? 'border-[#D4AF37]/15 bg-[#0d0d0d]' : 'border-[#477BFF]/20 bg-[#070d19]'
      }`}
    >
      {/* Newsletter band */}
      <div className="border-b border-white/10 px-6 py-16 lg:px-12">
        <div className="mx-auto grid max-w-[1380px] items-center gap-10 lg:grid-cols-2">
          <Reveal>
            <span className={`text-xs font-semibold uppercase tracking-[0.2em] ${theme.accentTextClass}`}>
              Newsletter
            </span>
            <h2 className="mt-2 text-4xl text-white sm:text-5xl">
              Stay ahead of <span className="italic">every show.</span>
            </h2>
            <p className={`mt-3 max-w-md text-sm leading-relaxed ${theme.textMutedClass}`}>
              New expos, speaker announcements and booth openings, once or twice a month. No spam.
            </p>
          </Reveal>

          <Reveal delay={0.1}>
            {done ? (
              <div className="flex items-center gap-3 rounded-2xl border border-emerald-500/35 bg-emerald-500/10 p-5 text-sm text-emerald-200">
                <CheckCircle2 className="h-5 w-5 shrink-0" />
                <span>You&rsquo;re on the list. We&rsquo;ll write to {email} when something worth sharing comes up.</span>
              </div>
            ) : (
              <form onSubmit={subscribe} noValidate>
                <div
                  className={`flex flex-col gap-3 rounded-2xl border p-2 sm:flex-row ${
                    isLuxe ? 'border-[#D4AF37]/25 bg-white/[0.03]' : 'border-[#477BFF]/30 bg-white/[0.03]'
                  }`}
                >
                  <input
                    type="email"
                    value={email}
                    onChange={(e) => setEmail(e.target.value)}
                    placeholder="you@company.com"
                    aria-label="Email address"
                    className="min-w-0 flex-1 rounded-xl bg-transparent px-4 py-3 text-sm text-white outline-none placeholder:text-zinc-500"
                  />
                  <Magnetic>
                    <button
                      type="submit"
                      className={`inline-flex w-full items-center justify-center gap-2 rounded-xl px-6 py-3 text-sm sm:w-auto ${theme.primaryBtnClass}`}
                    >
                      Subscribe <Send className="h-4 w-4" />
                    </button>
                  </Magnetic>
                </div>
                {error && <p className="mt-2 text-xs text-rose-400">{error}</p>}
              </form>
            )}
          </Reveal>
        </div>
      </div>

      {/* Links */}
      <div className="px-6 py-16 lg:px-12">
        <div className="mx-auto grid max-w-[1380px] gap-12 lg:grid-cols-12">
          <div className="space-y-5 lg:col-span-4">
            <EventSphereLogo />
            <p className={`max-w-sm text-sm leading-relaxed ${theme.textMutedClass}`}>
              EventSphere powers international trade shows, expo pavilions, exhibitor floor allocation and delegate
              schedules from a single platform.
            </p>
            <div className="flex items-center gap-2.5">
              {SOCIALS.map((s) => {
                const Icon = s.icon;
                return (
                  <a
                    key={s.label}
                    href={s.href}
                    target="_blank"
                    rel="noopener noreferrer"
                    aria-label={s.label}
                    className={`flex h-10 w-10 items-center justify-center rounded-full border border-white/15 bg-white/[0.03] text-zinc-300 transition hover:-translate-y-0.5 hover:text-white ${
                      isLuxe ? 'hover:border-[#D4AF37]/60' : 'hover:border-[#42D6C5]/60'
                    }`}
                  >
                    <Icon className="h-4 w-4" />
                  </a>
                );
              })}
            </div>
          </div>

          <div className="grid gap-10 sm:grid-cols-3 lg:col-span-8">
            {LINK_GROUPS.map((group) => (
              <div key={group.title} className="space-y-4">
                <h3 className="text-xs font-semibold uppercase tracking-[0.2em] text-white">{group.title}</h3>
                <ul className={`space-y-2.5 text-sm ${theme.textMutedClass}`}>
                  {group.links.map((l) => (
                    <li key={l.label}>
                      <Link to={l.to} className="group inline-flex items-center gap-1 transition hover:text-white">
                        <span className="relative">
                          {l.label}
                          <span
                            className={`absolute -bottom-0.5 left-0 h-px w-0 transition-all duration-300 group-hover:w-full ${
                              isLuxe ? 'bg-[#D4AF37]' : 'bg-[#42D6C5]'
                            }`}
                          />
                        </span>
                      </Link>
                    </li>
                  ))}
                </ul>
              </div>
            ))}
          </div>
        </div>
      </div>

      {/* Giant wordmark */}
      <div className="pointer-events-none select-none px-4" aria-hidden="true">
        <div
          className="font-display -mb-[0.16em] text-center leading-[0.85] text-transparent"
          style={{
            fontSize: 'clamp(64px, 17.5vw, 270px)',
            backgroundImage: isLuxe
              ? 'linear-gradient(to bottom, rgba(245,230,200,0.22), rgba(212,175,55,0.02))'
              : 'linear-gradient(to bottom, rgba(240,244,255,0.2), rgba(71,123,255,0.02))',
            WebkitBackgroundClip: 'text',
            backgroundClip: 'text',
          }}
        >
          Event<span className="italic">Sphere</span>
        </div>
      </div>

      {/* Bottom bar */}
      <div className="relative border-t border-white/10 px-6 py-6 lg:px-12">
        <div className="mx-auto flex max-w-[1380px] flex-col items-center justify-between gap-4 text-xs text-zinc-500 sm:flex-row">
          <span>© 2026 EventSphere Management. International Exhibition & Trade Show Systems.</span>
          <span className="hidden md:inline">50+ Countries • 500+ Expos Hosted • 250K+ Verified Delegates</span>
          <button
            type="button"
            onClick={() => window.scrollTo({ top: 0, behavior: 'smooth' })}
            className="inline-flex cursor-pointer items-center gap-2 rounded-full border border-white/15 px-4 py-2 text-zinc-300 transition hover:border-white/40 hover:text-white"
          >
            Back to top <ArrowUp className="h-3.5 w-3.5" />
          </button>
        </div>
      </div>
    </footer>
  );
}