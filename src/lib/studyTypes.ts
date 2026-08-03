import type { Note, NoteType, Profile, Study } from './supabase'

export type { Note, NoteType, Profile, Study }

export type StudyWithNotes = Study & {
  notes: Note[]
  profile?: Pick<Profile, 'display_name' | 'handle'> | null
}

export type StudyStats = {
  currentStreak: number
  longestStreak: number
  daysStudied: number
  notesCreated: number
  studiesCreated: number
  coveredChapters: Array<{ bookId: string; chapter: number }>
}

export const NOTE_META: Record<
  NoteType,
  { label: string; description: string; accent: string; disabled?: boolean }
> = {
  quote: {
    label: 'Quote',
    description: 'Add a quote from the passage',
    accent: '#3dd68c',
  },
  freeform: {
    label: 'Freeform',
    description: 'Add a free form note',
    accent: '#5b9dff',
  },
  questions: {
    label: 'Questions',
    description: 'You can only have one questions note per session',
    accent: '#b57bff',
  },
  understand: {
    label: 'Understand',
    description: 'AI integration will be in a future version',
    accent: '#c9a227',
    disabled: true,
  },
}
