import { useEffect, useState } from 'react'
import { motion } from 'framer-motion'
import {
  Users, CalendarCheck, CalendarRange, BookOpen, Clock, CheckCircle2, TrendingUp
} from 'lucide-react'
import {
  BarChart, Bar, XAxis, YAxis, CartesianGrid, Tooltip, ResponsiveContainer,
  PieChart, Pie, Cell, Legend,
} from 'recharts'
import { adminService, inscripcionesService } from '../../services/api'

const COLORS = ['#1d4ed8', '#f59e0b', '#0ea5e9', '#10b981', '#8b5cf6', '#ef4444']

export default function DashboardPage() {
  const [stats, setStats] = useState(null)
  const [ultimas, setUltimas] = useState([])
  const [error, setError] = useState(null)

  useEffect(() => {
    adminService.getDashboard()
      .then(({ data }) => setStats(data))
      .catch(() => setError('No se pudieron cargar las estadísticas del servidor.'))
    inscripcionesService.listar(0, 8)
      .then(({ data }) => setUltimas(data.content || []))
      .catch(() => {})
  }, [])

  const cards = stats ? [
    { label: 'Postulantes inscritos', value: stats.totalPostulantes, icon: Users, color: 'blue' },
    { label: 'Inscripciones de hoy', value: stats.inscripcionesHoy, icon: CalendarCheck, color: 'amber' },
    { label: 'Inscripciones del mes', value: stats.inscripcionesMes, icon: CalendarRange, color: 'sky' },
    { label: 'Programas disponibles', value: stats.totalProgramas, icon: BookOpen, color: 'violet' },
    { label: 'Pendientes', value: stats.inscripcionesPendientes, icon: Clock, color: 'orange' },
    { label: 'Confirmadas', value: stats.inscripcionesConfirmadas, icon: CheckCircle2, color: 'green' },
  ] : []

  return (
    <div className="space-y-6">
      <div>
        <h1 className="text-2xl font-bold text-gray-800">Dashboard</h1>
        <p className="text-gray-500 text-sm">Resumen general del proceso de admisión CNA</p>
      </div>

      {error && (
        <div className="bg-red-50 border border-red-200 text-red-700 rounded-xl p-4 text-sm">{error}</div>
      )}

      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-6 gap-4">
        {cards.map((c, i) => (
          <motion.div
            key={c.label}
            initial={{ opacity: 0, y: 15 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ delay: i * 0.05 }}
            className="bg-white rounded-2xl shadow-sm border border-gray-100 p-5 hover:shadow-md transition-shadow"
          >
            <div className={`w-10 h-10 rounded-xl flex items-center justify-center mb-3 bg-${c.color}-100 text-${c.color}-600`}>
              <c.icon className="w-5 h-5" />
            </div>
            <p className="text-2xl font-bold text-gray-800">{c.value}</p>
            <p className="text-xs text-gray-500 mt-0.5">{c.label}</p>
          </motion.div>
        ))}
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
        <div className="lg:col-span-2 bg-white rounded-2xl shadow-sm border border-gray-100 p-6">
          <div className="flex items-center gap-2 mb-4">
            <TrendingUp className="w-5 h-5 text-blue-700" />
            <h2 className="font-semibold text-gray-800">Inscripciones por mes</h2>
          </div>
          <div className="h-72">
            <ResponsiveContainer width="100%" height="100%">
              <BarChart data={stats?.inscripcionesPorMes || []}>
                <CartesianGrid strokeDasharray="3 3" stroke="#e2e8f0" />
                <XAxis dataKey="mes" tick={{ fontSize: 12 }} />
                <YAxis allowDecimals={false} tick={{ fontSize: 12 }} />
                <Tooltip />
                <Bar dataKey="inscripciones" fill="#1d4ed8" radius={[6, 6, 0, 0]} />
              </BarChart>
            </ResponsiveContainer>
          </div>
        </div>

        <div className="bg-white rounded-2xl shadow-sm border border-gray-100 p-6">
          <h2 className="font-semibold text-gray-800 mb-4">Postulantes por programa</h2>
          <div className="h-72">
            <ResponsiveContainer width="100%" height="100%">
              <PieChart>
                <Pie
                  data={stats?.inscripcionesPorPrograma || []}
                  dataKey="inscripciones"
                  nameKey="programa"
                  cx="50%" cy="50%"
                  innerRadius={55}
                  outerRadius={85}
                  paddingAngle={3}
                >
                  {(stats?.inscripcionesPorPrograma || []).map((_, i) => (
                    <Cell key={i} fill={COLORS[i % COLORS.length]} />
                  ))}
                </Pie>
                <Tooltip />
                <Legend wrapperStyle={{ fontSize: 11 }} />
              </PieChart>
            </ResponsiveContainer>
          </div>
        </div>
      </div>

      <div className="bg-white rounded-2xl shadow-sm border border-gray-100 overflow-hidden">
        <div className="p-6 pb-4">
          <h2 className="font-semibold text-gray-800">Últimas inscripciones</h2>
        </div>
        <div className="overflow-x-auto">
          <table className="w-full text-sm">
            <thead className="bg-gray-50 text-gray-500 text-xs uppercase">
              <tr>
                <th className="px-6 py-3 text-left">Código</th>
                <th className="px-6 py-3 text-left">Postulante</th>
                <th className="px-6 py-3 text-left">Programa</th>
                <th className="px-6 py-3 text-left">Fecha</th>
                <th className="px-6 py-3 text-left">Estado</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-gray-100">
              {ultimas.map((r) => (
                <tr key={r.id} className="hover:bg-gray-50">
                  <td className="px-6 py-3 font-mono text-blue-700">{r.codigoInscripcion}</td>
                  <td className="px-6 py-3">{r.nombres} {r.apellidos}</td>
                  <td className="px-6 py-3">{r.nombrePrograma}</td>
                  <td className="px-6 py-3 text-gray-500">
                    {r.fechaInscripcion ? new Date(r.fechaInscripcion).toLocaleString('es-PE') : '-'}
                  </td>
                  <td className="px-6 py-3">
                    <EstadoBadge estado={r.estado} />
                  </td>
                </tr>
              ))}
              {!ultimas.length && (
                <tr><td colSpan={5} className="px-6 py-10 text-center text-gray-400">Aún no hay inscripciones registradas.</td></tr>
              )}
            </tbody>
          </table>
        </div>
      </div>
    </div>
  )
}

export function EstadoBadge({ estado }) {
  const styles = {
    PENDIENTE: 'bg-amber-100 text-amber-700',
    CONFIRMADA: 'bg-green-100 text-green-700',
    ANULADA: 'bg-red-100 text-red-700',
  }
  return (
    <span className={`px-2.5 py-1 rounded-full text-xs font-semibold ${styles[estado] || 'bg-gray-100 text-gray-600'}`}>
      {estado}
    </span>
  )
}
