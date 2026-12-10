// The top bar shared by the landing page and the auth screen: logo on the
// left, links and Get Started on the right, in the shared page column.
import type { MouseEvent } from 'react'
import { Link, useNavigate } from 'react-router'
import { Button, Logo } from '@cohortly/ui'
import { PILL_BUTTON } from './buttonStyle'
import './SiteHeader.css'

export const SIGN_UP = '/signup'
export const LOG_IN = '/login'
export const TEACH = `${SIGN_UP}?role=teach`
export const LEARN = `${SIGN_UP}?role=learn`

// A package Button that navigates inside the app instead of reloading the page.
export function useRouteLink(to: string) {
  const navigate = useNavigate()
  return {
    href: to,
    onClick: (event: MouseEvent) => {
      event.preventDefault()
      navigate(to)
    },
  }
}

export function SiteHeader() {
  const getStarted = useRouteLink(SIGN_UP)
  return (
    <header className="site-header page-width">
      <Link to="/" aria-label="Cohortly home"><Logo size={26} /></Link>
      <nav className="site-nav">
        <Link className="site-nav__link" to={TEACH}>For Instructors</Link>
        <Link className="site-nav__link" to={LEARN}>For Learners</Link>
        <Link className="site-nav__link" to={LOG_IN}>Log in</Link>
        <Button variant="primary" style={PILL_BUTTON} {...getStarted}>Get Started</Button>
      </nav>
    </header>
  )
}
