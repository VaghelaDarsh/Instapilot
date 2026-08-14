import styles from './Switch.module.css'

/** Reusable toggle switch matching the prototype's `.switch` component. */
export default function Switch({ checked, onChange, disabled }) {
  return (
    <label className={styles.switch}>
      <input type="checkbox" checked={checked} disabled={disabled} onChange={(e) => onChange(e.target.checked)} />
      <span className={styles.track}>
        <span className={styles.thumb} />
      </span>
    </label>
  )
}
