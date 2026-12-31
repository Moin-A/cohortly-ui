// Cohorts (from "Dashboard UX Design, Variant B: Split View"): your cohorts
// on the left, the selected one's details on the right. The URL holds the
// selection (/cohorts/:cohortId). On phones it's one or the other: the list,
// or the cohort with a back link.
//
// Built from what the API has today: the list, status, date progress,
// chapters with their activities, upcoming live sessions and the student
// count. The design's Enrollments and Quiz tabs, tags, recent activity and
// teacher actions wait for their data.
import { useEffect, useMemo, useState } from 'react'
import { Link, useLocation, useNavigate, useParams } from 'react-router'
import { motion } from 'motion/react'
import { useQuery } from 'urql'
import { Button, Icon } from '@cohortly/ui'
import type { User } from '../api'
import { PILL_BUTTON } from '../components/buttonStyle'
import { CohortChat } from '../components/CohortChat'
import { CohortFormModal, CONTENT_STEP } from '../components/CohortFormModal'
import { JoinLink } from '../components/JoinLink'
import { UploadVideo } from '../components/UploadVideo'
import { graphql } from '../gql'
import type { CohortDetailQuery, CohortsListQuery } from '../gql/graphql'
import { useCohortChannel } from '../hooks/useCohortChannel'
import { useMediaQuery } from '../hooks/useMediaQuery'
import { useUpload } from '../live/uploadVideo'
import { priceLabel } from '../money'
import './CohortsPage.css'

const CohortsListQueryDoc = graphql(`
  query CohortsList {
    cohorts {
      id
      title
      imageUrl
      startsAt
      endsAt
      scheduleStatus
      updatedAt
    }
  }
`)

const CohortDetailQueryDoc = graphql(`
  query CohortDetail($id: ID!) {
    cohort(id: $id) {
      id
      title
      description
      imageUrl
      startsAt
      endsAt
      scheduleStatus
      studentCount
      pricePaise
      capacity
      status
      joinUrl
      canEdit
      liveSession { id status }
      liveSessions { id recordings { id ready } }
      chapters {
        id
        title
        activities {
          id
          title
          item {
            __typename
            ... on Lesson { durationMinutes }
            ... on Quiz { opensAt durationMinutes }
            ... on Assignment { dueAt }
            ... on LiveSession { id status scheduledStartAt scheduledEndAt recordings { id status } }
          }
        }
      }
    }
  }
`)

type ListCohort = CohortsListQuery['cohorts'][number]
type DetailCohort = NonNullable<CohortDetailQuery['cohort']>
type Activity = DetailCohort['chapters'][number]['activities'][number]
type SessionItem = Extract<Activity['item'], { __typename: 'LiveSession' }>

// Two columns from here; below it, the list or the cohort.
const SPLIT = '(min-width: 1024px)'

const SORTS = {
  updated: { label: 'Last updated', compare: (a: ListCohort, b: ListCohort) => b.updatedAt.localeCompare(a.updatedAt) },
  title: { label: 'Title', compare: (a: ListCohort, b: ListCohort) => a.title.localeCompare(b.title) },
  starts: {
    label: 'Start date',
    // Undated cohorts last.
    compare: (a: ListCohort, b: ListCohort) => (a.startsAt ?? '9999').localeCompare(b.startsAt ?? '9999'),
  },
} as const
type SortKey = keyof typeof SORTS

const STATUS = {
  upcoming: { label: 'Upcoming', icon: 'calendar', tone: 'sky' },
  ongoing: { label: 'Ongoing', icon: 'radio', tone: 'teal' },
  past: { label: 'Completed', icon: 'circle-check', tone: 'lavender' },
} as const

const dateFormat = new Intl.DateTimeFormat(undefined, { day: 'numeric', month: 'short', year: 'numeric' })
const dayTimeFormat = new Intl.DateTimeFormat(undefined, { weekday: 'short', day: 'numeric', month: 'short', hour: 'numeric', minute: '2-digit' })
const timeFormat = new Intl.DateTimeFormat(undefined, { hour: 'numeric', minute: '2-digit' })

// How much of the cohort's dates have passed, 0–100; null when it has no end.
function timeProgress({ startsAt, endsAt, scheduleStatus }: Pick<ListCohort, 'startsAt' | 'endsAt' | 'scheduleStatus'>) {
  if (scheduleStatus === 'past') return 100
  if (scheduleStatus === 'upcoming' || !startsAt) return 0
  if (!endsAt) return null
  const start = Date.parse(startsAt)
  const span = Date.parse(endsAt) - start
  return Math.min(100, Math.max(0, Math.round(((Date.now() - start) / span) * 100)))
}

function dateRange(startsAt?: string | null, endsAt?: string | null) {
  if (!startsAt) return 'Dates not set'
  const start = dateFormat.format(new Date(startsAt))
  return endsAt ? `${start} – ${dateFormat.format(new Date(endsAt))}` : `From ${start}`
}

function StatusBadge({ status }: { status: string }) {
  const { label, icon, tone } = STATUS[status as keyof typeof STATUS] ?? STATUS.upcoming
  return (
    <span className={`cohort-status cohort-status--${tone}`}>
      <Icon name={icon} size={12} />
      {label}
    </span>
  )
}

export function Thumbnail({ url, size }: { url?: string | null; size: 'sm' | 'lg' }) {
  return (
    <span className={`cohort-thumb cohort-thumb--${size}`}>
      {url ? <img src={url} alt="" /> : <Icon name="image" size={size === 'lg' ? 28 : 20} color="var(--teal-deep)" />}
    </span>
  )
}

function CohortCard({ cohort, selected }: { cohort: ListCohort; selected: boolean }) {
  const progress = timeProgress(cohort)
  return (
    <Link to={`/cohorts/${cohort.id}`} className="cohort-card" aria-current={selected ? 'true' : undefined}>
      <Thumbnail url={cohort.imageUrl} size="sm" />
      <span className="cohort-card__body">
        <StatusBadge status={cohort.scheduleStatus} />
        <span className="cohort-card__title">{cohort.title}</span>
        {progress !== null && (
          <span className="cohort-progress" title="How much of the cohort's dates have passed">
            <span className="cohort-progress__track"><span className="cohort-progress__bar" style={{ width: `${progress}%` }} /></span>
            <span className="cohort-progress__value">{progress}%</span>
          </span>
        )}
      </span>
    </Link>
  )
}

const ACTIVITY_ICON: Record<string, string> = {
  LiveSession: 'video',
  Lesson: 'book-open',
  Assignment: 'clipboard-list',
  Quiz: 'list-checks',
}

function activityMeta({ item }: Activity): string {
  switch (item.__typename) {
    case 'LiveSession':
      return item.scheduledStartAt ? `Live · ${dayTimeFormat.format(new Date(item.scheduledStartAt))}` : 'Live session'
    case 'Lesson':
      return item.durationMinutes ? `Lesson · ${item.durationMinutes} mins` : 'Lesson'
    case 'Assignment':
      return item.dueAt ? `Due ${dateFormat.format(new Date(item.dueAt))}` : 'Assignment'
    case 'Quiz':
      return item.opensAt ? `Quiz · opens ${dateFormat.format(new Date(item.opensAt))}` : 'Quiz'
    default:
      return ''
  }
}

// How the teacher starts a live session, or gets back to it. One at a time:
// while a class is live, the others can't be started.
function goLiveLabel({ item }: Activity, { canEdit, liveSession }: DetailCohort) {
  if (!canEdit || item.__typename !== 'LiveSession' || item.status === 'ended') return
  if (item.status === 'live') return 'Rejoin class'
  return liveSession?.status === 'live' ? undefined : 'Go live'
}

// What the teacher can do with a class that isn't over: go live, or upload a
// video of it instead.
function SessionActions({ activity, session, cohort, onChanged }: { activity: Activity; session: SessionItem; cohort: DetailCohort; onChanged: () => void }) {
  const upload = useUpload(session.id)
  const video = session.recordings.at(-1)
  const failed = video?.status === 'failed'
  // Just sent: the cohort may not have been loaded again yet.
  const catchingUp = upload?.state === 'sent' && !(failed && video.id === upload.recordingId)
  const goLive = goLiveLabel(activity, cohort)

  if (upload?.state === 'sending') {
    return (
      <div className="cohort-activity__actions">
        <progress className="cohort-activity__progress" max={100} value={upload.percent} aria-label={`Uploading the video of ${activity.title}`} />
        <span>Uploading {upload.percent}%. Keep this tab open.</span>
      </div>
    )
  }
  if (session.status === 'scheduled' && (video?.status === 'processing' || catchingUp)) {
    return <div className="cohort-activity__actions" role="status">Processing the video. It will be on the Content page soon.</div>
  }
  return (
    <div className="cohort-activity__actions">
      {goLive && (
        <Link className="cohort-activity__open" to={`/cohorts/${cohort.id}/live/${activity.id}`} aria-label={`${goLive}: ${activity.title}`}>
          <Icon name="radio" size={14} /> {goLive}
        </Link>
      )}
      {session.status === 'scheduled' && (
        <UploadVideo liveSessionId={session.id} title={activity.title} onUploaded={onChanged}
          problem={upload?.state === 'stopped' ? upload.error : failed ? "That video couldn't be processed. Try another one." : undefined} />
      )}
    </div>
  )
}

function Chapters({ cohort, onChanged }: { cohort: DetailCohort; onChanged: () => void }) {
  const { id: cohortId, chapters, canEdit } = cohort
  if (chapters.length === 0) {
    return <p className="cohort-panel__empty">No chapters yet. Chapters and their activities will show here.</p>
  }
  return (
    <ol className="cohort-chapters">
      {chapters.map((chapter, index) => (
        <li key={chapter.id} className="cohort-chapter">
          <div className="cohort-chapter__head">
            <span className="cohort-chapter__number">{index + 1}</span>
            <span className="cohort-chapter__title">{chapter.title}</span>
            <span className="cohort-chapter__count">
              {chapter.activities.length} {chapter.activities.length === 1 ? 'activity' : 'activities'}
            </span>
          </div>
          {chapter.activities.length > 0 && (
            <ul className="cohort-activities">
              {chapter.activities.map((activity) => (
                <li key={activity.id} className="cohort-activity">
                  <Icon name={ACTIVITY_ICON[activity.item.__typename ?? ''] ?? 'circle'} size={16} color="var(--teal-deep)" />
                  <span className="cohort-activity__title">{activity.title}</span>
                  <span className="cohort-activity__meta">{activityMeta(activity)}</span>
                  {canEdit && activity.item.__typename === 'LiveSession' && activity.item.status !== 'ended' && (
                    <SessionActions activity={activity} session={activity.item} cohort={cohort} onChanged={onChanged} />
                  )}
                  {activity.item.__typename === 'Assignment' && (
                    <Link className="cohort-activity__open" to={`/cohorts/${cohortId}/assignments/${activity.id}`}
                      aria-label={`${canEdit ? 'Edit' : 'Open'} assignment ${activity.title}`}>
                      <Icon name={canEdit ? 'pencil' : 'file-text'} size={14} /> {canEdit ? 'Edit' : 'Open'}
                    </Link>
                  )}
                </li>
              ))}
            </ul>
          )}
        </li>
      ))}
    </ol>
  )
}

// Scheduled live sessions still ahead, soonest first.
function upcomingSessions(cohort: DetailCohort) {
  const now = Date.now()
  return cohort.chapters
    .flatMap((chapter) => chapter.activities)
    .flatMap((activity) =>
      activity.item.__typename === 'LiveSession' && activity.item.status === 'scheduled' && activity.item.scheduledStartAt
        && Date.parse(activity.item.scheduledStartAt) > now
        ? [{ id: activity.id, title: activity.title, startsAt: activity.item.scheduledStartAt, endsAt: activity.item.scheduledEndAt }]
        : [],
    )
    .sort((a, b) => a.startsAt.localeCompare(b.startsAt))
}

// What the chat asks about for now: the cohort's newest recording that worked.
// Choosing one comes later.
function newestRecordingId(cohort: DetailCohort) {
  return cohort.liveSessions
    .flatMap((session) => session.recordings)
    .filter((recording) => recording.ready)
    .sort((a, b) => Number(b.id) - Number(a.id))[0]?.id
}

function CohortDetail({ cohortId, onChanged }: { cohortId: string; onChanged: () => void }) {
  const [{ data, fetching, error }, refetch] = useQuery({ query: CohortDetailQueryDoc, variables: { id: cohortId }, requestPolicy: 'cache-and-network' })
  const navigate = useNavigate()
  const location = useLocation()
  // Back from an assignment opened in the form: open it again, where it was.
  const reopened = location.state?.editing === true
  const [editing, setEditing] = useState(false)
  const [chatOpen, setChatOpen] = useState(false)

  const refresh = () => refetch({ requestPolicy: 'network-only' })
  useCohortChannel(/^\d+$/.test(cohortId) ? Number(cohortId) : null, refresh, refresh)

  if (fetching && !data) return <div className="cohort-detail cohort-detail--message">Loading…</div>
  if (error) return <div className="cohort-detail cohort-detail--message" role="alert">{error.message}</div>
  const cohort = data?.cohort
  if (!cohort) return <div className="cohort-detail cohort-detail--message">This cohort isn't available.</div>

  const sessions = upcomingSessions(cohort)
  return (
    // Glides over when the AI Tutor opens or closes. Only its position: a
    // changing size would stretch the text.
    <motion.article className="cohort-detail" data-chat-open={chatOpen} layout="position" layoutDependency={chatOpen}
      transition={{ duration: 0.3, ease: 'easeOut' }}>
      <Link to="/cohorts" className="cohort-detail__back"><Icon name="arrow-left" size={16} /> All cohorts</Link>
      <header className="cohort-detail__header">
        <Thumbnail url={cohort.imageUrl} size="lg" />
        <div className="cohort-detail__heading">
          <StatusBadge status={cohort.scheduleStatus} />
          <h2 className="cohort-detail__title">{cohort.title}</h2>
          {cohort.description && <p className="cohort-detail__description">{cohort.description}</p>}
        </div>
        <div className="cohort-detail__actions">
          <CohortChat recordingId={newestRecordingId(cohort)} open={chatOpen} onOpenChange={setChatOpen} />
          {cohort.canEdit && (
            <>
              <Button variant="secondary" size="sm" icon="pencil" style={PILL_BUTTON} onClick={() => setEditing(true)}>Edit</Button>
            </>
          )}
        </div>
      </header>

      {!cohort.canEdit && cohort.liveSession && (
        <div className="cohort-live" role="status">
          <span className="cohort-live__text"><span className="cohort-live__dot" /> Your class is live now</span>
          <Button variant="primary" size="sm" icon="radio" style={PILL_BUTTON} onClick={() => navigate(`/cohorts/${cohort.id}/live`)}>Join class</Button>
        </div>
      )}

      {cohort.canEdit && (editing || reopened) && (
        <CohortFormModal
          cohort={cohort}
          initialStep={reopened ? CONTENT_STEP : 0}
          onClose={() => {
            setEditing(false)
            if (reopened) navigate(location.pathname, { replace: true, state: null })
          }}
          onSaved={() => {
            refresh()
            onChanged()
          }}
        />
      )}

      <nav className="cohort-tabs" aria-label="Cohort sections">
        <span className="cohort-tabs__tab" aria-current="page">Chapters</span>
      </nav>

      <div className="cohort-detail__body">
        <div className="cohort-detail__main">
          <section className="cohort-panel">
            <h3 className="cohort-panel__title">Chapters</h3>
            <Chapters cohort={cohort} onChanged={refresh} />
          </section>

          <section className="cohort-panel">
            <h3 className="cohort-panel__title">Upcoming Sessions</h3>
            {sessions.length === 0 ? (
              <p className="cohort-panel__empty">No live sessions scheduled.</p>
            ) : (
              <ul className="cohort-sessions">
                {sessions.map((session) => (
                  <li key={session.id} className="cohort-session">
                    <Icon name="calendar" size={16} color="var(--slate)" />
                    <span className="cohort-session__text">
                      <span className="cohort-session__title">{session.title}</span>
                      <span className="cohort-session__time">
                        {dayTimeFormat.format(new Date(session.startsAt))}
                        {session.endsAt && ` – ${timeFormat.format(new Date(session.endsAt))}`}
                      </span>
                    </span>
                  </li>
                ))}
              </ul>
            )}
          </section>
        </div>

        <aside className="cohort-detail__rail">
          {(cohort.joinUrl || (cohort.canEdit && cohort.status === 'draft')) && (
            <section className="cohort-rail__section">
              <h3 className="cohort-rail__title">Join link</h3>
              <div className="cohort-rail__value">
                {cohort.joinUrl ? <JoinLink url={cohort.joinUrl} /> : 'Submit the cohort to get a link to share: Edit, then Review & Create.'}
              </div>
            </section>
          )}
          <section className="cohort-rail__section">
            <h3 className="cohort-rail__title">Students</h3>
            <p className="cohort-rail__value">
              <Icon name="users" size={18} color="var(--teal-deep)" />
              {cohort.capacity
                ? `${cohort.studentCount} of ${cohort.capacity} ${cohort.capacity === 1 ? 'seat' : 'seats'} taken`
                : `${cohort.studentCount} ${cohort.studentCount === 1 ? 'student' : 'students'}`}
            </p>
          </section>
          <section className="cohort-rail__section">
            <h3 className="cohort-rail__title">Price</h3>
            <p className="cohort-rail__value">
              <Icon name="indian-rupee" size={18} color="var(--teal-deep)" />
              {priceLabel(cohort.pricePaise)}
            </p>
          </section>
          <section className="cohort-rail__section">
            <h3 className="cohort-rail__title">Schedule</h3>
            <p className="cohort-rail__value">
              <Icon name="calendar-days" size={18} color="var(--teal-deep)" />
              {dateRange(cohort.startsAt, cohort.endsAt)}
            </p>
          </section>
        </aside>
      </div>
    </motion.article>
  )
}

export function CohortsPage({ user }: { user: User }) {
  const teaches = user.role === 'teacher'
  const { cohortId } = useParams()
  const navigate = useNavigate()
  const split = useMediaQuery(SPLIT)
  const [sort, setSort] = useState<SortKey>('updated')
  const [creating, setCreating] = useState(false)
  const [{ data, fetching, error }, refetch] = useQuery({ query: CohortsListQueryDoc, requestPolicy: 'cache-and-network' })

  const cohorts = useMemo(() => [...(data?.cohorts ?? [])].sort(SORTS[sort].compare), [data, sort])

  // Side by side, open the first cohort rather than an empty pane.
  useEffect(() => {
    if (split && !cohortId && cohorts.length) navigate(`/cohorts/${cohorts[0].id}`, { replace: true })
  }, [split, cohortId, cohorts, navigate])

  return (
    <div className="cohorts-page" data-selected={Boolean(cohortId)}>
      <header className="cohorts-page__header">
        <div>
          <h1 className="cohorts-page__title">Cohorts</h1>
          <p className="cohorts-page__lead">
            {teaches ? 'Create, manage and run your learning cohorts.' : "The cohorts you've joined."}
          </p>
        </div>
        {teaches && (
          <Button variant="primary" icon="plus" style={PILL_BUTTON} onClick={() => setCreating(true)}>Create Cohort</Button>
        )}
      </header>

      <div className="cohorts-page__split">
        <section className="cohorts-list" aria-label="Your cohorts">
          <div className="cohorts-list__toolbar">
            <span className="cohorts-list__count">All ({cohorts.length})</span>
            <select className="cohorts-list__sort" aria-label="Sort cohorts" value={sort}
              onChange={(event) => setSort(event.target.value as SortKey)}>
              {Object.entries(SORTS).map(([key, { label }]) => <option key={key} value={key}>Sort: {label}</option>)}
            </select>
          </div>

          {fetching && !data && <p className="cohorts-list__message">Loading…</p>}
          {error && <p className="cohorts-list__message" role="alert">{error.message}</p>}
          {data && cohorts.length === 0 && (
            <p className="cohorts-list__message">
              {teaches ? 'No cohorts yet. Create your first one to get started.' : 'Open the link your teacher sent you to join a cohort.'}
            </p>
          )}
          <ul className="cohorts-list__items">
            {cohorts.map((cohort) => (
              <li key={cohort.id}><CohortCard cohort={cohort} selected={cohort.id === cohortId} /></li>
            ))}
          </ul>
        </section>

        {cohortId && (
          <CohortDetail key={cohortId} cohortId={cohortId} onChanged={() => refetch({ requestPolicy: 'network-only' })} />
        )}
      </div>

      {creating && (
        <CohortFormModal
          onClose={() => setCreating(false)}
          onSaved={(cohort) => {
            refetch({ requestPolicy: 'network-only' })
            navigate(`/cohorts/${cohort.id}`)
          }}
        />
      )}
    </div>
  )
}
