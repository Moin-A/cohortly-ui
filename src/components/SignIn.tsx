import { useState, type FormEvent } from 'react'
import { Button, TextInput } from '@cohortly/ui'
import { api, ApiError, type User } from '../api'

// Minimal sign-in form, until the real sign-in and sign-up screens exist.
export function SignIn({ onSignedIn }: { onSignedIn: (user: User) => void }) {
  const [email, setEmail] = useState('')
  const [password, setPassword] = useState('')
  const [error, setError] = useState<string | null>(null)

  async function submit(event: FormEvent) {
    event.preventDefault()
    try {
      onSignedIn(await api.auth.signIn(email, password))
    } catch (e) {
      setError(e instanceof ApiError ? e.message : 'Could not sign in.')
    }
  }

  return (
    <form className="panel" onSubmit={submit}>
      <h2>Sign in</h2>
      <TextInput label="Email" type="email" autoComplete="email" required value={email} onChange={(e) => setEmail(e.target.value)} />
      <TextInput
        label="Password"
        type="password"
        autoComplete="current-password"
        required
        value={password}
        onChange={(e) => setPassword(e.target.value)}
        error={error ?? undefined}
      />
      <Button type="submit">Sign in</Button>
    </form>
  )
}
