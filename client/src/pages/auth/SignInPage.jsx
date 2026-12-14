import { AnimatePresence, motion } from 'framer-motion';
import { ArrowRight, Eye, EyeOff, Loader2 } from 'lucide-react';
import { useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import AuthPanel from '../../components/auth/AuthPanel';
import AuthShell from '../../components/auth/AuthShell';
import { useAppState } from '../../context/AppStateContext';
import { useTheme } from '../../context/ThemeContext';

const ROLES = [
  {
    id: 'attendee',
    label: 'Attendee',
    note: 'Your passes, bookmarks and personal schedule.',
    demoEmail: 'elena.vance@enterprise.com',
    redirect: '/events',
  },
  {
    id: 'exhibitor',
    label: 'Exhibitor',
    note: 'Booth requests, documents and your booth staff.',
    demoEmail: 'expo@vanguard-robotics.example.com',
    redirect: '/dashboard/exhibitor',
  },
  {
    id: 'admin',
    label: 'Organizer',
    note: 'Approvals, multi-track schedules and live analytics.',
    demoEmail: 'admin@eventsphere.io',
    redirect: '/dashboard/admin',
  },
];

export default function SignInPage() {
  const { theme, themeId } = useTheme();
  const { signIn, addNotification } = useAppState();
  const navigate = useNavigate();
  const isLuxe = themeId === 'midnightLuxe';

  const [role, setRole] = useState('attendee');
  const [email, setEmail] = useState(ROLES[0].demoEmail);
  const [password, setPassword] = useState('eventsphere-demo');
  const [showPassword, setShowPassword] = useState(false);
  const [remember, setRemember] = useState(true);
  const [error, setError] = useState('');
  const [errorKey, setErrorKey] = useState(0);
  const [loading, setLoading] = useState(false);

  const active = ROLES.find((r) => r.id === role);
  const focus = isLuxe ? 'focus:border-[#D4AF37]' : 'focus:border-[#42D6C5]';
  const field = `w-full rounded-lg border border-white/15 bg-white/[0.03] px-4 py-3 text-sm text-white outline-none transition placeholder:text-zinc-500 ${focus}`;

  const handleSelectRole = (r) => {
    setRole(r.id);
    setEmail(r.demoEmail);
    setError('');
  };

  const handleSubmit = (e) => {
    e.preventDefault();
    if (!email.includes('@') || password.length < 4) {
      setError('Enter a valid email and a password of at least 4 characters.');
      setErrorKey((k) => k + 1);
      return;
    }
    setError('');
    setLoading(true);
    setTimeout(() => {
      signIn({ email, role });
      navigate(active.redirect);
    }, 700);
  };

  return (
    <AuthShell
      panel={
        <AuthPanel>
          <p className={`mb-5 text-[11px] font-semibold uppercase tracking-[0.24em] ${theme.accentTextClass}`}>
            Welcome back
          </p>
          <h2 className="max-w-md text-6xl leading-[1.02] text-white">
            The whole show, <span className={`italic ${theme.accentTextClass}`}>one sign-in away.</span>
          </h2>
          <div className="mt-10 max-w-sm border-t border-white/20 pt-5">
            <AnimatePresence mode="wait">
              <motion.div
                key={role}
                initial={{ opacity: 0, y: 10 }}
                animate={{ opacity: 1, y: 0 }}
                exit={{ opacity: 0, y: -10 }}
                transition={{ duration: 0.3 }}
              >
                <p className="text-[11px] uppercase tracking-[0.2em] text-zinc-400">Signing in as {active.label}</p>
                <p className="mt-2 text-lg text-zinc-100">{active.note}</p>
              </motion.div>
            </AnimatePresence>
          </div>
          <dl className="mt-12 grid max-w-md grid-cols-3 gap-6 text-white">
            {[
              ['50+', 'Countries'],
              ['500+', 'Expos'],
              ['250K+', 'Delegates'],
            ].map(([v, l]) => (
              <div key={l}>
                <dd className="font-display text-4xl">{v}</dd>
                <dt className="mt-1 text-[11px] uppercase tracking-[0.18em] text-zinc-400">{l}</dt>
              </div>
            ))}
          </dl>
        </AuthPanel>
      }
    >
      <div className="w-full max-w-md">
        <p className={`text-[11px] font-semibold uppercase tracking-[0.24em] ${theme.accentTextClass}`}>Account access</p>
        <h1 className="mt-3 text-5xl text-white">Sign in</h1>
        <p className={`mt-3 text-sm leading-relaxed ${theme.textMutedClass}`}>
          Choose your role and continue to your workspace. Demo credentials are pre-filled for each role.
        </p>

        {/* Role switch */}
        <div className="mt-8 grid grid-cols-3 rounded-lg border border-white/10 bg-white/[0.03] p-1" role="tablist">
          {ROLES.map((r) => {
            const on = r.id === role;
            return (
              <button
                key={r.id}
                type="button"
                role="tab"
                aria-selected={on}
                onClick={() => handleSelectRole(r)}
                className={`relative isolate cursor-pointer rounded-md py-2.5 text-xs font-medium transition ${
                  on ? 'text-white' : 'text-zinc-400 hover:text-zinc-200'
                }`}
              >
                {on && (
                  <motion.span
                    layoutId="role-pill"
                    transition={{ type: 'spring', stiffness: 400, damping: 32 }}
                    className={`absolute inset-0 -z-10 rounded-md border ${
                      isLuxe ? 'border-[#D4AF37]/40 bg-[#D4AF37]/15' : 'border-[#42D6C5]/40 bg-[#477BFF]/20'
                    }`}
                  />
                )}
                {r.label}
              </button>
            );
          })}
        </div>

        <motion.form
          key={errorKey}
          animate={error ? { x: [0, -8, 8, -5, 5, 0] } : { x: 0 }}
          transition={{ duration: 0.4 }}
          onSubmit={handleSubmit}
          className="mt-7 space-y-5"
          noValidate
        >
          <div>
            <label htmlFor="email" className="mb-2 block text-xs font-medium text-zinc-300">
              Work email
            </label>
            <input
              id="email"
              type="email"
              autoComplete="email"
              value={email}
              onChange={(e) => setEmail(e.target.value)}
              placeholder="name@company.com"
              className={field}
            />
          </div>

          <div>
            <div className="mb-2 flex items-center justify-between">
              <label htmlFor="password" className="block text-xs font-medium text-zinc-300">
                Password
              </label>
              <button
                type="button"
                onClick={() => addNotification('Password reset', 'Reset links are turned off in this demo build.')}
                className={`cursor-pointer text-xs ${theme.accentTextClass} hover:underline`}
              >
                Forgot password?
              </button>
            </div>
            <div className="relative">
              <input
                id="password"
                type={showPassword ? 'text' : 'password'}
                autoComplete="current-password"
                value={password}
                onChange={(e) => setPassword(e.target.value)}
                placeholder="Enter your password"
                className={`${field} pr-12`}
              />
              <button
                type="button"
                onClick={() => setShowPassword((s) => !s)}
                aria-label={showPassword ? 'Hide password' : 'Show password'}
                className="absolute right-3 top-1/2 -translate-y-1/2 cursor-pointer p-1 text-zinc-400 transition hover:text-white"
              >
                {showPassword ? <EyeOff className="h-4 w-4" /> : <Eye className="h-4 w-4" />}
              </button>
            </div>
          </div>

          <label className="flex cursor-pointer items-center gap-2.5 text-xs text-zinc-400">
            <input
              type="checkbox"
              checked={remember}
              onChange={(e) => setRemember(e.target.checked)}
              className={`h-4 w-4 cursor-pointer rounded border-white/20 bg-transparent ${isLuxe ? 'accent-[#D4AF37]' : 'accent-[#42D6C5]'}`}
            />
            Keep me signed in on this device
          </label>

          <AnimatePresence>
            {error && (
              <motion.p
                initial={{ opacity: 0, height: 0 }}
                animate={{ opacity: 1, height: 'auto' }}
                exit={{ opacity: 0, height: 0 }}
                className="overflow-hidden rounded-lg border border-rose-500/30 bg-rose-500/10 px-4 py-2.5 text-xs text-rose-300"
                role="alert"
              >
                {error}
              </motion.p>
            )}
          </AnimatePresence>

          <button
            type="submit"
            disabled={loading}
            className={`inline-flex w-full cursor-pointer items-center justify-center gap-2 rounded-full py-3.5 text-sm font-semibold transition disabled:cursor-wait disabled:opacity-80 ${theme.primaryBtnClass}`}
          >
            {loading ? (
              <>
                <Loader2 className="h-4 w-4 animate-spin" />
                <span>Signing you in…</span>
              </>
            ) : (
              <>
                <span>Continue to workspace</span>
                <ArrowRight className="h-4 w-4" />
              </>
            )}
          </button>
        </motion.form>

        <p className="mt-8 text-sm text-zinc-400">
          New to EventSphere?{' '}
          <Link to="/get-started" className={`font-semibold ${theme.accentTextClass} hover:underline`}>
            Create an account
          </Link>
        </p>
      </div>
    </AuthShell>
  );
}