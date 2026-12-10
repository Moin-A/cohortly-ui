// Landing page for signed-out visitors at /. Every call to action opens the
// auth screen; "Start teaching" and "Join a cohort" preselect the role.
import { Button, Icon } from '@cohortly/ui'
import { PILL_BUTTON } from '../components/buttonStyle'
import { LEARN, SiteHeader, TEACH, useRouteLink } from '../components/SiteHeader'
import heroArt from '../assets/illustrations/landing-hero.webp'
import './LandingPage.css'

const FEATURES = [
  { icon: 'calendar', tint: 'var(--card-tint-mint)', color: 'var(--teal-deep)', title: 'Schedule cohorts', body: 'Set times, topics and pricing for your sessions.' },
  { icon: 'link', tint: 'var(--card-tint-sky)', color: 'var(--blue)', title: 'Paid invite links', body: 'Control access and monetise your expertise.' },
  { icon: 'message-square-more', tint: 'var(--card-tint-lavender)', color: 'var(--brand-purple)', title: 'In-session chat', body: 'Keep the conversation going in real time.' },
  { icon: 'shield-check', tint: 'var(--card-tint-mint)', color: 'var(--brand-green)', title: 'Isolated orgs', body: 'Your data stays private and separate from other instructors.' },
]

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
          <Button variant="primary" icon="arrow-right" iconPosition="right" style={PILL_BUTTON} {...teach}>Start teaching</Button>
          <Button variant="secondary" style={PILL_BUTTON} {...learn}>Join a cohort</Button>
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
              <Icon name={f.icon} size={22} color={f.color} />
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
      <SiteHeader />
      <main>
        <Hero />
        <Features />
      </main>
    </div>
  )
}
