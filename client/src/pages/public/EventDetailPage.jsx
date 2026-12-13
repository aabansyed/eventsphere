import { ArrowLeft, Bookmark, Calendar, CheckCircle2, Clock, MapPin, Users } from 'lucide-react';
import { Link, useNavigate, useParams } from 'react-router-dom';
import { ExpoHallIllustration } from '../../components/common/ExhibitionVisuals';
import StatusBadge from '../../components/common/StatusBadge';
import InteractiveFloorPlan from '../../components/floorplan/InteractiveFloorPlan';
import PublicLayout from '../../components/layout/PublicLayout';
import Reveal from '../../components/motion/Reveal';
import TiltCard from '../../components/motion/TiltCard';
import { useAppState } from '../../context/AppStateContext';
import { useTheme } from '../../context/ThemeContext';

export default function EventDetailPage() {
  const { id } = useParams();
  const navigate = useNavigate();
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

  const expo = expos.find((e) => e.id === id) || expos[0];
  const expoSessions = sessions.filter((s) => s.expoId === expo.id);
  const expoExhibitors = exhibitors.filter((e) => e.expoId === expo.id);
  const isRegistered = registeredExpoIds.includes(expo.id);

  return (
    <PublicLayout>
      <div className="max-w-[1380px] mx-auto px-6 lg:px-12 py-10 space-y-12">
        <Link
          to="/events"
          className="inline-flex items-center gap-2 text-xs font-medium text-zinc-400 hover:text-white transition"
        >
          <ArrowLeft className="w-4 h-4" /> Back to Expos Directory
        </Link>

        {/* Expo Overview Hero */}
        <Reveal y={36} scale={0.98} duration={0.9}>
        <div className={`rounded-3xl border overflow-hidden grid grid-cols-1 lg:grid-cols-12 ${theme.cardClass}`}>
          <div className="lg:col-span-5 p-5">
            <ExpoHallIllustration src={expo.image} alt={expo.title} variant={1} className="w-full h-full min-h-[240px]" />
          </div>
          <div className="lg:col-span-7 p-6 sm:p-8 flex flex-col justify-between space-y-5">
            <div>
              <div className="flex flex-wrap items-center gap-3 mb-3">
                <StatusBadge status={expo.status} />
                <span className={`text-xs font-semibold ${theme.accentTextClass}`}>{expo.category}</span>
              </div>
              <h1 className="text-2xl sm:text-4xl font-bold text-white mb-3">{expo.title}</h1>
              <p className={`text-sm sm:text-base leading-relaxed ${theme.textMutedClass}`}>
                {expo.description}
              </p>
            </div>

            <div className="grid grid-cols-1 sm:grid-cols-3 gap-4 pt-3 border-t border-white/10 text-xs">
              <div className="flex items-center gap-2 text-zinc-200">
                <Calendar className={`w-4 h-4 ${theme.accentTextClass}`} />
                <span>{expo.date}</span>
              </div>
              <div className="flex items-center gap-2 text-zinc-200">
                <MapPin className={`w-4 h-4 ${theme.accentTextClass}`} />
                <span>{expo.venue}</span>
              </div>
              <div className="flex items-center gap-2 text-zinc-200">
                <Users className={`w-4 h-4 ${theme.accentTextClass}`} />
                <span>{expo.attendeesCount} Delegates</span>
              </div>
            </div>

            <div className="flex flex-wrap items-center gap-3">
              <button
                type="button"
                onClick={() => toggleExpoRegistration(expo.id)}
                className={`inline-flex items-center gap-2 px-6 py-3 rounded-full text-sm font-semibold cursor-pointer ${
                  isRegistered
                    ? 'bg-emerald-500/20 border border-emerald-500/40 text-emerald-200'
                    : theme.primaryBtnClass
                }`}
              >
                {isRegistered && <CheckCircle2 className="w-4 h-4" />}
                <span>{isRegistered ? 'Registered • Pass Active' : `Register Now (${expo.ticketPrice})`}</span>
              </button>

              <Link
                to="/get-started?role=exhibitor"
                className={`px-5 py-3 rounded-full text-sm ${theme.outlineBtnClass}`}
              >
                Apply as Exhibitor
              </Link>
            </div>
          </div>
        </div>

        </Reveal>

        {/* Expo Sessions */}
        <section className="space-y-5">
          <h2 className="text-2xl font-bold text-white">Sessions & Workshops</h2>
          {expoSessions.length === 0 ? (
            <p className={`text-sm ${theme.textMutedClass}`}>Schedule announcements coming soon.</p>
          ) : (
            <div className="grid grid-cols-1 md:grid-cols-2 gap-5">
              {expoSessions.map((ses, sIdx) => {
                const isBookmarked = bookmarkedSessionIds.includes(ses.id);
                const isSesReg = registeredSessionIds.includes(ses.id);
                return (
                  <Reveal key={ses.id} delay={(sIdx % 2) * 0.1} className="h-full">
                  <div className={`h-full rounded-2xl border p-5 space-y-3 ${theme.cardClass}`}>
                    <div className="flex items-center justify-between text-xs">
                      <span className={theme.accentTextClass}>{ses.type} • {ses.topic}</span>
                      <button
                        type="button"
                        onClick={() => toggleBookmarkSession(ses.id)}
                        className="inline-flex items-center gap-1 text-zinc-300 hover:text-white cursor-pointer"
                      >
                        <Bookmark className={`w-4 h-4 ${isBookmarked ? 'fill-current text-amber-400' : ''}`} />
                        <span>{isBookmarked ? 'Saved' : 'Bookmark'}</span>
                      </button>
                    </div>
                    <h3 className="text-lg font-bold text-white">{ses.title}</h3>
                    <p className="text-xs text-zinc-300">{ses.speaker}</p>
                    <div className="flex flex-wrap items-center justify-between gap-3 pt-2 border-t border-white/10 text-xs text-zinc-400">
                      <span className="inline-flex items-center gap-1.5">
                        <Clock className="w-3.5 h-3.5" /> {ses.day} • {ses.timeSlot}
                      </span>
                      <button
                        type="button"
                        onClick={() => toggleSessionRegistration(ses.id)}
                        className={`px-4 py-1.5 rounded-full font-semibold cursor-pointer ${
                          isSesReg
                            ? 'bg-emerald-500/20 border border-emerald-500/40 text-emerald-200'
                            : theme.primaryBtnClass
                        }`}
                      >
                        {isSesReg ? 'Reserved' : 'Register Seat'}
                      </button>
                    </div>
                  </div>
                  </Reveal>
                );
              })}
            </div>
          )}
        </section>

        {/* Participating Exhibitors */}
        {expoExhibitors.length > 0 && (
          <section className="space-y-5">
            <h2 className="text-2xl font-bold text-white">Participating Exhibitors</h2>
            <div className="grid grid-cols-1 md:grid-cols-3 gap-5">
              {expoExhibitors.map((exh, eIdx) => (
                <Reveal key={exh.id} delay={eIdx * 0.1} className="h-full">
                <TiltCard className="h-full" max={5}>
                <div className={`h-full rounded-2xl border p-5 ${theme.cardClass}`}>
                  <div className="flex items-center justify-between mb-2">
                    <span className="font-bold text-white">{exh.name}</span>
                    <span className={`text-xs font-semibold ${theme.accentTextClass}`}>
                      Booth {exh.boothId}
                    </span>
                  </div>
                  <p className={`text-xs mb-3 ${theme.textMutedClass}`}>{exh.tagline}</p>
                  <Link
                    to={`/exhibitors?highlight=${exh.id}`}
                    className={`text-xs font-semibold ${theme.accentTextClass}`}
                  >
                    Open Exhibitor Profile →
                  </Link>
                </div>
                </TiltCard>
                </Reveal>
              ))}
            </div>
          </section>
        )}

        {/* Interactive Floor Plan */}
        <Reveal y={40}>
          <InteractiveFloorPlan
            mode="public"
            onSelectExhibitor={(exh) => navigate(`/exhibitors?highlight=${exh.id}`)}
          />
        </Reveal>
      </div>
    </PublicLayout>
  );
}