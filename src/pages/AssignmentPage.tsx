// An assignment's document (/cohorts/:cohortId/assignments/:activityId). The
// cohort's teacher writes it here in a rich text editor. It saves by itself as
// a draft, and its students read what was last published. It always starts
// with a heading, which can be reworded but not removed: search splits
// documents by heading. App loads this page only when it's opened, as the
// editor is large.
import { useId, useState, type ReactNode } from 'react'
import { Link, useLocation, useNavigate, useParams } from 'react-router'
import { Placeholder } from '@tiptap/extensions'
import { EditorContent, Node, useEditor, useEditorState, type Editor } from '@tiptap/react'
import StarterKit from '@tiptap/starter-kit'
import { useMutation, useQuery } from 'urql'
import { Button, Icon } from '@cohortly/ui'
import { COMPACT_PILL_BUTTON } from '../components/buttonStyle'
import { graphql } from '../gql'
import type { AssignmentQuery } from '../gql/graphql'
import { useAutosave } from '../hooks/useAutosave'
import './AssignmentPage.css'

const AssignmentQueryDoc = graphql(`
  query Assignment($cohortId: ID!, $id: ID!) {
    cohort(id: $cohortId) { id title canEdit }
    activity(id: $id) {
      id
      title
      item {
        __typename
        ... on Assignment { instructions status }
      }
    }
  }
`)

// These ask for nothing back but errors: getting the activity would make urql
// load this page's query again after every save.
const RenameAssignmentMutation = graphql(`
  mutation RenameAssignment($id: ID!, $title: String!) {
    updateActivity(id: $id, title: $title) {
      errors { field message }
    }
  }
`)

const UpdateAssignmentMutation = graphql(`
  mutation UpdateAssignment($id: ID!, $instructions: String!) {
    updateAssignment(id: $id, instructions: $instructions) {
      errors { field message }
    }
  }
`)

const PublishAssignmentMutation = graphql(`
  mutation PublishAssignment($id: ID!) {
    publishAssignment(id: $id) {
      errors { field message }
    }
  }
`)

type Activity = NonNullable<AssignmentQuery['activity']>
type Assignment = Extract<Activity['item'], { __typename: 'Assignment' }>
interface DocumentProps { cohortId: string; activity: Activity; assignment: Assignment }

const STATUS_LABEL: Record<string, string> = {
  draft: 'Draft',
  published: 'Published',
  'unpublished changes': 'Unpublished changes',
}

const DEFAULT_HEADING = 'Instructions'
const HEADING_FIRST = /^<h[23]>/
const EMPTY_HEADING_FIRST = /^<(h[23])><\/\1>/

// A document whose first block is a heading. The editor refuses any change
// that would leave it without one.
const HeadedDocument = Node.create({ name: 'doc', topNode: true, content: 'heading block*' })

// The document to save: blank while there's only the default heading.
function savedHtml(editor: Editor): string {
  const text = editor.state.doc.textContent.trim()
  if (!text || text === DEFAULT_HEADING) return ''
  return editor.getHTML().replace(EMPTY_HEADING_FIRST, `<$1>${DEFAULT_HEADING}</$1>`)
}

// Clearing the first heading brings the default one back on leaving it.
function restoreHeading(editor: Editor) {
  const heading = editor.state.doc.firstChild
  if (!heading || heading.textContent.trim()) return
  editor.commands.insertContentAt({ from: 1, to: 1 + heading.content.size }, DEFAULT_HEADING)
}

function placeholder(editor: Editor, node: { type: { name: string } }) {
  if (node.type.name === 'heading') return 'Heading'
  return savedHtml(editor) ? '' : 'Write the assignment here…'
}

function useDocument(content: string, { editable, onChange }: { editable: boolean; onChange?: (html: string) => void }) {
  return useEditor({
    extensions: [
      ...(editable ? [HeadedDocument] : []),
      StarterKit.configure({ ...(editable && { document: false, trailingNode: { node: 'paragraph' } }), heading: { levels: [2, 3] }, link: { openOnClick: !editable, defaultProtocol: 'https' } }),
      Placeholder.configure({ showOnlyCurrent: false, placeholder: ({ editor, node }) => placeholder(editor, node) }),
    ],
    content: editable && !HEADING_FIRST.test(content) ? `<h2>${DEFAULT_HEADING}</h2>${content || '<p></p>'}` : content,
    editable,
    editorProps: { attributes: { class: 'assignment__document', 'aria-label': 'Assignment document' } },
    onUpdate: ({ editor }) => onChange?.(savedHtml(editor)),
    onBlur: ({ editor }) => { if (editable) restoreHeading(editor) },
  })
}

function askForLink(editor: Editor) {
  const current: string | undefined = editor.getAttributes('link').href
  const typed = window.prompt('Link to (leave empty to remove it):', current ?? '')?.trim()
  if (typed === undefined) return
  const chain = editor.chain().focus().extendMarkRange('link')
  if (!typed) return void chain.unsetLink().run()

  const href = /^[a-z]+:/i.test(typed) ? typed : `https://${typed}`
  if (current || !editor.state.selection.empty) chain.setLink({ href }).run()
  // Nothing selected to link: put the address itself in.
  else chain.insertContent({ type: 'text', text: typed, marks: [{ type: 'link', attrs: { href } }] }).run()
}

const TOOLS: { label: string; icon: string; isActive: (editor: Editor) => boolean; run: (editor: Editor) => void }[] = [
  { label: 'Heading', icon: 'heading-1', isActive: (editor) => editor.isActive('heading', { level: 2 }), run: (editor) => editor.chain().focus().toggleHeading({ level: 2 }).run() },
  { label: 'Subheading', icon: 'heading-2', isActive: (editor) => editor.isActive('heading', { level: 3 }), run: (editor) => editor.chain().focus().toggleHeading({ level: 3 }).run() },
  { label: 'Bold', icon: 'letter-b', isActive: (editor) => editor.isActive('bold'), run: (editor) => editor.chain().focus().toggleBold().run() },
  { label: 'Italic', icon: 'italic', isActive: (editor) => editor.isActive('italic'), run: (editor) => editor.chain().focus().toggleItalic().run() },
  { label: 'Bulleted list', icon: 'list', isActive: (editor) => editor.isActive('bulletList'), run: (editor) => editor.chain().focus().toggleBulletList().run() },
  { label: 'Numbered list', icon: 'list-ordered', isActive: (editor) => editor.isActive('orderedList'), run: (editor) => editor.chain().focus().toggleOrderedList().run() },
  { label: 'Link', icon: 'link', isActive: (editor) => editor.isActive('link'), run: askForLink },
]

function Toolbar({ editor }: { editor: Editor }) {
  const active = useEditorState({ editor, selector: ({ editor }) => TOOLS.map((tool) => tool.isActive(editor)) })
  return (
    <div className="assignment__toolbar" role="toolbar" aria-label="Formatting">
      {TOOLS.map((tool, index) => (
        // Keeps the text selected while the button is pressed.
        <button key={tool.label} type="button" className="assignment__tool" aria-label={tool.label} title={tool.label}
          aria-pressed={active[index]} onMouseDown={(event) => event.preventDefault()} onClick={() => tool.run(editor)}>
          <Icon name={tool.icon} size={18} />
        </button>
      ))}
    </div>
  )
}

function AssignmentEditor({ cohortId, activity, assignment }: DocumentProps) {
  const id = useId()
  const navigate = useNavigate()
  const location = useLocation()
  const [, rename] = useMutation(RenameAssignmentMutation)
  const [, updateAssignment] = useMutation(UpdateAssignmentMutation)
  const [, publishAssignment] = useMutation(PublishAssignmentMutation)
  const [status, setStatus] = useState(assignment.status ?? 'draft')
  const [blank, setBlank] = useState(!assignment.instructions)
  const [publishing, setPublishing] = useState(false)
  const [publishError, setPublishError] = useState<string>()

  const title = useAutosave(async (value) => {
    const { data, error } = await rename({ id: activity.id, title: value })
    return error ? 'Could not save.' : data?.updateActivity.errors[0]?.message
  })
  const document = useAutosave(async (value) => {
    const { data, error } = await updateAssignment({ id: activity.id, instructions: value })
    return error ? 'Could not save.' : data?.updateAssignment.errors[0]?.message
  })
  const editor = useDocument(assignment.instructions ?? '', { editable: true, onChange: edited })

  function edited(html: string) {
    document.change(html)
    setBlank(!html)
    // A blank document is no draft: students keep what was published.
    setStatus((now) => (now === 'draft' ? now : html ? 'unpublished changes' : 'published'))
  }

  async function publish() {
    if (!editor) return
    setPublishing(true)
    setPublishError(undefined)
    if (await document.flush()) {
      const sent = savedHtml(editor)
      const { data, error } = await publishAssignment({ id: activity.id })
      const problem = error ? 'Could not publish.' : data?.publishAssignment.errors[0]?.message
      setPublishError(problem)
      // More may have been typed meanwhile.
      if (!problem) setStatus([sent, ''].includes(savedHtml(editor)) ? 'published' : 'unpublished changes')
    }
    setPublishing(false)
  }

  const saveAll = async () => (await Promise.all([title.flush(), document.flush()])).every(Boolean)
  const failed = [title, document].find(({ state }) => state === 'failed')
  const saving = [title, document].some(({ state }) => state === 'saving')
  const saved = [title, document].some(({ state }) => state === 'saved')

  // Back to where Edit was pressed: the cohort form, or the cohort's page.
  async function goBack() {
    if (!(await saveAll()) && !window.confirm("Your last changes aren't saved. Leave without them?")) return
    navigate(`/cohorts/${cohortId}`, { state: location.state })
  }

  return (
    <div className="assignment">
      <div className="assignment__bar">
        <button type="button" className="assignment__back" onClick={goBack}><Icon name="arrow-left" size={16} /> Back to cohort</button>
        <div className="assignment__publish">
          <p className="assignment__status" role="status">
            {saving ? 'Saving…' : failed ? (
              <span className="assignment__error">{failed.error} <button type="button" onClick={saveAll}>Try again</button></span>
            ) : publishError ? <span className="assignment__error">{publishError}</span>
              : saved && <><Icon name="check" size={14} /> Saved</>}
          </p>
          <span className="assignment__state" data-status={status} role="status">
            {blank && status === 'published' ? 'Students still see the old text' : STATUS_LABEL[status]}
          </span>
          <Button type="button" variant="primary" size="sm" style={COMPACT_PILL_BUTTON} onClick={publish}
            disabled={publishing || blank || status === 'published'}>
            {publishing ? 'Publishing…' : 'Publish'}
          </Button>
        </div>
      </div>

      <article className="assignment__sheet">
        <label className="visually-hidden" htmlFor={`${id}-title`}>Assignment name</label>
        <input id={`${id}-title`} className="assignment__title assignment__title--input" defaultValue={activity.title} placeholder="Assignment name"
          onChange={(event) => title.change(event.target.value.trim())}
          onKeyDown={(event) => {
            if (event.key !== 'Enter' || event.nativeEvent.isComposing) return
            event.preventDefault()
            // Past the heading, to where the writing goes.
            editor?.commands.focus((editor.state.doc.firstChild?.nodeSize ?? 0) + 1)
          }} />
        {editor && <Toolbar editor={editor} />}
        <EditorContent editor={editor} />
      </article>
    </div>
  )
}

function Reader({ cohortId, activity, assignment }: DocumentProps) {
  const editor = useDocument(assignment.instructions ?? '', { editable: false })
  return (
    <div className="assignment">
      <div className="assignment__bar">
        <Link to={`/cohorts/${cohortId}`} className="assignment__back"><Icon name="arrow-left" size={16} /> Back to cohort</Link>
      </div>
      <article className="assignment__sheet">
        <h1 className="assignment__title">{activity.title}</h1>
        {assignment.instructions ? <EditorContent editor={editor} /> : <p className="assignment__empty">Your teacher hasn't published this assignment yet.</p>}
      </article>
    </div>
  )
}

function Message({ children, alert }: { children: ReactNode; alert?: boolean }) {
  return (
    <div className="assignment">
      <p className="assignment__empty" role={alert ? 'alert' : undefined}>{children}</p>
      <Link to="/cohorts" className="assignment__back"><Icon name="arrow-left" size={16} /> All cohorts</Link>
    </div>
  )
}

export function AssignmentPage() {
  const { cohortId = '', activityId = '' } = useParams()
  // Always fresh: the editor starts from this, and saves over what's there.
  const [{ data, error }] = useQuery({ query: AssignmentQueryDoc, variables: { cohortId, id: activityId }, requestPolicy: 'network-only' })
  const { cohort, activity } = data ?? {}

  if (cohort && activity?.item.__typename === 'Assignment') {
    const Document = cohort.canEdit ? AssignmentEditor : Reader
    return <Document key={activity.id} cohortId={cohort.id} activity={activity} assignment={activity.item} />
  }
  if (error) return <Message alert>{error.message}</Message>
  return data ? <Message>This assignment isn't available.</Message> : <p className="assignment__empty">Loading…</p>
}
