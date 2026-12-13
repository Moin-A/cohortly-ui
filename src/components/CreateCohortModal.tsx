// "Create Cohort" (from the Create Cohort Modal design): a five-step form in
// a dialog. Only step 1, Basic Details, is drawn. Next creates the cohort
// (GraphQL createCohort), then uploads the chosen image (REST, since it's a
// file) and hands the new cohort to onCreated. Cancel / × / Escape close it.
import { useEffect, useId, useMemo, useRef, useState, type FormEvent, type ReactNode } from 'react'
import { Button, Icon } from '@cohortly/ui'
import { useMutation } from 'urql'
import { api, COHORT_IMAGE_MAX_BYTES, COHORT_IMAGE_TYPES } from '../api'
import { graphql } from '../gql'
import art from '../assets/illustrations/dashboard-greeting.webp'
import { PILL_BUTTON } from './buttonStyle'
import './CreateCohortModal.css'

const STEPS = ['Basic Details', 'Chapters & Activities', 'Pricing & Seats', 'Settings', 'Review & Create']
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

export interface CreatedCohort {
  id: string
  title: string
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

export function CreateCohortModal({ onClose, onCreated }: { onClose: () => void; onCreated?: (cohort: CreatedCohort) => void }) {
  const id = useId()
  const [title, setTitle] = useState('')
  const [description, setDescription] = useState('')
  const [image, setImage] = useState<File | null>(null)
  const [errors, setErrors] = useState<Errors>({})
  const [uploading, setUploading] = useState(false)
  // Set once the cohort exists, so a retry after a failed image upload
  // doesn't create it twice.
  const [created, setCreated] = useState<CreatedCohort | null>(null)
  const fileInput = useRef<HTMLInputElement>(null)
  const [creating, createCohort] = useMutation(CreateCohortMutation)
  const saving = creating.fetching || uploading

  // A local URL for the chosen image's preview, released when it changes.
  const preview = useMemo(() => image && URL.createObjectURL(image), [image])
  useEffect(() => () => { if (preview) URL.revokeObjectURL(preview) }, [preview])

  const clearError = (field: string) => setErrors((current) => ({ ...current, [field]: undefined }))

  function chooseImage(file: File | undefined) {
    if (!file) return
    const problem = imageProblem(file)
    setErrors((current) => ({ ...current, image: problem }))
    if (!problem) setImage(file)
  }

  async function submit(event: FormEvent) {
    event.preventDefault()
    if (saving) return
    setErrors({})

    let cohort = created
    if (!cohort) {
      const result = await createCohort({ title: title.trim(), description: description.trim() || null })
      const fieldErrors = result.data?.createCohort.errors ?? []
      if (result.error || !result.data?.createCohort.cohort) {
        const byField: Errors = {}
        for (const { field, message } of fieldErrors) byField[FORM_FIELDS.includes(field) ? field : 'form'] ??= message
        if (result.error) byField.form = result.error.graphQLErrors[0]?.message ?? 'Could not create the cohort. Try again.'
        return setErrors(byField)
      }
      cohort = result.data.createCohort.cohort
      setCreated(cohort)
    }

    if (image) {
      setUploading(true)
      try {
        await api.cohorts.uploadImage(cohort.id, image)
      } catch (error) {
        setUploading(false)
        return setErrors({ image: `${error instanceof Error ? error.message : 'Upload failed'}. The cohort was created; try the image again or remove it.` })
      }
      setUploading(false)
    }

    onCreated?.(cohort)
    onClose()
  }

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

        <form className="cohort-modal__main" onSubmit={submit}>
          <button type="button" className="cohort-modal__close" onClick={onClose} aria-label="Close">
            <Icon name="x" size={20} />
          </button>
          <p className="cohort-modal__step-count">Step 1 of {STEPS.length}</p>
          <h3 className="cohort-modal__step-title">Basic Details</h3>
          <p className="cohort-modal__step-lead">Add the core information about your cohort.</p>

          <div className="cohort-modal__fields">
            <Field label="Cohort Title" required htmlFor={`${id}-name`} error={errors.title}>
              <input id={`${id}-name`} className="cohort-input" value={title} required disabled={!!created}
                aria-invalid={!!errors.title}
                onChange={(event) => { setTitle(event.target.value); clearError('title') }} placeholder="e.g. Design Thinking Workshop" />
            </Field>

            <Field label="Description" required htmlFor={`${id}-description`} error={errors.description}>
              <div className="cohort-textarea">
                <textarea id={`${id}-description`} className="cohort-input cohort-input--textarea" rows={3} required
                  disabled={!!created} aria-invalid={!!errors.description}
                  maxLength={DESCRIPTION_LIMIT} value={description} onChange={(event) => { setDescription(event.target.value); clearError('description') }}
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
                  {image ? 'Change' : 'Upload'}
                </Button>
                {image && (
                  <Button variant="secondary" type="button" style={PILL_BUTTON} disabled={saving}
                    onClick={() => { setImage(null); clearError('image') }}>
                    Remove
                  </Button>
                )}
              </div>
            </Field>
          </div>

          <div className="cohort-modal__footer">
            {errors.form && <p className="cohort-modal__error" role="alert">{errors.form}</p>}
            <Button variant="secondary" type="button" onClick={onClose} style={PILL_BUTTON}>Cancel</Button>
            <Button variant="primary" type="submit" icon="arrow-right" iconPosition="right" style={PILL_BUTTON} disabled={saving}>
              {saving ? 'Creating…' : 'Next: Chapters & Activities'}
            </Button>
          </div>
        </form>
      </div>
    </div>
  )
}
