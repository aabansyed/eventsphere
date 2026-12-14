import { motion, useScroll, useTransform } from 'framer-motion';
import {
  ArrowRight,
  Bookmark,
  BellRing,
  CalendarCheck,
  FileText,
  LogIn,
  MapPin,
  Sparkles,
  Ticket,
} from 'lucide-react';
import { useRef } from 'react';
import { Link, useParams } from 'react-router-dom';
import Img from '../../components/common/Img';
import InteractiveFloorPlan from '../../components/floorplan/InteractiveFloorPlan';
import PublicLayout from '../../components/layout/PublicLayout';
import CountUp from '../../components/motion/CountUp';
import Magnetic from '../../components/motion/Magnetic';
import Reveal from '../../components/motion/Reveal';
import ScrollWords from '../../components/motion/ScrollWords';
import FAQ from '../../components/page/FAQ';
import PageCTA from '../../components/page/PageCTA';
import PageHero from '../../components/page/PageHero';
import { FEATURES } from '../../config/featuresData';
import { useAppState } from '../../context/AppStateContext';
import { useTheme } from '../../context/ThemeContext';
import NotFoundPage from './NotFoundPage';

/* ───────────── Live previews (har feature ka apna) ───────────── */

function BoothPreview() {
  return (
    <Reveal y={40}>
      <InteractiveFloorPlan mode="public" />
    </Reveal>
  );
}

function SchedulePreview() {
  const { theme } = useTheme();
  const { sessions, toggleBookmarkSession, bookmarkedSessionIds } = useAppState();
  return (
    <div className="border-t border-white/15">
      {sessions.slice(0, 4).map((ses, i) => {
        const saved = bookmarkedSessionIds.includes(ses.id);
        return (
          <Reveal key={ses.id} delay={i * 0.06} y={16}>
            <div className="grid gap-4 border-b border-white/10 py-6 md:grid-cols-12 md:items-center">
              <div className="md:col-span-3">
                <p className="font-display text-2xl text-white">{ses.day}</p>
                <p className="mt-1 text-xs uppercase tracking-[0.16em] text-zinc-500">{ses.timeSlot}</p>
              </div>
              <div className="md:col-span-7">
                <p className={`text-[11px] font-semibold uppercase tracking-[0.2em] ${theme.accentTextClass}`}>
                  {ses.type} · {ses.topic}
                </p>
                <p className="mt-1 text-lg font-semibold text-white">{ses.title}</p>
                <p className="mt-1 text-sm text-zinc-400">
                  {ses.speaker} · {ses.location}
                </p>
              </div>
              <div className="md:col-span-2 md:text-right">
                <button
                  type="button"
                  onClick={() => toggleBookmarkSession(ses.id)}
                  aria-label="Bookmark session"
                  className={`inline-flex h-10 w-10 cursor-pointer items-center justify-center rounded-full border transition ${
                    saved ? theme.sidebarActiveClass : 'border-white/15 text-zinc-400 hover:text-white'
                  }`}
                >
                  <Bookmark className={`h-4 w-4 ${saved ? 'fill-current' : ''}`} />
                </button>
              </div>
            </div>
          </Reveal>
        );
      })}
      <p className="pt-4 text-xs text-zinc-500">Live data from the schedule. Try bookmarking a session.</p>
    </div>
  );
}

const BARS = [28, 42, 36, 58, 52, 74, 66, 88, 71, 84, 95, 70];
const HOURS = ['8', '9', '10', '11', '12', '13', '14', '15', '16', '17', '18', '19'];

function AnalyticsPreview() {
  const { theme, themeId } = useTheme();
  const { expos, sessions, exhibitors } = useAppState();
  const bar = themeId === 'midnightLuxe' ? 'from-[#B89024] to-[#F0C86E]' : 'from-[#2C5AE0] to-[#42D6C5]';
  return (
    <div className="grid gap-10 lg:grid-cols-12">
      <div className={`rounded-xl border p-7 lg:col-span-8 ${theme.cardClass}`}>
        <div className="mb-8 flex items-end justify-between">
          <div>
            <p className="text-[10px] uppercase tracking-[0.22em] text-zinc-500">Footfall by hour</p>
            <p className="font-display mt-1 text-3xl text-white">Show day overview</p>
          </div>
          <span className="text-[11px] text-zinc-500">Illustrative sample</span>
        </div>
        <div className="flex h-56 items-end gap-2 sm:gap-3">
          {BARS.map((h, i) => (
            <div key={i} className="flex flex-1 flex-col items-center gap-2">
              <motion.div
                initial={{ height: 0 }}
                whileInView={{ height: `${h}%` }}
                viewport={{ once: true }}
                transition={{ duration: 0.9, delay: i * 0.05, ease: [0.22, 1, 0.36, 1] }}
                className={`w-full rounded-t bg-gradient-to-t ${bar}`}
              />
              <span className="text-[10px] text-zinc-500">{HOURS[i]}</span>
            </div>
          ))}
        </div>
      </div>

      <div className="grid grid-cols-3 gap-4 lg:col-span-4 lg:grid-cols-1">
        {[
          [String(expos.length), 'Expos tracked'],
          [String(sessions.length), 'Sessions scheduled'],
          [String(exhibitors.length), 'Exhibitors listed'],
        ].map(([v, l]) => (
          <div key={l} className="border-t border-white/15 pt-4">
            <p className="font-display text-5xl text-white">
              <CountUp value={v} />
            </p>
            <p className="mt-1 text-[11px] uppercase tracking-[0.18em] text-zinc-500">{l}</p>
          </div>
        ))}
      </div>
    </div>
  );
}

function iconFor(title = '') {
  const t = title.toLowerCase();
  if (t.includes('reminder')) return BellRing;
  if (t.includes('booth')) return MapPin;
  if (t.includes('application')) return FileText;
  if (t.includes('registration') || t.includes('pass')) return Ticket;
  if (t.includes('session') || t.includes('schedule')) return CalendarCheck;
  if (t.includes('signed')) return LogIn;
  return Sparkles;
}

function RemindersPreview() {
  const { theme } = useTheme();
  const { notifications } = useAppState();
  return (
    <div className="mx-auto max-w-2xl space-y-3">
      {notifications.slice(0, 4).map((n, i) => {
        const Icon = iconFor(n.title);
        return (
          <Reveal key={n.id} delay={i * 0.1} x={30} y={0}>
            <div className={`flex gap-4 rounded-xl border p-5 ${theme.cardClass}`}>
              <span className={`flex h-10 w-10 shrink-0 items-center justify-center rounded-full border ${theme.iconBoxClass}`}>
                <Icon className="h-4 w-4" />
              </span>
              <div className="min-w-0 flex-1">
                <div className="flex items-start justify-between gap-3">
                  <p className="text-sm font-semibold text-white">{n.title}</p>
                  <span className="shrink-0 text-[11px] text-zinc-500">{n.time}</span>
                </div>
                <p className="mt-1 text-sm leading-relaxed text-zinc-400">{n.detail}</p>
              </div>
            </div>
          </Reveal>
        );
      })}
      <p className="pt-2 text-center text-xs text-zinc-500">These are the live notifications in your bell.</p>
    </div>
  );
}

const PREVIEWS = {
  'live-booth-mapping': BoothPreview,
  'multi-track-scheduling': SchedulePreview,
  'expo-analytics': AnalyticsPreview,
  'smart-reminders': RemindersPreview,
};

/* ───────────── Page ───────────── */

function FeatureDetail({ feature, index }) {
  const { theme } = useTheme();
  const Preview = PREVIEWS[feature.slug];
  const next = FEATURES[(index + 1) % FEATURES.length];

  const stepsRef = useRef(null);
  const { scrollYProgress } = useScroll({ target: stepsRef, offset: ['start 0.8', 'end 0.6'] });
  const lineScale = useTransform(scrollYProgress, [0, 1], [0, 1]);

  return (
    <PublicLayout>
      <PageHero
        index={`0${index + 1}`}
        parent={{ label: 'Features', to: '/features' }}
        crumb={feature.title}
        eyebrow="Platform feature"
        title={feature.heroTitle}
        accent={feature.heroAccent}
        description={feature.desc}
        image={feature.image}
      >
        <div className="flex flex-wrap items-center gap-3">
          <Magnetic>
            <Link
              to={feature.live.to}
              className={`inline-flex items-center gap-2 rounded-full px-7 py-3 text-sm font-semibold ${theme.primaryBtnClass}`}
            >
              {feature.live.label} <ArrowRight className="h-4 w-4" />
            </Link>
          </Magnetic>
          <Link to="/features" className={`inline-flex rounded-full px-7 py-3 text-sm font-medium ${theme.outlineBtnClass}`}>
            All features
          </Link>
        </div>
      </PageHero>

      {/* What it is */}
      <section className="px-6 py-28 lg:px-12">
        <div className="mx-auto max-w-[1100px]">
          <Reveal>
            <p className={`mb-6 text-[11px] font-semibold uppercase tracking-[0.24em] ${theme.accentTextClass}`}>
              What is {feature.title}?
            </p>
          </Reveal>
          <ScrollWords
            text={feature.intro}
            className="text-3xl font-semibold leading-[1.28] text-white sm:text-4xl lg:text-5xl"
          />

          <div className="mt-20 grid gap-12 border-t border-white/15 pt-10 md:grid-cols-2">
            <Reveal>
              <p className="text-[11px] font-semibold uppercase tracking-[0.22em] text-zinc-500">The problem</p>
              <p className="mt-4 text-lg leading-relaxed text-zinc-300">{feature.problem}</p>
            </Reveal>
            <Reveal delay={0.1}>
              <p className={`text-[11px] font-semibold uppercase tracking-[0.22em] ${theme.accentTextClass}`}>
                How EventSphere solves it
              </p>
              <p className="mt-4 text-lg leading-relaxed text-white">{feature.solution}</p>
            </Reveal>
          </div>
        </div>
      </section>

      {/* Live preview */}
      <section className={`border-y border-white/10 px-6 py-24 lg:px-12 ${theme.surfaceClass}`}>
        <div className="mx-auto max-w-[1380px]">
          <Reveal className="mb-12">
            <span className={`text-[11px] font-semibold uppercase tracking-[0.24em] ${theme.accentTextClass}`}>
              See it in action
            </span>
            <h2 className="mt-3 text-4xl text-white sm:text-6xl">A live preview.</h2>
          </Reveal>
          <Preview />
        </div>
      </section>

      {/* How it works */}
      <section className="px-6 py-28 lg:px-12">
        <div className="mx-auto grid max-w-[1380px] gap-14 lg:grid-cols-12">
          <div className="lg:col-span-4">
            <div className="lg:sticky lg:top-28">
              <Reveal>
                <span className={`text-[11px] font-semibold uppercase tracking-[0.24em] ${theme.accentTextClass}`}>
                  How it works
                </span>
                <h2 className="mt-3 text-5xl leading-[1.05] text-white sm:text-6xl">
                  Four simple <span className="italic">steps.</span>
                </h2>
              </Reveal>
            </div>
          </div>

          <div ref={stepsRef} className="relative lg:col-span-8">
            <div className="absolute bottom-0 left-[1.15rem] top-2 w-px bg-white/10">
              <motion.div
                style={{ scaleY: lineScale }}
                className="h-full origin-top bg-gradient-to-b from-[#D4AF37] to-[#42D6C5]"
              />
            </div>
            <div className="space-y-14">
              {feature.steps.map((s, i) => (
                <Reveal key={s.title} delay={i * 0.05} y={24}>
                  <div className="relative pl-16">
                    <span className="absolute left-[1.15rem] top-2 h-3 w-3 -translate-x-1/2 rounded-full border border-[#F0C86E] bg-[#070709]" />
                    <span className={`font-display text-2xl italic ${theme.accentTextClass}`}>0{i + 1}</span>
                    <h3 className="font-display mt-1 text-4xl text-white">{s.title}</h3>
                    <p className={`mt-3 max-w-lg text-base leading-relaxed ${theme.textMutedClass}`}>{s.desc}</p>
                  </div>
                </Reveal>
              ))}
            </div>
          </div>
        </div>
      </section>

      {/* Capabilities */}
      <section className={`border-t border-white/10 px-6 py-24 lg:px-12 ${theme.surfaceClass}`}>
        <div className="mx-auto max-w-[1380px]">
          <Reveal className="mb-14">
            <span className={`text-[11px] font-semibold uppercase tracking-[0.24em] ${theme.accentTextClass}`}>
              Capabilities
            </span>
            <h2 className="mt-3 max-w-2xl text-4xl text-white sm:text-6xl">What you get.</h2>
          </Reveal>
          <div className="grid border-t border-white/15 sm:grid-cols-2 lg:grid-cols-3">
            {feature.capabilities.map((c, i) => (
              <Reveal key={c.title} delay={(i % 3) * 0.08} y={20}>
                <div className="h-full border-b border-white/10 py-8 pr-8">
                  <span className={`font-display text-xl italic ${theme.accentTextClass}`}>
                    {String(i + 1).padStart(2, '0')}
                  </span>
                  <h3 className="mt-2 text-lg font-semibold text-white">{c.title}</h3>
                  <p className={`mt-2 text-sm leading-relaxed ${theme.textMutedClass}`}>{c.desc}</p>
                </div>
              </Reveal>
            ))}
          </div>
        </div>
      </section>

      {/* Roles */}
      <section className="px-6 py-24 lg:px-12">
        <div className="mx-auto max-w-[1380px]">
          <Reveal className="mb-12">
            <span className={`text-[11px] font-semibold uppercase tracking-[0.24em] ${theme.accentTextClass}`}>
              Built for every role
            </span>
          </Reveal>
          <div className="grid divide-y divide-white/10 md:grid-cols-3 md:divide-x md:divide-y-0">
            {feature.roles.map((r, i) => (
              <Reveal key={r.role} delay={i * 0.12}>
                <div className="px-0 py-8 md:px-10 md:py-2 md:first:pl-0 md:last:pr-0">
                  <h3 className="font-display text-4xl text-white">{r.role}</h3>
                  <p className={`mt-4 text-sm leading-relaxed ${theme.textMutedClass}`}>{r.desc}</p>
                </div>
              </Reveal>
            ))}
          </div>
        </div>
      </section>

      {/* Feature FAQ */}
      <FAQ
        items={feature.faqs}
        eyebrow={`${feature.title} FAQ`}
        title="Good to know."
        intro={`Common questions about ${feature.title.toLowerCase()}.`}
      />

      {/* Next feature */}
      <section className="relative isolate overflow-hidden border-t border-white/10">
        <Link to={`/features/${next.slug}`} data-cursor="view" className="group block">
          <div className="absolute inset-0 -z-10">
            <Img
              image={next.image}
              alt=""
              className="h-full w-full object-cover transition-transform duration-1000 group-hover:scale-105"
            />
          </div>
          <div className="absolute inset-0 -z-10 bg-black/80 transition group-hover:bg-black/70" />
          <div className="mx-auto max-w-[1380px] px-6 py-28 lg:px-12 lg:py-32">
            <p className="text-[11px] font-semibold uppercase tracking-[0.24em] text-zinc-400">Next feature</p>
            <h2 className="mt-4 max-w-3xl text-5xl leading-[1.05] text-white sm:text-7xl">{next.title}</h2>
            <p className="mt-5 max-w-lg text-sm text-zinc-300">{next.desc}</p>
            <span className="mt-8 inline-flex items-center gap-3 text-sm font-medium text-white">
              <span className="underline-offset-4 group-hover:underline">Explore {next.title}</span>
              <ArrowRight className="h-5 w-5 transition-transform group-hover:translate-x-2" />
            </span>
          </div>
        </Link>
      </section>

      <PageCTA
        title="Want to see it with your own expo?"
        primary={{ to: '/contact', label: 'Talk to us' }}
        secondary={{ to: '/get-started', label: 'Create an account' }}
      />
    </PublicLayout>
  );
}

export default function FeatureDetailPage() {
  const { slug } = useParams();
  const index = FEATURES.findIndex((f) => f.slug === slug);
  if (index < 0) return <NotFoundPage />;
  return <FeatureDetail key={slug} feature={FEATURES[index]} index={index} />;
}