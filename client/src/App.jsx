import { Routes, Route } from 'react-router-dom'
import { useAppStore } from './store/useAppStore.js'
import styles from './App.module.css'

function Dashboard() {
  const sidebarCollapsed = useAppStore((state) => state.sidebarCollapsed)
  const toggleSidebar = useAppStore((state) => state.toggleSidebar)

  return (
    <div className={styles.page}>
      <h1>InstaPilot AI</h1>
      <p>Client scaffold is running (React Router + Zustand + Axios wired up).</p>
      <button className={styles.button} onClick={toggleSidebar}>
        Sidebar: {sidebarCollapsed ? 'collapsed' : 'expanded'}
      </button>
    </div>
  )
}

export default function App() {
  return (
    <Routes>
      <Route path="/" element={<Dashboard />} />
    </Routes>
  )
}
