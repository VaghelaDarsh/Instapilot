import { useEffect, useMemo, useState } from 'react'
import Modal from '../../components/ui/Modal.jsx'
import { fetchInstagramAccounts } from '../instagram/api.js'
import { fetchPostsInRange, createScheduledPost } from './api.js'
import styles from './Calendar.module.css'

const DOW_LABELS = ['Sun', 'Mon', 'Tue', 'Wed', 'Thu', 'Fri', 'Sat']
const CONTENT_TYPES = ['post', 'reel', 'carousel', 'story']
const BADGE_CLASS = {
  post: 'calBadgePost',
  reel: 'calBadgeReel',
  story: 'calBadgeStory',
  carousel: 'calBadgeCarousel',
}

const startOfMonth = (date) => new Date(date.getFullYear(), date.getMonth(), 1)
const endOfMonth = (date) => new Date(date.getFullYear(), date.getMonth() + 1, 0, 23, 59, 59, 999)
const sameDay = (a, b) => a.toDateString() === b.toDateString()
const toDateInputValue = (date) => date.toISOString().slice(0, 10)

const monthLabel = (date) => date.toLocaleDateString(undefined, { month: 'long', year: 'numeric' })

const initialForm = { contentType: 'post', date: toDateInputValue(new Date()), time: '09:00', caption: '', instagramAccountId: '' }

export default function Calendar() {
  const [currentMonth, setCurrentMonth] = useState(() => startOfMonth(new Date()))
  const [posts, setPosts] = useState(null)
  const [loading, setLoading] = useState(true)
  const [error, setError] = useState('')

  const [accounts, setAccounts] = useState([])
  const [isModalOpen, setModalOpen] = useState(false)
  const [form, setForm] = useState(initialForm)
  const [formError, setFormError] = useState('')
  const [submitting, setSubmitting] = useState(false)

  useEffect(() => {
    let cancelled = false
    setLoading(true)
    setError('')

    fetchPostsInRange({ from: startOfMonth(currentMonth).toISOString(), to: endOfMonth(currentMonth).toISOString() })
      .then((res) => !cancelled && setPosts(res.data))
      .catch((err) => !cancelled && setError(err.response?.data?.error || 'Failed to load posts'))
      .finally(() => !cancelled && setLoading(false))

    return () => {
      cancelled = true
    }
  }, [currentMonth])

  useEffect(() => {
    fetchInstagramAccounts()
      .then((res) => setAccounts(res.data))
      .catch(() => {})
  }, [])

  const postsByDay = useMemo(() => {
    const map = {}
    ;(posts || []).forEach((post) => {
      if (!post.scheduledAt) return
      const date = new Date(post.scheduledAt)
      if (date.getMonth() !== currentMonth.getMonth() || date.getFullYear() !== currentMonth.getFullYear()) return
      const day = date.getDate()
      map[day] = map[day] ? [...map[day], post] : [post]
    })
    return map
  }, [posts, currentMonth])

  const cells = useMemo(() => {
    const year = currentMonth.getFullYear()
    const month = currentMonth.getMonth()
    const firstWeekday = new Date(year, month, 1).getDay()
    const daysInMonth = new Date(year, month + 1, 0).getDate()
    const prevMonthDays = new Date(year, month, 0).getDate()

    const list = []
    for (let i = 0; i < firstWeekday; i += 1) {
      list.push({ key: `lead-${i}`, day: prevMonthDays - firstWeekday + i + 1, muted: true })
    }
    for (let d = 1; d <= daysInMonth; d += 1) {
      list.push({ key: `cur-${d}`, day: d, muted: false, date: new Date(year, month, d) })
    }
    const trailing = (7 - (list.length % 7)) % 7
    for (let i = 1; i <= trailing; i += 1) {
      list.push({ key: `trail-${i}`, day: i, muted: true })
    }
    return list
  }, [currentMonth])

  const now = new Date()

  const todaysPosts = useMemo(
    () => (posts || []).filter((post) => post.scheduledAt && sameDay(new Date(post.scheduledAt), now)).sort((a, b) => new Date(a.scheduledAt) - new Date(b.scheduledAt)),
    [posts],
  )

  const upcomingPosts = useMemo(
    () =>
      (posts || [])
        .filter((post) => post.scheduledAt && new Date(post.scheduledAt) > now && !sameDay(new Date(post.scheduledAt), now))
        .sort((a, b) => new Date(a.scheduledAt) - new Date(b.scheduledAt))
        .slice(0, 5),
    [posts],
  )

  const missedPosts = useMemo(
    () =>
      (posts || [])
        .filter((post) => post.status === 'failed' || (post.status === 'scheduled' && post.scheduledAt && new Date(post.scheduledAt) < now))
        .sort((a, b) => new Date(b.scheduledAt) - new Date(a.scheduledAt))
        .slice(0, 5),
    [posts],
  )

  const openModal = (date) => {
    setForm({ ...initialForm, date: toDateInputValue(date || new Date()), instagramAccountId: accounts[0]?._id || '' })
    setFormError('')
    setModalOpen(true)
  }

  const closeModal = () => {
    if (submitting) return
    setModalOpen(false)
  }

  const handleSubmit = async () => {
    setFormError('')

    if (!form.date || !form.time || !form.instagramAccountId) {
      setFormError('Date, time and Instagram page are required.')
      return
    }

    const scheduledAt = new Date(`${form.date}T${form.time}`)
    if (scheduledAt.getTime() < Date.now()) {
      setFormError('Scheduled time must be in the future.')
      return
    }

    setSubmitting(true)
    try {
      const res = await createScheduledPost({
        type: form.contentType,
        caption: form.caption.trim() || undefined,
        scheduledAt: scheduledAt.toISOString(),
        status: 'scheduled',
        instagramAccountId: form.instagramAccountId,
      })

      if (scheduledAt.getMonth() === currentMonth.getMonth() && scheduledAt.getFullYear() === currentMonth.getFullYear()) {
        setPosts((current) => [...(current || []), res.data])
      }
      setModalOpen(false)
    } catch (err) {
      setFormError(err.response?.data?.error || 'Failed to schedule post')
    } finally {
      setSubmitting(false)
    }
  }

  return (
    <div className={styles.page}>
      <div className={styles.pageHeader}>
        <div>
          <h1>Content Calendar</h1>
          <p>{monthLabel(currentMonth)} — click a day to schedule a post.</p>
        </div>
        <div className={styles.headerActions}>
          <div className={styles.monthNav}>
            <button type="button" onClick={() => setCurrentMonth((m) => new Date(m.getFullYear(), m.getMonth() - 1, 1))}>
              ‹
            </button>
            <span className={styles.monthLabel}>{monthLabel(currentMonth)}</span>
            <button type="button" onClick={() => setCurrentMonth((m) => new Date(m.getFullYear(), m.getMonth() + 1, 1))}>
              ›
            </button>
          </div>
          <button type="button" className={`${styles.btn} ${styles.btnPrimary}`} onClick={() => openModal(new Date())}>
            + New post
          </button>
        </div>
      </div>

      {error ? (
        <p className={styles.errorText}>{error}</p>
      ) : (
        <div className={styles.calLayout}>
          <div className={`${styles.card} ${styles.panel}`}>
            {loading ? (
              <div className={styles.skeleton} />
            ) : (
              <div className={styles.calGrid}>
                {DOW_LABELS.map((label) => (
                  <div key={label} className={styles.calDow}>
                    {label}
                  </div>
                ))}
                {cells.map((cell) => {
                  const isToday = !cell.muted && sameDay(cell.date, now)
                  const dayPosts = !cell.muted ? postsByDay[cell.day] || [] : []
                  return (
                    <div
                      key={cell.key}
                      className={`${styles.calCell} ${cell.muted ? styles.calCellMuted : ''} ${isToday ? styles.calCellToday : ''}`}
                      onClick={() => !cell.muted && openModal(cell.date)}
                    >
                      <span className={styles.calDayNum}>{cell.day}</span>
                      {dayPosts.slice(0, 3).map((post) => (
                        <span key={post._id} className={`${styles.calBadge} ${styles[BADGE_CLASS[post.type]] || ''}`}>
                          {post.type}
                        </span>
                      ))}
                    </div>
                  )
                })}
              </div>
            )}
          </div>

          <div className={styles.sideStack}>
            <div className={`${styles.card} ${styles.panel}`}>
              <div className={styles.panelHead}>
                <h3>Today's schedule</h3>
              </div>
              {loading ? (
                <p className={styles.empty}>Loading…</p>
              ) : todaysPosts.length === 0 ? (
                <p className={styles.empty}>Nothing scheduled for today.</p>
              ) : (
                todaysPosts.map((post) => <PostRow key={post._id} post={post} />)
              )}
            </div>

            <div className={`${styles.card} ${styles.panel}`}>
              <div className={styles.panelHead}>
                <h3>Upcoming posts</h3>
              </div>
              {loading ? (
                <p className={styles.empty}>Loading…</p>
              ) : upcomingPosts.length === 0 ? (
                <p className={styles.empty}>No upcoming posts this month.</p>
              ) : (
                upcomingPosts.map((post) => <PostRow key={post._id} post={post} />)
              )}
            </div>

            <div className={`${styles.card} ${styles.panel}`}>
              <div className={styles.panelHead}>
                <h3>Missed posts</h3>
              </div>
              {loading ? (
                <p className={styles.empty}>Loading…</p>
              ) : missedPosts.length === 0 ? (
                <p className={styles.empty}>Nothing missed. 🎉</p>
              ) : (
                missedPosts.map((post) => <PostRow key={post._id} post={post} danger />)
              )}
            </div>
          </div>
        </div>
      )}

      <Modal
        isOpen={isModalOpen}
        onClose={closeModal}
        icon="📅"
        title="Schedule a new post"
        subtitle="Pick a date, time and content type."
        submitLabel="Add to calendar"
        onSubmit={handleSubmit}
        submitting={submitting}
      >
        {formError && <div className={styles.formError}>{formError}</div>}

        <div className={styles.field}>
          <label>Content type</label>
          <div className={styles.chipSelect}>
            {CONTENT_TYPES.map((type) => (
              <button
                type="button"
                key={type}
                className={`${styles.chipOpt} ${form.contentType === type ? styles.chipOptActive : ''}`}
                onClick={() => setForm((prev) => ({ ...prev, contentType: type }))}
              >
                {type[0].toUpperCase() + type.slice(1)}
              </button>
            ))}
          </div>
        </div>

        <div className={styles.row2}>
          <div className={styles.field}>
            <label htmlFor="post-date">Date</label>
            <input id="post-date" type="date" value={form.date} onChange={(e) => setForm((prev) => ({ ...prev, date: e.target.value }))} />
          </div>
          <div className={styles.field}>
            <label htmlFor="post-time">Time</label>
            <input id="post-time" type="time" value={form.time} onChange={(e) => setForm((prev) => ({ ...prev, time: e.target.value }))} />
          </div>
        </div>

        <div className={styles.field}>
          <label htmlFor="post-caption">Caption</label>
          <textarea
            id="post-caption"
            placeholder="Write a caption, or leave blank to let AI draft one"
            value={form.caption}
            onChange={(e) => setForm((prev) => ({ ...prev, caption: e.target.value }))}
          />
        </div>

        <div className={styles.field}>
          <label htmlFor="post-account">Instagram page</label>
          <select
            id="post-account"
            value={form.instagramAccountId}
            onChange={(e) => setForm((prev) => ({ ...prev, instagramAccountId: e.target.value }))}
          >
            {accounts.length === 0 && <option value="">No accounts connected</option>}
            {accounts.map((account) => (
              <option key={account._id} value={account._id}>
                @{account.handle}
              </option>
            ))}
          </select>
        </div>
      </Modal>
    </div>
  )
}

function PostRow({ post, danger }) {
  const date = new Date(post.scheduledAt)
  const time = date.toLocaleTimeString(undefined, { hour: 'numeric', minute: '2-digit', hour12: true })
  const day = date.toLocaleDateString(undefined, { month: 'short', day: 'numeric' })

  return (
    <div className={styles.listItem}>
      <div className={styles.listTime}>
        <b>{time}</b>
        <span>{day}</span>
      </div>
      <div className={`${styles.thumb} ${danger ? styles.thumbDanger : ''}`}>{danger ? '⚠️' : '📄'}</div>
      <div style={{ flex: 1, minWidth: 0 }}>
        <div className={styles.listTitle}>{post.caption || `Untitled ${post.type}`}</div>
        <div className={`${styles.listSub} ${danger ? styles.listSubDanger : ''}`}>
          {danger ? `Missed · ${post.status}` : post.type}
        </div>
      </div>
    </div>
  )
}
