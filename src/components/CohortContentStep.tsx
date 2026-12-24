// Step 2 of the cohort form, Chapters & Activities: the cohort's chapters in
// order, each with its activities, and small forms to add or remove them.
// Chapters collapse; one is open at a time (the first to start with, then
// the one just added or clicked).
// Every change is saved straight away (GraphQL createChapter, createActivity,
// deleteChapter, deleteActivity); onChange tells the form something changed.
// Next and Back also add any name still typed in, so it isn't lost.
import { useEffect, useId, useState, type FormEvent, type ReactNode } from 'react'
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

// What's typed in a chapter's "Add an activity" form.
interface Draft {
  title: string
  kind: ActivityKind
  error?: string
}
const EMPTY_DRAFT: Draft = { title: '', kind: KINDS[0].value }

interface AddActivityProps {
  draft: Draft
  saving: boolean
  onDraft: (change: Partial<Draft>) => void
  onAdd: () => void
}

function AddActivity({ draft: { title, kind, error }, saving, onDraft, onAdd }: AddActivityProps) {
  const id = useId()

  function add(event: FormEvent) {
    event.preventDefault()
    onAdd()
  }

  return (
    <form className="cohort-content__add cohort-content__add--activity" onSubmit={add}>
      <label className="visually-hidden" htmlFor={`${id}-title`}>Activity title</label>
      <input id={`${id}-title`} className="cohort-input cohort-input--sm" value={title} placeholder="Add an activity, e.g. Kickoff call"
        onChange={(event) => onDraft({ title: event.target.value, error: undefined })} />
      <label className="visually-hidden" htmlFor={`${id}-kind`}>Activity type</label>
      <select id={`${id}-kind`} className="cohort-input cohort-input--sm cohort-content__kind" value={kind}
        onChange={(event) => onDraft({ kind: event.target.value as ActivityKind })}>
        {KINDS.map((option) => <option key={option.value} value={option.value}>{option.label}</option>)}
      </select>
      <Button variant="secondary" size="sm" icon="plus" type="submit" style={COMPACT_PILL_BUTTON} disabled={saving || !title.trim()}>
        Add
      </Button>
      {error && <p className="cohort-field__error cohort-content__error" role="alert">{error}</p>}
    </form>
  )
}

// One chapter: a header that opens and closes it, and its activities.
function Chapter({ chapter, number, open, onToggle, onRemove, ...addActivity }: AddActivityProps & {
  chapter: ChapterContent
  number: number
  open: boolean
  onToggle: () => void
  onRemove: (kind: 'chapter' | 'activity', id: string, confirmText?: string) => void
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

          <AddActivity {...addActivity} />
        </div>
      </div>
    </li>
  )
}

export function CohortContentStep({ cohortId, header, submitLabel, onBack, onNext, onChange, onTyped }: {
  cohortId: string
  // The dialog's close button and step title.
  header: ReactNode
  submitLabel: string
  onBack: () => void
  onNext: () => void
  onChange: () => void
  // A name that's typed but not added yet, so the dialog can ask before closing.
  onTyped: (name: string | undefined) => void
}) {
  const id = useId()
  const [{ data, error }, refetch] = useQuery({ query: CohortContentQuery, variables: { id: cohortId }, requestPolicy: 'cache-and-network' })
  const [drafts, setDrafts] = useState<Record<string, Draft>>({}) // by chapter id
  const [chapterTitle, setChapterTitle] = useState('')
  const [chapterError, setChapterError] = useState<string>()
  const [saving, setSaving] = useState(false)
  const [, createChapter] = useMutation(CreateChapterMutation)
  const [, createActivity] = useMutation(CreateActivityMutation)
  const [, deleteChapter] = useMutation(DeleteChapterMutation)
  const [, deleteActivity] = useMutation(DeleteActivityMutation)
  const [removeError, setRemoveError] = useState<string>()
  // undefined until the teacher picks one; null when they've closed them all.
  const [pickedId, setPickedId] = useState<string | null>()

  const typed = [...Object.values(drafts).map((draft) => draft.title), chapterTitle].map((name) => name.trim()).find(Boolean)
  useEffect(() => {
    onTyped(typed)
    return () => onTyped(undefined)
  }, [typed, onTyped])

  function changed() {
    refetch({ requestPolicy: 'network-only' })
    onChange()
  }

  function changeDraft(chapterId: string, change: Partial<Draft>) {
    setDrafts((current) => ({ ...current, [chapterId]: { ...EMPTY_DRAFT, ...current[chapterId], ...change } }))
  }

  // Both add what's typed, if anything, and say whether that went well.
  async function addActivity(chapterId: string): Promise<boolean> {
    const { title, kind } = drafts[chapterId] ?? EMPTY_DRAFT
    if (!title.trim()) return true
    const result = await createActivity({ chapterId, title: title.trim(), kind })
    const message = problem(result, result.data?.createActivity.errors)
    changeDraft(chapterId, message ? { error: message } : { title: '', error: undefined })
    if (message) {
      setPickedId(chapterId)
      return false
    }
    changed()
    return true
  }

  async function addChapter(): Promise<boolean> {
    if (!chapterTitle.trim()) return true
    const result = await createChapter({ cohortId, title: chapterTitle.trim() })
    const message = problem(result, result.data?.createChapter.errors)
    setChapterError(message)
    if (message) return false
    setChapterTitle('')
    setPickedId(result.data?.createChapter.chapter?.id)
    changed()
    return true
  }

  // One save at a time, so a second click doesn't add the same thing twice.
  async function save(add: () => Promise<boolean>): Promise<boolean> {
    if (saving) return false
    setSaving(true)
    const saved = await add()
    setSaving(false)
    return saved
  }

  async function addEverythingTyped() {
    for (const chapterId of Object.keys(drafts)) {
      if (!(await addActivity(chapterId))) return false
    }
    return addChapter()
  }

  async function leave(go: () => void) {
    if (await save(addEverythingTyped)) go()
  }

  async function remove(kind: 'chapter' | 'activity', itemId: string, confirmText?: string) {
    if (confirmText && !window.confirm(confirmText)) return
    const result = kind === 'chapter' ? await deleteChapter({ id: itemId }) : await deleteActivity({ id: itemId })
    setRemoveError(problem(result, undefined))
    if (result.error) return
    if (kind === 'chapter') setDrafts(({ [itemId]: _removed, ...rest }) => rest)
    changed()
  }

  const chapters = data?.cohort?.chapters ?? []
  const openId = pickedId === undefined ? chapters[0]?.id : pickedId

  return (
    <div className="cohort-modal__main">
      {header}

      <div className="cohort-content">
        {!data || error ? (
          <p className="cohort-content__message" role={error ? 'alert' : undefined}>{error ? error.message : 'Loading chapters…'}</p>
        ) : (
          <>
            {chapters.length === 0 && (
              <p className="cohort-content__message">No chapters yet. Add the first one below, e.g. “Week 1: Research”.</p>
            )}

            <ol className="cohort-content__chapters">
              {chapters.map((chapter, index) => (
                <Chapter key={chapter.id} chapter={chapter} number={index + 1} open={chapter.id === openId}
                  onToggle={() => setPickedId(chapter.id === openId ? null : chapter.id)} onRemove={remove}
                  draft={drafts[chapter.id] ?? EMPTY_DRAFT} saving={saving}
                  onDraft={(change) => changeDraft(chapter.id, change)} onAdd={() => save(() => addActivity(chapter.id))} />
              ))}
            </ol>
            {removeError && <p className="cohort-field__error" role="alert">{removeError}</p>}

            <form className="cohort-content__add cohort-content__add--chapter"
              onSubmit={(event) => { event.preventDefault(); save(addChapter) }}>
              <label className="visually-hidden" htmlFor={`${id}-chapter`}>Chapter title</label>
              <input id={`${id}-chapter`} className="cohort-input" value={chapterTitle} placeholder="New chapter, e.g. Week 1: Research"
                onChange={(event) => { setChapterTitle(event.target.value); setChapterError(undefined) }} />
              <Button variant="primary" icon="plus" type="submit" style={PILL_BUTTON} disabled={saving || !chapterTitle.trim()}>
                Add Chapter
              </Button>
              {chapterError && <p className="cohort-field__error cohort-content__error" role="alert">{chapterError}</p>}
            </form>
          </>
        )}
      </div>

      <div className="cohort-modal__footer">
        <Button variant="secondary" type="button" icon="arrow-left" onClick={() => leave(onBack)} style={PILL_BUTTON} disabled={saving}>
          Back
        </Button>
        <Button variant="primary" type="button" icon="arrow-right" iconPosition="right" onClick={() => leave(onNext)}
          style={PILL_BUTTON} disabled={saving}>
          {saving ? 'Saving…' : submitLabel}
        </Button>
      </div>
    </div>
  )
}
