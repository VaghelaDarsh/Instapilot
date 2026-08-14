import { useEffect, useState } from 'react'
import { Link, NavLink, Outlet, useNavigate } from 'react-router-dom'
import { useAuthStore } from '../features/auth/store.js'
import { fetchBillingOverview } from '../features/billing/api.js'
import styles from './AppLayout.module.css'

const NAV_GROUPS = [
  {
    title: 'Overview',
    items: [
      { to: '/dashboard', label: 'Dashboard', icon: '▦' },
      { to: '/instagram', label: 'Instagram Pages', icon: '📷' },
      { to: '/studio', label: 'AI Content Studio', icon: '✨' },
      { to: '/automation', label: 'Automation', icon: '🔀' },
      { to: '/calendar', label: 'Calendar', icon: '📅' },
      { to: '/media', label: 'Media Library', icon: '🖼️' },
      { to: '/analytics', label: 'Analytics', icon: '📈' },
    ],
  },
  {
    title: 'Configuration',
    items: [
      { to: '/ai-settings', label: 'AI Settings', icon: '🧠' },
      { to: '/instagram-settings', label: 'Instagram Settings', icon: '⚙️' },
      { to: '/team', label: 'Team', icon: '👥' },
      { to: '/billing', label: 'Billing', icon: '💳' },
    ],
  },
  {
    title: 'Account',
    items: [
      { to: '/notifications', label: 'Notifications', icon: '🔔' },
      { to: '/profile', label: 'Profile', icon: '👤' },
    ],
  },
]

export default function AppLayout() {
  const navigate = useNavigate()
  const user = useAuthStore((state) => state.user)
  const clearAuth = useAuthStore((state) => state.clearAuth)

  const [collapsed, setCollapsed] = useState(false)
  const [billing, setBilling] = useState(null)

  useEffect(() => {
    fetchBillingOverview()
      .then((res) => setBilling(res.data))
      .catch(() => {})
  }, [])

  const handleLogout = () => {
    clearAuth()
    navigate('/login', { replace: true })
  }

  const initials = (user?.fullName || '')
    .split(' ')
    .map((part) => part[0])
    .slice(0, 2)
    .join('')
    .toUpperCase()

  const aiCredits = billing?.usage?.aiCredits
  const creditsPct = aiCredits ? Math.min((aiCredits.used / aiCredits.limit) * 100, 100) : 0

  return (
    <div className={styles.app}>
      <aside className={`${styles.sidebar} ${collapsed ? styles.sidebarCollapsed : ''}`}>
        <div className={styles.sidebarHead}>
          <div className={styles.logoMark} />
          <span className={styles.logoText}>InstaPilot AI</span>
          <button type="button" className={styles.collapseBtn} onClick={() => setCollapsed((c) => !c)}>
            {collapsed ? '»' : '«'}
          </button>
        </div>

        <nav className={styles.navScroll}>
          {NAV_GROUPS.map((group) => (
            <div key={group.title}>
              <div className={styles.navGroupTitle}>{group.title}</div>
              {group.items.map((item) => (
                <NavLink
                  key={item.to}
                  to={item.to}
                  className={({ isActive }) => `${styles.navItem} ${isActive ? styles.navItemActive : ''}`}
                >
                  <i>{item.icon}</i>
                  <span className={styles.navLabel}>{item.label}</span>
                </NavLink>
              ))}
            </div>
          ))}
        </nav>

        {billing && (
          <div className={styles.sidebarPlan}>
            <div className={styles.planTop}>
              <span>{billing.plan.name.toUpperCase()} PLAN</span>
              <span>⚡</span>
            </div>
            <p>
              {aiCredits.used.toLocaleString()} / {aiCredits.limit.toLocaleString()} AI credits used this month
            </p>
            <div className={styles.progress}>
              <span className={styles.progressFill} style={{ width: `${creditsPct}%` }} />
            </div>
            <Link to="/billing" className={styles.upgradeBtn}>
              Upgrade plan
            </Link>
          </div>
        )}
      </aside>

      <div className={styles.main}>
        <header className={styles.topbar}>
          <div className={styles.searchBar}>
            🔍
            <input placeholder="Search posts, pages, automations..." />
            <kbd>⌘K</kbd>
          </div>

          <div className={styles.topbarRight}>
            <Link to="/notifications" className={styles.iconBtn} title="Notifications">
              🔔<span className={styles.dot} />
            </Link>
            <Link to="/profile" className={styles.profileChip}>
              <div className={styles.avatar}>{initials || '?'}</div>
              <div className={styles.who}>
                <b>{user?.fullName || 'Your account'}</b>
                <span>{user?.companyName || ''}</span>
              </div>
            </Link>
            <button type="button" className={styles.logoutBtn} onClick={handleLogout}>
              Log out
            </button>
          </div>
        </header>

        <main className={styles.pagesWrap}>
          <Outlet />
        </main>
      </div>
    </div>
  )
}
