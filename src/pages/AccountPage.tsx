import { useEffect, useMemo, useState } from 'react'
import { Link, Navigate } from 'react-router-dom'
import { SetupBanner } from '../components/SetupBanner'
import { useAuth } from '../context/AuthContext'
import { getStudyStats, listMyStudies } from '../lib/studiesApi'
import type { Study, StudyStats } from '../lib/studyTypes'

const BOOK_ORDER = [
  'GEN', 'EXO', 'LEV', 'NUM', 'DEU', 'JOS', 'JDG', 'RUT', '1SA', '2SA', '1KI', '2KI',
  '1CH', '2CH', 'EZR', 'NEH', 'EST', 'JOB', 'PSA', 'PRO', 'ECC', 'SNG', 'ISA', 'JER',
  'LAM', 'EZK', 'DAN', 'HOS', 'JOL', 'AMO', 'OBA', 'JON', 'MIC', 'NAM', 'HAB', 'ZEP',
  'HAG', 'ZEC', 'MAL', 'MAT', 'MRK', 'LUK', 'JHN', 'ACT', 'ROM', '1CO', '2CO', 'GAL',
  'EPH', 'PHP', 'COL', '1TH', '2TH', '1TI', '2TI', 'TIT', 'PHM', 'HEB', 'JAS', '1PE',
  '2PE', '1JN', '2JN', '3JN', 'JUD', 'REV',
]

const CHAPTER_COUNTS: Record<string, number> = {
  GEN: 50, EXO: 40, LEV: 27, NUM: 36, DEU: 34, JOS: 24, JDG: 21, RUT: 4, '1SA': 31, '2SA': 24,
  '1KI': 22, '2KI': 25, '1CH': 29, '2CH': 36, EZR: 10, NEH: 13, EST: 10, JOB: 42, PSA: 150,
  PRO: 31, ECC: 12, SNG: 8, ISA: 66, JER: 52, LAM: 5, EZK: 48, DAN: 12, HOS: 14, JOL: 3,
  AMO: 9, OBA: 1, JON: 4, MIC: 7, NAM: 3, HAB: 3, ZEP: 3, HAG: 2, ZEC: 14, MAL: 4, MAT: 28,
  MRK: 16, LUK: 24, JHN: 21, ACT: 28, ROM: 16, '1CO': 16, '2CO': 13, GAL: 6, EPH: 6, PHP: 4,
  COL: 4, '1TH': 5, '2TH': 3, '1TI': 6, '2TI': 4, TIT: 3, PHM: 1, HEB: 13, JAS: 5, '1PE': 5,
  '2PE': 3, '1JN': 5, '2JN': 1, '3JN': 1, JUD: 1, REV: 22,
}

export function AccountPage() {
  const { user, profile, mode, signOut, configured } = useAuth()
  const [stats, setStats] = useState<StudyStats | null>(null)
  const [studies, setStudies] = useState<Study[]>([])
  const [loading, setLoading] = useState(true)

  useEffect(() => {
    if (!user) return
    setLoading(true)
    Promise.all([getStudyStats(user.id), listMyStudies(user.id)])
      .then(([nextStats, nextStudies]) => {
        setStats(nextStats)
        setStudies(nextStudies)
      })
      .finally(() => setLoading(false))
  }, [user])

  const covered = useMemo(() => {
    const set = new Set(
      (stats?.coveredChapters ?? []).map((c) => `${c.bookId}:${c.chapter}`),
    )
    return set
  }, [stats])

  if (!user) return <Navigate to="/auth" replace />

  return (
    <div className="page study-skin account-page">
      <SetupBanner />
      <section className="panel study-panel">
        <div className="profile-head">
          <div className="avatar" aria-hidden="true">
            {(profile?.display_name || 'C').slice(0, 1).toUpperCase()}
          </div>
          <div>
            <h1>{profile?.display_name || 'City View member'}</h1>
            <p className="muted-light">
              @{profile?.handle || 'member'} · {mode === 'cloud' ? 'Synced' : 'Local guest'}
            </p>
          </div>
        </div>

        {!configured ? (
          <div className="info-card">
            Cloud accounts unlock sync across phones and a shared community feed. Add
            Supabase keys to enable sign-in.
          </div>
        ) : null}

        <div className="stats-grid">
          <StatCard label="Current streak" value={stats?.currentStreak ?? 0} />
          <StatCard label="Longest streak" value={stats?.longestStreak ?? 0} />
          <StatCard label="Days studied" value={stats?.daysStudied ?? 0} />
          <StatCard label="Notes created" value={stats?.notesCreated ?? 0} />
        </div>

        <div className="section-head light">
          <h2>Recent studies</h2>
          <Link to="/studies" className="text-link light">
            View all
          </Link>
        </div>
        {loading ? <p className="muted-light">Loading…</p> : null}
        <ul className="study-list compact">
          {studies.slice(0, 5).map((study) => (
            <li key={study.id}>
              <Link to={`/study/${study.id}`} className="study-list-item linkish">
                <strong>{study.title}</strong>
                <span>
                  {study.book_name} {study.chapter}
                  {study.is_public ? ' · Public' : ''}
                </span>
              </Link>
            </li>
          ))}
        </ul>

        <h2>Bible study coverage</h2>
        <p className="muted-light">Yellow = chapters you have studied.</p>
        <div className="coverage-board">
          {BOOK_ORDER.map((bookId) => (
            <div key={bookId} className="coverage-row">
              <span className="coverage-book">{bookId}</span>
              <div className="coverage-chapters">
                {Array.from({ length: CHAPTER_COUNTS[bookId] || 1 }, (_, i) => {
                  const chapter = i + 1
                  const isCovered = covered.has(`${bookId}:${chapter}`)
                  return (
                    <span
                      key={chapter}
                      className={`coverage-cell ${isCovered ? 'is-covered' : ''}`}
                      title={`${bookId} ${chapter}`}
                    />
                  )
                })}
              </div>
            </div>
          ))}
        </div>

        <button type="button" className="btn btn-ghost light-border" onClick={() => void signOut()}>
          Sign out
        </button>
      </section>
    </div>
  )
}

function StatCard({ label, value }: { label: string; value: number }) {
  return (
    <div className="stat-card">
      <strong>{value}</strong>
      <span>{label}</span>
    </div>
  )
}
