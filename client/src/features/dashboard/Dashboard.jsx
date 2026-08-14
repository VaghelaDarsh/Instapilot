import { useEffect, useMemo, useState } from 'react'
import {
  ResponsiveContainer,
  LineChart,
  Line,
  XAxis,
  YAxis,
  CartesianGrid,
  Tooltip,
  BarChart,
  Bar,
  PieChart,
  Pie,
  Cell,
} from 'recharts'
import { useAuthStore } from '../auth/store.js'
import { fetchAnalyticsOverview, fetchRecentPosts, fetchRecentNotifications } from './api.js'
import styles from './Dashboard.module.css'

const TYPE_COLORS = { post: '#8b5cf6', reel: '#22d3ee', story: '#ec4899', carousel: '#f59e0b' }
const STATUS_COLORS = { draft: '#666a80', scheduled: '#22d3ee', published: '#34d399', failed: '#f87171' }
const STATUS_PILLS = { draft: 'pill', scheduled: 'pillCyan', published: 'pillGreen', failed: 'pillRed' }

const formatRelativeTime = (isoDate) => {
  const diffMs = Date.now() - new Date(isoDate).getTime()
  const minutes = Math.floor(diffMs / 60000)
  if (minutes < 1) return 'just now'
  if (minutes < 60) return `${minutes} minute${minutes === 1 ? '' : 's'} ago`
  const hours = Math.floor(minutes / 60)
  if (hours < 24) return `${hours} hour${hours === 1 ? '' : 's'} ago`
  const days = Math.floor(hours / 24)
  return `${days} day${days === 1 ? '' : 's'} ago`
}

const formatScheduledTime = (isoDate) => {
  const date = new Date(isoDate)
  return {
    time: date.toLocaleTimeString(undefined, { hour: 'numeric', minute: '2-digit', hour12: false }),
    day: date.toLocaleDateString(undefined, { month: 'short', day: 'numeric' }),
  }
}

const Skeleton = ({ className }) => <div className={`${styles.skeleton} ${className || ''}`} />

export default function Dashboard() {
  const user = useAuthStore((state) => state.user)

  const [overview, setOverview] = useState(null)
  const [posts, setPosts] = useState(null)
  const [notifications, setNotifications] = useState(null)
  const [loading, setLoading] = useState({ overview: true, posts: true, notifications: true })
  const [errors, setErrors] = useState({})

  useEffect(() => {
    let cancelled = false

    fetchAnalyticsOverview()
      .then((res) => !cancelled && setOverview(res.data))
      .catch((err) => !cancelled && setErrors((prev) => ({ ...prev, overview: err.response?.data?.error || 'Failed to load analytics' })))
      .finally(() => !cancelled && setLoading((prev) => ({ ...prev, overview: false })))

    fetchRecentPosts(8)
      .then((res) => !cancelled && setPosts(res.data))
      .catch((err) => !cancelled && setErrors((prev) => ({ ...prev, posts: err.response?.data?.error || 'Failed to load posts' })))
      .finally(() => !cancelled && setLoading((prev) => ({ ...prev, posts: false })))

    fetchRecentNotifications(5)
      .then((res) => !cancelled && setNotifications(res.data))
      .catch((err) => !cancelled && setErrors((prev) => ({ ...prev, notifications: err.response?.data?.error || 'Failed to load notifications' })))
      .finally(() => !cancelled && setLoading((prev) => ({ ...prev, notifications: false })))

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
  const reachGrowthPct = firstPoint && lastPoint && firstPoint.reach
    ? ((lastPoint.reach - firstPoint.reach) / firstPoint.reach) * 100
    : null

  const contentMix = useMemo(() => {
    if (!posts?.length) return []
    const counts = posts.reduce((acc, post) => ({ ...acc, [post.type]: (acc[post.type] || 0) + 1 }), {})
    return Object.entries(counts).map(([type, value]) => ({ name: type, value }))
  }, [posts])

  const statusBreakdown = useMemo(() => {
    if (!overview?.posts) return []
    return ['draft', 'scheduled', 'published', 'failed'].map((status) => ({
      status,
      count: overview.posts[status] || 0,
    }))
  }, [overview])

  const upcomingPosts = useMemo(() => {
    if (!posts?.length) return []
    return posts
      .filter((post) => post.status === 'scheduled' && post.scheduledAt)
      .sort((a, b) => new Date(a.scheduledAt) - new Date(b.scheduledAt))
      .slice(0, 5)
  }, [posts])

  return (
    <div className={styles.page}>
      <div className={styles.pageHeader}>
        <div>
          <h1>Good to see you{user?.fullName ? `, ${user.fullName.split(' ')[0]}` : ''} 👋</h1>
          <p>Here's how {user?.companyName || 'your workspace'} is performing today.</p>
        </div>
        <div className={styles.headerActions}>
          <button type="button" className={styles.btn}>
            Open calendar
          </button>
          <button type="button" className={`${styles.btn} ${styles.btnPrimary}`}>
            Generate post
          </button>
        </div>
      </div>

      {/* ---------- stat cards ---------- */}
      {loading.overview ? (
        <div className={styles.statGrid}>
          {Array.from({ length: 4 }).map((_, i) => (
            <div key={i} className={`${styles.card} ${styles.statCard} ${styles.skeletonStatCard}`} />
          ))}
        </div>
      ) : errors.overview ? (
        <p className={styles.errorText}>{errors.overview}</p>
      ) : (
        <div className={styles.statGrid}>
          <StatCard icon="👥" color="#8b5cf6" value={overview.accounts.totalAccounts} label="Connected accounts" />
          <StatCard
            icon="📣"
            color="#22d3ee"
            value={overview.accounts.totalFollowers.toLocaleString()}
            label="Total followers"
            deltaPct={followerGrowthPct}
          />
          <StatCard icon="✅" color="#34d399" value={overview.posts.published} label="Posts published" />
          <StatCard
            icon="🌐"
            color="#f59e0b"
            value={lastPoint ? lastPoint.reach.toLocaleString() : 0}
            label="Reach (latest)"
            deltaPct={reachGrowthPct}
          />
        </div>
      )}

      {/* ---------- charts row ---------- */}
      <div className={styles.dashGrid}>
        <div className={`${styles.card} ${styles.panel}`}>
          <div className={styles.panelHead}>
            <h3>Performance overview</h3>
            {overview?.isMock && <span className={styles.mockPill}>Mock data</span>}
            <div className={styles.chartLegend}>
              <span>
                <i className={styles.legendDot} style={{ background: '#8b5cf6' }} />
                Followers
              </span>
              <span>
                <i className={styles.legendDot} style={{ background: '#22d3ee' }} />
                Engagement
              </span>
            </div>
          </div>
          {loading.overview ? (
            <Skeleton className={styles.skeletonChart} />
          ) : errors.overview ? (
            <p className={styles.errorText}>{errors.overview}</p>
          ) : timeSeries.length === 0 ? (
            <p className={styles.empty}>No performance data yet.</p>
          ) : (
            <ResponsiveContainer width="100%" height={220}>
              <LineChart data={timeSeries}>
                <CartesianGrid stroke="rgba(255,255,255,0.06)" vertical={false} />
                <XAxis dataKey="date" tick={{ fill: '#666a80', fontSize: 11 }} tickLine={false} axisLine={false} />
                <YAxis tick={{ fill: '#666a80', fontSize: 11 }} tickLine={false} axisLine={false} />
                <Tooltip contentStyle={{ background: '#13141f', border: '1px solid rgba(255,255,255,0.08)', borderRadius: 10 }} />
                <Line type="monotone" dataKey="followers" stroke="#8b5cf6" strokeWidth={2} dot={false} />
                <Line type="monotone" dataKey="engagement" stroke="#22d3ee" strokeWidth={2} dot={false} />
              </LineChart>
            </ResponsiveContainer>
          )}
        </div>

        <div className={`${styles.card} ${styles.panel}`}>
          <div className={styles.panelHead}>
            <h3>Content mix</h3>
          </div>
          {loading.posts ? (
            <Skeleton className={styles.skeletonChart} />
          ) : errors.posts ? (
            <p className={styles.errorText}>{errors.posts}</p>
          ) : contentMix.length === 0 ? (
            <p className={styles.empty}>No posts yet — generate one to see your content mix.</p>
          ) : (
            <>
              <ResponsiveContainer width="100%" height={200}>
                <PieChart>
                  <Pie data={contentMix} dataKey="value" nameKey="name" innerRadius={55} outerRadius={80} paddingAngle={3}>
                    {contentMix.map((entry) => (
                      <Cell key={entry.name} fill={TYPE_COLORS[entry.name] || '#8b5cf6'} />
                    ))}
                  </Pie>
                  <Tooltip contentStyle={{ background: '#13141f', border: '1px solid rgba(255,255,255,0.08)', borderRadius: 10 }} />
                </PieChart>
              </ResponsiveContainer>
              <div className={styles.chartLegend} style={{ flexWrap: 'wrap', marginTop: 12 }}>
                {contentMix.map((entry) => (
                  <span key={entry.name}>
                    <i className={styles.legendDot} style={{ background: TYPE_COLORS[entry.name] || '#8b5cf6' }} />
                    {entry.name} ({entry.value})
                  </span>
                ))}
              </div>
            </>
          )}
        </div>
      </div>

      <div className={styles.dashGrid} style={{ marginTop: 22 }}>
        <div className={`${styles.card} ${styles.panel}`}>
          <div className={styles.panelHead}>
            <h3>Posts by status</h3>
          </div>
          {loading.overview ? (
            <Skeleton className={styles.skeletonChart} />
          ) : errors.overview ? (
            <p className={styles.errorText}>{errors.overview}</p>
          ) : !statusBreakdown.some((s) => s.count > 0) ? (
            <p className={styles.empty}>No posts yet.</p>
          ) : (
            <ResponsiveContainer width="100%" height={200}>
              <BarChart data={statusBreakdown}>
                <CartesianGrid stroke="rgba(255,255,255,0.06)" vertical={false} />
                <XAxis dataKey="status" tick={{ fill: '#666a80', fontSize: 11 }} tickLine={false} axisLine={false} />
                <YAxis tick={{ fill: '#666a80', fontSize: 11 }} tickLine={false} axisLine={false} allowDecimals={false} />
                <Tooltip contentStyle={{ background: '#13141f', border: '1px solid rgba(255,255,255,0.08)', borderRadius: 10 }} />
                <Bar dataKey="count" radius={[6, 6, 0, 0]}>
                  {statusBreakdown.map((entry) => (
                    <Cell key={entry.status} fill={STATUS_COLORS[entry.status]} />
                  ))}
                </Bar>
              </BarChart>
            </ResponsiveContainer>
          )}
        </div>

        <div className={`${styles.card} ${styles.panel}`}>
          <div className={styles.panelHead}>
            <h3>Recent notifications</h3>
          </div>
          {loading.notifications ? (
            <>
              <Skeleton className={styles.skeletonLine} />
              <Skeleton className={styles.skeletonLine} />
              <Skeleton className={styles.skeletonLine} />
            </>
          ) : errors.notifications ? (
            <p className={styles.errorText}>{errors.notifications}</p>
          ) : notifications.length === 0 ? (
            <p className={styles.empty}>You're all caught up.</p>
          ) : (
            notifications.map((notification) => (
              <div key={notification._id} className={styles.listItem}>
                <div className={styles.listIcon} style={{ background: 'rgba(139,92,246,0.14)', color: '#a78bfa' }}>
                  🔔
                </div>
                <div className={styles.listBody}>
                  <b>{notification.type}</b>
                  <span>{notification.message}</span>
                  <span>{formatRelativeTime(notification.createdAt)}</span>
                </div>
              </div>
            ))
          )}
        </div>
      </div>

      {/* ---------- quick actions ---------- */}
      <h2 className={styles.sectionTitle}>Quick actions</h2>
      <div className={styles.quickActions}>
        {[
          { icon: '✨', label: 'Generate post' },
          { icon: '📷', label: 'Connect Instagram' },
          { icon: '⚙️', label: 'New automation' },
          { icon: '📁', label: 'Upload media' },
        ].map((action) => (
          <button type="button" key={action.label} className={styles.qaBtn}>
            <span className={styles.qaIcon}>{action.icon}</span>
            <b>{action.label}</b>
          </button>
        ))}
      </div>

      {/* ---------- upcoming + posts ---------- */}
      <div className={styles.dashGrid} style={{ marginTop: 26 }}>
        <div className={`${styles.card} ${styles.panel}`}>
          <div className={styles.panelHead}>
            <h3>Upcoming scheduled posts</h3>
          </div>
          {loading.posts ? (
            <>
              <Skeleton className={styles.skeletonLine} />
              <Skeleton className={styles.skeletonLine} />
            </>
          ) : errors.posts ? (
            <p className={styles.errorText}>{errors.posts}</p>
          ) : upcomingPosts.length === 0 ? (
            <p className={styles.empty}>Nothing scheduled yet.</p>
          ) : (
            upcomingPosts.map((post) => {
              const { time, day } = formatScheduledTime(post.scheduledAt)
              return (
                <div key={post._id} className={styles.upcomingItem}>
                  <div className={styles.upcomingTime}>
                    <b>{time}</b>
                    <span>{day}</span>
                  </div>
                  <div className={styles.thumb}>📄</div>
                  <div className={styles.upcomingTitle}>{post.caption || `Untitled ${post.type}`}</div>
                  <span className={`${styles.pill} ${styles.pillViolet}`}>{post.type}</span>
                </div>
              )
            })
          )}
        </div>

        <div className={`${styles.card} ${styles.panel}`}>
          <div className={styles.panelHead}>
            <h3>Latest AI generated posts</h3>
          </div>
          {loading.posts ? (
            <>
              <Skeleton className={styles.skeletonLine} />
              <Skeleton className={styles.skeletonLine} />
            </>
          ) : errors.posts ? (
            <p className={styles.errorText}>{errors.posts}</p>
          ) : posts.filter((post) => post.generatedByAI).length === 0 ? (
            <p className={styles.empty}>No AI-generated posts yet — try the Content Studio.</p>
          ) : (
            posts
              .filter((post) => post.generatedByAI)
              .slice(0, 3)
              .map((post) => (
                <div key={post._id} className={styles.listItem}>
                  <div className={styles.listIcon} style={{ background: 'rgba(139,92,246,0.14)', color: '#a78bfa' }}>
                    ✨
                  </div>
                  <div className={styles.listBody}>
                    <b>{post.caption || `Untitled ${post.type}`}</b>
                    <span className={styles.postStatus}>
                      {post.type} · {post.status}
                    </span>
                  </div>
                </div>
              ))
          )}
        </div>
      </div>

      {/* ---------- post grid ---------- */}
      <h2 className={styles.sectionTitle}>Recent posts</h2>
      {loading.posts ? (
        <div className={styles.postGrid}>
          {Array.from({ length: 4 }).map((_, i) => (
            <div key={i} className={`${styles.card} ${styles.postCard}`}>
              <Skeleton className={styles.postMedia} />
            </div>
          ))}
        </div>
      ) : errors.posts ? (
        <p className={styles.errorText}>{errors.posts}</p>
      ) : posts.length === 0 ? (
        <p className={styles.empty}>No posts yet. Head to the AI Content Studio to generate your first one.</p>
      ) : (
        <div className={styles.postGrid}>
          {posts.map((post) => (
            <div key={post._id} className={`${styles.card} ${styles.postCard}`}>
              <div className={styles.postMedia}>
                <span className={`${styles.pill} ${styles.pillViolet} ${styles.postBadge}`}>{post.type}</span>
                {post.generatedByAI && <span className={`${styles.pill} ${styles.pillCyan} ${styles.aiBadge}`}>AI</span>}
                📷
              </div>
              <div className={styles.postBody}>
                <p>{post.caption || 'No caption yet.'}</p>
                <span className={`${styles.pill} ${styles[STATUS_PILLS[post.status]]}`}>{post.status}</span>
              </div>
            </div>
          ))}
        </div>
      )}
    </div>
  )
}

function StatCard({ icon, color, value, label, deltaPct }) {
  return (
    <div className={`${styles.card} ${styles.statCard}`}>
      <div className={styles.statTop}>
        <div className={styles.statIcon} style={{ background: `${color}22`, color }}>
          {icon}
        </div>
      </div>
      <div className={styles.statVal}>{value}</div>
      <div className={styles.statLbl}>{label}</div>
      {typeof deltaPct === 'number' && (
        <div className={`${styles.statDelta} ${deltaPct >= 0 ? styles.deltaUp : styles.deltaDown}`}>
          {deltaPct >= 0 ? '▲' : '▼'} {Math.abs(deltaPct).toFixed(1)}%
        </div>
      )}
    </div>
  )
}
