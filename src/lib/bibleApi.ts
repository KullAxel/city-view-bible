import type { TranslationId } from './translations'

const API_BASE = 'https://bible.helloao.org/api'

export type BibleBook = {
  id: string
  name: string
  commonName: string
  title: string
  order: number
  numberOfChapters: number
  totalNumberOfVerses: number
}

export type ContentPiece =
  | string
  | { noteId: number }
  | { text: string }
  | { heading?: string }

export type ChapterContentItem =
  | { type: 'heading'; content: ContentPiece[] }
  | { type: 'verse'; number: number; content: ContentPiece[] }
  | { type: 'line_break' }
  | { type: string; number?: number; content?: ContentPiece[] }

export type ChapterResponse = {
  translation: {
    id: string
    name: string
    shortName?: string
    englishName: string
    language: string
    licenseUrl?: string
    website?: string
  }
  book: {
    id: string
    name: string
    commonName: string
    numberOfChapters: number
  }
  chapter: {
    number: number
    content: ChapterContentItem[]
  }
  numberOfVerses: number
  previousChapterReference?: { book: string; chapter: number } | null
  nextChapterReference?: { book: string; chapter: number } | null
}

async function fetchJson<T>(url: string): Promise<T> {
  const response = await fetch(url)
  if (!response.ok) {
    throw new Error(`Unable to load Scripture (${response.status})`)
  }
  return response.json() as Promise<T>
}

export async function getBooks(translationId: TranslationId): Promise<BibleBook[]> {
  const data = await fetchJson<{ books: BibleBook[] }>(
    `${API_BASE}/${translationId}/books.json`,
  )
  return data.books
}

export async function getChapter(
  translationId: TranslationId,
  bookId: string,
  chapter: number,
): Promise<ChapterResponse> {
  return fetchJson<ChapterResponse>(
    `${API_BASE}/${translationId}/${bookId}/${chapter}.json`,
  )
}

export function flattenContent(content: ContentPiece[] | undefined): string {
  if (!content) return ''
  // Notes sit between word fragments in HelloAO JSON; keep a soft space so
  // "only" + note + "Son" becomes "only Son".
  const parts = content.map((piece) => {
    if (typeof piece === 'string') return piece
    if ('text' in piece && typeof piece.text === 'string') return piece.text
    return ' '
  })
  return parts.join('').replace(/\s+/g, ' ').trim()
}
