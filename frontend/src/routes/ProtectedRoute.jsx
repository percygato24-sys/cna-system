import { Navigate } from 'react-router-dom'
import { useAuth } from '../context/AuthContext'

export default function ProtectedRoute({ children }) {
  const { user, loading } = useAuth()

  if (loading) return (
    <div className="min-h-screen flex items-center justify-center bg-blue-950">
      <div className="text-center text-white">
        <div className="w-16 h-16 border-4 border-blue-400 border-t-transparent rounded-full animate-spin mx-auto mb-4" />
        <p className="font-poppins text-lg">Verificando sesión...</p>
      </div>
    </div>
  )

  if (!user) return <Navigate to="/admin/login" replace />
  return children
}
