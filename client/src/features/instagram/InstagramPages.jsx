import { useEffect, useState } from 'react'
import Modal from '../../components/ui/Modal.jsx'
import Pagination from '../../components/ui/Pagination.jsx'
import usePaginatedResource from '../../lib/usePaginatedResource.js'
import {
  fetchInstagramAccounts,
  createInstagramAccount,
  toggleAutoPosting,
  disconnectInstagramAccount,
  getInstagramConnectUrl,
  completeInstagramOAuth,
} from './api.js'
import styles from './InstagramPages.module.css'

const initialForm = { handle: '', displayName: '', accountType: 'business' }
let nextToastId = 0

export default function InstagramPages() {
  const {
    data: accounts,
    setData: setAccounts,
    meta,
    loading,
    error: loadError,
    setPage,
    setSearch,
    reload,
  } = usePaginatedResource(fetchInstagramAccounts, { sort: '-createdAt' })
  const [error, setError] = useState('')
  const [toasts, setToasts] = useState([])
  const [connectingOAuth, setConnectingOAuth] = useState(false)

  const [isModalOpen, setModalOpen] = useState(false)
  const [form, setForm] = useState(initialForm)
  const [formError, setFormError] = useState('')
  const [submitting, setSubmitting] = useState(false)

  const showToast = (message) => {
    const id = ++nextToastId
    setToasts((current) => [...current, { id, message }])
    setTimeout(() => setToasts((current) => current.filter((t) => t.id !== id)), 3200)
  }

  // Picks up the redirect back from Instagram's OAuth screen (?code=...&state=... or ?error=...).
  useEffect(() => {
    const params = new URLSearchParams(window.location.search)
    const code = params.get('code')
    const state = params.get('state')
    const oauthError = params.get('error')
    if (!code && !oauthError) return

    window.history.replaceState({}, '', window.location.pathname)

    if (oauthError) {
      setError('Instagram connection was cancelled or denied.')
      return
    }

    setConnectingOAuth(true)
    completeInstagramOAuth(code, state)
      .then((res) => {
        setAccounts((current) => [res.data, ...(current || []).filter((a) => a._id !== res.data._id)])
        showToast(`Instagram account @${res.data.handle} connected successfully`)
      })
      .catch((err) => setError(err.response?.data?.error || 'Failed to complete Instagram connection'))
      .finally(() => setConnectingOAuth(false))
  }, [])

  const handleConnectClick = () => {
    window.location.href = getInstagramConnectUrl()
  }

  const openModal = () => {
    setForm(initialForm)
    setFormError('')
    setModalOpen(true)
  }

  const closeModal = () => {
    if (submitting) return
    setModalOpen(false)
  }

  const handleToggleAutoPosting = async (id) => {
    const previous = accounts
    setAccounts((current) => current.map((a) => (a._id === id ? { ...a, autoPosting: !a.autoPosting } : a)))
    try {
      const res = await toggleAutoPosting(id)
      setAccounts((current) => current.map((a) => (a._id === id ? res.data : a)))
    } catch (err) {
      setAccounts(previous)
      setError(err.response?.data?.error || 'Failed to toggle auto-posting')
    }
  }

  const handleDisconnect = async (id) => {
    if (!window.confirm('Disconnect this Instagram account? This cannot be undone.')) return
    try {
      await disconnectInstagramAccount(id)
      setAccounts((current) => current.filter((a) => a._id !== id))
    } catch (err) {
      setError(err.response?.data?.error || 'Failed to disconnect account')
    }
  }

  const handleSubmit = async () => {
    setFormError('')

    const handle = form.handle.trim().replace(/^@/, '')
    if (!handle || !form.displayName.trim()) {
      setFormError('Instagram username and display name are required.')
      return
    }

    setSubmitting(true)
    try {
      const res = await createInstagramAccount({
        handle,
        displayName: form.displayName.trim(),
        accountType: form.accountType,
      })
      setAccounts((current) => [res.data, ...(current || [])])
      setModalOpen(false)
      showToast(`@${res.data.handle} added manually`)
    } catch (err) {
      setFormError(err.response?.data?.error || 'Failed to connect account')
    } finally {
      setSubmitting(false)
    }
  }

  return (
    <div className={styles.page}>
      <div className={styles.pageHeader}>
        <div>
          <h1>Instagram Pages</h1>
          <p>Manage the accounts InstaPilot posts to on your behalf.</p>
        </div>
        <div>
          <button
            type="button"
            className={`${styles.btn} ${styles.btnPrimary}`}
            onClick={handleConnectClick}
            disabled={connectingOAuth}
          >
            {connectingOAuth ? 'Connecting…' : 'Connect new Instagram'}
          </button>
          <div className={styles.fallbackLink}>
            <button type="button" onClick={openModal}>
              Having trouble? Enter details manually
            </button>
          </div>
        </div>
      </div>

      <div className={styles.searchBar}>
        🔍
        <input placeholder="Search connected accounts..." onChange={(e) => setSearch(e.target.value)} />
      </div>

      {loading ? (
        <div className={styles.igGrid}>
          {Array.from({ length: 3 }).map((_, i) => (
            <div key={i} className={styles.skeleton} />
          ))}
        </div>
      ) : error || loadError ? (
        <p className={styles.errorText}>{error || loadError}</p>
      ) : (
        <div className={styles.igGrid}>
          {accounts.map((account) => (
            <AccountCard
              key={account._id}
              account={account}
              onToggleAutoPosting={() => handleToggleAutoPosting(account._id)}
              onDisconnect={() => handleDisconnect(account._id)}
            />
          ))}

          <button type="button" className={styles.connectCard} onClick={handleConnectClick}>
            <span className={styles.connectIcon}>＋</span>
            <b>Connect New Instagram</b>
            <span>Link another Business or Creator account</span>
          </button>

          {accounts.length === 0 && <p className={styles.empty}>No Instagram accounts connected yet.</p>}
        </div>
      )}

      <Pagination meta={meta} onPageChange={setPage} />

      <Modal
        isOpen={isModalOpen}
        onClose={closeModal}
        icon="📷"
        title="Connect an Instagram account manually"
        subtitle="Fallback for when the Instagram login redirect isn't working — no publishing access is granted this way."
        submitLabel="Add account"
        onSubmit={handleSubmit}
        submitting={submitting}
      >
        {formError && <div className={styles.formError}>{formError}</div>}

        <div className={styles.field}>
          <label htmlFor="ig-handle">Instagram username</label>
          <input
            id="ig-handle"
            placeholder="@yourbrand"
            value={form.handle}
            onChange={(e) => setForm((prev) => ({ ...prev, handle: e.target.value }))}
          />
        </div>

        <div className={styles.field}>
          <label htmlFor="ig-name">Display name</label>
          <input
            id="ig-name"
            placeholder="Studio Beam"
            value={form.displayName}
            onChange={(e) => setForm((prev) => ({ ...prev, displayName: e.target.value }))}
          />
        </div>

        <div className={styles.field}>
          <label>Account type</label>
          <div className={styles.chipSelect}>
            {['business', 'creator'].map((type) => (
              <button
                type="button"
                key={type}
                className={`${styles.chipOpt} ${form.accountType === type ? styles.chipOptActive : ''}`}
                onClick={() => setForm((prev) => ({ ...prev, accountType: type }))}
              >
                {type === 'business' ? 'Business' : 'Creator'}
              </button>
            ))}
          </div>
        </div>

        <p style={{ fontSize: 12, color: 'var(--text-faint)' }}>
          Manually added accounts won't be able to publish until reconnected via the Instagram login flow.
        </p>
      </Modal>

      <div className={styles.toastWrap}>
        {toasts.map((t) => (
          <div key={t.id} className={styles.toast}>
            <span className={styles.toastIcon}>✓</span> {t.message}
          </div>
        ))}
      </div>
    </div>
  )
}


function AccountCard({ account, onToggleAutoPosting, onDisconnect }) {
  const initials = account.handle.slice(0, 2).toUpperCase()

  return (
    <div className={`${styles.card} ${styles.igCard}`}>
      <div className={styles.igCardTop}>
        <div className={styles.igAvatar}>{initials}</div>
        <div className={styles.igInfo}>
          <b>@{account.handle}</b>
          <span>{account.displayName}</span>
        </div>
      </div>

      <div className={styles.igMetrics}>
        <div>
          <b>{account.followers.toLocaleString()}</b>
          <span>Followers</span>
        </div>
        <div>
          <b>{account.following.toLocaleString()}</b>
          <span>Following</span>
        </div>
        <div>
          <b>{account.postsCount.toLocaleString()}</b>
          <span>Posts</span>
        </div>
      </div>

      <div className={styles.igTags}>
        <span className={`${styles.pill} ${styles.pillViolet}`}>{account.accountType}</span>
        {account.connected && <span className={`${styles.pill} ${styles.pillGreen}`}>Connected</span>}
        <button
          type="button"
          className={`${styles.pill} ${account.autoPosting ? styles.pillCyan : styles.pillRed}`}
          onClick={onToggleAutoPosting}
        >
          Auto-posting {account.autoPosting ? 'ON' : 'OFF'}
        </button>
      </div>

      <div className={styles.igActions}>
        <button type="button" className={`${styles.btn} ${styles.btnSm}`}>
          Manage
        </button>
        <button type="button" className={`${styles.btn} ${styles.btnSm}`}>
          Analytics
        </button>
        <button type="button" className={`${styles.btn} ${styles.btnSm} ${styles.btnDanger}`} onClick={onDisconnect}>
          Disconnect
        </button>
      </div>
    </div>
  )
}
