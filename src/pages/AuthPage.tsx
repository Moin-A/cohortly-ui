// Log in / sign up screen: the pitch and illustration on the left, the form
// on the right (from the "Ocean Mint" mockup), wired to the Rails API
// (api.auth). Until the backend has them, there's no Google sign-in, no
// password reset and no email confirmation (sign-up signs you in). The
// "Joining as" choice makes the account a Teacher or a Student. The invite
// banner only shows when there's a real cohort to describe.
import { useId, useState, type FormEvent, type ReactNode } from 'react'
import { Button, Icon, Tag, TextInput } from '@cohortly/ui'
import { PILL_BUTTON } from '../components/buttonStyle'
import { SiteHeader } from '../components/SiteHeader'
import { api, ApiError, type SignUpRole, type User } from '../api'
import heroArt from '../assets/illustrations/cohort-hero.webp'
import welcomeArt from '../assets/illustrations/community.svg'
import './AuthPage.css'

export type AuthMode = 'Log in' | 'Sign up'
export type Role = SignUpRole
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

// One line, as tall as a field, to keep the sign-up form short.
function RoleOption({ icon, title, selected, onSelect }: {
  icon: string
  title: string
  selected: boolean
  onSelect: () => void
}) {
  return (
    <button type="button" onClick={onSelect} aria-pressed={selected}
      style={{ flex: 1, minWidth: 0, height: 'var(--control-height)', boxSizing: 'border-box', display: 'flex', alignItems: 'center', justifyContent: 'center', gap: 'var(--space-xs)', padding: '0 var(--space-md)', borderRadius: 'var(--radius-md)', cursor: 'pointer',
        background: selected ? 'var(--card-tint-teal)' : 'var(--canvas)',
        border: selected ? '2px solid var(--teal-deep)' : '1px solid var(--hairline-strong)',
        margin: selected ? 0 : 1 }}>
      <Icon name={icon} size={18} color={selected ? 'var(--teal-deep)' : 'var(--steel)'} />
      <span style={{ fontSize: 'var(--text-body-sm-size)', fontWeight: 'var(--weight-semibold)', color: 'var(--ink)' }}>{title}</span>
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

const AUTH_MODES: AuthMode[] = ['Log in', 'Sign up']
const TAB_LABEL: Record<AuthMode, string> = { 'Log in': 'Sign in', 'Sign up': 'Sign up' }

function AuthTabs({ mode, onChange }: { mode: AuthMode; onChange: (mode: AuthMode) => void }) {
  return (
    <div className="auth-tabs" role="tablist">
      {AUTH_MODES.map((m) => (
        <button key={m} type="button" role="tab" aria-selected={m === mode} className="auth-tabs__tab" onClick={() => onChange(m)}>
          {TAB_LABEL[m]}
        </button>
      ))}
    </div>
  )
}

// Our own label above a label-less TextInput, with an optional icon inside it
// and an optional control (the show-password button) at its right edge.
function FormField({ label, icon, trailing, children }: {
  label: string
  icon?: string
  trailing?: ReactNode
  children: (inputProps: { id: string; className: string }) => ReactNode
}) {
  const id = useId()
  const className = [icon && 'auth-field__input--icon', trailing && 'auth-field__input--toggle'].filter(Boolean).join(' ')
  return (
    <div>
      <label className="auth-field__label" htmlFor={id}>{label}</label>
      <div className="auth-field__control">
        {children({ id, className })}
        {icon && <span className="auth-field__icon"><Icon name={icon} size={18} /></span>}
        {trailing}
      </div>
    </div>
  )
}

function AuthForm({ mode, setMode, initialRole, invite, cohort, onSignedIn }: {
  mode: AuthMode
  initialRole?: Role
  setMode: (mode: AuthMode) => void
  invite: boolean
  cohort?: InviteCohort
  onSignedIn: (user: User) => void
}) {
  const [role, setRole] = useState<Role>(initialRole ?? (invite ? 'learn' : 'teach'))
  const [name, setName] = useState('')
  const [email, setEmail] = useState('')
  const [password, setPassword] = useState('')
  const [show, setShow] = useState(false)
  const [touched, setTouched] = useState(false)
  const [busy, setBusy] = useState(false)
  const [serverErrors, setServerErrors] = useState<FieldErrors>({})

  function switchMode(next: AuthMode) {
    setTouched(false)
    setBusy(false)
    setServerErrors({})
    setMode(next)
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
  // Shown together under the form (TextInput still turns the field red).
  const messages = (['name', 'email', 'password'] as Field[])
    .filter((f) => signup || f !== 'name')
    .map((f) => err(f))
    .filter(Boolean) as string[]

  async function submit(event: FormEvent) {
    event.preventDefault()
    setTouched(true)
    setServerErrors({})
    if (!valid) return
    setBusy(true)
    try {
      const user = signup
        ? await api.auth.signUp({ name: name.trim(), role, email, password, passwordConfirmation: password })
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
    <form className="auth-form" onSubmit={submit} noValidate>
      <AuthTabs mode={mode} onChange={switchMode} />

      <h1 className="auth-title">{signup ? 'Create an account' : 'Welcome back'}</h1>
      <p className="auth-subtitle">
        {signup ? 'Get started with Cohortly.' : 'Sign in to your Cohortly account.'}
      </p>

      <div className="auth-form__fields">
        {invite && cohort && <InviteBanner cohort={cohort} />}

        {/* Both modes' extra content share one spot, so it's always as tall as
            the sign-up fields and switching modes doesn't move anything. */}
        <div className="auth-swap">
          <div className="auth-swap__pane" data-active={signup} inert={!signup} aria-hidden={!signup}>
            {!invite && (
              <div>
                <div className="auth-field__label">Joining as</div>
                <div style={{ display: 'flex', gap: 'var(--space-sm)' }}>
                  <RoleOption icon="presentation" title="Teacher" selected={role === 'teach'} onSelect={() => setRole('teach')} />
                  <RoleOption icon="graduation-cap" title="Student" selected={role === 'learn'} onSelect={() => setRole('learn')} />
                </div>
              </div>
            )}
            <FormField label="Full name" icon="user">
              {(input) => <TextInput {...input} placeholder="Enter your full name" value={name} onChange={(e) => setName(e.target.value)} error={err('name')} autoComplete={signup ? 'name' : 'off'} />}
            </FormField>
          </div>

          <div className="auth-swap__pane auth-swap__pane--fill" data-active={!signup} inert={signup} aria-hidden={signup}>
            <div className="auth-welcome">
              <img className="auth-welcome__art" src={welcomeArt} width={160} height={160} alt="" />
              <div>
                <div className="auth-welcome__title">Your cohorts are waiting.</div>
                <p className="auth-welcome__body">Pick up where you left off.</p>
              </div>
            </div>
          </div>
        </div>

        <FormField label="Email" icon="mail">
          {(input) => <TextInput {...input} type="email" placeholder="you@example.com" value={email} onChange={(e) => setEmail(e.target.value)} error={err('email')} autoComplete="email" />}
        </FormField>

        <FormField
          label="Password"
          icon="lock"
          trailing={
            <button type="button" className="auth-field__toggle" onClick={() => setShow((s) => !s)} aria-label={show ? 'Hide password' : 'Show password'}>
              <Icon name={show ? 'eye-off' : 'eye'} size={18} />
            </button>
          }
        >
          {(input) => (
            <TextInput {...input} type={show ? 'text' : 'password'} placeholder={signup ? `At least ${MIN_PASSWORD_LENGTH} characters` : 'Enter password'}
              value={password} onChange={(e) => setPassword(e.target.value)} error={err('password')}
              autoComplete={signup ? 'new-password' : 'current-password'} />
          )}
        </FormField>

        <Button variant="primary" type="submit" disabled={busy}
          style={{ ...PILL_BUTTON, width: '100%', height: 'var(--control-height)', ...(busy ? {} : { background: 'var(--teal-deep)', borderColor: 'var(--teal-deep)' }) }}>
          {busy ? 'One moment…' : signup ? (invite ? 'Create account and join' : 'Create account') : invite ? 'Sign in and join' : 'Sign in'}
        </Button>

        <p className="auth-terms">
          By continuing, you agree to our <a href="#">Terms of Use</a> and <a href="#">Privacy Policy</a>.
        </p>
      </div>

      {/* Hangs below the form, outside the layout, so errors appearing
          don't make the centred form move. */}
      <ul className="auth-errors" role="alert">
        {messages.map((m) => (
          <li key={m}><Icon name="circle-x" size={14} />{m}</li>
        ))}
      </ul>
    </form>
  )
}

function AuthHero() {
  return (
    <section className="auth-hero">
      <h2 className="auth-hero__title">Run and grow cohort‑based courses</h2>
      <p className="auth-hero__lead">
        Schedule sessions, take paid enrolments and learn together with in-session chat — all in one place.
      </p>
      <img className="auth-hero__art" src={heroArt} width={798} height={594} alt="A live cohort session with chat and a paid enrolment" />
    </section>
  )
}

export function AuthScreen({ initialMode = 'Log in', initialRole, invite = false, cohort, onSignedIn }: {
  initialMode?: AuthMode
  initialRole?: Role
  invite?: boolean
  cohort?: InviteCohort
  onSignedIn: (user: User) => void
}) {
  // Starts from the route (/login or /signup); the router remounts this when the route changes.
  const [mode, setMode] = useState<AuthMode>(initialMode)
  return (
    <div className="auth-page">
      <SiteHeader />
      <div className="auth-page__columns page-width">
        <AuthHero />
        <main className="auth-main">
          <div className="auth-main__inner">
            <AuthForm mode={mode} setMode={setMode} initialRole={initialRole} invite={invite} cohort={cohort} onSignedIn={onSignedIn} />
          </div>
        </main>
      </div>
    </div>
  )
}
