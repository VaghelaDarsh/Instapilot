import { Navigate, Outlet } from 'react-router-dom'
import { useAuthStore } from '../features/auth/store.js'

/** Redirects to /login when there's no access token in the Zustand auth store. */
export default function ProtectedRoute() {
  const accessToken = useAuthStore((state) => state.accessToken)

  if (!accessToken) {
    return <Navigate to="/login" replace />
  }

  return <Outlet />
}
