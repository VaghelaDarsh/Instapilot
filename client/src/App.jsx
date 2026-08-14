import { Routes, Route, Navigate } from 'react-router-dom'
import ProtectedRoute from './components/ProtectedRoute.jsx'
import AppLayout from './layouts/AppLayout.jsx'
import Login from './features/auth/Login.jsx'
import Signup from './features/auth/Signup.jsx'
import Dashboard from './features/dashboard/Dashboard.jsx'
import InstagramPages from './features/instagram/InstagramPages.jsx'
import ContentStudio from './features/studio/ContentStudio.jsx'
import Automation from './features/automation/Automation.jsx'
import Calendar from './features/calendar/Calendar.jsx'
import MediaLibrary from './features/media/MediaLibrary.jsx'
import Analytics from './features/analytics/Analytics.jsx'
import AiSettings from './features/settings/AiSettings.jsx'
import InstagramSettings from './features/settings/InstagramSettings.jsx'
import Team from './features/team/Team.jsx'
import Billing from './features/billing/Billing.jsx'
import Notifications from './features/notifications/Notifications.jsx'
import Profile from './features/profile/Profile.jsx'

export default function App() {
  return (
    <Routes>
      <Route path="/" element={<Navigate to="/login" replace />} />
      <Route path="/login" element={<Login />} />
      <Route path="/signup" element={<Signup />} />

      <Route element={<ProtectedRoute />}>
        <Route element={<AppLayout />}>
          <Route path="/dashboard" element={<Dashboard />} />
          <Route path="/instagram" element={<InstagramPages />} />
          <Route path="/instagram/oauth/callback" element={<InstagramPages />} />
          <Route path="/studio" element={<ContentStudio />} />
          <Route path="/automation" element={<Automation />} />
          <Route path="/calendar" element={<Calendar />} />
          <Route path="/media" element={<MediaLibrary />} />
          <Route path="/analytics" element={<Analytics />} />
          <Route path="/ai-settings" element={<AiSettings />} />
          <Route path="/instagram-settings" element={<InstagramSettings />} />
          <Route path="/team" element={<Team />} />
          <Route path="/billing" element={<Billing />} />
          <Route path="/notifications" element={<Notifications />} />
          <Route path="/profile" element={<Profile />} />
        </Route>
      </Route>

      <Route path="*" element={<Navigate to="/dashboard" replace />} />
    </Routes>
  )
}

