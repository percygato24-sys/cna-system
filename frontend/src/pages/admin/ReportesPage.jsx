import { useEffect, useState } from 'react'
import { motion } from 'framer-motion'
import { FileSpreadsheet, FileText, Search, Users, BookOpen, CalendarRange, ShieldCheck } from 'lucide-react'
import {
  BarChart, Bar, XAxis, YAxis, CartesianGrid, Tooltip, ResponsiveContainer, Cell,
} from 'recharts'
import Swal from 'sweetalert2'
import { reportesService, descargarArchivo } from '../../services/api'
import { EstadoBadge } from './DashboardPage'

const COLORS = ['#1d4ed8', '#f59e0b', '#0ea5e9', '#10b981', '#8b5cf6', '#ef4444']

export default function ReportesPage() {
  const [stats, setStats] = useState(null)
  const [porPrograma, setPorPrograma] = useState([])
  const [resultados, setResultados] = useState([])
  const [auditoria, setAuditoria] = useState([])
  const [rango, setRango] = useState({ desde: '', hasta: '' })

  useEffect(() => {
    reportesService.estadisticas().then(({ data }) => setStats(data)).catch(() => {})
    reportesService.porPrograma().then(({ data }) => setPorPrograma(data)).catch(() => {})
    reportesService.auditoria(20).then(({ data }) => setAuditoria(data)).catch(() => {})
  }, [])

  const buscarPorFecha = async () => {
    if (!rango.desde || !rango.hasta) {
      Swal.fire('Atención', 'Selecciona la fecha inicial y la fecha final.', 'info')
      return
    }
    try {
      const { data } = await reportesService.porFecha(rango.desde, rango.hasta)
      setResultados(data)
      if (!data.length) Swal.fire('Sin datos', 'No hay inscripciones en ese rango de fechas.', 'info')
    } catch {
      Swal.fire('Error', 'No se pudo generar el reporte.', 'error')
    }
  }

  const exportar = async (tipo) => {
    try {
      const { data } = tipo === 'excel'
        ? await reportesService.exportExcel({})
        : await reportesService.exportPdf({})
      descargarArchivo(data, `reporte_cna.${tipo === 'excel' ? 'xlsx' : 'pdf'}`)
    } catch {
      Swal.fire('Error', 'No se pudo generar el archivo.', 'error')
    }
  }

  const resumen = stats ? [
    { label: 'Postulantes totales', value: stats.totalPostulantes, icon: Users },
    { label: 'Programas activos', value: stats.totalProgramas, icon: BookOpen },
    { label: 'Inscripciones del mes', value: stats.inscripcionesMes, icon: CalendarRange },
    { label: 'Confirmadas', value: stats.inscripcionesConfirmadas, icon: ShieldCheck },
  ] : []

  return (
    <div className="space-y-6">
      <div className="flex flex-wrap items-center justify-between gap-3">
        <div>
          <h1 className="text-2xl font-bold text-gray-800">Reportes</h1>
          <p className="text-gray-500 text-sm">Estadísticas reales desde MongoDB</p>
        </div>
        <div className="flex gap-2">
          <button onClick={() => exportar('excel')}
            className="flex items-center gap-2 px-4 py-2.5 bg-green-600 text-white rounded-xl text-sm font-semibold hover:bg-green-700">
            <FileSpreadsheet className="w-4 h-4" /> Excel
          </button>
          <button onClick={() => exportar('pdf')}
            className="flex items-center gap-2 px-4 py-2.5 bg-red-600 text-white rounded-xl text-sm font-semibold hover:bg-red-700">
            <FileText className="w-4 h-4" /> PDF
          </button>
        </div>
      </div>

      <div className="grid grid-cols-1 sm:grid-cols-2 xl:grid-cols-4 gap-4">
        {resumen.map((c, i) => (
          <motion.div key={c.label} initial={{ opacity: 0, y: 10 }} animate={{ opacity: 1, y: 0 }} transition={{ delay: i * 0.05 }}
            className="bg-white rounded-2xl shadow-sm border border-gray-100 p-5 flex items-center gap-4">
            <div className="w-11 h-11 bg-blue-50 text-blue-700 rounded-xl flex items-center justify-center">
              <c.icon className="w-5 h-5" />
            </div>
            <div>
              <p className="text-xl font-bold text-gray-800">{c.value}</p>
              <p className="text-xs text-gray-500">{c.label}</p>
            </div>
          </motion.div>
        ))}
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
        <div className="bg-white rounded-2xl shadow-sm border border-gray-100 p-6">
          <h2 className="font-semibold text-gray-800 mb-4">Inscripciones por programa</h2>
          <div className="h-72">
            <ResponsiveContainer width="100%" height="100%">
              <BarChart data={porPrograma} layout="vertical">
                <CartesianGrid strokeDasharray="3 3" stroke="#e2e8f0" />
                <XAxis type="number" allowDecimals={false} tick={{ fontSize: 12 }} />
                <YAxis type="category" dataKey="programa" width={140} tick={{ fontSize: 11 }} />
                <Tooltip />
                <Bar dataKey="inscripciones" radius={[0, 6, 6, 0]}>
                  {porPrograma.map((_, i) => <Cell key={i} fill={COLORS[i % COLORS.length]} />)}
                </Bar>
              </BarChart>
            </ResponsiveContainer>
          </div>
        </div>

        <div className="bg-white rounded-2xl shadow-sm border border-gray-100 p-6">
          <h2 className="font-semibold text-gray-800 mb-4">Reporte por rango de fechas</h2>
          <div className="flex flex-wrap gap-3 items-end">
            <div>
              <label className="block text-xs text-gray-500 mb-1">Desde</label>
              <input type="date" value={rango.desde}
                onChange={(e) => setRango({ ...rango, desde: e.target.value })}
                className="px-3 py-2.5 border border-gray-200 rounded-xl text-sm" />
            </div>
            <div>
              <label className="block text-xs text-gray-500 mb-1">Hasta</label>
              <input type="date" value={rango.hasta}
                onChange={(e) => setRango({ ...rango, hasta: e.target.value })}
                className="px-3 py-2.5 border border-gray-200 rounded-xl text-sm" />
            </div>
            <button onClick={buscarPorFecha}
              className="flex items-center gap-2 px-4 py-2.5 bg-blue-700 text-white rounded-xl text-sm font-semibold hover:bg-blue-600">
              <Search className="w-4 h-4" /> Generar
            </button>
          </div>

          <div className="mt-4 max-h-56 overflow-y-auto border border-gray-100 rounded-xl">
            <table className="w-full text-sm">
              <thead className="bg-gray-50 text-gray-500 text-xs uppercase sticky top-0">
                <tr>
                  <th className="px-3 py-2 text-left">Código</th>
                  <th className="px-3 py-2 text-left">Postulante</th>
                  <th className="px-3 py-2 text-left">Programa</th>
                  <th className="px-3 py-2 text-left">Estado</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-gray-100">
                {resultados.map((r) => (
                  <tr key={r.id}>
                    <td className="px-3 py-2 font-mono text-blue-700">{r.codigoInscripcion}</td>
                    <td className="px-3 py-2">{r.nombres} {r.apellidos}</td>
                    <td className="px-3 py-2">{r.nombrePrograma}</td>
                    <td className="px-3 py-2"><EstadoBadge estado={r.estado} /></td>
                  </tr>
                ))}
                {!resultados.length && (
                  <tr><td colSpan={4} className="px-3 py-8 text-center text-gray-400 text-sm">Genera un reporte para ver los resultados.</td></tr>
                )}
              </tbody>
            </table>
          </div>
        </div>
      </div>

      <div className="bg-white rounded-2xl shadow-sm border border-gray-100 overflow-hidden">
        <div className="p-6 pb-4 flex items-center gap-2">
          <ShieldCheck className="w-5 h-5 text-blue-700" />
          <h2 className="font-semibold text-gray-800">Auditoría reciente</h2>
        </div>
        <div className="overflow-x-auto">
          <table className="w-full text-sm">
            <thead className="bg-gray-50 text-gray-500 text-xs uppercase">
              <tr>
                <th className="px-6 py-3 text-left">Fecha</th>
                <th className="px-6 py-3 text-left">Responsable</th>
                <th className="px-6 py-3 text-left">Acción</th>
                <th className="px-6 py-3 text-left">Tipo</th>
                <th className="px-6 py-3 text-left">Registro</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-gray-100">
              {auditoria.map((a) => (
                <tr key={a.id} className="hover:bg-gray-50">
                  <td className="px-6 py-3 text-gray-500">
                    {a.fecha ? new Date(a.fecha).toLocaleString('es-PE') : '-'}
                  </td>
                  <td className="px-6 py-3 font-medium">{a.usuarioResponsable}</td>
                  <td className="px-6 py-3">{a.accion}</td>
                  <td className="px-6 py-3"><span className="font-mono text-xs bg-gray-100 px-2 py-0.5 rounded">{a.tipoOperacion}</span></td>
                  <td className="px-6 py-3 font-mono text-xs text-gray-400">{a.registroAfectadoId}</td>
                </tr>
              ))}
              {!auditoria.length && (
                <tr><td colSpan={5} className="px-6 py-10 text-center text-gray-400">Sin operaciones registradas todavía.</td></tr>
              )}
            </tbody>
          </table>
        </div>
      </div>
    </div>
  )
}
