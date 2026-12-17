import { Link } from 'react-router-dom'
import { GraduationCap, MapPin, Phone, Mail, Globe, MessageCircle, Video, Lock } from 'lucide-react'

export default function PublicFooter() {
  return (
    <footer className="bg-blue-950 text-blue-200">
      <div className="max-w-7xl mx-auto px-4 py-12 grid grid-cols-1 md:grid-cols-4 gap-8">
        {/* Brand */}
        <div className="md:col-span-1">
          <div className="flex items-center gap-3 mb-4">
            <div className="w-10 h-10 bg-amber-400 rounded-xl flex items-center justify-center">
              <GraduationCap className="w-6 h-6 text-blue-950" />
            </div>
            <div>
              <p className="text-white font-bold text-sm font-montserrat">IEST «AACD»</p>
              <p className="text-blue-400 text-xs">CNA</p>
            </div>
          </div>
          <p className="text-sm text-blue-300 leading-relaxed">
            Instituto de Educación Superior Tecnológico Público «Andrés Avelino Cáceres Dorregaray». 
            Formando profesionales técnicos de excelencia.
          </p>
          <div className="flex gap-3 mt-4">
            <a href="#" className="w-8 h-8 bg-blue-800 rounded-lg flex items-center justify-center hover:bg-blue-600 transition-colors">
              <MessageCircle className="w-4 h-4" />
            </a>
            <a href="#" className="w-8 h-8 bg-blue-800 rounded-lg flex items-center justify-center hover:bg-red-600 transition-colors">
              <Video className="w-4 h-4" />
            </a>
            <a href="#" className="w-8 h-8 bg-blue-800 rounded-lg flex items-center justify-center hover:bg-blue-500 transition-colors">
              <Globe className="w-4 h-4" />
            </a>
          </div>
        </div>

        {/* Links */}
        <div>
          <h4 className="text-white font-semibold mb-4 font-poppins">Accesos Rápidos</h4>
          <ul className="space-y-2 text-sm">
            {[
              { to: '/', label: 'Inicio' },
              { to: '/programas', label: 'Programas de Estudio' },
              { to: '/inscripcion', label: 'Formulario de Inscripción' },
              { to: '/consulta', label: 'Consultar Inscripción' },
            ].map((l) => (
              <li key={l.to}>
                <Link to={l.to} className="hover:text-amber-400 transition-colors">{l.label}</Link>
              </li>
            ))}
            <li className="pt-2 border-t border-blue-800 mt-2">
              <Link
                to="/admin/login"
                className="flex items-center gap-2 text-blue-500 hover:text-amber-400 transition-colors"
              >
                <Lock className="w-3.5 h-3.5" />
                Panel Administrativo
              </Link>
            </li>
          </ul>
        </div>

        {/* Programs */}
        <div>
          <h4 className="text-white font-semibold mb-4 font-poppins">Programas CNA</h4>
          <ul className="space-y-2 text-sm">
            {[
              'Computación e Informática',
              'Administración de Empresas',
              'Enfermería Técnica',
              'Contabilidad',
              'Mecánica Automotriz',
            ].map((p) => (
              <li key={p} className="text-blue-300 hover:text-amber-400 transition-colors cursor-pointer">{p}</li>
            ))}
          </ul>
        </div>

        {/* Contact */}
        <div>
          <h4 className="text-white font-semibold mb-4 font-poppins">Contacto</h4>
          <ul className="space-y-3 text-sm">
            <li className="flex items-start gap-2">
              <MapPin className="w-4 h-4 mt-0.5 text-amber-400 flex-shrink-0" />
              <span>Av. Principal s/n, Huancayo, Junín, Perú</span>
            </li>
            <li className="flex items-center gap-2">
              <Phone className="w-4 h-4 text-amber-400 flex-shrink-0" />
              <span>(064) 123-456</span>
            </li>
            <li className="flex items-center gap-2">
              <Mail className="w-4 h-4 text-amber-400 flex-shrink-0" />
              <span>cna@iestp-aac.edu.pe</span>
            </li>
          </ul>
        </div>
      </div>

      <div className="border-t border-blue-800 py-4">
        <div className="max-w-7xl mx-auto px-4 flex flex-col sm:flex-row justify-between items-center gap-2 text-xs text-blue-400">
          <p>© 2024 IEST «Andrés Avelino Cáceres Dorregaray» — CNA. Todos los derechos reservados.</p>
          <p>Sistema desarrollado con ❤️ para la educación peruana</p>
        </div>
      </div>
    </footer>
  )
}
