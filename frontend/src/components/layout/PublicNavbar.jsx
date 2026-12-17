import { useState } from 'react'
import { Link, useLocation } from 'react-router-dom'
import { Menu, X, Lock } from 'lucide-react'
import { motion, AnimatePresence } from 'framer-motion'

const links = [
  { to: '/', label: 'Inicio' },
  { to: '/programas', label: 'Programas' },
  { to: '/inscripcion', label: 'Inscripción' },
  { to: '/consulta', label: 'Consultar Inscripción' },
]

export default function PublicNavbar() {
  const [open, setOpen] = useState(false)
  const { pathname } = useLocation()

  return (
    <nav className="bg-blue-950 shadow-lg sticky top-0 z-50">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        <div className="flex items-center justify-between h-20">

          {/* Logo institucional real */}
          <Link to="/" className="flex items-center gap-3 group flex-shrink-0">
            <img
              src="/logo-iest.png"
              alt="Logo IEST Andrés Avelino Cáceres Dorregaray"
              className="h-14 w-14 object-contain group-hover:scale-105 transition-transform drop-shadow-lg"
            />
            <div className="hidden sm:block">
              <p className="text-white font-bold text-sm leading-tight font-montserrat">
                IEST «Andrés Avelino Cáceres Dorregaray»
              </p>
              <p className="text-amber-400 text-xs font-semibold leading-tight">
                Valle Grande — Huancayo, Junín
              </p>
              <p className="text-blue-300 text-xs leading-tight">
                Centro de Nivelación Académica
              </p>
            </div>
          </Link>

          {/* Desktop links */}
          <div className="hidden md:flex items-center gap-1">
            {links.map((l) => (
              <Link
                key={l.to}
                to={l.to}
                className={`px-4 py-2 rounded-lg text-sm font-medium transition-all duration-200 ${
                  pathname === l.to
                    ? 'bg-blue-700 text-white'
                    : 'text-blue-200 hover:bg-blue-800 hover:text-white'
                }`}
              >
                {l.label}
              </Link>
            ))}

            <Link
              to="/inscripcion"
              className="ml-2 px-5 py-2 bg-amber-400 text-blue-950 rounded-lg font-bold text-sm hover:bg-amber-300 transition-all shadow-lg hover:shadow-amber-400/30 hover:scale-105"
            >
              INSCRÍBETE AHORA
            </Link>

            <Link
              to="/admin/login"
              title="Acceso al Panel Administrativo"
              className="ml-2 flex items-center gap-1.5 px-3 py-2 border border-blue-700 text-blue-300 rounded-lg text-xs font-semibold hover:bg-blue-800 hover:text-white hover:border-blue-500 transition-all group"
            >
              <Lock className="w-3.5 h-3.5 group-hover:text-amber-400 transition-colors" />
              <span>Admin</span>
            </Link>
          </div>

          {/* Mobile toggle */}
          <button
            onClick={() => setOpen(!open)}
            className="md:hidden text-white p-2 rounded-lg hover:bg-blue-800"
          >
            {open ? <X className="w-6 h-6" /> : <Menu className="w-6 h-6" />}
          </button>
        </div>
      </div>

      {/* Mobile menu */}
      <AnimatePresence>
        {open && (
          <motion.div
            initial={{ height: 0, opacity: 0 }}
            animate={{ height: 'auto', opacity: 1 }}
            exit={{ height: 0, opacity: 0 }}
            className="md:hidden bg-blue-900 overflow-hidden"
          >
            <div className="px-4 py-3 space-y-1">
              {links.map((l) => (
                <Link
                  key={l.to}
                  to={l.to}
                  onClick={() => setOpen(false)}
                  className="block px-4 py-2 text-blue-200 hover:text-white hover:bg-blue-800 rounded-lg text-sm font-medium"
                >
                  {l.label}
                </Link>
              ))}
              <Link
                to="/inscripcion"
                onClick={() => setOpen(false)}
                className="block mt-2 px-4 py-2 bg-amber-400 text-blue-950 rounded-lg font-bold text-sm text-center"
              >
                INSCRÍBETE AHORA
              </Link>
              <Link
                to="/admin/login"
                onClick={() => setOpen(false)}
                className="flex items-center justify-center gap-2 mt-1 px-4 py-2 border border-blue-700 text-blue-300 rounded-lg text-sm font-semibold hover:bg-blue-800"
              >
                <Lock className="w-4 h-4" />
                Panel Administrativo
              </Link>
            </div>
          </motion.div>
        )}
      </AnimatePresence>
    </nav>
  )
}
