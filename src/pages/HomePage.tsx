import { useEffect, useMemo, useState } from 'react'
import { Link, useNavigate } from 'react-router-dom'
import { ReferenceJump } from '../components/ReferenceJump'
import { TranslationSelect } from '../components/TranslationSelect'
import { getBooks, type BibleBook } from '../lib/bibleApi'
import { t } from '../lib/i18n'
import {
  getBookmarks,
  getLastPlace,
  removeBookmark,
  type Bookmark,
  type UiLang,
} from '../lib/storage'
import { readPath } from '../lib/paths'
import type { TranslationId } from '../lib/translations'
import { getTranslation } from '../lib/translations'

type Props = {
  translationId: TranslationId
  uiLang: UiLang
  onTranslationChange: (id: TranslationId) => void
  onUiLangChange: (lang: UiLang) => void
}

export function HomePage({
  translationId,
  uiLang,
  onTranslationChange,
  onUiLangChange,
}: Props) {
  const navigate = useNavigate()
  const [books, setBooks] = useState<BibleBook[]>([])
  const [loading, setLoading] = useState(true)
  const [error, setError] = useState('')
  const [bookmarks, setBookmarks] = useState<Bookmark[]>(() => getBookmarks())
  const lastPlace = getLastPlace()

  useEffect(() => {
    let cancelled = false
    setLoading(true)
    setError('')
    getBooks(translationId)
      .then((result) => {
        if (!cancelled) setBooks(result)
      })
      .catch(() => {
        if (!cancelled) setError(t(uiLang, 'error'))
      })
      .finally(() => {
        if (!cancelled) setLoading(false)
      })
    return () => {
      cancelled = true
    }
  }, [translationId, uiLang])

  const { ot, nt } = useMemo(() => {
    const old = books.filter((b) => b.order <= 39)
    const neu = books.filter((b) => b.order > 39)
    return { ot: old, nt: neu }
  }, [books])

  function goTo(bookId: string, chapter: number, verse?: number) {
    navigate(readPath(translationId, bookId, chapter, verse))
  }

  return (
    <div className="page home-page">
      <section className="hero">
        <div className="hero-sky" aria-hidden="true" />
        <div className="hero-content">
          <p className="brand-mark">City View Church</p>
          <h1>{t(uiLang, 'brand')}</h1>
          <p className="hero-tagline">{t(uiLang, 'tagline')}</p>
          <p className="install-hint">{t(uiLang, 'installHint')}</p>
        </div>
      </section>

      <section className="panel controls-panel">
        <div className="controls-row">
          <TranslationSelect
            value={translationId}
            uiLang={uiLang}
            onChange={onTranslationChange}
          />
          <label className="select-field">
            <span>{t(uiLang, 'language')}</span>
            <select
              value={uiLang}
              onChange={(e) => onUiLangChange(e.target.value as UiLang)}
            >
              <option value="en">English</option>
              <option value="es">Español</option>
            </select>
          </label>
        </div>
        <ReferenceJump uiLang={uiLang} onJump={goTo} />
        {lastPlace ? (
          <button
            type="button"
            className="btn btn-primary continue-btn"
            onClick={() =>
              navigate(
                readPath(
                  lastPlace.translationId,
                  lastPlace.bookId,
                  lastPlace.chapter,
                  lastPlace.verse,
                ),
              )
            }
          >
            {t(uiLang, 'continueReading')}
          </button>
        ) : null}
      </section>

      <section className="panel">
        <div className="section-head">
          <h2>{t(uiLang, 'bookmarks')}</h2>
          <Link to="/about" className="text-link">
            {t(uiLang, 'about')}
          </Link>
        </div>
        {bookmarks.length === 0 ? (
          <p className="muted">{t(uiLang, 'noBookmarks')}</p>
        ) : (
          <ul className="bookmark-list">
            {bookmarks.map((bookmark) => (
              <li key={bookmark.id}>
                <button
                  type="button"
                  className="bookmark-link"
                  onClick={() =>
                    navigate(
                      readPath(
                        bookmark.translationId,
                        bookmark.bookId,
                        bookmark.chapter,
                        bookmark.verse,
                      ),
                    )
                  }
                >
                  <strong>{bookmark.label}</strong>
                  <span>{getTranslation(bookmark.translationId).shortLabel}</span>
                </button>
                <button
                  type="button"
                  className="btn btn-ghost"
                  onClick={() => setBookmarks(removeBookmark(bookmark.id))}
                >
                  {t(uiLang, 'removeBookmark')}
                </button>
              </li>
            ))}
          </ul>
        )}
      </section>

      <section className="panel">
        <h2>{t(uiLang, 'browseBooks')}</h2>
        {loading ? <p className="muted">{t(uiLang, 'loading')}</p> : null}
        {error ? (
          <div className="error-box">
            <p>{error}</p>
          </div>
        ) : null}
        {!loading && !error ? (
          <>
            <BookGroup
              title={t(uiLang, 'oldTestament')}
              books={ot}
              onSelect={(book) => goTo(book.id, 1)}
            />
            <BookGroup
              title={t(uiLang, 'newTestament')}
              books={nt}
              onSelect={(book) => goTo(book.id, 1)}
            />
          </>
        ) : null}
      </section>
    </div>
  )
}

function BookGroup({
  title,
  books,
  onSelect,
}: {
  title: string
  books: BibleBook[]
  onSelect: (book: BibleBook) => void
}) {
  return (
    <div className="book-group">
      <h3>{title}</h3>
      <div className="book-grid">
        {books.map((book) => (
          <button
            key={book.id}
            type="button"
            className="book-chip"
            onClick={() => onSelect(book)}
          >
            {book.commonName || book.name}
          </button>
        ))}
      </div>
    </div>
  )
}
