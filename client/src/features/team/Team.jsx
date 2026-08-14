import { useEffect, useState } from 'react'
import Modal from '../../components/ui/Modal.jsx'
import { fetchTeamMembers, inviteTeamMember, removeTeamMember } from './api.js'
import styles from './Team.module.css'

const ROLE_PILL = { owner: 'pillViolet', admin: 'pillCyan', editor: 'pillGreen', viewer: 'pillAmber' }

const initialForm = { fullName: '', email: '', role: 'editor' }

export default function Team() {
  const [members, setMembers] = useState(null)
  const [loading, setLoading] = useState(true)
  const [error, setError] = useState('')

  const [isModalOpen, setModalOpen] = useState(false)
  const [form, setForm] = useState(initialForm)
  const [formError, setFormError] = useState('')
  const [submitting, setSubmitting] = useState(false)

  const load = () => {
    setLoading(true)
    fetchTeamMembers()
      .then((res) => setMembers(res.data))
      .catch((err) => setError(err.response?.data?.error || 'Failed to load team members'))
      .finally(() => setLoading(false))
  }

  useEffect(() => {
    load()
  }, [])

  const openModal = () => {
    setForm(initialForm)
    setFormError('')
    setModalOpen(true)
  }

  const closeModal = () => {
    if (submitting) return
    setModalOpen(false)
  }

  const handleSubmit = async () => {
    setFormError('')
    if (!form.fullName.trim() || !form.email.trim()) {
      setFormError('Name and email are required.')
      return
    }

    setSubmitting(true)
    try {
      await inviteTeamMember({ fullName: form.fullName.trim(), email: form.email.trim(), role: form.role })
      setModalOpen(false)
      load()
    } catch (err) {
      setFormError(err.response?.data?.error || 'Failed to invite member')
    } finally {
      setSubmitting(false)
    }
  }

  const handleRemove = async (userId) => {
    if (!window.confirm('Remove this member from the team?')) return
    try {
      await removeTeamMember(userId)
      setMembers((current) => current.filter((m) => m.userId._id !== userId))
    } catch (err) {
      setError(err.response?.data?.error || 'Failed to remove member')
    }
  }

  return (
    <div className={styles.page}>
      <div className={styles.pageHeader}>
        <div>
          <h1>Team</h1>
          <p>Invite teammates and control what they can touch.</p>
        </div>
        <button type="button" className={`${styles.btn} ${styles.btnPrimary}`} onClick={openModal}>
          + Invite member
        </button>
      </div>

      {loading ? (
        <div className={styles.teamGrid}>
          {Array.from({ length: 4 }).map((_, i) => (
            <div key={i} className={styles.skeleton} />
          ))}
        </div>
      ) : error ? (
        <p className={styles.errorText}>{error}</p>
      ) : members.length === 0 ? (
        <p className={styles.empty}>No team members yet.</p>
      ) : (
        <div className={styles.teamGrid}>
          {members.map((member) => {
            const user = member.userId
            const initials = (user.fullName || user.email)
              .split(' ')
              .map((part) => part[0])
              .slice(0, 2)
              .join('')
              .toUpperCase()

            return (
              <div key={member._id} className={`${styles.card} ${styles.teamCard}`}>
                <div className={styles.avatar}>{initials}</div>
                <b>{user.fullName}</b>
                <div className={styles.role}>{user.email}</div>
                <span className={`${styles.pill} ${styles[ROLE_PILL[member.role]] || styles.pillAmber}`}>{member.role}</span>
                <div className={styles.cardActions}>
                  <button type="button" className={`${styles.btn} ${styles.btnSm}`}>
                    Permissions
                  </button>
                  <button
                    type="button"
                    className={`${styles.btn} ${styles.btnSm} ${styles.btnDanger}`}
                    onClick={() => handleRemove(user._id)}
                  >
                    Remove
                  </button>
                </div>
              </div>
            )
          })}
        </div>
      )}

      <Modal
        isOpen={isModalOpen}
        onClose={closeModal}
        icon="👤"
        title="Invite a team member"
        subtitle="They'll receive an invite to join your workspace on InstaPilot."
        submitLabel="Send invite"
        onSubmit={handleSubmit}
        submitting={submitting}
      >
        {formError && <div className={styles.formError}>{formError}</div>}

        <div className={styles.field}>
          <label htmlFor="member-name">Full name</label>
          <input
            id="member-name"
            value={form.fullName}
            onChange={(e) => setForm((prev) => ({ ...prev, fullName: e.target.value }))}
            placeholder="Jordan Lee"
          />
        </div>

        <div className={styles.field}>
          <label htmlFor="member-email">Email</label>
          <input
            id="member-email"
            type="email"
            value={form.email}
            onChange={(e) => setForm((prev) => ({ ...prev, email: e.target.value }))}
            placeholder="jordan@company.com"
          />
        </div>

        <div className={styles.field}>
          <label htmlFor="member-role">Role</label>
          <select id="member-role" value={form.role} onChange={(e) => setForm((prev) => ({ ...prev, role: e.target.value }))}>
            <option value="admin">Admin</option>
            <option value="editor">Editor</option>
            <option value="viewer">Viewer</option>
          </select>
        </div>
      </Modal>
    </div>
  )
}
