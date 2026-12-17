import { Link, useLocation } from 'react-router-dom'
import { motion } from 'framer-motion'
import {
  LayoutDashboard, Users, BookOpen, Calendar, FileBarChart,
  UserCog, X, ChevronRight, GraduationCap
} from 'lucide-react'

const navItems = [
  { to: '/admin/dashboard', icon: LayoutDashboard, label: 'Dashboard' },
  { to: '/admin/postulantes', icon: Users, label: 'Postulantes' },
  { to: '/admin/programas', icon: BookOpen, label: 'Programas' },
  { to: '/admin/convocatorias', icon: Calendar, label: 'Convocatorias' },
  { to: '/admin/reportes', icon: FileBarChart, label: 'Reportes' },
  { to: '/admin/usuarios', icon: UserCog, label: 'Usuarios' },
]

export default function AdminSidebar({ open, onClose }) {
  const { pathname } = useLocation()

  return (
    <>
      {/* Mobile overlay */}
      {open && (
        <div
          className="fixed inset-0 bg-black/50 z-30 lg:hidden"
          onClick={onClose}
        />
      )}

      {/* Sidebar */}
      <aside
        className={`fixed left-0 top-0 h-full w-64 bg-blue-950 text-white flex flex-col z-40 transition-transform duration-300 ease-in-out
          ${open ? 'translate-x-0' : '-translate-x-full lg:translate-x-0'}`}
      >
        {/* Logo */}
        <div className="flex items-center justify-between px-4 py-4 border-b border-blue-800">
          <div className="flex items-center gap-3">
            <img src="/logo-iest.png" alt="Logo IEST" className="h-12 w-12 object-contain flex-shrink-0 drop-shadow-lg" />
            <div>
              <p className="font-bold text-xs font-montserrat text-white leading-tight">IEST «AACD»</p>
              <p className="text-amber-400 text-xs font-semibold leading-tight">Valle Grande</p>
              <p className="text-blue-400 text-xs leading-tight">Panel Administrativo</p>
            </div>
          </div>
          <button onClick={onClose} className="lg:hidden text-blue-400 hover:text-white">
            <X className="w-5 h-5" />
          </button>
        </div>

        {/* Nav */}
        <nav className="flex-1 px-4 py-6 space-y-1 overflow-y-auto">
          {navItems.map((item) => {
            const active = pathname.startsWith(item.to)
            return (
              <Link
                key={item.to}
                to={item.to}
                onClick={onClose}
                className={`flex items-center gap-3 px-4 py-2.5 rounded-xl text-sm font-medium transition-all group ${
                  active
                    ? 'bg-blue-700 text-white shadow-lg'
                    : 'text-blue-300 hover:bg-blue-800 hover:text-white'
                }`}
              >
                <item.icon className={`w-5 h-5 flex-shrink-0 ${active ? 'text-amber-400' : 'group-hover:text-amber-400'}`} />
                {item.label}
                {active && <ChevronRight className="ml-auto w-4 h-4 text-amber-400" />}
              </Link>
            )
          })}
        </nav>

        {/* Footer */}
        <div className="p-4 border-t border-blue-800">
          <Link
            to="/"
            className="flex items-center gap-2 text-blue-400 hover:text-white text-sm transition-colors"
            target="_blank"
          >
            <GraduationCap className="w-4 h-4" />
            Ver Portal Público
          </Link>
        </div>
      </aside>
    </>
  )
}
