import { useEffect, useMemo, useState } from 'react'
import { BrowserRouter, Navigate, Route, Routes, useNavigate, useSearchParams } from 'react-router'
import { Provider } from 'urql'
import { Button, Logo } from '@cohortly/ui'
import { api, BaseApi, type User } from './api'
import { BackendStatus } from './components/BackendStatus'
import { Profile } from './components/Profile'
import { createGraphqlClient } from './graphql/client'
import { useCohortChannel, type CohortEvent } from './hooks/useCohortChannel'
import { AuthScreen, type AuthMode, type Role } from './pages/AuthPage'
import { LandingPage } from './pages/LandingPage'
import './App.css'

// Where signing in lands.
const HOME_PATH = '/'

// Example of useCohortChannel until there's a cohort page: open /?cohort=<id>
// while signed in as that cohort's teacher or an enrolled student, and the
// events Rails broadcasts to it (CohortChannel) appear here as they arrive.
function CohortLiveEvents() {
  const [params] = useSearchParams()
  const cohortId = Number(params.get('cohort')) || null
  const [events, setEvents] = useState<CohortEvent[]>([])

  useCohortChannel(cohortId, (event) => setEvents((previous) => [...previous, event]))

  if (cohortId === null) return null
  return (
    <section>
      <h2>Cohort {cohortId}: live events</h2>
      {events.length === 0 ? (
        <p>Listening… nothing yet.</p>
      ) : (
        <ul>
          {events.map((event, index) => (
            <li key={index}>
              {event.type} (live session {event.live_session_id})
            </li>
          ))}
        </ul>
      )}
    </section>
  )
}

function Home({ onSignOut }: { onSignOut: () => void }) {
  return (
    <main className="app page-width">
      <header className="app-header">
        <Logo size={24} />
        <BackendStatus />
        <Button variant="secondary" size="sm" onClick={onSignOut} style={{ marginLeft: 'auto' }}>
          Sign out
        </Button>
      </header>
      <Profile />
      <CohortLiveEvents />
    </main>
  )
}

function AuthRoute({ mode, invite = false, onSignedIn }: { mode: AuthMode; invite?: boolean; onSignedIn: (user: User) => void }) {
  const navigate = useNavigate()
  // ?role=teach|learn, from the landing page's "Start teaching" / "Join a cohort".
  const [params] = useSearchParams()
  const role = params.get('role')
  return (
    <AuthScreen
      key={mode}
      initialMode={mode}
      initialRole={role === 'teach' || role === 'learn' ? (role as Role) : undefined}
      invite={invite}
      onSignedIn={(user) => {
        onSignedIn(user)
        navigate(HOME_PATH, { replace: true })
      }}
    />
  )
}

function AppRoutes() {
  // undefined: still checking the refresh cookie; null: signed out.
  const [user, setUser] = useState<User | null | undefined>(undefined)
  const graphqlClient = useMemo(() => (user ? createGraphqlClient() : null), [user?.id]) // eslint-disable-line react-hooks/exhaustive-deps

  useEffect(() => {
    api.auth.restore().then(setUser)
    return BaseApi.onSignedOut(() => setUser(null))
  }, [])

  async function signOut() {
    await api.auth.signOut()
    setUser(null)
  }

  if (user === undefined) return null

  const signedIn = <Navigate to={HOME_PATH} replace />
  return (
    <Routes>
      <Route path="/login" element={user ? signedIn : <AuthRoute mode="Log in" onSignedIn={setUser} />} />
      <Route path="/signup" element={user ? signedIn : <AuthRoute mode="Sign up" onSignedIn={setUser} />} />
      {/* TODO: load the cohort by its code once cohorts exist, and join it after signing up. */}
      <Route path="/invite/:code" element={user ? signedIn : <AuthRoute mode="Sign up" invite onSignedIn={setUser} />} />
      <Route
        path={HOME_PATH}
        element={
          user && graphqlClient ? (
            <Provider value={graphqlClient}>
              <Home onSignOut={signOut} />
            </Provider>
          ) : (
            <LandingPage />
          )
        }
      />
      <Route path="*" element={<Navigate to={HOME_PATH} replace />} />
    </Routes>
  )
}

export default function App() {
  return (
    <BrowserRouter>
      <AppRoutes />
    </BrowserRouter>
  )
}
