import {
  ArrowDown,
  ArrowRight,
  Calendar,
  Globe,
  Play,
  Sparkles,
  TrendingUp,
  Users,
  Zap,
} from 'lucide-react';
import { HERO_STATS, LUXE_FEATURE_CARDS } from '../config/themes';
import MidnightLuxeBackdrop from './MidnightLuxeBackdrop';
import Navbar from './Navbar';
import NoirModernBackdrop from './NoirModernBackdrop';

function renderIcon(name, className) {
  switch (name) {
    case 'calendar':
      return <Calendar className={className} />;
    case 'users':
      return <Users className={className} />;
    case 'globe':
      return <Globe className={className} />;
    case 'trending':
      return <TrendingUp className={className} />;
    default:
      return <Sparkles className={className} />;
  }
}

export default function HeroSection({
  theme,
  activeNav,
  onSelectNav,
  onToggleTheme,
  onExploreEvents,
  onWatchDemo,
  onOpenAuth,
  onScrollDown,
}) {
  const isLuxe = theme.id === 'midnightLuxe';

  return (
    <section
      id="home"
      className="relative min-h-[760px] lg:min-h-[820px] w-full flex flex-col justify-between overflow-hidden transition-colors duration-500"
      style={{ backgroundColor: theme.bgBase }}
    >
      {/* Dynamic Theme Backdrop */}
      {isLuxe ? <MidnightLuxeBackdrop /> : <NoirModernBackdrop />}

      {/* Top Navigation */}
      <Navbar
        theme={theme}
        activeNav={activeNav}
        onSelectNav={onSelectNav}
        onToggleTheme={onToggleTheme}
        onOpenAuth={onOpenAuth}
      />

      {/* Main Hero Content Grid */}
      <div className="relative z-10 max-w-[1380px] mx-auto w-full px-6 lg:px-12 pt-8 pb-20 flex-1 flex flex-col lg:flex-row items-start lg:items-center justify-between gap-12">
        {/* Left Hero Column */}
        <div className="max-w-[680px] pt-2 lg:pt-4">
          {/* Top Eyebrow Pill Badge */}
          <div
            className={`inline-flex items-center gap-2 px-3.5 py-1.5 rounded-full text-[12.5px] font-medium mb-6 backdrop-blur-md transition-all duration-300 ${theme.badgeClass}`}
          >
            {isLuxe ? (
              <Sparkles className={`w-3.5 h-3.5 ${theme.badgeDotClass}`} />
            ) : (
              <span className="w-2 h-2 rounded-full bg-[#38BDF8] shadow-[0_0_8px_#38BDF8]" />
            )}
            <span>{theme.badgeText}</span>
          </div>

          {/* Display Headline */}
          <h1 className="text-[40px] sm:text-[52px] lg:text-[56px] xl:text-[62px] lg:whitespace-nowrap font-bold tracking-[-0.025em] leading-[1.08] text-white mb-5">
            Plan. Connect.{' '}
            <span className={theme.growAccentClass}>Grow.</span>
          </h1>

          {/* Subtitle */}
          <p
            className={`text-[16px] sm:text-[18px] leading-[1.6] max-w-[475px] mb-8 transition-colors duration-300 ${theme.subtitleColor}`}
          >
            {theme.subtitle}
          </p>

          {/* Primary & Secondary CTA Buttons */}
          <div className="flex flex-wrap items-center gap-4 mb-12 lg:mb-14">
            <button
              type="button"
              onClick={onExploreEvents}
              className={`inline-flex items-center gap-2.5 px-7 py-3.5 rounded-full text-[15px] transition-all duration-300 cursor-pointer ${theme.primaryBtnClass}`}
            >
              <span>Explore Events</span>
              <ArrowRight className="w-4 h-4" />
            </button>

            <button
              type="button"
              onClick={onWatchDemo}
              className={`inline-flex items-center gap-2.5 px-6 py-3.5 rounded-full text-[15px] font-medium backdrop-blur-md transition-all duration-300 cursor-pointer ${theme.secondaryBtnClass}`}
            >
              <span className="w-5 h-5 rounded-full border border-white/40 flex items-center justify-center">
                <Play className="w-2.5 h-2.5 fill-current ml-0.5" />
              </span>
              <span>Watch Demo</span>
            </button>
          </div>

          {/* Hero Metrics Row */}
          <div className="flex flex-wrap items-center gap-8 sm:gap-11">
            {HERO_STATS.map((stat) => (
              <div key={stat.id} className="flex items-center gap-3">
                <div
                  className={`w-9 h-9 rounded-lg flex items-center justify-center bg-white/[0.04] border border-white/10 ${theme.statIconColor}`}
                >
                  {renderIcon(stat.icon, 'w-[18px] h-[18px]')}
                </div>
                <div>
                  <div className="text-[20px] sm:text-[22px] font-bold text-white leading-tight tracking-tight">
                    {stat.value}
                  </div>
                  <div className={`text-[12px] font-medium ${theme.statLabelColor}`}>
                    {stat.label}
                  </div>
                </div>
              </div>
            ))}
          </div>
        </div>

        {/* Right Hero Column — Theme-Specific Glass Cards */}
        {isLuxe ? (
          <div className="w-full max-w-[300px] space-y-3.5 lg:self-center lg:mt-16">
            {LUXE_FEATURE_CARDS.map((card, index) => (
              <button
                key={card.id}
                type="button"
                onClick={onExploreEvents}
                style={{ animationDelay: `${index * 0.45}s` }}
                className={`w-full text-left group rounded-2xl px-4 py-4 backdrop-blur-xl transition-all duration-300 flex items-center justify-between gap-3 cursor-pointer ${theme.cardClass}`}
              >
                <div className="flex items-center gap-3.5">
                  <div
                    className={`w-10 h-10 rounded-xl flex items-center justify-center shrink-0 ${theme.cardIconBoxClass}`}
                  >
                    {renderIcon(card.icon, 'w-[18px] h-[18px]')}
                  </div>
                  <span className="text-[13.5px] font-medium text-[#F1ECE2] leading-snug">
                    {card.title}
                  </span>
                </div>
                <ArrowRight className="w-4 h-4 text-[#B8AE9E] group-hover:text-[#F0C86E] group-hover:translate-x-0.5 transition-all shrink-0" />
              </button>
            ))}
          </div>
        ) : (
          <div className="w-full max-w-[310px] lg:self-end lg:mb-6">
            <div
              className={`rounded-2xl p-5 backdrop-blur-xl transition-all duration-300 ${theme.cardClass}`}
            >
              <div className="flex items-start gap-3.5 mb-3">
                <div
                  className={`w-10 h-10 rounded-xl flex items-center justify-center shrink-0 ${theme.cardIconBoxClass}`}
                >
                  <Zap className="w-[18px] h-[18px]" />
                </div>
                <div>
                  <h3 className="text-[15px] font-semibold text-white leading-snug">
                    A Smarter Way to Experience Events
                  </h3>
                  <p className="text-[12px] text-[#9EB5D6] mt-1">
                    Innovative. Interactive. Global.
                  </p>
                </div>
              </div>

              <div className="pt-2 flex items-center gap-3">
                <button
                  type="button"
                  onClick={onExploreEvents}
                  aria-label="Explore smart event experiences"
                  className="w-7 h-7 rounded-full border border-[#38BDF8]/40 bg-[#38BDF8]/10 hover:bg-[#38BDF8]/25 flex items-center justify-center text-[#78D0FF] transition cursor-pointer"
                >
                  <ArrowRight className="w-3.5 h-3.5" />
                </button>
                <div className="h-[1px] flex-1 bg-gradient-to-r from-[#38BDF8]/45 to-transparent" />
              </div>
            </div>
          </div>
        )}
      </div>

      {/* Bottom Center Scroll Indicator */}
      <div className="relative z-10 pb-6 flex justify-center">
        <button
          type="button"
          onClick={onScrollDown}
          aria-label="Scroll to featured events"
          className="w-7 h-11 rounded-full border border-white/25 bg-white/[0.03] hover:border-white/55 flex items-center justify-center text-white/80 hover:text-white transition cursor-pointer"
        >
          <ArrowDown className="w-3.5 h-3.5" />
        </button>
      </div>
    </section>
  );
}
