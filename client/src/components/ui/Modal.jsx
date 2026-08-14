import { createPortal } from 'react-dom'
import styles from './Modal.module.css'

/**
 * Reusable modal dialog (portal-rendered). Pass onSubmit to get a footer with
 * Cancel/submit buttons; omit it for a display-only dialog.
 */
export default function Modal({
  isOpen,
  onClose,
  icon,
  title,
  subtitle,
  children,
  submitLabel = 'Save',
  onSubmit,
  submitDisabled = false,
  submitting = false,
}) {
  if (!isOpen) return null

  return createPortal(
    <div className={styles.overlay} onClick={(e) => e.target === e.currentTarget && onClose()}>
      <div className={styles.modal} role="dialog" aria-modal="true">
        <div className={styles.head}>
          <div>
            {icon && <div className={styles.icon}>{icon}</div>}
            <h3>{title}</h3>
            {subtitle && <p>{subtitle}</p>}
          </div>
          <button type="button" className={styles.closeBtn} onClick={onClose} aria-label="Close">
            ✕
          </button>
        </div>

        <div className={styles.body}>{children}</div>

        {onSubmit && (
          <div className={styles.foot}>
            <button type="button" className={styles.btn} onClick={onClose}>
              Cancel
            </button>
            <button
              type="button"
              className={`${styles.btn} ${styles.btnPrimary}`}
              onClick={onSubmit}
              disabled={submitDisabled || submitting}
            >
              {submitting ? 'Please wait…' : submitLabel}
            </button>
          </div>
        )}
      </div>
    </div>,
    document.body,
  )
}
