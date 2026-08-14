import { useEffect, useState } from 'react'
import { fetchBillingOverview } from './api.js'
import styles from './Billing.module.css'

export default function Billing() {
  const [data, setData] = useState(null)
  const [loading, setLoading] = useState(true)
  const [error, setError] = useState('')

  useEffect(() => {
    let cancelled = false
    fetchBillingOverview()
      .then((res) => !cancelled && setData(res.data))
      .catch((err) => !cancelled && setError(err.response?.data?.error || 'Failed to load billing data'))
      .finally(() => !cancelled && setLoading(false))

    return () => {
      cancelled = true
    }
  }, [])

  return (
    <div className={styles.page}>
      <div className={styles.pageHeader}>
        <div>
          <h1>Billing</h1>
          <p>Manage your plan, usage and payment history.</p>
        </div>
        {data?.isMock && <span className={styles.mockPill}>Mock data — Stripe lands in a later phase</span>}
      </div>

      {loading ? (
        <div className={styles.topGrid}>
          <div className={styles.skeleton} />
          <div className={styles.skeleton} />
        </div>
      ) : error ? (
        <p className={styles.errorText}>{error}</p>
      ) : (
        <>
          <div className={styles.topGrid}>
            <div className={`${styles.card} ${styles.planCard}`}>
              <div className={styles.row}>
                <div>
                  <div className={styles.planEyebrow}>Current plan</div>
                  <h2 className={styles.planName}>{data.plan.name}</h2>
                  <p className={styles.planPrice}>
                    ${data.plan.price}/{data.plan.billingCycle === 'monthly' ? 'month' : data.plan.billingCycle} · renews{' '}
                    {new Date(data.plan.renewsAt).toLocaleDateString(undefined, { month: 'short', day: 'numeric' })}
                  </p>
                </div>
                <button type="button" className={styles.upgradeBtn}>
                  Upgrade plan
                </button>
              </div>
              <div className={styles.planStats}>
                <div>
                  <b>{data.usage.aiCredits.limit.toLocaleString()}</b>
                  <span>AI credits / mo</span>
                </div>
                <div>
                  <b>{data.usage.connectedAccounts.limit}</b>
                  <span>Connected pages</span>
                </div>
                <div>
                  <b>{data.usage.seats.limit}</b>
                  <span>Team seats</span>
                </div>
              </div>
            </div>

            <div className={`${styles.card} ${styles.panel}`}>
              <div className={styles.panelHead}>
                <h3>Usage this cycle</h3>
              </div>
              <UsageRow label="AI credits" used={data.usage.aiCredits.used} limit={data.usage.aiCredits.limit} />
              <UsageRow
                label="Connected Instagram pages"
                used={data.usage.connectedAccounts.used}
                limit={data.usage.connectedAccounts.limit}
                color="var(--cyan)"
              />
              <UsageRow label="Team seats" used={data.usage.seats.used} limit={data.usage.seats.limit} color="var(--green)" />
              <UsageRow
                label="Storage"
                used={`${data.usage.storageGB.used}GB`}
                limit={`${data.usage.storageGB.limit}GB`}
                pct={(data.usage.storageGB.used / data.usage.storageGB.limit) * 100}
                color="var(--amber)"
              />
            </div>
          </div>

          <div className={`${styles.card} ${styles.panel} ${styles.invoicesPanel}`}>
            <div className={styles.panelHead}>
              <h3>Invoices &amp; payment history</h3>
              <button type="button" className={styles.btnSm}>
                Update payment method
              </button>
            </div>
            {data.invoices.length === 0 ? (
              <p className={styles.empty}>No invoices yet.</p>
            ) : (
              <table className={styles.invoiceTable}>
                <thead>
                  <tr>
                    <th>Invoice</th>
                    <th>Date</th>
                    <th>Amount</th>
                    <th>Status</th>
                    <th />
                  </tr>
                </thead>
                <tbody>
                  {data.invoices.map((invoice) => (
                    <tr key={invoice.id}>
                      <td className={styles.mono}>{invoice.id}</td>
                      <td>{new Date(invoice.issuedAt).toLocaleDateString(undefined, { month: 'short', day: 'numeric', year: 'numeric' })}</td>
                      <td>
                        ${invoice.amount} {invoice.currency.toUpperCase()}
                      </td>
                      <td>
                        <span className={`${styles.pill} ${styles.pillGreen}`}>{invoice.status}</span>
                      </td>
                      <td>
                        <button type="button" className={styles.btnSm}>
                          ⬇
                        </button>
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            )}
          </div>
        </>
      )}
    </div>
  )
}

function UsageRow({ label, used, limit, pct, color = 'var(--violet)' }) {
  const computedPct = pct !== undefined ? pct : (used / limit) * 100
  return (
    <div className={styles.usageRow}>
      <div className={styles.usageTop}>
        <span>{label}</span>
        <span className={styles.mono}>
          {typeof used === 'number' ? used.toLocaleString() : used} / {typeof limit === 'number' ? limit.toLocaleString() : limit}
        </span>
      </div>
      <div className={styles.progress}>
        <span className={styles.progressFill} style={{ width: `${Math.min(computedPct, 100)}%`, background: color }} />
      </div>
    </div>
  )
}
