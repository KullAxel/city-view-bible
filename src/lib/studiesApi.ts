import {
  computeLocalStats,
  createLocalNote,
  createLocalStudy,
  deleteLocalNote,
  deleteLocalStudy,
  getLocalStudy,
  listLocalPublicStudies,
  listLocalStudies,
  updateLocalNote,
  updateLocalStudy,
} from './localStudyStore'
import {
  getSupabase,
  isSupabaseConfigured,
  type Note,
  type NoteType,
  type Study,
} from './supabase'
import type { StudyStats, StudyWithNotes } from './studyTypes'

async function cloudClient() {
  const sb = getSupabase()
  if (!sb || !isSupabaseConfigured) return null
  const { data } = await sb.auth.getSession()
  return data.session ? sb : null
}

function mapStudyRow(row: Record<string, unknown>): StudyWithNotes {
  const notes = ((row.notes as Note[]) ?? []).sort((a, b) => a.position - b.position)
  const profile = (row.profile as StudyWithNotes['profile']) ?? null
  const {
    notes: _notes,
    profile: _profile,
    profiles: _profiles,
    ...study
  } = row
  return {
    ...(study as Study),
    notes,
    profile,
  }
}

export async function listMyStudies(userId: string) {
  const sb = await cloudClient()
  if (!sb) return listLocalStudies(userId)

  const { data, error } = await sb
    .from('studies')
    .select('*')
    .eq('user_id', userId)
    .order('updated_at', { ascending: false })
  if (error) throw error
  return (data ?? []) as Study[]
}

export async function listPublicStudies(): Promise<StudyWithNotes[]> {
  const sb = getSupabase()
  if (!sb || !isSupabaseConfigured) return listLocalPublicStudies()

  const { data, error } = await sb
    .from('studies')
    .select('*, notes(*), profile:profiles!studies_user_id_fkey(display_name, handle)')
    .eq('is_public', true)
    .order('updated_at', { ascending: false })
    .limit(40)
  if (error) throw error
  return ((data ?? []) as Record<string, unknown>[]).map(mapStudyRow)
}

export async function getStudy(id: string): Promise<StudyWithNotes | null> {
  const sb = getSupabase()
  if (sb && isSupabaseConfigured) {
    const { data, error } = await sb
      .from('studies')
      .select('*, notes(*), profile:profiles!studies_user_id_fkey(display_name, handle)')
      .eq('id', id)
      .maybeSingle()
    if (!error && data) return mapStudyRow(data as Record<string, unknown>)
  }
  return getLocalStudy(id)
}

export async function createStudy(input: {
  userId: string
  title: string
  bookId: string
  bookName: string
  chapter: number
  translationId: string
}) {
  const sb = await cloudClient()
  if (!sb) return createLocalStudy(input)

  const { data, error } = await sb
    .from('studies')
    .insert({
      user_id: input.userId,
      title: input.title,
      book_id: input.bookId,
      book_name: input.bookName,
      chapter: input.chapter,
      translation_id: input.translationId,
    })
    .select('*')
    .single()
  if (error) throw error
  return data as Study
}

export async function updateStudy(
  id: string,
  patch: { title?: string; is_public?: boolean },
) {
  const sb = await cloudClient()
  if (!sb) return updateLocalStudy(id, patch)

  const { data, error } = await sb
    .from('studies')
    .update(patch)
    .eq('id', id)
    .select('*')
    .single()
  if (error) throw error
  return data as Study
}

export async function removeStudy(id: string) {
  const sb = await cloudClient()
  if (!sb) {
    deleteLocalStudy(id)
    return
  }
  const { error } = await sb.from('studies').delete().eq('id', id)
  if (error) throw error
}

export async function createNote(input: {
  studyId: string
  userId: string
  noteType: NoteType
  content?: string
  quoteText?: string | null
  verseStart?: number | null
  verseEnd?: number | null
}) {
  const sb = await cloudClient()
  if (!sb) return createLocalNote(input)

  const existing = await getStudy(input.studyId)
  const position = existing?.notes.length ?? 0

  const { data, error } = await sb
    .from('notes')
    .insert({
      study_id: input.studyId,
      user_id: input.userId,
      note_type: input.noteType,
      content: input.content ?? '',
      quote_text: input.quoteText ?? null,
      verse_start: input.verseStart ?? null,
      verse_end: input.verseEnd ?? null,
      position,
    })
    .select('*')
    .single()
  if (error) throw error
  await sb
    .from('studies')
    .update({ updated_at: new Date().toISOString() })
    .eq('id', input.studyId)
  return data as Note
}

export async function saveNote(
  id: string,
  patch: {
    content?: string
    quote_text?: string | null
    verse_start?: number | null
    verse_end?: number | null
  },
) {
  const sb = await cloudClient()
  if (!sb) return updateLocalNote(id, patch)

  const { data, error } = await sb
    .from('notes')
    .update(patch)
    .eq('id', id)
    .select('*')
    .single()
  if (error) throw error
  return data as Note
}

export async function removeNote(id: string) {
  const sb = await cloudClient()
  if (!sb) {
    deleteLocalNote(id)
    return
  }
  const { error } = await sb.from('notes').delete().eq('id', id)
  if (error) throw error
}

export async function getStudyStats(userId: string): Promise<StudyStats> {
  const sb = await cloudClient()
  if (!sb) return computeLocalStats(userId)

  const [{ data: studies, error: studyError }, { data: notes, error: noteError }] =
    await Promise.all([
      sb.from('studies').select('book_id, chapter, updated_at').eq('user_id', userId),
      sb.from('notes').select('id').eq('user_id', userId),
    ])
  if (studyError) throw studyError
  if (noteError) throw noteError

  const studyRows = (studies ?? []) as Array<{
    book_id: string
    chapter: number
    updated_at: string
  }>
  const noteRows = (notes ?? []) as Array<{ id: string }>

  const days = new Set(studyRows.map((s) => s.updated_at.slice(0, 10)))
  const sortedDays = [...days].sort()
  let longest = 0
  let run = 0
  let prev: string | null = null
  for (const day of sortedDays) {
    if (!prev) run = 1
    else {
      const diff =
        (new Date(day).getTime() - new Date(prev).getTime()) / 86400000
      run = diff === 1 ? run + 1 : 1
    }
    longest = Math.max(longest, run)
    prev = day
  }
  const today = new Date().toISOString().slice(0, 10)
  const yesterday = new Date(Date.now() - 86400000).toISOString().slice(0, 10)
  const last = sortedDays[sortedDays.length - 1]
  const currentStreak = last === today || last === yesterday ? run : 0

  return {
    currentStreak,
    longestStreak: longest,
    daysStudied: days.size,
    notesCreated: noteRows.length,
    studiesCreated: studyRows.length,
    coveredChapters: studyRows.map((s) => ({
      bookId: s.book_id,
      chapter: s.chapter,
    })),
  }
}
