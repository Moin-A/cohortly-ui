import { lazy, Suspense, useEffect, useMemo, useState } from 'react'
import { BrowserRouter, Navigate, Outlet, Route, Routes, useNavigate, useSearchParams } from 'react-router'
import { Provider } from 'urql'
import { api, BaseApi, type User } from './api'
import { AppShell } from './components/AppShell'
import { createGraphqlClient } from './graphql/client'
import { AuthScreen, type AuthMode, type Role } from './pages/AuthPage'
import { CohortsPage } from './pages/CohortsPage'
import { ContentPage } from './pages/ContentPage'
import { DashboardPage } from './pages/DashboardPage'
import { GoLivePage } from './pages/GoLivePage'
import { WatchPage } from './pages/WatchPage'
import { LandingPage } from './pages/LandingPage'
import './App.css'

// Loaded when it's opened: the rich text editor is large.
const AssignmentPage = lazy(() => import('./pages/AssignmentPage').then((page) => ({ default: page.AssignmentPage })))

// So is this one: the video player is too.
const CohortContentPage = lazy(() => import('./pages/CohortContentPage').then((page) => ({ default: page.CohortContentPage })))

// Where signing in lands.
const HOME_PATH = '/'

// Where Rails sends a student who has just joined a cohort, with a one-time
// code: /welcome#token=...&cohort=12.
const WELCOME_PATH = '/welcome'

interface Start {
  user: User | null
  // Where /welcome leads.
  path?: string
}

async function signInOnLoad(): Promise<Start> {
  if (window.location.pathname !== WELCOME_PATH) return { user: await api.auth.restore() }

  const params = new URLSearchParams(window.location.hash.slice(1))
  const cohort = params.get('cohort') ?? ''
  const path = /^\d+$/.test(cohort) ? `/cohorts/${cohort}` : HOME_PATH
  try {
    return { user: await api.auth.exchange(params.get('token') ?? ''), path }
  } catch {
    // Used or expired (e.g. the back button): they may be signed in already.
    const user = await api.auth.restore()
    return { user, path: user ? path : '/login' }
  }
}

// Once per page load: the code works once, and React's strict mode runs
// effects twice in development.
let starting: Promise<Start> | undefined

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
  const [welcomeTo, setWelcomeTo] = useState(HOME_PATH)
  const graphqlClient = useMemo(() => (user ? createGraphqlClient() : null), [user?.id]) // eslint-disable-line react-hooks/exhaustive-deps

  useEffect(() => {
    starting ??= signInOnLoad()
    starting.then(({ user, path }) => {
      if (path) setWelcomeTo(path)
      setUser(user)
    })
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
      <Route path={WELCOME_PATH} element={<Navigate to={welcomeTo} replace />} />
      <Route path="/login" element={user ? signedIn : <AuthRoute mode="Log in" onSignedIn={setUser} />} />
      <Route path="/signup" element={user ? signedIn : <AuthRoute mode="Sign up" onSignedIn={setUser} />} />
      {/* TODO: load the cohort by its code once cohorts exist, and join it after signing up. */}
      <Route path="/invite/:code" element={user ? signedIn : <AuthRoute mode="Sign up" invite onSignedIn={setUser} />} />
      {user && graphqlClient ? (
        <Route element={<Provider value={graphqlClient}><SignedIn user={user} onSignOut={signOut} /></Provider>}>
          <Route path={HOME_PATH} element={<DashboardPage user={user} />} />
          <Route path="/content" element={<ContentPage />} />
          <Route path="/content/:cohortId" element={<Suspense fallback={null}><CohortContentPage /></Suspense>} />
          <Route path="/cohorts/:cohortId?" element={<CohortsPage user={user} />} />
          <Route path="/cohorts/:cohortId/assignments/:activityId" element={<Suspense fallback={null}><AssignmentPage /></Suspense>} />
          <Route path="/cohorts/:cohortId/live/:activityId" element={<GoLivePage />} />
          <Route path="/cohorts/:cohortId/live" element={user.role === 'teacher' ? <Navigate to=".." relative="path" replace /> : <WatchPage />} />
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
