import { Award, Building2, Globe2, ShieldCheck, Users2 } from 'lucide-react';
import { Link } from 'react-router-dom';
import { ExpoHallIllustration } from '../../components/common/ExhibitionVisuals';
import PublicLayout from '../../components/layout/PublicLayout';
import { useTheme } from '../../context/ThemeContext';

export default function AboutPage() {
  const { theme } = useTheme();

  return (
    <PublicLayout>
      <div className="max-w-[1380px] mx-auto px-6 lg:px-12 py-14 space-y-16">
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-10 items-center">
          <div className="lg:col-span-6 space-y-5">
            <span className={`text-xs font-semibold uppercase tracking-[0.16em] ${theme.accentTextClass}`}>
              About EventSphere Management
            </span>
            <h1 className="text-3xl sm:text-5xl font-bold text-white leading-tight">
              The Operating System for International Exhibitions & Trade Shows
            </h1>
            <p className={`text-base leading-relaxed ${theme.textMutedClass}`}>
              EventSphere bridges the gap between trade show organizers, pavilion exhibitors, and
              global delegates. Designed for high-volume exhibition centers, our platform simplifies
              booth floor planning, exhibitor onboarding, keynote scheduling, and real-time analytics.
            </p>
            <div className="flex flex-wrap gap-3 pt-2">
              <Link
                to="/events"
                className={`px-6 py-3 rounded-full text-sm font-semibold ${theme.primaryBtnClass}`}
              >
                Explore Live Expos
              </Link>
              <Link
                to="/features"
                className={`px-6 py-3 rounded-full text-sm font-medium ${theme.outlineBtnClass}`}
              >
                Explore Platform Features
              </Link>
            </div>
          </div>

          <div className="lg:col-span-6">
            <div className={`rounded-3xl border p-4 ${theme.cardClass}`}>
              <ExpoHallIllustration variant={0} className="w-full h-72 sm:h-80" />
            </div>
          </div>
        </div>

        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-6">
          {[
            { icon: Globe2, stat: '50+ Countries', desc: 'Cross-border trade exhibitions across Americas, EMEA & APAC' },
            { icon: Building2, stat: '500+ Expos', desc: 'Flagship convention halls managed with interactive floor blueprints' },
            { icon: Users2, stat: '250K+ Delegates', desc: 'Verified enterprise buyers, speakers, and technical attendees' },
            { icon: Award, stat: '99.9% Uptime', desc: 'Built for high-concurrency badge, booth & schedule workflows' },
          ].map((item) => {
            const Icon = item.icon;
            return (
              <div key={item.stat} className={`rounded-2xl border p-6 ${theme.cardClass}`}>
                <div className={`w-10 h-10 rounded-xl border flex items-center justify-center mb-4 ${theme.iconBoxClass}`}>
                  <Icon className="w-5 h-5" />
                </div>
                <div className="text-2xl font-bold text-white mb-1">{item.stat}</div>
                <p className={`text-xs leading-relaxed ${theme.textMutedClass}`}>{item.desc}</p>
              </div>
            );
          })}
        </div>

        <div className={`rounded-3xl border p-8 sm:p-10 grid grid-cols-1 md:grid-cols-3 gap-8 ${theme.cardClass}`}>
          <div className="space-y-2">
            <ShieldCheck className={`w-6 h-6 ${theme.accentTextClass}`} />
            <h3 className="text-lg font-bold text-white">For Attendees</h3>
            <p className={`text-sm ${theme.textMutedClass}`}>
              Browse upcoming expos, register for workshops, bookmark sessions, and message
              exhibitors directly from the public portal.
            </p>
          </div>
          <div className="space-y-2">
            <Building2 className={`w-6 h-6 ${theme.accentTextClass}`} />
            <h3 className="text-lg font-bold text-white">For Exhibitors</h3>
            <p className={`text-sm ${theme.textMutedClass}`}>
              Manage company profiles, submit compliance documents, reserve available floor booths,
              and coordinate with neighboring pavilions.
            </p>
          </div>
          <div className="space-y-2">
            <Globe2 className={`w-6 h-6 ${theme.accentTextClass}`} />
            <h3 className="text-lg font-bold text-white">For Organizers</h3>
            <p className={`text-sm ${theme.textMutedClass}`}>
              Launch expos, approve applications, allocate hall booths, publish multi-track
              schedules, and track live engagement analytics.
            </p>
          </div>
        </div>
      </div>
    </PublicLayout>
  );
}
