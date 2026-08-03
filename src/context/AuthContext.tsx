import {
  createContext,
  useCallback,
  useContext,
  useEffect,
  useMemo,
  useState,
  type ReactNode,
} from 'react'
import {
  ensureLocalProfile,
  getLocalProfile,
  updateLocalProfile,
} from '../lib/localStudyStore'
import {
  getSupabase,
  isSupabaseConfigured,
  type Profile,
} from '../lib/supabase'
import type { Session, User } from '@supabase/supabase-js'

type AuthContextValue = {
  configured: boolean
  loading: boolean
  user: User | null
  session: Session | null
  profile: Profile | null
  mode: 'cloud' | 'local'
  signUp: (email: string, password: string, displayName: string) => Promise<void>
  signIn: (email: string, password: string) => Promise<void>
  signOut: () => Promise<void>
  continueAsGuest: (displayName?: string) => void
  updateProfile: (patch: Partial<Pick<Profile, 'display_name' | 'handle'>>) => Promise<void>
  refreshProfile: () => Promise<void>
}

const AuthContext = createContext<AuthContextValue | null>(null)

export function AuthProvider({ children }: { children: ReactNode }) {
  const configured = isSupabaseConfigured
  const [loading, setLoading] = useState(true)
  const [user, setUser] = useState<User | null>(null)
  const [session, setSession] = useState<Session | null>(null)
  const [profile, setProfile] = useState<Profile | null>(null)
  const [localUserId, setLocalUserId] = useState<string | null>(null)

  const loadCloudProfile = useCallback(async (userId: string) => {
    const sb = getSupabase()
    if (!sb) return
    const { data } = await sb.from('profiles').select('*').eq('id', userId).maybeSingle()
    setProfile(data)
  }, [])

  useEffect(() => {
    const sb = getSupabase()
    if (!configured || !sb) {
      const local = getLocalProfile()
      if (local) {
        setProfile(local)
        setLocalUserId(local.id)
      }
      setLoading(false)
      return
    }

    let mounted = true
    sb.auth.getSession().then(({ data }) => {
      if (!mounted) return
      setSession(data.session)
      setUser(data.session?.user ?? null)
      if (data.session?.user) {
        void loadCloudProfile(data.session.user.id).finally(() => {
          if (mounted) setLoading(false)
        })
      } else {
        setLoading(false)
      }
    })

    const { data: sub } = sb.auth.onAuthStateChange((_event, next) => {
      setSession(next)
      setUser(next?.user ?? null)
      if (next?.user) void loadCloudProfile(next.user.id)
      else setProfile(null)
    })

    return () => {
      mounted = false
      sub.subscription.unsubscribe()
    }
  }, [configured, loadCloudProfile])

  const effectiveUser = useMemo(() => {
    if (user) return user
    if (localUserId) {
      return { id: localUserId } as User
    }
    return null
  }, [user, localUserId])

  const value = useMemo<AuthContextValue>(
    () => ({
      configured,
      loading,
      user: effectiveUser,
      session,
      profile,
      mode: configured && user ? 'cloud' : 'local',
      async signUp(email, password, displayName) {
        const sb = getSupabase()
        if (!sb) throw new Error('Supabase is not configured yet.')
        const { error } = await sb.auth.signUp({
          email,
          password,
          options: { data: { display_name: displayName } },
        })
        if (error) throw error
      },
      async signIn(email, password) {
        const sb = getSupabase()
        if (!sb) throw new Error('Supabase is not configured yet.')
        const { error } = await sb.auth.signInWithPassword({ email, password })
        if (error) throw error
      },
      async signOut() {
        const sb = getSupabase()
        if (sb && user) await sb.auth.signOut()
        setLocalUserId(null)
        setProfile(null)
      },
      continueAsGuest(displayName) {
        const local = ensureLocalProfile(displayName || 'Guest')
        setProfile(local)
        setLocalUserId(local.id)
      },
      async updateProfile(patch) {
        if (configured && user) {
          const sb = getSupabase()
          if (!sb) return
          const { data, error } = await sb
            .from('profiles')
            .update(patch)
            .eq('id', user.id)
            .select('*')
            .single()
          if (error) throw error
          setProfile(data)
          return
        }
        setProfile(updateLocalProfile(patch))
      },
      async refreshProfile() {
        if (user && configured) await loadCloudProfile(user.id)
      },
    }),
    [configured, loading, effectiveUser, session, profile, user, loadCloudProfile],
  )

  return <AuthContext.Provider value={value}>{children}</AuthContext.Provider>
}

export function useAuth() {
  const ctx = useContext(AuthContext)
  if (!ctx) throw new Error('useAuth must be used within AuthProvider')
  return ctx
}
