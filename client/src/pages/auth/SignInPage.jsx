import { AlertCircle, ArrowRight, Loader2 } from 'lucide-react';
import { useState } from 'react';
import { Link, Navigate, useNavigate } from 'react-router-dom';
import AuthStage from '../../components/auth/AuthStage';
import Field from '../../components/auth/Field';
import PassCard from '../../components/auth/PassCard';
import { useAppState } from '../../context/AppStateContext';

const REDIRECT = { attendee: '/events', exhibitor: '/dashboard/exhibitor', admin: '/dashboard/admin' };
const DEMO_PASSWORD = 'eventsphere-demo';
const DEMOS = [
  { id: 'attendee', label: 'Attendee', sub: 'Events & passes', email: 'elena.vance@enterprise.com' },
  { id: 'exhibitor', label: 'Exhibitor', sub: 'Booth hub', email: 'expo@vanguard-robotics.example.com' },
  { id: 'admin', label: 'Organizer', sub: 'Control room', email: 'admin@eventsphere.io' },
];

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

  if (user) return <Navigate to={REDIRECT[user.role] || '/events'} replace />;

  const fail = (msg) => {
    setError(msg);
    setErrorKey((k) => k + 1);
    setLoading(false);
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    if (!/^\S+@\S+\.\S+$/.test(email.trim())) return fail('Enter a valid email address.');
    if (!password) return fail('Enter your password.');
    setError('');
    setLoading(true);
    const [res] = await Promise.all([login({ email, password }), new Promise((r) => setTimeout(r, 450))]);
    if (!res.ok) return fail(res.error);
    navigate(REDIRECT[res.profile.role] || '/events', { replace: true });
    return undefined;
  };

  const demo = DEMOS.find((d) => d.email === email.trim().toLowerCase());

  return (
    <AuthStage
      caption="Walk in with your name on it."
      visual={<PassCard name={niceName(email)} email={email.trim()} role={demo?.id || 'attendee'} />}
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
        <button type="submit" className="auth-btn" disabled={loading}>
          {loading ? <Loader2 className="animate-spin" /> : <>Sign in <ArrowRight className="arrow" /></>}
        </button>

        <div className="auth-divider">Try a demo account</div>
        <div className="auth-chips">
          {DEMOS.map((d) => (
            <button
              key={d.id}
              type="button"
              onClick={() => {
                setEmail(d.email);
                setPassword(DEMO_PASSWORD);
                setError('');
              }}
            >
              {d.label}
              <small>{d.sub}</small>
            </button>
          ))}
        </div>

        <p className="auth-foot">
          New to EventSphere? <Link to="/get-started">Create an account</Link>
        </p>
      </form>
    </AuthStage>
  );
}