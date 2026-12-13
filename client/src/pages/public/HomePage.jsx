import { AnimatePresence, motion, useScroll, useTransform } from 'framer-motion';
import { ArrowDown, ArrowRight, Calendar, Globe, Play, Sparkles, TrendingUp, Users, X, Zap } from 'lucide-react';
import { useRef, useState } from 'react';
import { Link } from 'react-router-dom';
import { ExpoHallIllustration } from '../../components/common/ExhibitionVisuals';
import MidnightLuxeBackdrop from '../../components/hero/MidnightLuxeBackdrop';
import NoirModernBackdrop from '../../components/hero/NoirModernBackdrop';
import HomeAbout from '../../components/home/HomeAbout';
import HomeCTA from '../../components/home/HomeCTA';
import HomeEvents from '../../components/home/HomeEvents';
import HomeExhibitors from '../../components/home/HomeExhibitors';
import HomeFeatures from '../../components/home/HomeFeatures';
import HomeVenue from '../../components/home/HomeVenue';
import PublicLayout from '../../components/layout/PublicLayout';
import CountUp from '../../components/motion/CountUp';
import CursorGlow from '../../components/motion/CursorGlow';
import Float from '../../components/motion/Float';
import Magnetic from '../../components/motion/Magnetic';
import Marquee from '../../components/motion/Marquee';
import Reveal from '../../components/motion/Reveal';
import ScrollWords from '../../components/motion/ScrollWords';
import SplitText from '../../components/motion/SplitText';
import { useTheme } from '../../context/ThemeContext';
import { EXHIBITION_CATEGORIES } from '../../data/mockData';

export default function HomePage() {
  const { theme, themeId } = useTheme();
  const [demoOpen, setDemoOpen] = useState(false);

  const isLuxe = themeId === 'midnightLuxe';

  // Hero scroll parallax: neeche scroll karne par hero dheere se door/fade hota hai
  const heroRef = useRef(null);
  const { scrollYProgress } = useScroll({ target: heroRef, offset: ['start start', 'end start'] });
  const contentY = useTransform(scrollYProgress, [0, 1], [0, 140]);
  const contentOpacity = useTransform(scrollYProgress, [0, 0.75], [1, 0]);
  const bgY = useTransform(scrollYProgress, [0, 1], [0, 220]);
  const bgScale = useTransform(scrollYProgress, [0, 1], [1, 1.18]);

  const scrollPastHero = () => {
    if (heroRef.current) window.scrollTo({ top: heroRef.current.offsetHeight, behavior: 'smooth' });
  };

  return (
    <PublicLayout overlayHeader>
      {/* 1. CINEMATIC HERO SECTION */}
      <section ref={heroRef} className="relative min-h-[780px] lg:min-h-[840px] w-full flex flex-col justify-between overflow-hidden pt-[82px]">
        <motion.div style={{ y: bgY, scale: bgScale }} className="absolute inset-0">
          {isLuxe ? <MidnightLuxeBackdrop /> : <NoirModernBackdrop />}
        </motion.div>
        <CursorGlow color={isLuxe ? 'rgba(212,175,55,0.17)' : 'rgba(66,214,197,0.15)'} />

        <motion.div
          style={{ y: contentY, opacity: contentOpacity }}
          className="relative z-10 max-w-[1380px] mx-auto w-full px-6 lg:px-12 pt-10 pb-20 flex-1 flex flex-col lg:flex-row items-start lg:items-center justify-between gap-12"
        >
          {/* Left Hero Column */}
          <motion.div
            initial={{ opacity: 0, y: 16 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.45 }}
            className="max-w-[680px]"
          >
            <Reveal delay={0.05} y={14} className="mb-6">
            <div
              className={`inline-flex items-center gap-2 px-3.5 py-1.5 rounded-full text-[12.5px] font-medium backdrop-blur-md ${theme.badgeClass}`}
            >
              {isLuxe ? (
                <Sparkles className="w-3.5 h-3.5 text-[#D4AF37]" />
              ) : (
                <span className="w-2 h-2 rounded-full bg-[#42D6C5]" />
              )}
              <span>{isLuxe ? 'The Future of Exhibitions' : 'Global Trade Show Platform'}</span>
            </div>
            </Reveal>

            <h1 className="text-[40px] sm:text-[52px] lg:text-[58px] xl:text-[64px] lg:whitespace-nowrap font-bold tracking-[-0.025em] leading-[1.07] text-white mb-5">
              <SplitText text="Plan. Connect." delay={0.15} />{' '}
              <SplitText text="Grow." delay={0.5} className={`italic ${theme.growGradientClass}`} />
            </h1>

            <Reveal delay={0.7} y={18} className="mb-8">
              <p className={`text-[16px] sm:text-[18px] leading-[1.6] max-w-[490px] ${theme.textMutedClass}`}>
                {isLuxe
                  ? 'EventSphere is the premier platform for hosting, managing, and experiencing international trade shows and exhibitions.'
                  : 'EventSphere connects global exhibitors, delegates, and organizers through intelligent pavilions and real-time trade show workflows.'}
              </p>
            </Reveal>

            {/* Primary & Secondary CTAs (Explore Expos + Become an Exhibitor + Watch Demo) */}
            <Reveal delay={0.85} y={18} className="mb-6">
              <div className="flex flex-wrap items-center gap-3.5">
                <Magnetic>
                  <Link
                    to="/events"
                    className={`inline-flex items-center gap-2 px-7 py-3.5 rounded-full text-[15px] transition-all duration-300 ${theme.primaryBtnClass}`}
                  >
                    <span>Explore Expos</span>
                    <ArrowRight className="w-4 h-4" />
                  </Link>
                </Magnetic>

                <Magnetic>
                  <Link
                    to="/get-started?role=exhibitor"
                    className={`inline-flex items-center gap-2 px-6 py-3.5 rounded-full text-[15px] font-medium backdrop-blur-md transition ${theme.secondaryBtnClass}`}
                  >
                    <span>Become an Exhibitor</span>
                  </Link>
                </Magnetic>

                <Magnetic>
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
                </Magnetic>
              </div>
            </Reveal>

            <Reveal delay={0.95} y={10} className="mb-12">
              <Link
                to="/tour"
                className="group inline-flex items-center gap-2 text-sm text-white/65 transition hover:text-white"
              >
                <span className="underline-offset-4 group-hover:underline">Take a virtual tour of the venue</span>
                <ArrowRight className="h-3.5 w-3.5 transition-transform group-hover:translate-x-1" />
              </Link>
            </Reveal>

            {/* Key Platform Metrics */}
            <Reveal delay={1.05} y={18}>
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
                        <CountUp value={stat.value} />
                      </div>
                      <div className={`text-[12px] font-medium ${theme.textMutedClass}`}>
                        {stat.label}
                      </div>
                    </div>
                  </div>
                );
              })}
            </div>
            </Reveal>
          </motion.div>

          {/* Right Hero Column — Theme-Specific Cards */}
          {isLuxe ? (
            <div className="w-full max-w-[310px] space-y-3.5 lg:self-center lg:mt-16">
              {[
                { title: 'Connect with Industry Leaders', icon: Users, to: '/exhibitors' },
                { title: 'Discover Global Expos', icon: Calendar, to: '/events' },
                { title: 'Reserve Pavilion Booths', icon: TrendingUp, to: '/events#floor-plan' },
              ].map((card, i) => {
                const Icon = card.icon;
                return (
                  <Reveal key={card.title} x={50} y={0} delay={0.7 + i * 0.15}>
                  <Float delay={i * 0.6} distance={6} duration={4.5 + i * 0.5}>
                  <Link
                    to={card.to}
                    className={`w-full group rounded-2xl px-4 py-4 backdrop-blur-xl transition-all duration-300 flex items-center justify-between gap-3 hover:-translate-y-0.5 ${theme.cardClass}`}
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
                  </Float>
                  </Reveal>
                );
              })}
            </div>
          ) : (
            <Reveal x={50} y={0} delay={0.8} className="w-full max-w-[315px] lg:self-end lg:mb-6">
            <Float distance={8} duration={5}>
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
            </Float>
            </Reveal>
          )}
        </motion.div>

        {/* Scroll Indicator */}
        <div className="relative z-10 pb-6 flex justify-center">
          <button
            type="button"
            onClick={scrollPastHero}
            aria-label="Scroll down"
            className="w-7 h-11 rounded-full border border-white/25 bg-white/[0.03] hover:border-white/55 flex items-center justify-center text-white/80 hover:text-white transition cursor-pointer"
          >
            <ArrowDown className="w-3.5 h-3.5 motion-safe:animate-bounce" />
          </button>
        </div>
      </section>

      {/* Categories ticker */}
      <section className="border-y border-white/10 bg-black/30 py-5">
        <Marquee speed={55}>
          {EXHIBITION_CATEGORIES.map((c) => (
            <span key={c.id} className="flex items-center gap-4 whitespace-nowrap pr-4 text-sm font-medium uppercase tracking-[0.18em] text-white/55">
              {c.name}
              <span className={`text-lg ${theme.accentTextClass}`}>✦</span>
            </span>
          ))}
        </Marquee>
      </section>

      {/* Statement: lafz scroll ke saath roshan hote hain */}
      <section className="px-6 py-32 lg:px-12">
        <div className="mx-auto max-w-[1100px]">
          <ScrollWords
            text="EventSphere brings exhibitors, delegates and organizers together under one roof, from the first booth booking to the last badge scan."
            className="text-3xl font-semibold leading-[1.25] text-white sm:text-5xl"
          />
        </div>
      </section>

      <HomeVenue />
      <HomeEvents />
      <HomeExhibitors />
      <HomeFeatures />
      <HomeAbout />
      <HomeCTA />

      {/* Watch Demo Modal */}
      <AnimatePresence>
      {demoOpen && (
        <motion.div
          initial={{ opacity: 0 }}
          animate={{ opacity: 1 }}
          exit={{ opacity: 0 }}
          className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/80 backdrop-blur-md"
        >
          <motion.div
            initial={{ opacity: 0, scale: 0.92, y: 20 }}
            animate={{ opacity: 1, scale: 1, y: 0 }}
            exit={{ opacity: 0, scale: 0.95 }}
            transition={{ type: 'spring', stiffness: 260, damping: 24 }}
            className={`relative w-full max-w-2xl rounded-2xl border p-6 shadow-2xl ${theme.cardClass}`}
          >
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
          </motion.div>
        </motion.div>
      )}
      </AnimatePresence>
    </PublicLayout>
  );
}