// Content (/content): your cohorts. Opening one shows its content (CohortContentPage).
import { Link } from 'react-router'
import { useQuery } from 'urql'
import { CohortsListDocument } from '../gql/graphql'
import { Thumbnail } from './CohortsPage'

export function ContentPage() {
  const [{ data, error }] = useQuery({ query: CohortsListDocument, requestPolicy: 'cache-and-network' })

  return (
    <div className="cohorts-page">
      <h1 className="cohorts-page__title">Content</h1>
      {error && <p className="cohorts-list__message" role="alert">{error.message}</p>}
      {!data && !error && <p className="cohorts-list__message">Loading…</p>}
      {data?.cohorts.length === 0 && <p className="cohorts-list__message">No cohorts yet.</p>}
      <ul className="cohorts-list__items">
        {data?.cohorts.map((cohort) => (
          <li key={cohort.id}>
            <Link to={`/content/${cohort.id}`} className="cohort-card">
              <Thumbnail url={cohort.imageUrl} size="sm" />
              <span className="cohort-card__title">{cohort.title}</span>
            </Link>
          </li>
        ))}
      </ul>
    </div>
  )
}
