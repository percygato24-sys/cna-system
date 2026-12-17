import { useEffect, useState } from 'react'
import { motion } from 'framer-motion'
import { Plus, Pencil, Power, ShieldAlert, X } from 'lucide-react'
import Swal from 'sweetalert2'
import { useForm } from 'react-hook-form'
import { adminService } from '../../services/api'
import { useAuth } from '../../context/AuthContext'

export default function UsuariosPage() {
  const { user } = useAuth()
  const [usuarios, setUsuarios] = useState([])
  const [modal, setModal] = useState(null)
  const esSuperAdmin = user?.rol === 'SUPER_ADMIN'

  useEffect(() => {
    if (!esSuperAdmin) return
    adminService.listarUsuarios()
      .then(({ data }) => setUsuarios(data))
      .catch(() => Swal.fire('Error', 'No se pudieron cargar los usuarios.', 'error'))
  }, [esSuperAdmin])

  if (!esSuperAdmin) {
    return (
      <div className="flex flex-col items-center justify-center py-24 text-center">
        <ShieldAlert className="w-14 h-14 text-amber-500 mb-4" />
        <h2 className="text-xl font-bold text-gray-800">Acceso restringido</h2>
        <p className="text-gray-500 text-sm mt-1 max-w-sm">
          Solo un usuario con rol SUPER_ADMIN puede administrar las cuentas del sistema.
        </p>
      </div>
    )
  }

  const toggleEstado = async (u) => {
    const nuevo = u.estado === 'ACTIVO' ? 'INACTIVO' : 'ACTIVO'
    const confirm = await Swal.fire({
      title: nuevo === 'ACTIVO' ? '¿Activar cuenta?' : '¿Desactivar cuenta?',
      text: `${u.nombre} (${u.usuario})`,
      icon: 'question',
      showCancelButton: true,
      confirmButtonText: 'Sí, continuar',
      cancelButtonText: 'Cancelar',
      confirmButtonColor: '#1d4ed8',
    })
    if (!confirm.isConfirmed) return
    try {
      await adminService.cambiarEstadoUsuario(u.id, nuevo)
      Swal.fire('Listo', 'Estado actualizado.', 'success')
      adminService.listarUsuarios().then(({ data }) => setUsuarios(data))
    } catch (e) {
      Swal.fire('Error', e.response?.data?.error || 'No se pudo cambiar el estado.', 'error')
    }
  }

  return (
    <div className="space-y-6">
      <div className="flex flex-wrap items-center justify-between gap-3">
        <div>
          <h1 className="text-2xl font-bold text-gray-800">Administración de Usuarios</h1>
          <p className="text-gray-500 text-sm">{usuarios.length} cuentas administrativas</p>
        </div>
        <button onClick={() => setModal({})}
          className="flex items-center gap-2 px-4 py-2.5 bg-blue-700 text-white rounded-xl text-sm font-semibold hover:bg-blue-600">
          <Plus className="w-4 h-4" /> Nuevo usuario
        </button>
      </div>

      <div className="bg-white rounded-2xl shadow-sm border border-gray-100 overflow-hidden">
        <div className="overflow-x-auto">
          <table className="w-full text-sm">
            <thead className="bg-gray-50 text-gray-500 text-xs uppercase">
              <tr>
                <th className="px-6 py-3 text-left">Nombre</th>
                <th className="px-6 py-3 text-left">Usuario</th>
                <th className="px-6 py-3 text-left">Correo</th>
                <th className="px-6 py-3 text-left">Rol</th>
                <th className="px-6 py-3 text-left">Estado</th>
                <th className="px-6 py-3 text-left">Creación</th>
                <th className="px-6 py-3 text-center">Acciones</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-gray-100">
              {usuarios.map((u, i) => (
                <motion.tr key={u.id} initial={{ opacity: 0 }} animate={{ opacity: 1 }} transition={{ delay: i * 0.03 }} className="hover:bg-gray-50">
                  <td className="px-6 py-3 font-medium">{u.nombre}</td>
                  <td className="px-6 py-3 font-mono text-blue-700">{u.usuario}</td>
                  <td className="px-6 py-3 text-gray-500">{u.correo}</td>
                  <td className="px-6 py-3">
                    <span className={`px-2.5 py-1 rounded-full text-xs font-semibold ${
                      u.rol === 'SUPER_ADMIN' ? 'bg-violet-100 text-violet-700' : 'bg-blue-100 text-blue-700'}`}>
                      {u.rol}
                    </span>
                  </td>
                  <td className="px-6 py-3">
                    <span className={`px-2.5 py-1 rounded-full text-xs font-semibold ${
                      u.estado === 'ACTIVO' ? 'bg-green-100 text-green-700' : 'bg-gray-100 text-gray-500'}`}>
                      {u.estado}
                    </span>
                  </td>
                  <td className="px-6 py-3 text-gray-400">
                    {u.fechaCreacion ? new Date(u.fechaCreacion).toLocaleDateString('es-PE') : '-'}
                  </td>
                  <td className="px-6 py-3">
                    <div className="flex items-center justify-center gap-1">
                      <button title="Editar" onClick={() => setModal(u)}
                        className="p-2 rounded-lg text-amber-600 hover:bg-amber-50"><Pencil className="w-4 h-4" /></button>
                      {u.usuario !== user?.usuario && (
                        <button title="Activar/Desactivar" onClick={() => toggleEstado(u)}
                          className={`p-2 rounded-lg hover:bg-gray-100 ${u.estado === 'ACTIVO' ? 'text-red-600' : 'text-green-600'}`}>
                          <Power className="w-4 h-4" />
                        </button>
                      )}
                    </div>
                  </td>
                </motion.tr>
              ))}
            </tbody>
          </table>
        </div>
      </div>

      {modal !== null && (
        <UsuarioModal inicial={modal} onClose={() => setModal(null)}
          onSaved={() => {
            setModal(null)
            adminService.listarUsuarios().then(({ data }) => setUsuarios(data))
          }} />
      )}
    </div>
  )
}

function UsuarioModal({ inicial, onClose, onSaved }) {
  const { register, handleSubmit } = useForm({
    defaultValues: {
      nombre: inicial.nombre || '', usuario: inicial.usuario || '',
      correo: inicial.correo || '', password: '', rol: inicial.rol || 'ADMIN',
      estado: inicial.estado || 'ACTIVO',
    },
  })

  const submit = async (values) => {
    if (!inicial.id && !values.password) {
      Swal.fire('Atención', 'La contraseña es obligatoria para un usuario nuevo.', 'info')
      return
    }
    try {
      if (inicial.id) await adminService.actualizarUsuario(inicial.id, values)
      else await adminService.crearUsuario(values)
      Swal.fire('Listo', inicial.id ? 'Usuario actualizado.' : 'Usuario creado.', 'success')
      onSaved()
    } catch (e) {
      Swal.fire('Error', e.response?.data?.error || 'No se pudo guardar.', 'error')
    }
  }

  const inputCls = 'w-full px-3 py-2.5 border border-gray-200 rounded-xl text-sm focus:outline-none focus:ring-2 focus:ring-blue-500'

  return (
    <div className="fixed inset-0 bg-black/50 z-50 flex items-center justify-center p-4" onClick={onClose}>
      <div className="bg-white rounded-2xl w-full max-w-lg max-h-[90vh] overflow-y-auto" onClick={(e) => e.stopPropagation()}>
        <div className="flex items-center justify-between px-6 py-4 border-b">
          <h3 className="font-bold text-gray-800">{inicial.id ? 'Editar usuario' : 'Nuevo usuario'}</h3>
          <button onClick={onClose} className="p-1 text-gray-400 hover:text-gray-600"><X className="w-5 h-5" /></button>
        </div>
        <form onSubmit={handleSubmit(submit)} className="p-6 space-y-4">
          <div>
            <label className="block text-sm font-semibold text-gray-700 mb-1.5">Nombre completo</label>
            <input {...register('nombre', { required: true })} className={inputCls} />
          </div>
          <div className="grid grid-cols-2 gap-4">
            <div>
              <label className="block text-sm font-semibold text-gray-700 mb-1.5">Usuario</label>
              <input {...register('usuario', { required: true })} disabled={!!inicial.id} className={inputCls} />
            </div>
            <div>
              <label className="block text-sm font-semibold text-gray-700 mb-1.5">Correo</label>
              <input type="email" {...register('correo', { required: true })} className={inputCls} />
            </div>
          </div>
          <div>
            <label className="block text-sm font-semibold text-gray-700 mb-1.5">
              Contraseña {inicial.id && <span className="text-gray-400 font-normal">(dejar vacío para mantener)</span>}
            </label>
            <input type="password" {...register('password')} className={inputCls} />
          </div>
          <div className="grid grid-cols-2 gap-4">
            <div>
              <label className="block text-sm font-semibold text-gray-700 mb-1.5">Rol</label>
              <select {...register('rol')} className={inputCls}>
                <option value="ADMIN">ADMIN</option>
                <option value="SUPER_ADMIN">SUPER_ADMIN</option>
              </select>
            </div>
            <div>
              <label className="block text-sm font-semibold text-gray-700 mb-1.5">Estado</label>
              <select {...register('estado')} className={inputCls}>
                <option value="ACTIVO">ACTIVO</option>
                <option value="INACTIVO">INACTIVO</option>
              </select>
            </div>
          </div>
          <button type="submit"
            className="w-full py-3 bg-blue-700 text-white rounded-xl font-semibold hover:bg-blue-600 transition-colors">
            GUARDAR USUARIO
          </button>
        </form>
      </div>
    </div>
  )
}
