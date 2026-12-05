import { useEffect, useMemo, useState } from 'react'
import { Button } from '@cohortly/ui'
import { Provider } from 'urql'
import { api, BaseApi, type User } from './api'
import { BackendLogo } from './components/BackendLogo'
import { Profile } from './components/Profile'
import { SignIn } from './components/SignIn'
import { createGraphqlClient } from './graphql/client'
import './App.css'

function App() {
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

  return (
    <main className="app">
      <header className="app-header">
        <BackendLogo />
        <h1>Cohortly</h1>
        {user && (
          <Button variant="secondary" size="sm" onClick={signOut}>
            Sign out
          </Button>
        )}
      </header>
      {user === null && <SignIn onSignedIn={setUser} />}
      {graphqlClient && (
        <Provider value={graphqlClient}>
          <Profile />
        </Provider>
      )}
    </main>
  )
}

export default App
