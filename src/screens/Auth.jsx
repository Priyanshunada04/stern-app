import { useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { ArrowLeft, CheckCircle2, Eye, EyeOff } from 'lucide-react';
import { StatusBar } from '../components/ui.jsx';
import { useStore, useToast } from '../store.jsx';

const EMAIL_RE = /^[^\s@]+@[^\s@]+\.[^\s@]{2,}$/;

function AuthShell({ children }) {
  return (
    <div className="screen auth">
      <StatusBar light />
      <div className="auth-hero">
        <div className="auth-logo">STERN</div>
        <h1>Live closer, connect better</h1>
        <h2>One place to find your place and people</h2>
        <p>
          Housing near campus or work,
          <br />
          plus compatible roommates you can trust.
        </p>
      </div>
      <div className="auth-card">{children}</div>
    </div>
  );
}

function Field({ label, type = 'text', value, onChange, error, autoComplete, placeholder, half }) {
  const [show, setShow] = useState(false);
  const isPw = type === 'password';
  const id = `f-${label.replace(/\s+/g, '-').toLowerCase()}`;
  return (
    <label className={`auth-field ${half ? 'half' : ''}`} htmlFor={id}>
      <span className="auth-label">{label}</span>
      <span className={`auth-input ${error ? 'has-error' : ''}`}>
        <input
          id={id}
          type={isPw && !show ? 'password' : isPw ? 'text' : type}
          value={value}
          onChange={(e) => onChange(e.target.value)}
          autoComplete={autoComplete}
          placeholder={placeholder}
          aria-invalid={!!error}
        />
        {isPw && (
          <button type="button" className="pw-eye" onClick={() => setShow(!show)} aria-label={show ? 'Hide password' : 'Show password'}>
            {show ? <EyeOff size={18} /> : <Eye size={18} />}
          </button>
        )}
      </span>
      {error && <span className="field-error">{error}</span>}
    </label>
  );
}

export function SignIn() {
  const { state, update } = useStore();
  const toast = useToast();
  const navigate = useNavigate();
  const [email, setEmail] = useState(state.account?.email || '');
  const [pw, setPw] = useState('');
  const [errors, setErrors] = useState({});
  const [busy, setBusy] = useState(false);

  const submit = (e) => {
    e.preventDefault();
    const er = {};
    if (!EMAIL_RE.test(email.trim())) er.email = 'Enter a valid email address';
    if (pw.length < 6) er.pw = 'Password must be at least 6 characters';
    setErrors(er);
    if (Object.keys(er).length) return;
    setBusy(true);
    setTimeout(() => {
      const known = state.account && state.account.email.toLowerCase() === email.trim().toLowerCase();
      const name = email.split('@')[0].split(/[._]/)[0];
      update((s) => ({
        ...s,
        signedIn: true,
        account: known ? s.account : { firstName: cap(name), lastName: '', email: email.trim() },
        onboarded: known ? s.onboarded : s.onboarded,
      }));
      toast(`Welcome back${known && state.account.firstName ? ', ' + state.account.firstName : ''}!`);
      navigate(state.onboarded ? '/home' : '/onboarding/1', { replace: true });
    }, 500);
  };

  return (
    <AuthShell>
      <form onSubmit={submit} noValidate>
        <div className="auth-eyebrow">Welcome back</div>
        <h3 className="auth-title">Sign in to Stern</h3>
        <p className="auth-sub">Continue your housing and roommate search</p>
        <Field label="Email address" type="email" value={email} onChange={setEmail} error={errors.email} autoComplete="email" placeholder="you@school.edu" />
        <Field label="Password" type="password" value={pw} onChange={setPw} error={errors.pw} autoComplete="current-password" placeholder="At least 6 characters" />
        <div className="auth-row-right">
          <Link to="/reset" className="auth-link">Forgot password?</Link>
        </div>
        <button className="btn-auth" type="submit" disabled={busy}>
          {busy ? <span className="spinner" /> : 'Sign in'}
        </button>
        <p className="auth-foot">
          New to Stern? <Link to="/signup" className="auth-link">Create an account</Link>
        </p>
        <p className="demo-hint">Demo: any email and a 6+ character password works.</p>
      </form>
    </AuthShell>
  );
}

function strength(pw) {
  let s = 0;
  if (pw.length >= 8) s++;
  if (/[A-Z]/.test(pw) && /[a-z]/.test(pw)) s++;
  if (/\d/.test(pw)) s++;
  if (/[^A-Za-z0-9]/.test(pw)) s++;
  return s;
}

export function SignUp() {
  const { update } = useStore();
  const toast = useToast();
  const navigate = useNavigate();
  const [f, setF] = useState({ first: '', last: '', email: '', pw: '' });
  const [errors, setErrors] = useState({});
  const set = (k) => (v) => setF((o) => ({ ...o, [k]: v }));
  const st = strength(f.pw);

  const submit = (e) => {
    e.preventDefault();
    const er = {};
    if (!f.first.trim()) er.first = 'Required';
    if (!f.last.trim()) er.last = 'Required';
    if (!EMAIL_RE.test(f.email.trim())) er.email = 'Enter a valid school or work email';
    if (f.pw.length < 6) er.pw = 'Use at least 6 characters';
    setErrors(er);
    if (Object.keys(er).length) return;
    update((s) => ({
      ...s,
      signedIn: true,
      onboarded: false,
      account: { firstName: f.first.trim(), lastName: f.last.trim(), email: f.email.trim() },
    }));
    toast('Account created. Let’s set up your search.');
    navigate('/onboarding/1', { replace: true });
  };

  return (
    <AuthShell>
      <form onSubmit={submit} noValidate>
        <div className="auth-eyebrow">Join Stern</div>
        <h3 className="auth-title">Create an account</h3>
        <p className="auth-sub">Start with your school or workplace account</p>
        <div className="auth-two">
          <Field half label="First name" value={f.first} onChange={set('first')} error={errors.first} autoComplete="given-name" />
          <Field half label="Last name" value={f.last} onChange={set('last')} error={errors.last} autoComplete="family-name" />
        </div>
        <Field label="Email address" type="email" value={f.email} onChange={set('email')} error={errors.email} autoComplete="email" placeholder="you@school.edu" />
        <Field label="Password" type="password" value={f.pw} onChange={set('pw')} error={errors.pw} autoComplete="new-password" placeholder="At least 6 characters" />
        {f.pw && (
          <div className="pw-strength" aria-label="Password strength">
            {[0, 1, 2, 3].map((i) => (
              <span key={i} className={i < st ? `on s${st}` : ''} />
            ))}
            <em>{['Weak', 'Weak', 'Okay', 'Good', 'Strong'][st]}</em>
          </div>
        )}
        <button className="btn-auth" type="submit">Create account</button>
        <p className="auth-foot">
          Already have an account? <Link to="/signin" className="auth-link">Sign in</Link>
        </p>
      </form>
    </AuthShell>
  );
}

export function ResetPassword() {
  const navigate = useNavigate();
  const [email, setEmail] = useState('');
  const [error, setError] = useState('');
  const [sent, setSent] = useState(false);
  const submit = (e) => {
    e.preventDefault();
    if (!EMAIL_RE.test(email.trim())) return setError('Enter the email you signed up with');
    setError('');
    setSent(true);
  };
  return (
    <AuthShell>
      <button className="auth-back" onClick={() => navigate('/signin')}>
        <ArrowLeft size={20} /> Back
      </button>
      {sent ? (
        <div className="reset-sent">
          <CheckCircle2 size={44} color="#0093cb" />
          <h3 className="auth-title">Check your inbox</h3>
          <p className="auth-sub">
            We sent a secure reset link to <strong>{email}</strong>. It expires in 30 minutes.
          </p>
          <button className="btn-auth" onClick={() => navigate('/signin')}>Back to sign in</button>
          <button className="auth-link plain" onClick={() => setSent(false)}>Use a different email</button>
        </div>
      ) : (
        <form onSubmit={submit} noValidate>
          <div className="auth-eyebrow left">Account recovery</div>
          <h3 className="auth-title left">Reset your password</h3>
          <p className="auth-sub left">We’ll send a secure link to your inbox.</p>
          <Field label="Email address" type="email" value={email} onChange={setEmail} error={error} autoComplete="email" placeholder="you@school.edu" />
          <button className="btn-auth" type="submit">Send reset link</button>
        </form>
      )}
    </AuthShell>
  );
}

const cap = (s) => (s ? s[0].toUpperCase() + s.slice(1) : '');
