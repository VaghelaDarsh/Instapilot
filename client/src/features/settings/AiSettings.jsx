import { useEffect, useState } from 'react'
import { fetchAiSettings, updateAiSettings } from './api.js'
import styles from './Settings.module.css'

const CAPTION_LENGTHS = [
  { value: 'short', label: 'Short (1–2 lines)' },
  { value: 'medium', label: 'Medium (3–5 lines)' },
  { value: 'long', label: 'Long (story-style)' },
]

export default function AiSettings() {
  const [settings, setSettings] = useState(null)
  const [form, setForm] = useState(null)
  const [loading, setLoading] = useState(true)
  const [error, setError] = useState('')
  const [saving, setSaving] = useState(false)
  const [status, setStatus] = useState('')

  useEffect(() => {
    let cancelled = false
    fetchAiSettings()
      .then((res) => {
        if (cancelled) return
        setSettings(res.data)
        setForm(res.data)
      })
      .catch((err) => !cancelled && setError(err.response?.data?.error || 'Failed to load AI settings'))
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
      const res = await updateAiSettings({
        openaiApiKey: form.openaiApiKey,
        defaultPrompt: form.defaultPrompt,
        brandVoice: form.brandVoice,
        defaultLanguage: form.defaultLanguage,
        defaultCaptionLength: form.defaultCaptionLength,
        defaultCreativity: form.defaultCreativity,
        defaultImageStyle: form.defaultImageStyle,
      })
      setSettings(res.data)
      setForm(res.data)
      setStatus('AI settings saved.')
    } catch (err) {
      setError(err.response?.data?.error || 'Failed to save AI settings')
    } finally {
      setSaving(false)
    }
  }

  const handleResetChanges = () => setForm(settings)

  return (
    <div className={styles.page}>
      <div className={styles.pageHeader}>
        <h1>AI Settings</h1>
        <p>Configure the models and defaults powering your content generation.</p>
      </div>

      {error && <div className={styles.formError}>{error}</div>}

      {loading || !form ? (
        <div className={styles.settingsGrid}>
          {Array.from({ length: 3 }).map((_, i) => (
            <div key={i} className={styles.skeleton} />
          ))}
        </div>
      ) : (
        <>
          <div className={styles.settingsGrid}>
            <div className={`${styles.card} ${styles.settingsCard}`}>
              <div className={styles.head}>
                <i>🔑</i>
                <div>
                  <b>OpenAI API</b>
                  <span>Caption &amp; hashtag generation</span>
                </div>
              </div>
              <div className={styles.field}>
                <label htmlFor="openai-key">API key</label>
                <input
                  id="openai-key"
                  type="password"
                  placeholder="sk-..."
                  value={form.openaiApiKey}
                  onChange={(e) => update('openaiApiKey', e.target.value)}
                />
              </div>
              <div style={{ display: 'flex', gap: 8, marginTop: 14 }}>
                <span className={`${styles.pill} ${form.openaiApiKey ? styles.pillGreen : styles.pillCyan}`}>
                  {form.openaiApiKey ? 'Connected' : 'Not set — using mock responses'}
                </span>
              </div>
              <p style={{ fontSize: 12, color: 'var(--text-faint)', marginTop: 12 }}>
                Additional providers (Gemini, video generation) land in a later phase.
              </p>
            </div>

            <div className={`${styles.card} ${styles.settingsCard}`}>
              <div className={styles.head}>
                <i>💬</i>
                <div>
                  <b>Default prompt &amp; brand voice</b>
                </div>
              </div>
              <div className={styles.field}>
                <label htmlFor="default-prompt">Default prompt prefix</label>
                <textarea
                  id="default-prompt"
                  value={form.defaultPrompt}
                  onChange={(e) => update('defaultPrompt', e.target.value)}
                  placeholder="On-brand for your team: warm, energetic, community-first content."
                />
              </div>
              <div className={styles.field}>
                <label htmlFor="brand-voice">Brand voice</label>
                <select id="brand-voice" value={form.brandVoice} onChange={(e) => update('brandVoice', e.target.value)}>
                  <option>Energetic & motivating</option>
                  <option>Calm & expert</option>
                  <option>Playful & witty</option>
                </select>
              </div>
            </div>

            <div className={`${styles.card} ${styles.settingsCard}`}>
              <div className={styles.head}>
                <i>🎛️</i>
                <div>
                  <b>Generation defaults</b>
                </div>
              </div>
              <div className={styles.field}>
                <label htmlFor="default-language">Language</label>
                <select id="default-language" value={form.defaultLanguage} onChange={(e) => update('defaultLanguage', e.target.value)}>
                  <option>English</option>
                  <option>Spanish</option>
                  <option>French</option>
                  <option>Hindi</option>
                </select>
              </div>
              <div className={styles.field}>
                <label htmlFor="caption-length">Caption length</label>
                <select
                  id="caption-length"
                  value={form.defaultCaptionLength}
                  onChange={(e) => update('defaultCaptionLength', e.target.value)}
                >
                  {CAPTION_LENGTHS.map((option) => (
                    <option key={option.value} value={option.value}>
                      {option.label}
                    </option>
                  ))}
                </select>
              </div>
              <div className={styles.field}>
                <label>
                  Creativity <span style={{ color: 'var(--violet-2)', fontFamily: 'var(--font-mono)' }}>{form.defaultCreativity}%</span>
                </label>
                <div className={styles.sliderRow}>
                  <input
                    type="range"
                    min="0"
                    max="100"
                    value={form.defaultCreativity}
                    onChange={(e) => update('defaultCreativity', Number(e.target.value))}
                  />
                </div>
              </div>
              <div className={styles.field}>
                <label htmlFor="image-style">Default image style</label>
                <select id="image-style" value={form.defaultImageStyle} onChange={(e) => update('defaultImageStyle', e.target.value)}>
                  <option>Cinematic</option>
                  <option>Minimal</option>
                  <option>Bold & colorful</option>
                  <option>Photorealistic</option>
                </select>
              </div>
            </div>
          </div>

          <div className={styles.actionsRow}>
            <button type="button" className={`${styles.btn} ${styles.btnPrimary}`} onClick={handleSave} disabled={saving}>
              {saving ? 'Saving…' : '💾 Save changes'}
            </button>
            <button type="button" className={styles.btn} onClick={handleResetChanges} disabled={saving}>
              ↺ Reset changes
            </button>
          </div>
          {status && <p className={styles.statusText}>{status}</p>}
        </>
      )}
    </div>
  )
}
