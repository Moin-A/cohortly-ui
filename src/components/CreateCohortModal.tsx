// "Create Cohort" (from the Create Cohort Modal design): a five-step form in
// a dialog. Only step 1, Basic Details, is drawn, and nothing is saved yet:
// the fields are local state, Next does nothing, and Cancel / × / Escape
// close the dialog.
import { useEffect, useId, useState, type ReactNode } from 'react'
import { Button, Icon } from '@cohortly/ui'
import art from '../assets/illustrations/dashboard-greeting.webp'
import { PILL_BUTTON } from './buttonStyle'
import './CreateCohortModal.css'

const STEPS = ['Basic Details', 'Chapters & Activities', 'Pricing & Seats', 'Settings', 'Review & Create']
const DESCRIPTION_LIMIT = 500

function Field({ label, required, htmlFor, hint, children }: { label: ReactNode; required?: boolean; htmlFor?: string; hint?: ReactNode; children: ReactNode }) {
  return (
    <div className="cohort-field">
      <label className="cohort-field__label" htmlFor={htmlFor}>
        {label}
        {required && <span className="cohort-field__required" aria-hidden="true"> *</span>}
        {hint}
      </label>
      {children}
    </div>
  )
}

function Steps({ current }: { current: number }) {
  return (
    <ol className="cohort-steps">
      {STEPS.map((step, index) => (
        <li key={step} className="cohort-steps__step" aria-current={index === current ? 'step' : undefined}>
          <span className="cohort-steps__number">{index + 1}</span>
          {step}
        </li>
      ))}
    </ol>
  )
}

export function CreateCohortModal({ onClose }: { onClose: () => void }) {
  const id = useId()
  const [title, setTitle] = useState('')
  const [description, setDescription] = useState('')

  // Escape closes; the page behind doesn't scroll while the dialog is open.
  useEffect(() => {
    const close = (event: KeyboardEvent) => event.key === 'Escape' && onClose()
    window.addEventListener('keydown', close)
    const overflow = document.body.style.overflow
    document.body.style.overflow = 'hidden'
    return () => {
      window.removeEventListener('keydown', close)
      document.body.style.overflow = overflow
    }
  }, [onClose])

  return (
    <div className="cohort-modal__scrim" onClick={onClose}>
      <div className="cohort-modal" role="dialog" aria-modal="true" aria-labelledby={`${id}-title`}
        onClick={(event) => event.stopPropagation()}>
        <aside className="cohort-modal__side">
          <h2 className="cohort-modal__title" id={`${id}-title`}>Create Cohort</h2>
          <p className="cohort-modal__lead">Set up a new live cohort for your learners.</p>
          <Steps current={0} />
          <img className="cohort-modal__art" src={art} width={640} height={285} alt="" />
        </aside>

        <form className="cohort-modal__main" onSubmit={(event) => event.preventDefault()}>
          <button type="button" className="cohort-modal__close" onClick={onClose} aria-label="Close">
            <Icon name="x" size={20} />
          </button>
          <p className="cohort-modal__step-count">Step 1 of {STEPS.length}</p>
          <h3 className="cohort-modal__step-title">Basic Details</h3>
          <p className="cohort-modal__step-lead">Add the core information about your cohort.</p>

          <div className="cohort-modal__fields">
            <Field label="Cohort Title" required htmlFor={`${id}-name`}>
              <input id={`${id}-name`} className="cohort-input" value={title} required
                onChange={(event) => setTitle(event.target.value)} placeholder="e.g. Design Thinking Workshop" />
            </Field>

            <Field label="Description" required htmlFor={`${id}-description`}>
              <div className="cohort-textarea">
                <textarea id={`${id}-description`} className="cohort-input cohort-input--textarea" rows={3} required
                  maxLength={DESCRIPTION_LIMIT} value={description} onChange={(event) => setDescription(event.target.value)}
                  placeholder="What will learners do and take away?" />
                <span className="cohort-textarea__count">{description.length} / {DESCRIPTION_LIMIT}</span>
              </div>
            </Field>

            <Field label="Cohort Image">
              <div className="cohort-image">
                <span className="cohort-image__preview"><Icon name="image" size={22} color="var(--teal-deep)" /></span>
                <Button variant="secondary" icon="upload" type="button" style={PILL_BUTTON}>Change</Button>
              </div>
            </Field>
          </div>

          <div className="cohort-modal__footer">
            <Button variant="secondary" type="button" onClick={onClose} style={PILL_BUTTON}>Cancel</Button>
            <Button variant="primary" type="submit" icon="arrow-right" iconPosition="right" style={PILL_BUTTON}>
              Next: Chapters &amp; Activities
            </Button>
          </div>
        </form>
      </div>
    </div>
  )
}
