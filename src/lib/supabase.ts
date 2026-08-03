import { createClient, type SupabaseClient } from '@supabase/supabase-js'

const url = import.meta.env.VITE_SUPABASE_URL as string | undefined
const anonKey = import.meta.env.VITE_SUPABASE_ANON_KEY as string | undefined

export const isSupabaseConfigured = Boolean(
  url &&
    anonKey &&
    !url.includes('YOUR_PROJECT') &&
    !anonKey.includes('YOUR_SUPABASE'),
)

export type NoteType = 'quote' | 'freeform' | 'questions' | 'understand'

export type Profile = {
  id: string
  display_name: string
  handle: string
  created_at: string
}

export type Study = {
  id: string
  user_id: string
  title: string
  book_id: string
  book_name: string
  chapter: number
  translation_id: string
  is_public: boolean
  created_at: string
  updated_at: string
}

export type Note = {
  id: string
  study_id: string
  user_id: string
  note_type: NoteType
  content: string
  quote_text: string | null
  verse_start: number | null
  verse_end: number | null
  position: number
  created_at: string
  updated_at: string
}

let client: SupabaseClient | null = null

export function getSupabase(): SupabaseClient | null {
  if (!isSupabaseConfigured) return null
  if (!client) {
    client = createClient(url!, anonKey!, {
      auth: {
        persistSession: true,
        autoRefreshToken: true,
        detectSessionInUrl: true,
      },
    })
  }
  return client
}
