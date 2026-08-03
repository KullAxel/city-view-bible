import { useEffect, useState } from 'react'
import { Link, useNavigate } from 'react-router-dom'
import { SetupBanner } from '../components/SetupBanner'
import { useAuth } from '../context/AuthContext'
import { listMyStudies } from '../lib/studiesApi'
import type { Study } from '../lib/studyTypes'

export function StudiesPage() {
  const { user, profile } = useAuth()
  const navigate = useNavigate()
  const [studies, setStudies] = useState<Study[]>([])
  const [loading, setLoading] = useState(true)
  const [error, setError] = useState('')

  useEffect(() => {
    if (!user) {
      setLoading(false)
      return
    }
    setLoading(true)
    listMyStudies(user.id)
      .then(setStudies)
      .catch((err) => setError(err instanceof Error ? err.message : 'Failed to load'))
      .finally(() => setLoading(false))
  }, [user])

  if (!user) {
    return (
      <div className="page study-skin">
        <SetupBanner />
        <section className="panel study-panel">
          <h1>Your Bible studies</h1>
          <p className="muted-light">Sign in or continue as guest to start studying.</p>
          <Link to="/auth" className="btn btn-accent">
            Open account
          </Link>
        </section>
      </div>
    )
  }

  return (
    <div className="page study-skin">
      <SetupBanner />
      <section className="panel study-panel">
        <div className="section-head light">
          <div>
            <p className="eyebrow light">Bible Study</p>
            <h1>Your studies</h1>
            <p className="muted-light">
              {profile ? `@${profile.handle}` : 'Saved on this device'}
            </p>
          </div>
        </div>

        {loading ? <p className="muted-light">Loading…</p> : null}
        {error ? <p className="form-error">{error}</p> : null}

        {!loading && studies.length === 0 ? (
          <div className="empty-study">
            <p>No studies yet.</p>
            <p className="muted-light">
              Open a chapter in Read, then tap <strong>Study this chapter</strong>.
            </p>
            <Link to="/" className="btn btn-accent">
              Browse Bible
            </Link>
          </div>
        ) : (
          <ul className="study-list">
            {studies.map((study) => (
              <li key={study.id}>
                <button
                  type="button"
                  className="study-list-item"
                  onClick={() => navigate(`/study/${study.id}`)}
                >
                  <strong>{study.title}</strong>
                  <span>
                    {study.book_name} {study.chapter}
                    {study.is_public ? ' · Public' : ' · Private'}
                  </span>
                </button>
              </li>
            ))}
          </ul>
        )}
      </section>
    </div>
  )
}
