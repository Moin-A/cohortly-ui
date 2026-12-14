// Step 2 of the cohort form, Chapters & Activities: the cohort's chapters in
// order, each with its activities, and small forms to add or remove them.
// Chapters collapse; one is open at a time (the first to start with, then
// the one just added or clicked).
// Every change is saved straight away (GraphQL createChapter, createActivity,
// deleteChapter, deleteActivity); onChange tells the form something changed.
import { useId, useState, type FormEvent } from 'react'
import { Button, Icon } from '@cohortly/ui'
import { useMutation, useQuery } from 'urql'
import { graphql } from '../gql'
import type { ActivityKind, CohortContentQuery as CohortContent } from '../gql/graphql'
import { useCollapse } from '../hooks/useCollapse'
import { COMPACT_PILL_BUTTON, PILL_BUTTON } from './buttonStyle'

const CohortContentQuery = graphql(`
  query CohortContent($id: ID!) {
    cohort(id: $id) {
      id
      chapters {
        id
        title
        activities {
          id
          title
          item {
            __typename
          }
        }
      }
    }
  }
`)

const CreateChapterMutation = graphql(`
  mutation CreateChapter($cohortId: ID!, $title: String!) {
    createChapter(cohortId: $cohortId, title: $title) {
      chapter { id }
      errors { field message }
    }
  }
`)

const CreateActivityMutation = graphql(`
  mutation CreateActivity($chapterId: ID!, $title: String!, $kind: ActivityKind!) {
    createActivity(chapterId: $chapterId, title: $title, kind: $kind) {
      activity { id }
      errors { field message }
    }
  }
`)

const DeleteChapterMutation = graphql(`
  mutation DeleteChapter($id: ID!) {
    deleteChapter(id: $id) { id }
  }
`)

const DeleteActivityMutation = graphql(`
  mutation DeleteActivity($id: ID!) {
    deleteActivity(id: $id) { id }
  }
`)

// The dropdown's choices, and how each kind shows in the list.
const KINDS: { value: ActivityKind; typename: string; label: string; icon: string }[] = [
  { value: 'LIVE_SESSION', typename: 'LiveSession', label: 'Live Session', icon: 'video' },
  { value: 'LESSON', typename: 'Lesson', label: 'Lesson', icon: 'book-open' },
  { value: 'ASSIGNMENT', typename: 'Assignment', label: 'Assignment', icon: 'clipboard-list' },
  { value: 'QUIZ', typename: 'Quiz', label: 'Quiz', icon: 'list-checks' },
]

type ChapterContent = NonNullable<CohortContent['cohort']>['chapters'][number]

type Result = { error?: { graphQLErrors: { message: string }[]; message: string }; data?: unknown }

// The message to show for a failed save: the form errors, or the request's.
function problem(result: Result, errors: { message: string }[] | undefined): string | undefined {
  if (result.error) return result.error.graphQLErrors[0]?.message ?? result.error.message
  if (errors?.length) return errors.map((error) => error.message).join(' ')
}

function AddActivity({ chapterId, onAdded }: { chapterId: string; onAdded: () => void }) {
  const id = useId()
  const [title, setTitle] = useState('')
  const [kind, setKind] = useState<ActivityKind>(KINDS[0].value)
  const [error, setError] = useState<string>()
  const [{ fetching }, createActivity] = useMutation(CreateActivityMutation)

  async function add(event: FormEvent) {
    event.preventDefault()
    if (fetching || !title.trim()) return
    const result = await createActivity({ chapterId, title: title.trim(), kind })
    const message = problem(result, result.data?.createActivity.errors)
    setError(message)
    if (message) return
    setTitle('')
    onAdded()
  }

  return (
    <form className="cohort-content__add cohort-content__add--activity" onSubmit={add}>
      <label className="visually-hidden" htmlFor={`${id}-title`}>Activity title</label>
      <input id={`${id}-title`} className="cohort-input cohort-input--sm" value={title} placeholder="Add an activity, e.g. Kickoff call"
        onChange={(event) => { setTitle(event.target.value); setError(undefined) }} />
      <label className="visually-hidden" htmlFor={`${id}-kind`}>Activity type</label>
      <select id={`${id}-kind`} className="cohort-input cohort-input--sm cohort-content__kind" value={kind}
        onChange={(event) => setKind(event.target.value as ActivityKind)}>
        {KINDS.map((option) => <option key={option.value} value={option.value}>{option.label}</option>)}
      </select>
      <Button variant="secondary" size="sm" icon="plus" type="submit" style={COMPACT_PILL_BUTTON} disabled={fetching || !title.trim()}>
        Add
      </Button>
      {error && <p className="cohort-field__error cohort-content__error" role="alert">{error}</p>}
    </form>
  )
}

// One chapter: a header that opens and closes it, and its activities.
function Chapter({ chapter, number, open, onToggle, onRemove, onAdded }: {
  chapter: ChapterContent
  number: number
  open: boolean
  onToggle: () => void
  onRemove: (kind: 'chapter' | 'activity', id: string, confirmText?: string) => void
  onAdded: () => void
}) {
  const { toggleProps, panelProps } = useCollapse(open)
  const count = chapter.activities.length

  return (
    <li className="cohort-content__chapter">
      <div className="cohort-content__chapter-head">
        <span className="cohort-content__number">{number}</span>
        <button type="button" className="cohort-content__toggle" onClick={onToggle} {...toggleProps}>
          {chapter.title}
        </button>
        <button type="button" className="cohort-content__remove" aria-label={`Remove chapter ${chapter.title}`}
          onClick={() => onRemove('chapter', chapter.id, count
            ? `Remove “${chapter.title}” and its ${count} ${count === 1 ? 'activity' : 'activities'}?`
            : undefined)}>
          <Icon name="trash" size={16} />
        </button>
        <span className="cohort-content__chevron"><Icon name="chevron-down" size={18} /></span>
      </div>

      <div {...panelProps}>
        <div className="cohort-content__panel">
          {count > 0 && (
            <ul className="cohort-content__activities">
              {chapter.activities.map((activity) => {
                const kind = KINDS.find((option) => option.typename === activity.item.__typename)
                return (
                  <li key={activity.id} className="cohort-content__activity">
                    <Icon name={kind?.icon ?? 'circle'} size={16} color="var(--teal-deep)" />
                    <span className="cohort-content__activity-title">{activity.title}</span>
                    <span className="cohort-content__activity-kind">{kind?.label}</span>
                    <button type="button" className="cohort-content__remove" aria-label={`Remove activity ${activity.title}`}
                      onClick={() => onRemove('activity', activity.id)}>
                      <Icon name="x" size={16} />
                    </button>
                  </li>
                )
              })}
            </ul>
          )}

          <AddActivity chapterId={chapter.id} onAdded={onAdded} />
        </div>
      </div>
    </li>
  )
}

export function CohortContentStep({ cohortId, onChange }: { cohortId: string; onChange: () => void }) {
  const id = useId()
  const [{ data, fetching, error }, refetch] = useQuery({ query: CohortContentQuery, variables: { id: cohortId } })
  const [chapterTitle, setChapterTitle] = useState('')
  const [chapterError, setChapterError] = useState<string>()
  const [addingChapter, createChapter] = useMutation(CreateChapterMutation)
  const [, deleteChapter] = useMutation(DeleteChapterMutation)
  const [, deleteActivity] = useMutation(DeleteActivityMutation)
  const [removeError, setRemoveError] = useState<string>()
  // undefined until the teacher picks one; null when they've closed them all.
  const [pickedId, setPickedId] = useState<string | null>()

  function changed() {
    refetch({ requestPolicy: 'network-only' })
    onChange()
  }

  async function addChapter(event: FormEvent) {
    event.preventDefault()
    if (addingChapter.fetching || !chapterTitle.trim()) return
    const result = await createChapter({ cohortId, title: chapterTitle.trim() })
    const message = problem(result, result.data?.createChapter.errors)
    setChapterError(message)
    if (message) return
    setChapterTitle('')
    setPickedId(result.data?.createChapter.chapter?.id)
    changed()
  }

  async function remove(kind: 'chapter' | 'activity', itemId: string, confirmText?: string) {
    if (confirmText && !window.confirm(confirmText)) return
    const result = kind === 'chapter' ? await deleteChapter({ id: itemId }) : await deleteActivity({ id: itemId })
    setRemoveError(problem(result, undefined))
    if (!result.error) changed()
  }

  if (fetching && !data) return <div className="cohort-content"><p className="cohort-content__message">Loading chapters…</p></div>
  if (error) return <p className="cohort-content__message" role="alert">{error.message}</p>
  const chapters = data?.cohort?.chapters ?? []
  const openId = pickedId === undefined ? chapters[0]?.id : pickedId

  return (
    <div className="cohort-content">
      {chapters.length === 0 && (
        <p className="cohort-content__message">No chapters yet. Add the first one below, e.g. “Week 1: Research”.</p>
      )}

      <ol className="cohort-content__chapters">
        {chapters.map((chapter, index) => (
          <Chapter key={chapter.id} chapter={chapter} number={index + 1} open={chapter.id === openId}
            onToggle={() => setPickedId(chapter.id === openId ? null : chapter.id)}
            onRemove={remove} onAdded={changed} />
        ))}
      </ol>
      {removeError && <p className="cohort-field__error" role="alert">{removeError}</p>}

      <form className="cohort-content__add cohort-content__add--chapter" onSubmit={addChapter}>
        <label className="visually-hidden" htmlFor={`${id}-chapter`}>Chapter title</label>
        <input id={`${id}-chapter`} className="cohort-input" value={chapterTitle} placeholder="New chapter, e.g. Week 1: Research"
          onChange={(event) => { setChapterTitle(event.target.value); setChapterError(undefined) }} />
        <Button variant="primary" icon="plus" type="submit" style={PILL_BUTTON}
          disabled={addingChapter.fetching || !chapterTitle.trim()}>
          Add Chapter
        </Button>
        {chapterError && <p className="cohort-field__error cohort-content__error" role="alert">{chapterError}</p>}
      </form>
    </div>
  )
}
