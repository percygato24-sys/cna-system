import { useLocation, Link, Navigate } from 'react-router-dom'
import { motion } from 'framer-motion'
import { CheckCircle, Download, Home, Calendar, User, Hash, BookOpen } from 'lucide-react'

export default function ConfirmacionPage() {
  const { state } = useLocation()
  if (!state?.inscripcion) return <Navigate to="/" replace />

  const { inscripcion: ins } = state

  const fecha = ins.fechaInscripcion
    ? new Date(ins.fechaInscripcion).toLocaleDateString('es-PE', { year: 'numeric', month: 'long', day: 'numeric' })
    : '—'

  const handlePrint = () => window.print()

  return (
    <div className="min-h-screen bg-gradient-to-br from-green-50 to-blue-50 flex items-center justify-center py-12 px-4">
      <motion.div
        initial={{ scale: 0.8, opacity: 0 }}
        animate={{ scale: 1, opacity: 1 }}
        transition={{ type: 'spring', duration: 0.6 }}
        className="bg-white rounded-3xl shadow-2xl max-w-lg w-full overflow-hidden"
        id="constancia"
      >
        {/* Header */}
        <div className="bg-gradient-to-r from-blue-700 to-blue-900 p-8 text-white text-center">
          <motion.div
            initial={{ scale: 0 }}
            animate={{ scale: 1 }}
            transition={{ delay: 0.3, type: 'spring' }}
            className="w-20 h-20 bg-green-400 rounded-full flex items-center justify-center mx-auto mb-4 shadow-xl"
          >
            <CheckCircle className="w-10 h-10 text-white" />
          </motion.div>
          <h1 className="text-2xl font-bold font-montserrat">¡INSCRIPCIÓN REGISTRADA</h1>
          <h1 className="text-2xl font-bold font-montserrat">EXITOSAMENTE!</h1>
          <p className="text-blue-200 mt-2 text-sm">Centro de Nivelación Académica</p>
          <p className="text-blue-300 text-xs">IEST «Andrés Avelino Cáceres Dorregaray»</p>
        </div>

        {/* Body */}
        <div className="p-8">
          {/* Código destacado */}
          <div className="bg-amber-50 border-2 border-amber-300 rounded-2xl p-5 text-center mb-6">
            <p className="text-sm text-gray-500 font-medium mb-1">Código de Inscripción</p>
            <p className="text-3xl font-bold text-amber-600 font-montserrat tracking-widest">{ins.codigoInscripcion}</p>
            <p className="text-xs text-gray-400 mt-1">Guarda este código para consultar tu inscripción</p>
          </div>

          {/* Datos */}
          <div className="space-y-3">
            {[
              { icon: User, label: 'Postulante', value: `${ins.nombres} ${ins.apellidos}` },
              { icon: Hash, label: 'DNI', value: ins.dni },
              { icon: BookOpen, label: 'Programa', value: ins.nombrePrograma },
              { icon: Calendar, label: 'Fecha de Inscripción', value: fecha },
            ].map(({ icon: Icon, label, value }) => (
              <div key={label} className="flex items-center gap-3 bg-gray-50 rounded-xl p-3">
                <div className="w-8 h-8 bg-blue-100 rounded-lg flex items-center justify-center flex-shrink-0">
                  <Icon className="w-4 h-4 text-blue-700" />
                </div>
                <div>
                  <p className="text-xs text-gray-400 font-medium">{label}</p>
                  <p className="text-sm text-gray-800 font-semibold">{value}</p>
                </div>
              </div>
            ))}
          </div>

          {/* Estado */}
          <div className="mt-5 flex items-center justify-center gap-2 bg-green-50 rounded-xl p-3 border border-green-200">
            <div className="w-2.5 h-2.5 bg-green-500 rounded-full animate-pulse" />
            <span className="text-green-700 font-semibold text-sm">Estado: {ins.estado || 'PENDIENTE'}</span>
          </div>

          {/* Acciones */}
          <div className="flex gap-3 mt-6">
            <button
              onClick={handlePrint}
              className="flex-1 flex items-center justify-center gap-2 py-3 bg-blue-700 text-white rounded-xl font-semibold text-sm hover:bg-blue-600 transition-colors print:hidden"
            >
              <Download className="w-4 h-4" />
              Imprimir / PDF
            </button>
            <Link
              to="/"
              className="flex-1 flex items-center justify-center gap-2 py-3 border border-gray-200 text-gray-600 rounded-xl font-semibold text-sm hover:bg-gray-50 transition-colors"
            >
              <Home className="w-4 h-4" />
              Inicio
            </Link>
          </div>
        </div>
      </motion.div>
    </div>
  )
}
