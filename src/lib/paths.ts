import type { TranslationId } from './translations'

export function readPath(
  translationId: TranslationId,
  bookId: string,
  chapter: number,
  verse?: number,
) {
  const base = `/read/${translationId}/${bookId}/${chapter}`
  return verse ? `${base}/${verse}` : base
}
