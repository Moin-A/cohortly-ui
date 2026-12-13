import { useEffect, useMemo, useState } from 'react'
import { BrowserRouter, Navigate, Outlet, Route, Routes, useNavigate, useSearchParams } from 'react-router'
import { Provider } from 'urql'
import { api, BaseApi, type User } from './api'
import { AppShell } from './components/AppShell'
import { createGraphqlClient } from './graphql/client'
import { AuthScreen, type AuthMode, type Role } from './pages/AuthPage'
import { CohortsPage } from './pages/CohortsPage'
import { DashboardPage } from './pages/DashboardPage'
import { LandingPage } from './pages/LandingPage'
import './App.css'

// Where signing in lands.
const HOME_PATH = '/'

// The signed-in pages, inside the app frame (sidebar and top bar).
function SignedIn({ user, onSignOut }: { user: User; onSignOut: () => void }) {
  return (
    <AppShell user={user} onSignOut={onSignOut}>
      <Outlet />
    </AppShell>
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
      {user && graphqlClient ? (
        <Route element={<Provider value={graphqlClient}><SignedIn user={user} onSignOut={signOut} /></Provider>}>
          <Route path={HOME_PATH} element={<DashboardPage user={user} />} />
          <Route path="/cohorts/:cohortId?" element={<CohortsPage />} />
        </Route>
      ) : (
        <Route path={HOME_PATH} element={<LandingPage />} />
      )}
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
