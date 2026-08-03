import type { Note, NoteType, Profile, Study } from './supabase'
import type { StudyStats, StudyWithNotes } from './studyTypes'

const PROFILE_KEY = 'cv-bible:local-profile'
const STUDIES_KEY = 'cv-bible:local-studies'
const NOTES_KEY = 'cv-bible:local-notes'

function uid() {
  return crypto.randomUUID()
}

function read<T>(key: string, fallback: T): T {
  try {
    const raw = localStorage.getItem(key)
    return raw ? (JSON.parse(raw) as T) : fallback
  } catch {
    return fallback
  }
}

function write(key: string, value: unknown) {
  localStorage.setItem(key, JSON.stringify(value))
}

export function getLocalProfile(): Profile | null {
  return read<Profile | null>(PROFILE_KEY, null)
}

export function ensureLocalProfile(displayName = 'Guest'): Profile {
  const existing = getLocalProfile()
  if (existing) return existing
  const profile: Profile = {
    id: uid(),
    display_name: displayName,
    handle: `guest${Math.floor(Math.random() * 9000 + 1000)}`,
    created_at: new Date().toISOString(),
  }
  write(PROFILE_KEY, profile)
  return profile
}

export function updateLocalProfile(patch: Partial<Profile>): Profile {
  const current = ensureLocalProfile()
  const next = { ...current, ...patch, id: current.id }
  write(PROFILE_KEY, next)
  return next
}

function allStudies(): Study[] {
  return read<Study[]>(STUDIES_KEY, [])
}

function allNotes(): Note[] {
  return read<Note[]>(NOTES_KEY, [])
}

export function listLocalStudies(userId: string): Study[] {
  return allStudies()
    .filter((s) => s.user_id === userId)
    .sort((a, b) => b.updated_at.localeCompare(a.updated_at))
}

export function listLocalPublicStudies(): StudyWithNotes[] {
  const profile = getLocalProfile()
  return allStudies()
    .filter((s) => s.is_public)
    .sort((a, b) => b.updated_at.localeCompare(a.updated_at))
    .map((study) => ({
      ...study,
      notes: allNotes()
        .filter((n) => n.study_id === study.id)
        .sort((a, b) => a.position - b.position),
      profile: profile
        ? { display_name: profile.display_name, handle: profile.handle }
        : null,
    }))
}

export function getLocalStudy(id: string): StudyWithNotes | null {
  const study = allStudies().find((s) => s.id === id)
  if (!study) return null
  const profile = getLocalProfile()
  return {
    ...study,
    notes: allNotes()
      .filter((n) => n.study_id === id)
      .sort((a, b) => a.position - b.position),
    profile: profile
      ? { display_name: profile.display_name, handle: profile.handle }
      : null,
  }
}

export function createLocalStudy(input: {
  userId: string
  title: string
  bookId: string
  bookName: string
  chapter: number
  translationId: string
}): Study {
  const now = new Date().toISOString()
  const study: Study = {
    id: uid(),
    user_id: input.userId,
    title: input.title,
    book_id: input.bookId,
    book_name: input.bookName,
    chapter: input.chapter,
    translation_id: input.translationId,
    is_public: false,
    created_at: now,
    updated_at: now,
  }
  write(STUDIES_KEY, [study, ...allStudies()])
  return study
}

export function updateLocalStudy(
  id: string,
  patch: Partial<Pick<Study, 'title' | 'is_public'>>,
): Study | null {
  const studies = allStudies()
  const idx = studies.findIndex((s) => s.id === id)
  if (idx < 0) return null
  studies[idx] = {
    ...studies[idx],
    ...patch,
    updated_at: new Date().toISOString(),
  }
  write(STUDIES_KEY, studies)
  return studies[idx]
}

export function deleteLocalStudy(id: string) {
  write(
    STUDIES_KEY,
    allStudies().filter((s) => s.id !== id),
  )
  write(
    NOTES_KEY,
    allNotes().filter((n) => n.study_id !== id),
  )
}

export function createLocalNote(input: {
  studyId: string
  userId: string
  noteType: NoteType
  content?: string
  quoteText?: string | null
  verseStart?: number | null
  verseEnd?: number | null
}): Note {
  const notes = allNotes()
  const position =
    notes.filter((n) => n.study_id === input.studyId).reduce((m, n) => Math.max(m, n.position), -1) +
    1
  const now = new Date().toISOString()
  const note: Note = {
    id: uid(),
    study_id: input.studyId,
    user_id: input.userId,
    note_type: input.noteType,
    content: input.content ?? '',
    quote_text: input.quoteText ?? null,
    verse_start: input.verseStart ?? null,
    verse_end: input.verseEnd ?? null,
    position,
    created_at: now,
    updated_at: now,
  }
  write(NOTES_KEY, [...notes, note])
  touchStudy(input.studyId)
  return note
}

export function updateLocalNote(
  id: string,
  patch: Partial<Pick<Note, 'content' | 'quote_text' | 'verse_start' | 'verse_end'>>,
): Note | null {
  const notes = allNotes()
  const idx = notes.findIndex((n) => n.id === id)
  if (idx < 0) return null
  notes[idx] = {
    ...notes[idx],
    ...patch,
    updated_at: new Date().toISOString(),
  }
  write(NOTES_KEY, notes)
  touchStudy(notes[idx].study_id)
  return notes[idx]
}

export function deleteLocalNote(id: string) {
  const notes = allNotes()
  const target = notes.find((n) => n.id === id)
  write(
    NOTES_KEY,
    notes.filter((n) => n.id !== id),
  )
  if (target) touchStudy(target.study_id)
}

function touchStudy(id: string) {
  const studies = allStudies()
  const idx = studies.findIndex((s) => s.id === id)
  if (idx < 0) return
  studies[idx] = { ...studies[idx], updated_at: new Date().toISOString() }
  write(STUDIES_KEY, studies)
}

export function computeLocalStats(userId: string): StudyStats {
  const studies = listLocalStudies(userId)
  const notes = allNotes().filter((n) => n.user_id === userId)
  const days = new Set(studies.map((s) => s.updated_at.slice(0, 10)))
  const sortedDays = [...days].sort()
  let longest = 0
  let current = 0
  let prev: string | null = null
  for (const day of sortedDays) {
    if (!prev) {
      current = 1
    } else {
      const prevDate = new Date(prev)
      const nextDate = new Date(day)
      const diff = (nextDate.getTime() - prevDate.getTime()) / 86400000
      current = diff === 1 ? current + 1 : 1
    }
    longest = Math.max(longest, current)
    prev = day
  }
  const today = new Date().toISOString().slice(0, 10)
  const yesterday = new Date(Date.now() - 86400000).toISOString().slice(0, 10)
  const last = sortedDays[sortedDays.length - 1]
  const currentStreak = last === today || last === yesterday ? current : 0

  return {
    currentStreak,
    longestStreak: longest,
    daysStudied: days.size,
    notesCreated: notes.length,
    studiesCreated: studies.length,
    coveredChapters: studies.map((s) => ({ bookId: s.book_id, chapter: s.chapter })),
  }
}
