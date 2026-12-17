import { AnimatePresence, motion } from 'framer-motion';
import {
  ArrowRight,
  ArrowUpRight,
  BarChart3,
  Bell,
  Bookmark,
  Building2,
  CalendarCheck,
  ClipboardCheck,
  Compass,
  FileCheck2,
  Image as ImageIcon,
  Inbox,
  LayoutGrid,
  MessageSquare,
  Palette,
  Search,
  ShieldCheck,
  Ticket,
  UserCog,
  Users,
} from 'lucide-react';
import { useState } from 'react';
import { Link } from 'react-router-dom';
import Img from '../../components/common/Img';
import PublicLayout from '../../components/layout/PublicLayout';
import Reveal from '../../components/motion/Reveal';
import FAQ from '../../components/page/FAQ';
import PageCTA from '../../components/page/PageCTA';
import PageHero from '../../components/page/PageHero';
import { UnderlineTabs } from '../../components/page/Tabs';
import { MAX_SEATS, MIN_EXHIBITION_SEATS } from '../../config/seats';
import { FEATURES, GENERAL_FAQS } from '../../config/featuresData';
import { PAGE_IMAGES } from '../../config/homeImages';
import { useTheme } from '../../context/ThemeContext';

const JOURNEY = [
  { who: 'Exhibitor', title: 'Proposes a show', desc: 'Topic, overview, official poster, seats, booth, date and time slot, all in one form.' },
  { who: 'Organizer', title: 'Reviews it', desc: 'Every detail and the poster are checked, then the request is approved or rejected.' },
  { who: 'EventSphere', title: 'Publishes it', desc: 'An approved show appears on the Events page on its own, with its poster and seat count.' },
  { who: 'Attendee', title: 'Gets a pass', desc: 'One registration saves the event and sends a pass with a QR code by email.' },
];

const ROLES = [
  {
    id: 'Attendees',
    heading: 'Find a show and walk in ready.',
    intro: 'Everything a visitor needs, from discovering an event to holding the pass.',
    cta: { to: '/events', label: 'Browse events' },
    items: [
      { icon: CalendarCheck, title: 'Events in full detail', desc: 'Date, time, venue, price and remaining seats for every show, plus the official poster where one is provided.' },
      { icon: Ticket, title: 'Pass by email', desc: 'Register and receive your pass ID and QR code in your inbox. You can cancel whenever plans change.' },
      { icon: Bookmark, title: 'Bookmarks that stay tidy', desc: 'Events you registered for and events you saved for later are listed separately.' },
      { icon: Compass, title: 'Virtual venue tour', desc: 'Walk through the venue online before you travel, so you know where you are heading.' },
      { icon: Search, title: 'Quick search', desc: 'Press Ctrl or Cmd + K to jump to any page or event.' },
      { icon: MessageSquare, title: 'Help when you need it', desc: 'Ask the on-site assistant, or send the team a message from the Contact page.' },
    ],
  },
  {
    id: 'Exhibitors',
    heading: 'From registration to your booth.',
    intro: 'A focused portal for companies that want to present a workshop or event.',
    cta: { to: '/get-started?role=exhibitor', label: 'Become an exhibitor' },
    items: [
      { icon: FileCheck2, title: 'Verified sign-up', desc: 'Companies register with their details and a registration document for the organizer to check.' },
      { icon: ImageIcon, title: 'Poster upload', desc: 'Attach your official poster to each request. It is shown on your event page once approved.' },
      { icon: LayoutGrid, title: 'Booth, date and slot', desc: `Choose an available booth and time, for ${MIN_EXHIBITION_SEATS} to ${MAX_SEATS} seats. Taken slots are not offered again.` },
      { icon: ClipboardCheck, title: 'Clear request status', desc: 'See at a glance whether each request is pending, approved or rejected.' },
      { icon: MessageSquare, title: 'Organizer chat', desc: 'Message the organizer desk and see when your message has been read.' },
      { icon: Building2, title: 'Protected company record', desc: 'Company details stay exactly as registered, while your personal details remain yours to edit.' },
    ],
  },
  {
    id: 'Organizers',
    heading: 'Run the whole floor from one place.',
    intro: 'Requests, people and schedules, each on its own page.',
    cta: { to: '/signin', label: 'Organizer sign in' },
    items: [
      { icon: BarChart3, title: 'Dashboard and reports', desc: 'Engagement, booth traffic and live activity, with the key numbers on the first screen.' },
      { icon: Inbox, title: 'Contact leads', desc: 'Read, review and delete messages from the website, and reply through Gmail.' },
      { icon: Users, title: 'Attendees and exhibitors', desc: 'Search, filter and manage accounts, and approve or reject exhibitor requests.' },
      { icon: ShieldCheck, title: 'Exhibition approvals', desc: 'Open any request with its poster, then approve, reject or delete it.' },
      { icon: CalendarCheck, title: 'Self-cleaning schedule', desc: 'Approved shows are listed by date and time. Finished ones drop off and free their booth.' },
      { icon: UserCog, title: 'Personal profile', desc: 'Update your name, email, password and profile photo.' },
    ],
  },
];

const EVERYWHERE = [
  { icon: Bell, title: 'Notifications', desc: 'Approvals, registrations and messages show up under the bell.' },
  { icon: Palette, title: 'Two looks', desc: 'Switch between Midnight Luxe and Noir Modern at any time.' },
  { icon: ShieldCheck, title: 'Checked forms', desc: 'Forms validate what you type and tell you exactly what to fix.' },
  { icon: LayoutGrid, title: 'Any screen', desc: 'Layouts adapt to phones, tablets and desktops.' },
];

function Eyebrow({ children }) {
  const { theme } = useTheme();
  return <span className={`text-[11px] font-semibold uppercase tracking-[0.24em] ${theme.accentTextClass}`}>{children}</span>;
}

export default function FeaturesPage() {
  const { theme } = useTheme();
  const [roleId, setRoleId] = useState(ROLES[0].id);
  const role = ROLES.find((r) => r.id === roleId);

  return (
    <PublicLayout>
      <PageHero
        index="05"
        crumb="Features"
        eyebrow="What EventSphere does"
        title="Everything a show needs,"
        accent="end to end."
        description="Attendees, exhibitors and organizers each get a focused space, and a show moves between them without paperwork."
        image={PAGE_IMAGES.features}
        meta={[
          { value: '3', label: 'Role-based spaces' },
          { value: '4', label: 'Core flows' },
          { value: '2', label: 'Visual themes' },
        ]}
      />

      {/* Journey */}
      <section className="px-6 py-28 lg:px-12">
        <div className="mx-auto max-w-[1380px]">
          <Reveal>
            <Eyebrow>How it connects</Eyebrow>
            <h2 className="mt-3 max-w-2xl text-4xl leading-[1.1] text-white sm:text-6xl">One show, four steps.</h2>
          </Reveal>
          <ol className="mt-16 grid gap-10 sm:grid-cols-2 lg:grid-cols-4 lg:gap-0">
            {JOURNEY.map((step, i) => (
              <li key={step.title} className="relative border-t border-white/15 pt-8 lg:pr-10">
                <span className="absolute -top-[5px] left-0 h-[9px] w-[9px] rounded-full" style={{ backgroundColor: theme.accentHex }} />
                <Reveal delay={i * 0.1} y={20}>
                  <span className={`font-display text-5xl italic ${theme.accentTextClass}`}>0{i + 1}</span>
                  <p className="mt-5 text-[10px] uppercase tracking-[0.22em] text-zinc-500">{step.who}</p>
                  <h3 className="mt-2 text-xl font-semibold text-white">{step.title}</h3>
                  <p className={`mt-3 text-sm leading-relaxed ${theme.textMutedClass}`}>{step.desc}</p>
                </Reveal>
              </li>
            ))}
          </ol>
        </div>
      </section>

      {/* Features by role */}
      <section className={`border-t border-white/10 px-6 py-28 lg:px-12 ${theme.surfaceClass}`}>
        <div className="mx-auto max-w-[1380px]">
          <Eyebrow>By role</Eyebrow>
          <div className="mt-6 border-b border-white/10">
            <UnderlineTabs id="role-features" value={roleId} onChange={setRoleId} tabs={ROLES.map((r) => ({ id: r.id, label: r.id }))} />
          </div>

          <AnimatePresence mode="wait" initial={false}>
            <motion.div
              key={role.id}
              initial={{ opacity: 0, y: 16 }}
              animate={{ opacity: 1, y: 0 }}
              exit={{ opacity: 0, y: -10 }}
              transition={{ duration: 0.3 }}
              className="mt-12 grid gap-12 lg:grid-cols-12"
            >
              <div className="lg:col-span-4">
                <h2 className="text-4xl leading-[1.12] text-white sm:text-5xl">{role.heading}</h2>
                <p className={`mt-5 max-w-sm text-sm leading-relaxed ${theme.textMutedClass}`}>{role.intro}</p>
                <Link to={role.cta.to} className={`mt-8 inline-flex items-center gap-2 rounded-full px-6 py-3 text-sm font-semibold ${theme.primaryBtnClass}`}>
                  {role.cta.label} <ArrowRight className="h-4 w-4" />
                </Link>
              </div>
              <ul className="grid gap-px overflow-hidden rounded-2xl border border-white/10 bg-white/10 sm:grid-cols-2 lg:col-span-8">
                {role.items.map(({ icon: Icon, title, desc }) => (
                  <li key={title} className="group p-7 transition-colors" style={{ backgroundColor: theme.bgHex }}>
                    <span className="inline-flex h-11 w-11 items-center justify-center rounded-full border border-white/15 transition-transform group-hover:-translate-y-1">
                      <Icon className={`h-5 w-5 ${theme.accentTextClass}`} />
                    </span>
                    <h3 className="mt-5 text-lg font-semibold text-white">{title}</h3>
                    <p className={`mt-2 text-sm leading-relaxed ${theme.textMutedClass}`}>{desc}</p>
                  </li>
                ))}
              </ul>
            </motion.div>
          </AnimatePresence>
        </div>
      </section>

      {/* Core flows */}
      <section className="border-t border-white/10 px-6 py-28 lg:px-12">
        <div className="mx-auto max-w-[1380px]">
          <Reveal>
            <Eyebrow>Core flows</Eyebrow>
            <h2 className="mt-3 max-w-2xl text-4xl leading-[1.1] text-white sm:text-6xl">Look closer at each one.</h2>
          </Reveal>
          <div className="mt-14 space-y-20">
            {FEATURES.map((f, i) => (
              <Reveal key={f.slug} y={36}>
                <article className="grid items-center gap-10 lg:grid-cols-2 lg:gap-16">
                  <Link to={`/features/${f.slug}`} tabIndex={-1} aria-hidden="true" className={`group block overflow-hidden rounded-3xl border border-white/10 ${i % 2 ? 'lg:order-2' : ''}`}>
                    <Img image={f.image} alt="" className="aspect-[4/3] w-full object-cover transition-transform duration-700 group-hover:scale-105" />
                  </Link>
                  <div>
                    <span className={`font-display text-2xl italic ${theme.accentTextClass}`}>0{i + 1}</span>
                    <h3 className="mt-3 text-3xl text-white sm:text-4xl">{f.title}</h3>
                    <p className={`mt-4 max-w-lg leading-relaxed ${theme.textMutedClass}`}>{f.desc}</p>
                    <ul className="mt-7 max-w-lg border-t border-white/10">
                      {f.points.map((p) => (
                        <li key={p} className="flex items-center gap-3 border-b border-white/10 py-3.5 text-sm text-zinc-200">
                          <span className="h-1.5 w-1.5 shrink-0 rounded-full" style={{ backgroundColor: theme.accentHex }} />
                          {p}
                        </li>
                      ))}
                    </ul>
                    <Link to={`/features/${f.slug}`} className="group mt-7 inline-flex items-center gap-2 text-sm font-medium text-white">
                      <span className="underline-offset-4 group-hover:underline">How {f.title} works</span>
                      <ArrowUpRight className={`h-4 w-4 ${theme.accentTextClass}`} />
                    </Link>
                  </div>
                </article>
              </Reveal>
            ))}
          </div>
        </div>
      </section>

      {/* Everywhere */}
      <section className={`border-t border-white/10 px-6 py-20 lg:px-12 ${theme.surfaceClass}`}>
        <div className="mx-auto grid max-w-[1380px] gap-10 sm:grid-cols-2 lg:grid-cols-4">
          {EVERYWHERE.map(({ icon: Icon, title, desc }, i) => (
            <Reveal key={title} delay={i * 0.08} y={20}>
              <Icon className={`h-6 w-6 ${theme.accentTextClass}`} />
              <h3 className="mt-4 text-lg font-semibold text-white">{title}</h3>
              <p className={`mt-2 text-sm leading-relaxed ${theme.textMutedClass}`}>{desc}</p>
            </Reveal>
          ))}
        </div>
      </section>

      <FAQ groups={GENERAL_FAQS} tabsId="features-faq" title="Common questions." intro="Pick a topic to see what people ask most." />

      <PageCTA />
    </PublicLayout>
  );
}