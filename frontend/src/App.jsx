import { Routes, Route, Navigate } from 'react-router-dom'

import PublicLayout from './components/layout/PublicLayout'
import HomePage from './pages/public/HomePage'
import ProgramasPage from './pages/public/ProgramasPage'
import InscripcionPage from './pages/public/InscripcionPage'
import ConfirmacionPage from './pages/public/ConfirmacionPage'
import ConsultaPage from './pages/public/ConsultaPage'

import LoginPage from './pages/admin/LoginPage'
import AdminLayout from './components/layout/AdminLayout'
import ProtectedRoute from './routes/ProtectedRoute'
import DashboardPage from './pages/admin/DashboardPage'
import PostulantesPage from './pages/admin/PostulantesPage'
import ProgramasAdminPage from './pages/admin/ProgramasAdminPage'
import ConvocatoriasPage from './pages/admin/ConvocatoriasPage'
import ReportesPage from './pages/admin/ReportesPage'
import UsuariosPage from './pages/admin/UsuariosPage'

export default function App() {
  return (
    <Routes>
      {/* Portal público del postulante */}
      <Route element={<PublicLayout />}>
        <Route path="/" element={<HomePage />} />
        <Route path="/programas" element={<ProgramasPage />} />
        <Route path="/inscripcion" element={<InscripcionPage />} />
        <Route path="/confirmacion" element={<ConfirmacionPage />} />
        <Route path="/consulta" element={<ConsultaPage />} />
      </Route>

      {/* Acceso administrativo */}
      <Route path="/admin/login" element={<LoginPage />} />
      <Route
        path="/admin"
        element={
          <ProtectedRoute>
            <AdminLayout />
          </ProtectedRoute>
        }
      >
        <Route index element={<Navigate to="/admin/dashboard" replace />} />
        <Route path="dashboard" element={<DashboardPage />} />
        <Route path="postulantes" element={<PostulantesPage />} />
        <Route path="programas" element={<ProgramasAdminPage />} />
        <Route path="convocatorias" element={<ConvocatoriasPage />} />
        <Route path="reportes" element={<ReportesPage />} />
        <Route path="usuarios" element={<UsuariosPage />} />
      </Route>

      <Route path="*" element={<Navigate to="/" replace />} />
    </Routes>
  )
}
