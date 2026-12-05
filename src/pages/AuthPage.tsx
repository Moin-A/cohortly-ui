// Log in / sign up screen, from @cohortly/ui's examples/AuthPage.jsx, wired to
// the Rails API (api.auth). Differences from the example, until the backend
// has them: no Google sign-in, no password reset, no email confirmation (sign
// up signs you in), the Teach/Learn choice isn't saved (no roles yet), and the
// invite banner only shows when there's a real cohort to describe.
import { useState, type FormEvent } from 'react'
import { Button, Icon, Logo, SegmentedTabs, Tag, TextInput } from '@cohortly/ui'
import { api, ApiError, type User } from '../api'
import './AuthPage.css'

export type AuthMode = 'Log in' | 'Sign up'
type Role = 'teach' | 'learn'
type Field = 'name' | 'email' | 'password'
type FieldErrors = Partial<Record<Field, string>>

export interface InviteCohort {
  title: string
  cohort: string
  price: string
}

const EMAIL_RE = /^[^\s@]+@[^\s@]+\.[^\s@]+$/
// Sign-up rule shown to the user. Logging in only needs a password, since
// older accounts may have shorter ones.
const MIN_PASSWORD_LENGTH = 8

function RoleOption({ icon, title, body, selected, onSelect }: {
  icon: string
  title: string
  body: string
  selected: boolean
  onSelect: () => void
}) {
  return (
    <button type="button" onClick={onSelect} aria-pressed={selected}
      style={{ flex: 1, minWidth: 0, display: 'flex', flexDirection: 'column', gap: 6, textAlign: 'left', padding: 'var(--space-md)', borderRadius: 'var(--radius-md)', cursor: 'pointer',
        background: selected ? 'var(--card-tint-teal)' : 'var(--canvas)',
        border: selected ? '2px solid var(--teal-deep)' : '1px solid var(--hairline-strong)',
        margin: selected ? 0 : 1 }}>
      <Icon name={icon} size={20} color={selected ? 'var(--teal-deep)' : 'var(--steel)'} />
      <span style={{ fontSize: 'var(--text-body-sm-size)', fontWeight: 'var(--weight-semibold)', color: 'var(--ink)' }}>{title}</span>
      <span style={{ fontSize: 'var(--text-caption-size)', lineHeight: 'var(--text-caption-lh)', color: 'var(--slate)' }}>{body}</span>
    </button>
  )
}

function InviteBanner({ cohort }: { cohort: InviteCohort }) {
  return (
    <div style={{ display: 'flex', alignItems: 'center', gap: 'var(--space-sm)', padding: 'var(--space-sm) var(--space-md)', borderRadius: 'var(--radius-md)', background: 'var(--surface)', border: '1px solid var(--hairline)' }}>
      <Icon name="link" size={16} color="var(--link-blue)" />
      <div style={{ flex: 1, minWidth: 0, fontSize: 'var(--text-caption-size)', lineHeight: 'var(--text-caption-lh)', color: 'var(--charcoal)' }}>
        You're joining <b style={{ fontWeight: 'var(--weight-semibold)' }}>{cohort.title}</b> · {cohort.cohort}
      </div>
      <Tag tone="teal">{cohort.price}</Tag>
    </div>
  )
}

// Rails returns sign-up problems as { errors: { email: ["has already been taken"], ... } }.
function serverFieldErrors(error: unknown): FieldErrors | null {
  if (!(error instanceof ApiError)) return null
  const errors = (error.details as { errors?: Record<string, string[]> } | null)?.errors
  if (!errors) return null
  const label: Record<Field, string> = { name: 'Name', email: 'Email', password: 'Password' }
  const result: FieldErrors = {}
  for (const field of ['name', 'email', 'password'] as Field[]) {
    if (errors[field]?.length) result[field] = `${label[field]} ${errors[field][0]}.`
  }
  return result
}

function AuthForm({ mode, setMode, invite, cohort, onSignedIn }: {
  mode: AuthMode
  setMode: (mode: AuthMode) => void
  invite: boolean
  cohort?: InviteCohort
  onSignedIn: (user: User) => void
}) {
  const [role, setRole] = useState<Role>(invite ? 'learn' : 'teach')
  const [name, setName] = useState('')
  const [email, setEmail] = useState('')
  const [password, setPassword] = useState('')
  const [show, setShow] = useState(false)
  const [touched, setTouched] = useState(false)
  const [busy, setBusy] = useState(false)
  const [serverErrors, setServerErrors] = useState<FieldErrors>({})

  function switchMode(tab: string) {
    setTouched(false)
    setBusy(false)
    setServerErrors({})
    setMode(tab as AuthMode)
  }

  const signup = mode === 'Sign up'
  const errors: FieldErrors = {
    name: signup && !name.trim() ? 'Enter your name.' : '',
    email: !EMAIL_RE.test(email) ? 'Enter a valid email address.' : '',
    password: signup
      ? password.length < MIN_PASSWORD_LENGTH ? `Use at least ${MIN_PASSWORD_LENGTH} characters.` : ''
      : !password ? 'Enter your password.' : '',
  }
  const valid = !errors.name && !errors.email && !errors.password
  const err = (field: Field) => serverErrors[field] || (touched ? errors[field] : '') || undefined

  async function submit(event: FormEvent) {
    event.preventDefault()
    setTouched(true)
    setServerErrors({})
    if (!valid) return
    setBusy(true)
    try {
      const user = signup
        ? await api.auth.signUp({ name: name.trim(), email, password, passwordConfirmation: password })
        : await api.auth.signIn(email, password)
      onSignedIn(user)
    } catch (error) {
      setServerErrors(
        serverFieldErrors(error) ?? { password: error instanceof ApiError ? error.message : 'Something went wrong. Try again.' },
      )
      setBusy(false)
    }
  }

  return (
    <form onSubmit={submit} noValidate style={{ display: 'grid', gap: 'var(--space-lg)' }}>
      <div>
        <h1 style={{ fontSize: 'var(--text-h4-size)', lineHeight: 'var(--text-h4-lh)', fontWeight: 'var(--weight-bold)' }}>{signup ? 'Create your account' : 'Log in to Cohortly'}</h1>
        <p style={{ marginTop: 'var(--space-xs)', fontSize: 'var(--text-body-sm-size)', color: 'var(--slate)' }}>
          {signup ? 'Free for your first cohort of up to 10 learners.' : 'Welcome back. Pick up where you left off.'}
        </p>
      </div>

      <SegmentedTabs tabs={['Log in', 'Sign up']} value={mode} onChange={switchMode} />

      {invite && cohort && <InviteBanner cohort={cohort} />}

      {signup && !invite && (
        <div>
          <div style={{ fontSize: 'var(--text-body-sm-size)', fontWeight: 'var(--weight-medium)', color: 'var(--charcoal)', marginBottom: 'var(--space-xs)' }}>I want to</div>
          <div style={{ display: 'flex', gap: 'var(--space-sm)' }}>
            <RoleOption icon="presentation" title="Teach" body="Schedule cohorts and share invite links." selected={role === 'teach'} onSelect={() => setRole('teach')} />
            <RoleOption icon="graduation-cap" title="Learn" body="Join a cohort I've been invited to." selected={role === 'learn'} onSelect={() => setRole('learn')} />
          </div>
        </div>
      )}

      {signup && <TextInput label="Full name" placeholder="Priya Raman" value={name} onChange={(e) => setName(e.target.value)} error={err('name')} autoComplete="name" />}
      <TextInput label="Email" type="email" placeholder="you@example.com" value={email} onChange={(e) => setEmail(e.target.value)} error={err('email')} autoComplete="email" />

      <div style={{ position: 'relative' }}>
        <TextInput label="Password" type={show ? 'text' : 'password'} placeholder={signup ? `At least ${MIN_PASSWORD_LENGTH} characters` : ''}
          value={password} onChange={(e) => setPassword(e.target.value)} error={err('password')}
          hint={signup && !err('password') ? `At least ${MIN_PASSWORD_LENGTH} characters.` : undefined}
          autoComplete={signup ? 'new-password' : 'current-password'} />
        <button type="button" onClick={() => setShow((s) => !s)} aria-label={show ? 'Hide password' : 'Show password'}
          style={{ position: 'absolute', right: 10, top: 34, width: 32, height: 32, display: 'flex', alignItems: 'center', justifyContent: 'center', background: 'none', border: 0, cursor: 'pointer', color: 'var(--steel)' }}>
          <Icon name={show ? 'eye-off' : 'eye'} size={18} />
        </button>
      </div>

      <Button variant="primary" type="submit" disabled={busy} style={{ width: '100%', height: 'var(--control-height)' }}>
        {busy ? 'One moment…' : signup ? (invite ? 'Create account and join' : 'Create account') : invite ? 'Log in and join' : 'Log in'}
      </Button>

      {signup && (
        <p style={{ fontSize: 'var(--text-caption-size)', lineHeight: 'var(--text-caption-lh)', color: 'var(--steel)' }}>
          By creating an account you agree to the <a href="#">Terms</a> and <a href="#">Privacy Policy</a>.
        </p>
      )}
    </form>
  )
}

function BrandPanel({ invite }: { invite: boolean }) {
  const points = invite
    ? ['Every session time in one schedule', 'Chat open while you learn', 'Recordings in the cohort afterwards']
    : ['Schedule cohorts with times, topics and pricing', 'Share one paid invite link per cohort', 'Teach live with chat alongside']
  return (
    <div style={{ position: 'relative', height: '100%', background: 'var(--brand-navy)', color: 'var(--on-dark)', padding: 'var(--space-xxxl)', display: 'flex', flexDirection: 'column', gap: 'var(--space-xxl)', overflow: 'hidden' }}>
      <div style={{ fontSize: 'var(--text-micro-upper-size)', letterSpacing: 'var(--text-micro-upper-ls)', textTransform: 'uppercase', fontWeight: 'var(--weight-semibold)', color: 'var(--teal)' }}>Teach · Learn · Grow</div>
      <h2 style={{ fontSize: 'var(--text-h2-size)', lineHeight: 'var(--text-h2-lh)', letterSpacing: 'var(--text-h2-ls)', fontWeight: 'var(--weight-semibold)', color: 'var(--on-dark)', maxWidth: 440 }}>
        Live cohorts, made simple<span style={{ color: 'var(--teal)' }}>.</span>
      </h2>
      <div style={{ flex: 1, minHeight: 220, position: 'relative' }}>
        {/* Illustration goes here. */}
        <div style={{ position: 'absolute', inset: 0, borderRadius: 'var(--radius-card)', background: 'var(--brand-navy-mid)' }} />
      </div>
      <ul style={{ listStyle: 'none', margin: 0, padding: 0, display: 'grid', gap: 'var(--space-sm)' }}>
        {points.map((p) => (
          <li key={p} style={{ display: 'flex', alignItems: 'center', gap: 'var(--space-sm)', fontSize: 'var(--text-body-sm-size)', color: 'var(--on-dark)' }}>
            <span style={{ width: 22, height: 22, borderRadius: '50%', background: 'var(--teal)', display: 'flex', alignItems: 'center', justifyContent: 'center', flex: '0 0 auto' }}>
              <Icon name="check" size={13} color="var(--ink)" />
            </span>{p}
          </li>
        ))}
      </ul>
    </div>
  )
}

export function AuthScreen({ initialMode = 'Log in', invite = false, cohort, onSignedIn }: {
  initialMode?: AuthMode
  invite?: boolean
  cohort?: InviteCohort
  onSignedIn: (user: User) => void
}) {
  // Starts from the route (/login or /signup); the router remounts this when the route changes.
  const [mode, setMode] = useState<AuthMode>(initialMode)
  return (
    <div className="auth-grid" style={{ display: 'grid', minHeight: '100vh', background: 'var(--surface-page)' }}>
      <div style={{ display: 'flex', flexDirection: 'column', padding: 'var(--space-xxl) var(--space-xxxl)' }}>
        <Logo size={24} />
        <div style={{ flex: 1, display: 'flex', alignItems: 'center', justifyContent: 'center', padding: 'var(--space-xxl) 0' }}>
          <div style={{ width: '100%', maxWidth: 400 }}>
            <AuthForm mode={mode} setMode={setMode} invite={invite} cohort={cohort} onSignedIn={onSignedIn} />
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
  )
}
