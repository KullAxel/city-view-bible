import { useState, type FormEvent } from 'react'
import { parseReference } from '../lib/parseReference'
import { t } from '../lib/i18n'
import type { UiLang } from '../lib/storage'

type Props = {
  uiLang: UiLang
  onJump: (bookId: string, chapter: number, verse?: number) => void
}

export function ReferenceJump({ uiLang, onJump }: Props) {
  const [value, setValue] = useState('')
  const [error, setError] = useState('')

  function handleSubmit(event: FormEvent) {
    event.preventDefault()
    const parsed = parseReference(value)
    if (!parsed) {
      setError(t(uiLang, 'jumpInvalid'))
      return
    }
    setError('')
    onJump(parsed.bookId, parsed.chapter, parsed.verse)
  }

  return (
    <form className="jump-form" onSubmit={handleSubmit}>
      <label className="sr-only" htmlFor="reference-jump">
        {t(uiLang, 'jump')}
      </label>
      <input
        id="reference-jump"
        className="jump-input"
        value={value}
        onChange={(e) => {
          setValue(e.target.value)
          if (error) setError('')
        }}
        placeholder={t(uiLang, 'jumpPlaceholder')}
        autoCapitalize="words"
        autoCorrect="off"
        enterKeyHint="go"
      />
      <button type="submit" className="btn btn-primary">
        {t(uiLang, 'jump')}
      </button>
      {error ? <p className="form-error">{error}</p> : null}
    </form>
  )
}
