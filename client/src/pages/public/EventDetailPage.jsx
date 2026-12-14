import { motion, useScroll, useTransform } from 'framer-motion';
import { ArrowRight, Bookmark, CheckCircle2 } from 'lucide-react';
import { useEffect, useMemo, useRef, useState } from 'react';
import { Link, useNavigate, useParams } from 'react-router-dom';
import Img from '../../components/common/Img';
import InteractiveFloorPlan from '../../components/floorplan/InteractiveFloorPlan';
import PublicLayout from '../../components/layout/PublicLayout';
import CountUp from '../../components/motion/CountUp';
import Magnetic from '../../components/motion/Magnetic';
import Reveal from '../../components/motion/Reveal';
import SplitText from '../../components/motion/SplitText';
import TiltCard from '../../components/motion/TiltCard';
import { useAppState } from '../../context/AppStateContext';
import { useTheme } from '../../context/ThemeContext';

const SECTIONS = [
  { id: 'overview', label: 'Overview' },
  { id: 'agenda', label: 'Agenda' },
  { id: 'exhibitors', label: 'Exhibitors' },
  { id: 'floor-plan', label: 'Floor plan' },
];

export default function EventDetailPage() {
  const { id } = useParams();
  const navigate = useNavigate();
  const { theme, themeId } = useTheme();
  const {
    expos,
    sessions,
    exhibitors,
    registeredExpoIds,
    toggleExpoRegistration,
    registeredSessionIds,
    toggleSessionRegistration,
    bookmarkedSessionIds,
    toggleBookmarkSession,
  } = useAppState();
  const isLuxe = themeId === 'midnightLuxe';
  const accentBg = isLuxe ? 'bg-[#D4AF37]' : 'bg-[#42D6C5]';

  const expoIndex = Math.max(0, expos.findIndex((e) => e.id === id));
  const expo = expos[expoIndex];
  const nextExpo = expos[(expoIndex + 1) % expos.length];
  const expoSessions = sessions.filter((s) => s.expoId === expo.id);
  const expoExhibitors = exhibitors.filter((e) => e.expoId === expo.id);
  const isRegistered = registeredExpoIds.includes(expo.id);

  // Agenda ko din ke hisaab se group karo
  const days = useMemo(() => {
    const map = new Map();
    expoSessions.forEach((s) => {
      if (!map.has(s.day)) map.set(s.day, []);
      map.get(s.day).push(s);
    });
    return [...map.entries()];
  }, [expoSessions]);

  // Hero parallax
  const heroRef = useRef(null);
  const { scrollYProgress } = useScroll({ target: heroRef, offset: ['start start', 'end start'] });
  const imgY = useTransform(scrollYProgress, [0, 1], [0, 160]);
  const imgScale = useTransform(scrollYProgress, [0, 1], [1.04, 1.2]);
  const contentOpacity = useTransform(scrollYProgress, [0, 0.75], [1, 0]);

  // "On this page" ka active section
  const [active, setActive] = useState('overview');
  useEffect(() => {
    const els = SECTIONS.map((s) => document.getElementById(s.id)).filter(Boolean);
    const io = new IntersectionObserver(
      (entries) => {
        entries.forEach((e) => e.isIntersecting && setActive(e.target.id));
      },
      { rootMargin: '-35% 0px -55% 0px' }
    );
    els.forEach((el) => io.observe(el));
    return () => io.disconnect();
  }, [expo.id]);

  const goTo = (sectionId) =>
    document.getElementById(sectionId)?.scrollIntoView({ behavior: 'smooth', block: 'start' });

  const booked = expo.boothsBooked;
  const total = expo.boothsTotal;
  const fill = booked && total ? Math.min(100, Math.round((booked / total) * 100)) : null;

  return (
    <PublicLayout>
      {/* ───────── HERO ───────── */}
      <section ref={heroRef} className="relative isolate overflow-hidden border-b border-white/10">
        <motion.div style={{ y: imgY, scale: imgScale }} className="absolute inset-0 -z-10" aria-hidden="true">
          <Img src={expo.image} fallback="/images/expo-summit-hall.jpg" alt="" loading="eager" className="h-full w-full object-cover" />
        </motion.div>
        <div className="absolute inset-0 -z-10 bg-gradient-to-t from-black via-black/60 to-black/30" aria-hidden="true" />
        <div className="absolute inset-0 -z-10 bg-gradient-to-r from-black/70 to-transparent" aria-hidden="true" />

        <motion.div
          style={{ opacity: contentOpacity }}
          className="mx-auto flex min-h-[640px] max-w-[1380px] flex-col justify-end px-6 pb-14 pt-28 lg:px-12"
        >
          <Reveal y={10}>
            <nav aria-label="Breadcrumb" className="mb-8 flex flex-wrap items-center gap-2 text-xs text-zinc-300">
              <Link to="/" className="transition hover:text-white">Home</Link>
              <span className="text-zinc-500">/</span>
              <Link to="/events" className="transition hover:text-white">Events</Link>
              <span className="text-zinc-500">/</span>
              <span className="text-white">{expo.title}</span>
            </nav>
          </Reveal>

          <Reveal y={10} delay={0.05}>
            <div className="mb-5 flex flex-wrap items-center gap-4">
              <span className="bg-white px-3 py-1 text-[10px] font-bold uppercase tracking-[0.22em] text-[#0b0b0d]">
                {expo.status}
              </span>
              <span className={`text-[11px] font-semibold uppercase tracking-[0.24em] ${theme.accentTextClass}`}>
                {expo.category}
              </span>
            </div>
          </Reveal>

          <h1 className="max-w-5xl text-5xl leading-[1.02] tracking-[-0.02em] text-white sm:text-6xl lg:text-8xl">
            <SplitText text={expo.title} delay={0.1} stagger={0.07} />
          </h1>

          {expo.subtitle && (
            <Reveal delay={0.45} y={16}>
              <p className="mt-6 max-w-2xl text-base leading-relaxed text-zinc-200 sm:text-xl">{expo.subtitle}</p>
            </Reveal>
          )}

          <Reveal delay={0.55} y={16}>
            <dl className="mt-12 grid max-w-4xl grid-cols-2 border-t border-white/25 md:grid-cols-4">
              {[
                ['Date', expo.date],
                ['Venue', expo.venue],
                ['City', expo.city],
                ['Delegates', expo.attendeesCount],
              ].map(([k, v]) => (
                <div key={k} className="py-5 pr-6">
                  <dt className="text-[10px] uppercase tracking-[0.22em] text-zinc-400">{k}</dt>
                  <dd className="mt-1.5 text-sm font-medium text-white sm:text-base">{v}</dd>
                </div>
              ))}
            </dl>
          </Reveal>
        </motion.div>
      </section>

      {/* ───────── BODY ───────── */}
      <section className="px-6 py-16 lg:px-12 lg:py-24">
        <div className="mx-auto grid max-w-[1380px] gap-14 lg:grid-cols-12">
          {/* Main column */}
          <div className="order-2 space-y-28 lg:order-1 lg:col-span-8">
            {/* Overview */}
            <div id="overview" className="scroll-mt-28">
              <Reveal>
                <p className={`text-[11px] font-semibold uppercase tracking-[0.24em] ${theme.accentTextClass}`}>Overview</p>
                <p className="font-display mt-5 text-3xl leading-[1.3] text-white sm:text-4xl">{expo.description}</p>
              </Reveal>

              <dl className="mt-12 grid grid-cols-2 border-t border-white/15 md:grid-cols-4">
                {[
                  [String(expoExhibitors.length), 'Exhibitors'],
                  [String(expoSessions.length), 'Sessions'],
                  [String(days.length), days.length === 1 ? 'Day of content' : 'Days of content'],
                  [expo.ticketPrice, 'Delegate pass'],
                ].map(([v, l], i) => (
                  <Reveal key={l} delay={i * 0.08} y={16}>
                    <div className="border-b border-white/10 py-6 pr-4">
                      <dd className="font-display text-5xl text-white">
                        {/^\d/.test(v) && !v.includes('$') ? <CountUp value={v} /> : v}
                      </dd>
                      <dt className="mt-2 text-[11px] uppercase tracking-[0.18em] text-zinc-500">{l}</dt>
                    </div>
                  </Reveal>
                ))}
              </dl>
            </div>

            {/* Agenda */}
            <div id="agenda" className="scroll-mt-28">
              <Reveal>
                <p className={`text-[11px] font-semibold uppercase tracking-[0.24em] ${theme.accentTextClass}`}>Agenda</p>
                <h2 className="mt-3 text-4xl text-white sm:text-5xl">Sessions & workshops.</h2>
              </Reveal>

              {days.length === 0 ? (
                <p className={`mt-8 text-sm ${theme.textMutedClass}`}>The programme will be announced soon.</p>
              ) : (
                <div className="mt-10 space-y-12">
                  {days.map(([day, list]) => (
                    <div key={day}>
                      <Reveal y={14}>
                        <h3 className="font-display border-b border-white/25 pb-3 text-3xl italic text-white">{day}</h3>
                      </Reveal>
                      {list.map((ses, i) => {
                        const isBookmarked = bookmarkedSessionIds.includes(ses.id);
                        const isReg = registeredSessionIds.includes(ses.id);
                        return (
                          <Reveal key={ses.id} delay={Math.min(i, 3) * 0.06} y={18}>
                            <div className="grid gap-4 border-b border-white/10 py-7 md:grid-cols-12 md:items-center">
                              <p className="text-xs uppercase tracking-[0.16em] text-zinc-500 md:col-span-3">
                                {ses.timeSlot}
                              </p>
                              <div className="md:col-span-6">
                                <p className={`text-[11px] font-semibold uppercase tracking-[0.2em] ${theme.accentTextClass}`}>
                                  {ses.type} · {ses.topic}
                                </p>
                                <h4 className="mt-1.5 text-lg font-semibold text-white">{ses.title}</h4>
                                <p className="mt-1 text-sm text-zinc-400">
                                  {ses.speaker} · {ses.location}
                                </p>
                              </div>
                              <div className="flex items-center gap-3 md:col-span-3 md:justify-end">
                                <button
                                  type="button"
                                  onClick={() => toggleBookmarkSession(ses.id)}
                                  aria-label="Bookmark session"
                                  className={`inline-flex h-10 w-10 cursor-pointer items-center justify-center rounded-full border transition ${
                                    isBookmarked ? theme.sidebarActiveClass : 'border-white/15 text-zinc-400 hover:text-white'
                                  }`}
                                >
                                  <Bookmark className={`h-4 w-4 ${isBookmarked ? 'fill-current' : ''}`} />
                                </button>
                                <button
                                  type="button"
                                  onClick={() => toggleSessionRegistration(ses.id)}
                                  className={`cursor-pointer rounded-full px-5 py-2.5 text-xs font-semibold transition ${
                                    isReg
                                      ? 'border border-emerald-500/40 bg-emerald-500/15 text-emerald-200'
                                      : theme.primaryBtnClass
                                  }`}
                                >
                                  {isReg ? 'Reserved' : 'Reserve seat'}
                                </button>
                              </div>
                            </div>
                          </Reveal>
                        );
                      })}
                    </div>
                  ))}
                </div>
              )}
            </div>

            {/* Exhibitors */}
            <div id="exhibitors" className="scroll-mt-28">
              <Reveal>
                <p className={`text-[11px] font-semibold uppercase tracking-[0.24em] ${theme.accentTextClass}`}>Exhibitors</p>
                <h2 className="mt-3 text-4xl text-white sm:text-5xl">Who will be on the floor.</h2>
              </Reveal>

              {expoExhibitors.length === 0 ? (
                <p className={`mt-8 text-sm ${theme.textMutedClass}`}>Exhibitor line-up will be published soon.</p>
              ) : (
                <div className="mt-10 grid gap-6 sm:grid-cols-2">
                  {expoExhibitors.map((exh, i) => (
                    <Reveal key={exh.id} delay={i * 0.1} className="h-full">
                      <TiltCard className="h-full" max={3}>
                        <Link
                          to={`/exhibitors?highlight=${exh.id}`}
                          data-cursor="view"
                          className={`group flex h-full flex-col overflow-hidden rounded-xl border ${theme.cardClass}`}
                        >
                          <div className="relative h-40 overflow-hidden">
                            <img
                              src={exh.image || '/images/hero-auditorium.jpg'}
                              alt={exh.name}
                              className="h-full w-full object-cover transition-transform duration-700 group-hover:scale-105"
                            />
                            <div className="absolute inset-0 bg-gradient-to-t from-black/70 to-transparent" />
                            <span className="absolute left-4 top-4 bg-black/65 px-2.5 py-1 text-[10px] font-semibold uppercase tracking-[0.2em] text-white backdrop-blur">
                              Booth {exh.boothId}
                            </span>
                          </div>
                          <div className="flex flex-1 flex-col p-6">
                            <p className={`text-[11px] font-semibold uppercase tracking-[0.2em] ${theme.accentTextClass}`}>
                              {exh.category}
                            </p>
                            <h3 className="font-display mt-2 text-3xl text-white">{exh.name}</h3>
                            <p className="mt-2 text-sm text-zinc-400">{exh.tagline}</p>
                            <span className="mt-auto inline-flex items-center gap-2 pt-5 text-sm font-medium text-white">
                              <span className="underline-offset-4 group-hover:underline">View profile</span>
                              <ArrowRight className="h-4 w-4 transition-transform group-hover:translate-x-1" />
                            </span>
                          </div>
                        </Link>
                      </TiltCard>
                    </Reveal>
                  ))}
                </div>
              )}
            </div>

            {/* Floor plan */}
            <div id="floor-plan" className="scroll-mt-28">
              <Reveal>
                <p className={`text-[11px] font-semibold uppercase tracking-[0.24em] ${theme.accentTextClass}`}>Floor plan</p>
                <h2 className="mt-3 text-4xl text-white sm:text-5xl">Find your booth.</h2>
              </Reveal>
              <Reveal delay={0.1} y={40} className="mt-10">
                <InteractiveFloorPlan
                  mode="public"
                  onSelectExhibitor={(exh) => navigate(`/exhibitors?highlight=${exh.id}`)}
                />
              </Reveal>
            </div>
          </div>

          {/* Sidebar */}
          <aside className="order-1 lg:order-2 lg:col-span-4">
            <div className="space-y-8 lg:sticky lg:top-28">
              <Reveal x={30} y={0}>
                <div className={`rounded-xl border p-7 ${theme.cardClass}`}>
                  <p className="text-[10px] uppercase tracking-[0.22em] text-zinc-500">Delegate pass</p>
                  <p className="font-display mt-2 text-6xl text-white">{expo.ticketPrice}</p>

                  <dl className="mt-6 border-t border-white/10 text-sm">
                    {[
                      ['Date', expo.date],
                      ['Venue', expo.venue],
                      ['City', expo.city],
                    ].map(([k, v]) => (
                      <div key={k} className="flex justify-between gap-4 border-b border-white/10 py-3">
                        <dt className="text-zinc-500">{k}</dt>
                        <dd className="text-right text-white">{v}</dd>
                      </div>
                    ))}
                  </dl>

                  {fill !== null && (
                    <div className="mt-6">
                      <div className="mb-2 flex justify-between text-xs">
                        <span className="text-zinc-400">Booths booked</span>
                        <span className="text-white">
                          {booked} / {total}
                        </span>
                      </div>
                      <div className="h-[3px] overflow-hidden rounded-full bg-white/10">
                        <motion.div
                          className={`h-full ${accentBg}`}
                          initial={{ width: 0 }}
                          whileInView={{ width: `${fill}%` }}
                          viewport={{ once: true }}
                          transition={{ duration: 1, ease: [0.22, 1, 0.36, 1] }}
                        />
                      </div>
                    </div>
                  )}

                  <Magnetic className="mt-7 block">
                    <button
                      type="button"
                      onClick={() => toggleExpoRegistration(expo.id)}
                      className={`inline-flex w-full cursor-pointer items-center justify-center gap-2 rounded-full py-3.5 text-sm font-semibold transition ${
                        isRegistered
                          ? 'border border-emerald-500/40 bg-emerald-500/15 text-emerald-200'
                          : theme.primaryBtnClass
                      }`}
                    >
                      {isRegistered && <CheckCircle2 className="h-4 w-4" />}
                      <span>{isRegistered ? 'You are registered' : 'Register now'}</span>
                    </button>
                  </Magnetic>
                  <Link
                    to="/get-started?role=exhibitor"
                    className={`mt-3 flex w-full items-center justify-center rounded-full py-3 text-sm font-medium ${theme.outlineBtnClass}`}
                  >
                    Apply as exhibitor
                  </Link>
                </div>
              </Reveal>

              {/* On this page */}
              <nav aria-label="On this page" className="hidden lg:block">
                <p className="mb-3 text-[10px] uppercase tracking-[0.22em] text-zinc-500">On this page</p>
                <ul className="border-l border-white/10">
                  {SECTIONS.map((s) => {
                    const on = active === s.id;
                    return (
                      <li key={s.id}>
                        <button
                          type="button"
                          onClick={() => goTo(s.id)}
                          className={`relative -ml-px cursor-pointer border-l-2 py-2 pl-5 text-sm transition ${
                            on
                              ? `${isLuxe ? 'border-[#D4AF37]' : 'border-[#42D6C5]'} text-white`
                              : 'border-transparent text-zinc-500 hover:text-zinc-200'
                          }`}
                        >
                          {s.label}
                        </button>
                      </li>
                    );
                  })}
                </ul>
              </nav>
            </div>
          </aside>
        </div>
      </section>

      {/* ───────── NEXT EXPO ───────── */}
      {nextExpo && nextExpo.id !== expo.id && (
        <section className="relative isolate overflow-hidden border-t border-white/10">
          <Link to={`/events/${nextExpo.id}`} data-cursor="view" className="group block">
            <div className="absolute inset-0 -z-10">
              <Img
                src={nextExpo.image}
                fallback="/images/expo-keynote-arena.jpg"
                alt=""
                className="h-full w-full object-cover transition-transform duration-1000 group-hover:scale-105"
              />
            </div>
            <div className="absolute inset-0 -z-10 bg-black/75 transition group-hover:bg-black/65" />
            <div className="mx-auto max-w-[1380px] px-6 py-28 lg:px-12 lg:py-36">
              <p className="text-[11px] font-semibold uppercase tracking-[0.24em] text-zinc-400">Next expo</p>
              <h2 className="mt-4 max-w-4xl text-5xl leading-[1.05] text-white sm:text-7xl">{nextExpo.title}</h2>
              <p className="mt-5 text-sm text-zinc-300">
                {nextExpo.date} · {nextExpo.city}
              </p>
              <span className="mt-8 inline-flex items-center gap-3 text-sm font-medium text-white">
                <span className="underline-offset-4 group-hover:underline">Explore this expo</span>
                <ArrowRight className="h-5 w-5 transition-transform group-hover:translate-x-2" />
              </span>
            </div>
          </Link>
        </section>
      )}
    </PublicLayout>
  );
}