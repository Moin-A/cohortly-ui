// Step 3 of the cohort form, Pricing & Seats: what a student pays to join, and
// how many can. The teacher's plan decides both, and the API says how:
// canCharge (a Free teacher's cohorts are always free) and maxCapacity (the
// plan's seats, less those in their other cohorts).
import { useId, useState, type FormEvent, type ReactNode } from 'react'
import { Button, Icon } from '@cohortly/ui'
import { useMutation, useQuery } from 'urql'
import { graphql } from '../gql'
import type { CohortPricingQuery as CohortPricing } from '../gql/graphql'
import { PILL_BUTTON } from './buttonStyle'

const CohortPricingQuery = graphql(`
  query CohortPricing($id: ID!) {
    cohort(id: $id) {
      id
      pricePaise
      capacity
      maxCapacity
      studentCount
      canCharge
    }
  }
`)

const UpdateCohortPricingMutation = graphql(`
  mutation UpdateCohortPricing($id: ID!, $pricePaise: Int!, $capacity: Int) {
    updateCohort(id: $id, pricePaise: $pricePaise, capacity: $capacity) {
      cohort { id pricePaise capacity }
      errors { field message }
    }
  }
`)

type Pricing = NonNullable<CohortPricing['cohort']>
interface Props {
  // The dialog's close button and step title.
  header: ReactNode
  submitLabel: string
  onBack: () => void
  onSaved: () => void
}

function seatsHint({ maxCapacity, studentCount }: Pricing): string {
  const enrolled = studentCount > 0 ? ` ${studentCount} already enrolled.` : ''
  if (maxCapacity == null) return `As many as you like.${enrolled}`
  if (maxCapacity === 0) return `Your other cohorts use all of your plan's seats. Lower theirs, or upgrade for more.${enrolled}`
  return `Your plan has up to ${maxCapacity} ${maxCapacity === 1 ? 'seat' : 'seats'} for this cohort.${enrolled}`
}

function PricingForm({ cohort, header, submitLabel, onBack, onSaved }: Props & { cohort: Pricing }) {
  const id = useId()
  const [price, setPrice] = useState(cohort.pricePaise ? String(cohort.pricePaise / 100) : '')
  const [seats, setSeats] = useState(cohort.capacity ? String(cohort.capacity) : '')
  const [errors, setErrors] = useState<{ pricePaise?: string; capacity?: string; form?: string }>({})
  const [{ fetching: saving }, updateCohort] = useMutation(UpdateCohortPricingMutation)

  async function save(event: FormEvent) {
    event.preventDefault()
    if (saving) return
    const result = await updateCohort({
      id: cohort.id,
      pricePaise: Math.round(Number(price || 0) * 100),
      capacity: seats ? Number(seats) : null,
    })
    const payload = result.data?.updateCohort
    if (payload?.cohort) return onSaved()

    const found: typeof errors = {}
    for (const { field, message } of payload?.errors ?? []) {
      found[field === 'pricePaise' || field === 'capacity' ? field : 'form'] ??= message
    }
    if (result.error) found.form = result.error.graphQLErrors[0]?.message ?? 'Could not save. Try again.'
    setErrors(found)
  }

  return (
    <form className="cohort-modal__main" onSubmit={save}>
      {header}
      <div className="cohort-modal__fields">
        <div className="cohort-field">
          <label className="cohort-field__label" htmlFor={`${id}-price`}>Price per student</label>
          <div className="cohort-price">
            <span className="cohort-price__symbol" aria-hidden="true">₹</span>
            <input id={`${id}-price`} className="cohort-input cohort-price__input" type="number" inputMode="numeric" min={0} step={1}
              value={price} placeholder="0" disabled={!cohort.canCharge} aria-invalid={!!errors.pricePaise} aria-describedby={`${id}-price-hint`}
              onChange={(event) => { setPrice(event.target.value); setErrors((current) => ({ ...current, pricePaise: undefined })) }} />
          </div>
          <p className="cohort-field__hint" id={`${id}-price-hint`}>
            {cohort.canCharge ? 'Leave empty to make it free.' : (
              <><Icon name="lock" size={14} /> Cohorts are free to join on your plan. Upgrade to charge for them.</>
            )}
          </p>
          {errors.pricePaise && <p className="cohort-field__error" role="alert">{errors.pricePaise}</p>}
        </div>

        <div className="cohort-field">
          <label className="cohort-field__label" htmlFor={`${id}-seats`}>Seats</label>
          <input id={`${id}-seats`} className="cohort-input" type="number" inputMode="numeric" min={1} step={1}
            value={seats} placeholder="e.g. 20" aria-invalid={!!errors.capacity} aria-describedby={`${id}-seats-hint`}
            onChange={(event) => { setSeats(event.target.value); setErrors((current) => ({ ...current, capacity: undefined })) }} />
          <p className="cohort-field__hint" id={`${id}-seats-hint`}>{seatsHint(cohort)}</p>
          {errors.capacity && <p className="cohort-field__error" role="alert">{errors.capacity}</p>}
        </div>
      </div>

      <div className="cohort-modal__footer">
        {errors.form && <p className="cohort-modal__error" role="alert">{errors.form}</p>}
        <Button variant="secondary" type="button" icon="arrow-left" onClick={onBack} style={PILL_BUTTON}>Back</Button>
        <Button variant="primary" type="submit" icon="arrow-right" iconPosition="right" style={PILL_BUTTON} disabled={saving}>
          {saving ? 'Saving…' : submitLabel}
        </Button>
      </div>
    </form>
  )
}

export function CohortPricingStep({ cohortId, ...props }: Props & { cohortId: string }) {
  // Always fresh: the seats left depend on the teacher's other cohorts.
  const [{ data, error }] = useQuery({ query: CohortPricingQuery, variables: { id: cohortId }, requestPolicy: 'network-only' })
  if (data?.cohort) return <PricingForm cohort={data.cohort} {...props} />

  return (
    <div className="cohort-modal__main">
      {props.header}
      <p className="cohort-content__message cohort-modal__loading" role={error ? 'alert' : undefined}>
        {error ? error.message : data ? "This cohort isn't available." : 'Loading…'}
      </p>
      <div className="cohort-modal__footer">
        <Button variant="secondary" type="button" icon="arrow-left" onClick={props.onBack} style={PILL_BUTTON}>Back</Button>
      </div>
    </div>
  )
}
