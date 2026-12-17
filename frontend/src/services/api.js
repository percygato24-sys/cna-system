import axios from 'axios'

// URL del backend: usa variable de entorno, o directo al puerto 8080 en local
const BASE_URL = import.meta.env.VITE_API_URL || 'http://localhost:8080/api'

const api = axios.create({
  baseURL: BASE_URL,
  timeout: 15000,
  headers: { 'Content-Type': 'application/json' },
})

// Adjuntar token JWT automáticamente
api.interceptors.request.use((config) => {
  const token = localStorage.getItem('cna_token')
  if (token) config.headers.Authorization = `Bearer ${token}`
  return config
})

// Redirigir al login solo si el token realmente expiró (401 con respuesta real del server)
api.interceptors.response.use(
  (response) => response,
  (error) => {
    if (error.response && error.response.status === 401) {
      // Solo redirigir si ya había sesión guardada (token real vencido)
      if (localStorage.getItem('cna_token')) {
        localStorage.removeItem('cna_token')
        localStorage.removeItem('cna_user')
        window.location.href = '/admin/login'
      }
    }
    return Promise.reject(error)
  }
)

export default api

// ── Auth ──────────────────────────────────────────────────
export const authService = {
  login: (data) => api.post('/auth/login', data),
  me: () => api.get('/auth/me'),
}

// ── RENIEC ────────────────────────────────────────────────
export const reniecService = {
  consultar: (dni) => api.get(`/reniec/consultar/${dni}`),
}

// ── Programas ─────────────────────────────────────────────
export const programasService = {
  listarActivos: () => api.get('/programas/activos'),
  listarTodos: () => api.get('/programas'),
  crear: (data) => api.post('/programas', data),
  actualizar: (id, data) => api.put(`/programas/${id}`, data),
  cambiarEstado: (id, estado) => api.patch(`/programas/${id}/estado`, { estado }),
}

// ── Inscripciones ─────────────────────────────────────────
export const inscripcionesService = {
  registrar: (data) => api.post('/inscripciones/registrar', data),
  consultar: (codigo) => api.get(`/inscripciones/consultar/${codigo}`),
  consultarPorDni: (dni, codigo) => api.get(`/inscripciones/consultar/${dni}/${codigo}`),
  listar: (page = 0, size = 10) => api.get(`/inscripciones?page=${page}&size=${size}`),
  buscar: (params) => api.get('/inscripciones', { params }),
  detalle: (id) => api.get(`/inscripciones/${id}`),
  actualizar: (id, data) => api.put(`/inscripciones/${id}`, data),
  actualizarEstado: (id, estado) => api.put(`/inscripciones/${id}/estado?estado=${estado}`),
  anular: (id) => api.put(`/inscripciones/${id}/anular`),
}

// ── Convocatorias ─────────────────────────────────────────
export const convocatoriasService = {
  getActiva: () => api.get('/convocatorias/activa'),
  listarTodas: () => api.get('/convocatorias'),
  crear: (data) => api.post('/convocatorias', data),
  actualizar: (id, data) => api.put(`/convocatorias/${id}`, data),
  cambiarEstado: (id, estado) => api.patch(`/convocatorias/${id}/estado`, { estado }),
}

// ── Dashboard / Usuarios ──────────────────────────────────
export const adminService = {
  getDashboard: () => api.get('/admin/dashboard'),
  listarUsuarios: () => api.get('/admin/usuarios'),
  crearUsuario: (data) => api.post('/admin/usuarios', data),
  actualizarUsuario: (id, data) => api.put(`/admin/usuarios/${id}`, data),
  cambiarEstadoUsuario: (id, estado) => api.patch(`/admin/usuarios/${id}/estado`, { estado }),
}

// ── Reportes ──────────────────────────────────────────────
export const reportesService = {
  estadisticas: () => api.get('/reportes/estadisticas'),
  postulantes: (params) => api.get('/reportes/postulantes', { params }),
  porPrograma: () => api.get('/reportes/por-programa'),
  porFecha: (desde, hasta) => api.get('/reportes/por-fecha', { params: { desde, hasta } }),
  auditoria: (limite = 50) => api.get(`/reportes/auditoria?limite=${limite}`),
  exportExcel: (params) =>
    api.get('/reportes/export/excel', { params, responseType: 'blob' }),
  exportPdf: (params) =>
    api.get('/reportes/export/pdf', { params, responseType: 'blob' }),
}

// Descarga un blob como archivo
export function descargarArchivo(blob, filename) {
  const url = window.URL.createObjectURL(new Blob([blob]))
  const link = document.createElement('a')
  link.href = url
  link.setAttribute('download', filename)
  document.body.appendChild(link)
  link.click()
  link.remove()
  window.URL.revokeObjectURL(url)
}
