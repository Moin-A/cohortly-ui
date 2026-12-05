import { useState, type FormEvent } from 'react'
import { Button, TextInput } from '@cohortly/ui'
import { useMutation, useQuery } from 'urql'
import { graphql } from '../gql'

const ProfileQuery = graphql(`
  query Profile {
    viewer {
      id
      email
      name
    }
  }
`)

const UpdateProfileMutation = graphql(`
  mutation UpdateProfile($name: String!) {
    updateProfile(name: $name) {
      viewer {
        id
        name
      }
      errors {
        field
        message
      }
    }
  }
`)

export function Profile() {
  const [{ data, fetching, error }] = useQuery({ query: ProfileQuery })
  const [saving, updateProfile] = useMutation(UpdateProfileMutation)
  const [draft, setDraft] = useState<string | null>(null)
  const [fieldErrors, setFieldErrors] = useState<string[]>([])

  if (fetching) return <p>Loading profile…</p>
  if (error) return <p role="alert">{error.message}</p>
  const viewer = data?.viewer
  if (!viewer) return <p>Sign in to see your profile.</p>

  const name = draft ?? viewer.name ?? ''

  async function save(event: FormEvent) {
    event.preventDefault()
    const result = await updateProfile({ name })
    const errors = result.data?.updateProfile.errors ?? []
    setFieldErrors(result.error ? [result.error.message] : errors.map((e) => e.message))
    if (!result.error && errors.length === 0) setDraft(null)
  }

  return (
    <form className="panel" onSubmit={save}>
      <h2>Profile</h2>
      <TextInput label="Email" value={viewer.email} disabled />
      <TextInput
        label="Name"
        value={name}
        onChange={(e) => setDraft(e.target.value)}
        placeholder="Your name"
        error={fieldErrors.join(' ') || undefined}
      />
      <Button type="submit" disabled={saving.fetching || draft === null}>
        {saving.fetching ? 'Saving…' : 'Save'}
      </Button>
    </form>
  )
}
