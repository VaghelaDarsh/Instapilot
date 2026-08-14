import { useEffect, useState } from 'react'
import { fetchInstagramAccounts } from '../instagram/api.js'
import { generateStudioContent, updatePost, publishPost } from './api.js'
import styles from './ContentStudio.module.css'

const CONTENT_TYPES = [
  { value: 'post', label: 'Post', icon: '🖼️' },
  { value: 'carousel', label: 'Carousel', icon: '🗂️' },
  { value: 'story', label: 'Story', icon: '⏺️' },
  { value: 'reel', label: 'Reel', icon: '🎬' },
]

const initialForm = {
  contentType: 'reel',
  prompt: '',
  audience: '',
  tone: '',
  language: 'English',
  imageStyle: 'Cinematic',
  creativity: 72,
  instagramAccountId: '',
}

export default function ContentStudio() {
  const [accounts, setAccounts] = useState([])
  const [form, setForm] = useState(initialForm)

  const [generating, setGenerating] = useState(false)
  const [generateError, setGenerateError] = useState('')
  const [result, setResult] = useState(null)

  const [caption, setCaption] = useState('')
  const [cta, setCta] = useState('')

  const [showSchedule, setShowSchedule] = useState(false)
  const [scheduleDate, setScheduleDate] = useState('')
  const [scheduleTime, setScheduleTime] = useState('09:00')

  const [actionStatus, setActionStatus] = useState(null) // { message, isError }
  const [actionLoading, setActionLoading] = useState('') // 'draft' | 'schedule' | 'publish' | ''

  useEffect(() => {
    fetchInstagramAccounts()
      .then((res) => {
        setAccounts(res.data)
        if (res.data.length > 0) {
          setForm((prev) => ({ ...prev, instagramAccountId: res.data[0]._id }))
        }
      })
      .catch(() => {})
  }, [])

  const updateField = (field, value) => setForm((prev) => ({ ...prev, [field]: value }))

  const handleGenerate = async () => {
    setGenerateError('')

    if (!form.prompt.trim()) {
      setGenerateError('Describe what you want generated first.')
      return
    }
    if (!form.instagramAccountId) {
      setGenerateError('Connect an Instagram account before generating content.')
      return
    }

    setGenerating(true)
    setActionStatus(null)
    try {
      const res = await generateStudioContent({
        contentType: form.contentType,
        prompt: form.prompt,
        audience: form.audience,
        tone: form.tone,
        language: form.language,
        imageStyle: form.imageStyle,
        instagramAccountId: form.instagramAccountId,
      })
      setResult(res.data)
      setCaption(res.data.post.caption || '')
      setCta(res.data.cta || '')
      setShowSchedule(false)
    } catch (err) {
      setGenerateError(err.response?.data?.error || 'Failed to generate content.')
    } finally {
      setGenerating(false)
    }
  }

  const handleSaveDraft = async () => {
    if (!result) return
    setActionLoading('draft')
    setActionStatus(null)
    try {
      const res = await updatePost(result.post._id, { caption })
      setResult((prev) => ({ ...prev, post: res.data }))
      setActionStatus({ message: 'Draft saved.', isError: false })
    } catch (err) {
      setActionStatus({ message: err.response?.data?.error || 'Failed to save draft.', isError: true })
    } finally {
      setActionLoading('')
    }
  }

  const handleConfirmSchedule = async () => {
    if (!result || !scheduleDate) return
    setActionLoading('schedule')
    setActionStatus(null)
    try {
      const scheduledAt = new Date(`${scheduleDate}T${scheduleTime}`).toISOString()
      const res = await updatePost(result.post._id, { caption, status: 'scheduled', scheduledAt })
      setResult((prev) => ({ ...prev, post: res.data }))
      setActionStatus({ message: 'Post scheduled.', isError: false })
      setShowSchedule(false)
    } catch (err) {
      setActionStatus({ message: err.response?.data?.error || 'Failed to schedule post.', isError: true })
    } finally {
      setActionLoading('')
    }
  }

  const handlePublish = async () => {
    if (!result) return
    setActionLoading('publish')
    setActionStatus(null)
    try {
      await updatePost(result.post._id, { caption })
      const res = await publishPost(result.post._id)
      setResult((prev) => ({ ...prev, post: res.data }))
      setActionStatus({ message: 'Post published.', isError: false })
    } catch (err) {
      setActionStatus({ message: err.response?.data?.error || 'Failed to publish post.', isError: true })
    } finally {
      setActionLoading('')
    }
  }

  return (
    <div className={styles.page}>
      <div className={styles.pageHeader}>
        <h1>AI Content Studio</h1>
        <p>Describe what you need — InstaPilot writes, designs and captions it.</p>
      </div>

      <div className={styles.studioGrid}>
        <div className={`${styles.card} ${styles.panel}`}>
          <h3>Content type</h3>
          <div className={styles.contentTypeGrid}>
            {CONTENT_TYPES.map((type) => (
              <button
                type="button"
                key={type.value}
                className={`${styles.ctBtn} ${form.contentType === type.value ? styles.ctBtnActive : ''}`}
                onClick={() => updateField('contentType', type.value)}
              >
                <span>{type.icon}</span>
                {type.label}
              </button>
            ))}
          </div>

          <div className={styles.field}>
            <label htmlFor="prompt">Describe your post</label>
            <textarea
              id="prompt"
              value={form.prompt}
              onChange={(e) => updateField('prompt', e.target.value)}
              placeholder="A high-energy morning gym routine for busy professionals..."
            />
          </div>

          <div className={styles.row2}>
            <div className={styles.field}>
              <label htmlFor="audience">Audience</label>
              <input
                id="audience"
                value={form.audience}
                onChange={(e) => updateField('audience', e.target.value)}
                placeholder="Fitness enthusiasts, 22–35"
              />
            </div>
            <div className={styles.field}>
              <label htmlFor="tone">Tone</label>
              <input
                id="tone"
                value={form.tone}
                onChange={(e) => updateField('tone', e.target.value)}
                placeholder="Energetic & motivating"
              />
            </div>
          </div>

          <div className={styles.row2}>
            <div className={styles.field}>
              <label htmlFor="language">Language</label>
              <select id="language" value={form.language} onChange={(e) => updateField('language', e.target.value)}>
                <option>English</option>
                <option>Spanish</option>
                <option>French</option>
                <option>Hindi</option>
              </select>
            </div>
            <div className={styles.field}>
              <label htmlFor="imageStyle">Image style</label>
              <select id="imageStyle" value={form.imageStyle} onChange={(e) => updateField('imageStyle', e.target.value)}>
                <option>Cinematic</option>
                <option>Minimal</option>
                <option>Bold & colorful</option>
                <option>Photorealistic</option>
              </select>
            </div>
          </div>

          <div className={styles.field}>
            <label htmlFor="account">Instagram page</label>
            <select id="account" value={form.instagramAccountId} onChange={(e) => updateField('instagramAccountId', e.target.value)}>
              {accounts.length === 0 && <option value="">No accounts connected</option>}
              {accounts.map((account) => (
                <option key={account._id} value={account._id}>
                  @{account.handle}
                </option>
              ))}
            </select>
          </div>

          <div className={styles.field}>
            <label>
              Creativity <span className={styles.creativityVal}>{form.creativity}%</span>
            </label>
            <div className={styles.sliderRow}>
              <input
                type="range"
                min="0"
                max="100"
                value={form.creativity}
                onChange={(e) => updateField('creativity', Number(e.target.value))}
              />
            </div>
          </div>

          {generateError && <div className={styles.formError}>{generateError}</div>}

          <button type="button" className={`${styles.btn} ${styles.btnPrimary} ${styles.btnBlock}`} onClick={handleGenerate} disabled={generating}>
            {generating ? 'Generating…' : '✨ Generate'}
          </button>
        </div>

        <div className={`${styles.card} ${styles.previewCard}`}>
          <div className={styles.previewMedia}>
            {!result && !generating && '🖼️'}
            {result && !generating && (result.imagePrompt ? '🖼️' : '🖼️')}
            {generating && (
              <div className={styles.genOverlay}>
                <div className={styles.genRing} />
                <span>Generating your content…</span>
              </div>
            )}
          </div>

          <div className={styles.previewBody}>
            {!result ? (
              <p className={styles.empty}>Fill in the form and hit Generate to see AI-written content here.</p>
            ) : (
              <>
                <div className={styles.panelHead}>
                  <h3>Generated caption</h3>
                  <span className={styles.pill} style={{ background: 'rgba(139,92,246,.14)', color: '#a78bfa' }}>
                    {result.post.type}
                  </span>
                </div>

                {result.isMock && <span className={`${styles.pill} ${styles.pillAmber}`}>Mock content</span>}

                <textarea className={styles.genCaption} value={caption} onChange={(e) => setCaption(e.target.value)} />

                <div className={styles.hashtagRow}>
                  {(result.post.hashtags || []).map((tag) => (
                    <span key={tag} className={styles.hashtag}>
                      {tag}
                    </span>
                  ))}
                </div>

                <div className={styles.field} style={{ marginTop: 0, marginBottom: 18 }}>
                  <label htmlFor="cta">Call to action</label>
                  <input id="cta" value={cta} onChange={(e) => setCta(e.target.value)} />
                </div>

                <div className={styles.studioActions}>
                  <button type="button" className={styles.btn} onClick={handleGenerate} disabled={generating}>
                    ↻ Regenerate
                  </button>
                  <button type="button" className={styles.btn} onClick={handleSaveDraft} disabled={actionLoading === 'draft'}>
                    {actionLoading === 'draft' ? 'Saving…' : '💾 Save draft'}
                  </button>
                  <button type="button" className={styles.btn} onClick={() => setShowSchedule((s) => !s)}>
                    📅 Schedule
                  </button>
                  <button
                    type="button"
                    className={`${styles.btn} ${styles.btnPrimary}`}
                    onClick={handlePublish}
                    disabled={actionLoading === 'publish'}
                  >
                    {actionLoading === 'publish' ? 'Publishing…' : '🚀 Publish now'}
                  </button>
                </div>

                {showSchedule && (
                  <div className={styles.scheduleRow}>
                    <input type="date" value={scheduleDate} onChange={(e) => setScheduleDate(e.target.value)} />
                    <input type="time" value={scheduleTime} onChange={(e) => setScheduleTime(e.target.value)} />
                    <button
                      type="button"
                      className={`${styles.btn} ${styles.btnPrimary}`}
                      onClick={handleConfirmSchedule}
                      disabled={!scheduleDate || actionLoading === 'schedule'}
                    >
                      {actionLoading === 'schedule' ? 'Scheduling…' : 'Confirm'}
                    </button>
                  </div>
                )}

                {actionStatus && (
                  <p className={`${styles.statusText} ${actionStatus.isError ? styles.statusTextError : ''}`}>
                    {actionStatus.message}
                  </p>
                )}
              </>
            )}
          </div>
        </div>
      </div>
    </div>
  )
}
