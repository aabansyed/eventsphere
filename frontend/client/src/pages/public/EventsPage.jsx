import { ArrowRight, Bookmark, Search } from 'lucide-react';
import { lazy, Suspense, useEffect, useMemo, useState } from 'react';
import { Link, useLocation } from 'react-router-dom';
import { ExpoHallIllustration } from '../../components/common/ExhibitionVisuals';
import PublicLayout from '../../components/layout/PublicLayout';
import GsapHeading from '../../components/motion/GsapHeading';
import Reveal from '../../components/motion/Reveal';
import TiltCard from '../../components/motion/TiltCard';
import VelocityMarquee from '../../components/motion/VelocityMarquee';
import PageHero from '../../components/page/PageHero';
import { TextFilters, UnderlineTabs } from '../../components/page/Tabs';
import Avatar from '../../components/common/Avatar';
import { useAppState } from '../../context/AppStateContext';
import { useTheme } from '../../context/ThemeContext';

// 3D alag chunk mein, page khulne ke baad load hota hai
const PageVisual = lazy(() => import('../../components/three/PageVisual'));

export default function EventsPage() {
  const { theme } = useTheme();
  const {
    expos,
    exhibitors,
    getPhoto,
    getSeatsLeft,
    bookmarkedExpoIds,
    toggleBookmarkExpo,
    registeredExpoIds,
  } = useAppState();

  const location = useLocation();

  const [tab, setTab] = useState('all');
  const [search, setSearch] = useState('');
  const [sessionFilter, setSessionFilter] = useState('All');

  useEffect(() => {
    if (location.hash === '#schedule') setTab('schedule');
  }, [location.hash]);

  const categories = useMemo(() => {
    const list = [...new Set(expos.map((e) => e.category))];
    return list.length ? list : ['Trade shows'];
  }, [expos]);

  const filteredExpos = useMemo(() => {
    return expos.filter(
      (e) =>
        e.title.toLowerCase().includes(search.toLowerCase()) ||
        e.city.toLowerCase().includes(search.toLowerCase()) ||
        e.category.toLowerCase().includes(search.toLowerCase())
    );
  }, [expos, search]);

  // Schedule tab: exhibitor ki approved exhibitions, type (Event / Workshop) ke hisaab se
  const scheduleItems = filteredExpos.filter(
    (e) =>
      tab !== 'schedule' ||
      sessionFilter === 'All' ||
      (sessionFilter === 'Bookmarked' ? bookmarkedExpoIds.includes(e.id) : e.type === sessionFilter)
  );

  // Bookmarked tab: sirf saved expos
  const savedExpos = filteredExpos.filter((e) => bookmarkedExpoIds.includes(e.id));
  const visibleExpos = tab === 'bookmarked' ? savedExpos : filteredExpos;
  const bookmarkCount = expos.filter((e) => bookmarkedExpoIds.includes(e.id)).length;
  const nothingSaved = tab === 'bookmarked' && !savedExpos.length;

  return (
    <PublicLayout>
      <PageHero
        index="02"
        crumb="Events"
        eyebrow="Expos & Schedules"
        title="Find your next"
        accent="trade show."
        description="Register for international expos, and reserve event and workshop seats before you travel."
        visual={
          <Suspense fallback={null}>
            <PageVisual kind="events" />
          </Suspense>
        }
        meta={[
          { value: String(expos.length), label: 'Flagship expos' },
          { value: String(expos.filter((e) => e.type === 'Workshop').length), label: 'Workshops' },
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
            className="w-full border-0 border-b border-white/30 bg-transparent py-3 pl-7 pr-2 text-sm text-white outline-none transition placeholder:text-zinc-400 focus:border-white/70"
          />
        </div>
      </PageHero>

      {/* Categories ticker (scroll ki raftaar se tez/ulta hota hai) */}
      <div className="border-b border-white/10 bg-black/20 py-4">
        <VelocityMarquee baseVelocity={-2}>
          {categories.map((c) => (
            <span key={c} className="flex items-center gap-4 whitespace-nowrap pr-4 text-xs font-medium uppercase tracking-[0.2em] text-white/50">
              {c}
              <span className={`text-base ${theme.accentTextClass}`}>✦</span>
            </span>
          ))}
        </VelocityMarquee>
      </div>

      <div className="mx-auto max-w-[1380px] px-6 py-14 lg:px-12">
        {/* Tabs + filters */}
        <div className="flex flex-col justify-between gap-5 border-b border-white/10 md:flex-row md:items-end">
          <UnderlineTabs
            id="events"
            value={tab}
            onChange={setTab}
            tabs={[
              { id: 'all', label: 'All', count: expos.length },
              { id: 'expos', label: 'Expos', count: expos.length },
              { id: 'schedule', label: 'Schedule & Workshops', count: expos.length },
              { id: 'bookmarked', label: 'Bookmarked', count: bookmarkCount },
            ]}
          />
          <div className="pb-4">
            {tab === 'schedule' && (
              <TextFilters
                label="Filter schedule"
                options={['All', 'Event', 'Workshop', 'Bookmarked']}
                value={sessionFilter}
                onChange={setSessionFilter}
              />
            )}
          </div>
        </div>

        {/* EXPOS (All + Expos tab) */}
        {(tab === 'all' || tab === 'expos' || (tab === 'bookmarked' && savedExpos.length > 0)) && (
          <div className="mt-12 grid grid-cols-1 gap-8 md:grid-cols-2">
            {visibleExpos.map((expo, idx) => {
              const isSaved = bookmarkedExpoIds.includes(expo.id);
              const seatsLeft = getSeatsLeft(expo);
              return (
                <Reveal key={expo.id} delay={(idx % 2) * 0.12} className="h-full">
                  <TiltCard className="h-full" max={3}>
                    <article
                      data-cursor="view"
                      className={`flex h-full flex-col overflow-hidden rounded-xl border ${theme.cardClass}`}
                    >
                      <div className="relative overflow-hidden">
                        <ExpoHallIllustration src={expo.image} alt={expo.title} variant={idx} className="h-64 w-full" />
                        <button
                          type="button"
                          onClick={() => toggleBookmarkExpo(expo.id)}
                          aria-label={isSaved ? 'Remove bookmark' : 'Bookmark event'}
                          aria-pressed={isSaved}
                          className={`absolute right-4 top-4 z-10 inline-flex h-10 w-10 cursor-pointer items-center justify-center rounded-full border backdrop-blur transition ${
                            isSaved ? theme.sidebarActiveClass : 'border-white/20 bg-black/60 text-white hover:bg-black/80'
                          }`}
                        >
                          <Bookmark className={`h-4 w-4 ${isSaved ? 'fill-current' : ''}`} />
                        </button>
                      </div>

                      <div className="flex flex-1 flex-col p-7">
                        <p className={`text-[11px] font-semibold uppercase tracking-[0.2em] ${theme.accentTextClass}`}>
                          {expo.category}
                        </p>
                        <h2 className="mt-3 text-3xl leading-[1.1] text-white">{expo.title}</h2>
                        {expo.exhibitorName && (
                          <p className="mt-3 flex items-center gap-2.5 text-sm text-zinc-300">
                            <Avatar name={expo.exhibitorName} photo={getPhoto(expo.exhibitorEmail)} className="h-8 w-8 text-[10px]" />
                            {expo.exhibitorName}
                          </p>
                        )}
                        <p className={`mt-3 line-clamp-3 text-sm leading-relaxed ${theme.textMutedClass}`}>
                          {expo.description}
                        </p>

                        <dl className="mt-7 grid grid-cols-2 border-t border-white/10">
                          {[
                            ['Date', expo.date],
                            ['City', expo.city],
                            ['Seats', expo.seatsTotal],
                            ['Pass', expo.ticketPrice],
                          ].map(([k, v]) => (
                            <div key={k} className="border-b border-white/10 py-3 pr-3">
                              <dt className="text-[10px] uppercase tracking-[0.18em] text-zinc-500">{k}</dt>
                              <dd className="mt-1 text-sm text-white">{v}</dd>
                            </div>
                          ))}
                        </dl>

                        <div className="flex items-center justify-between border-b border-white/10 py-3">
                          <span className="text-[10px] uppercase tracking-[0.18em] text-zinc-500">Seats left</span>
                          <span className={`text-sm font-semibold ${seatsLeft === 0 ? 'text-rose-300' : theme.accentTextClass}`}>
                            {seatsLeft === 0 ? 'Sold out' : `${seatsLeft} of ${expo.seatsTotal}`}
                          </span>
                        </div>

                        <div className="mt-auto pt-7">
                          <Link
                            to={`/events/${expo.id}`}
                            className={`group inline-flex items-center gap-2 rounded-full px-6 py-2.5 text-xs font-semibold transition ${theme.primaryBtnClass}`}
                          >
                            <span>Details</span>
                            <ArrowRight className="h-4 w-4 transition-transform group-hover:translate-x-1" />
                          </Link>
                        </div>
                      </div>
                    </article>
                  </TiltCard>
                </Reveal>
              );
            })}
            {tab !== 'bookmarked' && filteredExpos.length === 0 && (
              <p className={`col-span-full py-16 text-center text-sm ${theme.textMutedClass}`}>
                No expos match your search.
              </p>
            )}
          </div>
        )}

        {/* SCHEDULE & WORKSHOPS (All + Schedule tab) */}
        {(tab === 'all' || tab === 'schedule') && (
          <div className={tab === 'all' ? 'mt-20' : 'mt-6'}>
            {tab === 'all' && (
              <div className="border-b border-white/10 pb-6">
                <GsapHeading text="Schedule & Workshops" className="text-4xl text-white" />
              </div>
            )}
            {scheduleItems.map((item, sIdx) => {
              const isBookmarked = bookmarkedExpoIds.includes(item.id);
              const isReg = registeredExpoIds.includes(item.id);
              return (
                <Reveal key={item.id} delay={Math.min(sIdx, 4) * 0.05} y={20}>
                  <div className="grid gap-5 border-b border-white/10 py-8 lg:grid-cols-12 lg:items-center">
                    <div className="lg:col-span-3">
                      <p className="font-display text-3xl leading-none text-white">{item.date}</p>
                      <p className="mt-2 text-xs uppercase tracking-[0.16em] text-zinc-500">{item.timeSlot}</p>
                    </div>

                    <div className="lg:col-span-6">
                      <p className={`text-[11px] font-semibold uppercase tracking-[0.2em] ${theme.accentTextClass}`}>
                        {[item.type, item.category].filter(Boolean).join(' · ')}
                      </p>
                      <h3 className="mt-2 text-xl font-semibold text-white">{item.title}</h3>
                      <p className="mt-1 text-sm text-zinc-400">
                        {[item.exhibitorName, item.venue, item.city].filter(Boolean).join(' · ')}
                      </p>
                    </div>

                    <div className="flex items-center gap-3 lg:col-span-3 lg:justify-end">
                      <button
                        type="button"
                        onClick={() => toggleBookmarkExpo(item.id)}
                        aria-label={isBookmarked ? 'Remove bookmark' : 'Bookmark event'}
                        aria-pressed={isBookmarked}
                        className={`inline-flex h-10 w-10 cursor-pointer items-center justify-center rounded-full border transition ${
                          isBookmarked ? theme.sidebarActiveClass : 'border-white/15 text-zinc-400 hover:text-white'
                        }`}
                      >
                        <Bookmark className={`h-4 w-4 ${isBookmarked ? 'fill-current' : ''}`} />
                      </button>
                      <Link
                        to={`/events/${item.id}`}
                        className={`rounded-full px-6 py-2.5 text-xs font-semibold transition ${
                          isReg
                            ? 'border border-emerald-500/40 bg-emerald-500/15 text-emerald-200'
                            : theme.primaryBtnClass
                        }`}
                      >
                        {isReg ? 'Seat confirmed' : 'Reserve seat'}
                      </Link>
                    </div>
                  </div>
                </Reveal>
              );
            })}
            {scheduleItems.length === 0 && (
              <p className={`py-16 text-center text-sm ${theme.textMutedClass}`}>Nothing matches this filter.</p>
            )}
          </div>
        )}

        {nothingSaved && (
          <p className={`py-16 text-center text-sm ${theme.textMutedClass}`}>
            {search ? 'No bookmarks match your search.' : 'Nothing bookmarked yet. Tap the bookmark icon on an event.'}
          </p>
        )}
      </div>
    </PublicLayout>
  );
}