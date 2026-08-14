import styles from './Pagination.module.css'

/** Reusable page controls driven by the server's { page, limit, total, totalPages } meta block. */
export default function Pagination({ meta, onPageChange }) {
  if (!meta || meta.totalPages <= 1) return null

  const { page, totalPages, total, limit } = meta
  const rangeStart = total === 0 ? 0 : (page - 1) * limit + 1
  const rangeEnd = Math.min(page * limit, total)

  return (
    <div className={styles.pagination}>
      <span className={styles.summary}>
        {rangeStart}–{rangeEnd} of {total}
      </span>
      <div className={styles.controls}>
        <button type="button" disabled={page <= 1} onClick={() => onPageChange(page - 1)}>
          ← Prev
        </button>
        <span className={styles.pageLabel}>
          Page {page} / {totalPages}
        </span>
        <button type="button" disabled={page >= totalPages} onClick={() => onPageChange(page + 1)}>
          Next →
        </button>
      </div>
    </div>
  )
}
