import { Navigate } from 'react-router-dom'
import useAuthStore from '../../store/useAuthStore'

export default function ProtectedRoute({ children }) {
  const { isLoggedIn, user } = useAuthStore()

  if (!isLoggedIn || !user || user.role !== 'admin') {
    return <Navigate to="/" replace />
  }

  return children
}
