import { AlertCircle, ArrowRight, Loader2, Store, Ticket } from 'lucide-react';
import { useState } from 'react';
import { Link, Navigate, useNavigate, useSearchParams } from 'react-router-dom';
import AuthStage from '../../components/auth/AuthStage';
import ConfirmWait from '../../components/auth/ConfirmWait';
import Field from '../../components/auth/Field';
import FileField from '../../components/auth/FileField';
import PassCard from '../../components/auth/PassCard';
import PasswordFields from '../../components/auth/PasswordFields';
import { useAppState } from '../../context/AppStateContext';
import { EXHIBITION_CATEGORIES } from '../../data/mockData';
import { rateLimit, validateEmail, validateName, validateNewPassword, validateText, validateWebsite, waitText } from '../../utils/validation';

const REDIRECT = { attendee: '/events', exhibitor: '/dashboard/exhibitor', admin: '/dashboard/admin' };
const OTHER = '__other__';
const MAX_DOC_BYTES = 4 * 1024 * 1024; // saari files mila kar
const DOC_TYPES = ['application/pdf', 'image/jpeg', 'image/png', 'application/vnd.openxmlformats-officedocument.wordprocessingml.document'];

// Organizer accounts are never created here. An admin assigns that role from the organizer portal.
const CHOICES = [
  { id: 'attendee', title: 'Attendee', icon: Ticket, to: '/register', text: 'Register for expos and workshops, bookmark sessions and explore the live floor plan.' },
  { id: 'exhibitor', title: 'Exhibitor', icon: Store, to: '/get-started?role=exhibitor', text: 'Apply for booth space, show your products and manage your booth team.' },
];

export default function GetStartedPage() {
  const [params] = useSearchParams();
  const { user } = useAppState();
  const wantsExhibitor = params.get('role') === 'exhibitor';

  // Login attendee bhi yahan se "Become an exhibitor" request bhej sakta hai
  if (user && !(user.role === 'attendee' && wantsExhibitor)) return <Navigate to={REDIRECT[user.role] || '/events'} replace />;
  // Email invite: pehle apne account se sign in karo
  if (!user && wantsExhibitor && params.get('invite')) return <Navigate to="/signin?next=invite" replace />;
  return wantsExhibitor ? <ExhibitorSignup /> : <RoleChooser />;
}

/** /get-started: pick attendee or exhibitor. */
function RoleChooser() {
  const [hover, setHover] = useState('attendee');
  return (
    <AuthStage caption="Two ways in. One pass." visual={<PassCard role={hover} />}>
      <div className="auth-form">
        <div className="auth-eyebrow">Get started</div>
        <h1 className="auth-title">Who are you <em>joining as?</em></h1>
        <p className="auth-lead">Pick the option that fits you. It only takes a minute.</p>
        <div className="gs-types">
          {CHOICES.map((c) => {
            const Icon = c.icon;
            return (
              <Link
                key={c.id}
                to={c.to}
                className="gs-type"
                onMouseEnter={() => setHover(c.id)}
                onFocus={() => setHover(c.id)}
              >
                <span className="ic"><Icon className="w-5 h-5" /></span>
                <span>
                  <h3>{c.title}</h3>
                  <p>{c.text}</p>
                </span>
              </Link>
            );
          })}
        </div>
        <p className="auth-foot">Already registered? <Link to="/signin">Sign in</Link></p>
      </div>
    </AuthStage>
  );
}

/** /get-started?role=exhibitor: company sign-up with registration document. */
function ExhibitorSignup() {
  const { user, register, submitExhibitorRequest, myExhibitorRequest, expos } = useAppState();
  const navigate = useNavigate();
  const [pending, setPending] = useState(null); // email confirm ka intezar
  const [sent, setSent] = useState(false);

  const [form, setForm] = useState({
    fullName: '', email: '', organization: '', website: '', country: '', city: '',
    category: EXHIBITION_CATEGORIES[0].name, otherCategory: '',
    expoId: expos[0]?.id || OTHER, otherExpo: '',
    password: '', confirm: '',
  });
  const [docs, setDocs] = useState([]);
  const [errors, setErrors] = useState({});
  const [formError, setFormError] = useState('');
  const [loading, setLoading] = useState(false);

  const set = (k) => (e) => setForm((f) => ({ ...f, [k]: e.target.value }));

  const pickDoc = (e) => {
    const picked = Array.from(e.target.files || []);
    e.target.value = '';
    setDocs((prev) => [...prev.filter((p) => !picked.some((f) => f.name === p.name)), ...picked]);
    setErrors((prev) => ({ ...prev, doc: undefined }));
  };

  const validate = () => {
    const n = {};
    const checks = {
      fullName: user ? '' : validateName(form.fullName),
      email: user ? '' : validateEmail(form.email),
      organization: validateText(form.organization, { label: 'Company name', min: 2 }),
      website: validateWebsite(form.website),
      country: validateName(form.country, 'Country'),
      city: validateName(form.city, 'City'),
      otherCategory: form.category === OTHER ? validateText(form.otherCategory, { label: 'Industry', min: 2 }) : '',
      otherExpo: form.expoId === OTHER ? validateText(form.otherExpo, { label: 'Expo name', min: 3 }) : '',
      password: user ? '' : validateNewPassword(form.password),
    };
    Object.entries(checks).forEach(([k, v]) => v && (n[k] = v));
    if (!docs.length) n.doc = 'Upload your company registration document.';
    else if (docs.length > 5) n.doc = 'You can upload up to 5 files.';
    else if (docs.some((d) => !DOC_TYPES.includes(d.type) && !/\.docx$/i.test(d.name))) n.doc = 'Use PDF, DOCX, JPG or PNG files.';
    else if (docs.reduce((sum, d) => sum + d.size, 0) > MAX_DOC_BYTES) n.doc = 'Files are too large. Maximum total size is 4 MB.';
    if (!user && form.confirm !== form.password) n.confirm = 'Passwords do not match.';
    setErrors(n);
    return Object.keys(n).length === 0;
  };

  const buildFormData = () => {
    const knownExpo = expos.find((x) => x.id === form.expoId);
    const fd = new FormData();
    fd.append('companyname', form.organization.trim());
    fd.append('companydescription', '');
    fd.append('website', form.website.trim());
    fd.append('country', form.country.trim());
    fd.append('city', form.city.trim());
    fd.append('category', form.category === OTHER ? form.otherCategory.trim() : form.category);
    fd.append('expoInterest', knownExpo ? knownExpo.title : form.otherExpo.trim());
    docs.forEach((d) => fd.append('document', d));
    return fd;
  };

  // Account ban chuka / login hai: ab company request admin ko bhejo
  const sendRequest = async () => {
    const res = await submitExhibitorRequest(buildFormData());
    setLoading(false);
    if (!res.ok) {
      setPending(null);
      setFormError(res.error);
      return;
    }
    if (res.approved) {
      window.location.assign('/dashboard/exhibitor'); // naya role load karne ke liye
      return;
    }
    setSent(true);
  };

  const submit = async (e) => {
    e.preventDefault();
    setFormError('');
    if (!validate()) return;
    const limit = rateLimit('exhibitor-signup', 3, 10 * 60 * 1000);
    if (!limit.ok) {
      setFormError(`Too many attempts. Please try again in ${waitText(limit.retryInSec)}.`);
      return;
    }
    setLoading(true);
    if (user) {
      await sendRequest();
      return;
    }
    const [res] = await Promise.all([
      register({ name: form.fullName, email: form.email, password: form.password }),
      new Promise((r) => setTimeout(r, 500)),
    ]);
    if (!res.ok) {
      setLoading(false);
      setFormError(res.error);
      return;
    }
    setPending({ email: res.email, pollKey: res.pollKey });
  };

  return (
    <AuthStage
      caption="Your booth starts here."
      visual={<PassCard name={form.fullName.trim()} email={form.email.trim()} role="exhibitor" company={form.organization.trim()} />}
    >
      {sent || (user && myExhibitorRequest && myExhibitorRequest.status === 'pending') ? (
        <div className="auth-form">
          <div className="auth-eyebrow">Request received</div>
          <h1 className="auth-title">Waiting for <em>approval</em></h1>
          <p className="auth-lead">
            Your exhibitor request{myExhibitorRequest ? ` for ${myExhibitorRequest.companyName}` : ''} is with the organizer.
            Once it is approved you can open the exhibitor portal and register your exhibitions.
          </p>
          <button type="button" className="auth-btn" onClick={() => navigate('/events', { replace: true })}>
            Browse events <ArrowRight className="arrow" />
          </button>
        </div>
      ) : pending ? (
        <ConfirmWait
          email={pending.email}
          pollKey={pending.pollKey}
          onConfirmed={() => {
            setLoading(true);
            sendRequest();
          }}
          onFailed={(msg) => {
            setPending(null);
            setLoading(false);
            setFormError(msg);
          }}
        />
      ) : (
      <form className="auth-form" onSubmit={submit} noValidate>
        <div className="auth-eyebrow">Become an exhibitor</div>
        <h1 className="auth-title">{user ? <>Apply as an <em>exhibitor</em></> : <>Create your <em>exhibitor</em> account</>}</h1>
        <p className="auth-lead">Tell us about your company. The organizer reviews your details before a booth is confirmed.</p>

        {formError && (
          <div className="auth-error" role="alert">
            <AlertCircle className="w-4 h-4 mt-0.5 shrink-0" />
            <span>{formError} {formError.includes('already exists') && <Link to="/signin" style={{ textDecoration: 'underline' }}>Sign in</Link>}</span>
          </div>
        )}

        {!user && (
          <>
            <Field label="Full name" value={form.fullName} onChange={set('fullName')} error={errors.fullName} autoComplete="name" />
            <Field label="Email address" type="email" value={form.email} onChange={set('email')} error={errors.email} autoComplete="email" />
          </>
        )}
        <Field label="Company name" value={form.organization} onChange={set('organization')} error={errors.organization} autoComplete="organization" />
        <Field label="Company website (optional)" value={form.website} onChange={set('website')} error={errors.website} autoComplete="url" />

        <div className="gs-two">
          <Field label="Country" value={form.country} onChange={set('country')} error={errors.country} autoComplete="country-name" />
          <Field label="City" value={form.city} onChange={set('city')} error={errors.city} autoComplete="address-level2" />
        </div>

        <Field as="select" label="Industry" value={form.category} onChange={set('category')}>
          {EXHIBITION_CATEGORIES.map((c) => <option key={c.name} value={c.name}>{c.name}</option>)}
          <option value={OTHER}>Other</option>
        </Field>
        {form.category === OTHER && (
          <Field label="Your industry" value={form.otherCategory} onChange={set('otherCategory')} error={errors.otherCategory} />
        )}

        <Field as="select" label="Target expo" value={form.expoId} onChange={set('expoId')}>
          {expos.map((x) => <option key={x.id} value={x.id}>{x.title}</option>)}
          <option value={OTHER}>Other</option>
        </Field>
        {form.expoId === OTHER && (
          <Field label="Expo you want to join" value={form.otherExpo} onChange={set('otherExpo')} error={errors.otherExpo} />
        )}

        <FileField
          label="Company registration documents"
          hint="PDF, DOCX, JPG or PNG. Up to 5 files, 4 MB total"
          accept=".pdf,.docx,.jpg,.jpeg,.png"
          multiple
          file={docs}
          onChange={pickDoc}
          error={errors.doc}
        />
        {docs.length > 0 && (
          <button type="button" onClick={() => setDocs([])} style={{ fontSize: 12, textDecoration: 'underline' }}>Remove all files</button>
        )}

        {!user && <PasswordFields form={form} set={set} errors={errors} />}

        <div style={{ height: '0.5rem' }} />
        <button type="submit" className="auth-btn" disabled={loading}>
          {loading ? <Loader2 className="animate-spin" /> : <>{user ? 'Send request' : 'Create account'} <ArrowRight className="arrow" /></>}
        </button>

        {!user && <p className="auth-foot">Already registered? <Link to="/signin">Sign in</Link></p>}
      </form>
      )}
    </AuthStage>
  );
}