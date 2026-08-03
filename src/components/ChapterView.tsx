import { useEffect, useMemo, useRef } from 'react'
import {
  flattenContent,
  type ChapterResponse,
} from '../lib/bibleApi'
import { t } from '../lib/i18n'
import type { UiLang } from '../lib/storage'

type Props = {
  data: ChapterResponse
  uiLang: UiLang
  highlightVerse?: number
  bookmarked: boolean
  onToggleBookmark: () => void
  onPrev?: () => void
  onNext?: () => void
}

export function ChapterView({
  data,
  uiLang,
  highlightVerse,
  bookmarked,
  onToggleBookmark,
  onPrev,
  onNext,
}: Props) {
  const verseRefs = useRef<Record<number, HTMLElement | null>>({})

  const verses = useMemo(
    () =>
      data.chapter.content.filter(
        (item) => item.type === 'verse' && typeof item.number === 'number',
      ),
    [data],
  )

  useEffect(() => {
    if (!highlightVerse) return
    const el = verseRefs.current[highlightVerse]
    if (el) {
      el.scrollIntoView({ behavior: 'smooth', block: 'center' })
    }
  }, [highlightVerse, data.book.id, data.chapter.number])

  return (
    <article className="chapter-view">
      <header className="chapter-header">
        <div>
          <p className="eyebrow">{data.translation.shortName ?? data.translation.name}</p>
          <h1>
            {data.book.commonName || data.book.name} {data.chapter.number}
          </h1>
        </div>
        <button
          type="button"
          className={`btn btn-ghost ${bookmarked ? 'is-active' : ''}`}
          onClick={onToggleBookmark}
        >
          {bookmarked ? t(uiLang, 'bookmarked') : t(uiLang, 'bookmark')}
        </button>
      </header>

      <div className="chapter-body">
        {data.chapter.content.map((item, index) => {
          if (item.type === 'heading') {
            return (
              <h2 key={`h-${index}`} className="passage-heading">
                {flattenContent(item.content)}
              </h2>
            )
          }
          if (item.type === 'line_break') {
            return <div key={`br-${index}`} className="line-break" />
          }
          if (item.type === 'verse' && item.number != null) {
            const text = flattenContent(item.content)
            const highlighted = highlightVerse === item.number
            return (
              <p
                key={`v-${item.number}-${index}`}
                id={`verse-${item.number}`}
                ref={(el) => {
                  verseRefs.current[item.number!] = el
                }}
                className={`verse ${highlighted ? 'is-highlighted' : ''}`}
              >
                <sup className="verse-num">{item.number}</sup>
                {text}
              </p>
            )
          }
          return null
        })}
      </div>

      <footer className="chapter-nav">
        <button
          type="button"
          className="btn btn-secondary"
          onClick={onPrev}
          disabled={!onPrev}
        >
          {t(uiLang, 'previous')}
        </button>
        <span className="chapter-meta">
          {verses.length} {t(uiLang, 'verseOf').toLowerCase()}s
        </span>
        <button
          type="button"
          className="btn btn-secondary"
          onClick={onNext}
          disabled={!onNext}
        >
          {t(uiLang, 'next')}
        </button>
      </footer>
    </article>
  )
}
