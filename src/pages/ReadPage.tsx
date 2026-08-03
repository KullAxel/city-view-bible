import { useEffect, useState } from 'react'
import { Link, useNavigate, useParams } from 'react-router-dom'
import { ChapterView } from '../components/ChapterView'
import { ReferenceJump } from '../components/ReferenceJump'
import { TranslationSelect } from '../components/TranslationSelect'
import { useAuth } from '../context/AuthContext'
import {
  getBooks,
  getChapter,
  type BibleBook,
  type ChapterResponse,
} from '../lib/bibleApi'
import { t } from '../lib/i18n'
import { ensureLocalProfile } from '../lib/localStudyStore'
import { createStudy } from '../lib/studiesApi'
import {
  addBookmark,
  getBookmarks,
  removeBookmark,
  setLastPlace,
  type UiLang,
} from '../lib/storage'
import { readPath } from '../lib/paths'
import type { TranslationId } from '../lib/translations'
import { getTranslation } from '../lib/translations'

type Props = {
  translationId: TranslationId
  uiLang: UiLang
  onTranslationChange: (id: TranslationId) => void
}

export function ReadPage({ translationId, uiLang, onTranslationChange }: Props) {
  const navigate = useNavigate()
  const { user, continueAsGuest } = useAuth()
  const params = useParams()
  const bookId = (params.bookId || 'JHN').toUpperCase()
  const chapter = Number(params.chapter || '1')
  const routeTranslation = (params.translationId as TranslationId) || translationId
  const verseParam = Number(params.verse || '')
  const highlightVerse =
    Number.isFinite(verseParam) && verseParam > 0 ? verseParam : undefined

  const [data, setData] = useState<ChapterResponse | null>(null)
  const [books, setBooks] = useState<BibleBook[]>([])
  const [loading, setLoading] = useState(true)
  const [error, setError] = useState('')
  const [bookmarkIds, setBookmarkIds] = useState(
    () => new Set(getBookmarks().map((b) => b.id)),
  )
  const [pickingChapter, setPickingChapter] = useState(false)
  const [studying, setStudying] = useState(false)

  useEffect(() => {
    if (routeTranslation !== translationId) {
      onTranslationChange(routeTranslation)
    }
  }, [routeTranslation, translationId, onTranslationChange])

  useEffect(() => {
    let cancelled = false
    setLoading(true)
    setError('')

    Promise.all([
      getChapter(routeTranslation, bookId, chapter),
      getBooks(routeTranslation),
    ])
      .then(([chapterData, bookList]) => {
        if (cancelled) return
        setData(chapterData)
        setBooks(bookList)
      })
      .catch(() => {
        if (!cancelled) {
          setData(null)
          setError(t(uiLang, 'error'))
        }
      })
      .finally(() => {
        if (!cancelled) setLoading(false)
      })

    return () => {
      cancelled = true
    }
  }, [routeTranslation, bookId, chapter, uiLang])

  useEffect(() => {
    setLastPlace({
      translationId: routeTranslation,
      bookId,
      chapter,
      verse: highlightVerse,
    })
  }, [routeTranslation, bookId, chapter, highlightVerse])

  const currentBook = books.find((b) => b.id === bookId)
  const bookmarkId = `${routeTranslation}:${bookId}:${chapter}:${highlightVerse ?? 0}`
  const chapterBookmarkId = `${routeTranslation}:${bookId}:${chapter}:0`
  const bookmarked = bookmarkIds.has(bookmarkId) || bookmarkIds.has(chapterBookmarkId)

  function goTo(nextBook: string, nextChapter: number, verse?: number) {
    navigate(readPath(routeTranslation, nextBook, nextChapter, verse))
    setPickingChapter(false)
  }

  function handleTranslationChange(id: TranslationId) {
    onTranslationChange(id)
    navigate(readPath(id, bookId, chapter, highlightVerse))
  }

  function toggleBookmark() {
    if (!data) return
    const label = `${data.book.commonName || data.book.name} ${data.chapter.number}${
      highlightVerse ? `:${highlightVerse}` : ''
    }`
    const place = {
      translationId: routeTranslation,
      bookId,
      chapter,
      verse: highlightVerse,
    }
    if (bookmarked) {
      removeBookmark(bookmarkId)
      const next = removeBookmark(chapterBookmarkId)
      setBookmarkIds(new Set(next.map((b) => b.id)))
    } else {
      const next = addBookmark(place, label)
      setBookmarkIds(new Set(next.map((b) => b.id)))
    }
  }

  const prevRef = data?.previousChapterReference
  const nextRef = data?.nextChapterReference

  async function startStudy() {
    if (!data) return
    setStudying(true)
    try {
      let userId = user?.id
      if (!userId) {
        continueAsGuest('Guest')
        userId = ensureLocalProfile('Guest').id
      }
      const bookName = data.book.commonName || data.book.name
      const study = await createStudy({
        userId,
        title: `${bookName} ${data.chapter.number}`,
        bookId: data.book.id,
        bookName,
        chapter: data.chapter.number,
        translationId: routeTranslation,
      })
      navigate(`/study/${study.id}`)
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Could not start study')
    } finally {
      setStudying(false)
    }
  }

  return (
    <div className="page read-page">
      <header className="read-toolbar">
        <Link to="/" className="btn btn-ghost">
          ← {t(uiLang, 'home')}
        </Link>
        <TranslationSelect
          value={routeTranslation}
          uiLang={uiLang}
          onChange={handleTranslationChange}
        />
      </header>

      <div className="panel compact-panel">
        <ReferenceJump uiLang={uiLang} onJump={goTo} />
        {currentBook ? (
          <button
            type="button"
            className="btn btn-secondary chapter-picker-btn"
            onClick={() => setPickingChapter((v) => !v)}
          >
            {t(uiLang, 'chapters')}: {currentBook.commonName || currentBook.name}
          </button>
        ) : null}
        {pickingChapter && currentBook ? (
          <div className="chapter-grid">
            {Array.from({ length: currentBook.numberOfChapters }, (_, i) => i + 1).map(
              (n) => (
                <button
                  key={n}
                  type="button"
                  className={`chapter-chip ${n === chapter ? 'is-active' : ''}`}
                  onClick={() => goTo(bookId, n)}
                >
                  {n}
                </button>
              ),
            )}
          </div>
        ) : null}
      </div>

      {loading ? <p className="muted loading-line">{t(uiLang, 'loading')}</p> : null}
      {error ? (
        <div className="error-box">
          <p>{error}</p>
          <button
            type="button"
            className="btn btn-primary"
            onClick={() => {
              setError('')
              setLoading(true)
              getChapter(routeTranslation, bookId, chapter)
                .then(setData)
                .catch(() => setError(t(uiLang, 'error')))
                .finally(() => setLoading(false))
            }}
          >
            {t(uiLang, 'retry')}
          </button>
        </div>
      ) : null}
      {data && !loading ? (
        <>
          <button
            type="button"
            className="btn btn-primary study-cta"
            onClick={() => void startStudy()}
            disabled={studying}
          >
            {studying ? 'Opening study…' : 'Study this chapter'}
          </button>
          <ChapterView
            data={data}
            uiLang={uiLang}
            highlightVerse={highlightVerse}
            bookmarked={bookmarked}
            onToggleBookmark={toggleBookmark}
            onPrev={prevRef ? () => goTo(prevRef.book, prevRef.chapter) : undefined}
            onNext={nextRef ? () => goTo(nextRef.book, nextRef.chapter) : undefined}
          />
        </>
      ) : null}

      <p className="translation-credit">
        {getTranslation(routeTranslation).englishName}
      </p>
    </div>
  )
}
