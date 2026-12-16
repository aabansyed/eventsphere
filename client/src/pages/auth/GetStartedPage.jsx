import { AlertCircle, ArrowLeft, ArrowRight, Check, Loader2, ShieldCheck, Store, Ticket } from 'lucide-react';
import { useState } from 'react';
import { Link, Navigate, useNavigate, useSearchParams } from 'react-router-dom';
import AuthStage from '../../components/auth/AuthStage';
import Field from '../../components/auth/Field';
import PassCard from '../../components/auth/PassCard';
import { useAppState } from '../../context/AppStateContext';
import { EXHIBITION_CATEGORIES } from '../../data/mockData';

const TYPES = [
  { id: 'attendee', title: 'Attendee', icon: Ticket, text: 'Register for expos and workshops, bookmark sessions and explore the live floor plan.', redirect: '/events' },
  { id: 'exhibitor', title: 'Exhibitor', icon: Store, text: 'Apply for booth space, showcase products and manage your booth staff and documents.', redirect: '/dashboard/exhibitor' },
  { id: 'admin', title: 'Organizer', icon: ShieldCheck, text: 'Launch trade shows, review applications and watch live floor analytics.', redirect: '/dashboard/admin' },
];

function strength(pw) {
  let s = 0;
  if (pw.length >= 6) s += 1;
  if (pw.length >= 10) s += 1;
  if (/[A-Za-z]/.test(pw) && /\d/.test(pw)) s += 1;
  if (/[^A-Za-z0-9]/.test(pw) || (/[A-Z]/.test(pw) && /[a-z]/.test(pw))) s += 1;
  return pw ? Math.max(1, s) : 0;
}
const LABEL = ['', 'Weak', 'Fair', 'Good', 'Strong'];
const COLOR = ['', '#fb7185', '#f59e0b', '#a3e635', '#34d399'];

export default function GetStartedPage() {
  const [params] = useSearchParams();
  const preset = params.get('role');
  const hasPreset = TYPES.some((t) => t.id === preset);
  const { register, submitExpoApplication, expos, user } = useAppState();
  const navigate = useNavigate();

  const [step, setStep] = useState(hasPreset ? 2 : 1);
  const [type, setType] = useState(hasPreset ? preset : 'attendee');
  const [form, setForm] = useState({
    fullName: '', email: '', organization: '',
    category: EXHIBITION_CATEGORIES[0].name, expoId: expos[0]?.id || 'expo-1',
    password: '', confirm: '',
  });
  const [errors, setErrors] = useState({});
  const [formError, setFormError] = useState('');
  const [loading, setLoading] = useState(false);

  const active = TYPES.find((t) => t.id === type);
  const set = (k) => (e) => setForm((f) => ({ ...f, [k]: e.target.value }));
  const sc = strength(form.password);

  if (user) return <Navigate to={TYPES.find((t) => t.id === user.role)?.redirect || '/events'} replace />;

  const validate = () => {
    const n = {};
    if (!form.fullName.trim()) n.fullName = 'Full name is required.';
    if (!/^\S+@\S+\.\S+$/.test(form.email.trim())) n.email = 'Enter a valid email address.';
    if (type === 'exhibitor' && !form.organization.trim()) n.organization = 'Company name is required.';
    if (form.password.length < 6) n.password = 'Use at least 6 characters.';
    if (form.confirm !== form.password) n.confirm = 'Passwords do not match.';
    setErrors(n);
    return Object.keys(n).length === 0;
  };

  const submit = async (e) => {
    e.preventDefault();
    setFormError('');
    if (!validate()) return;
    setLoading(true);
    const [res] = await Promise.all([
      register({ name: form.fullName, email: form.email, password: form.password, role: type }),
      new Promise((r) => setTimeout(r, 500)),
    ]);
    if (!res.ok) {
      setLoading(false);
      setFormError(res.error);
      return;
    }
    if (type === 'exhibitor') {
      const ex = expos.find((x) => x.id === form.expoId) || expos[0];
      submitExpoApplication({
        companyName: form.organization, contactName: form.fullName, email: form.email,
        category: form.category, expoId: ex.id, expoName: ex.title,
        preferredBooth: 'A-102', boothSize: '6x3m Corner', notes: 'Submitted via Get Started onboarding.',
      });
    }
    navigate(active.redirect, { replace: true });
  };

  return (
    <AuthStage
      caption="Three roles. One pass."
      visual={<PassCard name={form.fullName.trim()} email={form.email.trim()} role={type} company={type === 'exhibitor' ? form.organization.trim() : ''} />}
    >
      <div className="auth-form">
        <div className="gs-steps" aria-hidden="true">
          <i className="on" />
          <i className={step === 2 ? 'on' : ''} />
        </div>
        <div className="auth-eyebrow">Get started · step {step} of 2</div>

        {step === 1 ? (
          <>
            <h1 className="auth-title">Who are you <em>joining as?</em></h1>
            <p className="auth-lead">Pick the role that fits. Your pass on the right updates as you choose.</p>
            <div className="gs-types">
              {TYPES.map((t) => {
                const Icon = t.icon;
                return (
                  <button key={t.id} type="button" className={`gs-type ${type === t.id ? 'on' : ''}`} onClick={() => setType(t.id)}>
                    <span className="ic"><Icon className="w-5 h-5" /></span>
                    <span>
                      <h3>{t.title}</h3>
                      <p>{t.text}</p>
                    </span>
                    <span className="tick">{type === t.id && <Check className="w-3 h-3" />}</span>
                  </button>
                );
              })}
            </div>
            <button type="button" className="auth-btn" onClick={() => setStep(2)}>
              Continue as {active.title} <ArrowRight className="arrow" />
            </button>
          </>
        ) : (
          <form onSubmit={submit} noValidate>
            <h1 className="auth-title">Create your <em>{active.title.toLowerCase()}</em> account</h1>
            <p className="auth-lead">A few details and you are in. It takes under a minute.</p>

            {formError && (
              <div className="auth-error" role="alert">
                <AlertCircle className="w-4 h-4 mt-0.5 shrink-0" />
                <span>{formError} {formError.includes('already exists') && <Link to="/signin" style={{ textDecoration: 'underline' }}>Sign in</Link>}</span>
              </div>
            )}

            <Field label="Full name" value={form.fullName} onChange={set('fullName')} error={errors.fullName} autoComplete="name" />
            <Field label="Email address" type="email" value={form.email} onChange={set('email')} error={errors.email} autoComplete="email" />

            {type === 'exhibitor' && (
              <>
                <Field label="Company name" value={form.organization} onChange={set('organization')} error={errors.organization} />
                <div className="gs-two">
                  <Field as="select" label="Industry" value={form.category} onChange={set('category')}>
                    {EXHIBITION_CATEGORIES.map((c) => <option key={c.name} value={c.name}>{c.name}</option>)}
                  </Field>
                  <Field as="select" label="Target expo" value={form.expoId} onChange={set('expoId')}>
                    {expos.map((x) => <option key={x.id} value={x.id}>{x.title}</option>)}
                  </Field>
                </div>
              </>
            )}

            <Field label="Password" type="password" value={form.password} onChange={set('password')} error={errors.password} autoComplete="new-password" />
            {form.password && (
              <div className="gs-strength" aria-live="polite">
                {[1, 2, 3, 4].map((i) => <i key={i} style={{ background: i <= sc ? COLOR[sc] : undefined }} />)}
                <span>{LABEL[sc]}</span>
              </div>
            )}
            <Field label="Confirm password" type="password" value={form.confirm} onChange={set('confirm')} error={errors.confirm} autoComplete="new-password" />

            <div style={{ height: '0.5rem' }} />
            <button type="submit" className="auth-btn" disabled={loading}>
              {loading ? <Loader2 className="animate-spin" /> : <>Create account <ArrowRight className="arrow" /></>}
            </button>
            <button type="button" className="auth-btn auth-btn-ghost" style={{ marginTop: '0.7rem', height: '3rem' }} onClick={() => setStep(1)}>
              <ArrowLeft /> Change role
            </button>
          </form>
        )}

        <p className="auth-foot">Already registered? <Link to="/signin">Sign in</Link></p>
      </div>
    </AuthStage>
  );
}