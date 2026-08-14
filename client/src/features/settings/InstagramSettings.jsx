import { useEffect, useState } from 'react'
import Switch from '../../components/ui/Switch.jsx'
import { fetchInstagramSettings, updateInstagramSettings } from './api.js'
import styles from './Settings.module.css'

export default function InstagramSettings() {
  const [settings, setSettings] = useState(null)
  const [form, setForm] = useState(null)
  const [loading, setLoading] = useState(true)
  const [error, setError] = useState('')
  const [saving, setSaving] = useState(false)
  const [status, setStatus] = useState('')

  useEffect(() => {
    let cancelled = false
    fetchInstagramSettings()
      .then((res) => {
        if (cancelled) return
        setSettings(res.data)
        setForm(res.data)
      })
      .catch((err) => !cancelled && setError(err.response?.data?.error || 'Failed to load Instagram settings'))
      .finally(() => !cancelled && setLoading(false))

    return () => {
      cancelled = true
    }
  }, [])

  const update = (field, value) => setForm((prev) => ({ ...prev, [field]: value }))

  const handleSave = async () => {
    setStatus('')
    setSaving(true)
    try {
      const res = await updateInstagramSettings(form)
      setSettings(res.data)
      setForm(res.data)
      setStatus('Instagram settings saved.')
    } catch (err) {
      setError(err.response?.data?.error || 'Failed to save Instagram settings')
    } finally {
      setSaving(false)
    }
  }

  return (
    <div className={styles.page}>
      <div className={styles.pageHeader}>
        <h1>Instagram Settings</h1>
        <p>Control how and when InstaPilot publishes to your accounts.</p>
      </div>

      {error && <div className={styles.formError}>{error}</div>}

      {loading || !form ? (
        <div className={styles.settingsGrid}>
          {Array.from({ length: 4 }).map((_, i) => (
            <div key={i} className={styles.skeleton} />
          ))}
        </div>
      ) : (
        <>
          <div className={styles.settingsGrid}>
            <div className={`${styles.card} ${styles.settingsCard}`}>
              <div className={styles.head}>
                <i>🕘</i>
                <div>
                  <b>Publishing</b>
                </div>
              </div>
              <div className={styles.toggleRow}>
                <div>
                  <b>Default posting time</b>
                  <span>Applied to new automations</span>
                </div>
                <input type="time" value={form.defaultPostTime} onChange={(e) => update('defaultPostTime', e.target.value)} />
              </div>
              <div className={styles.toggleRow}>
                <div>
                  <b>Auto publish</b>
                  <span>Publish without manual review</span>
                </div>
                <Switch checked={form.autoPublish} onChange={(value) => update('autoPublish', value)} />
              </div>
              <div className={styles.toggleRow}>
                <div>
                  <b>Content approval required</b>
                  <span>Hold posts for team review first</span>
                </div>
                <Switch checked={form.requireApproval} onChange={(value) => update('requireApproval', value)} />
              </div>
            </div>

            <div className={`${styles.card} ${styles.settingsCard}`}>
              <div className={styles.head}>
                <i>💬</i>
                <div>
                  <b>Engagement</b>
                </div>
              </div>
              <div className={styles.toggleRow}>
                <div>
                  <b>Auto reply to comments</b>
                  <span>AI responds to common questions</span>
                </div>
                <Switch checked={form.autoReplyComments} onChange={(value) => update('autoReplyComments', value)} />
              </div>
              <div className={styles.toggleRow}>
                <div>
                  <b>Auto story reposts</b>
                  <span>Repost feed content to stories</span>
                </div>
                <Switch checked={form.autoStoryReposts} onChange={(value) => update('autoStoryReposts', value)} />
              </div>
              <div className={styles.toggleRow}>
                <div>
                  <b>Auto hashtags</b>
                  <span>Append AI-recommended hashtags</span>
                </div>
                <Switch checked={form.autoHashtags} onChange={(value) => update('autoHashtags', value)} />
              </div>
            </div>

            <div className={`${styles.card} ${styles.settingsCard}`}>
              <div className={styles.head}>
                <i>🌐</i>
                <div>
                  <b>Region &amp; branding</b>
                </div>
              </div>
              <div className={styles.field}>
                <label htmlFor="timezone">Timezone</label>
                <select id="timezone" value={form.timezone} onChange={(e) => update('timezone', e.target.value)}>
                  <option>(GMT-5) New York</option>
                  <option>(GMT+5:30) Mumbai</option>
                  <option>(GMT+0) London</option>
                </select>
              </div>
              <div className={styles.toggleRow}>
                <div>
                  <b>Watermark</b>
                  <span>Add logo watermark to media</span>
                </div>
                <Switch checked={form.watermark} onChange={(value) => update('watermark', value)} />
              </div>
            </div>

            <div className={`${styles.card} ${styles.settingsCard}`}>
              <div className={styles.head}>
                <i>🔔</i>
                <div>
                  <b>Notification preferences</b>
                </div>
              </div>
              <div className={styles.toggleRow}>
                <div>
                  <b>Publish confirmations</b>
                  <span>Notify when a post goes live</span>
                </div>
                <Switch checked={form.notifyOnPublish} onChange={(value) => update('notifyOnPublish', value)} />
              </div>
              <div className={styles.toggleRow}>
                <div>
                  <b>Errors &amp; failures</b>
                  <span>Notify on automation failures</span>
                </div>
                <Switch checked={form.notifyOnError} onChange={(value) => update('notifyOnError', value)} />
              </div>
              <div className={styles.toggleRow}>
                <div>
                  <b>Weekly summary email</b>
                  <span>Performance recap every Monday</span>
                </div>
                <Switch checked={form.weeklySummaryEmail} onChange={(value) => update('weeklySummaryEmail', value)} />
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
