import { useState, type FormEvent } from 'react'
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
    <form className="profile" onSubmit={submit}>
      <h2>Sign in</h2>
      <input type="email" value={email} onChange={(e) => setEmail(e.target.value)} placeholder="Email" required />
      <input type="password" value={password} onChange={(e) => setPassword(e.target.value)} placeholder="Password" required />
      {error && <p role="alert">{error}</p>}
      <button type="submit">Sign in</button>
    </form>
  )
}
