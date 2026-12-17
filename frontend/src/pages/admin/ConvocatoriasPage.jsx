import { useEffect, useState } from 'react'
import { motion } from 'framer-motion'
import { Plus, Pencil, Power, X } from 'lucide-react'
import Swal from 'sweetalert2'
import { useForm } from 'react-hook-form'
import { convocatoriasService } from '../../services/api'

export default function ConvocatoriasPage() {
  const [convocatorias, setConvocatorias] = useState([])
  const [modal, setModal] = useState(null)

  const cargar = () => {
    convocatoriasService.listarTodas()
      .then(({ data }) => setConvocatorias(data))
      .catch(() => Swal.fire('Error', 'No se pudieron cargar las convocatorias.', 'error'))
  }
  useEffect(cargar, [])

  const toggleEstado = async (c) => {
    const nuevo = c.estado === 'ACTIVA' ? 'CERRADA' : 'ACTIVA'
    const confirm = await Swal.fire({
      title: nuevo === 'ACTIVA' ? '¿Abrir convocatoria?' : '¿Cerrar convocatoria?',
      text: c.nombre,
      icon: 'question',
      showCancelButton: true,
      confirmButtonText: 'Sí, continuar',
      cancelButtonText: 'Cancelar',
      confirmButtonColor: '#1d4ed8',
    })
    if (!confirm.isConfirmed) return
    try {
      await convocatoriasService.cambiarEstado(c.id, nuevo)
      Swal.fire('Listo', `Convocatoria ${nuevo.toLowerCase()}.`, 'success')
      cargar()
    } catch (e) {
      Swal.fire('Error', e.response?.data?.error || 'No se pudo cambiar el estado.', 'error')
    }
  }

  return (
    <div className="space-y-6">
      <div className="flex flex-wrap items-center justify-between gap-3">
        <div>
          <h1 className="text-2xl font-bold text-gray-800">Gestión de Convocatorias</h1>
          <p className="text-gray-500 text-sm">{convocatorias.length} convocatorias registradas</p>
        </div>
        <button onClick={() => setModal({})}
          className="flex items-center gap-2 px-4 py-2.5 bg-blue-700 text-white rounded-xl text-sm font-semibold hover:bg-blue-600 transition-colors">
          <Plus className="w-4 h-4" /> Nueva convocatoria
        </button>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-2 gap-5">
        {convocatorias.map((c, i) => (
          <motion.div key={c.id} initial={{ opacity: 0, y: 10 }} animate={{ opacity: 1, y: 0 }} transition={{ delay: i * 0.05 }}
            className="bg-white rounded-2xl shadow-sm border border-gray-100 p-6">
            <div className="flex items-start justify-between gap-3">
              <div>
                <p className="font-mono text-xs text-blue-700">{c.codigo}</p>
                <h3 className="font-bold text-gray-800 mt-1">{c.nombre}</h3>
              </div>
              <span className={`px-2.5 py-1 rounded-full text-xs font-semibold whitespace-nowrap ${
                c.estado === 'ACTIVA' ? 'bg-green-100 text-green-700' : 'bg-gray-100 text-gray-500'}`}>
                {c.estado}
              </span>
            </div>
            <p className="text-sm text-gray-500 mt-2">{c.descripcion}</p>
            <p className="text-xs text-gray-400 mt-3">
              Vigencia: {c.fechaInicio} → {c.fechaFin}
            </p>
            <div className="flex gap-2 mt-4">
              <button onClick={() => setModal(c)}
                className="flex-1 flex items-center justify-center gap-1.5 py-2 border border-gray-200 rounded-xl text-sm font-semibold text-gray-700 hover:bg-gray-50">
                <Pencil className="w-4 h-4" /> Editar
              </button>
              <button onClick={() => toggleEstado(c)}
                className={`flex items-center justify-center px-3 py-2 rounded-xl text-sm font-semibold border ${
                  c.estado === 'ACTIVA'
                    ? 'text-red-600 border-red-200 hover:bg-red-50'
                    : 'text-green-600 border-green-200 hover:bg-green-50'}`}>
                <Power className="w-4 h-4" />
              </button>
            </div>
          </motion.div>
        ))}
      </div>

      {modal !== null && (
        <ConvocatoriaModal inicial={modal} onClose={() => setModal(null)}
          onSaved={() => { setModal(null); cargar() }} />
      )}
    </div>
  )
}

function ConvocatoriaModal({ inicial, onClose, onSaved }) {
  const { register, handleSubmit } = useForm({
    defaultValues: {
      codigo: inicial.codigo || '', nombre: inicial.nombre || '',
      descripcion: inicial.descripcion || '',
      fechaInicio: inicial.fechaInicio || '', fechaFin: inicial.fechaFin || '',
      estado: inicial.estado || 'ACTIVA',
    },
  })

  const submit = async (values) => {
    try {
      if (inicial.id) await convocatoriasService.actualizar(inicial.id, values)
      else await convocatoriasService.crear(values)
      Swal.fire('Listo', inicial.id ? 'Convocatoria actualizada.' : 'Convocatoria creada.', 'success')
      onSaved()
    } catch (e) {
      Swal.fire('Error', e.response?.data?.error || 'No se pudo guardar.', 'error')
    }
  }

  return (
    <div className="fixed inset-0 bg-black/50 z-50 flex items-center justify-center p-4" onClick={onClose}>
      <div className="bg-white rounded-2xl w-full max-w-lg max-h-[90vh] overflow-y-auto" onClick={(e) => e.stopPropagation()}>
        <div className="flex items-center justify-between px-6 py-4 border-b">
          <h3 className="font-bold text-gray-800">{inicial.id ? 'Editar convocatoria' : 'Nueva convocatoria'}</h3>
          <button onClick={onClose} className="p-1 text-gray-400 hover:text-gray-600"><X className="w-5 h-5" /></button>
        </div>
        <form onSubmit={handleSubmit(submit)} className="p-6 space-y-4">
          <div>
            <label className="block text-sm font-semibold text-gray-700 mb-1.5">Código</label>
            <input {...register('codigo', { required: true })} placeholder="CNA-2025-I"
              className="w-full px-3 py-2.5 border border-gray-200 rounded-xl text-sm focus:outline-none focus:ring-2 focus:ring-blue-500" />
          </div>
          <div>
            <label className="block text-sm font-semibold text-gray-700 mb-1.5">Nombre</label>
            <input {...register('nombre', { required: true })}
              className="w-full px-3 py-2.5 border border-gray-200 rounded-xl text-sm focus:outline-none focus:ring-2 focus:ring-blue-500" />
          </div>
          <div>
            <label className="block text-sm font-semibold text-gray-700 mb-1.5">Descripción</label>
            <textarea {...register('descripcion')} rows={3}
              className="w-full px-3 py-2.5 border border-gray-200 rounded-xl text-sm focus:outline-none focus:ring-2 focus:ring-blue-500" />
          </div>
          <div className="grid grid-cols-2 gap-4">
            <div>
              <label className="block text-sm font-semibold text-gray-700 mb-1.5">Fecha de inicio</label>
              <input type="date" {...register('fechaInicio', { required: true })}
                className="w-full px-3 py-2.5 border border-gray-200 rounded-xl text-sm focus:outline-none focus:ring-2 focus:ring-blue-500" />
            </div>
            <div>
              <label className="block text-sm font-semibold text-gray-700 mb-1.5">Fecha de fin</label>
              <input type="date" {...register('fechaFin', { required: true })}
                className="w-full px-3 py-2.5 border border-gray-200 rounded-xl text-sm focus:outline-none focus:ring-2 focus:ring-blue-500" />
            </div>
          </div>
          <div>
            <label className="block text-sm font-semibold text-gray-700 mb-1.5">Estado</label>
            <select {...register('estado')}
              className="w-full px-3 py-2.5 border border-gray-200 rounded-xl text-sm focus:outline-none focus:ring-2 focus:ring-blue-500">
              <option value="ACTIVA">ACTIVA</option>
              <option value="CERRADA">CERRADA</option>
            </select>
          </div>
          <button type="submit"
            className="w-full py-3 bg-blue-700 text-white rounded-xl font-semibold hover:bg-blue-600 transition-colors">
            GUARDAR CONVOCATORIA
          </button>
        </form>
      </div>
    </div>
  )
}
