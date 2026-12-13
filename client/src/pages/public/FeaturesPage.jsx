import { Building2, CheckCircle2, Layers, ShieldCheck, Users } from 'lucide-react';
import { Link } from 'react-router-dom';
import InteractiveFloorPlan from '../../components/floorplan/InteractiveFloorPlan';
import HomeFeatures from '../../components/home/HomeFeatures';
import PublicLayout from '../../components/layout/PublicLayout';
import Magnetic from '../../components/motion/Magnetic';
import Reveal from '../../components/motion/Reveal';
import TiltCard from '../../components/motion/TiltCard';
import PageCTA from '../../components/page/PageCTA';
import PageHero from '../../components/page/PageHero';
import { useTheme } from '../../context/ThemeContext';

export default function FeaturesPage() {
  const { theme } = useTheme();

  const roleSuites = [
    {
      role: 'Attendee Experience',
      icon: Users,
      link: '/events',
      cta: 'Browse Attendee Portal',
      items: [
        'Explore global expos & trade show details',
        'One-click expo & workshop registration',
        'Interactive floor plans & booth locator',
        'Session bookmarking & schedule reminders',
        'Verified exhibitor directory & messaging',
      ],
    },
    {
      role: 'Exhibitor Dashboard',
      icon: Building2,
      link: '/dashboard/exhibitor',
      cta: 'Open Exhibitor Hub',
      items: [
        'Company logo, profile & product catalog',
        'Document submission & verification status',
        'Interactive booth selection & reservation',
        'Expo application tracking (Pending/Approved)',
        'Organizer & neighboring exhibitor chat UI',
      ],
    },
    {
      role: 'Admin / Organizer Suite',
      icon: ShieldCheck,
      link: '/dashboard/admin',
      cta: 'Open Organizer Portal',
      items: [
        'Create, edit & delete expos and venues',
        'Approve / reject exhibitor applications',
        'Allocate & manage floor plan booth spaces',
        'Schedule sessions, speakers & time slots',
        'Engagement, booth traffic & expo analytics',
      ],
    },
  ];

  return (
    <PublicLayout>
      <PageHero
        eyebrow="Platform Capabilities"
        title="End-to-End Exhibition & Trade Show Technology"
        description="Every role, Attendee, Exhibitor and Admin Organizer, operates on a cohesive, theme-synchronized interface engineered for international convention centers."
      />

      {/* Role Feature Suites */}
      <section className="px-6 py-24 lg:px-12">
        <div className="mx-auto grid max-w-[1380px] grid-cols-1 gap-6 lg:grid-cols-3">
          {roleSuites.map((suite, i) => {
            const Icon = suite.icon;
            return (
              <Reveal key={suite.role} delay={i * 0.12} className="h-full">
                <TiltCard className="h-full">
                  <div className={`flex h-full flex-col justify-between rounded-2xl border p-6 ${theme.cardClass}`}>
                    <div>
                      <div className={`mb-4 flex h-11 w-11 items-center justify-center rounded-xl border ${theme.iconBoxClass}`}>
                        <Icon className="h-5 w-5" />
                      </div>
                      <h2 className="mb-4 text-xl font-bold text-white">{suite.role}</h2>
                      <ul className="mb-6 space-y-2.5">
                        {suite.items.map((pt) => (
                          <li key={pt} className="flex items-start gap-2 text-sm text-zinc-300">
                            <CheckCircle2 className={`mt-0.5 h-4 w-4 shrink-0 ${theme.accentTextClass}`} />
                            <span>{pt}</span>
                          </li>
                        ))}
                      </ul>
                    </div>
                    <Magnetic className="block">
                      <Link
                        to={suite.link}
                        className={`block w-full rounded-full py-2.5 text-center text-xs font-semibold ${theme.primaryBtnClass}`}
                      >
                        {suite.cta}
                      </Link>
                    </Magnetic>
                  </div>
                </TiltCard>
              </Reveal>
            );
          })}
        </div>
      </section>

      {/* Core modules: stacking cards */}
      <div className="border-t border-white/10 pt-20">
        <Reveal className="mx-auto max-w-[1180px] px-6 lg:px-12">
          <span className={`text-xs font-semibold uppercase tracking-[0.2em] ${theme.accentTextClass}`}>Core modules</span>
          <h2 className="mt-2 max-w-xl text-4xl font-bold leading-[1.1] text-white sm:text-5xl">
            Four tools that run the whole show.
          </h2>
        </Reveal>
        <HomeFeatures showHeader={false} />
      </div>

      {/* Live Interactive Floor Plan Showcase */}
      <section className={`border-t border-white/10 px-6 py-24 lg:px-12 ${theme.surfaceClass}`}>
        <div className="mx-auto max-w-[1380px] space-y-4">
          <Reveal>
            <div className="flex items-center gap-2 text-xs font-semibold uppercase tracking-widest">
              <Layers className={`h-4 w-4 ${theme.accentTextClass}`} />
              <span className={theme.accentTextClass}>Live Interactive Module</span>
            </div>
          </Reveal>
          <Reveal delay={0.1} y={40}>
            <InteractiveFloorPlan mode="public" />
          </Reveal>
        </div>
      </section>

      <PageCTA />
    </PublicLayout>
  );
}