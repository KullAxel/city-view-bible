import { useEffect, useState } from 'react'
import { NOTE_META, type Note } from '../lib/studyTypes'

type Props = {
  note: Note
  onChange: (id: string, patch: { content?: string; quote_text?: string | null }) => void
  onDelete: (id: string) => void
}

export function NoteCard({ note, onChange, onDelete }: Props) {
  const meta = NOTE_META[note.note_type]
  const [content, setContent] = useState(note.content)
  const [quoteText, setQuoteText] = useState(note.quote_text ?? '')

  useEffect(() => setContent(note.content), [note.content])
  useEffect(() => setQuoteText(note.quote_text ?? ''), [note.quote_text])

  return (
    <article className="note-card" style={{ ['--note-accent' as string]: meta.accent }}>
      <header className="note-card-head">
        <div className="note-card-title">
          <span className="note-dot" aria-hidden="true" />
          <strong>{meta.label}</strong>
          {note.verse_start ? (
            <span className="note-verse">
              v{note.verse_start}
              {note.verse_end && note.verse_end !== note.verse_start
                ? `–${note.verse_end}`
                : ''}
            </span>
          ) : null}
        </div>
        <button type="button" className="icon-btn" onClick={() => onDelete(note.id)}>
          Delete
        </button>
      </header>

      {note.note_type === 'quote' ? (
        <>
          <textarea
            className="note-quote"
            value={quoteText}
            placeholder="Quoted verse text…"
            rows={3}
            onChange={(e) => setQuoteText(e.target.value)}
            onBlur={() => onChange(note.id, { quote_text: quoteText })}
          />
          <textarea
            className="note-body"
            value={content}
            placeholder="What stands out about this quote?"
            rows={3}
            onChange={(e) => setContent(e.target.value)}
            onBlur={() => onChange(note.id, { content })}
          />
        </>
      ) : (
        <textarea
          className="note-body"
          value={content}
          placeholder={
            note.note_type === 'questions'
              ? 'What questions do you have about this chapter?'
              : 'Add notes here…'
          }
          rows={5}
          onChange={(e) => setContent(e.target.value)}
          onBlur={() => onChange(note.id, { content })}
        />
      )}
    </article>
  )
}
