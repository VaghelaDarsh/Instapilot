import { useEffect, useState } from 'react'
import Modal from '../../components/ui/Modal.jsx'
import { fetchInstagramAccounts } from '../instagram/api.js'
import { fetchAutomations, createAutomation, toggleAutomation } from './api.js'
import styles from './Automation.module.css'

const DAYS = ['sunday', 'monday', 'tuesday', 'wednesday', 'thursday', 'friday', 'saturday']
const CONTENT_TYPES = ['reel', 'post', 'carousel', 'story']

const buildCronExpression = (dayOfWeek, time) => {
  const [hour, minute] = time.split(':')
  return `${Number(minute)} ${Number(hour)} * * ${DAYS.indexOf(dayOfWeek)}`
}

// Turns a "minute hour * * dow" cron string back into display-friendly day/time labels.
const parseCronExpression = (cronExpression) => {
  const parts = cronExpression.split(' ')
  if (parts.length < 5) return { dayLabel: cronExpression, timeLabel: '' }

  const minute = Number(parts[0])
  const hour = Number(parts[1])
  const dow = Number(parts[4])
  const dayName = DAYS[dow]
  const period = hour >= 12 ? 'PM' : 'AM'
  const displayHour = ((hour + 11) % 12) + 1

  return {
    dayLabel: dayName ? `Every ${dayName[0].toUpperCase()}${dayName.slice(1)}` : 'Custom schedule',
    timeLabel: `${String(displayHour).padStart(2, '0')}:${String(minute).padStart(2, '0')} ${period}`,
  }
}

const initialForm = {
  name: '',
  dayOfWeek: 'monday',
  time: '09:00',
  contentType: 'reel',
  prompt: '',
  instagramAccountId: '',
  autoPublish: true,
}

export default function Automation() {
  const [automations, setAutomations] = useState(null)
  const [loading, setLoading] = useState(true)
  const [error, setError] = useState('')

  const [accounts, setAccounts] = useState([])
  const [isModalOpen, setModalOpen] = useState(false)
  const [form, setForm] = useState(initialForm)
  const [formError, setFormError] = useState('')
  const [submitting, setSubmitting] = useState(false)

  useEffect(() => {
    let cancelled = false

    fetchAutomations()
      .then((res) => !cancelled && setAutomations(res.data))
      .catch((err) => !cancelled && setError(err.response?.data?.error || 'Failed to load automations'))
      .finally(() => !cancelled && setLoading(false))

    fetchInstagramAccounts()
      .then((res) => !cancelled && setAccounts(res.data))
      .catch(() => {})

    return () => {
      cancelled = true
    }
  }, [])

  const openModal = () => {
    setForm({ ...initialForm, instagramAccountId: accounts[0]?._id || '' })
    setFormError('')
    setModalOpen(true)
  }

  const closeModal = () => {
    if (submitting) return
    setModalOpen(false)
  }

  const handleToggle = async (id) => {
    const previous = automations
    setAutomations((current) => current.map((a) => (a._id === id ? { ...a, enabled: !a.enabled } : a)))
    try {
      const res = await toggleAutomation(id)
      setAutomations((current) => current.map((a) => (a._id === id ? res.data : a)))
    } catch (err) {
      setAutomations(previous)
      setError(err.response?.data?.error || 'Failed to toggle automation')
    }
  }

  const handleSubmit = async () => {
    setFormError('')

    if (!form.name.trim() || !form.prompt.trim() || !form.instagramAccountId) {
      setFormError('Name, prompt and Instagram page are required.')
      return
    }

    setSubmitting(true)
    try {
      const res = await createAutomation({
        name: form.name.trim(),
        cronExpression: buildCronExpression(form.dayOfWeek, form.time),
        contentType: form.contentType,
        prompt: form.prompt.trim(),
        autoPublish: form.autoPublish,
        instagramAccountId: form.instagramAccountId,
      })
      setAutomations((current) => [res.data, ...(current || [])])
      setModalOpen(false)
    } catch (err) {
      setFormError(err.response?.data?.error || 'Failed to create automation')
    } finally {
      setSubmitting(false)
    }
  }

  return (
    <div className={styles.page}>
      <div className={styles.pageHeader}>
        <div>
          <h1>Automation</h1>
          <p>Recurring AI workflows that generate and publish without you lifting a finger.</p>
        </div>
        <button type="button" className={`${styles.btn} ${styles.btnPrimary}`} onClick={openModal}>
          + New automation
        </button>
      </div>

      {loading ? (
        <>
          {Array.from({ length: 3 }).map((_, i) => (
            <div key={i} className={styles.skeleton} />
          ))}
        </>
      ) : error ? (
        <p className={styles.errorText}>{error}</p>
      ) : automations.length === 0 ? (
        <p className={styles.empty}>No automations yet. Create one to have InstaPilot generate and publish on a schedule.</p>
      ) : (
        automations.map((automation) => {
          const { dayLabel, timeLabel } = parseCronExpression(automation.cronExpression)
          return (
            <div key={automation._id} className={`${styles.card} ${styles.flowCard}`}>
              <div className={styles.flowDay}>
                <b>{dayLabel}</b>
                <span>{timeLabel}</span>
              </div>

              <div className={styles.flowSteps}>
                <div className={styles.flowStep}>✨ Generate {automation.contentType}</div>
                <span className={styles.flowArrow}>→</span>
                <div className={styles.flowStep}>{automation.autoPublish ? '📤 Publish automatically' : '💾 Save to drafts'}</div>
              </div>

              <label className={styles.switch}>
                <input type="checkbox" checked={automation.enabled} onChange={() => handleToggle(automation._id)} />
                <span className={styles.track}>
                  <span className={styles.thumb} />
                </span>
              </label>
            </div>
          )
        })
      )}

      <Modal
        isOpen={isModalOpen}
        onClose={closeModal}
        icon="⚙️"
        title="New automation"
        subtitle="Set a recurring trigger that generates and publishes content automatically."
        submitLabel="Create automation"
        onSubmit={handleSubmit}
        submitting={submitting}
      >
        {formError && <div className={styles.formError}>{formError}</div>}

        <div className={styles.field}>
          <label htmlFor="auto-name">Automation name</label>
          <input
            id="auto-name"
            placeholder="Weekly fitness reel"
            value={form.name}
            onChange={(e) => setForm((prev) => ({ ...prev, name: e.target.value }))}
          />
        </div>

        <div className={styles.row2}>
          <div className={styles.field}>
            <label htmlFor="auto-day">Repeats on</label>
            <select id="auto-day" value={form.dayOfWeek} onChange={(e) => setForm((prev) => ({ ...prev, dayOfWeek: e.target.value }))}>
              {DAYS.map((day) => (
                <option key={day} value={day}>
                  Every {day[0].toUpperCase()}
                  {day.slice(1)}
                </option>
              ))}
            </select>
          </div>
          <div className={styles.field}>
            <label htmlFor="auto-time">Time</label>
            <input
              id="auto-time"
              type="time"
              value={form.time}
              onChange={(e) => setForm((prev) => ({ ...prev, time: e.target.value }))}
            />
          </div>
        </div>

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

        <div className={styles.field}>
          <label htmlFor="auto-prompt">Topic / prompt</label>
          <textarea
            id="auto-prompt"
            placeholder="e.g. Trending fitness tip, pulled fresh each run"
            value={form.prompt}
            onChange={(e) => setForm((prev) => ({ ...prev, prompt: e.target.value }))}
          />
        </div>

        <div className={styles.field}>
          <label htmlFor="auto-account">Instagram page</label>
          <select
            id="auto-account"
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

        <div className={styles.toggleRow}>
          <div>
            <b>Publish automatically</b>
            <span>Off = save to drafts for review instead</span>
          </div>
          <label className={styles.switch}>
            <input
              type="checkbox"
              checked={form.autoPublish}
              onChange={(e) => setForm((prev) => ({ ...prev, autoPublish: e.target.checked }))}
            />
            <span className={styles.track}>
              <span className={styles.thumb} />
            </span>
          </label>
        </div>
      </Modal>
    </div>
  )
}
