// Landing page for signed-out visitors at /. Every call to action opens the
// auth screen; "Start teaching" and "Join a cohort" preselect the role.
import type { MouseEvent } from 'react'
import { Link, useNavigate } from 'react-router'
import { Button, Icon, Logo } from '@cohortly/ui'
import heroArt from '../assets/illustrations/landing-hero.webp'
import './LandingPage.css'

const SIGN_UP = '/signup'
const LOG_IN = '/login'
const TEACH = `${SIGN_UP}?role=teach`
const LEARN = `${SIGN_UP}?role=learn`

const FEATURES = [
  { icon: 'calendar', tint: 'var(--card-tint-mint)', color: 'var(--teal-deep)', title: 'Schedule cohorts', body: 'Set times, topics and pricing for your sessions.' },
  { icon: 'link', tint: 'var(--card-tint-sky)', color: 'var(--blue)', title: 'Paid invite links', body: 'Control access and monetise your expertise.' },
  { icon: 'message-square-more', tint: 'var(--card-tint-lavender)', color: 'var(--brand-purple)', title: 'In-session chat', body: 'Keep the conversation going in real time.' },
  { icon: 'shield-check', tint: 'var(--card-tint-mint)', color: 'var(--brand-green)', title: 'Isolated orgs', body: 'Your data stays private and separate from other instructors.' },
]

// A package Button that navigates inside the app instead of reloading the page.
function useRouteLink(to: string) {
  const navigate = useNavigate()
  return {
    href: to,
    onClick: (event: MouseEvent) => {
      event.preventDefault()
      navigate(to)
    },
  }
}

function LandingHeader() {
  const getStarted = useRouteLink(SIGN_UP)
  return (
    <header className="landing-header page-width">
      <Link to="/" aria-label="Cohortly home"><Logo size={32} /></Link>
      <nav className="landing-nav">
        <Link className="landing-nav__link" to={TEACH}>For Instructors</Link>
        <Link className="landing-nav__link" to={LEARN}>For Learners</Link>
        <Link className="landing-nav__link" to={LOG_IN}>Log in</Link>
        <Button variant="primary" {...getStarted}>Get Started</Button>
      </nav>
    </header>
  )
}

function Hero() {
  const teach = useRouteLink(TEACH)
  const learn = useRouteLink(LEARN)
  return (
    <section className="landing-hero page-width">
      <div className="landing-hero__copy">
        <p className="landing-hero__eyebrow">Teach <span aria-hidden="true">·</span> Learn <span aria-hidden="true">·</span> Grow</p>
        <h1 className="landing-hero__title">
          Live cohorts, made simple<span className="landing-hero__dot">.</span>
        </h1>
        <p className="landing-hero__lead">
          Cohortly is a cohort-based learning platform where instructors run scheduled live sessions and
          learners join with a paid invite link.
        </p>
        <div className="landing-hero__actions">
          <Button variant="primary" size="lg" icon="arrow-right" iconPosition="right" {...teach}>Start teaching</Button>
          <Button variant="secondary" size="lg" {...learn}>Join a cohort</Button>
        </div>
      </div>
      <img className="landing-hero__art" src={heroArt} width={910} height={690}
        alt="An instructor running a live session while a learner chats, with the cohort schedule, an invite link and a paid enrolment" />
    </section>
  )
}

function Features() {
  return (
    <section className="landing-features" aria-label="Features">
      <div className="landing-features__grid page-width">
        {FEATURES.map((f) => (
          <div key={f.title} className="landing-feature">
            <span className="landing-feature__icon" style={{ background: f.tint }}>
              <Icon name={f.icon} size={26} color={f.color} />
            </span>
            <h2 className="landing-feature__title">{f.title}</h2>
            <p className="landing-feature__body">{f.body}</p>
          </div>
        ))}
      </div>
    </section>
  )
}

export function LandingPage() {
  return (
    <div className="landing">
      <LandingHeader />
      <main>
        <Hero />
        <Features />
      </main>
    </div>
  )
}
