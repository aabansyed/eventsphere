import { Loader2, MailCheck } from 'lucide-react';
import { useEffect, useRef, useState } from 'react';
import { useAppState } from '../../context/AppStateContext';

/**
 * Register ke baad: "email check karo" screen.
 * Har 3 second backend se poochta hai ke email confirm hui ya nahi; hote hi user login ho jata hai.
 * (Agar backend mein SKIP_EMAIL=true hai to pehli hi check par confirm milta hai.)
 */
export default function ConfirmWait({ email, pollKey, onConfirmed, onFailed }) {
  const { waitForConfirmation } = useAppState();
  const [error, setError] = useState('');
  const doneRef = useRef(false);

  useEffect(() => {
    doneRef.current = false; // React StrictMode effect ko do baar chalata hai, isliye har baar reset
    let timer;
    const tick = async () => {
      const res = await waitForConfirmation(email, pollKey);
      if (doneRef.current) return;
      if (!res.ok) {
        setError(res.error);
        onFailed?.(res.error);
        return;
      }
      if (!res.pending) {
        doneRef.current = true;
        onConfirmed(res.profile);
        return;
      }
      timer = setTimeout(tick, 3000);
    };
    tick();
    return () => {
      doneRef.current = true;
      clearTimeout(timer);
    };
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [email, pollKey]);

  return (
    <div className="auth-form">
      <div className="auth-eyebrow">Almost there</div>
      <h1 className="auth-title">Check your <em>inbox</em></h1>
      <p className="auth-lead">
        We sent a confirmation link to <strong>{email}</strong>. Open it to finish creating your account. Keep this page open and you will be signed in automatically.
      </p>
      {error ? (
        <div className="auth-error" role="alert"><span>{error}</span></div>
      ) : (
        <div className="auth-lead" style={{ display: 'flex', alignItems: 'center', gap: '0.6rem' }}>
          <Loader2 className="animate-spin w-4 h-4" /> Waiting for confirmation…
        </div>
      )}
      <MailCheck className="w-8 h-8" style={{ opacity: 0.5, marginTop: '1rem' }} />
    </div>
  );
}
