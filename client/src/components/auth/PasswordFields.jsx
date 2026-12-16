import Field from './Field';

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

export default function PasswordFields({ form, set, errors }) {
  const sc = strength(form.password);
  return (
    <>
      <Field label="Password" type="password" value={form.password} onChange={set('password')} error={errors.password} autoComplete="new-password" />
      {form.password && (
        <div className="gs-strength" aria-live="polite">
          {[1, 2, 3, 4].map((i) => <i key={i} style={{ background: i <= sc ? COLOR[sc] : undefined }} />)}
          <span>{LABEL[sc]}</span>
        </div>
      )}
      <Field label="Confirm password" type="password" value={form.confirm} onChange={set('confirm')} error={errors.confirm} autoComplete="new-password" />
    </>
  );
}