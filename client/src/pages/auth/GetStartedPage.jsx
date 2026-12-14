import { AnimatePresence, motion } from 'framer-motion';
import { ArrowLeft, ArrowRight, Check, Eye, EyeOff } from 'lucide-react';
import { useState } from 'react';
import { Link, useNavigate, useSearchParams } from 'react-router-dom';
import AuthPanel from '../../components/auth/AuthPanel';
import AuthShell from '../../components/auth/AuthShell';
import { useAppState } from '../../context/AppStateContext';
import { useTheme } from '../../context/ThemeContext';
import { EXHIBITION_CATEGORIES } from '../../data/mockData';

const ACCOUNT_TYPES = [
  {
    id: 'attendee',
    title: 'Attendee delegate',
    short: 'Attendee',
    subtitle: 'Register for expos and workshops and explore the live floor plan.',
    perks: ['Instant digital expo badges', 'Session and workshop seat reservations', 'Direct exhibitor messaging'],
    cta: 'Complete registration',
    redirect: '/events',
  },
  {
    id: 'exhibitor',
    title: 'Exhibitor pavilion',
    short: 'Exhibitor',
    subtitle: 'Apply for booths, showcase your products and manage booth staff.',
    perks: ['Interactive floor plan booth selection', 'Document verification tracking', 'Organizer and neighbor chat'],
    cta: 'Submit and open exhibitor hub',
    redirect: '/dashboard/exhibitor',
  },
  {
    id: 'admin',
    title: 'Organizer / admin',
    short: 'Organizer',
    subtitle: 'Launch trade shows, approve applications and monitor live analytics.',
    perks: ['Expo and floor plan allocation', 'Speaker and time-slot scheduling', 'Real-time engagement analytics'],
    cta: 'Launch organizer portal',
    redirect: '/dashboard/admin',
  },
];

function passwordStrength(pw) {
  let score = 0;
  if (pw.length >= 6) score++;
  if (pw.length >= 10) score++;
  if (/[A-Za-z]/.test(pw) && /\d/.test(pw)) score++;
  if (/[^A-Za-z0-9]/.test(pw) || (/[A-Z]/.test(pw) && /[a-z]/.test(pw))) score++;
  return pw ? Math.max(1, score) : 0;
}
const STRENGTH_LABEL = ['', 'Weak', 'Fair', 'Good', 'Strong'];

export default function GetStartedPage() {
  const [searchParams] = useSearchParams();
  const initialRole = searchParams.get('role');
  const hasRole = ACCOUNT_TYPES.some((a) => a.id === initialRole);
  const { theme, themeId } = useTheme();
  const { signIn, submitExpoApplication, expos } = useAppState();
  const navigate = useNavigate();
  const isLuxe = themeId === 'midnightLuxe';

  const [step, setStep] = useState(hasRole ? 2 : 1);
  const [accountType, setAccountType] = useState(hasRole ? initialRole : 'attendee');
  const [showPassword, setShowPassword] = useState(false);
  const [form, setForm] = useState({
    fullName: '',
    email: '',
    organization: '',
    category: EXHIBITION_CATEGORIES[0].name,
    expoId: expos[0]?.id || 'expo-1',
    password: '',
  });
  const [errors, setErrors] = useState({});

  const active = ACCOUNT_TYPES.find((a) => a.id === accountType);
  const strength = passwordStrength(form.password);
  const accent = isLuxe ? 'bg-[#D4AF37]' : 'bg-[#42D6C5]';
  const focus = isLuxe ? 'focus:border-[#D4AF37]' : 'focus:border-[#42D6C5]';
  const field = `w-full rounded-lg border border-white/15 bg-white/[0.03] px-4 py-3 text-sm text-white outline-none transition placeholder:text-zinc-500 ${focus}`;
  const labelCls = 'mb-2 block text-xs font-medium text-zinc-300';

  const validate = () => {
    const next = {};
    if (!form.fullName.trim()) next.fullName = 'Full name is required';
    if (!form.email.includes('@')) next.email = 'Enter a valid email address';
    if (accountType === 'exhibitor' && !form.organization.trim()) {
      next.organization = 'Company name is required for exhibitors';
    }
    if (form.password.length < 6) next.password = 'Use at least 6 characters';
    setErrors(next);
    return Object.keys(next).length === 0;
  };

  const handleSubmit = (e) => {
    e.preventDefault();
    if (!validate()) return;

    signIn({ name: form.fullName, email: form.email, role: accountType });

    if (accountType === 'exhibitor') {
      const targetExpo = expos.find((ex) => ex.id === form.expoId) || expos[0];
      submitExpoApplication({
        companyName: form.organization,
        contactName: form.fullName,
        email: form.email,
        category: form.category,
        expoId: targetExpo.id,
        expoName: targetExpo.title,
        preferredBooth: 'A-102',
        boothSize: '6x3m Corner',
        notes: 'Submitted via Get Started onboarding workflow.',
      });
    }
    navigate(active.redirect);
  };

  return (
    <AuthShell
      panel={
        <AuthPanel>
          <p className={`mb-5 text-[11px] font-semibold uppercase tracking-[0.24em] ${theme.accentTextClass}`}>
            Join EventSphere
          </p>
          <AnimatePresence mode="wait">
            <motion.div
              key={accountType}
              initial={{ opacity: 0, y: 14 }}
              animate={{ opacity: 1, y: 0 }}
              exit={{ opacity: 0, y: -14 }}
              transition={{ duration: 0.3 }}
            >
              <h2 className="max-w-md text-6xl leading-[1.02] text-white">
                {active.title.split(' ')[0]}{' '}
                <span className={`italic ${theme.accentTextClass}`}>{active.title.split(' ').slice(1).join(' ')}</span>
              </h2>
              <p className="mt-5 max-w-sm text-base leading-relaxed text-zinc-300">{active.subtitle}</p>
              <ul className="mt-10 max-w-sm">
                {active.perks.map((p) => (
                  <li key={p} className="flex gap-3 border-t border-white/15 py-3.5 text-sm text-zinc-200">
                    <span className={theme.accentTextClass}>—</span>
                    {p}
                  </li>
                ))}
                <li className="border-t border-white/15" />
              </ul>
            </motion.div>
          </AnimatePresence>
        </AuthPanel>
      }
    >
      <div className="w-full max-w-md">
        {/* Progress */}
        <div className="mb-8">
          <div className="mb-3 flex items-center justify-between text-[11px] uppercase tracking-[0.2em] text-zinc-400">
            <span>Step {step} of 2</span>
            <span>{step === 1 ? 'Choose your role' : 'Your details'}</span>
          </div>
          <div className="grid grid-cols-2 gap-2">
            {[1, 2].map((n) => (
              <div key={n} className="h-[3px] overflow-hidden rounded-full bg-white/10">
                <motion.div
                  className={`h-full ${accent}`}
                  initial={false}
                  animate={{ width: step >= n ? '100%' : '0%' }}
                  transition={{ duration: 0.5, ease: [0.22, 1, 0.36, 1] }}
                />
              </div>
            ))}
          </div>
        </div>

        <AnimatePresence mode="wait" initial={false}>
          {step === 1 ? (
            <motion.div
              key="step1"
              initial={{ opacity: 0, x: 24 }}
              animate={{ opacity: 1, x: 0 }}
              exit={{ opacity: 0, x: -24 }}
              transition={{ duration: 0.3 }}
            >
              <h1 className="text-5xl leading-[1.05] text-white">How will you take part?</h1>
              <p className={`mt-3 text-sm leading-relaxed ${theme.textMutedClass}`}>
                Pick the role that fits you. You can explore the other portals later.
              </p>

              <div className="mt-8 space-y-3" role="radiogroup" aria-label="Account type">
                {ACCOUNT_TYPES.map((type, i) => {
                  const selected = accountType === type.id;
                  return (
                    <button
                      key={type.id}
                      type="button"
                      role="radio"
                      aria-checked={selected}
                      onClick={() => setAccountType(type.id)}
                      className={`flex w-full cursor-pointer items-center gap-5 rounded-xl border p-5 text-left transition ${
                        selected
                          ? isLuxe
                            ? 'border-[#D4AF37]/60 bg-[#D4AF37]/[0.08]'
                            : 'border-[#42D6C5]/60 bg-[#477BFF]/[0.1]'
                          : 'border-white/10 bg-white/[0.02] hover:border-white/25'
                      }`}
                    >
                      <span className={`font-display text-3xl italic ${selected ? theme.accentTextClass : 'text-zinc-600'}`}>
                        0{i + 1}
                      </span>
                      <span className="flex-1">
                        <span className="font-display block text-2xl text-white">{type.title}</span>
                        <span className="mt-1 block text-xs leading-relaxed text-zinc-400">{type.subtitle}</span>
                      </span>
                      <span
                        className={`flex h-6 w-6 shrink-0 items-center justify-center rounded-full border transition ${
                          selected ? `${accent} border-transparent text-[#0b0b0d]` : 'border-white/20 text-transparent'
                        }`}
                      >
                        <Check className="h-3.5 w-3.5" strokeWidth={3} />
                      </span>
                    </button>
                  );
                })}
              </div>

              <button
                type="button"
                onClick={() => setStep(2)}
                className={`mt-8 inline-flex w-full cursor-pointer items-center justify-center gap-2 rounded-full py-3.5 text-sm font-semibold ${theme.primaryBtnClass}`}
              >
                <span>Continue</span>
                <ArrowRight className="h-4 w-4" />
              </button>
            </motion.div>
          ) : (
            <motion.div
              key="step2"
              initial={{ opacity: 0, x: 24 }}
              animate={{ opacity: 1, x: 0 }}
              exit={{ opacity: 0, x: -24 }}
              transition={{ duration: 0.3 }}
            >
              <button
                type="button"
                onClick={() => setStep(1)}
                className="mb-6 inline-flex cursor-pointer items-center gap-1.5 text-xs text-zinc-400 transition hover:text-white"
              >
                <ArrowLeft className="h-3.5 w-3.5" /> Change role ({active.short})
              </button>

              <h1 className="text-5xl leading-[1.05] text-white">Create your account</h1>
              <p className={`mt-3 text-sm leading-relaxed ${theme.textMutedClass}`}>
                A few details and you are in. This takes under a minute.
              </p>

              <form onSubmit={handleSubmit} className="mt-8 space-y-5" noValidate>
                <div>
                  <label htmlFor="fullName" className={labelCls}>Full name</label>
                  <input
                    id="fullName"
                    type="text"
                    autoComplete="name"
                    value={form.fullName}
                    onChange={(e) => setForm({ ...form, fullName: e.target.value })}
                    placeholder="Jordan Blake"
                    className={field}
                  />
                  {errors.fullName && <p className="mt-1.5 text-xs text-rose-400">{errors.fullName}</p>}
                </div>

                <div>
                  <label htmlFor="email" className={labelCls}>Work email</label>
                  <input
                    id="email"
                    type="email"
                    autoComplete="email"
                    value={form.email}
                    onChange={(e) => setForm({ ...form, email: e.target.value })}
                    placeholder="jordan@company.com"
                    className={field}
                  />
                  {errors.email && <p className="mt-1.5 text-xs text-rose-400">{errors.email}</p>}
                </div>

                <div>
                  <label htmlFor="organization" className={labelCls}>
                    {accountType === 'exhibitor' ? 'Company / exhibitor name' : 'Organization (optional)'}
                  </label>
                  <input
                    id="organization"
                    type="text"
                    autoComplete="organization"
                    value={form.organization}
                    onChange={(e) => setForm({ ...form, organization: e.target.value })}
                    placeholder="Apex Automation Systems"
                    className={field}
                  />
                  {errors.organization && <p className="mt-1.5 text-xs text-rose-400">{errors.organization}</p>}
                </div>

                <AnimatePresence initial={false}>
                  {accountType === 'exhibitor' && (
                    <motion.div
                      initial={{ opacity: 0, height: 0 }}
                      animate={{ opacity: 1, height: 'auto' }}
                      exit={{ opacity: 0, height: 0 }}
                      className="space-y-5 overflow-hidden"
                    >
                      <div>
                        <label htmlFor="category" className={labelCls}>Industry category</label>
                        <select
                          id="category"
                          value={form.category}
                          onChange={(e) => setForm({ ...form, category: e.target.value })}
                          className={`${field} cursor-pointer`}
                        >
                          {EXHIBITION_CATEGORIES.map((c) => (
                            <option key={c.id} value={c.name} className="bg-[#171717]">
                              {c.name}
                            </option>
                          ))}
                        </select>
                      </div>
                      <div>
                        <label htmlFor="expo" className={labelCls}>Target exhibition</label>
                        <select
                          id="expo"
                          value={form.expoId}
                          onChange={(e) => setForm({ ...form, expoId: e.target.value })}
                          className={`${field} cursor-pointer`}
                        >
                          {expos.map((ex) => (
                            <option key={ex.id} value={ex.id} className="bg-[#171717]">
                              {ex.title}
                            </option>
                          ))}
                        </select>
                      </div>
                    </motion.div>
                  )}
                </AnimatePresence>

                <div>
                  <label htmlFor="password" className={labelCls}>Password</label>
                  <div className="relative">
                    <input
                      id="password"
                      type={showPassword ? 'text' : 'password'}
                      autoComplete="new-password"
                      value={form.password}
                      onChange={(e) => setForm({ ...form, password: e.target.value })}
                      placeholder="At least 6 characters"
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
                  {/* Strength meter */}
                  <div className="mt-2.5 flex items-center gap-3">
                    <div className="grid flex-1 grid-cols-4 gap-1.5">
                      {[1, 2, 3, 4].map((n) => (
                        <div key={n} className="h-[3px] overflow-hidden rounded-full bg-white/10">
                          <motion.div
                            className={`h-full ${strength >= 3 ? accent : strength === 2 ? 'bg-amber-400' : 'bg-rose-400'}`}
                            initial={false}
                            animate={{ width: strength >= n ? '100%' : '0%' }}
                            transition={{ duration: 0.3 }}
                          />
                        </div>
                      ))}
                    </div>
                    <span className="w-12 text-right text-[11px] text-zinc-400">{STRENGTH_LABEL[strength]}</span>
                  </div>
                  {errors.password && <p className="mt-1.5 text-xs text-rose-400">{errors.password}</p>}
                </div>

                <button
                  type="submit"
                  className={`inline-flex w-full cursor-pointer items-center justify-center gap-2 rounded-full py-3.5 text-sm font-semibold ${theme.primaryBtnClass}`}
                >
                  <span>{active.cta}</span>
                  <ArrowRight className="h-4 w-4" />
                </button>
              </form>
            </motion.div>
          )}
        </AnimatePresence>

        <p className="mt-8 text-sm text-zinc-400">
          Already registered?{' '}
          <Link to="/signin" className={`font-semibold ${theme.accentTextClass} hover:underline`}>
            Sign in
          </Link>
        </p>
      </div>
    </AuthShell>
  );
}