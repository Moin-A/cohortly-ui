// Ask about a class recording: a button that opens a chat beside the page
// (over the whole screen on phones). Each question is sent on its own. The
// conversation stays while you're on this cohort, even with the chat closed,
// and isn't saved.
import { useEffect, useId, useRef, useState, type FormEvent, type KeyboardEvent } from 'react'
import { Button, Icon } from '@cohortly/ui'
import { api, ApiError } from '../api'
import { PILL_BUTTON } from './buttonStyle'
import './CohortChat.css'

// Rails turns down longer ones (Globals::TRANSCRIPT_SEARCH_QUERY_MAX_LENGTH).
const QUESTION_MAX_LENGTH = 500

// Waiting for its answer while it has neither an answer nor an error.
type Exchange = { question: string; answer?: string; error?: string }

// Rails' own message when it sent one; never "POST /api/… failed with 404".
function problem(error: unknown): string {
  const details = error instanceof ApiError ? (error.details as { error?: unknown } | null) : null
  return typeof details?.error === 'string' ? details.error : "Couldn't get an answer."
}

// Without a recordingId there's nothing to ask about yet.
export function CohortChat({ recordingId }: { recordingId?: string }) {
  const id = useId()
  const [open, setOpen] = useState(false)
  const [draft, setDraft] = useState('')
  const [exchanges, setExchanges] = useState<Exchange[]>([])
  const end = useRef<HTMLDivElement>(null)

  const waiting = exchanges.some(({ answer, error }) => answer === undefined && error === undefined)

  // Keep the newest message in view.
  useEffect(() => {
    if (open) end.current?.scrollIntoView({ block: 'end' })
  }, [open, exchanges])

  useEffect(() => {
    if (!open) return
    const onKey = (event: globalThis.KeyboardEvent) => event.key === 'Escape' && setOpen(false)
    window.addEventListener('keydown', onKey)
    return () => window.removeEventListener('keydown', onKey)
  }, [open])

  // Puts the question at this place in the conversation, then its answer.
  async function ask(question: string, index: number) {
    if (!recordingId) return
    const put = (exchange: Exchange) => setExchanges((current) => [...current.slice(0, index), exchange, ...current.slice(index + 1)])
    put({ question })
    try {
      const { answer } = await api.search.ask(recordingId, question)
      put({ question, answer })
    } catch (error) {
      put({ question, error: problem(error) })
    }
  }

  function send(event?: FormEvent) {
    event?.preventDefault()
    const question = draft.trim()
    if (!question || waiting) return
    setDraft('')
    ask(question, exchanges.length)
  }

  // Enter sends, Shift+Enter starts a new line.
  function onInputKey(event: KeyboardEvent) {
    if (event.key !== 'Enter' || event.shiftKey || event.nativeEvent.isComposing) return
    event.preventDefault()
    send()
  }

  return (
    <>
      <Button variant="secondary" size="sm" icon="message-circle" style={PILL_BUTTON} onClick={() => setOpen(true)}>Ask</Button>

      {open && (
        <section className="cohort-chat" role="dialog" aria-labelledby={`${id}-title`}>
          <header className="cohort-chat__header">
            <h2 className="cohort-chat__title" id={`${id}-title`}>Ask about your class</h2>
            <button type="button" className="cohort-chat__close" onClick={() => setOpen(false)} aria-label="Close">
              <Icon name="x" size={20} />
            </button>
          </header>

          <div className="cohort-chat__messages" role="log">
            {exchanges.length === 0 && (
              <p className="cohort-chat__empty">
                {recordingId ? 'Ask about anything covered in the class recording.' : 'No recorded class to ask about yet.'}
              </p>
            )}
            {exchanges.map(({ question, answer, error }, index) => (
              <div key={index} className="cohort-chat__exchange">
                <p className="cohort-chat__question">{question}</p>
                {answer !== undefined ? (
                  <p className="cohort-chat__answer">{answer}</p>
                ) : error !== undefined ? (
                  <p className="cohort-chat__answer cohort-chat__answer--error">
                    {error}{' '}
                    <button type="button" className="cohort-chat__retry" disabled={waiting} onClick={() => ask(question, index)}>Try again</button>
                  </p>
                ) : (
                  <p className="cohort-chat__answer cohort-chat__answer--waiting">Looking through the class…</p>
                )}
              </div>
            ))}
            <div ref={end} />
          </div>

          {recordingId && (
            <form className="cohort-chat__form" onSubmit={send}>
              <textarea className="cohort-chat__input" aria-label="Your question" placeholder="Type a question…" rows={2} autoFocus
                maxLength={QUESTION_MAX_LENGTH} value={draft} onChange={(event) => setDraft(event.target.value)} onKeyDown={onInputKey} />
              <button type="submit" className="cohort-chat__send" disabled={waiting || !draft.trim()} aria-label="Send">
                <Icon name="send-horizontal" size={18} />
              </button>
            </form>
          )}
        </section>
      )}
    </>
  )
}
