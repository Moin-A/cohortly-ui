// The cohort form in a dialog (from the Create Cohort Modal design), for
// creating a cohort or editing one (pass `cohort`). Its five steps:
//
// 1. Basic Details: Next saves them (GraphQL createCohort, or updateCohort
//    once the cohort exists), then the image over REST (it's a file).
// 2. Chapters & Activities (CohortContentStep): add, rename and remove them;
//    each change is saved straight away, and Next saves a name still typed in.
// 3. Pricing & Seats (CohortPricingStep): Next saves them.
// 4. Settings: a placeholder, nothing to set yet.
// 5. Review & Create (CohortReviewStep): everything, with an Edit button per
//    step. A step opened from there returns there. Submit publishes the cohort
//    and shows its join link.
//
// Closing after anything was saved (Done, Cancel, × or Escape) hands the
// cohort to onSaved. With a name typed in step 2 but not saved, it asks first.
import { useCallback, useEffect, useId, useMemo, useRef, useState, type FormEvent, type ReactNode } from 'react'
import { Button, Icon } from '@cohortly/ui'
import { useMutation } from 'urql'
import { api, COHORT_IMAGE_MAX_BYTES, COHORT_IMAGE_TYPES } from '../api'
import { graphql } from '../gql'
import art from '../assets/illustrations/dashboard-greeting.webp'
import { PILL_BUTTON } from './buttonStyle'
import { CohortContentStep } from './CohortContentStep'
import { CohortPricingStep } from './CohortPricingStep'
import { CohortReviewStep } from './CohortReviewStep'
import './CohortFormModal.css'

const STEPS = ['Basic Details', 'Chapters & Activities', 'Pricing & Seats', 'Settings', 'Review & Create']
export const CONTENT_STEP = 1
const REVIEW = STEPS.length - 1
const DESCRIPTION_LIMIT = 500

const CreateCohortMutation = graphql(`
  mutation CreateCohort($title: String!, $description: String) {
    createCohort(title: $title, description: $description) {
      cohort {
        id
        title
      }
      errors {
        field
        message
      }
    }
  }
`)

const UpdateCohortMutation = graphql(`
  mutation UpdateCohort($id: ID!, $title: String!, $description: String) {
    updateCohort(id: $id, title: $title, description: $description) {
      cohort {
        id
        title
      }
      errors {
        field
        message
      }
    }
  }
`)

export interface SavedCohort {
  id: string
  title: string
}

// The cohort being edited, as the form needs it.
export interface EditableCohort extends SavedCohort {
  description?: string | null
  imageUrl?: string | null
}

// Messages for the form, by field ("title", "description", "image"); "form"
// for anything that isn't about one field.
type Errors = Partial<Record<string, string>>
const FORM_FIELDS = ['title', 'description']

function Field({ label, required, htmlFor, hint, error, children }: { label: ReactNode; required?: boolean; htmlFor?: string; hint?: ReactNode; error?: string; children: ReactNode }) {
  return (
    <div className="cohort-field">
      <label className="cohort-field__label" htmlFor={htmlFor}>
        {label}
        {required && <span className="cohort-field__required" aria-hidden="true"> *</span>}
        {hint}
      </label>
      {children}
      {error && <p className="cohort-field__error" role="alert">{error}</p>}
    </div>
  )
}

function imageProblem(file: File): string | undefined {
  if (!COHORT_IMAGE_TYPES.includes(file.type)) return 'Choose a JPEG, PNG or WebP image.'
  if (file.size > COHORT_IMAGE_MAX_BYTES) return 'Choose an image of 5 MB or smaller.'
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

export function CohortFormModal({ cohort: editing, initialStep = 0, onClose, onSaved }: {
  cohort?: EditableCohort
  initialStep?: number
  onClose: () => void
  onSaved?: (cohort: SavedCohort) => void
}) {
  const id = useId()
  const [step, setStep] = useState(initialStep)
  // Whether this step was opened from the review, to go back there after it.
  const [fromReview, setFromReview] = useState(false)
  const [title, setTitle] = useState(editing?.title ?? '')
  const [description, setDescription] = useState(editing?.description ?? '')
  // The cohort once it exists (from the start when editing): saving step 1
  // again updates it rather than creating another.
  const [cohortId, setCohortId] = useState(editing?.id ?? null)
  // The image the cohort has, a newly chosen one, and whether to remove it.
  const [currentImageUrl, setCurrentImageUrl] = useState(editing?.imageUrl ?? null)
  const [image, setImage] = useState<File | null>(null)
  const [removeImage, setRemoveImage] = useState(false)
  const [errors, setErrors] = useState<Errors>({})
  const [uploading, setUploading] = useState(false)
  // Whether anything was saved, so closing tells the page to refresh.
  const [changed, setChanged] = useState(false)
  // A chapter or activity name typed in step 2 but not saved yet.
  const [typed, setTyped] = useState<string>()
  const fileInput = useRef<HTMLInputElement>(null)
  const [creating, createCohort] = useMutation(CreateCohortMutation)
  const [updating, updateCohort] = useMutation(UpdateCohortMutation)
  const saving = creating.fetching || updating.fetching || uploading

  // A local URL for the chosen image's preview, released when it changes.
  const chosenPreview = useMemo(() => image && URL.createObjectURL(image), [image])
  useEffect(() => () => { if (chosenPreview) URL.revokeObjectURL(chosenPreview) }, [chosenPreview])
  const preview = chosenPreview ?? (removeImage ? null : currentImageUrl)

  function goTo(next: number) {
    setFromReview(false)
    setStep(next)
  }
  const goNext = () => goTo(fromReview ? REVIEW : step + 1)
  const goBack = () => goTo(fromReview ? REVIEW : step - 1)
  const nextLabel = fromReview ? 'Save & Review' : `Next: ${STEPS[step + 1]}`

  const clearError = (field: string) => setErrors((current) => ({ ...current, [field]: undefined }))

  function chooseImage(file: File | undefined) {
    if (!file) return
    const problem = imageProblem(file)
    setErrors((current) => ({ ...current, image: problem }))
    if (!problem) setImage(file)
  }

  // Closing after a save hands the cohort to the page (to open or refresh it).
  const close = useCallback(() => {
    if (typed && !window.confirm(`“${typed}” hasn't been saved yet. Close without saving it?`)) return
    if (changed && cohortId) onSaved?.({ id: cohortId, title: title.trim() })
    onClose()
  }, [typed, changed, cohortId, title, onSaved, onClose])

  // Step 1: save the details, then the image, then go on to step 2.
  async function saveDetails(event: FormEvent) {
    event.preventDefault()
    if (saving) return
    setErrors({})

    const details = { title: title.trim(), description: description.trim() || null }
    const result = cohortId ? await updateCohort({ id: cohortId, ...details }) : await createCohort(details)
    const payload = result.data && ('updateCohort' in result.data ? result.data.updateCohort : result.data.createCohort)
    if (result.error || !payload?.cohort) {
      const byField: Errors = {}
      for (const { field, message } of payload?.errors ?? []) byField[FORM_FIELDS.includes(field) ? field : 'form'] ??= message
      if (result.error) byField.form = result.error.graphQLErrors[0]?.message ?? 'Could not save the cohort. Try again.'
      return setErrors(byField)
    }
    const savedId = payload.cohort.id
    setCohortId(savedId)
    setChanged(true)

    // A new image replaces any old one; a removed one is deleted.
    if (image || (removeImage && currentImageUrl)) {
      setUploading(true)
      try {
        if (image) {
          setCurrentImageUrl((await api.cohorts.uploadImage(savedId, image)).image_url)
          setImage(null)
        } else {
          await api.cohorts.removeImage(savedId)
          setCurrentImageUrl(null)
        }
        setRemoveImage(false)
      } catch (error) {
        return setErrors({ image: `${error instanceof Error ? error.message : 'Image update failed'}. The details were saved; try the image again.` })
      } finally {
        setUploading(false)
      }
    }

    goNext()
  }

  // Escape closes; the page behind doesn't scroll while the dialog is open.
  useEffect(() => {
    const onKey = (event: KeyboardEvent) => event.key === 'Escape' && close()
    window.addEventListener('keydown', onKey)
    const overflow = document.body.style.overflow
    document.body.style.overflow = 'hidden'
    return () => {
      window.removeEventListener('keydown', onKey)
      document.body.style.overflow = overflow
    }
  }, [close])

  const closeButton = (
    <button type="button" className="cohort-modal__close" onClick={close} aria-label="Close">
      <Icon name="x" size={20} />
    </button>
  )

  // The top of every step after the first.
  const stepHeader = (lead: string) => (
    <>
      {closeButton}
      <p className="cohort-modal__step-count">Step {step + 1} of {STEPS.length}</p>
      <h3 className="cohort-modal__step-title">{STEPS[step]}</h3>
      <p className="cohort-modal__step-lead">{lead}</p>
    </>
  )

  return (
    <div className="cohort-modal__scrim" onClick={close}>
      <div className="cohort-modal" role="dialog" aria-modal="true" aria-labelledby={`${id}-title`}
        onClick={(event) => event.stopPropagation()}>
        <aside className="cohort-modal__side">
          <h2 className="cohort-modal__title" id={`${id}-title`}>{editing ? 'Edit Cohort' : 'Create Cohort'}</h2>
          <p className="cohort-modal__lead">
            {editing ? 'Update the details your learners see.' : 'Set up a new live cohort for your learners.'}
          </p>
          <Steps current={step} />
          <img className="cohort-modal__art" src={art} width={640} height={285} alt="" />
        </aside>

        {step === 0 ? (
          <form className="cohort-modal__main" onSubmit={saveDetails}>
            {closeButton}
            <p className="cohort-modal__step-count">Step 1 of {STEPS.length}</p>
            <h3 className="cohort-modal__step-title">Basic Details</h3>
            <p className="cohort-modal__step-lead">
              {editing ? "Your cohort's title, description and image." : 'Add the core information about your cohort.'}
            </p>

            <div className="cohort-modal__fields">
              <Field label="Cohort Title" required htmlFor={`${id}-name`} error={errors.title}>
                <input id={`${id}-name`} className="cohort-input" value={title} required aria-invalid={!!errors.title}
                  onChange={(event) => { setTitle(event.target.value); clearError('title') }} placeholder="e.g. Design Thinking Workshop" />
              </Field>

              <Field label="Description" required htmlFor={`${id}-description`} error={errors.description}>
                <div className="cohort-textarea">
                  <textarea id={`${id}-description`} className="cohort-input cohort-input--textarea" rows={3} required
                    aria-invalid={!!errors.description} maxLength={DESCRIPTION_LIMIT} value={description}
                    onChange={(event) => { setDescription(event.target.value); clearError('description') }}
                    placeholder="What will learners do and take away?" />
                  <span className="cohort-textarea__count">{description.length} / {DESCRIPTION_LIMIT}</span>
                </div>
              </Field>

              <Field label="Cohort Image" error={errors.image}>
                <div className="cohort-image">
                  <span className="cohort-image__preview">
                    {preview
                      ? <img className="cohort-image__picture" src={preview} alt="" />
                      : <Icon name="image" size={22} color="var(--teal-deep)" />}
                  </span>
                  <input ref={fileInput} type="file" accept={COHORT_IMAGE_TYPES.join(',')} hidden
                    onChange={(event) => { chooseImage(event.target.files?.[0]); event.target.value = '' }} />
                  <Button variant="secondary" icon="upload" type="button" style={PILL_BUTTON}
                    onClick={() => fileInput.current?.click()} disabled={saving}>
                    {preview ? 'Change' : 'Upload'}
                  </Button>
                  {preview && (
                    <Button variant="secondary" type="button" style={PILL_BUTTON} disabled={saving}
                      onClick={() => { setImage(null); setRemoveImage(true); clearError('image') }}>
                      Remove
                    </Button>
                  )}
                </div>
              </Field>
            </div>

            <div className="cohort-modal__footer">
              {errors.form && <p className="cohort-modal__error" role="alert">{errors.form}</p>}
              {fromReview
                ? <Button variant="secondary" type="button" icon="arrow-left" onClick={goBack} style={PILL_BUTTON}>Back</Button>
                : <Button variant="secondary" type="button" onClick={close} style={PILL_BUTTON}>Cancel</Button>}
              <Button variant="primary" type="submit" icon="arrow-right" iconPosition="right" style={PILL_BUTTON} disabled={saving}>
                {saving ? 'Saving…' : nextLabel}
              </Button>
            </div>
          </form>
        ) : step === 1 ? cohortId && (
          <CohortContentStep cohortId={cohortId} header={stepHeader('Group the cohort into chapters, and add what learners do in each.')}
            submitLabel={nextLabel} onBack={goBack} onNext={goNext} onChange={() => setChanged(true)} onTyped={setTyped} />
        ) : step === 2 ? cohortId && (
          <CohortPricingStep cohortId={cohortId} header={stepHeader('What students pay to join, and how many can.')}
            submitLabel={nextLabel} onBack={goBack}
            onSaved={() => { setChanged(true); goNext() }} />
        ) : step === 3 ? (
          <div className="cohort-modal__main">
            {stepHeader('Extra options for your cohort.')}
            <p className="cohort-content__message cohort-modal__loading">Nothing to set here yet. Settings are coming soon.</p>
            <div className="cohort-modal__footer">
              <Button variant="secondary" type="button" icon="arrow-left" onClick={goBack} style={PILL_BUTTON}>Back</Button>
              <Button variant="primary" type="button" icon="arrow-right" iconPosition="right" onClick={goNext} style={PILL_BUTTON}>
                {nextLabel}
              </Button>
            </div>
          </div>
        ) : cohortId && (
          <CohortReviewStep cohortId={cohortId} steps={STEPS} closeButton={closeButton}
            header={stepHeader('Check everything, and change what you need to.')}
            onEdit={(index) => { setFromReview(true); setStep(index) }}
            onBack={goBack} onSubmitted={() => setChanged(true)} onClose={close} />
        )}
      </div>
    </div>
  )
}
