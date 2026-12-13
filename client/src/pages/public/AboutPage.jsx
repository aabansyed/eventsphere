import { motion, useScroll, useTransform } from 'framer-motion';
import { Award, Building2, Globe2, ShieldCheck, Users2 } from 'lucide-react';
import { useRef } from 'react';
import { Link } from 'react-router-dom';
import Img from '../../components/common/Img';
import PublicLayout from '../../components/layout/PublicLayout';
import CountUp from '../../components/motion/CountUp';
import Magnetic from '../../components/motion/Magnetic';
import Parallax from '../../components/motion/Parallax';
import Reveal from '../../components/motion/Reveal';
import ScrollWords from '../../components/motion/ScrollWords';
import TiltCard from '../../components/motion/TiltCard';
import PageCTA from '../../components/page/PageCTA';
import PageHero from '../../components/page/PageHero';
import { HOME_IMAGES } from '../../config/homeImages';
import { useTheme } from '../../context/ThemeContext';

const STATS = [
  { icon: Globe2, value: '50+', unit: ' Countries', desc: 'Cross-border trade exhibitions across Americas, EMEA & APAC' },
  { icon: Building2, value: '500+', unit: ' Expos', desc: 'Flagship convention halls managed with interactive floor blueprints' },
  { icon: Users2, value: '250K+', unit: ' Delegates', desc: 'Verified enterprise buyers, speakers, and technical attendees' },
  { icon: Award, value: '99.9%', unit: ' Uptime', desc: 'Built for high-concurrency badge, booth & schedule workflows' },
];

const STEPS = [
  { title: 'Plan', desc: 'Organizers create the expo, the venue and the floor plan, then open applications.' },
  { title: 'Apply', desc: 'Exhibitors submit their profile and documents and pick a booth on the live map.' },
  { title: 'Run', desc: 'Badges, multi-track schedules and booth status work together on show days.' },
  { title: 'Measure', desc: 'Booth traffic, session fill rates and engagement roll into one clear report.' },
];

const AUDIENCES = [
  {
    icon: ShieldCheck,
    title: 'For Attendees',
    desc: 'Browse upcoming expos, register for workshops, bookmark sessions, and message exhibitors directly from the public portal.',
  },
  {
    icon: Building2,
    title: 'For Exhibitors',
    desc: 'Manage company profiles, submit compliance documents, reserve available floor booths, and coordinate with neighboring pavilions.',
  },
  {
    icon: Globe2,
    title: 'For Organizers',
    desc: 'Launch expos, approve applications, allocate hall booths, publish multi-track schedules, and track live engagement analytics.',
  },
];

export default function AboutPage() {
  const { theme } = useTheme();
  const timelineRef = useRef(null);
  const { scrollYProgress } = useScroll({ target: timelineRef, offset: ['start 0.75', 'end 0.55'] });
  const lineScale = useTransform(scrollYProgress, [0, 1], [0, 1]);

  return (
    <PublicLayout>
      <PageHero
        eyebrow="About EventSphere"
        title="The Operating System for International Exhibitions & Trade Shows"
        description="EventSphere bridges the gap between trade show organizers, pavilion exhibitors, and global delegates, from booth floor planning to keynote scheduling and real-time analytics."
      >
        <div className="flex flex-wrap gap-3">
          <Magnetic>
            <Link to="/events" className={`inline-flex rounded-full px-6 py-3 text-sm font-semibold ${theme.primaryBtnClass}`}>
              Explore Live Expos
            </Link>
          </Magnetic>
          <Magnetic>
            <Link to="/features" className={`inline-flex rounded-full px-6 py-3 text-sm font-medium ${theme.outlineBtnClass}`}>
              Explore Platform Features
            </Link>
          </Magnetic>
        </div>
      </PageHero>

      {/* Statement */}
      <section className="px-6 py-28 lg:px-12">
        <div className="mx-auto max-w-[1100px]">
          <ScrollWords
            text="We built one platform for the three people every expo depends on: the visitor who walks in, the exhibitor who stands behind the booth, and the organizer who holds it all together."
            className="text-3xl font-semibold leading-[1.25] text-white sm:text-4xl lg:text-5xl"
          />
        </div>
      </section>

      {/* Image + stats */}
      <section className={`border-y border-white/10 px-6 py-24 lg:px-12 ${theme.surfaceClass}`}>
        <div className="mx-auto grid max-w-[1380px] items-center gap-14 lg:grid-cols-2">
          <Reveal x={-40} y={0}>
            <Parallax className="h-[420px] rounded-[28px] border border-white/10 sm:h-[520px]">
              <Img image={HOME_IMAGES.about} alt="Delegates networking at an expo" className="h-full w-full object-cover" />
            </Parallax>
          </Reveal>
          <div className="grid grid-cols-1 gap-5 sm:grid-cols-2">
            {STATS.map((item, i) => {
              const Icon = item.icon;
              return (
                <Reveal key={item.value} delay={i * 0.1} className="h-full">
                  <TiltCard className="h-full">
                    <div className={`h-full rounded-2xl border p-6 ${theme.cardClass}`}>
                      <div className={`mb-4 flex h-10 w-10 items-center justify-center rounded-xl border ${theme.iconBoxClass}`}>
                        <Icon className="h-5 w-5" />
                      </div>
                      <div className="mb-1 text-3xl font-bold text-white">
                        <CountUp value={item.value} />
                        {item.unit}
                      </div>
                      <p className={`text-xs leading-relaxed ${theme.textMutedClass}`}>{item.desc}</p>
                    </div>
                  </TiltCard>
                </Reveal>
              );
            })}
          </div>
        </div>
      </section>

      {/* How it works: line scroll ke saath bharti hai */}
      <section className="px-6 py-28 lg:px-12">
        <div className="mx-auto max-w-[1000px]">
          <Reveal className="mb-16 text-center">
            <span className={`text-xs font-semibold uppercase tracking-[0.2em] ${theme.accentTextClass}`}>How it works</span>
            <h2 className="mt-2 text-4xl font-bold text-white sm:text-5xl">From first booth to final report.</h2>
          </Reveal>

          <div ref={timelineRef} className="relative">
            <div className="absolute bottom-0 left-5 top-0 w-[2px] bg-white/10 md:left-1/2 md:-translate-x-1/2">
              <motion.div
                style={{ scaleY: lineScale }}
                className="h-full origin-top bg-gradient-to-b from-[#D4AF37] to-[#42D6C5]"
              />
            </div>

            <div className="space-y-14">
              {STEPS.map((step, i) => (
                <div key={step.title} className="relative pl-14 md:grid md:grid-cols-2 md:gap-20 md:pl-0">
                  <span
                    className={`absolute left-5 top-2 z-10 flex h-4 w-4 -translate-x-1/2 items-center justify-center rounded-full border-2 border-[#F0C86E] bg-[#070709] md:left-1/2`}
                  />
                  <Reveal
                    x={i % 2 === 0 ? -40 : 40}
                    y={0}
                    className={i % 2 === 0 ? 'md:col-start-1 md:text-right' : 'md:col-start-2'}
                  >
                    <span className={`text-xs font-semibold tracking-[0.2em] ${theme.accentTextClass}`}>
                      STEP 0{i + 1}
                    </span>
                    <h3 className="mb-2 mt-1 text-2xl font-bold text-white">{step.title}</h3>
                    <p className={`text-sm leading-relaxed ${theme.textMutedClass}`}>{step.desc}</p>
                  </Reveal>
                </div>
              ))}
            </div>
          </div>
        </div>
      </section>

      {/* Audiences */}
      <section className={`border-t border-white/10 px-6 py-24 lg:px-12 ${theme.surfaceClass}`}>
        <div className="mx-auto grid max-w-[1380px] gap-6 md:grid-cols-3">
          {AUDIENCES.map((a, i) => {
            const Icon = a.icon;
            return (
              <Reveal key={a.title} delay={i * 0.12} className="h-full">
                <TiltCard className="h-full">
                  <div className={`h-full space-y-3 rounded-2xl border p-7 ${theme.cardClass}`}>
                    <Icon className={`h-6 w-6 ${theme.accentTextClass}`} />
                    <h3 className="text-lg font-bold text-white">{a.title}</h3>
                    <p className={`text-sm leading-relaxed ${theme.textMutedClass}`}>{a.desc}</p>
                  </div>
                </TiltCard>
              </Reveal>
            );
          })}
        </div>
      </section>

      <PageCTA />
    </PublicLayout>
  );
}