import { useEffect, useMemo, useState } from 'react'
import { Link, useNavigate, useParams } from 'react-router-dom'
import { CreateNoteMenu } from '../components/CreateNoteMenu'
import { NoteCard } from '../components/NoteCard'
import { SetupBanner } from '../components/SetupBanner'
import { useAuth } from '../context/AuthContext'
import {
  flattenContent,
  getChapter,
  type ChapterContentItem,
  type ChapterResponse,
} from '../lib/bibleApi'
import {
  createNote,
  getStudy,
  removeNote,
  removeStudy,
  saveNote,
  updateStudy,
} from '../lib/studiesApi'
import type { NoteType, StudyWithNotes } from '../lib/studyTypes'
import type { TranslationId } from '../lib/translations'

export function StudyPage() {
  const { studyId = '' } = useParams()
  const { user } = useAuth()
  const navigate = useNavigate()
  const [study, setStudy] = useState<StudyWithNotes | null>(null)
  const [chapter, setChapter] = useState<ChapterResponse | null>(null)
  const [loading, setLoading] = useState(true)
  const [error, setError] = useState('')
  const [tab, setTab] = useState<'passage' | 'notes'>('notes')
  const [selectingVerse, setSelectingVerse] = useState(false)
  const [selectedVerse, setSelectedVerse] = useState<number | null>(null)
  const [busy, setBusy] = useState(false)

  async function reload() {
    const data = await getStudy(studyId)
    setStudy(data)
    if (data) {
      const chapterData = await getChapter(
        data.translation_id as TranslationId,
        data.book_id,
        data.chapter,
      )
      setChapter(chapterData)
    }
  }

  useEffect(() => {
    setLoading(true)
    setError('')
    reload()
      .catch((err) => setError(err instanceof Error ? err.message : 'Failed to load study'))
      .finally(() => setLoading(false))
  }, [studyId])

  const isOwner = Boolean(user && study && user.id === study.user_id)
  const hasQuestions = useMemo(
    () => Boolean(study?.notes.some((n) => n.note_type === 'questions')),
    [study],
  )

  async function handleCreateNote(type: NoteType) {
    if (!user || !study || !isOwner) {
      navigate('/auth')
      return
    }
    if (type === 'understand') return
    if (type === 'questions' && hasQuestions) return

    setBusy(true)
    try {
      let quoteText: string | null = null
      let verseStart: number | null = null
      if (type === 'quote' && selectedVerse && chapter) {
        const verse = chapter.chapter.content.find(
          (item): item is ChapterContentItem & { type: 'verse'; number: number } =>
            item.type === 'verse' && item.number === selectedVerse,
        )
        quoteText = verse ? flattenContent(verse.content) : null
        verseStart = selectedVerse
      }
      await createNote({
        studyId: study.id,
        userId: user.id,
        noteType: type,
        quoteText,
        verseStart,
      })
      setSelectingVerse(false)
      setSelectedVerse(null)
      setTab('notes')
      await reload()
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Could not create note')
    } finally {
      setBusy(false)
    }
  }

  async function togglePublic() {
    if (!study || !isOwner) return
    setBusy(true)
    try {
      await updateStudy(study.id, { is_public: !study.is_public })
      await reload()
    } finally {
      setBusy(false)
    }
  }

  async function handleDeleteStudy() {
    if (!study || !isOwner) return
    if (!confirm('Delete this study and all notes?')) return
    await removeStudy(study.id)
    navigate('/studies')
  }

  if (loading) {
    return (
      <div className="page study-skin">
        <p className="muted-light">Loading study…</p>
      </div>
    )
  }

  if (!study) {
    return (
      <div className="page study-skin">
        <section className="panel study-panel">
          <h1>Study not found</h1>
          <Link to="/studies" className="btn btn-accent">
            Back to studies
          </Link>
        </section>
      </div>
    )
  }

  return (
    <div className="page study-workspace study-skin">
      <SetupBanner />
      <header className="study-topbar">
        <div>
          <Link to="/studies" className="text-link light">
            ← Studies
          </Link>
          <h1>{study.title}</h1>
          <p className="muted-light">
            {study.book_name} {study.chapter}
            {study.profile ? ` · @${study.profile.handle}` : ''}
            {study.is_public ? ' · Public' : ' · Private'}
          </p>
        </div>
        {isOwner ? (
          <div className="study-actions">
            <button type="button" className="btn btn-ghost light-border" onClick={togglePublic} disabled={busy}>
              {study.is_public ? 'Make private' : 'Share to community'}
            </button>
            <button type="button" className="btn btn-ghost light-border" onClick={handleDeleteStudy}>
              Delete
            </button>
          </div>
        ) : null}
      </header>

      {error ? <p className="form-error">{error}</p> : null}

      <div className="study-tabs">
        <button
          type="button"
          className={tab === 'passage' ? 'is-active' : ''}
          onClick={() => setTab('passage')}
        >
          Passage
        </button>
        <button
          type="button"
          className={tab === 'notes' ? 'is-active' : ''}
          onClick={() => setTab('notes')}
        >
          Notes ({study.notes.length})
        </button>
      </div>

      {tab === 'passage' ? (
        <section className="panel study-panel passage-panel">
          {isOwner ? (
            <CreateNoteMenu
              disabledTypes={hasQuestions ? ['questions'] : []}
              selectingVerse={selectingVerse}
              onToggleSelectVerse={() => setSelectingVerse((v) => !v)}
              onCreate={handleCreateNote}
            />
          ) : null}
          <div className="chapter-body dark-read">
            {chapter?.chapter.content.map((item, index) => {
              if (item.type === 'heading') {
                return (
                  <h2 key={`h-${index}`} className="passage-heading light">
                    {flattenContent(item.content)}
                  </h2>
                )
              }
              if (item.type !== 'verse' || item.number == null) return null
              const active = selectedVerse === item.number
              return (
                <button
                  key={`v-${item.number}`}
                  type="button"
                  className={`verse-select ${active ? 'is-selected' : ''} ${
                    selectingVerse ? 'is-selectable' : ''
                  }`}
                  disabled={!selectingVerse || !isOwner}
                  onClick={() => setSelectedVerse(item.number!)}
                >
                  <sup>{item.number}</sup>
                  {flattenContent(item.content)}
                </button>
              )
            })}
          </div>
          {selectingVerse ? (
            <p className="muted-light">
              Tap a verse, then Create note → Quote to attach it.
            </p>
          ) : null}
        </section>
      ) : (
        <section className="panel study-panel notes-panel">
          <div className="notes-head">
            <div>
              <h2>Notes</h2>
              <p className="muted-light">Keep track of your thoughts and insights.</p>
            </div>
            {isOwner ? (
              <CreateNoteMenu
                disabledTypes={hasQuestions ? ['questions'] : []}
                onCreate={handleCreateNote}
              />
            ) : null}
          </div>
          {study.notes.length === 0 ? (
            <p className="muted-light">No notes yet. Create a quote or freeform note.</p>
          ) : (
            <div className="notes-stack">
              {study.notes.map((note) => (
                <NoteCard
                  key={note.id}
                  note={note}
                  onChange={async (id, patch) => {
                    if (!isOwner) return
                    await saveNote(id, patch)
                    await reload()
                  }}
                  onDelete={async (id) => {
                    if (!isOwner) return
                    await removeNote(id)
                    await reload()
                  }}
                />
              ))}
            </div>
          )}
        </section>
      )}
    </div>
  )
}
