import { motion } from 'framer-motion';
import {
  ArrowDown,
  ArrowRight,
  Building2,
  Calendar,
  CheckCircle2,
  Compass,
  Globe,
  Layers,
  MapPin,
  Play,
  ShieldCheck,
  Sparkles,
  TrendingUp,
  Users,
  X,
  Zap,
} from 'lucide-react';
import { useState } from 'react';
import { Link } from 'react-router-dom';
import { ExpoHallIllustration } from '../../components/common/ExhibitionVisuals';
import StatusBadge from '../../components/common/StatusBadge';
import MidnightLuxeBackdrop from '../../components/hero/MidnightLuxeBackdrop';
import NoirModernBackdrop from '../../components/hero/NoirModernBackdrop';
import PublicLayout from '../../components/layout/PublicLayout';
import { useAppState } from '../../context/AppStateContext';
import { useTheme } from '../../context/ThemeContext';
import { EXHIBITION_CATEGORIES } from '../../data/mockData';

export default function HomePage() {
  const { theme, themeId } = useTheme();
  const { expos, exhibitors } = useAppState();
  const [demoOpen, setDemoOpen] = useState(false);

  const isLuxe = themeId === 'midnightLuxe';
  const featuredExpos = expos.slice(0, 3);
  const upcomingShows = expos.slice(1, 4);
  const featuredExhibitors = exhibitors.slice(0, 4);

  const scrollToFeatured = () => {
    const el = document.getElementById('featured-expos');
    if (el) el.scrollIntoView({ behavior: 'smooth' });
  };

  return (
    <PublicLayout overlayHeader>
      {/* 1. CINEMATIC HERO SECTION */}
      <section className="relative min-h-[780px] lg:min-h-[840px] w-full flex flex-col justify-between overflow-hidden pt-[82px]">
        {isLuxe ? <MidnightLuxeBackdrop /> : <NoirModernBackdrop />}

        <div className="relative z-10 max-w-[1380px] mx-auto w-full px-6 lg:px-12 pt-10 pb-20 flex-1 flex flex-col lg:flex-row items-start lg:items-center justify-between gap-12">
          {/* Left Hero Column */}
          <motion.div
            initial={{ opacity: 0, y: 16 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.45 }}
            className="max-w-[680px]"
          >
            <div
              className={`inline-flex items-center gap-2 px-3.5 py-1.5 rounded-full text-[12.5px] font-medium mb-6 backdrop-blur-md ${theme.badgeClass}`}
            >
              {isLuxe ? (
                <Sparkles className="w-3.5 h-3.5 text-[#D4AF37]" />
              ) : (
                <span className="w-2 h-2 rounded-full bg-[#42D6C5]" />
              )}
              <span>{isLuxe ? 'The Future of Exhibitions' : 'Global Trade Show Platform'}</span>
            </div>

            <h1 className="text-[40px] sm:text-[52px] lg:text-[58px] xl:text-[64px] lg:whitespace-nowrap font-bold tracking-[-0.025em] leading-[1.07] text-white mb-5">
              Plan. Connect.{' '}
              <span className={theme.growGradientClass}>Grow.</span>
            </h1>

            <p className={`text-[16px] sm:text-[18px] leading-[1.6] max-w-[490px] mb-8 ${theme.textMutedClass}`}>
              {isLuxe
                ? 'EventSphere is the premier platform for hosting, managing, and experiencing international trade shows and exhibitions.'
                : 'EventSphere connects global exhibitors, delegates, and organizers through intelligent pavilions and real-time trade show workflows.'}
            </p>

            {/* Primary & Secondary CTAs (Explore Expos + Become an Exhibitor + Watch Demo) */}
            <div className="flex flex-wrap items-center gap-3.5 mb-12">
              <Link
                to="/events"
                className={`inline-flex items-center gap-2 px-7 py-3.5 rounded-full text-[15px] transition-all duration-300 ${theme.primaryBtnClass}`}
              >
                <span>Explore Expos</span>
                <ArrowRight className="w-4 h-4" />
              </Link>

              <Link
                to="/get-started?role=exhibitor"
                className={`inline-flex items-center gap-2 px-6 py-3.5 rounded-full text-[15px] font-medium backdrop-blur-md transition ${theme.secondaryBtnClass}`}
              >
                <span>Become an Exhibitor</span>
              </Link>

              <button
                type="button"
                onClick={() => setDemoOpen(true)}
                className="inline-flex items-center gap-2 px-5 py-3.5 rounded-full text-[14.5px] font-medium text-white/90 border border-white/15 bg-white/[0.03] hover:bg-white/[0.08] transition cursor-pointer"
              >
                <span className="w-5 h-5 rounded-full border border-white/40 flex items-center justify-center">
                  <Play className="w-2.5 h-2.5 fill-current ml-0.5" />
                </span>
                <span>Watch Demo</span>
              </button>
            </div>

            {/* Key Platform Metrics */}
            <div className="flex flex-wrap items-center gap-8 sm:gap-11">
              {[
                { icon: Calendar, value: '500+', label: 'Expos Hosted' },
                { icon: Users, value: '250K+', label: 'Trade Delegates' },
                { icon: Globe, value: '50+', label: 'Countries' },
              ].map((stat) => {
                const Icon = stat.icon;
                return (
                  <div key={stat.label} className="flex items-center gap-3">
                    <div
                      className={`w-9 h-9 rounded-lg flex items-center justify-center border ${theme.iconBoxClass}`}
                    >
                      <Icon className="w-[18px] h-[18px]" />
                    </div>
                    <div>
                      <div className="text-[20px] sm:text-[22px] font-bold text-white leading-tight">
                        {stat.value}
                      </div>
                      <div className={`text-[12px] font-medium ${theme.textMutedClass}`}>
                        {stat.label}
                      </div>
                    </div>
                  </div>
                );
              })}
            </div>
          </motion.div>

          {/* Right Hero Column — Theme-Specific Cards */}
          {isLuxe ? (
            <div className="w-full max-w-[310px] space-y-3.5 lg:self-center lg:mt-16">
              {[
                { title: 'Connect with Industry Leaders', icon: Users, to: '/exhibitors' },
                { title: 'Discover Global Expos', icon: Calendar, to: '/events' },
                { title: 'Reserve Pavilion Booths', icon: TrendingUp, to: '/events#floor-plan' },
              ].map((card) => {
                const Icon = card.icon;
                return (
                  <Link
                    key={card.title}
                    to={card.to}
                    className={`w-full group rounded-2xl px-4 py-4 backdrop-blur-xl transition-all duration-300 flex items-center justify-between gap-3 ${theme.cardClass}`}
                  >
                    <div className="flex items-center gap-3.5">
                      <div
                        className={`w-10 h-10 rounded-xl flex items-center justify-center shrink-0 border ${theme.iconBoxClass}`}
                      >
                        <Icon className="w-[18px] h-[18px]" />
                      </div>
                      <span className="text-[13.5px] font-medium text-[#F5E6C8] leading-snug">
                        {card.title}
                      </span>
                    </div>
                    <ArrowRight className="w-4 h-4 text-[#9CA3AF] group-hover:text-[#D4AF37] group-hover:translate-x-0.5 transition-all shrink-0" />
                  </Link>
                );
              })}
            </div>
          ) : (
            <div className="w-full max-w-[315px] lg:self-end lg:mb-6">
              <div className={`rounded-2xl p-5 backdrop-blur-xl ${theme.cardClass}`}>
                <div className="flex items-start gap-3.5 mb-3">
                  <div
                    className={`w-10 h-10 rounded-xl flex items-center justify-center shrink-0 border ${theme.iconBoxClass}`}
                  >
                    <Zap className="w-[18px] h-[18px]" />
                  </div>
                  <div>
                    <h3 className="text-[15px] font-semibold text-white leading-snug">
                      A Smarter Way to Experience Expos
                    </h3>
                    <p className="text-[12px] text-[#94A3B8] mt-1">
                      Interactive Floor Plans. Global Reach.
                    </p>
                  </div>
                </div>
                <div className="pt-2 flex items-center gap-3">
                  <Link
                    to="/events#floor-plan"
                    aria-label="Open interactive floor plan"
                    className="w-7 h-7 rounded-full border border-[#42D6C5]/40 bg-[#42D6C5]/10 hover:bg-[#42D6C5]/25 flex items-center justify-center text-[#42D6C5] transition"
                  >
                    <ArrowRight className="w-3.5 h-3.5" />
                  </Link>
                  <div className="h-[1px] flex-1 bg-gradient-to-r from-[#42D6C5]/45 to-transparent" />
                </div>
              </div>
            </div>
          )}
        </div>

        {/* Scroll Indicator */}
        <div className="relative z-10 pb-6 flex justify-center">
          <button
            type="button"
            onClick={scrollToFeatured}
            aria-label="Scroll to Featured Expos"
            className="w-7 h-11 rounded-full border border-white/25 bg-white/[0.03] hover:border-white/55 flex items-center justify-center text-white/80 hover:text-white transition cursor-pointer"
          >
            <ArrowDown className="w-3.5 h-3.5" />
          </button>
        </div>
      </section>

      {/* 2. FEATURED EXPOS */}
      <section id="featured-expos" className="py-20 px-6 lg:px-12 border-t border-white/10">
        <div className="max-w-[1380px] mx-auto">
          <div className="flex flex-col md:flex-row md:items-end justify-between gap-4 mb-10">
            <div>
              <span className={`text-xs font-semibold uppercase tracking-[0.16em] ${theme.accentTextClass}`}>
                Featured Exhibitions
              </span>
              <h2 className="text-3xl sm:text-4xl font-bold text-white mt-2">
                Flagship International Expos
              </h2>
            </div>
            <Link
              to="/events"
              className={`inline-flex items-center gap-2 text-sm font-medium ${theme.accentTextClass} hover:underline`}
            >
              <span>View All Expos & Schedules</span>
              <ArrowRight className="w-4 h-4" />
            </Link>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
            {featuredExpos.map((expo, idx) => (
              <article
                key={expo.id}
                className={`rounded-2xl border overflow-hidden flex flex-col justify-between transition-all duration-300 hover:-translate-y-1 ${theme.cardClass}`}
              >
                <div>
                  <div className="p-3 pb-0">
                    <ExpoHallIllustration src={expo.image} alt={expo.title} variant={idx} className="w-full h-44" />
                  </div>
                  <div className="p-6">
                    <div className="flex items-center justify-between gap-2 mb-3">
                      <span className={`text-xs font-medium ${theme.accentTextClass}`}>
                        {expo.category}
                      </span>
                      <StatusBadge status={expo.status} />
                    </div>
                    <h3 className="text-xl font-bold text-white mb-2">{expo.title}</h3>
                    <p className={`text-sm leading-relaxed mb-4 ${theme.textMutedClass}`}>
                      {expo.subtitle}
                    </p>
                    <div className="space-y-1.5 text-xs text-zinc-300">
                      <div className="flex items-center gap-2">
                        <Calendar className={`w-3.5 h-3.5 ${theme.accentTextClass}`} />
                        <span>{expo.date}</span>
                      </div>
                      <div className="flex items-center gap-2">
                        <MapPin className={`w-3.5 h-3.5 ${theme.accentTextClass}`} />
                        <span>
                          {expo.venue} • {expo.city}
                        </span>
                      </div>
                    </div>
                  </div>
                </div>

                <div className="px-6 pb-6 pt-3 border-t border-white/10 flex items-center justify-between">
                  <span className="text-xs text-zinc-400">
                    {expo.exhibitorsCount} Exhibitors • {expo.attendeesCount} Delegates
                  </span>
                  <Link
                    to={`/events/${expo.id}`}
                    className={`inline-flex items-center gap-1 text-xs font-semibold ${theme.accentTextClass}`}
                  >
                    <span>Explore</span>
                    <ArrowRight className="w-3.5 h-3.5" />
                  </Link>
                </div>
              </article>
            ))}
          </div>
        </div>
      </section>

      {/* 3. UPCOMING TRADE SHOWS & EXHIBITION CATEGORIES */}
      <section className={`py-20 px-6 lg:px-12 border-t border-white/10 ${theme.surfaceClass}`}>
        <div className="max-w-[1380px] mx-auto grid grid-cols-1 lg:grid-cols-12 gap-12">
          {/* Upcoming Trade Shows */}
          <div className="lg:col-span-6 space-y-6">
            <div>
              <span className={`text-xs font-semibold uppercase tracking-[0.16em] ${theme.accentTextClass}`}>
                Trade Show Calendar
              </span>
              <h2 className="text-2xl sm:text-3xl font-bold text-white mt-2">
                Upcoming Trade Shows
              </h2>
            </div>

            <div className="space-y-4">
              {upcomingShows.map((show) => (
                <Link
                  key={show.id}
                  to={`/events/${show.id}`}
                  className={`block rounded-2xl border p-4 transition hover:translate-x-1 ${theme.cardClass}`}
                >
                  <div className="flex items-center justify-between gap-4">
                    <div className="flex items-center gap-4 min-w-0">
                      <img
                        src={show.image || '/images/expo-summit-hall.jpg'}
                        alt={show.title}
                        className="w-20 h-16 rounded-xl object-cover shrink-0 border border-white/10"
                      />
                      <div className="min-w-0">
                        <div className="text-xs text-zinc-400 mb-0.5">
                          {show.date} • {show.city}
                        </div>
                        <h3 className="text-base sm:text-lg font-semibold text-white truncate">
                          {show.title}
                        </h3>
                        <p className={`text-xs mt-1 ${theme.textMutedClass}`}>
                          {show.boothsBooked} / {show.boothsTotal} Pavilion Booths Allocated
                        </p>
                      </div>
                    </div>
                    <StatusBadge status={show.status} />
                  </div>
                </Link>
              ))}
            </div>
          </div>

          {/* Exhibition Categories */}
          <div className="lg:col-span-6 space-y-6">
            <div>
              <span className={`text-xs font-semibold uppercase tracking-[0.16em] ${theme.accentTextClass}`}>
                Industry Sectors
              </span>
              <h2 className="text-2xl sm:text-3xl font-bold text-white mt-2">
                Exhibition Categories
              </h2>
            </div>

            <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
              {EXHIBITION_CATEGORIES.map((cat) => (
                <Link
                  key={cat.id}
                  to={`/exhibitors?category=${encodeURIComponent(cat.name)}`}
                  className={`rounded-2xl border p-3.5 transition flex items-center justify-between gap-3 group ${theme.cardClass}`}
                >
                  <div className="flex items-center gap-3 min-w-0">
                    <img
                      src={cat.image || '/images/hero-auditorium.jpg'}
                      alt={cat.name}
                      className="w-14 h-14 rounded-xl object-cover shrink-0 border border-white/10 group-hover:scale-105 transition-transform"
                    />
                    <div className="min-w-0">
                      <div className="text-sm font-semibold text-white truncate">{cat.name}</div>
                      <div className={`text-xs mt-1 ${theme.textMutedClass}`}>{cat.count}</div>
                    </div>
                  </div>
                  <span className={`text-xs font-semibold shrink-0 ${theme.accentTextClass}`}>
                    {cat.growth} YoY
                  </span>
                </Link>
              ))}
            </div>
          </div>
        </div>
      </section>

      {/* 4. FEATURED EXHIBITORS */}
      <section className="py-20 px-6 lg:px-12 border-t border-white/10">
        <div className="max-w-[1380px] mx-auto">
          <div className="flex flex-col md:flex-row md:items-end justify-between gap-4 mb-10">
            <div>
              <span className={`text-xs font-semibold uppercase tracking-[0.16em] ${theme.accentTextClass}`}>
                Verified Pavilion Partners
              </span>
              <h2 className="text-3xl sm:text-4xl font-bold text-white mt-2">
                Featured Exhibitors
              </h2>
            </div>
            <Link
              to="/exhibitors"
              className={`inline-flex items-center gap-2 text-sm font-medium ${theme.accentTextClass} hover:underline`}
            >
              <span>Browse Full Exhibitor Directory</span>
              <ArrowRight className="w-4 h-4" />
            </Link>
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-5">
            {featuredExhibitors.map((exh, idx) => (
              <div key={exh.id} className={`rounded-2xl border overflow-hidden flex flex-col justify-between group ${theme.cardClass}`}>
                <div>
                  <div className="relative h-32 overflow-hidden">
                    <img
                      src={exh.image || '/images/hero-auditorium.jpg'}
                      alt={exh.name}
                      className="w-full h-full object-cover group-hover:scale-105 transition-transform duration-500"
                    />
                    <div className="absolute inset-0 bg-gradient-to-t from-black/75 via-black/20 to-transparent" />
                    <span className="absolute top-3 right-3 px-2.5 py-1 rounded-full text-[11px] font-medium bg-black/70 backdrop-blur-md border border-white/15 text-zinc-200">
                      Booth {exh.boothId}
                    </span>
                    <div
                      className={`absolute bottom-3 left-4 w-9 h-9 rounded-lg border flex items-center justify-center font-bold text-xs backdrop-blur-md ${theme.iconBoxClass}`}
                    >
                      {exh.name
                        .split(' ')
                        .slice(0, 2)
                        .map((w) => w[0])
                        .join('')}
                    </div>
                  </div>
                  <div className="p-5 pb-3">
                    <h3 className="text-base font-bold text-white">{exh.name}</h3>
                    <p className={`text-xs mt-1 ${theme.textMutedClass}`}>{exh.tagline}</p>
                  </div>
                </div>

                <div className="px-5 pb-5 pt-3 border-t border-white/10 flex items-center justify-between text-xs">
                  <span className="text-zinc-400">{exh.country}</span>
                  <Link to="/exhibitors" className={`font-semibold ${theme.accentTextClass}`}>
                    View Profile →
                  </Link>
                </div>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* 5. EXHIBITION HIGHLIGHTS & BECOME AN EXHIBITOR CTA */}
      <section className={`py-20 px-6 lg:px-12 border-t border-white/10 ${theme.surfaceClass}`}>
        <div className="max-w-[1380px] mx-auto space-y-16">
          <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
            {[
              {
                icon: Compass,
                title: 'Interactive Venue Navigation',
                desc: 'Explore Hall A & B floor plans, check live booth allocations, and locate exhibitors instantly.',
              },
              {
                icon: Layers,
                title: 'Unified Exhibitor Operations',
                desc: 'Submit compliance documents, reserve pavilion spaces, manage booth staff, and connect with organizers.',
              },
              {
                icon: ShieldCheck,
                title: 'Enterprise Organizer Control',
                desc: 'Review applications, assign booth spaces, build multi-track schedules, and monitor engagement analytics.',
              },
            ].map((item) => {
              const Icon = item.icon;
              return (
                <div key={item.title} className={`rounded-2xl border p-6 ${theme.cardClass}`}>
                  <div
                    className={`w-11 h-11 rounded-xl border flex items-center justify-center mb-4 ${theme.iconBoxClass}`}
                  >
                    <Icon className="w-5 h-5" />
                  </div>
                  <h3 className="text-lg font-bold text-white mb-2">{item.title}</h3>
                  <p className={`text-sm leading-relaxed ${theme.textMutedClass}`}>{item.desc}</p>
                </div>
              );
            })}
          </div>

          {/* Become an Exhibitor Banner */}
          <div
            className={`rounded-3xl border p-8 sm:p-12 flex flex-col lg:flex-row items-start lg:items-center justify-between gap-8 ${theme.cardClass}`}
          >
            <div className="max-w-2xl">
              <div className="inline-flex items-center gap-2 text-xs font-semibold uppercase tracking-widest mb-3">
                <Building2 className={`w-4 h-4 ${theme.accentTextClass}`} />
                <span className={theme.accentTextClass}>Exhibitor Pavilion Program</span>
              </div>
              <h2 className="text-2xl sm:text-4xl font-bold text-white mb-3">
                Showcase Your Brand at Premier Global Trade Shows
              </h2>
              <p className={`text-sm sm:text-base leading-relaxed ${theme.textMutedClass}`}>
                Select your booth directly on the interactive floor plan, upload company credentials,
                and engage verified enterprise buyers.
              </p>
              <div className="flex flex-wrap gap-4 mt-4 text-xs text-zinc-300">
                <span className="inline-flex items-center gap-1.5">
                  <CheckCircle2 className={`w-4 h-4 ${theme.accentTextClass}`} /> Real-time booth availability
                </span>
                <span className="inline-flex items-center gap-1.5">
                  <CheckCircle2 className={`w-4 h-4 ${theme.accentTextClass}`} /> Dedicated exhibitor dashboard
                </span>
              </div>
            </div>

            <div className="flex flex-wrap gap-3 shrink-0">
              <Link
                to="/get-started?role=exhibitor"
                className={`px-7 py-3.5 rounded-full text-sm transition ${theme.primaryBtnClass}`}
              >
                Apply as Exhibitor →
              </Link>
              <Link
                to="/dashboard/exhibitor"
                className={`px-6 py-3.5 rounded-full text-sm transition ${theme.outlineBtnClass}`}
              >
                Exhibitor Dashboard
              </Link>
            </div>
          </div>
        </div>
      </section>

      {/* Watch Demo Modal */}
      {demoOpen && (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/80 backdrop-blur-md">
          <div className={`relative w-full max-w-2xl rounded-2xl border p-6 shadow-2xl ${theme.cardClass}`}>
            <button
              type="button"
              onClick={() => setDemoOpen(false)}
              className="absolute top-4 right-4 w-8 h-8 rounded-full bg-white/5 hover:bg-white/10 flex items-center justify-center text-zinc-400 hover:text-white cursor-pointer"
            >
              <X className="w-4 h-4" />
            </button>
            <h3 className="text-xl font-bold text-white mb-1">
              EventSphere Platform Walkthrough
            </h3>
            <p className={`text-sm mb-5 ${theme.textMutedClass}`}>
              Preview attendee expo registration, interactive booth selection, and organizer controls.
            </p>
            <ExpoHallIllustration variant={2} className="w-full h-64 mb-5" />
            <div className="flex flex-wrap justify-end gap-3">
              <Link
                to="/events"
                onClick={() => setDemoOpen(false)}
                className={`px-5 py-2.5 rounded-full text-sm ${theme.primaryBtnClass}`}
              >
                Open Events & Floor Plan
              </Link>
            </div>
          </div>
        </div>
      )}
    </PublicLayout>
  );
}
