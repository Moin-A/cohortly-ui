// The signed-in home (from the "Mobile Dashboard Views" design). For now only
// the top: the greeting and the two main actions, which don't do anything
// yet. Stats, revenue, sessions and cohorts come below as they're built.
import { Button } from '@cohortly/ui'
import type { User } from '../api'
import greetingArt from '../assets/illustrations/instructor.svg'
import './DashboardPage.css'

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
            Good {partOfDay()}{firstName ? `, ${firstName}` : ''} <span aria-hidden="true">👋</span>
          </h1>
          <p className="dashboard-greeting__lead">Here's what's happening with your cohorts.</p>
        </div>
        <img className="dashboard-greeting__art" src={greetingArt} width={160} height={160} alt="" />
      </section>

      <div className="dashboard-actions">
        <Button variant="primary" icon="plus" className="dashboard-actions__button">Create Cohort</Button>
        <Button variant="secondary" icon="link" className="dashboard-actions__button">Share Invite Link</Button>
      </div>
    </div>
  )
}
