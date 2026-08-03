import { useEffect, useState } from 'react'
import { Link } from 'react-router-dom'
import { SetupBanner } from '../components/SetupBanner'
import { listPublicStudies } from '../lib/studiesApi'
import type { StudyWithNotes } from '../lib/studyTypes'

export function CommunityPage() {
  const [items, setItems] = useState<StudyWithNotes[]>([])
  const [loading, setLoading] = useState(true)
  const [error, setError] = useState('')

  useEffect(() => {
    setLoading(true)
    listPublicStudies()
      .then(setItems)
      .catch((err) => setError(err instanceof Error ? err.message : 'Failed to load'))
      .finally(() => setLoading(false))
  }, [])

  return (
    <div className="page study-skin">
      <SetupBanner />
      <section className="panel study-panel">
        <p className="eyebrow light">Community</p>
        <h1>Shared studies</h1>
        <p className="muted-light">
          Public notes, quotes, and ideas from City View Bible readers.
        </p>

        {loading ? <p className="muted-light">Loading…</p> : null}
        {error ? <p className="form-error">{error}</p> : null}

        {!loading && items.length === 0 ? (
          <div className="empty-study">
            <p>No public studies yet.</p>
            <p className="muted-light">
              Open a study and tap <strong>Share to community</strong>.
            </p>
            <Link to="/studies" className="btn btn-accent">
              My studies
            </Link>
          </div>
        ) : (
          <ul className="community-list">
            {items.map((study) => {
              const quote = study.notes.find((n) => n.note_type === 'quote')
              const freeform = study.notes.find((n) => n.note_type === 'freeform' && n.content)
              return (
                <li key={study.id}>
                  <Link to={`/study/${study.id}`} className="community-card">
                    <div className="community-card-top">
                      <strong>
                        {study.book_name} {study.chapter}
                      </strong>
                      <span>@{study.profile?.handle || 'member'}</span>
                    </div>
                    <h3>{study.title}</h3>
                    {quote?.quote_text ? (
                      <blockquote>“{quote.quote_text}”</blockquote>
                    ) : null}
                    {freeform?.content ? (
                      <p>{freeform.content.slice(0, 160)}</p>
                    ) : (
                      <p className="muted-light">{study.notes.length} note(s)</p>
                    )}
                  </Link>
                </li>
              )
            })}
          </ul>
        )}
      </section>
    </div>
  )
}
