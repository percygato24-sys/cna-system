import { useState, Component } from 'react'
import { Outlet } from 'react-router-dom'
import AdminSidebar from '../admin/AdminSidebar'
import AdminNavbar from '../admin/AdminNavbar'
import { AlertTriangle, RefreshCw } from 'lucide-react'

class PageErrorBoundary extends Component {
  constructor(props) { super(props); this.state = { error: null } }
  static getDerivedStateFromError(error) { return { error } }
  render() {
    if (this.state.error) {
      return (
        <div className="flex flex-col items-center justify-center h-80 gap-4 text-center">
          <AlertTriangle className="w-14 h-14 text-amber-400" />
          <h2 className="text-xl font-semibold text-gray-700">Algo salió mal en esta página</h2>
          <p className="text-gray-500 text-sm max-w-md">
            {this.state.error.message || 'Error inesperado. Verifica que el servidor esté activo.'}
          </p>
          <button
            onClick={() => this.setState({ error: null })}
            className="flex items-center gap-2 px-4 py-2 bg-blue-700 text-white rounded-xl text-sm hover:bg-blue-800 transition"
          >
            <RefreshCw className="w-4 h-4" /> Reintentar
          </button>
        </div>
      )
    }
    return this.props.children
  }
}

export default function AdminLayout() {
  const [sidebarOpen, setSidebarOpen] = useState(false)

  return (
    <div className="min-h-screen bg-gray-50 flex">
      <AdminSidebar open={sidebarOpen} onClose={() => setSidebarOpen(false)} />
      <div className="flex-1 flex flex-col lg:ml-64 min-w-0">
        <AdminNavbar onMenuClick={() => setSidebarOpen(true)} />
        <main className="flex-1 p-4 sm:p-6 overflow-auto">
          <PageErrorBoundary>
            <Outlet />
          </PageErrorBoundary>
        </main>
      </div>
    </div>
  )
}
