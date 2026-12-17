import { useEffect, useState } from 'react'
import { motion } from 'framer-motion'
import { Plus, Pencil, Power, X } from 'lucide-react'
import Swal from 'sweetalert2'
import { useForm } from 'react-hook-form'
import { programasService } from '../../services/api'

export default function ProgramasAdminPage() {
  const [programas, setProgramas] = useState([])
  const [modal, setModal] = useState(null)

  const cargar = () => {
    programasService.listarTodos()
      .then(({ data }) => setProgramas(data))
      .catch(() => Swal.fire('Error', 'No se pudieron cargar los programas.', 'error'))
  }
  useEffect(cargar, [])

  const toggleEstado = async (p) => {
    const nuevo = p.estado === 'ACTIVO' ? 'INACTIVO' : 'ACTIVO'
    const confirm = await Swal.fire({
      title: nuevo === 'ACTIVO' ? '¿Activar programa?' : '¿Desactivar programa?',
      text: p.nombre,
      icon: 'question',
      showCancelButton: true,
      confirmButtonText: 'Sí, continuar',
      cancelButtonText: 'Cancelar',
      confirmButtonColor: '#1d4ed8',
    })
    if (!confirm.isConfirmed) return
    try {
      await programasService.cambiarEstado(p.id, nuevo)
      Swal.fire('Listo', `Programa ${nuevo.toLowerCase()}.`, 'success')
      cargar()
    } catch (e) {
      Swal.fire('Error', e.response?.data?.error || 'No se pudo cambiar el estado.', 'error')
    }
  }

  return (
    <div className="space-y-6">
      <div className="flex flex-wrap items-center justify-between gap-3">
        <div>
          <h1 className="text-2xl font-bold text-gray-800">Gestión de Programas</h1>
          <p className="text-gray-500 text-sm">{programas.length} programas registrados</p>
        </div>
        <button onClick={() => setModal({})}
          className="flex items-center gap-2 px-4 py-2.5 bg-blue-700 text-white rounded-xl text-sm font-semibold hover:bg-blue-600 transition-colors">
          <Plus className="w-4 h-4" /> Nuevo programa
        </button>
      </div>

      <div className="grid grid-cols-1 md:grid-cols-2 xl:grid-cols-3 gap-5">
        {programas.map((p, i) => (
          <motion.div key={p.id} initial={{ opacity: 0, y: 10 }} animate={{ opacity: 1, y: 0 }} transition={{ delay: i * 0.04 }}
            className="bg-white rounded-2xl shadow-sm border border-gray-100 overflow-hidden">
            <img src={p.imagen} alt={p.nombre} className="w-full h-36 object-cover" onError={(e) => e.target.style.display = 'none'} />
            <div className="p-5">
              <div className="flex items-start justify-between gap-2">
                <h3 className="font-bold text-gray-800 leading-tight">{p.nombre}</h3>
                <span className={`px-2 py-0.5 rounded-full text-xs font-semibold whitespace-nowrap ${
                  p.estado === 'ACTIVO' ? 'bg-green-100 text-green-700' : 'bg-gray-100 text-gray-500'}`}>
                  {p.estado}
                </span>
              </div>
              <p className="text-sm text-gray-500 mt-2 line-clamp-3">{p.descripcion}</p>
              <div className="flex gap-2 mt-4">
                <button onClick={() => setModal(p)}
                  className="flex-1 flex items-center justify-center gap-1.5 py-2 border border-gray-200 rounded-xl text-sm font-semibold text-gray-700 hover:bg-gray-50">
                  <Pencil className="w-4 h-4" /> Editar
                </button>
                <button onClick={() => toggleEstado(p)}
                  className={`flex items-center justify-center gap-1.5 px-3 py-2 rounded-xl text-sm font-semibold ${
                    p.estado === 'ACTIVO'
                      ? 'text-red-600 border border-red-200 hover:bg-red-50'
                      : 'text-green-600 border border-green-200 hover:bg-green-50'}`}>
                  <Power className="w-4 h-4" />
                </button>
              </div>
            </div>
          </motion.div>
        ))}
      </div>

      {modal !== null && (
        <ProgramaModal inicial={modal} onClose={() => setModal(null)}
          onSaved={() => { setModal(null); cargar() }} />
      )}
    </div>
  )
}

function ProgramaModal({ inicial, onClose, onSaved }) {
  const { register, handleSubmit } = useForm({
    defaultValues: {
      nombre: inicial.nombre || '', descripcion: inicial.descripcion || '',
      imagen: inicial.imagen || '', icono: inicial.icono || 'BookOpen', estado: inicial.estado || 'ACTIVO',
    },
  })

  const submit = async (values) => {
    try {
      if (inicial.id) await programasService.actualizar(inicial.id, values)
      else await programasService.crear(values)
      Swal.fire('Listo', inicial.id ? 'Programa actualizado.' : 'Programa creado.', 'success')
      onSaved()
    } catch (e) {
      Swal.fire('Error', e.response?.data?.error || 'No se pudo guardar.', 'error')
    }
  }

  return (
    <div className="fixed inset-0 bg-black/50 z-50 flex items-center justify-center p-4" onClick={onClose}>
      <div className="bg-white rounded-2xl w-full max-w-lg max-h-[90vh] overflow-y-auto" onClick={(e) => e.stopPropagation()}>
        <div className="flex items-center justify-between px-6 py-4 border-b">
          <h3 className="font-bold text-gray-800">{inicial.id ? 'Editar programa' : 'Nuevo programa'}</h3>
          <button onClick={onClose} className="p-1 text-gray-400 hover:text-gray-600"><X className="w-5 h-5" /></button>
        </div>
        <form onSubmit={handleSubmit(submit)} className="p-6 space-y-4">
          <div>
            <label className="block text-sm font-semibold text-gray-700 mb-1.5">Nombre</label>
            <input {...register('nombre', { required: true })}
              className="w-full px-3 py-2.5 border border-gray-200 rounded-xl text-sm focus:outline-none focus:ring-2 focus:ring-blue-500" />
          </div>
          <div>
            <label className="block text-sm font-semibold text-gray-700 mb-1.5">Descripción</label>
            <textarea {...register('descripcion', { required: true })} rows={3}
              className="w-full px-3 py-2.5 border border-gray-200 rounded-xl text-sm focus:outline-none focus:ring-2 focus:ring-blue-500" />
          </div>
          <div>
            <label className="block text-sm font-semibold text-gray-700 mb-1.5">URL de imagen</label>
            <input {...register('imagen')} placeholder="https://images.unsplash.com/..."
              className="w-full px-3 py-2.5 border border-gray-200 rounded-xl text-sm focus:outline-none focus:ring-2 focus:ring-blue-500" />
          </div>
          <div className="grid grid-cols-2 gap-4">
            <div>
              <label className="block text-sm font-semibold text-gray-700 mb-1.5">Icono (Lucide)</label>
              <input {...register('icono')} placeholder="Monitor"
                className="w-full px-3 py-2.5 border border-gray-200 rounded-xl text-sm focus:outline-none focus:ring-2 focus:ring-blue-500" />
            </div>
            <div>
              <label className="block text-sm font-semibold text-gray-700 mb-1.5">Estado</label>
              <select {...register('estado')}
                className="w-full px-3 py-2.5 border border-gray-200 rounded-xl text-sm focus:outline-none focus:ring-2 focus:ring-blue-500">
                <option value="ACTIVO">ACTIVO</option>
                <option value="INACTIVO">INACTIVO</option>
              </select>
            </div>
          </div>
          <button type="submit"
            className="w-full py-3 bg-blue-700 text-white rounded-xl font-semibold hover:bg-blue-600 transition-colors">
            GUARDAR PROGRAMA
          </button>
        </form>
      </div>
    </div>
  )
}
