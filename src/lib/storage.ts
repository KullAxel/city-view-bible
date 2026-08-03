import type { TranslationId } from './translations'
import { DEFAULT_TRANSLATION } from './translations'

const LAST_PLACE_KEY = 'cv-bible:last-place'
const BOOKMARKS_KEY = 'cv-bible:bookmarks'
const TRANSLATION_KEY = 'cv-bible:translation'
const UI_LANG_KEY = 'cv-bible:ui-lang'

export type ReadingPlace = {
  translationId: TranslationId
  bookId: string
  chapter: number
  verse?: number
}

export type Bookmark = ReadingPlace & {
  id: string
  label: string
  createdAt: number
}

export type UiLang = 'en' | 'es'

function readJson<T>(key: string, fallback: T): T {
  try {
    const raw = localStorage.getItem(key)
    if (!raw) return fallback
    return JSON.parse(raw) as T
  } catch {
    return fallback
  }
}

export function getLastPlace(): ReadingPlace | null {
  return readJson<ReadingPlace | null>(LAST_PLACE_KEY, null)
}

export function setLastPlace(place: ReadingPlace): void {
  localStorage.setItem(LAST_PLACE_KEY, JSON.stringify(place))
}

export function getBookmarks(): Bookmark[] {
  return readJson<Bookmark[]>(BOOKMARKS_KEY, [])
}

export function saveBookmarks(bookmarks: Bookmark[]): void {
  localStorage.setItem(BOOKMARKS_KEY, JSON.stringify(bookmarks))
}

export function addBookmark(place: ReadingPlace, label: string): Bookmark[] {
  const bookmarks = getBookmarks()
  const id = `${place.translationId}:${place.bookId}:${place.chapter}:${place.verse ?? 0}`
  const next = [
    {
      ...place,
      id,
      label,
      createdAt: Date.now(),
    },
    ...bookmarks.filter((b) => b.id !== id),
  ].slice(0, 40)
  saveBookmarks(next)
  return next
}

export function removeBookmark(id: string): Bookmark[] {
  const next = getBookmarks().filter((b) => b.id !== id)
  saveBookmarks(next)
  return next
}

export function getSavedTranslation(): TranslationId {
  const saved = localStorage.getItem(TRANSLATION_KEY)
  if (saved === 'BSB' || saved === 'spa_r09') return saved
  return DEFAULT_TRANSLATION
}

export function setSavedTranslation(id: TranslationId): void {
  localStorage.setItem(TRANSLATION_KEY, id)
}

export function getUiLang(): UiLang {
  const saved = localStorage.getItem(UI_LANG_KEY)
  if (saved === 'en' || saved === 'es') return saved
  return 'en'
}

export function setUiLang(lang: UiLang): void {
  localStorage.setItem(UI_LANG_KEY, lang)
}
