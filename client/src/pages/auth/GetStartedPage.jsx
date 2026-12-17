import { AlertCircle, ArrowRight, Loader2, Store, Ticket } from 'lucide-react';
import { useState } from 'react';
import { Link, Navigate, useNavigate, useSearchParams } from 'react-router-dom';
import AuthStage from '../../components/auth/AuthStage';
import Field from '../../components/auth/Field';
import FileField from '../../components/auth/FileField';
import PassCard from '../../components/auth/PassCard';
import PasswordFields from '../../components/auth/PasswordFields';
import { useAppState } from '../../context/AppStateContext';
import { EXHIBITION_CATEGORIES } from '../../data/mockData';
import { rateLimit, validateEmail, validateName, validateNewPassword, validateText, validateWebsite, waitText } from '../../utils/validation';

const REDIRECT = { attendee: '/events', exhibitor: '/dashboard/exhibitor', admin: '/dashboard/admin' };
const OTHER = '__other__';
const MAX_DOC_BYTES = 5 * 1024 * 1024;
const DOC_TYPES = ['application/pdf', 'image/jpeg', 'image/png'];

// Organizer accounts are never created here. An admin assigns that role from the organizer portal.
const CHOICES = [
  { id: 'attendee', title: 'Attendee', icon: Ticket, to: '/register', text: 'Register for expos and workshops, bookmark sessions and explore the live floor plan.' },
  { id: 'exhibitor', title: 'Exhibitor', icon: Store, to: '/get-started?role=exhibitor', text: 'Apply for booth space, show your products and manage your booth team.' },
];

export default function GetStartedPage() {
  const [params] = useSearchParams();
  const { user } = useAppState();

  if (user) return <Navigate to={REDIRECT[user.role] || '/events'} replace />;
  return params.get('role') === 'exhibitor' ? <ExhibitorSignup /> : <RoleChooser />;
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
  const { register, submitExpoApplication, createExhibitorProfile, expos } = useAppState();
  const navigate = useNavigate();

  const [form, setForm] = useState({
    fullName: '', email: '', organization: '', website: '', country: '', city: '',
    category: EXHIBITION_CATEGORIES[0].name, otherCategory: '',
    expoId: expos[0]?.id || OTHER, otherExpo: '',
    password: '', confirm: '',
  });
  const [doc, setDoc] = useState(null);
  const [errors, setErrors] = useState({});
  const [formError, setFormError] = useState('');
  const [loading, setLoading] = useState(false);

  const set = (k) => (e) => setForm((f) => ({ ...f, [k]: e.target.value }));

  const pickDoc = (e) => {
    const file = e.target.files?.[0] || null;
    setDoc(file);
    setErrors((prev) => ({ ...prev, doc: undefined }));
  };

  const validate = () => {
    const n = {};
    const checks = {
      fullName: validateName(form.fullName),
      email: validateEmail(form.email),
      organization: validateText(form.organization, { label: 'Company name', min: 2 }),
      website: validateWebsite(form.website),
      country: validateName(form.country, 'Country'),
      city: validateName(form.city, 'City'),
      otherCategory: form.category === OTHER ? validateText(form.otherCategory, { label: 'Industry', min: 2 }) : '',
      otherExpo: form.expoId === OTHER ? validateText(form.otherExpo, { label: 'Expo name', min: 3 }) : '',
      password: validateNewPassword(form.password),
    };
    Object.entries(checks).forEach(([k, v]) => v && (n[k] = v));
    if (!doc) n.doc = 'Upload your company registration document.';
    else if (!DOC_TYPES.includes(doc.type)) n.doc = 'Use a PDF, JPG or PNG file.';
    else if (doc.size > MAX_DOC_BYTES) n.doc = 'File is too large. Maximum size is 5 MB.';
    if (form.confirm !== form.password) n.confirm = 'Passwords do not match.';
    setErrors(n);
    return Object.keys(n).length === 0;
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
    const [res] = await Promise.all([
      register({ name: form.fullName, email: form.email, password: form.password, role: 'exhibitor' }),
      new Promise((r) => setTimeout(r, 500)),
    ]);
    if (!res.ok) {
      setLoading(false);
      setFormError(res.error);
      return;
    }
    const knownExpo = expos.find((x) => x.id === form.expoId);
    const categoryName = form.category === OTHER ? form.otherCategory.trim() : form.category;
    // Signup form ki info exhibitor ke Profile page par dikhane ke liye save karo
    createExhibitorProfile(form.email.trim(), {
      companyName: form.organization.trim(),
      website: form.website.trim(),
      country: form.country.trim(),
      city: form.city.trim(),
      category: categoryName,
      logoInitials: form.organization.trim().slice(0, 2).toUpperCase(),
      documents: [{ id: `doc-${Date.now()}`, name: doc.name, type: 'Company Registration', status: 'Pending' }],
    });
    submitExpoApplication({
      companyName: form.organization.trim(),
      contactName: form.fullName.trim(),
      email: form.email.trim(),
      website: form.website.trim(),
      country: form.country.trim(),
      city: form.city.trim(),
      category: form.category === OTHER ? form.otherCategory.trim() : form.category,
      expoId: knownExpo ? knownExpo.id : OTHER,
      expoName: knownExpo ? knownExpo.title : form.otherExpo.trim(),
      preferredBooth: knownExpo ? 'A-102' : '',
      boothSize: '6x3m Corner',
      documents: [doc.name],
      notes: 'Submitted via Become an Exhibitor form.',
    });
    navigate('/dashboard/exhibitor', { replace: true });
  };

  return (
    <AuthStage
      caption="Your booth starts here."
      visual={<PassCard name={form.fullName.trim()} email={form.email.trim()} role="exhibitor" company={form.organization.trim()} />}
    >
      <form className="auth-form" onSubmit={submit} noValidate>
        <div className="auth-eyebrow">Become an exhibitor</div>
        <h1 className="auth-title">Create your <em>exhibitor</em> account</h1>
        <p className="auth-lead">Tell us about your company. The organizer reviews your details before a booth is confirmed.</p>

        {formError && (
          <div className="auth-error" role="alert">
            <AlertCircle className="w-4 h-4 mt-0.5 shrink-0" />
            <span>{formError} {formError.includes('already exists') && <Link to="/signin" style={{ textDecoration: 'underline' }}>Sign in</Link>}</span>
          </div>
        )}

        <Field label="Full name" value={form.fullName} onChange={set('fullName')} error={errors.fullName} autoComplete="name" />
        <Field label="Email address" type="email" value={form.email} onChange={set('email')} error={errors.email} autoComplete="email" />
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
          label="Company registration document"
          hint="PDF, JPG or PNG, up to 5 MB"
          accept=".pdf,.jpg,.jpeg,.png,application/pdf,image/jpeg,image/png"
          file={doc}
          onChange={pickDoc}
          error={errors.doc}
        />

        <PasswordFields form={form} set={set} errors={errors} />

        <div style={{ height: '0.5rem' }} />
        <button type="submit" className="auth-btn" disabled={loading}>
          {loading ? <Loader2 className="animate-spin" /> : <>Create account <ArrowRight className="arrow" /></>}
        </button>

        <p className="auth-foot">Already registered? <Link to="/signin">Sign in</Link></p>
      </form>
    </AuthStage>
  );
}