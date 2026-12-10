// The signed-in home (from the "Mobile Dashboard Views" design). For now only
// the top: the greeting and the two main actions, which don't do anything
// yet. Stats, revenue, sessions and cohorts come below as they're built.
import { Button } from '@cohortly/ui'
import type { User } from '../api'
import greetingArt from '../assets/illustrations/dashboard-greeting.webp'
import './DashboardPage.css'

// Pill-shaped and a little smaller than the package's default button.
const ACTION_STYLE = { borderRadius: 'var(--radius-full)', padding: '10px 22px', fontSize: 'var(--text-body-sm-size)' }

function partOfDay(hour = new Date().getHours()) {
  if (hour < 12) return 'morning'
  if (hour < 17) return 'afternoon'
  return 'evening'
}

export function DashboardPage({ user }: { user: User }) {
  const firstName = user.name?.trim().split(/\s+/)[0]
  return (
    <div className="dashboard">
      <section className="dashboard-greeting">
        <div className="dashboard-greeting__copy">
          <p className="dashboard-greeting__eyebrow">
            Teach <span aria-hidden="true">·</span> Learn <span aria-hidden="true">·</span> Grow
          </p>
          <h1 className="dashboard-greeting__title">
            Good {partOfDay()}{firstName ? ', ' : ' '}
            {/* The name and the wave stay on one line. */}
            <span className="dashboard-greeting__name">{firstName} <span aria-hidden="true">👋</span></span>
          </h1>
          <p className="dashboard-greeting__lead">Here's what's happening with your cohorts.</p>
        </div>
        <img className="dashboard-greeting__art" src={greetingArt} width={640} height={285} alt="" />
      </section>

      <div className="dashboard-actions">
        <Button variant="primary" icon="plus" className="dashboard-actions__button" style={ACTION_STYLE}>Create Cohort</Button>
        <Button variant="secondary" icon="link" className="dashboard-actions__button" style={ACTION_STYLE}>Share Invite Link</Button>
      </div>
    </div>
  )
}
