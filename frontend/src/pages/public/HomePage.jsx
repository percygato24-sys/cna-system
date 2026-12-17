import { Link } from 'react-router-dom'
import { motion } from 'framer-motion'
import { 
  ArrowRight, CheckCircle, BookOpen, Users, Award, Clock,
  ChevronDown, Star, Shield, Zap, GraduationCap, Phone
} from 'lucide-react'

const fadeUp = { hidden: { opacity: 0, y: 30 }, show: { opacity: 1, y: 0 } }

const benefits = [
  { icon: BookOpen, title: 'Docentes Especializados', desc: 'Profesores con experiencia en el sector productivo y académico de alto nivel.' },
  { icon: Award, title: 'Certificación Oficial', desc: 'Certificado emitido por el IEST reconocido por el Ministerio de Educación.' },
  { icon: Users, title: 'Clases Personalizadas', desc: 'Grupos reducidos para garantizar una atención individualizada a cada estudiante.' },
  { icon: Zap, title: 'Metodología Moderna', desc: 'Aprende con tecnología educativa de vanguardia y métodos activos de enseñanza.' },
  { icon: Shield, title: 'Seguridad y Confianza', desc: 'Institución con más de 30 años formando profesionales técnicos en Junín.' },
  { icon: Clock, title: 'Horarios Flexibles', desc: 'Turnos mañana, tarde y noche adaptados a tu disponibilidad de tiempo.' },
]

const steps = [
  { n: '01', title: 'Consulta tu DNI', desc: 'Ingresa tu número de DNI para verificar tu identidad automáticamente con RENIEC.' },
  { n: '02', title: 'Elige tu Programa', desc: 'Selecciona la carrera técnica que más se adapte a tus metas profesionales.' },
  { n: '03', title: 'Completa tus Datos', desc: 'Ingresa tu información de contacto y colegio de procedencia.' },
  { n: '04', title: 'Confirma tu Inscripción', desc: 'Recibe tu código único de inscripción y comprobante oficial.' },
]

const faqs = [
  { q: '¿Cuánto dura el Centro de Nivelación Académica?', a: 'El CNA tiene una duración de 3 meses, diseñado para prepararte antes del inicio del semestre regular.' },
  { q: '¿Es gratuita la inscripción al CNA?', a: 'Consulta con la oficina de admisión del instituto para conocer los costos actualizados del programa.' },
  { q: '¿Puedo inscribirme en más de un programa?', a: 'Solo puedes inscribirte en un programa por convocatoria. Elige el que mejor se adapte a tus intereses.' },
  { q: '¿Qué necesito para inscribirme?', a: 'Solo necesitas tu DNI vigente. El sistema consulta automáticamente tus datos en RENIEC.' },
  { q: '¿Cómo consulto el estado de mi inscripción?', a: 'Usa la sección "Consultar Inscripción" con tu DNI y el código que recibiste al registrarte.' },
]

export default function HomePage() {
  return (
    <div>
      {/* ── HERO ─────────────────────────────────────────── */}
      <section
        className="relative min-h-[92vh] flex items-center bg-blue-950 overflow-hidden"
        style={{
          backgroundImage: `url(https://images.unsplash.com/photo-1562774053-701939374585?w=1800&q=80)`,
          backgroundSize: 'cover',
          backgroundPosition: 'center top',
        }}
      >
        {/* Overlay degradado institucional */}
        <div className="absolute inset-0 bg-gradient-to-r from-blue-950/97 via-blue-950/85 to-blue-900/50" />
        {/* Patrón decorativo sutil */}
        <div className="absolute inset-0 opacity-5"
          style={{ backgroundImage: 'radial-gradient(circle at 20% 50%, #f59e0b 0%, transparent 40%), radial-gradient(circle at 80% 20%, #3b82f6 0%, transparent 40%)' }} />

        <div className="relative max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-16 w-full">
          <div className="grid grid-cols-1 lg:grid-cols-2 gap-12 items-center">

            {/* Columna izquierda: texto */}
            <motion.div
              initial="hidden"
              animate="show"
              variants={{ show: { transition: { staggerChildren: 0.15 } } }}
            >
              {/* Encabezado institucional con logo */}
              <motion.div variants={fadeUp} className="flex items-center gap-4 mb-8 p-4 bg-white/5 border border-white/10 rounded-2xl backdrop-blur-sm">
                <img
                  src="/logo-iest.png"
                  alt="Logo IEST AACD"
                  className="h-20 w-20 object-contain drop-shadow-2xl flex-shrink-0"
                />
                <div>
                  <p className="text-amber-400 text-xs font-bold tracking-widest uppercase">Instituto de Educación Superior</p>
                  <p className="text-white font-bold text-base leading-tight font-montserrat">
                    «Andrés Avelino Cáceres Dorregaray»
                  </p>
                  <p className="text-blue-300 text-sm font-medium">Valle Grande — Huancayo, Junín</p>
                </div>
              </motion.div>

              <motion.div variants={fadeUp} className="inline-flex items-center gap-2 bg-amber-400/20 border border-amber-400/40 text-amber-300 rounded-full px-4 py-2 text-sm font-medium mb-6">
                <Star className="w-4 h-4" />
                Convocatoria 2026 Abierta
              </motion.div>

              <motion.h1 variants={fadeUp} className="text-4xl sm:text-5xl lg:text-6xl font-bold text-white leading-tight font-montserrat">
                PREPÁRATE HOY,{' '}
                <span className="text-amber-400">CONSTRUYE</span>{' '}
                TU FUTURO
              </motion.h1>

              <motion.p variants={fadeUp} className="mt-6 text-lg text-blue-200 leading-relaxed max-w-xl">
                El Centro de Nivelación Académica del IEST «Andrés Avelino Cáceres Dorregaray»
                te brinda las bases sólidas que necesitas para triunfar en tu carrera técnica.
              </motion.p>

              <motion.div variants={fadeUp} className="flex flex-wrap gap-4 mt-8">
                <Link
                  to="/inscripcion"
                  className="inline-flex items-center gap-2 px-8 py-4 bg-amber-400 text-blue-950 font-bold rounded-xl hover:bg-amber-300 transition-all shadow-xl hover:shadow-amber-400/30 hover:scale-105 text-lg"
                >
                  Inscríbete Ahora
                  <ArrowRight className="w-5 h-5" />
                </Link>
                <Link
                  to="/programas"
                  className="inline-flex items-center gap-2 px-8 py-4 bg-white/10 text-white font-semibold rounded-xl hover:bg-white/20 transition-all border border-white/20 backdrop-blur-sm text-lg"
                >
                  Ver Programas
                </Link>
              </motion.div>

              <motion.div variants={fadeUp} className="mt-10 flex flex-wrap gap-6">
                {[['500+', 'Egresados'], ['5', 'Programas'], ['30+', 'Años de experiencia']].map(([num, label]) => (
                  <div key={label} className="text-center">
                    <p className="text-3xl font-bold text-amber-400 font-montserrat">{num}</p>
                    <p className="text-blue-300 text-sm">{label}</p>
                  </div>
                ))}
              </motion.div>
            </motion.div>

            {/* Columna derecha: foto de campus + tarjetas flotantes */}
            <motion.div
              initial={{ opacity: 0, x: 40 }}
              animate={{ opacity: 1, x: 0 }}
              transition={{ delay: 0.4, duration: 0.7 }}
              className="hidden lg:block relative"
            >
              <div className="relative rounded-3xl overflow-hidden shadow-2xl border border-white/10">
                <img
                  src="https://images.unsplash.com/photo-1541339907198-e08756dedf3f?w=800&q=80"
                  alt="Campus universitario"
                  className="w-full h-[500px] object-cover"
                />
                <div className="absolute inset-0 bg-gradient-to-t from-blue-950/60 to-transparent" />
              </div>

              {/* Tarjeta flotante — logo en esquina */}
              <motion.div
                initial={{ opacity: 0, y: 20 }} animate={{ opacity: 1, y: 0 }} transition={{ delay: 0.8 }}
                className="absolute -bottom-6 -left-6 bg-white rounded-2xl p-4 shadow-2xl flex items-center gap-3 w-56"
              >
                <img src="/logo-iest.png" alt="Logo IEST" className="h-12 w-12 object-contain flex-shrink-0" />
                <div>
                  <p className="text-blue-950 font-bold text-sm leading-tight">IEST «AACD»</p>
                  <p className="text-gray-500 text-xs">Valle Grande, Huancayo</p>
                  <p className="text-amber-500 text-xs font-semibold">✓ Inscripciones abiertas</p>
                </div>
              </motion.div>

              {/* Tarjeta flotante — RENIEC */}
              <motion.div
                initial={{ opacity: 0, y: -20 }} animate={{ opacity: 1, y: 0 }} transition={{ delay: 1 }}
                className="absolute -top-4 -right-4 bg-blue-700 text-white rounded-2xl px-4 py-3 shadow-xl"
              >
                <p className="text-xs font-bold text-amber-300 uppercase tracking-wider">Verificación</p>
                <p className="text-sm font-semibold">Integrado con RENIEC</p>
                <p className="text-blue-200 text-xs">Consulta automática de DNI</p>
              </motion.div>
            </motion.div>
          </div>
        </div>

        <a href="#beneficios" className="absolute bottom-8 left-1/2 -translate-x-1/2 text-white/60 hover:text-white animate-bounce">
          <ChevronDown className="w-8 h-8" />
        </a>
      </section>

      {/* ── BENEFICIOS ───────────────────────────────────── */}
      <section id="beneficios" className="py-20 bg-white">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <motion.div
            initial={{ opacity: 0, y: 20 }}
            whileInView={{ opacity: 1, y: 0 }}
            viewport={{ once: true }}
            className="text-center mb-14"
          >
            <span className="text-amber-500 font-semibold text-sm uppercase tracking-widest">¿Por qué elegirnos?</span>
            <h2 className="mt-2 text-3xl sm:text-4xl font-bold text-blue-950 font-poppins">Ventajas del CNA</h2>
            <p className="mt-4 text-gray-500 max-w-2xl mx-auto">
              Formamos técnicos competentes con valores, habilidades prácticas y conocimientos teóricos actualizados.
            </p>
          </motion.div>

          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-6">
            {benefits.map((b, i) => (
              <motion.div
                key={b.title}
                initial={{ opacity: 0, y: 30 }}
                whileInView={{ opacity: 1, y: 0 }}
                viewport={{ once: true }}
                transition={{ delay: i * 0.1 }}
                className="p-6 rounded-2xl border border-gray-100 hover:border-blue-200 hover:shadow-lg transition-all group bg-white"
              >
                <div className="w-12 h-12 bg-blue-50 group-hover:bg-blue-100 rounded-xl flex items-center justify-center mb-4 transition-colors">
                  <b.icon className="w-6 h-6 text-blue-700" />
                </div>
                <h3 className="font-bold text-blue-950 font-poppins mb-2">{b.title}</h3>
                <p className="text-gray-500 text-sm leading-relaxed">{b.desc}</p>
              </motion.div>
            ))}
          </div>
        </div>
      </section>

      {/* ── PROGRAMAS PREVIEW ────────────────────────────── */}
      <section className="py-20 bg-blue-50">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <motion.div
            initial={{ opacity: 0, y: 20 }}
            whileInView={{ opacity: 1, y: 0 }}
            viewport={{ once: true }}
            className="text-center mb-14"
          >
            <span className="text-amber-500 font-semibold text-sm uppercase tracking-widest">Oferta académica</span>
            <h2 className="mt-2 text-3xl sm:text-4xl font-bold text-blue-950 font-poppins">Programas de Estudio</h2>
            <p className="mt-4 text-gray-500 max-w-2xl mx-auto">
              Elige el programa que transformará tu futuro profesional.
            </p>
          </motion.div>

          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-6 mb-10">
            {[
              { title: 'Computación e Informática', img: 'https://images.unsplash.com/photo-1517694712202-14dd9538aa97?w=400&q=80', tag: 'Tecnología' },
              { title: 'Administración de Empresas', img: 'https://images.unsplash.com/photo-1507003211169-0a1dd7228f2d?w=400&q=80', tag: 'Gestión' },
              { title: 'Enfermería Técnica', img: 'https://images.unsplash.com/photo-1584820927498-cfe5211fd8bf?w=400&q=80', tag: 'Salud' },
              { title: 'Contabilidad', img: 'https://images.unsplash.com/photo-1554224155-6726b3ff858f?w=400&q=80', tag: 'Finanzas' },
              { title: 'Mecánica Automotriz', img: 'https://images.unsplash.com/photo-1609692814858-f7cd2f0afa4f?w=400&q=80', tag: 'Automotriz' },
            ].map((p, i) => (
              <motion.div
                key={p.title}
                initial={{ opacity: 0, scale: 0.95 }}
                whileInView={{ opacity: 1, scale: 1 }}
                viewport={{ once: true }}
                transition={{ delay: i * 0.08 }}
                className="group bg-white rounded-2xl overflow-hidden shadow-sm hover:shadow-xl transition-all duration-300"
              >
                <div className="relative h-48 overflow-hidden">
                  <img
                    src={p.img}
                    alt={p.title}
                    className="w-full h-full object-cover group-hover:scale-105 transition-transform duration-500"
                  />
                  <div className="absolute inset-0 bg-gradient-to-t from-blue-950/60 to-transparent" />
                  <span className="absolute top-3 right-3 bg-amber-400 text-blue-950 text-xs font-bold px-3 py-1 rounded-full">{p.tag}</span>
                </div>
                <div className="p-5">
                  <h3 className="font-bold text-blue-950 font-poppins mb-3">{p.title}</h3>
                  <Link
                    to="/inscripcion"
                    className="inline-flex items-center gap-1 text-blue-700 font-semibold text-sm hover:text-blue-500 transition-colors"
                  >
                    Inscribirme <ArrowRight className="w-4 h-4" />
                  </Link>
                </div>
              </motion.div>
            ))}
          </div>

          <div className="text-center">
            <Link
              to="/programas"
              className="inline-flex items-center gap-2 px-8 py-3 bg-blue-700 text-white rounded-xl font-semibold hover:bg-blue-600 transition-all"
            >
              Ver todos los programas <ArrowRight className="w-5 h-5" />
            </Link>
          </div>
        </div>
      </section>

      {/* ── PASOS ────────────────────────────────────────── */}
      <section className="py-20 bg-blue-950">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <motion.div
            initial={{ opacity: 0, y: 20 }}
            whileInView={{ opacity: 1, y: 0 }}
            viewport={{ once: true }}
            className="text-center mb-14"
          >
            <span className="text-amber-400 font-semibold text-sm uppercase tracking-widest">Proceso de inscripción</span>
            <h2 className="mt-2 text-3xl sm:text-4xl font-bold text-white font-poppins">¿Cómo inscribirme?</h2>
            <p className="mt-4 text-blue-300 max-w-xl mx-auto">En cuatro simples pasos ya formas parte del CNA.</p>
          </motion.div>

          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-6">
            {steps.map((s, i) => (
              <motion.div
                key={s.n}
                initial={{ opacity: 0, y: 30 }}
                whileInView={{ opacity: 1, y: 0 }}
                viewport={{ once: true }}
                transition={{ delay: i * 0.15 }}
                className="relative bg-blue-900/50 border border-blue-800 rounded-2xl p-6 text-center hover:border-amber-400/50 transition-colors"
              >
                {i < steps.length - 1 && (
                  <div className="hidden lg:block absolute top-10 -right-3 w-6 h-0.5 bg-amber-400/40" />
                )}
                <div className="w-14 h-14 bg-amber-400/20 border-2 border-amber-400/50 rounded-full flex items-center justify-center mx-auto mb-4">
                  <span className="text-amber-400 font-bold text-lg font-montserrat">{s.n}</span>
                </div>
                <h3 className="text-white font-semibold font-poppins mb-2">{s.title}</h3>
                <p className="text-blue-300 text-sm leading-relaxed">{s.desc}</p>
              </motion.div>
            ))}
          </div>

          <div className="text-center mt-12">
            <Link
              to="/inscripcion"
              className="inline-flex items-center gap-2 px-10 py-4 bg-amber-400 text-blue-950 font-bold rounded-xl hover:bg-amber-300 transition-all text-lg shadow-xl hover:shadow-amber-400/30"
            >
              Comenzar ahora <ArrowRight className="w-5 h-5" />
            </Link>
          </div>
        </div>
      </section>

      {/* ── FAQ ──────────────────────────────────────────── */}
      <section className="py-20 bg-white">
        <div className="max-w-4xl mx-auto px-4 sm:px-6 lg:px-8">
          <motion.div
            initial={{ opacity: 0, y: 20 }}
            whileInView={{ opacity: 1, y: 0 }}
            viewport={{ once: true }}
            className="text-center mb-14"
          >
            <span className="text-amber-500 font-semibold text-sm uppercase tracking-widest">Resolvemos tus dudas</span>
            <h2 className="mt-2 text-3xl sm:text-4xl font-bold text-blue-950 font-poppins">Preguntas Frecuentes</h2>
          </motion.div>

          <div className="space-y-4">
            {faqs.map((faq, i) => (
              <motion.details
                key={i}
                initial={{ opacity: 0, y: 10 }}
                whileInView={{ opacity: 1, y: 0 }}
                viewport={{ once: true }}
                transition={{ delay: i * 0.08 }}
                className="group bg-blue-50 rounded-xl border border-blue-100 overflow-hidden"
              >
                <summary className="flex items-center justify-between cursor-pointer p-5 font-semibold text-blue-900 hover:text-blue-700 list-none">
                  {faq.q}
                  <ChevronDown className="w-5 h-5 text-blue-400 group-open:rotate-180 transition-transform flex-shrink-0 ml-3" />
                </summary>
                <div className="px-5 pb-5 text-gray-600 text-sm leading-relaxed border-t border-blue-100 pt-4">
                  {faq.a}
                </div>
              </motion.details>
            ))}
          </div>
        </div>
      </section>

      {/* ── CTA FINAL ────────────────────────────────────── */}
      <section
        className="py-24 bg-blue-700"
        style={{
          backgroundImage: `linear-gradient(135deg, #1d4ed8 0%, #1e3a8a 100%)`,
        }}
      >
        <div className="max-w-4xl mx-auto px-4 text-center">
          <motion.div
            initial={{ opacity: 0, scale: 0.95 }}
            whileInView={{ opacity: 1, scale: 1 }}
            viewport={{ once: true }}
          >
            <GraduationCap className="w-16 h-16 text-amber-400 mx-auto mb-6" />
            <h2 className="text-3xl sm:text-4xl font-bold text-white font-montserrat mb-4">
              Tu futuro profesional comienza aquí
            </h2>
            <p className="text-blue-200 text-lg mb-8 max-w-2xl mx-auto">
              Regístrate hoy en el Centro de Nivelación Académica y da el primer paso 
              hacia una carrera técnica de éxito.
            </p>
            <div className="flex flex-wrap gap-4 justify-center">
              <Link
                to="/inscripcion"
                className="px-10 py-4 bg-amber-400 text-blue-950 font-bold rounded-xl hover:bg-amber-300 transition-all shadow-xl text-lg"
              >
                Inscribirme Ahora
              </Link>
              <a
                href="tel:064123456"
                className="inline-flex items-center gap-2 px-8 py-4 bg-white/10 text-white rounded-xl hover:bg-white/20 transition-all border border-white/20 text-lg"
              >
                <Phone className="w-5 h-5" /> Llamar al Instituto
              </a>
            </div>
          </motion.div>
        </div>
      </section>
    </div>
  )
}
