import { useState } from 'react'
import { NOTE_META, type NoteType } from '../lib/studyTypes'

type Props = {
  disabledTypes?: NoteType[]
  onCreate: (type: NoteType) => void
  selectingVerse?: boolean
  onToggleSelectVerse?: () => void
}

export function CreateNoteMenu({
  disabledTypes = [],
  onCreate,
  selectingVerse,
  onToggleSelectVerse,
}: Props) {
  const [open, setOpen] = useState(false)

  return (
    <div className="create-note-wrap">
      {onToggleSelectVerse ? (
        <button
          type="button"
          className={`btn btn-ghost ${selectingVerse ? 'is-active' : ''}`}
          onClick={onToggleSelectVerse}
        >
          {selectingVerse ? 'Cancel select' : 'Select verses'}
        </button>
      ) : null}
      <div className="create-note-menu">
        <button
          type="button"
          className="btn btn-accent"
          onClick={() => setOpen((v) => !v)}
        >
          + Create note
        </button>
        {open ? (
          <div className="create-note-dropdown">
            {(Object.keys(NOTE_META) as NoteType[]).map((type) => {
              const meta = NOTE_META[type]
              const blocked = meta.disabled || disabledTypes.includes(type)
              return (
                <button
                  key={type}
                  type="button"
                  className={`create-note-option ${blocked ? 'is-disabled' : ''}`}
                  disabled={blocked}
                  onClick={() => {
                    if (blocked) return
                    onCreate(type)
                    setOpen(false)
                  }}
                >
                  <span className="option-dot" style={{ background: meta.accent }} />
                  <span>
                    <strong>{meta.label}</strong>
                    <small>{meta.description}</small>
                  </span>
                </button>
              )
            })}
          </div>
        ) : null}
      </div>
    </div>
  )
}
