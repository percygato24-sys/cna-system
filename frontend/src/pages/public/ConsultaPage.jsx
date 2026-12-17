import { useState } from 'react'
import { useForm } from 'react-hook-form'
import { motion, AnimatePresence } from 'framer-motion'
import { Search, Loader2, CheckCircle, AlertCircle, Calendar, User, BookOpen, Hash } from 'lucide-react'
import { inscripcionesService } from '../../services/api'

const estadoColors = {
  PENDIENTE: 'bg-yellow-100 text-yellow-800 border-yellow-300',
  CONFIRMADA: 'bg-green-100 text-green-800 border-green-300',
  ANULADA: 'bg-red-100 text-red-800 border-red-300',
}

export default function ConsultaPage() {
  const [loading, setLoading] = useState(false)
  const [result, setResult] = useState(null)
  const [error, setError] = useState(null)
  const { register, handleSubmit, formState: { errors } } = useForm()

  const onSubmit = async ({ dni, codigo }) => {
    setLoading(true)
    setError(null)
    setResult(null)
    try {
      const { data } = await inscripcionesService.consultarPorDni(dni, codigo)
      setResult(data)
    } catch (err) {
      setError(err.response?.data?.error || 'No se encontró ninguna inscripción con esos datos.')
    } finally {
      setLoading(false)
    }
  }

  const fecha = result?.fechaInscripcion
    ? new Date(result.fechaInscripcion).toLocaleDateString('es-PE', { year: 'numeric', month: 'long', day: 'numeric' })
    : '—'

  return (
    <div className="min-h-screen bg-gradient-to-br from-blue-50 to-white py-16">
      <div className="max-w-lg mx-auto px-4">
        <motion.div initial={{ opacity: 0, y: 20 }} animate={{ opacity: 1, y: 0 }} className="text-center mb-10">
          <div className="w-16 h-16 bg-blue-100 rounded-2xl flex items-center justify-center mx-auto mb-4">
            <Search className="w-8 h-8 text-blue-700" />
          </div>
          <h1 className="text-3xl font-bold text-blue-950 font-poppins">Consultar Inscripción</h1>
          <p className="text-gray-500 mt-2">Ingresa tu DNI y código de inscripción para ver tu estado.</p>
        </motion.div>

        <motion.div
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ delay: 0.1 }}
          className="bg-white rounded-2xl shadow-lg border border-gray-100 p-8"
        >
          <form onSubmit={handleSubmit(onSubmit)} className="space-y-5">
            <div>
              <label className="block text-sm font-semibold text-gray-700 mb-1.5">Número de DNI *</label>
              <input
                {...register('dni', {
                  required: 'El DNI es requerido',
                  pattern: { value: /^\d{8}$/, message: 'El DNI debe tener 8 dígitos' }
                })}
                className={`w-full px-4 py-3 border rounded-xl text-sm focus:outline-none focus:ring-2 focus:ring-blue-500 ${errors.dni ? 'border-red-400' : 'border-gray-200'}`}
                placeholder="Ej: 12345678"
                maxLength={8}
              />
              {errors.dni && <p className="text-red-500 text-xs mt-1">{errors.dni.message}</p>}
            </div>

            <div>
              <label className="block text-sm font-semibold text-gray-700 mb-1.5">Código de Inscripción *</label>
              <input
                {...register('codigo', { required: 'El código es requerido' })}
                className={`w-full px-4 py-3 border rounded-xl text-sm focus:outline-none focus:ring-2 focus:ring-blue-500 uppercase ${errors.codigo ? 'border-red-400' : 'border-gray-200'}`}
                placeholder="Ej: CNA-2024-012345"
              />
              {errors.codigo && <p className="text-red-500 text-xs mt-1">{errors.codigo.message}</p>}
            </div>

            <button
              type="submit"
              disabled={loading}
              className="w-full py-3 bg-blue-700 text-white rounded-xl font-semibold hover:bg-blue-600 transition-colors flex items-center justify-center gap-2 disabled:opacity-60"
            >
              {loading ? <Loader2 className="w-4 h-4 animate-spin" /> : <Search className="w-4 h-4" />}
              {loading ? 'Consultando...' : 'Consultar Inscripción'}
            </button>
          </form>
        </motion.div>

        <AnimatePresence>
          {error && (
            <motion.div
              initial={{ opacity: 0, y: 10 }}
              animate={{ opacity: 1, y: 0 }}
              exit={{ opacity: 0 }}
              className="mt-4 bg-red-50 border border-red-200 rounded-xl p-4 flex items-center gap-3"
            >
              <AlertCircle className="w-5 h-5 text-red-500 flex-shrink-0" />
              <p className="text-red-700 text-sm">{error}</p>
            </motion.div>
          )}

          {result && (
            <motion.div
              initial={{ opacity: 0, y: 20 }}
              animate={{ opacity: 1, y: 0 }}
              exit={{ opacity: 0 }}
              className="mt-6 bg-white rounded-2xl shadow-lg border border-gray-100 overflow-hidden"
            >
              <div className="bg-blue-700 p-5 text-white">
                <div className="flex items-center gap-3">
                  <CheckCircle className="w-6 h-6" />
                  <h2 className="text-lg font-bold font-poppins">Inscripción Encontrada</h2>
                </div>
              </div>
              <div className="p-6 space-y-3">
                <div className="bg-amber-50 border border-amber-200 rounded-xl p-4 text-center">
                  <p className="text-xs text-gray-500 mb-1">Código de Inscripción</p>
                  <p className="text-2xl font-bold text-amber-600 font-montserrat">{result.codigoInscripcion}</p>
                </div>

                {[
                  { icon: User, label: 'Postulante', value: `${result.nombres} ${result.apellidos}` },
                  { icon: Hash, label: 'DNI', value: result.dni },
                  { icon: BookOpen, label: 'Programa', value: result.nombrePrograma },
                  { icon: Calendar, label: 'Fecha', value: fecha },
                ].map(({ icon: Icon, label, value }) => (
                  <div key={label} className="flex items-center gap-3 bg-gray-50 rounded-xl p-3">
                    <div className="w-8 h-8 bg-blue-100 rounded-lg flex items-center justify-center">
                      <Icon className="w-4 h-4 text-blue-700" />
                    </div>
                    <div>
                      <p className="text-xs text-gray-400">{label}</p>
                      <p className="text-sm font-semibold text-gray-800">{value}</p>
                    </div>
                  </div>
                ))}

                <div className={`flex items-center justify-center gap-2 rounded-xl p-3 border ${estadoColors[result.estado] || 'bg-gray-100 text-gray-700 border-gray-200'}`}>
                  <div className="w-2 h-2 rounded-full bg-current opacity-70 animate-pulse" />
                  <span className="font-bold text-sm">Estado: {result.estado}</span>
                </div>
              </div>
            </motion.div>
          )}
        </AnimatePresence>
      </div>
    </div>
  )
}
