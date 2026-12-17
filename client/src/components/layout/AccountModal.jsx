import { AlertCircle, Check, Loader2, X } from 'lucide-react';
import { useEffect, useState } from 'react';
import { createPortal } from 'react-dom';
import { useAppState } from '../../context/AppStateContext';
import { useTheme } from '../../context/ThemeContext';
import { readImageFile } from '../../utils/image';
import Field from '../auth/Field';
import Avatar from '../common/Avatar';

/** Edit name + email, or change password. Works for attendee, exhibitor and organizer accounts. */
export default function AccountModal({ open, initialTab = 'profile', onClose }) {
  const { user, updateProfile, updatePhoto, changePassword } = useAppState();
  const { themeId } = useTheme();
  const [tab, setTab] = useState(initialTab);
  const [profile, setProfile] = useState({ name: '', email: '', phone: '' });
  const [pw, setPw] = useState({ current: '', next: '', confirm: '' });
  const [msg, setMsg] = useState(null); // { ok, text }
  const [busy, setBusy] = useState(false);

  useEffect(() => {
    if (!open || !user) return;
    setTab(initialTab);
    setProfile({ name: user.name, email: user.email, phone: user.phone || '' });
    setPw({ current: '', next: '', confirm: '' });
    setMsg(null);
  }, [open, initialTab]); // eslint-disable-line react-hooks/exhaustive-deps

  useEffect(() => {
    if (!open) return undefined;
    const onKey = (e) => e.key === 'Escape' && onClose();
    window.addEventListener('keydown', onKey);
    document.body.style.overflow = 'hidden';
    return () => {
      window.removeEventListener('keydown', onKey);
      document.body.style.overflow = '';
    };
  }, [open, onClose]);

  if (!open || !user) return null;

  const saveProfile = async (e) => {
    e.preventDefault();
    setBusy(true);
    setMsg(null);
    const res = await updateProfile(profile);
    setBusy(false);
    setMsg(res.ok ? { ok: true, text: 'Profile updated.' } : { ok: false, text: res.error });
  };

  const choosePhoto = async (e) => {
    const input = e.target;
    const file = input.files?.[0];
    input.value = '';
    if (!file) return;
    setMsg(null);
    const img = await readImageFile(file, { maxSide: 320, maxMB: 5 });
    const res = img.ok ? await updatePhoto(img.dataUrl) : img;
    setMsg(res.ok ? { ok: true, text: 'Photo updated.' } : { ok: false, text: res.error });
  };

  const savePassword = async (e) => {
    e.preventDefault();
    setMsg(null);
    if (pw.next !== pw.confirm) return setMsg({ ok: false, text: 'New passwords do not match.' });
    setBusy(true);
    const res = await changePassword({ current: pw.current, next: pw.next });
    setBusy(false);
    if (res.ok) {
      setPw({ current: '', next: '', confirm: '' });
      return setMsg({ ok: true, text: 'Password changed. Use it next time you sign in.' });
    }
    return setMsg({ ok: false, text: res.error });
  };

  const Banner = () =>
    msg ? (
      msg.ok ? (
        <div className="auth-ok" role="status"><Check className="inline w-4 h-4 mr-1.5 -mt-0.5" />{msg.text}</div>
      ) : (
        <div className="auth-error" role="alert"><AlertCircle className="w-4 h-4 mt-0.5 shrink-0" /><span>{msg.text}</span></div>
      )
    ) : null;

  return createPortal(
    <div className="acct-back" data-atheme={themeId} onMouseDown={(e) => e.target === e.currentTarget && onClose()}>
      <div className="acct" role="dialog" aria-modal="true" aria-label="Account settings">
        <div className="acct-head">
          <h2>Account</h2>
          <button type="button" className="acct-x" onClick={onClose} aria-label="Close"><X className="w-4 h-4" /></button>
        </div>

        <div className="acct-tabs">
          <span
            className="acct-pill"
            style={{ left: tab === 'profile' ? '0.3rem' : 'calc(50% + 0.15rem)', width: 'calc(50% - 0.45rem)', transition: 'left .3s cubic-bezier(.3,.8,.2,1)' }}
          />
          <button type="button" className={tab === 'profile' ? 'on' : ''} onClick={() => { setTab('profile'); setMsg(null); }}>Profile</button>
          <button type="button" className={tab === 'password' ? 'on' : ''} onClick={() => { setTab('password'); setMsg(null); }}>Password</button>
        </div>

        <div className="acct-body">
          <Banner />
          {tab === 'profile' ? (
            <form onSubmit={saveProfile} noValidate>
              <div className="mb-4 flex items-center gap-4">
                <Avatar name={user.name} photo={user.photo} className="h-16 w-16 text-lg" />
                <label className="cursor-pointer rounded-full border border-white/20 px-4 py-2 text-xs font-semibold focus-within:ring-2">
                  {user.photo ? 'Change photo' : 'Add photo'}
                  <input type="file" accept="image/jpeg,image/png,image/webp" onChange={choosePhoto} className="sr-only" />
                </label>
              </div>
              <Field label="Full name" value={profile.name} onChange={(e) => setProfile((p) => ({ ...p, name: e.target.value }))} autoComplete="name" />
              <Field label="Email address" type="email" value={profile.email} onChange={(e) => setProfile((p) => ({ ...p, email: e.target.value }))} autoComplete="email" hint="You will use this email to sign in." />
              <Field label="Phone number" type="tel" value={profile.phone} onChange={(e) => setProfile((p) => ({ ...p, phone: e.target.value }))} autoComplete="tel" />
              <button type="submit" className="auth-btn" disabled={busy}>
                {busy ? <Loader2 className="animate-spin" /> : 'Save changes'}
              </button>
            </form>
          ) : (
            <form onSubmit={savePassword} noValidate>
              <Field label="Current password" type="password" value={pw.current} onChange={(e) => setPw((p) => ({ ...p, current: e.target.value }))} autoComplete="current-password" />
              <Field label="New password" type="password" value={pw.next} onChange={(e) => setPw((p) => ({ ...p, next: e.target.value }))} autoComplete="new-password" hint="8+ characters with a letter and a number." />
              <Field label="Confirm new password" type="password" value={pw.confirm} onChange={(e) => setPw((p) => ({ ...p, confirm: e.target.value }))} autoComplete="new-password" />
              <button type="submit" className="auth-btn" disabled={busy}>
                {busy ? <Loader2 className="animate-spin" /> : 'Update password'}
              </button>
            </form>
          )}
        </div>
      </div>
    </div>,
    document.body
  );
}