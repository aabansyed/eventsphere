import { AlertCircle, ArrowRight, CheckCircle2, Loader2 } from 'lucide-react';
import { useEffect, useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import AuthStage from '../../components/auth/AuthStage';
import Field from '../../components/auth/Field';
import PassCard from '../../components/auth/PassCard';
import { forgotApi } from '../../services/api';

/**
 * Forgot password: 3 steps
 *  1. email -> backend 6 digit OTP email karta hai (5 minute valid)
 *  2. OTP daalo -> reset token milta hai (10 minute valid)
 *  3. naya password (8 se 72 characters)
 */
export default function ForgotPasswordPage() {
  const navigate = useNavigate();
  const [step, setStep] = useState(1);
  const [email, setEmail] = useState('');
  const [code, setCode] = useState('');
  const [resetToken, setResetToken] = useState('');
  const [password, setPassword] = useState('');
  const [confirm, setConfirm] = useState('');
  const [error, setError] = useState('');
  const [info, setInfo] = useState('');
  const [loading, setLoading] = useState(false);
  const [cooldown, setCooldown] = useState(0);

  // "Resend code" ke liye 30 second ka intezar
  useEffect(() => {
    if (cooldown <= 0) return undefined;
    const t = setTimeout(() => setCooldown((c) => c - 1), 1000);
    return () => clearTimeout(t);
  }, [cooldown]);

  // Backend galti par bhi HTTP 200 + { message } bhejta hai, isliye message se pehchante hain
  const run = async (fn) => {
    setError('');
    setInfo('');
    setLoading(true);
    try {
      await fn();
    } catch (e) {
      setError(e.message);
    } finally {
      setLoading(false);
    }
  };

  const sendCode = (e) => {
    e?.preventDefault();
    if (!/^\S+@\S+\.\S+$/.test(email.trim())) return setError('Enter a valid email address.');
    return run(async () => {
      await forgotApi.request(email.trim());
      setStep(2);
      setCooldown(30);
      setInfo('If this email is registered, a 6-digit code has been sent. It is valid for 5 minutes.');
    });
  };

  const verify = (e) => {
    e.preventDefault();
    if (!/^\d{6}$/.test(code.trim())) return setError('Enter the 6-digit code from your email.');
    return run(async () => {
      const res = await forgotApi.verify(email.trim(), code.trim());
      if (!res.resetToken) return setError(res.message || 'That code did not work.');
      setResetToken(res.resetToken);
      setStep(3);
    });
  };

  const reset = (e) => {
    e.preventDefault();
    if (password.length < 8 || password.length > 72) return setError('Password must be 8 to 72 characters.');
    if (password !== confirm) return setError('Passwords do not match.');
    return run(async () => {
      const res = await forgotApi.reset(resetToken, password, confirm);
      if (!/updated successfully/i.test(res.message || '')) {
        if (/expired|already used/i.test(res.message || '')) {
          setStep(1);
          setCode('');
        }
        return setError(res.message || 'Could not update the password.');
      }
      setStep(4);
    });
  };

  return (
    <AuthStage caption="Back in, in a minute." visual={<PassCard name="" email={email.trim()} role="attendee" />}>
      <div className="auth-form">
        <div className="auth-eyebrow">Forgot password</div>

        {step === 4 ? (
          <>
            <h1 className="auth-title"><CheckCircle2 className="inline w-7 h-7" /> Password <em>updated</em></h1>
            <p className="auth-lead">You can now sign in with your new password.</p>
            <button type="button" className="auth-btn" onClick={() => navigate('/signin', { replace: true })}>
              Go to sign in <ArrowRight className="arrow" />
            </button>
          </>
        ) : (
          <form onSubmit={step === 1 ? sendCode : step === 2 ? verify : reset} noValidate>
            <h1 className="auth-title">
              {step === 1 && <>Reset your <em>password</em></>}
              {step === 2 && <>Enter the <em>code</em></>}
              {step === 3 && <>Choose a <em>new password</em></>}
            </h1>
            <p className="auth-lead">
              {step === 1 && 'Enter the email you registered with. We will send you a 6-digit code.'}
              {step === 2 && <>We sent a code to <strong>{email.trim()}</strong>.</>}
              {step === 3 && 'Use 8 to 72 characters.'}
            </p>

            {info && !error && <p className="auth-lead" style={{ opacity: 0.8 }}>{info}</p>}
            {error && (
              <div className="auth-error" role="alert">
                <AlertCircle className="w-4 h-4 mt-0.5 shrink-0" />
                <span>{error}</span>
              </div>
            )}

            {step === 1 && <Field label="Email address" type="email" value={email} onChange={(e) => setEmail(e.target.value)} autoComplete="email" />}
            {step === 2 && (
              <Field label="6-digit code" value={code} onChange={(e) => setCode(e.target.value.replace(/\D/g, '').slice(0, 6))} autoComplete="one-time-code" inputMode="numeric" />
            )}
            {step === 3 && (
              <>
                <Field label="New password" type="password" value={password} onChange={(e) => setPassword(e.target.value)} autoComplete="new-password" />
                <Field label="Confirm new password" type="password" value={confirm} onChange={(e) => setConfirm(e.target.value)} autoComplete="new-password" />
              </>
            )}

            <div style={{ height: '0.6rem' }} />
            <button type="submit" className="auth-btn" disabled={loading}>
              {loading ? <Loader2 className="animate-spin" /> : <>{step === 1 ? 'Send code' : step === 2 ? 'Verify code' : 'Update password'} <ArrowRight className="arrow" /></>}
            </button>

            {step === 2 && (
              <p className="auth-foot">
                Did not get it?{' '}
                <button type="button" disabled={cooldown > 0 || loading} onClick={sendCode} style={{ textDecoration: 'underline', background: 'none', border: 0, color: 'inherit', cursor: 'pointer', opacity: cooldown > 0 ? 0.5 : 1 }}>
                  {cooldown > 0 ? `Resend in ${cooldown}s` : 'Resend code'}
                </button>
              </p>
            )}
            <p className="auth-foot"><Link to="/signin">Back to sign in</Link></p>
          </form>
        )}
      </div>
    </AuthStage>
  );
}
