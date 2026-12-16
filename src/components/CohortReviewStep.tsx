// Step 5 of the cohort form, Review & Create: everything entered so far, as it
// was saved, with an Edit button on each part that opens its step. Submit
// publishes the cohort and shows the link to share; a cohort that's already
// published shows its link here, and Done.
import { useState, type ReactNode } from 'react'
import { Button, Icon } from '@cohortly/ui'
import { useMutation, useQuery } from 'urql'
import { graphql } from '../gql'
import { priceLabel } from '../money'
import { PILL_BUTTON } from './buttonStyle'
import { JoinLink } from './JoinLink'

const CohortReviewQuery = graphql(`
  query CohortReview($id: ID!) {
    cohort(id: $id) {
      id
      title
      description
      imageUrl
      pricePaise
      capacity
      status
      joinUrl
      chapters {
        id
        title
        activities { id }
      }
    }
  }
`)

const SubmitCohortMutation = graphql(`
  mutation SubmitCohort($id: ID!) {
    submitCohort(id: $id) {
      cohort { id status joinUrl }
      errors { field message }
    }
  }
`)

function Section({ title, onEdit, children }: { title: string; onEdit: () => void; children: ReactNode }) {
  return (
    <section className="cohort-review__section">
      <div className="cohort-review__head">
        <h4 className="cohort-review__title">{title}</h4>
        <button type="button" className="cohort-review__edit" onClick={onEdit} aria-label={`Edit ${title}`}>
          <Icon name="pencil" size={14} /> Edit
        </button>
      </div>
      {children}
    </section>
  )
}

interface Props {
  cohortId: string
  // The steps' names; onEdit gets the index of the one to open.
  steps: string[]
  onEdit: (step: number) => void
  // The dialog's close button, and the title of this step.
  closeButton: ReactNode
  header: ReactNode
  onBack: () => void
  onSubmitted: () => void
  onClose: () => void
}

export function CohortReviewStep({ cohortId, steps, onEdit, closeButton, header, onBack, onSubmitted, onClose }: Props) {
  // Always fresh: the steps before this one have just changed it.
  const [{ data, fetching, error }] = useQuery({ query: CohortReviewQuery, variables: { id: cohortId }, requestPolicy: 'network-only' })
  const [{ fetching: submitting }, submitCohort] = useMutation(SubmitCohortMutation)
  const [problem, setProblem] = useState<string>()
  const [submittedUrl, setSubmittedUrl] = useState<string | null>(null)
  const cohort = data?.cohort

  async function submit() {
    if (submitting) return
    const result = await submitCohort({ id: cohortId })
    const payload = result.data?.submitCohort
    if (payload?.cohort) {
      setSubmittedUrl(payload.cohort.joinUrl ?? null)
      return onSubmitted()
    }
    setProblem(payload?.errors.map((item) => item.message).join(' ')
      || result.error?.graphQLErrors[0]?.message || 'Could not submit the cohort. Try again.')
  }

  if (submittedUrl) {
    return (
      <div className="cohort-modal__main">
        {closeButton}
        <div className="cohort-ready">
          <Icon name="circle-check" size={40} color="var(--teal-deep)" />
          <h3 className="cohort-modal__step-title">Your cohort is ready</h3>
          <p className="cohort-modal__step-lead">Share this link with your students. You can find it again on the cohort's page.</p>
          <JoinLink url={submittedUrl} />
        </div>
        <div className="cohort-modal__footer">
          <Button variant="primary" type="button" icon="check" onClick={onClose} style={PILL_BUTTON}>Done</Button>
        </div>
      </div>
    )
  }

  const footer = (
    <div className="cohort-modal__footer">
      {problem && <p className="cohort-modal__error" role="alert">{problem}</p>}
      <Button variant="secondary" type="button" icon="arrow-left" onClick={onBack} style={PILL_BUTTON}>Back</Button>
      {cohort?.status === 'published'
        ? <Button variant="primary" type="button" icon="check" onClick={onClose} style={PILL_BUTTON}>Done</Button>
        : (
          <Button variant="primary" type="button" icon="check" onClick={submit} style={PILL_BUTTON} disabled={!cohort || submitting}>
            {submitting ? 'Submitting…' : 'Submit'}
          </Button>
        )}
    </div>
  )

  if (!cohort || (fetching && !submitting)) {
    return (
      <div className="cohort-modal__main">
        {header}
        <p className="cohort-content__message cohort-modal__loading" role={error ? 'alert' : undefined}>
          {error ? error.message : fetching ? 'Loading…' : "This cohort isn't available."}
        </p>
        {footer}
      </div>
    )
  }

  return (
    <div className="cohort-modal__main">
      {header}
      <div className="cohort-review">
        {cohort.joinUrl && (
          <section className="cohort-review__section">
            <div className="cohort-review__head"><h4 className="cohort-review__title">Join link</h4></div>
            <JoinLink url={cohort.joinUrl} />
          </section>
        )}

        <Section title={steps[0]} onEdit={() => onEdit(0)}>
          <div className="cohort-review__details">
            <span className="cohort-image__preview">
              {cohort.imageUrl
                ? <img className="cohort-image__picture" src={cohort.imageUrl} alt="" />
                : <Icon name="image" size={22} color="var(--teal-deep)" />}
            </span>
            <div className="cohort-review__text">
              <p className="cohort-review__name">{cohort.title}</p>
              <p className="cohort-review__description">{cohort.description || 'No description'}</p>
            </div>
          </div>
        </Section>

        <Section title={steps[1]} onEdit={() => onEdit(1)}>
          {cohort.chapters.length === 0 ? <p className="cohort-review__description">No chapters yet</p> : (
            <ol className="cohort-review__chapters">
              {cohort.chapters.map((chapter) => (
                <li key={chapter.id} className="cohort-review__row">
                  <span className="cohort-review__value">{chapter.title}</span>
                  <span>{chapter.activities.length} {chapter.activities.length === 1 ? 'activity' : 'activities'}</span>
                </li>
              ))}
            </ol>
          )}
        </Section>

        <Section title={steps[2]} onEdit={() => onEdit(2)}>
          <dl className="cohort-review__list">
            <div className="cohort-review__row"><dt>Price per student</dt><dd className="cohort-review__value">{priceLabel(cohort.pricePaise)}</dd></div>
            <div className="cohort-review__row"><dt>Seats</dt><dd className="cohort-review__value">{cohort.capacity ?? 'Not set'}</dd></div>
          </dl>
        </Section>
      </div>
      {footer}
    </div>
  )
}
