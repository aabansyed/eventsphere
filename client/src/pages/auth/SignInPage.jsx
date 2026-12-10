import { ArrowRight, Building2, Lock, Mail, ShieldCheck, Users } from 'lucide-react';
import { useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import PublicLayout from '../../components/layout/PublicLayout';
import { useAppState } from '../../context/AppStateContext';
import { useTheme } from '../../context/ThemeContext';

const ROLES = [
  {
    id: 'attendee',
    label: 'Attendee',
    desc: 'Explore expos, register & bookmark sessions',
    icon: Users,
    demoEmail: 'elena.vance@enterprise.com',
    redirect: '/events',
  },
  {
    id: 'exhibitor',
    label: 'Exhibitor',
    desc: 'Manage company profile, booths & staff',
    icon: Building2,
    demoEmail: 'expo@vanguard-robotics.example.com',
    redirect: '/dashboard/exhibitor',
  },
  {
    id: 'admin',
    label: 'Admin / Organizer',
    desc: 'Manage expos, approvals, schedules & analytics',
    icon: ShieldCheck,
    demoEmail: 'admin@eventsphere.io',
    redirect: '/dashboard/admin',
  },
];

export default function SignInPage() {
  const { theme } = useTheme();
  const { signIn } = useAppState();
  const navigate = useNavigate();

  const [role, setRole] = useState('attendee');
  const [email, setEmail] = useState('elena.vance@enterprise.com');
  const [password, setPassword] = useState('••••••••••••');
  const [error, setError] = useState('');

  const handleSelectRole = (r) => {
    setRole(r.id);
    setEmail(r.demoEmail);
    setError('');
  };

  const handleSubmit = (e) => {
    e.preventDefault();
    if (!email.includes('@') || password.length < 4) {
      setError('Please enter a valid email and password (min 4 characters).');
      return;
    }
    signIn({ email, role });
    const target = ROLES.find((r) => r.id === role)?.redirect || '/';
    navigate(target);
  };

  return (
    <PublicLayout>
      <div className="max-w-[1160px] mx-auto px-6 lg:px-12 py-14">
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-10 items-center">
          {/* Left Role Selection Panel */}
          <div className="lg:col-span-5 space-y-5">
            <span className={`text-xs font-semibold uppercase tracking-[0.16em] ${theme.accentTextClass}`}>
              Account Access
            </span>
            <h1 className="text-3xl sm:text-4xl font-bold text-white leading-tight">
              Sign In to EventSphere
            </h1>
            <p className={`text-sm leading-relaxed ${theme.textMutedClass}`}>
              Select your workspace role to access the public attendee experience, exhibitor booth
              portal, or organizer administration suite.
            </p>

            <div className="space-y-3 pt-2">
              {ROLES.map((r) => {
                const Icon = r.icon;
                const active = role === r.id;
                return (
                  <button
                    key={r.id}
                    type="button"
                    onClick={() => handleSelectRole(r)}
                    className={`w-full text-left rounded-2xl border p-4 flex items-start gap-3.5 transition cursor-pointer ${
                      active ? theme.sidebarActiveClass : `${theme.cardClass} opacity-80 hover:opacity-100`
                    }`}
                  >
                    <div className={`w-9 h-9 rounded-xl border flex items-center justify-center shrink-0 ${theme.iconBoxClass}`}>
                      <Icon className="w-4 h-4" />
                    </div>
                    <div>
                      <div className="text-sm font-bold text-white">{r.label}</div>
                      <div className="text-xs text-zinc-400 mt-0.5">{r.desc}</div>
                    </div>
                  </button>
                );
              })}
            </div>
          </div>

          {/* Right Sign In Form */}
          <div className="lg:col-span-7">
            <div className={`rounded-3xl border p-6 sm:p-9 ${theme.cardClass}`}>
              <div className="mb-6">
                <h2 className="text-2xl font-bold text-white">
                  Sign in as {ROLES.find((r) => r.id === role)?.label}
                </h2>
                <p className={`text-xs mt-1 ${theme.textMutedClass}`}>
                  Frontend authentication simulation — ready to wire to Express/JWT `/api/auth/login`.
                </p>
              </div>

              <form onSubmit={handleSubmit} className="space-y-4">
                <div>
                  <label className="block text-xs font-medium text-zinc-300 mb-1.5">
                    Work Email Address
                  </label>
                  <div className="relative">
                    <Mail className="w-4 h-4 text-zinc-400 absolute left-3.5 top-1/2 -translate-y-1/2" />
                    <input
                      type="email"
                      required
                      value={email}
                      onChange={(e) => setEmail(e.target.value)}
                      placeholder="name@company.com"
                      className={`w-full pl-10 pr-4 py-3 rounded-xl text-sm border ${theme.inputClass}`}
                    />
                  </div>
                </div>

                <div>
                  <label className="block text-xs font-medium text-zinc-300 mb-1.5">
                    Password
                  </label>
                  <div className="relative">
                    <Lock className="w-4 h-4 text-zinc-400 absolute left-3.5 top-1/2 -translate-y-1/2" />
                    <input
                      type="password"
                      required
                      value={password}
                      onChange={(e) => setPassword(e.target.value)}
                      placeholder="Enter your password"
                      className={`w-full pl-10 pr-4 py-3 rounded-xl text-sm border ${theme.inputClass}`}
                    />
                  </div>
                </div>

                {error && (
                  <p className="text-xs text-rose-400 bg-rose-500/10 border border-rose-500/30 rounded-xl px-3.5 py-2">
                    {error}
                  </p>
                )}

                <button
                  type="submit"
                  className={`w-full py-3.5 rounded-full text-sm font-semibold inline-flex items-center justify-center gap-2 transition cursor-pointer ${theme.primaryBtnClass}`}
                >
                  <span>Sign In to Workspace</span>
                  <ArrowRight className="w-4 h-4" />
                </button>
              </form>

              <div className="mt-6 pt-5 border-t border-white/10 flex flex-col sm:flex-row items-center justify-between gap-3 text-xs text-zinc-400">
                <span>New to EventSphere?</span>
                <Link to="/get-started" className={`font-semibold ${theme.accentTextClass} hover:underline`}>
                  Create an Attendee or Exhibitor Account →
                </Link>
              </div>
            </div>
          </div>
        </div>
      </div>
    </PublicLayout>
  );
}
