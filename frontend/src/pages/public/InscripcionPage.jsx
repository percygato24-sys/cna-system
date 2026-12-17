import { useState, useEffect } from 'react'
import { useForm } from 'react-hook-form'
import { useNavigate, useSearchParams } from 'react-router-dom'
import { motion, AnimatePresence } from 'framer-motion'
import Swal from 'sweetalert2'
import { 
  User, BookOpen, Phone, CheckCircle, Loader2, 
  Search, AlertCircle, ChevronRight 
} from 'lucide-react'
import { reniecService, programasService, inscripcionesService } from '../../services/api'

export default function InscripcionPage() {
  const [searchParams] = useSearchParams()
  const navigate = useNavigate()
  const [programas, setProgramas] = useState([])
  const [dniLoading, setDniLoading] = useState(false)
  const [dniStatus, setDniStatus] = useState(null) // null | 'ok' | 'error' | 'unavailable'
  const [step, setStep] = useState(1)
  const [submitting, setSubmitting] = useState(false)

  const { register, handleSubmit, setValue, getValues, watch, formState: { errors }, trigger } = useForm({
    defaultValues: { programaId: searchParams.get('programa') || '' }
  })

  const dniValue = watch('dni')

  useEffect(() => {
    programasService.listarActivos()
      .then(r => setProgramas(r.data))
      .catch(() => {})
  }, [])

  const consultarDni = async () => {
    const dni = getValues('dni')
    if (!dni || !/^\d{8}$/.test(dni)) {
      Swal.fire({ icon: 'warning', title: 'DNI inválido', text: 'El DNI debe tener exactamente 8 dígitos.', confirmButtonColor: '#1d4ed8' })
      return
    }
    setDniLoading(true)
    setDniStatus(null)
    try {
      const { data } = await reniecService.consultar(dni)
      setValue('nombres', data.nombres)
      setValue('apellidos', `${data.apellidoPaterno} ${data.apellidoMaterno}`)
      setDniStatus('ok')
      Swal.fire({ icon: 'success', title: '¡Identidad verificada!', text: `Bienvenido/a, ${data.nombres} ${data.apellidoPaterno} ${data.apellidoMaterno}`, confirmButtonColor: '#1d4ed8', timer: 2500, showConfirmButton: false })
    } catch (err) {
      const msg = err.response?.data?.error || 'Servicio temporalmente no disponible'
      if (err.response?.status === 503) {
        setDniStatus('unavailable')
        Swal.fire({ icon: 'info', title: 'Servicio RENIEC', text: msg + '. Puedes ingresar tu nombre manualmente.', confirmButtonColor: '#1d4ed8' })
      } else {
        setDniStatus('error')
        Swal.fire({ icon: 'error', title: 'DNI no encontrado', text: msg, confirmButtonColor: '#1d4ed8' })
      }
    } finally {
      setDniLoading(false)
    }
  }

  const nextStep = async () => {
    let fields = []
    if (step === 1) fields = ['dni', 'nombres', 'apellidos']
    if (step === 2) fields = ['programaId', 'colegioProcedencia']
    if (step === 3) fields = ['celular']
    const valid = await trigger(fields)
    if (valid) setStep(s => s + 1)
  }

  const onSubmit = async (data) => {
    setSubmitting(true)
    try {
      const { data: inscripcion } = await inscripcionesService.registrar(data)
      navigate('/confirmacion', { state: { inscripcion } })
    } catch (err) {
      const msg = err.response?.data?.error || 'Ocurrió un error al registrar la inscripción'
      Swal.fire({ icon: 'error', title: 'Error', text: msg, confirmButtonColor: '#1d4ed8' })
    } finally {
      setSubmitting(false)
    }
  }

  const stepLabels = ['Identificación', 'Académico', 'Contacto', 'Confirmación']

  return (
    <div className="min-h-screen bg-gradient-to-br from-blue-50 to-white py-12">
      <div className="max-w-2xl mx-auto px-4">
        {/* Header */}
        <motion.div initial={{ opacity: 0, y: -20 }} animate={{ opacity: 1, y: 0 }} className="text-center mb-10">
          <h1 className="text-3xl font-bold text-blue-950 font-poppins">Formulario de Inscripción</h1>
          <p className="text-gray-500 mt-2">Centro de Nivelación Académica — IEST «AACD»</p>
        </motion.div>

        {/* Stepper */}
        <div className="flex items-center justify-between mb-8">
          {stepLabels.map((label, i) => (
            <div key={label} className="flex items-center flex-1">
              <div className="flex flex-col items-center">
                <div className={`w-9 h-9 rounded-full flex items-center justify-center font-bold text-sm border-2 transition-all ${
                  step > i + 1 ? 'bg-green-500 border-green-500 text-white' :
                  step === i + 1 ? 'bg-blue-700 border-blue-700 text-white' :
                  'bg-white border-gray-200 text-gray-400'
                }`}>
                  {step > i + 1 ? <CheckCircle className="w-5 h-5" /> : i + 1}
                </div>
                <span className={`text-xs mt-1 font-medium hidden sm:block ${step === i + 1 ? 'text-blue-700' : 'text-gray-400'}`}>{label}</span>
              </div>
              {i < stepLabels.length - 1 && (
                <div className={`flex-1 h-0.5 mx-2 ${step > i + 1 ? 'bg-green-500' : 'bg-gray-200'}`} />
              )}
            </div>
          ))}
        </div>

        {/* Form Card */}
        <motion.div
          key={step}
          initial={{ opacity: 0, x: 30 }}
          animate={{ opacity: 1, x: 0 }}
          exit={{ opacity: 0, x: -30 }}
          className="bg-white rounded-2xl shadow-lg border border-gray-100 p-8"
        >
          <form onSubmit={handleSubmit(onSubmit)}>

            {/* STEP 1: Identificación */}
            {step === 1 && (
              <div>
                <div className="flex items-center gap-3 mb-6">
                  <div className="w-10 h-10 bg-blue-100 rounded-xl flex items-center justify-center">
                    <User className="w-5 h-5 text-blue-700" />
                  </div>
                  <h2 className="text-xl font-bold text-blue-950 font-poppins">Identificación Personal</h2>
                </div>

                {/* DNI Field */}
                <div className="mb-5">
                  <label className="block text-sm font-semibold text-gray-700 mb-1.5">Número de DNI *</label>
                  <div className="flex gap-2">
                    <div className="relative flex-1">
                      <input
                        {...register('dni', {
                          required: 'El DNI es requerido',
                          pattern: { value: /^\d{8}$/, message: 'El DNI debe tener 8 dígitos' }
                        })}
                        className={`w-full px-4 py-3 border rounded-xl text-sm focus:outline-none focus:ring-2 focus:ring-blue-500 transition-all ${
                          errors.dni ? 'border-red-400 bg-red-50' :
                          dniStatus === 'ok' ? 'border-green-400 bg-green-50' : 'border-gray-200'
                        }`}
                        placeholder="Ej: 12345678"
                        maxLength={8}
                      />
                      {dniStatus === 'ok' && <CheckCircle className="absolute right-3 top-3.5 w-5 h-5 text-green-500" />}
                      {dniStatus === 'error' && <AlertCircle className="absolute right-3 top-3.5 w-5 h-5 text-red-500" />}
                    </div>
                    <button
                      type="button"
                      onClick={consultarDni}
                      disabled={dniLoading || !dniValue || dniValue.length !== 8}
                      className="px-4 py-3 bg-blue-700 text-white rounded-xl hover:bg-blue-600 disabled:opacity-50 disabled:cursor-not-allowed transition-all flex items-center gap-2 text-sm font-semibold whitespace-nowrap"
                    >
                      {dniLoading ? <Loader2 className="w-4 h-4 animate-spin" /> : <Search className="w-4 h-4" />}
                      Verificar
                    </button>
                  </div>
                  {errors.dni && <p className="text-red-500 text-xs mt-1">{errors.dni.message}</p>}
                  <p className="text-gray-400 text-xs mt-1">Consulta automática con RENIEC para verificar tu identidad</p>
                </div>

                <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                  <div>
                    <label className="block text-sm font-semibold text-gray-700 mb-1.5">Nombres *</label>
                    <input
                      {...register('nombres', { required: 'Los nombres son requeridos' })}
                      className={`w-full px-4 py-3 border rounded-xl text-sm focus:outline-none focus:ring-2 focus:ring-blue-500 ${errors.nombres ? 'border-red-400 bg-red-50' : 'border-gray-200'}`}
                      placeholder="Autocompletado con RENIEC"
                    />
                    {errors.nombres && <p className="text-red-500 text-xs mt-1">{errors.nombres.message}</p>}
                  </div>
                  <div>
                    <label className="block text-sm font-semibold text-gray-700 mb-1.5">Apellidos *</label>
                    <input
                      {...register('apellidos', { required: 'Los apellidos son requeridos' })}
                      className={`w-full px-4 py-3 border rounded-xl text-sm focus:outline-none focus:ring-2 focus:ring-blue-500 ${errors.apellidos ? 'border-red-400 bg-red-50' : 'border-gray-200'}`}
                      placeholder="Autocompletado con RENIEC"
                    />
                    {errors.apellidos && <p className="text-red-500 text-xs mt-1">{errors.apellidos.message}</p>}
                  </div>
                </div>
              </div>
            )}

            {/* STEP 2: Académico */}
            {step === 2 && (
              <div>
                <div className="flex items-center gap-3 mb-6">
                  <div className="w-10 h-10 bg-blue-100 rounded-xl flex items-center justify-center">
                    <BookOpen className="w-5 h-5 text-blue-700" />
                  </div>
                  <h2 className="text-xl font-bold text-blue-950 font-poppins">Información Académica</h2>
                </div>

                <div className="mb-5">
                  <label className="block text-sm font-semibold text-gray-700 mb-1.5">Programa de Estudios *</label>
                  <select
                    {...register('programaId', { required: 'Selecciona un programa' })}
                    className={`w-full px-4 py-3 border rounded-xl text-sm focus:outline-none focus:ring-2 focus:ring-blue-500 bg-white ${errors.programaId ? 'border-red-400 bg-red-50' : 'border-gray-200'}`}
                  >
                    <option value="">— Seleccionar programa —</option>
                    {programas.map(p => (
                      <option key={p.id} value={p.id}>{p.nombre}</option>
                    ))}
                  </select>
                  {errors.programaId && <p className="text-red-500 text-xs mt-1">{errors.programaId.message}</p>}
                </div>

                <div>
                  <label className="block text-sm font-semibold text-gray-700 mb-1.5">Colegio de Procedencia *</label>
                  <input
                    {...register('colegioProcedencia', { required: 'El colegio es requerido' })}
                    className={`w-full px-4 py-3 border rounded-xl text-sm focus:outline-none focus:ring-2 focus:ring-blue-500 ${errors.colegioProcedencia ? 'border-red-400 bg-red-50' : 'border-gray-200'}`}
                    placeholder="Nombre del colegio donde estudiaste"
                  />
                  {errors.colegioProcedencia && <p className="text-red-500 text-xs mt-1">{errors.colegioProcedencia.message}</p>}
                </div>
              </div>
            )}

            {/* STEP 3: Contacto */}
            {step === 3 && (
              <div>
                <div className="flex items-center gap-3 mb-6">
                  <div className="w-10 h-10 bg-blue-100 rounded-xl flex items-center justify-center">
                    <Phone className="w-5 h-5 text-blue-700" />
                  </div>
                  <h2 className="text-xl font-bold text-blue-950 font-poppins">Información de Contacto</h2>
                </div>

                <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                  <div>
                    <label className="block text-sm font-semibold text-gray-700 mb-1.5">Número de Celular *</label>
                    <input
                      {...register('celular', {
                        required: 'El celular es requerido',
                        pattern: { value: /^\d{9}$/, message: 'El celular debe tener 9 dígitos' }
                      })}
                      className={`w-full px-4 py-3 border rounded-xl text-sm focus:outline-none focus:ring-2 focus:ring-blue-500 ${errors.celular ? 'border-red-400 bg-red-50' : 'border-gray-200'}`}
                      placeholder="Ej: 987654321"
                      maxLength={9}
                    />
                    {errors.celular && <p className="text-red-500 text-xs mt-1">{errors.celular.message}</p>}
                  </div>
                  <div>
                    <label className="block text-sm font-semibold text-gray-700 mb-1.5">WhatsApp <span className="text-gray-400 font-normal">(opcional)</span></label>
                    <input
                      {...register('whatsapp', {
                        pattern: { value: /^\d{9}$/, message: 'El número debe tener 9 dígitos' }
                      })}
                      className={`w-full px-4 py-3 border rounded-xl text-sm focus:outline-none focus:ring-2 focus:ring-blue-500 ${errors.whatsapp ? 'border-red-400 bg-red-50' : 'border-gray-200'}`}
                      placeholder="Ej: 987654321"
                      maxLength={9}
                    />
                    {errors.whatsapp && <p className="text-red-500 text-xs mt-1">{errors.whatsapp.message}</p>}
                  </div>
                </div>
              </div>
            )}

            {/* STEP 4: Confirmación */}
            {step === 4 && (
              <div>
                <div className="flex items-center gap-3 mb-6">
                  <div className="w-10 h-10 bg-blue-100 rounded-xl flex items-center justify-center">
                    <CheckCircle className="w-5 h-5 text-blue-700" />
                  </div>
                  <h2 className="text-xl font-bold text-blue-950 font-poppins">Confirmación de Datos</h2>
                </div>

                <div className="bg-blue-50 rounded-xl p-5 mb-6 space-y-2 text-sm">
                  {[
                    ['DNI', getValues('dni')],
                    ['Nombres', getValues('nombres')],
                    ['Apellidos', getValues('apellidos')],
                    ['Programa', programas.find(p => p.id === getValues('programaId'))?.nombre],
                    ['Colegio', getValues('colegioProcedencia')],
                    ['Celular', getValues('celular')],
                  ].map(([label, val]) => val && (
                    <div key={label} className="flex justify-between border-b border-blue-100 pb-2 last:border-0 last:pb-0">
                      <span className="text-gray-500 font-medium">{label}</span>
                      <span className="text-blue-900 font-semibold">{val}</span>
                    </div>
                  ))}
                </div>

                <div className="space-y-3">
                  <label className="flex items-start gap-3 cursor-pointer">
                    <input
                      type="checkbox"
                      {...register('aceptaPrivacidad', { required: 'Debes aceptar la política de privacidad' })}
                      className="mt-0.5 w-4 h-4 text-blue-700 rounded"
                    />
                    <span className="text-sm text-gray-600">
                      Acepto la <span className="text-blue-700 font-medium">Política de Privacidad</span> del IEST «AACD» y autorizo el tratamiento de mis datos personales según la Ley N.° 29733.
                    </span>
                  </label>
                  {errors.aceptaPrivacidad && <p className="text-red-500 text-xs">{errors.aceptaPrivacidad.message}</p>}
                </div>
              </div>
            )}

            {/* Navigation */}
            <div className="flex gap-3 mt-8">
              {step > 1 && (
                <button
                  type="button"
                  onClick={() => setStep(s => s - 1)}
                  className="flex-1 py-3 border border-gray-200 text-gray-600 rounded-xl font-semibold hover:bg-gray-50 transition-colors text-sm"
                >
                  ← Anterior
                </button>
              )}
              {step < 4 ? (
                <button
                  type="button"
                  onClick={nextStep}
                  className="flex-1 py-3 bg-blue-700 text-white rounded-xl font-semibold hover:bg-blue-600 transition-colors text-sm flex items-center justify-center gap-2"
                >
                  Siguiente <ChevronRight className="w-4 h-4" />
                </button>
              ) : (
                <button
                  type="submit"
                  disabled={submitting}
                  className="flex-1 py-3 bg-green-600 text-white rounded-xl font-bold hover:bg-green-500 disabled:opacity-60 transition-colors text-sm flex items-center justify-center gap-2"
                >
                  {submitting ? <Loader2 className="w-4 h-4 animate-spin" /> : <CheckCircle className="w-4 h-4" />}
                  {submitting ? 'Registrando...' : 'REGISTRAR INSCRIPCIÓN'}
                </button>
              )}
            </div>
          </form>
        </motion.div>
      </div>
    </div>
  )
}
