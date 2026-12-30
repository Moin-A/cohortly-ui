// The AI Tutor: a button that opens a chat about a class recording, beside the
// page (over the whole screen on phones). CohortsPage holds whether it's open,
// to make room for it. Each question is sent on its own. The
// conversation stays while you're on this cohort, even with the chat closed,
// and isn't saved.
import { useEffect, useId, useRef, useState, type FormEvent, type KeyboardEvent } from 'react'
import { createPortal } from 'react-dom'
import { AnimatePresence, motion } from 'motion/react'
import { Button, Icon } from '@cohortly/ui'
import { api, ApiError } from '../api'
import robotArt from '../assets/illustrations/tutor-robot.svg'
import { PILL_BUTTON } from './buttonStyle'
import './CohortChat.css'

// Rails turns down longer ones (Globals::TRANSCRIPT_SEARCH_QUERY_MAX_LENGTH).
const QUESTION_MAX_LENGTH = 500

// To start from, before the first question.
const SUGGESTIONS = ['Summarize the class', 'What are the key takeaways?', 'Explain the main concept simply', 'What examples were used?']

const ASK_BUTTON = { ...PILL_BUTTON, background: 'var(--teal-tint)', borderColor: 'transparent' }

// The panel slides in from the right, and back out.
const PANEL = {
  hidden: { opacity: 0, x: 40 },
  shown: { opacity: 1, x: 0 },
}

// New messages ease up into place.
const MESSAGE = { initial: { opacity: 0, y: 10 }, animate: { opacity: 1, y: 0 }, transition: { duration: 0.25 } }

// Waiting for its answer while it has neither an answer nor an error.
type Exchange = { question: string; answer?: string; error?: string }

// Rails' own message when it sent one; never "POST /api/… failed with 404".
function problem(error: unknown): string {
  const details = error instanceof ApiError ? (error.details as { error?: unknown } | null) : null
  return typeof details?.error === 'string' ? details.error : "Couldn't get an answer."
}

// Without a recordingId there's nothing to ask about yet.
type CohortChatProps = { recordingId?: string; open: boolean; onOpenChange: (open: boolean) => void }

export function CohortChat({ recordingId, open, onOpenChange }: CohortChatProps) {
  const id = useId()
  const [draft, setDraft] = useState('')
  const [exchanges, setExchanges] = useState<Exchange[]>([])
  const messages = useRef<HTMLDivElement>(null)

  const waiting = exchanges.some(({ answer, error }) => answer === undefined && error === undefined)

  // Keep the newest message in view.
  useEffect(() => {
    if (messages.current) messages.current.scrollTop = messages.current.scrollHeight
  }, [open, exchanges])

  useEffect(() => {
    if (!open) return
    const onKey = (event: globalThis.KeyboardEvent) => event.key === 'Escape' && onOpenChange(false)
    window.addEventListener('keydown', onKey)
    return () => window.removeEventListener('keydown', onKey)
  }, [open, onOpenChange])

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
      <Button variant="secondary" size="sm" icon="sparkles" style={ASK_BUTTON} onClick={() => onOpenChange(true)}>Ask AI Tutor</Button>

      {/* In the body: the cohort is moved with a transform, which would carry a
          fixed panel inside it along. */}
      {createPortal(
        <AnimatePresence>
          {open && (
            <motion.section className="cohort-chat" role="dialog" aria-labelledby={`${id}-title`}
              variants={PANEL} initial="hidden" animate="shown" exit="hidden" transition={{ duration: 0.25, ease: 'easeOut' }}>
              <header className="cohort-chat__header">
                <span className="cohort-chat__badge"><Icon name="sparkle" size={20} style={{ fill: 'currentColor' }} aria-hidden="true" /></span>
                <div className="cohort-chat__heading">
                  <h2 className="cohort-chat__title" id={`${id}-title`}>AI Tutor</h2>
                  <p className="cohort-chat__lead">Your cohort learning assistant</p>
                </div>
                <button type="button" className="cohort-chat__close" onClick={() => onOpenChange(false)} aria-label="Close">
                  <Icon name="x" size={20} />
                </button>
              </header>

              <div className="cohort-chat__messages" role="log" ref={messages}>
                {exchanges.length === 0 && (
                  <>
                    <div className="cohort-chat__hero">
                      <img className="cohort-chat__robot" src={robotArt} width={1410} height={885} alt="" />
                      <div className="cohort-chat__hello">
                        <p className="cohort-chat__hello-title">{recordingId ? 'Ask me anything about your class!' : 'No recorded class yet'}</p>
                        <p>
                          {recordingId
                            ? 'I can explain concepts or answer doubts from the recording.'
                            : 'Once a class has been recorded, you can ask me about it here.'}
                        </p>
                      </div>
                    </div>
                    {recordingId && (
                      <div className="cohort-chat__try">
                        <h3 className="cohort-chat__try-title">Try asking…</h3>
                        <ul className="cohort-chat__suggestions">
                          {SUGGESTIONS.map((question) => (
                            <li key={question}>
                              <button type="button" className="cohort-chat__suggestion" onClick={() => ask(question, 0)}>
                                <Icon name="circle-arrow-right" size={20} color="var(--blue)" aria-hidden="true" />
                                {question}
                              </button>
                            </li>
                          ))}
                        </ul>
                      </div>
                    )}
                  </>
                )}
                {/* Only new ones: not the whole conversation each time it's reopened. */}
                <AnimatePresence initial={false}>
                  {exchanges.map(({ question, answer, error }, index) => (
                    <div key={index} className="cohort-chat__exchange">
                      <motion.p className="cohort-chat__question" {...MESSAGE}>{question}</motion.p>
                      {answer !== undefined ? (
                        <motion.p key="answer" className="cohort-chat__answer" {...MESSAGE}>{answer}</motion.p>
                      ) : error !== undefined ? (
                        <motion.p key="error" className="cohort-chat__answer cohort-chat__answer--error" {...MESSAGE}>
                          {error}{' '}
                          <button type="button" className="cohort-chat__retry" disabled={waiting} onClick={() => ask(question, index)}>Try again</button>
                        </motion.p>
                      ) : (
                        <motion.p key="waiting" className="cohort-chat__answer cohort-chat__answer--waiting" {...MESSAGE}>
                          Looking through the class
                          <span className="cohort-chat__dots" aria-hidden="true"><span /><span /><span /></span>
                        </motion.p>
                      )}
                    </div>
                  ))}
                </AnimatePresence>
              </div>

              {recordingId && (
                <footer className="cohort-chat__footer">
                  <form className="cohort-chat__form" onSubmit={send}>
                    <textarea className="cohort-chat__input" aria-label="Your question" placeholder="Ask a question…" rows={1} autoFocus
                      maxLength={QUESTION_MAX_LENGTH} value={draft} onChange={(event) => setDraft(event.target.value)} onKeyDown={onInputKey} />
                    <button type="submit" className="cohort-chat__send" disabled={waiting || !draft.trim()} aria-label="Send">
                      <Icon name="send" size={18} />
                    </button>
                  </form>
                  <p className="cohort-chat__note"><Icon name="info" size={14} color="var(--blue)" aria-hidden="true" /> Answers are based on your class recording and assignments.</p>
                </footer>
              )}
            </motion.section>
          )}
        </AnimatePresence>,
        document.body,
      )}
    </>
  )
}
