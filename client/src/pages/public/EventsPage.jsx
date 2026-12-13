import {
  Bookmark,
  Calendar,
  CheckCircle2,
  Clock,
  MapPin,
  Search,
  Users,
} from 'lucide-react';
import { useEffect, useMemo, useState } from 'react';
import { Link, useLocation, useNavigate } from 'react-router-dom';
import { ExpoHallIllustration } from '../../components/common/ExhibitionVisuals';
import StatusBadge from '../../components/common/StatusBadge';
import InteractiveFloorPlan from '../../components/floorplan/InteractiveFloorPlan';
import PublicLayout from '../../components/layout/PublicLayout';
import Reveal from '../../components/motion/Reveal';
import TiltCard from '../../components/motion/TiltCard';
import PageHero from '../../components/page/PageHero';
import { useAppState } from '../../context/AppStateContext';
import { useTheme } from '../../context/ThemeContext';

export default function EventsPage() {
  const { theme } = useTheme();
  const {
    expos,
    sessions,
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
        eyebrow="Attendee Portal • Expos & Schedules"
        title="Explore Global Expos, Sessions & Floor Plans"
        description="Register for international trade shows, reserve keynote & workshop seats, bookmark sessions, and inspect live exhibition booth maps."
      >
        <div className="relative w-full max-w-md">
          <Search className="w-4 h-4 text-zinc-400 absolute left-3.5 top-1/2 -translate-y-1/2" />
          <input
            type="text"
            value={search}
            onChange={(e) => setSearch(e.target.value)}
            placeholder="Search expos, cities, speakers..."
            className={`w-full pl-10 pr-4 py-3 rounded-xl text-sm border ${theme.inputClass}`}
          />
        </div>
      </PageHero>

      <div className="max-w-[1380px] mx-auto px-6 lg:px-12 py-12 space-y-10">
        {/* Sub-Navigation Tabs */}
        <div className="flex flex-wrap items-center justify-between gap-4 border-b border-white/10 pb-4">
          <div className="flex flex-wrap gap-2">
            {[
              { id: 'expos', label: `Expos (${expos.length})` },
              { id: 'schedule', label: `Schedule & Workshops (${sessions.length})` },
              { id: 'floor-plan', label: 'Exhibition Floor Plan' },
            ].map((item) => (
              <button
                key={item.id}
                type="button"
                onClick={() => setTab(item.id)}
                className={`px-5 py-2.5 rounded-full text-xs sm:text-sm font-semibold transition cursor-pointer ${
                  tab === item.id ? theme.primaryBtnClass : theme.outlineBtnClass
                }`}
              >
                {item.label}
              </button>
            ))}
          </div>

          {tab === 'expos' && (
            <div className="flex flex-wrap gap-2">
              {['All', 'Featured', 'Live', 'Upcoming'].map((st) => (
                <button
                  key={st}
                  type="button"
                  onClick={() => setStatusFilter(st)}
                  className={`px-3.5 py-1.5 rounded-full text-xs font-medium border transition cursor-pointer ${
                    statusFilter === st ? theme.sidebarActiveClass : 'border-white/10 text-zinc-400 hover:text-white'
                  }`}
                >
                  {st}
                </button>
              ))}
            </div>
          )}

          {tab === 'schedule' && (
            <div className="flex flex-wrap gap-2">
              {['All', 'Keynote', 'Workshop', 'Bookmarked'].map((f) => (
                <button
                  key={f}
                  type="button"
                  onClick={() => setSessionFilter(f)}
                  className={`px-3.5 py-1.5 rounded-full text-xs font-medium border transition cursor-pointer ${
                    sessionFilter === f ? theme.sidebarActiveClass : 'border-white/10 text-zinc-400 hover:text-white'
                  }`}
                >
                  {f}
                </button>
              ))}
            </div>
          )}
        </div>

        {/* TAB 1: EXPOS DIRECTORY */}
        {tab === 'expos' && (
          <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
            {filteredExpos.map((expo, idx) => {
              const isRegistered = registeredExpoIds.includes(expo.id);
              return (
                <Reveal key={expo.id} delay={(idx % 2) * 0.12} className="h-full">
                <TiltCard className="h-full" max={4}>
                <article
                  data-cursor="view"
                  className={`h-full rounded-2xl border overflow-hidden flex flex-col justify-between ${theme.cardClass}`}
                >
                  <div>
                    <div className="p-3 pb-0">
                      <ExpoHallIllustration src={expo.image} alt={expo.title} variant={idx} className="w-full h-48" />
                    </div>
                    <div className="p-6">
                      <div className="flex items-center justify-between gap-2 mb-3">
                        <span className={`text-xs font-medium ${theme.accentTextClass}`}>
                          {expo.category}
                        </span>
                        <StatusBadge status={expo.status} />
                      </div>
                      <h2 className="text-xl font-bold text-white mb-2">{expo.title}</h2>
                      <p className={`text-sm leading-relaxed mb-4 ${theme.textMutedClass}`}>
                        {expo.description}
                      </p>

                      <div className="grid grid-cols-1 sm:grid-cols-2 gap-2 text-xs text-zinc-300">
                        <span className="inline-flex items-center gap-1.5">
                          <Calendar className={`w-3.5 h-3.5 ${theme.accentTextClass}`} />
                          {expo.date}
                        </span>
                        <span className="inline-flex items-center gap-1.5">
                          <MapPin className={`w-3.5 h-3.5 ${theme.accentTextClass}`} />
                          {expo.city}
                        </span>
                        <span className="inline-flex items-center gap-1.5">
                          <Users className={`w-3.5 h-3.5 ${theme.accentTextClass}`} />
                          {expo.attendeesCount} Delegates
                        </span>
                        <span className="font-semibold text-white">{expo.ticketPrice}</span>
                      </div>
                    </div>
                  </div>

                  <div className="px-6 pb-6 pt-4 border-t border-white/10 flex flex-wrap items-center justify-between gap-3">
                    <Link
                      to={`/events/${expo.id}`}
                      className={`px-4 py-2 rounded-full text-xs font-medium ${theme.outlineBtnClass}`}
                    >
                      Event Details & Booths
                    </Link>

                    <button
                      type="button"
                      onClick={() => toggleExpoRegistration(expo.id)}
                      className={`inline-flex items-center gap-1.5 px-5 py-2 rounded-full text-xs font-semibold transition cursor-pointer ${
                        isRegistered
                          ? 'bg-emerald-500/20 border border-emerald-500/40 text-emerald-200'
                          : theme.primaryBtnClass
                      }`}
                    >
                      {isRegistered && <CheckCircle2 className="w-3.5 h-3.5" />}
                      <span>{isRegistered ? 'Pass Registered' : 'Register for Expo'}</span>
                    </button>
                  </div>
                </article>
                </TiltCard>
                </Reveal>
              );
            })}
          </div>
        )}

        {/* TAB 2: SCHEDULE & WORKSHOPS */}
        {tab === 'schedule' && (
          <div className="space-y-4">
            {filteredSessions.map((ses, sIdx) => {
              const isBookmarked = bookmarkedSessionIds.includes(ses.id);
              const isReg = registeredSessionIds.includes(ses.id);
              const expo = expos.find((e) => e.id === ses.expoId);
              return (
                <Reveal key={ses.id} x={-40} y={0} delay={Math.min(sIdx, 4) * 0.06}>
                <div
                  className={`rounded-2xl border p-5 sm:p-6 flex flex-col lg:flex-row lg:items-center justify-between gap-5 transition hover:translate-x-1 ${theme.cardClass}`}
                >
                  <div className="space-y-2 max-w-3xl">
                    <div className="flex flex-wrap items-center gap-2 text-xs">
                      <span className={`px-2.5 py-0.5 rounded-full border ${theme.badgeClass}`}>
                        {ses.type}
                      </span>
                      <span className={theme.accentTextClass}>{ses.topic}</span>
                      {expo && <span className="text-zinc-400">• {expo.title}</span>}
                    </div>
                    <h3 className="text-lg font-bold text-white">{ses.title}</h3>
                    <p className="text-sm text-zinc-300">Speaker: {ses.speaker}</p>
                    <div className="flex flex-wrap items-center gap-4 text-xs text-zinc-400 pt-1">
                      <span className="inline-flex items-center gap-1.5">
                        <Calendar className="w-3.5 h-3.5" /> {ses.day}
                      </span>
                      <span className="inline-flex items-center gap-1.5">
                        <Clock className="w-3.5 h-3.5" /> {ses.timeSlot}
                      </span>
                      <span className="inline-flex items-center gap-1.5">
                        <MapPin className="w-3.5 h-3.5" /> {ses.location}
                      </span>
                    </div>
                  </div>

                  <div className="flex items-center gap-3 shrink-0">
                    <button
                      type="button"
                      onClick={() => toggleBookmarkSession(ses.id)}
                      aria-label="Bookmark session"
                      className={`inline-flex items-center gap-1.5 px-4 py-2 rounded-full text-xs font-medium border transition cursor-pointer ${
                        isBookmarked ? theme.sidebarActiveClass : theme.outlineBtnClass
                      }`}
                    >
                      <Bookmark className={`w-3.5 h-3.5 ${isBookmarked ? 'fill-current' : ''}`} />
                      <span>{isBookmarked ? 'Bookmarked' : 'Bookmark'}</span>
                    </button>

                    <button
                      type="button"
                      onClick={() => toggleSessionRegistration(ses.id)}
                      className={`px-5 py-2 rounded-full text-xs font-semibold transition cursor-pointer ${
                        isReg
                          ? 'bg-emerald-500/20 border border-emerald-500/40 text-emerald-200'
                          : theme.primaryBtnClass
                      }`}
                    >
                      {isReg ? 'Seat Confirmed' : 'Reserve Seat'}
                    </button>
                  </div>
                </div>
                </Reveal>
              );
            })}
          </div>
        )}

        {/* TAB 3: INTERACTIVE FLOOR PLAN */}
        {tab === 'floor-plan' && (
          <Reveal y={40}>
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