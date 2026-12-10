import { ArrowRight, Building2, CheckCircle2, ShieldCheck, Users } from 'lucide-react';
import { useState } from 'react';
import { Link, useNavigate, useSearchParams } from 'react-router-dom';
import PublicLayout from '../../components/layout/PublicLayout';
import { useAppState } from '../../context/AppStateContext';
import { useTheme } from '../../context/ThemeContext';
import { EXHIBITION_CATEGORIES } from '../../data/mockData';

const ACCOUNT_TYPES = [
  {
    id: 'attendee',
    title: 'Attendee Delegate Pass',
    subtitle: 'Register for global expos, workshops, and interactive floor navigation.',
    icon: Users,
    perks: ['Instant digital expo badges', 'Session & workshop seat reservations', 'Direct exhibitor messaging'],
    redirect: '/events',
  },
  {
    id: 'exhibitor',
    title: 'Exhibitor Pavilion Account',
    subtitle: 'Apply for expo booths, showcase products, and manage booth staff.',
    icon: Building2,
    perks: ['Interactive floor plan booth selection', 'Document verification tracking', 'Organizer & neighbor chat'],
    redirect: '/dashboard/exhibitor',
  },
  {
    id: 'admin',
    title: 'Organizer / Admin Portal',
    subtitle: 'Launch trade shows, approve applications, and monitor live analytics.',
    icon: ShieldCheck,
    perks: ['Expo & floor plan allocation', 'Speaker & time-slot scheduling', 'Real-time engagement analytics'],
    redirect: '/dashboard/admin',
  },
];

export default function GetStartedPage() {
  const [searchParams] = useSearchParams();
  const initialRole = searchParams.get('role');
  const { theme } = useTheme();
  const { signIn, submitExpoApplication, expos } = useAppState();
  const navigate = useNavigate();

  const [accountType, setAccountType] = useState(
    ACCOUNT_TYPES.some((a) => a.id === initialRole) ? initialRole : 'attendee'
  );
  const [form, setForm] = useState({
    fullName: '',
    email: '',
    organization: '',
    category: EXHIBITION_CATEGORIES[0].name,
    expoId: expos[0]?.id || 'expo-1',
    password: '',
  });
  const [errors, setErrors] = useState({});

  const validate = () => {
    const next = {};
    if (!form.fullName.trim()) next.fullName = 'Full name is required';
    if (!form.email.includes('@')) next.email = 'Valid email is required';
    if (accountType === 'exhibitor' && !form.organization.trim()) {
      next.organization = 'Company name is required for exhibitor registration';
    }
    if (form.password.length < 6) next.password = 'Password must be at least 6 characters';
    setErrors(next);
    return Object.keys(next).length === 0;
  };

  const handleSubmit = (e) => {
    e.preventDefault();
    if (!validate()) return;

    signIn({
      name: form.fullName,
      email: form.email,
      role: accountType,
    });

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

    const target = ACCOUNT_TYPES.find((a) => a.id === accountType)?.redirect || '/';
    navigate(target);
  };

  const activeConfig = ACCOUNT_TYPES.find((a) => a.id === accountType);

  return (
    <PublicLayout>
      <div className="max-w-[1260px] mx-auto px-6 lg:px-12 py-14 space-y-10">
        <div className="max-w-2xl">
          <span className={`text-xs font-semibold uppercase tracking-[0.16em] ${theme.accentTextClass}`}>
            Get Started with EventSphere
          </span>
          <h1 className="text-3xl sm:text-4xl font-bold text-white mt-2">
            Create Your Exhibition Account
          </h1>
          <p className={`text-sm mt-2 ${theme.textMutedClass}`}>
            Choose how you participate in EventSphere. Every account connects seamlessly across
            Midnight Luxe and Noir Modern themes.
          </p>
        </div>

        {/* Step 1: Account Role Cards */}
        <div className="grid grid-cols-1 md:grid-cols-3 gap-5">
          {ACCOUNT_TYPES.map((type) => {
            const Icon = type.icon;
            const selected = accountType === type.id;
            return (
              <button
                key={type.id}
                type="button"
                onClick={() => setAccountType(type.id)}
                className={`text-left rounded-2xl border p-5 transition cursor-pointer flex flex-col justify-between ${
                  selected ? theme.sidebarActiveClass : theme.cardClass
                }`}
              >
                <div>
                  <div className={`w-10 h-10 rounded-xl border flex items-center justify-center mb-3 ${theme.iconBoxClass}`}>
                    <Icon className="w-5 h-5" />
                  </div>
                  <h2 className="text-base font-bold text-white">{type.title}</h2>
                  <p className="text-xs text-zinc-400 mt-1 leading-relaxed">{type.subtitle}</p>
                </div>
                <div className="mt-4 pt-3 border-t border-white/10 space-y-1.5">
                  {type.perks.map((p) => (
                    <div key={p} className="flex items-center gap-1.5 text-[11px] text-zinc-300">
                      <CheckCircle2 className={`w-3.5 h-3.5 shrink-0 ${theme.accentTextClass}`} />
                      <span>{p}</span>
                    </div>
                  ))}
                </div>
              </button>
            );
          })}
        </div>

        {/* Step 2: Registration Form */}
        <div className={`rounded-3xl border p-6 sm:p-9 ${theme.cardClass}`}>
          <div className="mb-6">
            <h3 className="text-xl font-bold text-white">{activeConfig?.title} Registration</h3>
            <p className={`text-xs mt-1 ${theme.textMutedClass}`}>
              Frontend onboarding flow — ready to post directly to `/api/auth/register`.
            </p>
          </div>

          <form onSubmit={handleSubmit} className="grid grid-cols-1 md:grid-cols-2 gap-5">
            <div>
              <label className="block text-xs font-medium text-zinc-300 mb-1.5">Full Name</label>
              <input
                type="text"
                value={form.fullName}
                onChange={(e) => setForm({ ...form, fullName: e.target.value })}
                placeholder="Jordan Blake"
                className={`w-full px-4 py-2.5 rounded-xl text-sm border ${theme.inputClass}`}
              />
              {errors.fullName && <p className="text-xs text-rose-400 mt-1">{errors.fullName}</p>}
            </div>

            <div>
              <label className="block text-xs font-medium text-zinc-300 mb-1.5">Work Email</label>
              <input
                type="email"
                value={form.email}
                onChange={(e) => setForm({ ...form, email: e.target.value })}
                placeholder="jordan@company.com"
                className={`w-full px-4 py-2.5 rounded-xl text-sm border ${theme.inputClass}`}
              />
              {errors.email && <p className="text-xs text-rose-400 mt-1">{errors.email}</p>}
            </div>

            <div>
              <label className="block text-xs font-medium text-zinc-300 mb-1.5">
                {accountType === 'exhibitor' ? 'Company / Exhibitor Name' : 'Organization (Optional)'}
              </label>
              <input
                type="text"
                value={form.organization}
                onChange={(e) => setForm({ ...form, organization: e.target.value })}
                placeholder="Apex Automation Systems"
                className={`w-full px-4 py-2.5 rounded-xl text-sm border ${theme.inputClass}`}
              />
              {errors.organization && (
                <p className="text-xs text-rose-400 mt-1">{errors.organization}</p>
              )}
            </div>

            <div>
              <label className="block text-xs font-medium text-zinc-300 mb-1.5">Password</label>
              <input
                type="password"
                value={form.password}
                onChange={(e) => setForm({ ...form, password: e.target.value })}
                placeholder="Minimum 6 characters"
                className={`w-full px-4 py-2.5 rounded-xl text-sm border ${theme.inputClass}`}
              />
              {errors.password && <p className="text-xs text-rose-400 mt-1">{errors.password}</p>}
            </div>

            {accountType === 'exhibitor' && (
              <>
                <div>
                  <label className="block text-xs font-medium text-zinc-300 mb-1.5">
                    Industry Category
                  </label>
                  <select
                    value={form.category}
                    onChange={(e) => setForm({ ...form, category: e.target.value })}
                    className={`w-full px-4 py-2.5 rounded-xl text-sm border ${theme.inputClass}`}
                  >
                    {EXHIBITION_CATEGORIES.map((c) => (
                      <option key={c.id} value={c.name}>
                        {c.name}
                      </option>
                    ))}
                  </select>
                </div>

                <div>
                  <label className="block text-xs font-medium text-zinc-300 mb-1.5">
                    Target Exhibition
                  </label>
                  <select
                    value={form.expoId}
                    onChange={(e) => setForm({ ...form, expoId: e.target.value })}
                    className={`w-full px-4 py-2.5 rounded-xl text-sm border ${theme.inputClass}`}
                  >
                    {expos.map((ex) => (
                      <option key={ex.id} value={ex.id}>
                        {ex.title}
                      </option>
                    ))}
                  </select>
                </div>
              </>
            )}

            <div className="md:col-span-2 pt-2 flex flex-col sm:flex-row items-center justify-between gap-4">
              <span className="text-xs text-zinc-400">
                Already registered?{' '}
                <Link to="/signin" className={`font-semibold ${theme.accentTextClass} hover:underline`}>
                  Sign In here
                </Link>
              </span>

              <button
                type="submit"
                className={`inline-flex items-center gap-2 px-7 py-3 rounded-full text-sm font-semibold cursor-pointer ${theme.primaryBtnClass}`}
              >
                <span>
                  {accountType === 'exhibitor'
                    ? 'Submit & Open Exhibitor Hub'
                    : accountType === 'admin'
                    ? 'Launch Organizer Portal'
                    : 'Complete Registration'}
                </span>
                <ArrowRight className="w-4 h-4" />
              </button>
            </div>
          </form>
        </div>
      </div>
    </PublicLayout>
  );
}
