import { useState, useEffect } from 'react'
import { Link } from 'react-router-dom'
import { motion, AnimatePresence } from 'framer-motion'
import {
  Monitor, Briefcase, Heart, Calculator, Wrench,
  ArrowRight, Loader2, ChevronDown, Clock, BookOpen,
  CheckCircle, Users, Award, Star,
} from 'lucide-react'
import { programasService } from '../../services/api'

const iconMap = { Monitor, Briefcase, Heart, Calculator, Wrench }

/* ─────────────────────────────────────────────────────────────
   Contenido fijo por programa: niveles, duración, temas
   ───────────────────────────────────────────────────────────── */
const INFO = {
  'Computación e Informática': {
    color: 'from-sky-700 to-blue-900',
    badge: 'bg-sky-100 text-sky-800',
    img: 'https://images.unsplash.com/photo-1517694712202-14dd9538aa97?w=800&q=80',
    duracionTotal: '6 meses',
    salida: 'Técnico en Computación e Informática',
    niveles: [
      {
        nombre: 'Nivel Básico', meses: 2, color: 'bg-sky-50 border-sky-200',
        temas: ['Fundamentos de computación', 'Sistema operativo Windows/Linux', 'Office (Word, Excel, PowerPoint)', 'Navegación e internet seguro'],
        logro: 'Maneja herramientas ofimáticas con fluidez.',
      },
      {
        nombre: 'Nivel Intermedio', meses: 2, color: 'bg-blue-50 border-blue-200',
        temas: ['Programación en Python o JavaScript', 'Bases de datos SQL/NoSQL', 'Redes informáticas básicas', 'Diseño web (HTML, CSS)'],
        logro: 'Desarrolla aplicaciones básicas y administra bases de datos.',
      },
      {
        nombre: 'Nivel Avanzado', meses: 2, color: 'bg-indigo-50 border-indigo-200',
        temas: ['Desarrollo web full stack', 'Programación orientada a objetos', 'Proyectos de software reales', 'Seguridad informática'],
        logro: 'Construye proyectos de software completos listos para el mercado.',
      },
    ],
  },
  'Administración de Empresas': {
    color: 'from-amber-700 to-orange-900',
    badge: 'bg-amber-100 text-amber-800',
    img: 'https://images.unsplash.com/photo-1600880292203-757bb62b4baf?w=800&q=80',
    duracionTotal: '6 meses',
    salida: 'Técnico en Administración de Empresas',
    niveles: [
      {
        nombre: 'Nivel Básico', meses: 2, color: 'bg-amber-50 border-amber-200',
        temas: ['Fundamentos de administración', 'Comunicación empresarial', 'Excel para negocios', 'Atención al cliente'],
        logro: 'Comprende la estructura organizacional y la comunicación efectiva.',
      },
      {
        nombre: 'Nivel Intermedio', meses: 2, color: 'bg-orange-50 border-orange-200',
        temas: ['Marketing y ventas', 'Gestión de recursos humanos', 'Contabilidad básica', 'Logística y cadena de valor'],
        logro: 'Aplica estrategias de marketing y gestiona equipos de trabajo.',
      },
      {
        nombre: 'Nivel Avanzado', meses: 2, color: 'bg-yellow-50 border-yellow-200',
        temas: ['Plan de negocios', 'Finanzas empresariales', 'Gestión de proyectos (PMI)', 'Emprendimiento e innovación'],
        logro: 'Formula y evalúa planes de negocio con enfoque en resultados.',
      },
    ],
  },
  'Enfermería Técnica': {
    color: 'from-rose-700 to-red-900',
    badge: 'bg-rose-100 text-rose-800',
    img: 'https://images.unsplash.com/photo-1584820927498-cfe5211fd8bf?w=800&q=80',
    duracionTotal: '6 meses',
    salida: 'Técnico en Enfermería',
    niveles: [
      {
        nombre: 'Nivel Básico', meses: 2, color: 'bg-rose-50 border-rose-200',
        temas: ['Anatomía y fisiología humana', 'Primeros auxilios', 'Bioseguridad hospitalaria', 'Ética en salud'],
        logro: 'Aplica primeros auxilios y normas de bioseguridad correctamente.',
      },
      {
        nombre: 'Nivel Intermedio', meses: 2, color: 'bg-pink-50 border-pink-200',
        temas: ['Procedimientos de enfermería', 'Administración de medicamentos', 'Cuidados del paciente hospitalizado', 'Nutrición clínica básica'],
        logro: 'Realiza procedimientos de cuidado y administración de fármacos.',
      },
      {
        nombre: 'Nivel Avanzado', meses: 2, color: 'bg-red-50 border-red-200',
        temas: ['Atención en emergencias y UCI', 'Salud comunitaria y preventiva', 'Gestión de historia clínica', 'Prácticas hospitalarias'],
        logro: 'Atiende emergencias y participa en programas de salud comunitaria.',
      },
    ],
  },
  'Contabilidad': {
    color: 'from-emerald-700 to-green-900',
    badge: 'bg-emerald-100 text-emerald-800',
    img: 'https://images.unsplash.com/photo-1554224155-6726b3ff858f?w=800&q=80',
    duracionTotal: '6 meses',
    salida: 'Técnico en Contabilidad',
    niveles: [
      {
        nombre: 'Nivel Básico', meses: 2, color: 'bg-emerald-50 border-emerald-200',
        temas: ['Fundamentos contables', 'Plan de cuentas peruano', 'Matemática financiera', 'Excel contable y financiero'],
        logro: 'Comprende el ciclo contable y registra operaciones básicas.',
      },
      {
        nombre: 'Nivel Intermedio', meses: 2, color: 'bg-green-50 border-green-200',
        temas: ['Contabilidad de costos', 'Declaraciones tributarias (SUNAT)', 'Libros contables electrónicos', 'IGV y renta de trabajo'],
        logro: 'Elabora declaraciones tributarias y lleva libros electrónicos.',
      },
      {
        nombre: 'Nivel Avanzado', meses: 2, color: 'bg-teal-50 border-teal-200',
        temas: ['Estados financieros (NIIF)', 'Auditoría básica', 'Planilla de remuneraciones', 'Software contable (CONCAR/SISCONT)'],
        logro: 'Prepara estados financieros bajo NIIF y usa software contable.',
      },
    ],
  },
  'Mecánica Automotriz': {
    color: 'from-zinc-700 to-gray-900',
    badge: 'bg-zinc-100 text-zinc-800',
    img: 'https://images.unsplash.com/photo-1609692814858-f7cd2f0afa4f?w=800&q=80',
    duracionTotal: '6 meses',
    salida: 'Técnico en Mecánica Automotriz',
    niveles: [
      {
        nombre: 'Nivel Básico', meses: 2, color: 'bg-zinc-50 border-zinc-200',
        temas: ['Fundamentos del motor de combustión', 'Herramientas y medición automotriz', 'Sistema eléctrico básico', 'Seguridad en taller'],
        logro: 'Identifica y usa herramientas de diagnóstico automotriz.',
      },
      {
        nombre: 'Nivel Intermedio', meses: 2, color: 'bg-gray-50 border-gray-200',
        temas: ['Sistemas de frenos y suspensión', 'Transmisión manual y automática', 'Dirección y alineación', 'Mantenimiento preventivo'],
        logro: 'Realiza mantenimiento preventivo completo en vehículos modernos.',
      },
      {
        nombre: 'Nivel Avanzado', meses: 2, color: 'bg-slate-50 border-slate-200',
        temas: ['Diagnóstico electrónico (OBD-II)', 'Sistemas de inyección electrónica', 'Vehículos híbridos y eléctricos', 'Gestión de taller automotriz'],
        logro: 'Diagnostica y repara sistemas electrónicos con scanner profesional.',
      },
    ],
  },
}

export default function ProgramasPage() {
  const [programas, setProgramas] = useState([])
  const [loading, setLoading] = useState(true)
  const [error, setError] = useState(null)
  const [abierto, setAbierto] = useState(null)   // id del card expandido

  useEffect(() => {
    programasService.listarActivos()
      .then(r => setProgramas(r.data))
      .catch(() => setError('No se pudieron cargar los programas. Intente nuevamente.'))
      .finally(() => setLoading(false))
  }, [])

  return (
    <div>
      {/* ── HERO ─────────────────────────────────────────── */}
      <div
        className="relative py-24 text-white overflow-hidden"
        style={{
          backgroundImage: `url(https://images.unsplash.com/photo-1562774053-701939374585?w=1600&q=80)`,
          backgroundSize: 'cover', backgroundPosition: 'center',
        }}
      >
        <div className="absolute inset-0 bg-gradient-to-b from-blue-950/92 via-blue-900/85 to-blue-950/95" />
        <div className="relative max-w-4xl mx-auto px-4 text-center">
          <motion.div initial={{ opacity: 0, y: 24 }} animate={{ opacity: 1, y: 0 }} transition={{ duration: 0.6 }}>
            <div className="inline-flex items-center gap-2 bg-amber-400/20 border border-amber-400/40 text-amber-300 rounded-full px-5 py-2 text-sm font-semibold mb-5">
              <Star className="w-4 h-4" /> Oferta Académica CNA 2026
            </div>
            <h1 className="text-4xl sm:text-5xl font-bold font-montserrat mb-5">
              Programas de Estudio
            </h1>
            <p className="text-blue-200 text-lg max-w-2xl mx-auto leading-relaxed">
              Cinco carreras técnicas con estructura de niveles progresivos.
              Haz clic en cada programa para ver contenido, duración y lo que aprenderás en cada nivel.
            </p>
            <div className="flex flex-wrap justify-center gap-6 mt-8 text-sm">
              {[['6 meses', 'por carrera'], ['3 niveles', 'progresivos'], ['Certificado', 'oficial MINEDU']].map(([v, l]) => (
                <div key={l} className="text-center">
                  <p className="text-2xl font-bold text-amber-400 font-montserrat">{v}</p>
                  <p className="text-blue-300">{l}</p>
                </div>
              ))}
            </div>
          </motion.div>
        </div>
      </div>

      {/* ── CARDS ────────────────────────────────────────── */}
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-16 space-y-8">
        {loading && (
          <div className="flex flex-col items-center py-20 text-blue-700">
            <Loader2 className="w-12 h-12 animate-spin mb-4" />
            <p className="font-medium">Cargando programas...</p>
          </div>
        )}
        {error && (
          <div className="text-center py-16 bg-red-50 rounded-2xl border border-red-200">
            <p className="text-red-600 font-medium">{error}</p>
          </div>
        )}

        {!loading && !error && programas.map((prog, i) => {
          const Icon = iconMap[prog.icono] || Monitor
          const info = INFO[prog.nombre] || {}
          const abiertoCurrent = abierto === prog.id
          const niveles = info.niveles || []

          return (
            <motion.div
              key={prog.id}
              initial={{ opacity: 0, y: 30 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ delay: i * 0.1 }}
              className="bg-white rounded-3xl shadow-md border border-gray-100 overflow-hidden hover:shadow-xl transition-shadow duration-300"
            >
              {/* ── Cabecera del card ─────────────────────── */}
              <div className="grid grid-cols-1 lg:grid-cols-5">

                {/* Imagen */}
                <div className="lg:col-span-2 relative h-64 lg:h-auto overflow-hidden">
                  <img
                    src={info.img || prog.imagen}
                    alt={prog.nombre}
                    className="w-full h-full object-cover"
                  />
                  <div className={`absolute inset-0 bg-gradient-to-r ${info.color || 'from-blue-900 to-blue-700'} opacity-60`} />
                  <div className="absolute inset-0 flex flex-col items-center justify-center p-6 text-white text-center">
                    <div className="w-16 h-16 bg-white/20 backdrop-blur-sm rounded-2xl flex items-center justify-center mb-3 border border-white/30">
                      <Icon className="w-8 h-8 text-white" />
                    </div>
                    <span className="font-bold text-lg font-montserrat drop-shadow">{prog.nombre}</span>
                    <span className="text-white/80 text-sm mt-1 flex items-center gap-1">
                      <Clock className="w-3.5 h-3.5" /> {info.duracionTotal || '6 meses'}
                    </span>
                  </div>
                  <span className="absolute top-4 left-4 bg-green-500 text-white text-xs font-bold px-3 py-1 rounded-full shadow">
                    Disponible
                  </span>
                </div>

                {/* Contenido derecho */}
                <div className="lg:col-span-3 p-6 sm:p-8 flex flex-col justify-between">
                  <div>
                    <div className="flex flex-wrap items-center gap-3 mb-4">
                      <span className={`px-3 py-1 rounded-full text-xs font-bold ${info.badge || 'bg-blue-100 text-blue-800'}`}>
                        {info.salida || prog.nombre}
                      </span>
                      <span className="flex items-center gap-1 text-xs text-gray-400">
                        <Clock className="w-3.5 h-3.5" /> {info.duracionTotal}
                      </span>
                      <span className="flex items-center gap-1 text-xs text-gray-400">
                        <BookOpen className="w-3.5 h-3.5" /> 3 niveles
                      </span>
                    </div>

                    <h2 className="text-xl font-bold text-blue-950 font-poppins mb-2">{prog.nombre}</h2>
                    <p className="text-gray-500 text-sm leading-relaxed mb-4">{prog.descripcion}</p>

                    {/* Vista rápida de niveles */}
                    <div className="flex gap-2 flex-wrap mb-5">
                      {['Básico', 'Intermedio', 'Avanzado'].map((n, idx) => (
                        <span key={n} className="flex items-center gap-1 text-xs font-semibold px-3 py-1.5 rounded-lg bg-blue-50 text-blue-700 border border-blue-100">
                          <span className="w-4 h-4 rounded-full bg-blue-700 text-white text-center leading-4 text-xs flex-shrink-0 flex items-center justify-center font-bold">
                            {idx + 1}
                          </span>
                          {n}
                        </span>
                      ))}
                    </div>
                  </div>

                  {/* Botones */}
                  <div className="flex flex-wrap gap-3">
                    <Link
                      to={`/inscripcion?programa=${prog.id}`}
                      className="flex items-center gap-2 px-6 py-3 bg-blue-700 text-white rounded-xl font-bold text-sm hover:bg-blue-600 transition-all shadow-md hover:shadow-blue-700/30 hover:scale-105"
                    >
                      Inscribirme ahora <ArrowRight className="w-4 h-4" />
                    </Link>
                    <button
                      onClick={() => setAbierto(abiertoCurrent ? null : prog.id)}
                      className="flex items-center gap-2 px-6 py-3 border border-blue-200 text-blue-700 rounded-xl font-semibold text-sm hover:bg-blue-50 transition-all"
                    >
                      {abiertoCurrent ? 'Ocultar detalles' : 'Más información'}
                      <ChevronDown className={`w-4 h-4 transition-transform ${abiertoCurrent ? 'rotate-180' : ''}`} />
                    </button>
                  </div>
                </div>
              </div>

              {/* ── Detalle expandible: Niveles ───────────── */}
              <AnimatePresence>
                {abiertoCurrent && (
                  <motion.div
                    initial={{ height: 0, opacity: 0 }}
                    animate={{ height: 'auto', opacity: 1 }}
                    exit={{ height: 0, opacity: 0 }}
                    transition={{ duration: 0.35, ease: 'easeInOut' }}
                    className="overflow-hidden"
                  >
                    <div className="border-t border-gray-100 bg-gray-50/60 px-6 sm:px-8 py-8">

                      {/* Título sección */}
                      <div className="flex items-center gap-3 mb-6">
                        <div className="w-8 h-8 bg-blue-700 rounded-lg flex items-center justify-center">
                          <BookOpen className="w-4 h-4 text-white" />
                        </div>
                        <h3 className="font-bold text-blue-950 text-lg font-poppins">
                          Estructura del programa por niveles
                        </h3>
                      </div>

                      {/* Línea de tiempo de niveles */}
                      <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
                        {niveles.map((nivel, idx) => (
                          <motion.div
                            key={nivel.nombre}
                            initial={{ opacity: 0, y: 20 }}
                            animate={{ opacity: 1, y: 0 }}
                            transition={{ delay: idx * 0.12 }}
                            className={`rounded-2xl border-2 ${nivel.color} p-5`}
                          >
                            {/* Encabezado nivel */}
                            <div className="flex items-center gap-3 mb-4">
                              <div className="w-9 h-9 rounded-full bg-blue-700 text-white flex items-center justify-center font-bold text-sm flex-shrink-0">
                                {idx + 1}
                              </div>
                              <div>
                                <p className="font-bold text-blue-950 font-poppins text-sm">{nivel.nombre}</p>
                                <p className="text-gray-400 text-xs flex items-center gap-1">
                                  <Clock className="w-3 h-3" /> {nivel.meses} meses
                                </p>
                              </div>
                            </div>

                            {/* Temas */}
                            <ul className="space-y-2 mb-4">
                              {nivel.temas.map((t) => (
                                <li key={t} className="flex items-start gap-2 text-xs text-gray-600">
                                  <CheckCircle className="w-3.5 h-3.5 text-green-500 flex-shrink-0 mt-0.5" />
                                  {t}
                                </li>
                              ))}
                            </ul>

                            {/* Logro */}
                            <div className="mt-3 pt-3 border-t border-gray-200">
                              <p className="text-xs font-semibold text-blue-700 flex items-start gap-1.5">
                                <Award className="w-3.5 h-3.5 flex-shrink-0 mt-0.5 text-amber-500" />
                                {nivel.logro}
                              </p>
                            </div>
                          </motion.div>
                        ))}
                      </div>

                      {/* Flecha progresión */}
                      <div className="hidden md:flex items-center justify-center gap-2 mt-4 text-xs text-gray-400">
                        <span className="px-3 py-1 bg-blue-50 rounded-full border border-blue-100 text-blue-600 font-semibold">Básico</span>
                        <ArrowRight className="w-4 h-4 text-blue-300" />
                        <span className="px-3 py-1 bg-blue-50 rounded-full border border-blue-100 text-blue-600 font-semibold">Intermedio</span>
                        <ArrowRight className="w-4 h-4 text-blue-300" />
                        <span className="px-3 py-1 bg-blue-50 rounded-full border border-blue-100 text-blue-600 font-semibold">Avanzado</span>
                        <ArrowRight className="w-4 h-4 text-amber-400" />
                        <span className="px-3 py-1 bg-amber-50 rounded-full border border-amber-200 text-amber-700 font-bold flex items-center gap-1">
                          <Award className="w-3.5 h-3.5" /> Certificado MINEDU
                        </span>
                      </div>

                      {/* Perfil de egresado y CTA */}
                      <div className="mt-6 flex flex-col sm:flex-row items-start sm:items-center justify-between gap-4 p-5 bg-blue-700 rounded-2xl text-white">
                        <div className="flex items-center gap-3">
                          <Users className="w-8 h-8 text-amber-400 flex-shrink-0" />
                          <div>
                            <p className="font-bold text-sm">Al concluir serás:</p>
                            <p className="text-blue-100 text-sm">{info.salida}</p>
                            <p className="text-blue-200 text-xs mt-0.5">Certificado reconocido por el Ministerio de Educación del Perú</p>
                          </div>
                        </div>
                        <Link
                          to={`/inscripcion?programa=${prog.id}`}
                          className="flex-shrink-0 flex items-center gap-2 px-6 py-3 bg-amber-400 text-blue-950 rounded-xl font-bold text-sm hover:bg-amber-300 transition-all hover:scale-105 shadow-lg"
                        >
                          Inscribirme ahora <ArrowRight className="w-4 h-4" />
                        </Link>
                      </div>
                    </div>
                  </motion.div>
                )}
              </AnimatePresence>
            </motion.div>
          )
        })}
      </div>
    </div>
  )
}
