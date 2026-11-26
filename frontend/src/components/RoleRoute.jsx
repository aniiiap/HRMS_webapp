import { Navigate, Outlet } from 'react-router-dom'
import { useAuth } from '../context/AuthContext'
import { getFirstAllowedRoute } from '../constants/pages'

export default function RoleRoute({ allowedRoles = [] }) {
  const { user, loading } = useAuth()
  if (loading) return null
  if (!user) return <Navigate to="/login" replace />
  if (!allowedRoles.includes(user.role)) return <Navigate to={getFirstAllowedRoute(user)} replace />
  return <Outlet />
}
