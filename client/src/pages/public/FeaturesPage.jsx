import { ArrowRight } from 'lucide-react';
import { Link } from 'react-router-dom';
import InteractiveFloorPlan from '../../components/floorplan/InteractiveFloorPlan';
import HomeFeatures from '../../components/home/HomeFeatures';
import PublicLayout from '../../components/layout/PublicLayout';
import Reveal from '../../components/motion/Reveal';
import FAQ from '../../components/page/FAQ';
import PageCTA from '../../components/page/PageCTA';
import PageHero from '../../components/page/PageHero';
import { FEATURES } from '../../config/featuresData';
import { PAGE_IMAGES } from '../../config/homeImages';
import { useTheme } from '../../context/ThemeContext';

const ROLE_SUITES = [
  {
    role: 'Attendee experience',
    link: '/events',
    cta: 'Browse the attendee portal',
    items: [
      'Explore global expos and trade show details',
      'One-click expo and workshop registration',
      'Interactive floor plans and booth locator',
      'Session bookmarking and schedule reminders',
      'Verified exhibitor directory and messaging',
    ],
  },
  {
    role: 'Exhibitor dashboard',
    link: '/dashboard/exhibitor',
    cta: 'Open the exhibitor hub',
    items: [
      'Company logo, profile and product catalog',
      'Document submission and verification status',
      'Interactive booth selection and reservation',
      'Expo application tracking',
      'Organizer and neighbor chat',
    ],
  },
  {
    role: 'Organizer suite',
    link: '/dashboard/admin',
    cta: 'Open the organizer portal',
    items: [
      'Create, edit and delete expos and venues',
      'Approve or reject exhibitor applications',
      'Allocate and manage floor plan booth spaces',
      'Schedule sessions, speakers and time slots',
      'Engagement, booth traffic and expo analytics',
    ],
  },
];

export default function FeaturesPage() {
  const { theme } = useTheme();

  return (
    <PublicLayout>
      <PageHero
        index="05"
        crumb="Features"
        eyebrow="Platform capabilities"
        title="Everything a show needs,"
        accent="end to end."
        description="Attendees, exhibitors and organizers each get a focused interface, all built on the same live data."
        image={PAGE_IMAGES.features}
        meta={[
          { value: '3', label: 'Role-based portals' },
          { value: '4', label: 'Core modules' },
          { value: '1', label: 'Shared floor plan' },
        ]}
      />

      {/* Role suites */}
      <section className="px-6 py-24 lg:px-12">
        <div className="mx-auto grid max-w-[1380px] divide-y divide-white/10 lg:grid-cols-3 lg:divide-x lg:divide-y-0">
          {ROLE_SUITES.map((suite, i) => (
            <Reveal key={suite.role} delay={i * 0.12} className="h-full">
              <div className="flex h-full flex-col px-0 py-12 lg:px-10 lg:py-2 lg:first:pl-0 lg:last:pr-0">
                <span className={`font-display text-2xl italic ${theme.accentTextClass}`}>0{i + 1}</span>
                <h2 className="mb-8 mt-3 text-4xl text-white">{suite.role}</h2>
                <ul className="flex-1 space-y-3.5">
                  {suite.items.map((pt) => (
                    <li key={pt} className="flex gap-3 border-b border-white/[0.07] pb-3.5 text-sm text-zinc-300">
                      <span className={theme.accentTextClass}>—</span>
                      <span>{pt}</span>
                    </li>
                  ))}
                </ul>
                <Link
                  to={suite.link}
                  className="group mt-8 inline-flex items-center gap-2 text-sm font-medium text-white"
                >
                  <span className="underline-offset-4 group-hover:underline">{suite.cta}</span>
                  <ArrowRight className="h-4 w-4 transition-transform group-hover:translate-x-1" />
                </Link>
              </div>
            </Reveal>
          ))}
        </div>
      </section>

      {/* Core modules: stacking cards (har card ab clickable) */}
      <div className="border-t border-white/10 pt-20">
        <Reveal className="mx-auto max-w-[1180px] px-6 lg:px-12">
          <span className={`text-[11px] font-semibold uppercase tracking-[0.24em] ${theme.accentTextClass}`}>
            Core modules
          </span>
          <h2 className="mt-3 max-w-xl text-4xl leading-[1.1] text-white sm:text-6xl">
            Four tools that run the whole show.
          </h2>
        </Reveal>
        <HomeFeatures showHeader={false} />
      </div>

      {/* Live floor plan */}
      <section className={`border-t border-white/10 px-6 py-24 lg:px-12 ${theme.surfaceClass}`}>
        <div className="mx-auto max-w-[1380px] space-y-6">
          <Reveal>
            <span className={`text-[11px] font-semibold uppercase tracking-[0.24em] ${theme.accentTextClass}`}>
              Live interactive module
            </span>
          </Reveal>
          <Reveal delay={0.1} y={40}>
            <InteractiveFloorPlan mode="public" />
          </Reveal>
        </div>
      </section>

      {/* FAQ: har feature ke sawal alag tab mein */}
      <FAQ
        groups={FEATURES.map((f) => ({ label: f.title, items: f.faqs }))}
        tabsId="features-faq"
        eyebrow="FAQ"
        title="Feature questions."
        intro="Pick a feature to see the questions people ask most."
      />

      <PageCTA />
    </PublicLayout>
  );
}