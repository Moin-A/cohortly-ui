import React from 'react';
import { Logo, Button, TextInput, SegmentedTabs, Icon, Tag } from '@cohortly/ui';
import './AuthPage.css';

// Replace with the cohort loaded from the invite link.
const COHORT = { title: 'Product Design Fundamentals', cohort: 'Cohort 1', price: '$49' };

const EMAIL_RE = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;

function RoleOption({ icon, title, body, selected, onSelect }) {
  return (
    <button type="button" onClick={onSelect} aria-pressed={selected}
      style={{ flex: 1, minWidth: 0, display: 'flex', flexDirection: 'column', gap: 6, textAlign: 'left', padding: 'var(--space-md)', borderRadius: 'var(--radius-md)', cursor: 'pointer', fontFamily: 'var(--font-sans)',
        background: selected ? 'var(--card-tint-teal)' : 'var(--canvas)',
        border: selected ? '2px solid var(--teal-deep)' : '1px solid var(--hairline-strong)',
        margin: selected ? 0 : 1 }}>
      <Icon name={icon} size={20} color={selected ? 'var(--teal-deep)' : 'var(--steel)'} />
      <span style={{ fontSize: 'var(--text-body-sm-size)', fontWeight: 600, color: 'var(--ink)' }}>{title}</span>
      <span style={{ fontSize: 'var(--text-caption-size)', lineHeight: 'var(--text-caption-lh)', color: 'var(--slate)' }}>{body}</span>
    </button>
  );
}

function Divider() {
  return (
    <div style={{ display: 'flex', alignItems: 'center', gap: 'var(--space-sm)', fontSize: 'var(--text-caption-size)', color: 'var(--steel)' }}>
      <span style={{ flex: 1, height: 1, background: 'var(--hairline)' }} />or<span style={{ flex: 1, height: 1, background: 'var(--hairline)' }} />
    </div>
  );
}

function InviteBanner() {
  const c = COHORT;
  return (
    <div style={{ display: 'flex', alignItems: 'center', gap: 'var(--space-sm)', padding: 'var(--space-sm) var(--space-md)', borderRadius: 'var(--radius-md)', background: 'var(--surface)', border: '1px solid var(--hairline)' }}>
      <Icon name="link" size={16} color="var(--link-blue)" />
      <div style={{ flex: 1, minWidth: 0, fontSize: 'var(--text-caption-size)', lineHeight: 'var(--text-caption-lh)', color: 'var(--charcoal)' }}>
        You're joining <b style={{ fontWeight: 600 }}>{c.title}</b> · {c.cohort}
      </div>
      <Tag tone="teal">{c.price}</Tag>
    </div>
  );
}

function AuthForm({ mode, setMode, invite }) {
  const [role, setRole] = React.useState(invite ? 'learn' : 'teach');
  const [name, setName] = React.useState('');
  const [email, setEmail] = React.useState('');
  const [password, setPassword] = React.useState('');
  const [show, setShow] = React.useState(false);
  const [touched, setTouched] = React.useState(false);
  const [busy, setBusy] = React.useState(false);
  const [done, setDone] = React.useState(false);

  React.useEffect(() => { setTouched(false); setDone(false); setBusy(false); }, [mode]);

  const signup = mode === 'Sign up';
  const forgot = mode === 'forgot';
  const errors = {
    name: signup && !name.trim() ? 'Enter your name.' : '',
    email: !EMAIL_RE.test(email) ? 'Enter a valid email address.' : '',
    password: forgot ? '' : password.length < 8 ? (signup ? 'Use at least 8 characters.' : 'Enter your password.') : '',
  };
  const valid = !errors.name && !errors.email && !errors.password;
  const err = (k) => (touched ? errors[k] : '');

  const submit = (e) => {
    e.preventDefault();
    setTouched(true);
    if (!valid) return;
    setBusy(true);
    setTimeout(() => { setBusy(false); setDone(true); }, 800);
  };

  if (done) {
    const title = forgot ? 'Check your email' : signup ? 'Confirm your email' : 'Welcome back';
    const body = forgot ? 'We sent a reset link to ' + email + '. It expires in 30 minutes.'
      : signup ? 'We sent a confirmation link to ' + email + '. Open it to ' + (role === 'teach' ? 'set up your first cohort.' : 'finish joining your cohort.')
      : invite ? 'Taking you to ' + COHORT.title + '…' : 'Taking you to your cohorts…';
    return (
      <div style={{ display: 'grid', gap: 'var(--space-lg)' }}>
        <span style={{ width: 48, height: 48, borderRadius: '50%', background: 'var(--card-tint-teal)', display: 'flex', alignItems: 'center', justifyContent: 'center' }}>
          <Icon name={forgot || signup ? 'mail-check' : 'check'} size={22} color="var(--teal-deep)" />
        </span>
        <div>
          <h1 style={{ fontSize: 'var(--text-h3-size)', lineHeight: 'var(--text-h3-lh)', fontWeight: 600 }}>{title}</h1>
          <p style={{ marginTop: 'var(--space-xs)', fontSize: 'var(--text-body-size)', lineHeight: 'var(--text-body-lh)', color: 'var(--slate)' }}>{body}</p>
        </div>
        <Button variant="secondary" onClick={() => { setDone(false); setMode('Log in'); }} style={{ justifySelf: 'start' }}>Back to log in</Button>
      </div>
    );
  }

  return (
    <form onSubmit={submit} noValidate style={{ display: 'grid', gap: 'var(--space-lg)' }}>
      {forgot ? (
        <div>
          <Button variant="ghost" icon="arrow-left" type="button" onClick={() => setMode('Log in')} style={{ marginLeft: -12 }}>Back</Button>
          <h1 style={{ marginTop: 'var(--space-sm)', fontSize: 'var(--text-h3-size)', lineHeight: 'var(--text-h3-lh)', fontWeight: 600 }}>Reset your password</h1>
          <p style={{ marginTop: 'var(--space-xs)', fontSize: 'var(--text-body-sm-size)', color: 'var(--slate)' }}>Enter the email you signed up with and we'll send you a link.</p>
        </div>
      ) : (
        <div>
          <h1 style={{ fontSize: 'var(--text-h3-size)', lineHeight: 'var(--text-h3-lh)', fontWeight: 600 }}>{signup ? 'Create your account' : 'Log in to Cohortly'}</h1>
          <p style={{ marginTop: 'var(--space-xs)', fontSize: 'var(--text-body-sm-size)', color: 'var(--slate)' }}>
            {signup ? 'Free for your first cohort of up to 10 learners.' : 'Welcome back. Pick up where you left off.'}
          </p>
        </div>
      )}

      {!forgot && <SegmentedTabs tabs={['Log in', 'Sign up']} value={mode} onChange={setMode} />}

      {invite && !forgot && <InviteBanner />}

      {signup && !invite && (
        <div>
          <div style={{ fontSize: 'var(--text-body-sm-size)', fontWeight: 500, color: 'var(--charcoal)', marginBottom: 'var(--space-xs)' }}>I want to</div>
          <div style={{ display: 'flex', gap: 'var(--space-sm)' }}>
            <RoleOption icon="presentation" title="Teach" body="Schedule cohorts and share invite links." selected={role === 'teach'} onSelect={() => setRole('teach')} />
            <RoleOption icon="graduation-cap" title="Learn" body="Join a cohort I've been invited to." selected={role === 'learn'} onSelect={() => setRole('learn')} />
          </div>
        </div>
      )}

      {!forgot && (
        <>
          <Button variant="secondary" type="button" icon="mail" style={{ width: '100%' }}>Continue with Google</Button>
          <Divider />
        </>
      )}

      {signup && <TextInput label="Full name" placeholder="Priya Raman" value={name} onChange={(e) => setName(e.target.value)} error={err('name')} autoComplete="name" />}
      <TextInput label="Email" type="email" placeholder="you@example.com" value={email} onChange={(e) => setEmail(e.target.value)} error={err('email')} autoComplete="email" />

      {!forgot && (
        <div style={{ position: 'relative' }}>
          <TextInput label="Password" type={show ? 'text' : 'password'} placeholder={signup ? 'At least 8 characters' : ''}
            value={password} onChange={(e) => setPassword(e.target.value)} error={err('password')}
            hint={signup && !err('password') ? 'At least 8 characters.' : undefined}
            autoComplete={signup ? 'new-password' : 'current-password'} />
          <button type="button" onClick={() => setShow((s) => !s)} aria-label={show ? 'Hide password' : 'Show password'}
            style={{ position: 'absolute', right: 10, top: 34, width: 32, height: 32, display: 'flex', alignItems: 'center', justifyContent: 'center', background: 'none', border: 0, cursor: 'pointer', color: 'var(--steel)' }}>
            <Icon name={show ? 'eye-off' : 'eye'} size={18} />
          </button>
          {!signup && (
            <div style={{ display: 'flex', justifyContent: 'flex-end', marginTop: 'var(--space-xs)' }}>
              <Button variant="link" type="button" onClick={() => setMode('forgot')}>Forgot password?</Button>
            </div>
          )}
        </div>
      )}

      <Button variant="primary" size="lg" type="submit" disabled={busy} style={{ width: '100%' }}>
        {busy ? 'One moment…' : forgot ? 'Send reset link' : signup ? (invite ? 'Create account and join' : role === 'teach' ? 'Create account' : 'Create account') : (invite ? 'Log in and join' : 'Log in')}
      </Button>

      {signup && (
        <p style={{ fontSize: 'var(--text-caption-size)', lineHeight: 'var(--text-caption-lh)', color: 'var(--steel)' }}>
          By creating an account you agree to the <a href="#">Terms</a> and <a href="#">Privacy Policy</a>.
        </p>
      )}
    </form>
  );
}

function BrandPanel({ invite }) {
  const points = invite
    ? ['Every session time in one schedule', 'Chat open while you learn', 'Recordings in the cohort afterwards']
    : ['Schedule cohorts with times, topics and pricing', 'Share one paid invite link per cohort', 'Teach live with chat alongside'];
  return (
    <div style={{ position: 'relative', height: '100%', background: 'var(--brand-navy)', color: 'var(--on-dark)', padding: 'var(--space-xxxl)', display: 'flex', flexDirection: 'column', gap: 'var(--space-xxl)', overflow: 'hidden' }}>
      <div style={{ fontSize: 'var(--text-body-sm-size)', letterSpacing: '2px', textTransform: 'uppercase', fontWeight: 600, color: 'var(--teal)' }}>Teach · Learn · Grow</div>
      <h2 style={{ fontSize: 'var(--text-h1-size)', lineHeight: 'var(--text-h1-lh)', letterSpacing: 'var(--text-h1-ls)', fontWeight: 600, color: 'var(--on-dark)', maxWidth: 440 }}>
        Live cohorts, made simple<span style={{ color: 'var(--teal)' }}>.</span>
      </h2>
      <div style={{ flex: 1, minHeight: 220, position: 'relative' }}>
        {/* Replace with your illustration: <img src={illustration} alt="" style={{ width: '100%', height: '100%', objectFit: 'contain' }} /> */}
        <div style={{ position: 'absolute', inset: 0, borderRadius: 16, background: 'var(--brand-navy-mid)' }} />
      </div>
      <ul style={{ listStyle: 'none', margin: 0, padding: 0, display: 'grid', gap: 'var(--space-sm)' }}>
        {points.map((p) => (
          <li key={p} style={{ display: 'flex', alignItems: 'center', gap: 'var(--space-sm)', fontSize: 'var(--text-body-size)', color: 'var(--on-dark)' }}>
            <span style={{ width: 22, height: 22, borderRadius: '50%', background: 'var(--teal)', display: 'flex', alignItems: 'center', justifyContent: 'center', flex: '0 0 auto' }}>
              <Icon name="check" size={13} color="var(--ink)" />
            </span>{p}
          </li>
        ))}
      </ul>
    </div>
  );
}

function AuthScreen({ initialMode = 'Log in', invite = false }) {
  const [mode, setMode] = React.useState(initialMode);
  React.useEffect(() => setMode(initialMode), [initialMode]);
  return (
    <div className="auth-grid" style={{ display: 'grid', minHeight: '100vh', background: 'var(--canvas)' }}>
      <div style={{ display: 'flex', flexDirection: 'column', padding: 'var(--space-xxl) var(--space-xxxl)' }}>
        <Logo size={24} />
        <div style={{ flex: 1, display: 'flex', alignItems: 'center', justifyContent: 'center', padding: 'var(--space-xxl) 0' }}>
          <div style={{ width: '100%', maxWidth: 400 }}>
            <AuthForm mode={mode} setMode={setMode} invite={invite} />
          </div>
        </div>
        <div style={{ display: 'flex', gap: 'var(--space-lg)', fontSize: 'var(--text-caption-size)', color: 'var(--steel)' }}>
          <span>© 2026 Cohortly</span><a href="#" style={{ color: 'var(--steel)' }}>Help</a><a href="#" style={{ color: 'var(--steel)' }}>Privacy</a>
        </div>
      </div>
      <div className="auth-panel" style={{ padding: 'var(--space-md)' }}>
        <div style={{ height: '100%', borderRadius: 'var(--radius-xxl)', overflow: 'hidden' }}><BrandPanel invite={invite} /></div>
      </div>
    </div>
  );
}

export { AuthScreen };
export default AuthScreen;
