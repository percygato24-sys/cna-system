import { useEffect, useState, useCallback } from 'react'
import { motion } from 'framer-motion'
import { Search, Eye, Pencil, Ban, FileSpreadsheet, FileText, X, UserSearch } from 'lucide-react'
import Swal from 'sweetalert2'
import { useForm } from 'react-hook-form'
import {
  inscripcionesService, programasService, reportesService, descargarArchivo,
} from '../../services/api'
import { EstadoBadge } from './DashboardPage'

const BANNER = 'https://images.unsplash.com/photo-1523240795612-9a054b0db644?w=1400&q=80'
const MODAL_IMG = 'https://images.unsplash.com/photo-1541339907198-e08756dedf3f?w=900&q=80'
const CHIP_COLORS = ['bg-blue-100 text-blue-800', 'bg-amber-100 text-amber-800', 'bg-sky-100 text-sky-800',
  'bg-green-100 text-green-800', 'bg-violet-100 text-violet-800', 'bg-rose-100 text-rose-800']

function avatarGradient(nombre) {
  const paleta = ['from-blue-600 to-blue-800', 'from-sky-600 to-sky-800', 'from-violet-600 to-violet-800',
    'from-amber-500 to-orange-700', 'from-emerald-600 to-emerald-800', 'from-rose-600 to-rose-800']
  const i = (nombre || 'A').charCodeAt(0) % paleta.length
  return paleta[i]
}

export default function PostulantesPage() {
  const [page, setPage] = useState(0)
  const [data, setData] = useState({ content: [], totalElements: 0 })
  const [programas, setProgramas] = useState([])
  const [filtros, setFiltros] = useState({ q: '', programaId: '', estado: '', desde: '', hasta: '' })
  const [detalle, setDetalle] = useState(null)
  const [editando, setEditando] = useState(null)

  const size = 10

  const cargar = useCallback(() => {
    const params = {}
    if (filtros.q) params.q = filtros.q
    if (filtros.programaId) params.programaId = filtros.programaId
    if (filtros.estado) params.estado = filtros.estado
    if (filtros.desde) params.desde = filtros.desde
    if (filtros.hasta) params.hasta = filtros.hasta
    params.page = page
    params.size = size

    inscripcionesService.buscar(params)
      .then(({ data }) => setData(data))
      .catch(() => Swal.fire('Error', 'No se pudo cargar la lista de postulantes.', 'error'))
  }, [filtros, page])

  useEffect(() => { cargar() }, [cargar])
  useEffect(() => {
    programasService.listarTodos().then(({ data }) => setProgramas(data)).catch(() => {})
  }, [])

  const cambiarEstado = async (row, estado) => {
    const confirm = await Swal.fire({
      title: estado === 'ANULADA' ? '¿Anular inscripción?' : '¿Confirmar inscripción?',
      text: `${row.nombres} ${row.apellidos} - ${row.codigoInscripcion}`,
      icon: estado === 'ANULADA' ? 'warning' : 'question',
      showCancelButton: true,
      confirmButtonText: 'Sí, continuar',
      cancelButtonText: 'Cancelar',
      confirmButtonColor: estado === 'ANULADA' ? '#dc2626' : '#1d4ed8',
    })
    if (!confirm.isConfirmed) return
    try {
      if (estado === 'ANULADA') await inscripcionesService.anular(row.id)
      else await inscripcionesService.actualizarEstado(row.id, estado)
      Swal.fire('Listo', 'Estado actualizado correctamente.', 'success')
      cargar()
    } catch (e) {
      Swal.fire('Error', e.response?.data?.error || 'No se pudo actualizar.', 'error')
    }
  }

  const exportar = async (tipo) => {
    try {
      const params = {}
      if (filtros.programaId) params.programaId = filtros.programaId
      if (filtros.estado) params.estado = filtros.estado
      const { data } = tipo === 'excel'
        ? await reportesService.exportExcel(params)
        : await reportesService.exportPdf(params)
      descargarArchivo(data, `postulantes_cna.${tipo === 'excel' ? 'xlsx' : 'pdf'}`)
    } catch {
      Swal.fire('Error', 'No se pudo generar el archivo.', 'error')
    }
  }

  const totalPages = Math.max(1, Math.ceil(data.totalElements / size))
  const chipFor = (nombrePrograma) => {
    const idx = programas.findIndex((p) => p.nombre === nombrePrograma)
    return CHIP_COLORS[(idx >= 0 ? idx : 0) % CHIP_COLORS.length]
  }

  return (
    <div className="space-y-6">
      {/* Banner con imagen institucional */}
      <div className="relative rounded-3xl overflow-hidden shadow-lg">
        <img src={BANNER} alt="Estudiantes del CNA" className="w-full h-44 sm:h-52 object-cover" />
        <div className="absolute inset-0 bg-gradient-to-r from-blue-950/90 via-blue-900/70 to-blue-800/30" />
        <div className="absolute inset-0 flex flex-col justify-center px-6 sm:px-10">
          <motion.div initial={{ opacity: 0, y: 12 }} animate={{ opacity: 1, y: 0 }}>
            <p className="text-amber-400 text-xs font-bold tracking-widest uppercase mb-1">Administración CNA</p>
            <h1 className="text-2xl sm:text-3xl font-bold text-white font-montserrat">Gestión de Postulantes</h1>
            <p className="text-blue-100 text-sm mt-1">
              {data.totalElements} inscripciones registradas en la convocatoria actual
            </p>
          </motion.div>
          <div className="flex gap-2 mt-4">
            <button onClick={() => exportar('excel')}
              className="flex items-center gap-2 px-4 py-2 bg-green-500 text-white rounded-xl text-sm font-semibold hover:bg-green-600 shadow-md transition-colors">
              <FileSpreadsheet className="w-4 h-4" /> Exportar Excel
            </button>
            <button onClick={() => exportar('pdf')}
              className="flex items-center gap-2 px-4 py-2 bg-red-500 text-white rounded-xl text-sm font-semibold hover:bg-red-600 shadow-md transition-colors">
              <FileText className="w-4 h-4" /> Exportar PDF
            </button>
          </div>
        </div>
      </div>

      {/* Filtros */}
      <div className="bg-white rounded-2xl shadow-sm border border-gray-100 p-4 grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-6 gap-3">
        <div className="relative lg:col-span-2">
          <Search className="absolute left-3 top-3 w-4 h-4 text-gray-400" />
          <input
            value={filtros.q}
            onChange={(e) => { setPage(0); setFiltros({ ...filtros, q: e.target.value }) }}
            placeholder="Buscar por DNI, nombres o apellidos"
            className="w-full pl-9 pr-3 py-2.5 border border-gray-200 rounded-xl text-sm focus:outline-none focus:ring-2 focus:ring-blue-500"
          />
        </div>
        <select value={filtros.programaId}
          onChange={(e) => { setPage(0); setFiltros({ ...filtros, programaId: e.target.value }) }}
          className="px-3 py-2.5 border border-gray-200 rounded-xl text-sm focus:outline-none focus:ring-2 focus:ring-blue-500">
          <option value="">Todos los programas</option>
          {programas.map((p) => <option key={p.id} value={p.id}>{p.nombre}</option>)}
        </select>
        <select value={filtros.estado}
          onChange={(e) => { setPage(0); setFiltros({ ...filtros, estado: e.target.value }) }}
          className="px-3 py-2.5 border border-gray-200 rounded-xl text-sm focus:outline-none focus:ring-2 focus:ring-blue-500">
          <option value="">Todos los estados</option>
          <option value="PENDIENTE">Pendiente</option>
          <option value="CONFIRMADA">Confirmada</option>
          <option value="ANULADA">Anulada</option>
        </select>
        <input type="date" value={filtros.desde}
          onChange={(e) => { setPage(0); setFiltros({ ...filtros, desde: e.target.value }) }}
          className="px-3 py-2.5 border border-gray-200 rounded-xl text-sm focus:outline-none focus:ring-2 focus:ring-blue-500" />
        <input type="date" value={filtros.hasta}
          onChange={(e) => { setPage(0); setFiltros({ ...filtros, hasta: e.target.value }) }}
          className="px-3 py-2.5 border border-gray-200 rounded-xl text-sm focus:outline-none focus:ring-2 focus:ring-blue-500" />
      </div>

      {/* Tabla */}
      <div className="bg-white rounded-2xl shadow-sm border border-gray-100 overflow-hidden">
        <div className="overflow-x-auto">
          <table className="w-full text-sm">
            <thead className="bg-gradient-to-r from-blue-950 to-blue-800 text-blue-100 text-xs uppercase">
              <tr>
                <th className="px-4 py-3.5 text-left">Postulante</th>
                <th className="px-4 py-3.5 text-left">Código</th>
                <th className="px-4 py-3.5 text-left">Programa</th>
                <th className="px-4 py-3.5 text-left">Colegio</th>
                <th className="px-4 py-3.5 text-left">Contacto</th>
                <th className="px-4 py-3.5 text-left">Fecha</th>
                <th className="px-4 py-3.5 text-left">Estado</th>
                <th className="px-4 py-3.5 text-center">Acciones</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-gray-100">
              {data.content?.map((r, idx) => (
                <motion.tr key={r.id} initial={{ opacity: 0, y: 6 }} animate={{ opacity: 1, y: 0 }}
                  transition={{ delay: idx * 0.03 }} className="hover:bg-blue-50/50">
                  <td className="px-4 py-3">
                    <div className="flex items-center gap-3">
                      <div className={`w-9 h-9 rounded-full bg-gradient-to-br ${avatarGradient(r.nombres)} text-white flex items-center justify-center text-xs font-bold flex-shrink-0 shadow`}>
                        {((r.nombres || 'A').charAt(0) || '')}{((r.apellidos || 'A').charAt(0) || '')}
                      </div>
                      <div>
                        <p className="font-semibold text-gray-800 whitespace-nowrap">{r.nombres} {r.apellidos}</p>
                        <p className="text-xs text-gray-400">DNI {r.dni}</p>
                      </div>
                    </div>
                  </td>
                  <td className="px-4 py-3 font-mono text-blue-700 whitespace-nowrap">{r.codigoInscripcion}</td>
                  <td className="px-4 py-3">
                    <span className={`inline-block px-2.5 py-1 rounded-full text-xs font-semibold whitespace-nowrap ${chipFor(r.nombrePrograma)}`}>
                      {r.nombrePrograma}
                    </span>
                  </td>
                  <td className="px-4 py-3 text-gray-600">{r.colegioProcedencia}</td>
                  <td className="px-4 py-3">
                    <p className="text-gray-700">{r.celular}</p>
                    <p className="text-xs text-gray-400">WhatsApp: {r.whatsapp || '—'}</p>
                  </td>
                  <td className="px-4 py-3 text-gray-500 whitespace-nowrap">
                    {r.fechaInscripcion ? new Date(r.fechaInscripcion).toLocaleDateString('es-PE') : '-'}
                  </td>
                  <td className="px-4 py-3"><EstadoBadge estado={r.estado} /></td>
                  <td className="px-4 py-3">
                    <div className="flex items-center justify-center gap-1">
                      <button title="Ver detalles" onClick={() => setDetalle(r)}
                        className="p-2 rounded-lg text-blue-600 hover:bg-blue-100"><Eye className="w-4 h-4" /></button>
                      <button title="Editar" onClick={() => setEditando(r)}
                        className="p-2 rounded-lg text-amber-600 hover:bg-amber-100"><Pencil className="w-4 h-4" /></button>
                      {r.estado === 'PENDIENTE' && (
                        <button title="Confirmar" onClick={() => cambiarEstado(r, 'CONFIRMADA')}
                          className="p-2 rounded-lg text-green-600 hover:bg-green-100">
                          <span className="text-base leading-none">✓</span>
                        </button>
                      )}
                      {r.estado !== 'ANULADA' && (
                        <button title="Anular" onClick={() => cambiarEstado(r, 'ANULADA')}
                          className="p-2 rounded-lg text-red-600 hover:bg-red-100"><Ban className="w-4 h-4" /></button>
                      )}
                    </div>
                  </td>
                </motion.tr>
              ))}
              {!data.content?.length && (
                <tr>
                  <td colSpan={8} className="px-6 py-16">
                    <div className="flex flex-col items-center text-center">
                      <img src="https://images.unsplash.com/photo-1522202176988-66273c05fd6f?w=300&q=80"
                        alt="Estudiantes" className="w-40 h-24 object-cover rounded-2xl mb-4 opacity-80 shadow" />
                      <UserSearch className="w-8 h-8 text-blue-400 mb-2" />
                      <p className="font-semibold text-gray-700">No se encontraron postulantes</p>
                      <p className="text-sm text-gray-400 mt-1">
                        Ajusta los filtros o espera nuevas inscripciones desde el portal público.
                      </p>
                    </div>
                  </td>
                </tr>
              )}
            </tbody>
          </table>
        </div>

        {/* Paginación */}
        <div className="flex items-center justify-between px-6 py-4 border-t border-gray-100 text-sm">
          <span className="text-gray-500">Página {page + 1} de {totalPages}</span>
          <div className="flex gap-2">
            <button disabled={page === 0} onClick={() => setPage(page - 1)}
              className="px-4 py-2 border border-gray-200 rounded-xl disabled:opacity-40 hover:bg-gray-50">Anterior</button>
            <button disabled={page + 1 >= totalPages} onClick={() => setPage(page + 1)}
              className="px-4 py-2 border border-gray-200 rounded-xl disabled:opacity-40 hover:bg-gray-50">Siguiente</button>
          </div>
        </div>
      </div>

      {detalle && <ModalDetalle row={detalle} onClose={() => setDetalle(null)} />}
      {editando && <ModalEditar row={editando} programas={programas}
        onClose={() => setEditando(null)} onSaved={() => { setEditando(null); cargar() }} />}
    </div>
  )
}

function ModalDetalle({ row, onClose }) {
  const campos = [
    ['Código de inscripción', row.codigoInscripcion],
    ['DNI', row.dni],
    ['Nombres', row.nombres],
    ['Apellidos', row.apellidos],
    ['Programa', row.nombrePrograma],
    ['Convocatoria', row.nombreConvocatoria],
    ['Colegio de procedencia', row.colegioProcedencia],
    ['Celular', row.celular],
    ['WhatsApp', row.whatsapp || '—'],
    ['Fecha de inscripción', row.fechaInscripcion ? new Date(row.fechaInscripcion).toLocaleString('es-PE') : '-'],
    ['Estado', row.estado],
  ]
  return (
    <div className="fixed inset-0 bg-black/60 z-50 flex items-center justify-center p-4" onClick={onClose}>
      <div className="bg-white rounded-3xl w-full max-w-lg max-h-[90vh] overflow-y-auto shadow-2xl"
        onClick={(e) => e.stopPropagation()}>
        <div className="relative">
          <img src={MODAL_IMG} alt="Campus institucional" className="w-full h-32 object-cover" />
          <div className="absolute inset-0 bg-gradient-to-t from-blue-950/90 to-blue-900/20" />
          <div className="absolute bottom-3 left-6">
            <p className="text-amber-400 text-xs font-bold uppercase tracking-wider">Expediente de postulante</p>
            <p className="text-white font-bold text-lg">{row.nombres} {row.apellidos}</p>
          </div>
          <button onClick={onClose}
            className="absolute top-3 right-3 p-1.5 bg-black/30 rounded-lg text-white hover:bg-black/50">
            <X className="w-5 h-5" />
          </button>
        </div>
        <div className="p-6 grid grid-cols-1 sm:grid-cols-2 gap-4">
          {campos.map(([k, v]) => (
            <div key={k}>
              <p className="text-xs text-gray-400 uppercase">{k}</p>
              <p className="text-sm text-gray-800 font-medium mt-0.5">{v}</p>
            </div>
          ))}
        </div>
      </div>
    </div>
  )
}

function ModalEditar({ row, programas, onClose, onSaved }) {
  const { register, handleSubmit } = useForm({
    defaultValues: {
      nombres: row.nombres, apellidos: row.apellidos,
      colegioProcedencia: row.colegioProcedencia,
      celular: row.celular, whatsapp: row.whatsapp || '', programaId: row.programaId,
    },
  })

  const submit = async (values) => {
    try {
      await inscripcionesService.actualizar(row.id, values)
      Swal.fire('Listo', 'Inscripción actualizada.', 'success')
      onSaved()
    } catch (e) {
      Swal.fire('Error', e.response?.data?.error || 'No se pudo actualizar.', 'error')
    }
  }

  return (
    <div className="fixed inset-0 bg-black/60 z-50 flex items-center justify-center p-4" onClick={onClose}>
      <div className="bg-white rounded-3xl w-full max-w-lg max-h-[90vh] overflow-y-auto shadow-2xl"
        onClick={(e) => e.stopPropagation()}>
        <div className="flex items-center justify-between px-6 py-4 border-b">
          <h3 className="font-bold text-gray-800">Editar inscripción {row.codigoInscripcion}</h3>
          <button onClick={onClose} className="p-1 text-gray-400 hover:text-gray-600"><X className="w-5 h-5" /></button>
        </div>
        <form onSubmit={handleSubmit(submit)} className="p-6 space-y-4">
          <div className="grid grid-cols-2 gap-4">
            <Campo label="Nombres" {...register('nombres')} />
            <Campo label="Apellidos" {...register('apellidos')} />
          </div>
          <Campo label="Colegio de procedencia" {...register('colegioProcedencia')} />
          <div className="grid grid-cols-2 gap-4">
            <Campo label="Celular" {...register('celular')} />
            <Campo label="WhatsApp" {...register('whatsapp')} />
          </div>
          <div>
            <label className="block text-sm font-semibold text-gray-700 mb-1.5">Programa</label>
            <select {...register('programaId')}
              className="w-full px-3 py-2.5 border border-gray-200 rounded-xl text-sm focus:outline-none focus:ring-2 focus:ring-blue-500">
              {programas.map((p) => <option key={p.id} value={p.id}>{p.nombre}</option>)}
            </select>
          </div>
          <button type="submit"
            className="w-full py-3 bg-blue-700 text-white rounded-xl font-semibold hover:bg-blue-600 transition-colors">
            GUARDAR CAMBIOS
          </button>
        </form>
      </div>
    </div>
  )
}

function Campo({ label, ...props }) {
  return (
    <div>
      <label className="block text-sm font-semibold text-gray-700 mb-1.5">{label}</label>
      <input {...props}
        className="w-full px-3 py-2.5 border border-gray-200 rounded-xl text-sm focus:outline-none focus:ring-2 focus:ring-blue-500" />
    </div>
  )
}
