import { motion, useScroll, useTransform } from 'framer-motion';
import { lazy, Suspense, useRef } from 'react';
import { Link } from 'react-router-dom';
import Img from '../../components/common/Img';
import PublicLayout from '../../components/layout/PublicLayout';
import CountUp from '../../components/motion/CountUp';
import Aurora from '../../components/motion/Aurora';
import GsapHeading from '../../components/motion/GsapHeading';
import ImageReveal from '../../components/motion/ImageReveal';
import Magnetic from '../../components/motion/Magnetic';
import Reveal from '../../components/motion/Reveal';
import ScrollWords from '../../components/motion/ScrollWords';
import StaggerOnView from '../../components/motion/StaggerOnView';
import PageCTA from '../../components/page/PageCTA';
import PageHero from '../../components/page/PageHero';
import ShowSlider from '../../components/home/ShowSlider';
import AboutGallery from '../../components/page/AboutGallery';
import AboutExtras from '../../components/page/AboutExtras';
import { HOME_IMAGES } from '../../config/homeImages';
import { useTheme } from '../../context/ThemeContext';

const STATS = [
  { value: '3', title: 'Account types', desc: 'Attendees, exhibitors and organizers each get their own space.' },
    { value: '4', title: 'Simple steps', desc: 'Join, create, approve and attend, all in one place.' },
  { value: '24h', title: 'Reply time', desc: 'Our team answers Contact page messages within a day.' },
];

const STEPS = [
  { title: 'Join', desc: 'Create an account. To exhibit, send an exhibitor request and wait for admin approval.' },
  { title: 'Create', desc: 'Approved exhibitors create an exhibition and choose a booth, date and time slot.' },
  { title: 'Approve', desc: 'The admin reviews each exhibition. Once approved, it goes live for visitors.' },
  { title: 'Attend', desc: 'Attendees register and get a PDF ticket to download or receive by email.' },
];

const AUDIENCES = [
  {
    title: 'For attendees',
    desc: 'Browse upcoming expos, register for workshops, bookmark sessions and message exhibitors directly from the public portal.',
  },
  {
    title: 'For exhibitors',
    desc: 'Manage company profiles, submit compliance documents, reserve floor booths and coordinate with neighboring pavilions.',
  },
  {
    title: 'For organizers',
    desc: 'Launch expos, approve applications, allocate hall booths, publish multi-track schedules and track live engagement.',
  },
];

// 3D alag chunk mein, page khulne ke baad load hota hai
const PageVisual = lazy(() => import('../../components/three/PageVisual'));

export default function AboutPage() {
  const { theme } = useTheme();
  const timelineRef = useRef(null);
  const { scrollYProgress } = useScroll({ target: timelineRef, offset: ['start 0.75', 'end 0.55'] });
  const lineScale = useTransform(scrollYProgress, [0, 1], [0, 1]);

  return (
    <PublicLayout>
      <PageHero
        index="04"
        crumb="About"
        eyebrow="About EventSphere"
        title="The operating system for"
        accent="international exhibitions."
        description="EventSphere connects organizers, exhibitors and delegates, from booth floor planning to keynote scheduling and live analytics."
        visual={
          <Suspense fallback={null}>
            <PageVisual kind="about" />
          </Suspense>
        }
        meta={[
          { value: '3', label: 'Account types' },
          { value: 'PDF', label: 'Tickets with QR' },
          { value: '24h', label: 'Reply time' },
        ]}
      >
        <div className="flex flex-wrap gap-3">
          <Magnetic>
            <Link to="/events" className={`inline-flex rounded-full px-7 py-3 text-sm font-semibold ${theme.primaryBtnClass}`}>
              Explore live expos
            </Link>
          </Magnetic>
        </div>
      </PageHero>

      <ShowSlider />

      {/* Statement */}
      <section className="px-6 py-28 lg:px-12">
        <div className="mx-auto max-w-[1100px]">
          <ScrollWords
            text="We built one platform for the three people every expo depends on: the visitor who walks in, the exhibitor who stands behind the booth, and the organizer who holds it all together."
            className="text-3xl font-semibold leading-[1.25] text-white sm:text-4xl lg:text-5xl"
          />
        </div>
      </section>

      {/* Image + numbers */}
      <section className={`relative overflow-hidden border-y border-white/10 px-6 py-24 lg:px-12 ${theme.surfaceClass}`}>
        <Aurora />
        <div className="relative mx-auto grid max-w-[1380px] items-center gap-16 lg:grid-cols-2">
          <ImageReveal className="h-[440px] rounded-xl border border-white/10 sm:h-[560px]">
            <Img image={HOME_IMAGES.about} alt="Delegates networking at an expo" className="h-full w-full object-cover" />
          </ImageReveal>

          <div>
            <Reveal>
              <span className={`text-[11px] font-semibold uppercase tracking-[0.24em] ${theme.accentTextClass}`}>
                At a glance
              </span>
            </Reveal>
            <div className="mt-6">
              {STATS.map((s, i) => (
                <Reveal key={s.title} delay={i * 0.08} y={20}>
                  <div className="grid grid-cols-12 items-baseline gap-4 border-t border-white/15 py-7">
                    <div className="col-span-5 font-display text-5xl leading-none text-white sm:text-6xl">
                      <CountUp value={s.value} />
                    </div>
                    <div className="col-span-7">
                      <p className="text-sm font-semibold text-white">{s.title}</p>
                      <p className={`mt-1 text-sm leading-relaxed ${theme.textMutedClass}`}>{s.desc}</p>
                    </div>
                  </div>
                </Reveal>
              ))}
              <div className="border-t border-white/15" />
            </div>
          </div>
        </div>
      </section>

      {/* How it works */}
      <section className="px-6 py-28 lg:px-12">
        <div className="mx-auto max-w-[1000px]">
          <Reveal className="mb-16 text-center">
            <span className={`text-[11px] font-semibold uppercase tracking-[0.24em] ${theme.accentTextClass}`}>
              How it works
            </span>
            <GsapHeading
              text="From first booth to final report."
              className="mt-3 text-4xl text-white sm:text-6xl"
            />
          </Reveal>

          <div ref={timelineRef} className="relative">
            <div className="absolute bottom-0 left-5 top-0 w-px bg-white/10 md:left-1/2 md:-translate-x-1/2">
              <motion.div
                style={{ scaleY: lineScale, background: theme.accentHex }}
                className="h-full origin-top"
              />
            </div>

            <div className="space-y-16">
              {STEPS.map((step, i) => (
                <div key={step.title} className="relative pl-14 md:grid md:grid-cols-2 md:gap-20 md:pl-0">
                  <span
                    className="absolute left-5 top-3 z-10 h-3 w-3 -translate-x-1/2 rounded-full border md:left-1/2"
                    style={{ borderColor: theme.accentHex, background: theme.bgHex }}
                  />
                  <Reveal
                    x={i % 2 === 0 ? -40 : 40}
                    y={0}
                    className={i % 2 === 0 ? 'md:col-start-1 md:text-right' : 'md:col-start-2'}
                  >
                    <span className={`font-display text-3xl italic ${theme.accentTextClass}`}>0{i + 1}</span>
                    <h3 className="font-display mb-2 text-4xl text-white">{step.title}</h3>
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
        <StaggerOnView className="mx-auto grid max-w-[1380px] divide-y divide-white/10 md:grid-cols-3 md:divide-x md:divide-y-0" gap={0.14}>
          {AUDIENCES.map((a, i) => (
            <div key={a.title} className="px-0 py-10 md:px-10 md:py-4 md:first:pl-0 md:last:pr-0">
              <span className={`font-display text-2xl italic ${theme.accentTextClass}`}>0{i + 1}</span>
              <h3 className="font-display mb-4 mt-3 text-4xl text-white">{a.title}</h3>
              <p className={`text-sm leading-relaxed ${theme.textMutedClass}`}>{a.desc}</p>
            </div>
          ))}
        </StaggerOnView>
      </section>

      <AboutGallery />

      <AboutExtras />

      <PageCTA />
    </PublicLayout>
  );
}