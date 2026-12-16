import { motion, useScroll, useTransform } from 'framer-motion';
import { ArrowDown, ArrowRight, Calendar, Globe, Play, Users, Zap } from 'lucide-react';
import { useRef } from 'react';
import { Link } from 'react-router-dom';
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
            >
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
            <Reveal delay={0.85} y={18} className="mb-12">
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
                  <Link
                    to="/tour"
                    className="inline-flex items-center gap-2 px-5 py-3.5 rounded-full text-[14.5px] font-medium text-white/90 border border-white/15 bg-white/[0.03] hover:bg-white/[0.08] transition"
                  >
                    <span className="w-5 h-5 rounded-full border border-white/40 flex items-center justify-center">
                      <Play className="w-2.5 h-2.5 fill-current ml-0.5" />
                    </span>
                    <span>Watch Demo</span>
                  </Link>
                </Magnetic>
              </div>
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

          {/* Right Hero Column (Noir Modern only) */}
          {!isLuxe && (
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
    </PublicLayout>
  );
}