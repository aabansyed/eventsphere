import { AlertCircle, ArrowRight, Loader2 } from 'lucide-react';
import { useState } from 'react';
import { Link, Navigate, useNavigate } from 'react-router-dom';
import AuthStage from '../../components/auth/AuthStage';
import Field from '../../components/auth/Field';
import PassCard from '../../components/auth/PassCard';
import PasswordFields from '../../components/auth/PasswordFields';
import { useAppState } from '../../context/AppStateContext';
import { validateEmail, validateName, validateNewPassword } from '../../utils/validation';

const REDIRECT = { attendee: '/events', exhibitor: '/dashboard/exhibitor', admin: '/dashboard/admin' };

export default function RegisterPage() {
  const { register, user } = useAppState();
  const navigate = useNavigate();
  const [form, setForm] = useState({ fullName: '', email: '', password: '', confirm: '' });
  const [errors, setErrors] = useState({});
  const [formError, setFormError] = useState('');
  const [loading, setLoading] = useState(false);

  const set = (k) => (e) => setForm((f) => ({ ...f, [k]: e.target.value }));

  if (user) return <Navigate to={REDIRECT[user.role] || '/events'} replace />;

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
    navigate('/events', { replace: true });
  };

  return (
    <AuthStage
      caption="Your pass to every hall."
      visual={<PassCard name={form.fullName.trim()} email={form.email.trim()} role="attendee" />}
    >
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
    </AuthStage>
  );
}