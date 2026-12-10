import {
  BarChart3,
  BellRing,
  Building2,
  CalendarClock,
  CheckCircle2,
  Layers,
  Map,
  ShieldCheck,
  Users,
} from 'lucide-react';
import { Link } from 'react-router-dom';
import InteractiveFloorPlan from '../../components/floorplan/InteractiveFloorPlan';
import PublicLayout from '../../components/layout/PublicLayout';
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
      <div className="max-w-[1380px] mx-auto px-6 lg:px-12 py-14 space-y-16">
        <div className="max-w-3xl">
          <span className={`text-xs font-semibold uppercase tracking-[0.16em] ${theme.accentTextClass}`}>
            Platform Capabilities
          </span>
          <h1 className="text-3xl sm:text-5xl font-bold text-white mt-2 mb-4">
            End-to-End Exhibition & Trade Show Technology
          </h1>
          <p className={`text-base leading-relaxed ${theme.textMutedClass}`}>
            Every role — Attendee, Exhibitor, and Admin Organizer — operates on a cohesive,
            theme-synchronized interface engineered for international convention centers.
          </p>
        </div>

        {/* Role Feature Suites */}
        <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
          {roleSuites.map((suite) => {
            const Icon = suite.icon;
            return (
              <div
                key={suite.role}
                className={`rounded-2xl border p-6 flex flex-col justify-between ${theme.cardClass}`}
              >
                <div>
                  <div className={`w-11 h-11 rounded-xl border flex items-center justify-center mb-4 ${theme.iconBoxClass}`}>
                    <Icon className="w-5 h-5" />
                  </div>
                  <h2 className="text-xl font-bold text-white mb-4">{suite.role}</h2>
                  <ul className="space-y-2.5 mb-6">
                    {suite.items.map((pt) => (
                      <li key={pt} className="flex items-start gap-2 text-sm text-zinc-300">
                        <CheckCircle2 className={`w-4 h-4 shrink-0 mt-0.5 ${theme.accentTextClass}`} />
                        <span>{pt}</span>
                      </li>
                    ))}
                  </ul>
                </div>

                <Link
                  to={suite.link}
                  className={`w-full text-center py-2.5 rounded-full text-xs font-semibold ${theme.primaryBtnClass}`}
                >
                  {suite.cta}
                </Link>
              </div>
            );
          })}
        </div>

        {/* Core Technical Modules */}
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-5">
          {[
            { icon: Map, title: 'Live Booth Mapping', desc: 'Visual Available / Reserved / Booked booth status controls.' },
            { icon: CalendarClock, title: 'Multi-Track Scheduling', desc: 'Assign speakers, topics, rooms & time slots.' },
            { icon: BarChart3, title: 'Expo Analytics', desc: 'Track booth traffic, session fill rates & attendee engagement.' },
            { icon: BellRing, title: 'Smart Reminders', desc: 'Instant notifications for approvals, sessions & inquiries.' },
          ].map((m) => {
            const Icon = m.icon;
            return (
              <div key={m.title} className={`rounded-2xl border p-5 ${theme.cardClass}`}>
                <Icon className={`w-5 h-5 mb-3 ${theme.accentTextClass}`} />
                <h3 className="text-base font-bold text-white mb-1">{m.title}</h3>
                <p className={`text-xs leading-relaxed ${theme.textMutedClass}`}>{m.desc}</p>
              </div>
            );
          })}
        </div>

        {/* Live Interactive Floor Plan Showcase */}
        <div className="space-y-4">
          <div className="flex items-center gap-2 text-xs font-semibold uppercase tracking-widest">
            <Layers className={`w-4 h-4 ${theme.accentTextClass}`} />
            <span className={theme.accentTextClass}>Live Interactive Module</span>
          </div>
          <InteractiveFloorPlan mode="public" />
        </div>
      </div>
    </PublicLayout>
  );
}
