// A cohort's content (/content/:cohortId): for now, its class recordings.
import { Link, useParams } from 'react-router'
import { useQuery } from 'urql'
import { Icon } from '@cohortly/ui'
import { RecordingPlayer } from '../components/RecordingPlayer'
import { graphql } from '../gql'
import './LivePage.css'

const CohortRecordingsQueryDoc = graphql(`
  query CohortRecordings($id: ID!) {
    cohort(id: $id) {
      id
      title
      liveSessions { id startedAt recordings { id ready } }
    }
  }
`)

const dateFormat = new Intl.DateTimeFormat(undefined, { day: 'numeric', month: 'short', year: 'numeric' })

export function CohortContentPage() {
  const { cohortId = '' } = useParams()
  const [{ data, error }] = useQuery({ query: CohortRecordingsQueryDoc, variables: { id: cohortId }, requestPolicy: 'cache-and-network' })
  const cohort = data?.cohort
  const recordings = cohort?.liveSessions.flatMap(({ startedAt, recordings }) =>
    recordings.filter(({ ready }) => ready).map(({ id }) => ({ id, startedAt })))

  return (
    <div className="live">
      <Link to="/content" className="live__back"><Icon name="arrow-left" size={16} /> Content</Link>
      {error && <p className="cohorts-list__message" role="alert">{error.message}</p>}
      {!data && !error && <p className="cohorts-list__message">Loading…</p>}
      {data && !cohort && <p className="cohorts-list__message">This cohort isn't available.</p>}
      {cohort && <h1 className="live__title">{cohort.title}</h1>}
      {recordings?.length === 0 && <p className="cohorts-list__message">No recordings yet.</p>}
      {recordings?.map(({ id, startedAt }) => (
        <section key={id}>
          <h2 className="cohort-card__title">Class recording{startedAt && `, ${dateFormat.format(new Date(startedAt))}`}</h2>
          <RecordingPlayer recordingId={id} />
        </section>
      ))}
    </div>
  )
}
