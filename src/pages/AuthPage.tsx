import { useState, type FormEvent } from 'react'
import { Link, Navigate } from 'react-router-dom'
import { SetupBanner } from '../components/SetupBanner'
import { useAuth } from '../context/AuthContext'

export function AuthPage() {
  const { user, configured, signIn, signUp, continueAsGuest } = useAuth()
  const [mode, setMode] = useState<'signin' | 'signup'>('signin')
  const [email, setEmail] = useState('')
  const [password, setPassword] = useState('')
  const [displayName, setDisplayName] = useState('')
  const [error, setError] = useState('')
  const [busy, setBusy] = useState(false)

  if (user) return <Navigate to="/account" replace />

  async function onSubmit(event: FormEvent) {
    event.preventDefault()
    setBusy(true)
    setError('')
    try {
      if (!configured) {
        continueAsGuest(displayName || 'Guest')
        return
      }
      if (mode === 'signup') {
        await signUp(email, password, displayName || email.split('@')[0])
      } else {
        await signIn(email, password)
      }
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Authentication failed')
    } finally {
      setBusy(false)
    }
  }

  return (
    <div className="page auth-page study-skin">
      <SetupBanner />
      <section className="panel study-panel">
        <p className="brand-mark light">City View Church</p>
        <h1>{mode === 'signin' ? 'Welcome back' : 'Create account'}</h1>
        <p className="muted-light">
          Save studies, notes, and share with the City View community.
        </p>

        <form className="auth-form" onSubmit={onSubmit}>
          {mode === 'signup' || !configured ? (
            <label>
              Display name
              <input
                value={displayName}
                onChange={(e) => setDisplayName(e.target.value)}
                placeholder="Your name"
              />
            </label>
          ) : null}
          {configured ? (
            <>
              <label>
                Email
                <input
                  type="email"
                  required
                  value={email}
                  onChange={(e) => setEmail(e.target.value)}
                  placeholder="you@example.com"
                />
              </label>
              <label>
                Password
                <input
                  type="password"
                  required
                  minLength={6}
                  value={password}
                  onChange={(e) => setPassword(e.target.value)}
                  placeholder="At least 6 characters"
                />
              </label>
            </>
          ) : null}
          {error ? <p className="form-error">{error}</p> : null}
          <button type="submit" className="btn btn-accent" disabled={busy}>
            {busy
              ? 'Please wait…'
              : configured
                ? mode === 'signin'
                  ? 'Sign in'
                  : 'Sign up'
                : 'Continue as guest'}
          </button>
        </form>

        {configured ? (
          <button
            type="button"
            className="text-link light"
            onClick={() => setMode((m) => (m === 'signin' ? 'signup' : 'signin'))}
          >
            {mode === 'signin'
              ? 'Need an account? Sign up'
              : 'Already have an account? Sign in'}
          </button>
        ) : (
          <button
            type="button"
            className="btn btn-ghost light-border"
            onClick={() => continueAsGuest(displayName || 'Guest')}
          >
            Continue locally without cloud sync
          </button>
        )}

        <Link to="/" className="text-link light">
          ← Back to Bible
        </Link>
      </section>
    </div>
  )
}
