import { useEffect, useState } from 'react'
import { fetchNotifications, markNotificationRead, markAllNotificationsRead } from './api.js'
import styles from './Notifications.module.css'

const TYPE_META = {
  team_invite: { icon: '👤', color: '#8b5cf6' },
  ai_generated: { icon: '✨', color: '#a78bfa' },
  published: { icon: '📤', color: '#22d3ee' },
  error: { icon: '⚠️', color: '#f87171' },
  automation_failed: { icon: '✕', color: '#f87171' },
  success: { icon: '✅', color: '#34d399' },
}

const metaFor = (type) => TYPE_META[type] || { icon: '🔔', color: '#a78bfa' }

const formatTime = (isoDate) => {
  const diffMs = Date.now() - new Date(isoDate).getTime()
  const minutes = Math.floor(diffMs / 60000)
  if (minutes < 1) return 'just now'
  if (minutes < 60) return `${minutes} minute${minutes === 1 ? '' : 's'} ago`
  const hours = Math.floor(minutes / 60)
  if (hours < 24) return `${hours} hour${hours === 1 ? '' : 's'} ago`
  const days = Math.floor(hours / 24)
  return `${days} day${days === 1 ? '' : 's'} ago`
}

export default function Notifications() {
  const [notifications, setNotifications] = useState(null)
  const [loading, setLoading] = useState(true)
  const [error, setError] = useState('')

  useEffect(() => {
    let cancelled = false
    fetchNotifications()
      .then((res) => !cancelled && setNotifications(res.data))
      .catch((err) => !cancelled && setError(err.response?.data?.error || 'Failed to load notifications'))
      .finally(() => !cancelled && setLoading(false))

    return () => {
      cancelled = true
    }
  }, [])

  const handleMarkRead = async (id) => {
    setNotifications((current) => current.map((n) => (n._id === id ? { ...n, read: true } : n)))
    try {
      await markNotificationRead(id)
    } catch {
      setNotifications((current) => current.map((n) => (n._id === id ? { ...n, read: false } : n)))
    }
  }

  const handleMarkAllRead = async () => {
    const previous = notifications
    setNotifications((current) => current.map((n) => ({ ...n, read: true })))
    try {
      await markAllNotificationsRead()
    } catch (err) {
      setNotifications(previous)
      setError(err.response?.data?.error || 'Failed to mark all as read')
    }
  }

  return (
    <div className={styles.page}>
      <div className={styles.pageHeader}>
        <div>
          <h1>Notifications</h1>
          <p>Everything InstaPilot has done and flagged for you.</p>
        </div>
        <button type="button" className={styles.btn} onClick={handleMarkAllRead}>
          ✓✓ Mark all read
        </button>
      </div>

      {loading ? (
        <>
          {Array.from({ length: 4 }).map((_, i) => (
            <div key={i} className={styles.skeleton} />
          ))}
        </>
      ) : error ? (
        <p className={styles.errorText}>{error}</p>
      ) : notifications.length === 0 ? (
        <p className={styles.empty}>You're all caught up.</p>
      ) : (
        <div className={styles.timeline}>
          {notifications.map((notification) => {
            const meta = metaFor(notification.type)
            return (
              <div
                key={notification._id}
                className={`${styles.timelineItem} ${notification.read ? styles.timelineItemRead : ''}`}
              >
                <div className={styles.card} onClick={() => !notification.read && handleMarkRead(notification._id)}>
                  <div className={styles.cardInner}>
                    <div className={styles.icon} style={{ background: `${meta.color}22`, color: meta.color }}>
                      {meta.icon}
                    </div>
                    <div className={styles.body}>
                      <div className={styles.head}>
                        <b>{notification.type.replace(/_/g, ' ')}</b>
                        <span className={styles.time}>{formatTime(notification.createdAt)}</span>
                      </div>
                      <p className={styles.message}>{notification.message}</p>
                    </div>
                    {!notification.read && <span className={styles.unreadDot} />}
                  </div>
                </div>
              </div>
            )
          })}
        </div>
      )}
    </div>
  )
}
