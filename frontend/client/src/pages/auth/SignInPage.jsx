import { AlertCircle, ArrowRight, Loader2 } from 'lucide-react';
import { useState } from 'react';
import { Link, Navigate, useNavigate, useSearchParams } from 'react-router-dom';
import AuthStage from '../../components/auth/AuthStage';
import Field from '../../components/auth/Field';
import PassCard from '../../components/auth/PassCard';
import { useAppState } from '../../context/AppStateContext';
import { rateLimit, validateEmail, waitText } from '../../utils/validation';

const REDIRECT = { attendee: '/events', exhibitor: '/dashboard/exhibitor', admin: '/dashboard/admin' };
const niceName = (email) =>
  email.includes('@')
    ? email
        .split('@')[0]
        .split(/[._-]+/)
        .filter(Boolean)
        .map((p) => p.charAt(0).toUpperCase() + p.slice(1))
        .join(' ')
    : '';

export default function SignInPage() {
  const { login, user } = useAppState();
  const navigate = useNavigate();
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [error, setError] = useState('');
  const [errorKey, setErrorKey] = useState(0);
  const [loading, setLoading] = useState(false);

  const [params] = useSearchParams();
  const goTo = (role) =>
    role === 'attendee' && params.get('next') === 'invite' ? '/get-started?role=exhibitor' : REDIRECT[role] || '/events';

  if (user) return <Navigate to={goTo(user.role)} replace />;

  const fail = (msg) => {
    setError(msg);
    setErrorKey((k) => k + 1);
    setLoading(false);
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    if (validateEmail(email)) return fail(validateEmail(email));
    if (!password) return fail('Enter your password.');
    // Password guessing rokne ke liye: 5 minute mein 5 koshishen
    const limit = rateLimit('signin', 5, 5 * 60 * 1000);
    if (!limit.ok) return fail(`Too many attempts. Please try again in ${waitText(limit.retryInSec)}.`);
    setError('');
    setLoading(true);
    const [res] = await Promise.all([login({ email, password }), new Promise((r) => setTimeout(r, 450))]);
    if (!res.ok) return fail(res.error);
    navigate(goTo(res.profile.role), { replace: true });
    return undefined;
  };

  return (
    <AuthStage
      caption="Walk in with your name on it."
      visual={<PassCard name={niceName(email)} email={email.trim()} role="attendee" />}
    >
      <form className="auth-form" onSubmit={handleSubmit} noValidate>
        <div className="auth-eyebrow">Sign in</div>
        <h1 className="auth-title">
          Welcome <em>back.</em>
        </h1>
        <p className="auth-lead">
          Sign in to manage your passes, booths and schedule. Attendees land on the events page; exhibitors and
          organizers go straight to their portal.
        </p>

        {error && (
          <div className="auth-error" key={errorKey} role="alert">
            <AlertCircle className="w-4 h-4 mt-0.5 shrink-0" />
            <span>{error}</span>
          </div>
        )}

        <Field label="Email address" type="email" value={email} onChange={(e) => setEmail(e.target.value)} autoComplete="email" />
        <Field label="Password" type="password" value={password} onChange={(e) => setPassword(e.target.value)} autoComplete="current-password" />

        <div style={{ height: '0.6rem' }} />
        <p className="auth-foot" style={{ textAlign: 'right', marginTop: '0.4rem' }}>
          <Link to="/forgot-password">Forgot password?</Link>
        </p>

        <button type="submit" className="auth-btn" disabled={loading}>
          {loading ? <Loader2 className="animate-spin" /> : <>Sign in <ArrowRight className="arrow" /></>}
        </button>

        <p className="auth-foot">
          New to EventSphere? <Link to="/get-started">Create an account</Link>
        </p>
      </form>
    </AuthStage>
  );
}