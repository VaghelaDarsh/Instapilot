import { useEffect, useMemo, useState } from 'react'
import { ResponsiveContainer, LineChart, Line, XAxis, YAxis, CartesianGrid, Tooltip } from 'recharts'
import { fetchAnalyticsOverview } from './api.js'
import styles from './Analytics.module.css'

// Phase 8 will replace these with real Instagram Insights data (best times, top posts, demographics).
const MOCK_BEST_TIMES = [
  { day: 'Monday', time: '9:00 AM', score: 88 },
  { day: 'Wednesday', time: '1:00 PM', score: 95 },
  { day: 'Friday', time: '6:30 PM', score: 99 },
  { day: 'Sunday', time: '11:00 AM', score: 76 },
]

const MOCK_TOP_POSTS = [
  { rank: 1, icon: '🎬', bg: 'linear-gradient(135deg,#8b5cf6,#ec4899)', title: 'Full-body HIIT in 10 minutes', metric: '42.1K reach' },
  { rank: 2, icon: '🖼️', bg: 'linear-gradient(135deg,#f59e0b,#ec4899)', title: 'Consistency beats intensity', metric: '38.7K reach' },
  { rank: 3, icon: '🗂️', bg: 'linear-gradient(135deg,#22d3ee,#8b5cf6)', title: '3 desk-job stretches', metric: '31.2K reach' },
  { rank: 4, icon: '🎬', bg: 'linear-gradient(135deg,#34d399,#22d3ee)', title: 'Studio tour: new equipment', metric: '27.9K reach' },
]

const MOCK_COUNTRIES = [
  { name: 'United States', pct: 42 },
  { name: 'India', pct: 18 },
  { name: 'United Kingdom', pct: 11 },
  { name: 'Canada', pct: 9 },
  { name: 'Australia', pct: 6 },
]

const MOCK_AGE_GENDER = [
  { lbl: '18–24', pct: 28, color: 'var(--cyan)' },
  { lbl: '25–34', pct: 44, color: 'var(--cyan)' },
  { lbl: '35–44', pct: 19, color: 'var(--cyan)' },
  { lbl: 'Female', pct: 61, color: 'var(--pink)' },
  { lbl: 'Male', pct: 37, color: 'var(--pink)' },
]

const formatCompact = (num) => new Intl.NumberFormat(undefined, { notation: 'compact', maximumFractionDigits: 1 }).format(num)

export default function Analytics() {
  const [overview, setOverview] = useState(null)
  const [loading, setLoading] = useState(true)
  const [error, setError] = useState('')

  useEffect(() => {
    let cancelled = false
    fetchAnalyticsOverview()
      .then((res) => !cancelled && setOverview(res.data))
      .catch((err) => !cancelled && setError(err.response?.data?.error || 'Failed to load analytics'))
      .finally(() => !cancelled && setLoading(false))

    return () => {
      cancelled = true
    }
  }, [])

  const timeSeries = overview?.timeSeries || []
  const firstPoint = timeSeries[0]
  const lastPoint = timeSeries[timeSeries.length - 1]

  const followerGrowthPct = firstPoint && lastPoint && firstPoint.followers
    ? ((lastPoint.followers - firstPoint.followers) / firstPoint.followers) * 100
    : null

  const totalReach = useMemo(() => timeSeries.reduce((sum, point) => sum + (point.reach || 0), 0), [timeSeries])

  const avgEngagementRate = useMemo(() => {
    const withReach = timeSeries.filter((point) => point.reach > 0)
    if (withReach.length === 0) return null
    const avg =
      withReach.reduce((sum, point) => sum + ((point.likes + point.comments + point.shares) / point.reach) * 100, 0) /
      withReach.length
    return avg
  }, [timeSeries])

  return (
    <div className={styles.page}>
      <div className={styles.pageHeader}>
        <div>
          <h1>Analytics</h1>
          <p>Deep performance insights across all connected pages.</p>
        </div>
        <div className={styles.tabs}>
          <button type="button" className="active">
            30 days
          </button>
          <button type="button">90 days</button>
          <button type="button">Year</button>
        </div>
      </div>

      {loading ? (
        <div className={styles.analyticsGrid}>
          {Array.from({ length: 4 }).map((_, i) => (
            <div key={i} className={`${styles.card} ${styles.statCard} ${styles.skeletonStatCard} ${styles.skeleton}`} />
          ))}
        </div>
      ) : error ? (
        <p className={styles.errorText}>{error}</p>
      ) : (
        <div className={styles.analyticsGrid}>
          <StatCard icon="👥" color="#8b5cf6" val={overview.accounts.totalFollowers.toLocaleString()} lbl="Total followers" />
          <StatCard
            icon="❤️"
            color="#f87171"
            val={avgEngagementRate !== null ? `${avgEngagementRate.toFixed(1)}%` : '—'}
            lbl="Engagement rate"
            isMock={overview.isMock}
          />
          <StatCard icon="👁️" color="#22d3ee" val={formatCompact(totalReach)} lbl="Reach (period)" isMock={overview.isMock} />
          <StatCard icon="🧭" color="#34d399" val={formatCompact(totalReach * 0.06)} lbl="Profile visits" isMock />
        </div>
      )}

      <div className={styles.bigChartGrid}>
        <div className={`${styles.card} ${styles.panel}`}>
          <div className={styles.panelHead}>
            <h3>Followers growth</h3>
            <div style={{ display: 'flex', gap: 8, alignItems: 'center' }}>
              {overview?.isMock && <span className={styles.mockPill}>Mock data</span>}
              {typeof followerGrowthPct === 'number' && (
                <span className={`${styles.pill} ${followerGrowthPct >= 0 ? styles.pillGreen : styles.pillRed}`}>
                  {followerGrowthPct >= 0 ? '+' : ''}
                  {followerGrowthPct.toFixed(1)}%
                </span>
              )}
            </div>
          </div>
          {loading ? (
            <div className={`${styles.skeleton} ${styles.skeletonChart}`} />
          ) : error ? (
            <p className={styles.errorText}>{error}</p>
          ) : timeSeries.length === 0 ? (
            <p className={styles.empty}>No growth data yet.</p>
          ) : (
            <ResponsiveContainer width="100%" height={230}>
              <LineChart data={timeSeries}>
                <CartesianGrid stroke="rgba(255,255,255,0.06)" vertical={false} />
                <XAxis dataKey="date" tick={{ fill: '#666a80', fontSize: 11 }} tickLine={false} axisLine={false} />
                <YAxis tick={{ fill: '#666a80', fontSize: 11 }} tickLine={false} axisLine={false} />
                <Tooltip contentStyle={{ background: '#13141f', border: '1px solid rgba(255,255,255,0.08)', borderRadius: 10 }} />
                <Line type="monotone" dataKey="followers" stroke="#8b5cf6" strokeWidth={2} dot={false} />
              </LineChart>
            </ResponsiveContainer>
          )}
        </div>

        <div className={`${styles.card} ${styles.panel}`}>
          <div className={styles.panelHead}>
            <h3>Best posting times</h3>
            <span className={styles.mockPill}>Mock data</span>
          </div>
          {MOCK_BEST_TIMES.map((entry) => (
            <div key={entry.day} className={styles.barRow}>
              <div className={styles.barLbl}>{entry.day}</div>
              <div className={styles.barTrack}>
                <div className={styles.barFill} style={{ width: `${entry.score}%` }} />
              </div>
              <div className={styles.barNum}>{entry.time}</div>
            </div>
          ))}
        </div>
      </div>

      <div className={styles.bigChartGrid} style={{ marginTop: 22 }}>
        <div className={`${styles.card} ${styles.panel}`}>
          <div className={styles.panelHead}>
            <h3>Top performing posts</h3>
            <span className={styles.mockPill}>Mock data</span>
          </div>
          {MOCK_TOP_POSTS.map((post) => (
            <div key={post.rank} className={styles.topPostRow}>
              <span className={styles.rank}>#{post.rank}</span>
              <div className={styles.thumb} style={{ background: post.bg }}>
                {post.icon}
              </div>
              <div className={styles.topPostTitle}>{post.title}</div>
              <span className={`${styles.pill} ${styles.pillCyan}`}>{post.metric}</span>
            </div>
          ))}
        </div>

        <div className={`${styles.card} ${styles.panel}`}>
          <div className={styles.panelHead}>
            <h3>Audience demographics</h3>
            <span className={styles.mockPill}>Mock data</span>
          </div>

          <h4 className={styles.demoHeading}>Top countries</h4>
          {MOCK_COUNTRIES.map((country) => (
            <div key={country.name} className={styles.barRow}>
              <div className={styles.barLbl}>{country.name}</div>
              <div className={styles.barTrack}>
                <div className={styles.barFill} style={{ width: `${country.pct}%` }} />
              </div>
              <div className={styles.barNum}>{country.pct}%</div>
            </div>
          ))}

          <h4 className={styles.demoHeading}>Age &amp; gender</h4>
          {MOCK_AGE_GENDER.map((entry) => (
            <div key={entry.lbl} className={styles.barRow}>
              <div className={styles.barLbl}>{entry.lbl}</div>
              <div className={styles.barTrack}>
                <div className={styles.barFill} style={{ width: `${entry.pct}%`, background: entry.color }} />
              </div>
              <div className={styles.barNum}>{entry.pct}%</div>
            </div>
          ))}
        </div>
      </div>
    </div>
  )
}

function StatCard({ icon, color, val, lbl, isMock }) {
  return (
    <div className={`${styles.card} ${styles.statCard}`}>
      <div className={styles.statTop}>
        <div className={styles.statIcon} style={{ background: `${color}22`, color }}>
          {icon}
        </div>
        {isMock && <span className={styles.mockPill}>Mock</span>}
      </div>
      <div className={styles.statVal}>{val}</div>
      <div className={styles.statLbl}>{lbl}</div>
    </div>
  )
}
