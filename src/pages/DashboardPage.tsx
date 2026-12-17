// The signed-in home (from the "Mobile Dashboard Views" design). For now only
// the top: the greeting and the two main actions, which don't do anything
// yet. Stats, revenue, sessions and cohorts come below as they're built.
import { useState } from 'react'
import { useNavigate } from 'react-router'
import { Button } from '@cohortly/ui'
import type { User } from '../api'
import { PILL_BUTTON } from '../components/buttonStyle'
import { CohortFormModal } from '../components/CohortFormModal'
import greetingArt from '../assets/illustrations/dashboard-greeting.webp'
import './DashboardPage.css'

function partOfDay(hour = new Date().getHours()) {
  if (hour < 12) return 'morning'
  if (hour < 17) return 'afternoon'
  return 'evening'
}

export function DashboardPage({ user }: { user: User }) {
  const firstName = user.name?.trim().split(/\s+/)[0]
  const [creating, setCreating] = useState(false)
  const navigate = useNavigate()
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
        {user.role === 'teacher' ? (
          <>
            <Button variant="primary" icon="plus" className="dashboard-actions__button" style={PILL_BUTTON} onClick={() => setCreating(true)}>Create Cohort</Button>
            <Button variant="secondary" icon="link" className="dashboard-actions__button" style={PILL_BUTTON}>Share Invite Link</Button>
          </>
        ) : (
          <Button variant="primary" icon="layers" className="dashboard-actions__button" style={PILL_BUTTON} onClick={() => navigate('/cohorts')}>My cohorts</Button>
        )}
      </div>

      {creating && <CohortFormModal onClose={() => setCreating(false)} />}
    </div>
  )
}
