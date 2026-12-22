import { AlertCircle, ArrowRight, CheckCircle2, Loader2 } from 'lucide-react';
import { useEffect, useState } from 'react';
import { Link, Navigate, useNavigate, useSearchParams } from 'react-router-dom';
import AuthStage from '../../components/auth/AuthStage';
import ConfirmWait from '../../components/auth/ConfirmWait';
import Field from '../../components/auth/Field';
import PassCard from '../../components/auth/PassCard';
import PasswordFields from '../../components/auth/PasswordFields';
import { useAppState } from '../../context/AppStateContext';
import { validateEmail, validateName, validateNewPassword } from '../../utils/validation';

const REDIRECT = { attendee: '/events', exhibitor: '/dashboard/exhibitor', admin: '/dashboard/admin' };

export default function RegisterPage() {
  const { register, confirmEmail, user } = useAppState();
  const navigate = useNavigate();
  const [params] = useSearchParams();
  const confirmToken = params.get('token'); // email ke link se: /register?token=...
  const [pending, setPending] = useState(null); // { email, pollKey }
  const [confirmState, setConfirmState] = useState(confirmToken ? { loading: true } : null);
  const [form, setForm] = useState({ fullName: '', email: '', password: '', confirm: '' });
  const [errors, setErrors] = useState({});
  const [formError, setFormError] = useState('');
  const [loading, setLoading] = useState(false);

  const set = (k) => (e) => setForm((f) => ({ ...f, [k]: e.target.value }));

  useEffect(() => {
    if (!confirmToken) return;
    confirmEmail(confirmToken).then((res) => setConfirmState({ loading: false, ...res }));
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [confirmToken]);

  if (confirmToken) {
    return (
      <AuthStage caption="Your pass to every hall." visual={<PassCard name="" email="" role="attendee" />}>
        <div className="auth-form">
          <div className="auth-eyebrow">Email confirmation</div>
          {confirmState?.loading ? (
            <p className="auth-lead" style={{ display: 'flex', gap: '0.6rem', alignItems: 'center' }}>
              <Loader2 className="animate-spin w-4 h-4" /> Confirming your email…
            </p>
          ) : confirmState?.ok ? (
            <>
              <h1 className="auth-title"><CheckCircle2 className="inline w-7 h-7" /> Email <em>confirmed</em></h1>
              <p className="auth-lead">{confirmState.message || 'Your email is confirmed.'} You can sign in now.</p>
              <Link to={user ? '/events' : '/signin'} className="auth-btn" style={{ display: 'inline-flex', textDecoration: 'none' }}>
                {user ? 'Go to events' : 'Sign in'} <ArrowRight className="arrow" />
              </Link>
            </>
          ) : (
            <>
              <h1 className="auth-title">Link <em>not valid</em></h1>
              <div className="auth-error" role="alert"><AlertCircle className="w-4 h-4 mt-0.5 shrink-0" /><span>{confirmState?.message || confirmState?.error || 'This confirmation link is invalid or has expired.'}</span></div>
              <Link to="/register" className="auth-foot">Create a new account</Link>
            </>
          )}
        </div>
      </AuthStage>
    );
  }

  if (user && !pending) return <Navigate to={REDIRECT[user.role] || '/events'} replace />;

  const validate = () => {
    const n = {};
    const checks = {
      fullName: validateName(form.fullName),
      email: validateEmail(form.email),
      password: validateNewPassword(form.password),
    };
    Object.entries(checks).forEach(([k, v]) => v && (n[k] = v));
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
      register({ name: form.fullName, email: form.email, password: form.password, role: 'attendee' }),
      new Promise((r) => setTimeout(r, 500)),
    ]);
    if (!res.ok) {
      setLoading(false);
      setFormError(res.error);
      return;
    }
    setLoading(false);
    setPending({ email: res.email, pollKey: res.pollKey });
  };

  return (
    <AuthStage
      caption="Your pass to every hall."
      visual={<PassCard name={form.fullName.trim()} email={form.email.trim()} role="attendee" />}
    >
      {pending ? (
        <ConfirmWait
          email={pending.email}
          pollKey={pending.pollKey}
          onConfirmed={(profile) => navigate(REDIRECT[profile.role] || '/events', { replace: true })}
        />
      ) : (
      <form className="auth-form" onSubmit={submit} noValidate>
        <div className="auth-eyebrow">Register</div>
        <h1 className="auth-title">Create your <em>attendee</em> account</h1>
        <p className="auth-lead">Register for expos, reserve session seats and explore the live floor plan.</p>

        {formError && (
          <div className="auth-error" role="alert">
            <AlertCircle className="w-4 h-4 mt-0.5 shrink-0" />
            <span>{formError} {formError.includes('already exists') && <Link to="/signin" style={{ textDecoration: 'underline' }}>Sign in</Link>}</span>
          </div>
        )}

        <Field label="Full name" value={form.fullName} onChange={set('fullName')} error={errors.fullName} autoComplete="name" />
        <Field label="Email address" type="email" value={form.email} onChange={set('email')} error={errors.email} autoComplete="email" />
        <PasswordFields form={form} set={set} errors={errors} />

        <div style={{ height: '0.5rem' }} />
        <button type="submit" className="auth-btn" disabled={loading}>
          {loading ? <Loader2 className="animate-spin" /> : <>Create account <ArrowRight className="arrow" /></>}
        </button>

        <p className="auth-foot">Already registered? <Link to="/signin">Sign in</Link></p>
        <p className="auth-foot" style={{ marginTop: '0.6rem' }}>
          Representing a company? <Link to="/get-started?role=exhibitor">Become an exhibitor</Link>
        </p>
      </form>
      )}
    </AuthStage>
  );
}