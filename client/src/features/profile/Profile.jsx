import { useEffect, useState } from 'react'
import { Link } from 'react-router-dom'
import Switch from '../../components/ui/Switch.jsx'
import { useAuthStore } from '../auth/store.js'
import { fetchProfile, updateProfile } from './api.js'
import styles from './Profile.module.css'

export default function Profile() {
  const setAuth = useAuthStore((state) => state.setAuth)
  const accessToken = useAuthStore((state) => state.accessToken)

  const [profile, setProfile] = useState(null)
  const [form, setForm] = useState(null)
  const [password, setPassword] = useState('')
  const [loading, setLoading] = useState(true)
  const [error, setError] = useState('')
  const [saving, setSaving] = useState(false)
  const [status, setStatus] = useState('')

  useEffect(() => {
    let cancelled = false
    fetchProfile()
      .then((res) => {
        if (cancelled) return
        setProfile(res.data)
        setForm(res.data)
      })
      .catch((err) => !cancelled && setError(err.response?.data?.error || 'Failed to load profile'))
      .finally(() => !cancelled && setLoading(false))

    return () => {
      cancelled = true
    }
  }, [])

  const handleSave = async () => {
    setStatus('')
    setSaving(true)
    try {
      const res = await updateProfile({
        fullName: form.fullName,
        companyName: form.companyName,
        twoFactorEnabled: form.twoFactorEnabled,
        ...(password ? { password } : {}),
      })
      setProfile(res.data)
      setForm(res.data)
      setPassword('')
      setAuth({ user: res.data, accessToken })
      setStatus('Profile saved.')
    } catch (err) {
      setError(err.response?.data?.error || 'Failed to save profile')
    } finally {
      setSaving(false)
    }
  }

  const initials = (profile?.fullName || '')
    .split(' ')
    .map((part) => part[0])
    .slice(0, 2)
    .join('')
    .toUpperCase()

  return (
    <div className={styles.page}>
      <div className={styles.pageHeader}>
        <h1>Profile</h1>
        <p>Your account, security and API usage.</p>
      </div>

      {error && <div className={styles.formError}>{error}</div>}

      {loading || !form ? (
        <>
          <div className={styles.skeleton} />
          <div className={styles.settingsGrid}>
            {Array.from({ length: 4 }).map((_, i) => (
              <div key={i} className={styles.skeleton} />
            ))}
          </div>
        </>
      ) : (
        <>
          <div className={`${styles.card} ${styles.profileHero}`}>
            <div className={styles.avatar}>{initials}</div>
            <div>
              <div className={styles.heroName}>{profile.fullName}</div>
              <div className={styles.heroMeta}>
                {profile.email} · {profile.role}
              </div>
              <div className={styles.statMiniRow}>
                <div>
                  <b>Growth</b>
                  <span>Plan</span>
                </div>
                <div>
                  <b>{profile.companyName || '—'}</b>
                  <span>Company</span>
                </div>
                <div>
                  <b>{new Date(profile.createdAt).toLocaleDateString(undefined, { month: 'short', year: 'numeric' })}</b>
                  <span>Member since</span>
                </div>
              </div>
            </div>
          </div>

          <div className={styles.settingsGrid}>
            <div className={`${styles.card} ${styles.settingsCard}`}>
              <div className={styles.head}>
                <i>👤</i>
                <b>Personal details</b>
              </div>
              <div className={styles.row2}>
                <div className={styles.field}>
                  <label htmlFor="full-name">Full name</label>
                  <input
                    id="full-name"
                    value={form.fullName}
                    onChange={(e) => setForm((prev) => ({ ...prev, fullName: e.target.value }))}
                  />
                </div>
                <div className={styles.field}>
                  <label htmlFor="email">Email</label>
                  <input id="email" value={form.email} disabled />
                </div>
              </div>
              <div className={styles.row2}>
                <div className={styles.field}>
                  <label htmlFor="company">Company</label>
                  <input
                    id="company"
                    value={form.companyName || ''}
                    onChange={(e) => setForm((prev) => ({ ...prev, companyName: e.target.value }))}
                  />
                </div>
                <div className={styles.field}>
                  <label htmlFor="role">Role</label>
                  <input id="role" value={form.role} disabled />
                </div>
              </div>
            </div>

            <div className={`${styles.card} ${styles.settingsCard}`}>
              <div className={styles.head}>
                <i>🛡️</i>
                <b>Security</b>
              </div>
              <div className={styles.field}>
                <label htmlFor="password">Change password</label>
                <input
                  id="password"
                  type="password"
                  placeholder="New password"
                  value={password}
                  onChange={(e) => setPassword(e.target.value)}
                />
              </div>
              <div className={styles.toggleRow}>
                <div>
                  <b>Two-factor authentication</b>
                  <span>Add an extra layer of security</span>
                </div>
                <Switch
                  checked={form.twoFactorEnabled}
                  onChange={(value) => setForm((prev) => ({ ...prev, twoFactorEnabled: value }))}
                />
              </div>
            </div>

            <div className={`${styles.card} ${styles.settingsCard}`}>
              <div className={styles.head}>
                <i>💳</i>
                <b>Subscription</b>
              </div>
              <div className={styles.subRow}>
                <div>
                  <b>Growth plan</b>
                  <span style={{ display: 'block', fontSize: 12, color: 'var(--text-faint)' }}>$149/month</span>
                </div>
                <span className={`${styles.pill} ${styles.pillGreen}`}>Active</span>
              </div>
              <Link to="/billing" className={`${styles.btn} ${styles.btnSm}`}>
                Manage billing
              </Link>
            </div>

            <div className={`${styles.card} ${styles.settingsCard}`}>
              <div className={styles.head}>
                <i>📊</i>
                <b>API usage</b>
                <span className={styles.mockPill}>Mock</span>
              </div>
              <div className={styles.usageRow}>
                <div className={styles.usageTop}>
                  <span>Requests this month</span>
                  <span className={styles.mono}>18,204</span>
                </div>
                <div className={styles.progress}>
                  <span className={styles.progressFill} style={{ width: '52%', background: 'var(--cyan)' }} />
                </div>
              </div>
              <div className={styles.usageRow}>
                <div className={styles.usageTop}>
                  <span>Rate limit</span>
                  <span className={styles.mono}>120 req/min</span>
                </div>
                <div className={styles.progress}>
                  <span className={styles.progressFill} style={{ width: '24%', background: 'var(--green)' }} />
                </div>
              </div>
            </div>
          </div>

          <div className={styles.actionsRow}>
            <button type="button" className={`${styles.btn} ${styles.btnPrimary}`} onClick={handleSave} disabled={saving}>
              {saving ? 'Saving…' : '💾 Save changes'}
            </button>
          </div>
          {status && <p className={styles.statusText}>{status}</p>}
        </>
      )}
    </div>
  )
}
