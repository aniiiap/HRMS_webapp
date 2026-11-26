import { Navigate, Outlet } from 'react-router-dom'
import { useAuth } from '../context/AuthContext'
import { getFirstAllowedRoute, isPageAllowed } from '../constants/pages'

export default function PageRoute({ pageKey }) {
  const { user, loading } = useAuth()
  if (loading) return null
  if (!user) return <Navigate to="/login" replace />
  if (!isPageAllowed(user, pageKey)) {
    return <Navigate to={getFirstAllowedRoute(user)} replace />
  }
  return <Outlet />
}
