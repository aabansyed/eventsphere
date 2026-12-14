import { ArrowRight, Bookmark, CheckCircle2, Search } from 'lucide-react';
import { useEffect, useMemo, useState } from 'react';
import { Link, useLocation, useNavigate } from 'react-router-dom';
import { ExpoHallIllustration } from '../../components/common/ExhibitionVisuals';
import InteractiveFloorPlan from '../../components/floorplan/InteractiveFloorPlan';
import PublicLayout from '../../components/layout/PublicLayout';
import Reveal from '../../components/motion/Reveal';
import TiltCard from '../../components/motion/TiltCard';
import PageHero from '../../components/page/PageHero';
import { TextFilters, UnderlineTabs } from '../../components/page/Tabs';
import { PAGE_IMAGES } from '../../config/homeImages';
import { useAppState } from '../../context/AppStateContext';
import { useTheme } from '../../context/ThemeContext';

export default function EventsPage() {
  const { theme } = useTheme();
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

  const location = useLocation();
  const navigate = useNavigate();

  const [tab, setTab] = useState('expos');
  const [search, setSearch] = useState('');
  const [statusFilter, setStatusFilter] = useState('All');
  const [sessionFilter, setSessionFilter] = useState('All');

  useEffect(() => {
    if (location.hash === '#floor-plan') setTab('floor-plan');
    else if (location.hash === '#schedule') setTab('schedule');
  }, [location.hash]);

  const filteredExpos = useMemo(() => {
    return expos.filter((e) => {
      const matchQuery =
        e.title.toLowerCase().includes(search.toLowerCase()) ||
        e.city.toLowerCase().includes(search.toLowerCase()) ||
        e.category.toLowerCase().includes(search.toLowerCase());
      const matchStatus = statusFilter === 'All' || e.status === statusFilter;
      return matchQuery && matchStatus;
    });
  }, [expos, search, statusFilter]);

  const filteredSessions = useMemo(() => {
    return sessions.filter((s) => {
      const matchQuery =
        s.title.toLowerCase().includes(search.toLowerCase()) ||
        s.speaker.toLowerCase().includes(search.toLowerCase()) ||
        s.topic.toLowerCase().includes(search.toLowerCase());
      const matchType =
        sessionFilter === 'All' ||
        (sessionFilter === 'Bookmarked' && bookmarkedSessionIds.includes(s.id)) ||
        s.type === sessionFilter;
      return matchQuery && matchType;
    });
  }, [sessions, search, sessionFilter, bookmarkedSessionIds]);

  return (
    <PublicLayout>
      <PageHero
        index="02"
        crumb="Events"
        eyebrow="Expos & Schedules"
        title="Find your next"
        accent="trade show."
        description="Register for international expos, reserve keynote and workshop seats, and walk the live floor plan before you travel."
        image={PAGE_IMAGES.events}
        meta={[
          { value: String(expos.length), label: 'Flagship expos' },
          { value: String(sessions.length), label: 'Sessions & workshops' },
          { value: String(exhibitors.length), label: 'Verified exhibitors' },
        ]}
      >
        <div className="relative w-full max-w-md">
          <Search className="absolute left-0 top-1/2 h-4 w-4 -translate-y-1/2 text-zinc-400" />
          <input
            type="text"
            value={search}
            onChange={(e) => setSearch(e.target.value)}
            placeholder="Search expos, cities, speakers"
            style={{ boxShadow: 'none' }}
            className="w-full border-0 border-b border-white/30 bg-transparent py-3 pl-7 pr-2 text-sm text-white outline-none transition placeholder:text-zinc-400 focus:border-[#F0C86E]"
          />
        </div>
      </PageHero>

      <div className="mx-auto max-w-[1380px] px-6 py-14 lg:px-12">
        {/* Tabs + filters */}
        <div className="flex flex-col justify-between gap-5 border-b border-white/10 md:flex-row md:items-end">
          <UnderlineTabs
            id="events"
            value={tab}
            onChange={setTab}
            tabs={[
              { id: 'expos', label: 'Expos', count: expos.length },
              { id: 'schedule', label: 'Schedule & Workshops', count: sessions.length },
              { id: 'floor-plan', label: 'Floor Plan' },
            ]}
          />
          <div className="pb-4">
            {tab === 'expos' && (
              <TextFilters
                label="Filter expos"
                options={['All', 'Featured', 'Live', 'Upcoming']}
                value={statusFilter}
                onChange={setStatusFilter}
              />
            )}
            {tab === 'schedule' && (
              <TextFilters
                label="Filter sessions"
                options={['All', 'Keynote', 'Workshop', 'Bookmarked']}
                value={sessionFilter}
                onChange={setSessionFilter}
              />
            )}
          </div>
        </div>

        {/* TAB 1: EXPOS */}
        {tab === 'expos' && (
          <div className="mt-12 grid grid-cols-1 gap-8 md:grid-cols-2">
            {filteredExpos.map((expo, idx) => {
              const isRegistered = registeredExpoIds.includes(expo.id);
              return (
                <Reveal key={expo.id} delay={(idx % 2) * 0.12} className="h-full">
                  <TiltCard className="h-full" max={3}>
                    <article
                      data-cursor="view"
                      className={`flex h-full flex-col overflow-hidden rounded-xl border ${theme.cardClass}`}
                    >
                      <div className="relative overflow-hidden">
                        <ExpoHallIllustration src={expo.image} alt={expo.title} variant={idx} className="h-64 w-full" />
                        <span className="absolute left-4 top-4 bg-black/65 px-2.5 py-1 text-[10px] font-semibold uppercase tracking-[0.2em] text-white backdrop-blur">
                          {expo.status}
                        </span>
                      </div>

                      <div className="flex flex-1 flex-col p-7">
                        <p className={`text-[11px] font-semibold uppercase tracking-[0.2em] ${theme.accentTextClass}`}>
                          {expo.category}
                        </p>
                        <h2 className="mt-3 text-3xl leading-[1.1] text-white">{expo.title}</h2>
                        <p className={`mt-3 line-clamp-3 text-sm leading-relaxed ${theme.textMutedClass}`}>
                          {expo.description}
                        </p>

                        <dl className="mt-7 grid grid-cols-2 border-t border-white/10">
                          {[
                            ['Date', expo.date],
                            ['City', expo.city],
                            ['Delegates', expo.attendeesCount],
                            ['Pass', expo.ticketPrice],
                          ].map(([k, v]) => (
                            <div key={k} className="border-b border-white/10 py-3 pr-3">
                              <dt className="text-[10px] uppercase tracking-[0.18em] text-zinc-500">{k}</dt>
                              <dd className="mt-1 text-sm text-white">{v}</dd>
                            </div>
                          ))}
                        </dl>

                        <div className="mt-auto flex flex-wrap items-center justify-between gap-4 pt-7">
                          <Link
                            to={`/events/${expo.id}`}
                            className="group inline-flex items-center gap-2 text-sm font-medium text-white"
                          >
                            <span className="underline-offset-4 group-hover:underline">Details & booths</span>
                            <ArrowRight className="h-4 w-4 transition-transform group-hover:translate-x-1" />
                          </Link>

                          <button
                            type="button"
                            onClick={() => toggleExpoRegistration(expo.id)}
                            className={`inline-flex cursor-pointer items-center gap-1.5 rounded-full px-6 py-2.5 text-xs font-semibold transition ${
                              isRegistered
                                ? 'border border-emerald-500/40 bg-emerald-500/15 text-emerald-200'
                                : theme.primaryBtnClass
                            }`}
                          >
                            {isRegistered && <CheckCircle2 className="h-3.5 w-3.5" />}
                            <span>{isRegistered ? 'Pass registered' : 'Register for expo'}</span>
                          </button>
                        </div>
                      </div>
                    </article>
                  </TiltCard>
                </Reveal>
              );
            })}
            {filteredExpos.length === 0 && (
              <p className={`col-span-full py-16 text-center text-sm ${theme.textMutedClass}`}>
                No expos match your search.
              </p>
            )}
          </div>
        )}

        {/* TAB 2: SCHEDULE */}
        {tab === 'schedule' && (
          <div className="mt-6">
            {filteredSessions.map((ses, sIdx) => {
              const isBookmarked = bookmarkedSessionIds.includes(ses.id);
              const isReg = registeredSessionIds.includes(ses.id);
              const expo = expos.find((e) => e.id === ses.expoId);
              return (
                <Reveal key={ses.id} delay={Math.min(sIdx, 4) * 0.05} y={20}>
                  <div className="grid gap-5 border-b border-white/10 py-8 lg:grid-cols-12 lg:items-center">
                    <div className="lg:col-span-3">
                      <p className="font-display text-3xl leading-none text-white">{ses.day}</p>
                      <p className="mt-2 text-xs uppercase tracking-[0.16em] text-zinc-500">{ses.timeSlot}</p>
                    </div>

                    <div className="lg:col-span-6">
                      <p className={`text-[11px] font-semibold uppercase tracking-[0.2em] ${theme.accentTextClass}`}>
                        {ses.type} · {ses.topic}
                      </p>
                      <h3 className="mt-2 text-xl font-semibold text-white">{ses.title}</h3>
                      <p className="mt-1 text-sm text-zinc-400">
                        {ses.speaker} · {ses.location}
                        {expo && <span className="text-zinc-500"> · {expo.title}</span>}
                      </p>
                    </div>

                    <div className="flex items-center gap-3 lg:col-span-3 lg:justify-end">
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
                        className={`cursor-pointer rounded-full px-6 py-2.5 text-xs font-semibold transition ${
                          isReg
                            ? 'border border-emerald-500/40 bg-emerald-500/15 text-emerald-200'
                            : theme.primaryBtnClass
                        }`}
                      >
                        {isReg ? 'Seat confirmed' : 'Reserve seat'}
                      </button>
                    </div>
                  </div>
                </Reveal>
              );
            })}
            {filteredSessions.length === 0 && (
              <p className={`py-16 text-center text-sm ${theme.textMutedClass}`}>No sessions match your filters.</p>
            )}
          </div>
        )}

        {/* TAB 3: FLOOR PLAN */}
        {tab === 'floor-plan' && (
          <Reveal y={40} className="mt-12">
            <InteractiveFloorPlan
              mode="public"
              onSelectExhibitor={(exh) => navigate(`/exhibitors?highlight=${exh.id}`)}
            />
          </Reveal>
        )}
      </div>
    </PublicLayout>
  );
}