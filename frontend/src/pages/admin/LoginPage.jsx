import { useState } from 'react'
import { useNavigate } from 'react-router-dom'
import { useForm } from 'react-hook-form'
import { motion } from 'framer-motion'
import { Eye, EyeOff, Loader2, Lock } from 'lucide-react'
import { useAuth } from '../../context/AuthContext'

export default function LoginPage() {
  const navigate = useNavigate()
  const { login } = useAuth()
  const [showPass, setShowPass] = useState(false)
  const [error, setError] = useState(null)
  const [loading, setLoading] = useState(false)

  const { register, handleSubmit, formState: { errors } } = useForm()

  const onSubmit = async ({ usuario, password }) => {
    setLoading(true)
    setError(null)
    try {
      await login(usuario, password)
      navigate('/admin/dashboard')
    } catch (err) {
      setError(err.response?.data?.error || 'Credenciales incorrectas. Verifica tu usuario y contraseña.')
    } finally {
      setLoading(false)
    }
  }

  return (
    <div
      className="min-h-screen flex items-center justify-center p-4"
      style={{
        backgroundImage: `url(https://images.unsplash.com/photo-1562774053-701939374585?w=1800&q=80)`,
        backgroundSize: 'cover',
        backgroundPosition: 'center',
      }}
    >
      {/* Overlay oscuro institucional */}
      <div className="absolute inset-0 bg-gradient-to-br from-blue-950/95 via-blue-900/90 to-blue-800/80" />

      <motion.div
        initial={{ opacity: 0, y: 30, scale: 0.95 }}
        animate={{ opacity: 1, y: 0, scale: 1 }}
        className="relative bg-white rounded-3xl shadow-2xl w-full max-w-md overflow-hidden"
      >
        {/* Header con logo real */}
        <div className="bg-gradient-to-r from-blue-700 to-blue-900 p-8 text-center">
          <div className="flex items-center justify-center gap-4 mb-4">
            <img
              src="/logo-iest.png"
              alt="Logo IEST Andrés Avelino Cáceres Dorregaray"
              className="h-20 w-20 object-contain drop-shadow-2xl"
            />
          </div>
          <h1 className="text-white text-lg font-bold font-montserrat leading-tight">
            IEST «Andrés Avelino Cáceres Dorregaray»
          </h1>
          <p className="text-amber-400 text-xs font-bold tracking-wide mt-0.5">Valle Grande — Huancayo, Junín</p>
          <div className="mt-3 pt-3 border-t border-blue-600">
            <p className="text-blue-200 text-sm font-semibold">Panel Administrativo</p>
            <p className="text-blue-300 text-xs mt-0.5">Centro de Nivelación Académica</p>
          </div>
        </div>

        {/* Form */}
        <div className="p-8">
          <div className="flex items-center gap-2 mb-6 text-gray-500">
            <Lock className="w-4 h-4" />
            <span className="text-sm">Acceso restringido al personal autorizado</span>
          </div>

          {error && (
            <motion.div
              initial={{ opacity: 0, y: -5 }}
              animate={{ opacity: 1, y: 0 }}
              className="bg-red-50 border border-red-200 text-red-700 rounded-xl p-3 text-sm mb-5 flex items-center gap-2"
            >
              <span className="text-red-500">⚠</span> {error}
            </motion.div>
          )}

          <form onSubmit={handleSubmit(onSubmit)} className="space-y-5">
            <div>
              <label className="block text-sm font-semibold text-gray-700 mb-1.5">Usuario</label>
              <input
                {...register('usuario', { required: 'El usuario es requerido' })}
                className={`w-full px-4 py-3 border rounded-xl text-sm focus:outline-none focus:ring-2 focus:ring-blue-500 transition-all ${errors.usuario ? 'border-red-400 bg-red-50' : 'border-gray-200'}`}
                placeholder="Ingresa tu usuario"
                autoComplete="username"
              />
              {errors.usuario && <p className="text-red-500 text-xs mt-1">{errors.usuario.message}</p>}
            </div>

            <div>
              <label className="block text-sm font-semibold text-gray-700 mb-1.5">Contraseña</label>
              <div className="relative">
                <input
                  {...register('password', { required: 'La contraseña es requerida' })}
                  type={showPass ? 'text' : 'password'}
                  className={`w-full px-4 py-3 border rounded-xl text-sm focus:outline-none focus:ring-2 focus:ring-blue-500 transition-all pr-12 ${errors.password ? 'border-red-400 bg-red-50' : 'border-gray-200'}`}
                  placeholder="Ingresa tu contraseña"
                  autoComplete="current-password"
                />
                <button
                  type="button"
                  onClick={() => setShowPass(!showPass)}
                  className="absolute right-3 top-3.5 text-gray-400 hover:text-gray-600"
                >
                  {showPass ? <EyeOff className="w-5 h-5" /> : <Eye className="w-5 h-5" />}
                </button>
              </div>
              {errors.password && <p className="text-red-500 text-xs mt-1">{errors.password.message}</p>}
            </div>

            <button
              type="submit"
              disabled={loading}
              className="w-full py-3.5 bg-blue-700 text-white rounded-xl font-bold hover:bg-blue-600 disabled:opacity-60 transition-all flex items-center justify-center gap-2 shadow-lg hover:shadow-blue-500/30"
            >
              {loading ? <Loader2 className="w-5 h-5 animate-spin" /> : null}
              {loading ? 'Iniciando sesión...' : 'INICIAR SESIÓN'}
            </button>
          </form>

          <div className="mt-6 p-4 bg-blue-50 rounded-xl text-center">
            <p className="text-xs text-gray-400">Credenciales por defecto:</p>
            <p className="text-xs text-blue-700 font-mono font-semibold mt-1">admin / Admin2024#</p>
          </div>
        </div>
      </motion.div>
    </div>
  )
}
