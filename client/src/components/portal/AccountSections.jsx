import { Camera, Trash2 } from 'lucide-react';
import { useEffect, useState } from 'react';
import { useAppState } from '../../context/AppStateContext';
import { readImageFile } from '../../utils/image';
import Avatar from '../common/Avatar';
import { Note, ProfileSection, useFieldStyles } from './ProfileKit';

const EMPTY_PW = { current: '', next: '', confirm: '' };

/** Admin aur Exhibitor dono ke liye: photo, personal info (naam, email, phone) aur password. */
export default function AccountSections() {
  const { user, updateProfile, updatePhoto, changePassword } = useAppState();
  const { labelCls, inputCls, btnCls } = useFieldStyles();
  const [info, setInfo] = useState({ name: '', email: '', phone: '' });
  const [pw, setPw] = useState(EMPTY_PW);
  const [photoMsg, setPhotoMsg] = useState(null);
  const [infoMsg, setInfoMsg] = useState(null);
  const [pwMsg, setPwMsg] = useState(null);
  const [busy, setBusy] = useState(''); // 'photo' | 'info' | 'pw'

  useEffect(() => {
    setInfo({ name: user?.name || '', email: user?.email || '', phone: user?.phone || '' });
  }, [user?.name, user?.email, user?.phone]);

  if (!user) return null;

  const set = (key) => (e) => setInfo((p) => ({ ...p, [key]: e.target.value }));

  const choosePhoto = async (e) => {
    const input = e.target;
    const file = input.files?.[0];
    input.value = ''; // same file dobara chunne par bhi change chale
    if (!file) return;
    setPhotoMsg(null);
    setBusy('photo');
    const img = await readImageFile(file, { maxSide: 320, maxMB: 5 });
    const res = img.ok ? await updatePhoto(img.dataUrl) : img;
    setBusy('');
    setPhotoMsg(res.ok ? { ok: true, text: 'Profile photo updated.' } : { ok: false, text: res.error });
  };

  const removePhoto = async () => {
    const res = await updatePhoto('');
    setPhotoMsg(res.ok ? { ok: true, text: 'Profile photo removed.' } : { ok: false, text: res.error });
  };

  const saveInfo = async (e) => {
    e.preventDefault();
    setInfoMsg(null);
    setBusy('info');
    const res = await updateProfile(info);
    setBusy('');
    setInfoMsg(res.ok ? { ok: true, text: 'Personal info saved.' } : { ok: false, text: res.error });
  };

  const savePassword = async (e) => {
    e.preventDefault();
    setPwMsg(null);
    if (pw.next !== pw.confirm) return setPwMsg({ ok: false, text: 'New passwords do not match.' });
    setBusy('pw');
    const res = await changePassword({ current: pw.current, next: pw.next });
    setBusy('');
    if (res.ok) setPw(EMPTY_PW);
    return setPwMsg(res.ok ? { ok: true, text: 'Password changed. Use it next time you sign in.' } : { ok: false, text: res.error });
  };

  return (
    <>
      <ProfileSection title="Profile photo" hint="JPG, PNG or WEBP, up to 5 MB. Shown in the navbar and with your exhibitions.">
        <Note msg={photoMsg} />
        <div className="flex flex-wrap items-center gap-5">
          <Avatar name={user.name} photo={user.photo} className="h-20 w-20 text-xl" />
          <label className={`inline-flex items-center gap-2 focus-within:ring-2 ${btnCls}`}>
            <Camera className="h-4 w-4" /> {busy === 'photo' ? 'Uploading...' : user.photo ? 'Change photo' : 'Add photo'}
            <input id="pf-photo" type="file" accept="image/jpeg,image/png,image/webp" onChange={choosePhoto} className="sr-only" />
          </label>
          {user.photo && (
            <button type="button" onClick={removePhoto} className="inline-flex items-center gap-1.5 text-xs text-zinc-400 hover:text-white cursor-pointer">
              <Trash2 className="h-3.5 w-3.5" /> Remove photo
            </button>
          )}
        </div>
      </ProfileSection>

      <ProfileSection title="Personal information" hint="Your name, sign-in email and phone number.">
        <form onSubmit={saveInfo} noValidate>
          <Note msg={infoMsg} />
          <div className="grid gap-5 md:grid-cols-2">
            <div>
              <label className={labelCls} htmlFor="pf-name">Full name</label>
              <input id="pf-name" autoComplete="name" value={info.name} onChange={set('name')} className={inputCls} />
            </div>
            <div>
              <label className={labelCls} htmlFor="pf-email">Email address</label>
              <input id="pf-email" type="email" autoComplete="email" value={info.email} onChange={set('email')} className={inputCls} />
            </div>
            <div className="md:col-span-2">
              <label className={labelCls} htmlFor="pf-phone">Phone number</label>
              <input id="pf-phone" type="tel" autoComplete="tel" maxLength={20} value={info.phone} onChange={set('phone')} placeholder="+92 300 1234567" className={inputCls} />
            </div>
          </div>
          <div className="mt-6 flex justify-end">
            <button type="submit" disabled={busy === 'info'} className={btnCls}>
              {busy === 'info' ? 'Saving...' : 'Save changes'}
            </button>
          </div>
        </form>
      </ProfileSection>

      <ProfileSection title="Password" hint="8 to 72 characters with at least one letter and one number.">
        <form onSubmit={savePassword} noValidate>
          <Note msg={pwMsg} />
          <div className="grid gap-5 md:grid-cols-2">
            {[
              ['current', 'Current password', 'current-password', 'md:col-span-2'],
              ['next', 'New password', 'new-password', ''],
              ['confirm', 'Confirm new password', 'new-password', ''],
            ].map(([key, label, auto, span]) => (
              <div key={key} className={span}>
                <label className={labelCls} htmlFor={`pf-pw-${key}`}>{label}</label>
                <input
                  id={`pf-pw-${key}`}
                  type="password"
                  autoComplete={auto}
                  maxLength={72}
                  value={pw[key]}
                  onChange={(e) => setPw((p) => ({ ...p, [key]: e.target.value }))}
                  className={inputCls}
                />
              </div>
            ))}
          </div>
          <div className="mt-6 flex justify-end">
            <button type="submit" disabled={busy === 'pw'} className={btnCls}>
              {busy === 'pw' ? 'Updating...' : 'Update password'}
            </button>
          </div>
        </form>
      </ProfileSection>
    </>
  );
}