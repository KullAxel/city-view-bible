import { isSupabaseConfigured } from '../lib/supabase'

export function SetupBanner() {
  if (isSupabaseConfigured) return null
  return (
    <div className="setup-banner">
      <strong>Supabase not connected yet.</strong> Studies work locally on this
      device. For sign-in sync and church-wide community sharing, add your
      Supabase URL + anon key (see README).
    </div>
  )
}
