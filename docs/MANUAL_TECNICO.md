# MANUAL TÉCNICO
## Sistema Web de Inscripción y Registro de Postulantes al CNA
### IEST Andrés Avelino Cáceres Dorregaray

---

| Campo            | Detalle                                                        |
|------------------|----------------------------------------------------------------|
| **Versión**      | 1.0.0                                                          |
| **Institución**  | IEST Andrés Avelino Cáceres Dorregaray                        |
| **Sede**         | Valle Grande, Huancayo, Junín                                  |
| **Fecha**        | Diciembre 2026                                                 |
| **Clasificación**| Uso Interno                                                    |

---

## TABLA DE CONTENIDOS

1. [Descripción del Sistema](#1-descripción-del-sistema)
2. [Arquitectura del Sistema](#2-arquitectura-del-sistema)
3. [Estructura de Directorios](#3-estructura-de-directorios)
4. [Base de Datos MongoDB](#4-base-de-datos-mongodb)
5. [API REST – Endpoints](#5-api-rest--endpoints)
6. [Autenticación y Seguridad](#6-autenticación-y-seguridad)
7. [Integración RENIEC](#7-integración-reniec)
8. [Variables de Entorno](#8-variables-de-entorno)
9. [Instalación Local](#9-instalación-local)
10. [Despliegue en Render](#10-despliegue-en-render)
11. [Solución de Problemas Frecuentes](#11-solución-de-problemas-frecuentes)

---

## 1. DESCRIPCIÓN DEL SISTEMA

### 1.1 Nombre y propósito

**Sistema Web de Inscripción y Registro de Postulantes al CNA** es una aplicación web institucional que digitaliza y centraliza el proceso de admisión al IEST Andrés Avelino Cáceres Dorregaray. Reemplaza el registro manual en papel y permite a los postulantes inscribirse desde cualquier dispositivo con acceso a internet, mientras que el personal administrativo gestiona el proceso desde un panel de control web.

### 1.2 Funcionalidades principales

| Módulo                    | Descripción                                                                                 |
|---------------------------|---------------------------------------------------------------------------------------------|
| **Inscripción pública**   | Formulario de registro en línea con verificación automática de DNI vía RENIEC               |
| **Consulta de estado**    | El postulante consulta su inscripción por código o DNI y ve el estado en tiempo real        |
| **Panel administrativo**  | CRUD de inscripciones, cambio de estados, reportes y exportación a Excel/PDF               |
| **Dashboard estadístico** | Gráficas de inscripciones por programa, estado y período                                    |
| **Gestión de programas**  | Alta, baja y modificación de programas de estudio y convocatorias                          |
| **Auditoría**             | Registro inmutable de cada acción administrativa con usuario y timestamp                    |

### 1.3 Tecnologías utilizadas

| Capa         | Tecnología                                   | Versión mínima |
|--------------|----------------------------------------------|----------------|
| Frontend     | React + Vite + TailwindCSS                   | React 18, Vite 5, Tailwind 3 |
| Backend      | Spring Boot + Java + Maven                   | Spring Boot 3.2, Java 21, Maven 3.8 |
| Base de datos | MongoDB Atlas                               | MongoDB 7.x    |
| Autenticación | JWT (io.jsonwebtoken / jjwt)               | 0.12.x         |
| API externa  | apisperu.com (consulta DNI RENIEC)           | v1             |

---

## 2. ARQUITECTURA DEL SISTEMA

### 2.1 Vista de alto nivel

```
┌─────────────────────────────────────────────────────────────────────┐
│                        USUARIO / NAVEGADOR                          │
│              Chrome / Firefox / Edge / Safari                       │
└─────────────────────────┬───────────────────────────────────────────┘
                          │  HTTPS (port 443 en prod / 5173 en dev)
                          ▼
┌─────────────────────────────────────────────────────────────────────┐
│                     CAPA DE PRESENTACIÓN                            │
│                 React 18 + Vite 5 + TailwindCSS                     │
│                                                                     │
│  ┌──────────────┐  ┌──────────────┐  ┌──────────────────────────┐  │
│  │ Páginas      │  │ Componentes  │  │ Contexto / Estado Global │  │
│  │ Públicas     │  │ Reutilizables│  │ (AuthContext, React      │  │
│  │ (Inicio,     │  │ (Navbar,     │  │  Query / SWR)            │  │
│  │  Inscripción,│  │  Modal,      │  │                          │  │
│  │  Consulta)   │  │  Tabla, etc.)│  │                          │  │
│  └──────────────┘  └──────────────┘  └──────────────────────────┘  │
│                                                                     │
│  ┌──────────────────────────────────────────────────────────────┐   │
│  │ Páginas Admin (Dashboard, Inscripciones, Programas,          │   │
│  │  Reportes, Configuración, Usuarios)                          │   │
│  └──────────────────────────────────────────────────────────────┘   │
└─────────────────────────┬───────────────────────────────────────────┘
                          │  HTTP/REST JSON (port 8080 en dev)
                          │  Authorization: Bearer <JWT>
                          ▼
┌─────────────────────────────────────────────────────────────────────┐
│                      CAPA DE NEGOCIO                                │
│              Spring Boot 3 · Java 21 · Maven                        │
│                                                                     │
│  ┌────────────────┐   ┌─────────────────┐   ┌────────────────────┐  │
│  │   Controllers  │   │    Services     │   │   Security Layer   │  │
│  │  (REST API)    │──▶│  (Lógica de     │   │  JWT Filter        │  │
│  │                │   │   Negocio)      │   │  BCrypt            │  │
│  └────────────────┘   └────────┬────────┘   │  CORS Config       │  │
│                                │             └────────────────────┘  │
│  ┌────────────────────────────▼────────────────────────────────┐    │
│  │  Repositories (Spring Data MongoDB)                          │    │
│  └────────────────────────────┬────────────────────────────────┘    │
└─────────────────────────────── │ ───────────────────────────────────┘
                                 │  MongoDB Wire Protocol (TLS)
           ┌─────────────────────┼──────────────────────────┐
           ▼                     ▼                            ▼
┌──────────────────┐  ┌──────────────────────────┐  ┌────────────────┐
│  CAPA DE DATOS   │  │     SERVICIO EXTERNO      │  │    RENDER.COM  │
│  MongoDB Atlas   │  │  apisperu.com (RENIEC)    │  │  (hosting)     │
│  (cluster0.      │  │  GET /api/v1/dni/{dni}    │  │  Web Service + │
│  mongodb.net)    │  │  ?token={TOKEN}           │  │  Static Site   │
└──────────────────┘  └──────────────────────────┘  └────────────────┘
```

### 2.2 Descripción de capas

#### Capa de Presentación (Frontend)
Aplicación SPA (Single Page Application) construida con React 18. Vite actúa como bundler y servidor de desarrollo. TailwindCSS provee el sistema de estilos mediante clases utilitarias. React Router v6 maneja la navegación del lado del cliente. Las llamadas HTTP al backend se realizan mediante `axios` con un interceptor que adjunta el token JWT en cada petición autenticada.

#### Capa de Negocio (Backend)
API RESTful construida con Spring Boot 3. El flujo de una petición es: `HTTP Request → Security Filter Chain (JWT Validation) → Controller → Service → Repository → MongoDB`. Los servicios encapsulan toda la lógica de negocio (validaciones, generación de códigos de inscripción, envío de notificaciones). Las operaciones de lectura/escritura en MongoDB se delegan a interfaces `MongoRepository` de Spring Data.

#### Capa de Datos (MongoDB Atlas)
Base de datos NoSQL orientada a documentos, alojada en MongoDB Atlas (nube). Cada colección almacena documentos JSON/BSON. La conexión se configura mediante la URI de conexión en la variable `MONGODB_URI`. El driver de Java (`mongodb-driver-sync`) es gestionado automáticamente por Spring Data MongoDB.

---

## 3. ESTRUCTURA DE DIRECTORIOS

### 3.1 Frontend

```
frontend/
├── public/
│   ├── favicon.ico
│   └── logo-cna.png
├── src/
│   ├── assets/                    # Imágenes, fuentes, íconos SVG estáticos
│   │   ├── logo-iest.svg
│   │   └── hero-bg.jpg
│   │
│   ├── components/                # Componentes React reutilizables
│   │   ├── common/
│   │   │   ├── Navbar.jsx         # Barra de navegación pública
│   │   │   ├── Footer.jsx
│   │   │   ├── Modal.jsx          # Modal genérico con portal
│   │   │   ├── Spinner.jsx        # Indicador de carga
│   │   │   ├── Alert.jsx          # Alertas de éxito/error/info
│   │   │   └── Pagination.jsx     # Control de paginación
│   │   ├── admin/
│   │   │   ├── Sidebar.jsx        # Barra lateral del panel admin
│   │   │   ├── StatCard.jsx       # Tarjeta de estadística del dashboard
│   │   │   ├── InscripcionTable.jsx
│   │   │   └── EstadoBadge.jsx    # Badge de color por estado
│   │   └── forms/
│   │       ├── DniLookup.jsx      # Campo DNI con consulta RENIEC
│   │       └── FileUpload.jsx     # Subida de documentos
│   │
│   ├── context/
│   │   └── AuthContext.jsx        # Contexto global de autenticación (JWT, usuario)
│   │
│   ├── hooks/
│   │   ├── useAuth.js             # Acceso al AuthContext
│   │   ├── useInscripciones.js    # Fetch + caché de inscripciones (admin)
│   │   └── useProgramas.js        # Fetch de programas activos
│   │
│   ├── layouts/
│   │   ├── PublicLayout.jsx       # Layout con Navbar y Footer para páginas públicas
│   │   └── AdminLayout.jsx        # Layout con Sidebar para páginas de administración
│   │
│   ├── pages/
│   │   ├── public/
│   │   │   ├── Inicio.jsx         # Página de inicio / landing
│   │   │   ├── Inscripcion.jsx    # Formulario de inscripción pública
│   │   │   ├── Consulta.jsx       # Consulta de estado por código o DNI
│   │   │   └── Login.jsx          # Login de administrador
│   │   └── admin/
│   │       ├── Dashboard.jsx      # Dashboard con métricas y gráficas
│   │       ├── Inscripciones.jsx  # Listado paginado con filtros
│   │       ├── DetalleInscripcion.jsx
│   │       ├── Programas.jsx      # CRUD de programas de estudio
│   │       ├── Convocatorias.jsx
│   │       ├── Reportes.jsx       # Generación y descarga de reportes
│   │       └── Usuarios.jsx       # Gestión de usuarios administradores
│   │
│   ├── routes/
│   │   ├── AppRouter.jsx          # Definición de todas las rutas
│   │   └── PrivateRoute.jsx       # HOC que redirige a /login si no hay sesión
│   │
│   ├── services/
│   │   ├── api.js                 # Instancia de axios con baseURL y interceptores
│   │   ├── authService.js         # login(), logout(), refreshToken()
│   │   ├── inscripcionService.js  # registrar(), consultar(), listar(), cambiarEstado()
│   │   ├── programaService.js     # listarActivos(), crear(), actualizar(), eliminar()
│   │   └── reporteService.js      # estadisticas(), exportExcel(), exportPdf()
│   │
│   └── utils/
│       ├── formatters.js          # Formato de fecha, moneda, nombre propio
│       ├── validators.js          # Validaciones de DNI, teléfono, email
│       └── constants.js           # ESTADOS_INSCRIPCION, ROLES, PROGRAMAS_TIPOS
│
├── .env                           # Variables locales (VITE_API_URL)
├── .env.production                # Variables de producción
├── index.html
├── package.json
├── tailwind.config.js
└── vite.config.js
```

### 3.2 Backend

```
backend/
├── src/
│   └── main/
│       ├── java/
│       │   └── com/
│       │       └── cna/
│       │           ├── CnaApplication.java          # Clase principal @SpringBootApplication
│       │           │
│       │           ├── config/
│       │           │   ├── SecurityConfig.java      # Cadena de filtros, CORS, rutas públicas
│       │           │   ├── PasswordEncoderConfig.java  # Bean BCryptPasswordEncoder (separado para evitar ciclo)
│       │           │   ├── MongoConfig.java          # Auditing (@EnableMongoAuditing)
│       │           │   └── WebMvcConfig.java         # Configuración adicional de MVC
│       │           │
│       │           ├── controller/
│       │           │   ├── AuthController.java       # POST /api/auth/login, /logout
│       │           │   ├── InscripcionController.java
│       │           │   ├── ProgramaController.java
│       │           │   ├── ConvocatoriaController.java
│       │           │   ├── ReniecController.java     # GET /api/reniec/consultar/{dni}
│       │           │   ├── ReporteController.java
│       │           │   └── AdminController.java      # Dashboard stats, usuarios
│       │           │
│       │           ├── service/
│       │           │   ├── AuthService.java
│       │           │   ├── InscripcionService.java
│       │           │   ├── ProgramaService.java
│       │           │   ├── ReniecService.java        # Interfaz del adaptador RENIEC
│       │           │   ├── ReporteService.java
│       │           │   └── AuditoriaService.java
│       │           │
│       │           ├── service/impl/
│       │           │   ├── AuthServiceImpl.java
│       │           │   ├── InscripcionServiceImpl.java
│       │           │   ├── ProgramaServiceImpl.java
│       │           │   ├── ApisperuReniecServiceImpl.java  # Adaptador para apisperu.com
│       │           │   └── ReporteServiceImpl.java
│       │           │
│       │           ├── repository/
│       │           │   ├── UsuarioRepository.java
│       │           │   ├── PostulanteRepository.java
│       │           │   ├── InscripcionRepository.java
│       │           │   ├── ProgramaEstudioRepository.java
│       │           │   ├── ConvocatoriaRepository.java
│       │           │   └── AuditoriaRepository.java
│       │           │
│       │           ├── model/
│       │           │   ├── Usuario.java
│       │           │   ├── Postulante.java
│       │           │   ├── Inscripcion.java
│       │           │   ├── ProgramaEstudio.java
│       │           │   ├── Convocatoria.java
│       │           │   └── Auditoria.java
│       │           │
│       │           ├── dto/
│       │           │   ├── request/
│       │           │   │   ├── LoginRequest.java
│       │           │   │   ├── InscripcionRequest.java
│       │           │   │   └── CambioEstadoRequest.java
│       │           │   └── response/
│       │           │       ├── AuthResponse.java       # { token, usuario, rol }
│       │           │       ├── InscripcionResponse.java
│       │           │       ├── DashboardStatsResponse.java
│       │           │       └── ReniecResponse.java
│       │           │
│       │           ├── security/
│       │           │   ├── JwtTokenProvider.java      # Generación y validación de JWT
│       │           │   ├── JwtAuthenticationFilter.java  # OncePerRequestFilter
│       │           │   └── UserDetailsServiceImpl.java   # Carga usuario desde MongoDB
│       │           │
│       │           ├── integration/
│       │           │   └── reniec/
│       │           │       ├── ReniecClient.java       # RestTemplate / WebClient
│       │           │       └── ReniecClientFactory.java  # Selección de proveedor por env
│       │           │
│       │           └── exception/
│       │               ├── GlobalExceptionHandler.java  # @RestControllerAdvice
│       │               ├── ResourceNotFoundException.java
│       │               ├── DniAlreadyExistsException.java
│       │               └── ReniecServiceException.java
│       │
│       └── resources/
│           ├── application.properties          # Configuración principal
│           └── application-prod.properties     # Sobreescrituras para producción
│
├── pom.xml
└── iniciar.cmd                                # Script de inicio rápido (Windows)
```

---

## 4. BASE DE DATOS MONGODB

### 4.1 Nombre de la base de datos

```
cna_db
```

### 4.2 Colecciones y esquemas

#### `usuarios`

Almacena las cuentas de acceso al panel administrativo.

```json
{
  "_id":        "ObjectId",
  "username":   "string",          // Nombre de usuario (único)
  "password":   "string",          // Hash BCrypt ($2a$10$...)
  "nombre":     "string",          // Nombre completo del administrador
  "email":      "string",
  "rol":        "string",          // "SUPER_ADMIN" | "ADMIN"
  "activo":     "boolean",
  "createdAt":  "ISODate",
  "updatedAt":  "ISODate"
}
```

#### `postulantes`

Datos personales del postulante, obtenidos de RENIEC y completados en el formulario.

```json
{
  "_id":              "ObjectId",
  "dni":              "string",    // 8 dígitos (índice único)
  "nombres":          "string",
  "apellidoPaterno":  "string",
  "apellidoMaterno":  "string",
  "fechaNacimiento":  "ISODate",
  "sexo":             "string",    // "M" | "F"
  "departamento":     "string",
  "provincia":        "string",
  "distrito":         "string",
  "direccion":        "string",
  "telefono":         "string",
  "email":            "string",
  "reniecVerificado": "boolean",   // true si se consultó satisfactoriamente
  "createdAt":        "ISODate",
  "updatedAt":        "ISODate"
}
```

**Índice:** `{ "dni": 1 }` — único.

#### `inscripciones`

Registro central del proceso de admisión.

```json
{
  "_id":                "ObjectId",
  "codigoInscripcion":  "string",   // Formato: "CNA-2026-00001" (índice único)
  "postulanteId":       "ObjectId", // Referencia a postulantes._id
  "programaEstudioId":  "ObjectId", // Referencia a programas_estudio._id
  "convocatoriaId":     "ObjectId", // Referencia a convocatorias._id
  "estado":             "string",   // "PENDIENTE" | "REVISANDO" | "ADMITIDO" | "NO_ADMITIDO" | "OBSERVADO"
  "modalidad":          "string",   // "PRESENCIAL" | "SEMIPRESENCIAL"
  "turno":              "string",   // "MAÑANA" | "TARDE" | "NOCHE"
  "documentos": [
    {
      "tipo":    "string",          // "DNI_COPIA" | "CERT_ESTUDIO" | "FOTO"
      "url":     "string",
      "nombre":  "string"
    }
  ],
  "observaciones":  "string",       // Nota del administrador
  "fechaInscripcion": "ISODate",
  "fechaActualizacion": "ISODate",
  "registradoPor":  "string",       // "WEB" | "ADMIN:<username>"
  "historialEstados": [
    {
      "estado":    "string",
      "fecha":     "ISODate",
      "usuario":   "string",
      "comentario":"string"
    }
  ],
  "createdAt": "ISODate",
  "updatedAt": "ISODate"
}
```

**Índice:** `{ "codigoInscripcion": 1 }` — único.
**Índice secundario:** `{ "postulanteId": 1 }`, `{ "estado": 1 }`, `{ "convocatoriaId": 1 }`.

#### `programas_estudio`

Catálogo de carreras técnicas que ofrece el IEST.

```json
{
  "_id":         "ObjectId",
  "codigo":      "string",     // Ej: "COMP", "ENFERM", "CONTAB"
  "nombre":      "string",     // Ej: "Computación e Informática"
  "descripcion": "string",
  "duracion":    "number",     // Duración en semestres (ej: 6)
  "turnosDisponibles": ["string"],  // ["MAÑANA", "TARDE"]
  "modalidades": ["string"],        // ["PRESENCIAL"]
  "activo":      "boolean",
  "cupoMaximo":  "number",
  "createdAt":   "ISODate",
  "updatedAt":   "ISODate"
}
```

#### `convocatorias`

Períodos de admisión (ciclos de inscripción).

```json
{
  "_id":              "ObjectId",
  "nombre":           "string",    // Ej: "Admisión 2026-I"
  "anio":             "number",    // 2026
  "periodo":          "string",    // "I" | "II"
  "fechaInicio":      "ISODate",
  "fechaFin":         "ISODate",
  "activa":           "boolean",   // Solo una activa a la vez
  "programasIds":     ["ObjectId"], // Programas habilitados en esta convocatoria
  "createdAt":        "ISODate",
  "updatedAt":        "ISODate"
}
```

#### `auditoria`

Log inmutable de acciones administrativas.

```json
{
  "_id":        "ObjectId",
  "accion":     "string",   // "CAMBIO_ESTADO" | "LOGIN" | "CREAR_USUARIO" | "EXPORTAR_REPORTE"
  "entidad":    "string",   // "inscripcion" | "usuario" | "programa"
  "entidadId":  "string",
  "usuario":    "string",   // username del administrador
  "detalle":    "object",   // Datos del cambio (antes/después)
  "ip":         "string",
  "timestamp":  "ISODate"
}
```

### 4.3 Índices recomendados

```javascript
// Postulantes
db.postulantes.createIndex({ "dni": 1 }, { unique: true })

// Inscripciones
db.inscripciones.createIndex({ "codigoInscripcion": 1 }, { unique: true })
db.inscripciones.createIndex({ "postulanteId": 1 })
db.inscripciones.createIndex({ "estado": 1 })
db.inscripciones.createIndex({ "convocatoriaId": 1 })
db.inscripciones.createIndex({ "fechaInscripcion": -1 })

// Auditoría
db.auditoria.createIndex({ "timestamp": -1 })
db.auditoria.createIndex({ "usuario": 1, "timestamp": -1 })
```

---

## 5. API REST – ENDPOINTS

**Base URL (desarrollo):** `http://localhost:8080`  
**Base URL (producción):** `https://<nombre-servicio>.onrender.com`

Todos los endpoints retornan JSON. Los endpoints protegidos requieren el header:

```
Authorization: Bearer <token_jwt>
```

### 5.1 Autenticación

#### `POST /api/auth/login`

| Campo          | Valor                            |
|----------------|----------------------------------|
| Autenticación  | Pública                          |
| Content-Type   | `application/json`               |

**Request:**
```json
{
  "username": "admin",
  "password": "cna2026"
}
```

**Response `200 OK`:**
```json
{
  "token": "eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9...",
  "tipo": "Bearer",
  "usuario": "admin",
  "rol": "SUPER_ADMIN",
  "nombre": "Administrador Principal",
  "expiracion": "2026-12-17T22:16:00Z"
}
```

**Response `401 Unauthorized`:**
```json
{
  "error": "Credenciales inválidas",
  "timestamp": "2026-12-16T22:16:00Z"
}
```

---

### 5.2 Consulta RENIEC

#### `GET /api/reniec/consultar/{dni}`

| Campo          | Valor    |
|----------------|----------|
| Autenticación  | Pública  |
| Parámetro      | `dni` — 8 dígitos numéricos |

**Response `200 OK`:**
```json
{
  "dni": "12345678",
  "nombres": "JUAN CARLOS",
  "apellidoPaterno": "PÉREZ",
  "apellidoMaterno": "GARCÍA",
  "nombreCompleto": "PÉREZ GARCÍA JUAN CARLOS",
  "verificado": true
}
```

**Response `404 Not Found`:**
```json
{
  "error": "DNI no encontrado en RENIEC",
  "dni": "12345678"
}
```

**Response `503 Service Unavailable`:**
```json
{
  "error": "Servicio RENIEC no disponible temporalmente",
  "sugerencia": "Ingrese sus datos manualmente"
}
```

---

### 5.3 Programas de estudio

#### `GET /api/programas/activos`

| Campo          | Valor    |
|----------------|----------|
| Autenticación  | Pública  |

**Response `200 OK`:**
```json
[
  {
    "id": "674a1b2c3d4e5f6g7h8i9j0k",
    "codigo": "COMP",
    "nombre": "Computación e Informática",
    "descripcion": "Carrera orientada al desarrollo de software...",
    "duracion": 6,
    "turnosDisponibles": ["MAÑANA", "TARDE"],
    "modalidades": ["PRESENCIAL"]
  }
]
```

---

### 5.4 Inscripciones

#### `POST /api/inscripciones/registrar`

| Campo          | Valor    |
|----------------|----------|
| Autenticación  | Pública  |
| Content-Type   | `application/json` |

**Request:**
```json
{
  "dni": "12345678",
  "nombres": "JUAN CARLOS",
  "apellidoPaterno": "PÉREZ",
  "apellidoMaterno": "GARCÍA",
  "fechaNacimiento": "2000-05-15",
  "sexo": "M",
  "telefono": "987654321",
  "email": "juan@ejemplo.com",
  "departamento": "JUNÍN",
  "provincia": "HUANCAYO",
  "distrito": "HUANCAYO",
  "direccion": "Jr. Los Álamos 123",
  "programaEstudioId": "674a1b2c3d4e5f6g7h8i9j0k",
  "convocatoriaId": "674b2c3d4e5f6g7h8i9j0k1l",
  "modalidad": "PRESENCIAL",
  "turno": "MAÑANA"
}
```

**Response `201 Created`:**
```json
{
  "codigoInscripcion": "CNA-2026-00042",
  "estado": "PENDIENTE",
  "mensaje": "Inscripción registrada exitosamente. Guarde su código de seguimiento.",
  "fechaInscripcion": "2026-12-16T22:16:00Z"
}
```

**Response `409 Conflict`:**
```json
{
  "error": "El DNI 12345678 ya tiene una inscripción activa en esta convocatoria",
  "codigoExistente": "CNA-2026-00015"
}
```

---

#### `GET /api/inscripciones/consultar/{codigo}`

| Campo          | Valor    |
|----------------|----------|
| Autenticación  | Pública  |
| Parámetro      | `codigo` — Ej: `CNA-2026-00042` |

**Response `200 OK`:**
```json
{
  "codigoInscripcion": "CNA-2026-00042",
  "estado": "REVISANDO",
  "postulante": {
    "nombres": "JUAN CARLOS",
    "apellidos": "PÉREZ GARCÍA",
    "dni": "12345678"
  },
  "programa": "Computación e Informática",
  "turno": "MAÑANA",
  "modalidad": "PRESENCIAL",
  "fechaInscripcion": "2026-12-16T22:16:00Z",
  "observaciones": null
}
```

---

#### `GET /api/inscripciones`

| Campo          | Valor              |
|----------------|--------------------|
| Autenticación  | **Requerida** (ADMIN o SUPER_ADMIN) |
| Query params   | `page` (0-based), `size` (default 20), `estado`, `programaId`, `convocatoriaId`, `busqueda` (dni o nombre) |

**Response `200 OK`:**
```json
{
  "content": [
    {
      "id": "674a...",
      "codigoInscripcion": "CNA-2026-00042",
      "postulante": "PÉREZ GARCÍA JUAN CARLOS",
      "dni": "12345678",
      "programa": "Computación e Informática",
      "estado": "REVISANDO",
      "fechaInscripcion": "2026-12-16T22:16:00Z"
    }
  ],
  "totalElements": 142,
  "totalPages": 8,
  "number": 0,
  "size": 20
}
```

---

#### `PUT /api/inscripciones/{id}/estado`

| Campo          | Valor              |
|----------------|--------------------|
| Autenticación  | **Requerida** (ADMIN o SUPER_ADMIN) |
| Content-Type   | `application/json` |

**Request:**
```json
{
  "estado": "ADMITIDO",
  "comentario": "Documentación completa y válida."
}
```

**Response `200 OK`:**
```json
{
  "id": "674a...",
  "codigoInscripcion": "CNA-2026-00042",
  "estadoAnterior": "REVISANDO",
  "estadoNuevo": "ADMITIDO",
  "actualizadoPor": "admin",
  "timestamp": "2026-12-16T22:16:00Z"
}
```

---

### 5.5 Dashboard administrativo

#### `GET /api/admin/dashboard`

| Campo          | Valor              |
|----------------|--------------------|
| Autenticación  | **Requerida** (ADMIN o SUPER_ADMIN) |

**Response `200 OK`:**
```json
{
  "totalInscripciones": 142,
  "porEstado": {
    "PENDIENTE": 23,
    "REVISANDO": 45,
    "ADMITIDO": 61,
    "NO_ADMITIDO": 8,
    "OBSERVADO": 5
  },
  "porPrograma": [
    { "programa": "Computación e Informática", "cantidad": 48 },
    { "programa": "Enfermería Técnica", "cantidad": 39 }
  ],
  "inscripcionesHoy": 7,
  "convocatoriaActiva": "Admisión 2026-I",
  "ultimasInscripciones": [...]
}
```

---

### 5.6 Reportes

#### `GET /api/reportes/estadisticas`

| Campo          | Valor              |
|----------------|--------------------|
| Autenticación  | **Requerida**      |
| Query params   | `convocatoriaId` (opcional), `fechaInicio`, `fechaFin` |

**Response `200 OK`:** Objeto con series de datos para gráficas (mismo formato que dashboard pero con rango de fechas).

---

#### `GET /api/reportes/export/excel`

| Campo          | Valor                                                       |
|----------------|-------------------------------------------------------------|
| Autenticación  | **Requerida**                                               |
| Response       | `application/vnd.openxmlformats-officedocument.spreadsheetml.sheet` |
| Query params   | `convocatoriaId`, `estado` (opcionales)                    |

Descarga un archivo `.xlsx` con todas las inscripciones que coincidan con los filtros.

---

#### `GET /api/reportes/export/pdf`

| Campo          | Valor              |
|----------------|--------------------|
| Autenticación  | **Requerida**      |
| Response       | `application/pdf`  |
| Query params   | `convocatoriaId`, `estado` (opcionales) |

Descarga un reporte PDF con encabezado institucional y tabla de inscripciones.

---

## 6. AUTENTICACIÓN Y SEGURIDAD

### 6.1 JWT (JSON Web Token)

El sistema usa JWT firmados con algoritmo **HS256**. El secreto se configura en `JWT_SECRET` (mínimo 32 caracteres aleatorios en producción).

**Estructura del payload:**
```json
{
  "sub": "admin",
  "rol": "SUPER_ADMIN",
  "nombre": "Administrador Principal",
  "iat": 1734393600,
  "exp": 1734480000
}
```

- **Expiración:** 24 horas desde la emisión.
- **Almacenamiento en frontend:** `localStorage` bajo la clave `cna_token`.
- **Transmisión:** Header `Authorization: Bearer <token>` en cada petición.

El filtro `JwtAuthenticationFilter` intercepta cada request, extrae el token del header, lo valida con `JwtTokenProvider` y carga el `UserDetails` desde MongoDB. Si el token es inválido o expirado, retorna `401 Unauthorized`.

### 6.2 Contraseñas

Las contraseñas se almacenan hasheadas con **BCrypt** (cost factor 10). Nunca se almacena la contraseña en texto plano.

```java
// Verificación
passwordEncoder.matches(passwordPlano, hashAlmacenado)
```

> **Nota de arquitectura:** `PasswordEncoderConfig` está en una clase separada de `SecurityConfig` para evitar la dependencia circular que se produce cuando `UserDetailsServiceImpl` y `JwtAuthenticationFilter` están en el mismo contexto de inicialización.

### 6.3 Roles

| Rol           | Permisos                                                                                   |
|---------------|--------------------------------------------------------------------------------------------|
| `SUPER_ADMIN` | Acceso completo: inscripciones, programas, convocatorias, usuarios, reportes, auditoría    |
| `ADMIN`       | Inscripciones (ver y cambiar estado), reportes, consulta de estadísticas. Sin gestión de usuarios ni configuración. |

### 6.4 CORS

La configuración en `SecurityConfig` permite los siguientes orígenes:

```java
configuration.setAllowedOrigins(Arrays.asList(
    "http://localhost:5173",    // Frontend Vite (desarrollo)
    "http://localhost:4173",    // Frontend Vite (preview)
    System.getenv("FRONTEND_URL") // Dominio de producción (Render)
));
configuration.setAllowedMethods(Arrays.asList("GET","POST","PUT","DELETE","OPTIONS"));
configuration.setAllowedHeaders(Arrays.asList("*"));
configuration.setAllowCredentials(true);
```

### 6.5 Endpoints públicos vs. protegidos

| Patrón                            | Acceso     |
|-----------------------------------|------------|
| `POST /api/auth/login`            | Público    |
| `GET /api/reniec/consultar/**`    | Público    |
| `GET /api/programas/activos`      | Público    |
| `POST /api/inscripciones/registrar` | Público  |
| `GET /api/inscripciones/consultar/**` | Público |
| `GET /api/admin/**`               | ADMIN, SUPER_ADMIN |
| `GET /api/inscripciones`          | ADMIN, SUPER_ADMIN |
| `PUT /api/inscripciones/**`       | ADMIN, SUPER_ADMIN |
| `GET /api/reportes/**`            | ADMIN, SUPER_ADMIN |
| `POST /api/programas/**`          | SUPER_ADMIN |
| `DELETE /api/programas/**`        | SUPER_ADMIN |

---

## 7. INTEGRACIÓN RENIEC

### 7.1 Proveedor actual

El sistema usa **apisperu.com** como proxy hacia los datos del RENIEC peruano.

| Campo           | Valor                                              |
|-----------------|----------------------------------------------------|
| Proveedor       | apisperu.com                                       |
| Endpoint        | `GET https://dniruc.apisperu.com/api/v1/dni/{dni}?token={TOKEN}` |
| Autenticación   | Token en query parameter (`?token=...`)            |
| Formato         | JSON                                               |

**Respuesta exitosa de apisperu.com:**
```json
{
  "success": true,
  "dni": "12345678",
  "nombres": "JUAN CARLOS",
  "apellidoPaterno": "PÉREZ",
  "apellidoMaterno": "GARCÍA"
}
```

### 7.2 Variables de entorno

```bash
RENIEC_API_URL=https://dniruc.apisperu.com/api/v1
RENIEC_API_TOKEN=eyJ0eXAiOiJKV1QiLCJhbGciOiJIUzI1NiJ9...
RENIEC_PROVIDER=apisperu
```

### 7.3 Comportamiento ante fallas

Si el servicio RENIEC no está disponible (timeout, 503, token expirado), el backend retorna `503 Service Unavailable` con el mensaje `"Servicio RENIEC no disponible temporalmente"`. El frontend captura este estado y muestra el formulario en modo **ingreso manual**, permitiendo al postulante tipear su nombre y apellidos directamente.

### 7.4 Cambiar de proveedor

La interfaz `ReniecService` define el contrato:

```java
public interface ReniecService {
    ReniecResponse consultarDni(String dni);
}
```

Para agregar un nuevo proveedor (ej: `apis.net.pe`):

1. Crear `ApisNetPeReniecServiceImpl.java` en `service/impl/` implementando `ReniecService`.
2. Anotar la clase con `@Service("apisNetPe")`.
3. En `ReniecClientFactory`, agregar el caso al `switch` que lee `RENIEC_PROVIDER`.
4. Cambiar `RENIEC_PROVIDER=apisNetPe` en las variables de entorno.
5. No se requiere recompilar si se usa Spring Boot con beans condicionales (`@ConditionalOnProperty`).

---

## 8. VARIABLES DE ENTORNO

### 8.1 Backend (`application.properties` / variables de entorno)

| Variable           | Obligatoria | Descripción                                                         | Ejemplo                                                   |
|--------------------|-------------|---------------------------------------------------------------------|-----------------------------------------------------------|
| `MONGODB_URI`      | Sí          | URI de conexión a MongoDB Atlas                                     | `mongodb+srv://user:pass@cluster0.mongodb.net/cna_db`     |
| `JWT_SECRET`       | Sí          | Secreto para firmar tokens JWT (mín. 32 chars en producción)        | `m1Sup3rS3cr3t0CNA2026XyZ987654321`                       |
| `RENIEC_API_URL`   | Sí          | URL base del proveedor RENIEC                                       | `https://dniruc.apisperu.com/api/v1`                      |
| `RENIEC_API_TOKEN` | Sí          | Token de autenticación para apisperu.com                            | `eyJ0eXAiOiJKV1Qi...`                                     |
| `RENIEC_PROVIDER`  | No          | Selector de adaptador RENIEC (default: `apisperu`)                  | `apisperu`                                                |
| `PORT`             | No          | Puerto del servidor (Render lo inyecta automáticamente)             | `8080`                                                    |
| `FRONTEND_URL`     | No          | URL del frontend en producción (para CORS)                          | `https://cna-frontend.onrender.com`                       |

### 8.2 Frontend (`.env` / `.env.production`)

| Variable       | Obligatoria | Descripción                              | Ejemplo                                        |
|----------------|-------------|------------------------------------------|------------------------------------------------|
| `VITE_API_URL` | Sí          | URL base del backend sin barra final     | `http://localhost:8080` (dev) / `https://cna-backend.onrender.com` (prod) |

> **Importante:** Las variables de Vite que empiezan con `VITE_` se embeben en el bundle al momento del build. No incluya secretos en las variables del frontend.

---

## 9. INSTALACIÓN LOCAL

### 9.1 Requisitos previos

| Herramienta | Versión mínima | Verificar con          |
|-------------|----------------|------------------------|
| Java JDK    | 21             | `java -version`        |
| Maven       | 3.8            | `mvn -version`         |
| Node.js     | 18             | `node -v`              |
| npm         | 9              | `npm -v`               |
| Git         | 2.x            | `git --version`        |

### 9.2 Pasos de instalación

#### Paso 1 — Clonar el repositorio

```bash
git clone https://github.com/<org>/cna-system.git
cd cna-system
```

#### Paso 2 — Configurar el Backend

```bash
cd backend
```

Crear el archivo `src/main/resources/application-local.properties` (no commitear):

```properties
spring.data.mongodb.uri=mongodb+srv://<usuario>:<password>@cluster0.r0vgblr.mongodb.net/cna_db?retryWrites=true&w=majority
jwt.secret=miSecretoLocalDeDesarrollo2026
reniec.api.url=https://dniruc.apisperu.com/api/v1
reniec.api.token=TU_TOKEN_AQUI
reniec.provider=apisperu
```

#### Paso 3 — Compilar el Backend

```bash
mvn -DskipTests package
```

El artefacto queda en `target/cna-backend-1.0.0.jar`.

#### Paso 4 — Levantar el Backend

```bash
# Windows (PowerShell)
Start-Process java `
  -ArgumentList '-Dfile.encoding=UTF-8', `
                '-Dspring.profiles.active=local', `
                '-jar', 'target/cna-backend-1.0.0.jar' `
  -RedirectStandardOutput '..\..\logs\backend.log' `
  -NoNewWindow

# Linux / macOS
java -Dfile.encoding=UTF-8 -Dspring.profiles.active=local \
     -jar target/cna-backend-1.0.0.jar > ../../logs/backend.log 2>&1 &
```

Verificar que el servidor levantó:

```bash
# Windows
Test-NetConnection -ComputerName localhost -Port 8080

# Linux / macOS
curl -s http://localhost:8080/api/programas/activos
```

#### Paso 5 — Configurar el Frontend

```bash
cd ../frontend
```

Crear el archivo `.env.local`:

```bash
VITE_API_URL=http://localhost:8080
```

#### Paso 6 — Instalar dependencias del Frontend

```bash
npm install
```

#### Paso 7 — Levantar el Frontend (modo desarrollo)

```bash
npm run dev
```

La aplicación queda disponible en `http://localhost:5173`.

#### Paso 8 — Crear usuario administrador inicial

Si la colección `usuarios` está vacía, ejecutar el script de inicialización:

```bash
cd ../scripts
python reset_admin.py
```

Credenciales por defecto: `admin` / `cna2026` (cambiar tras el primer login).

### 9.3 Inicio rápido (Windows)

Hacer doble clic en `iniciar.cmd` en la raíz del proyecto. El script:

1. Compila el backend con Maven.
2. Lanza el JAR en segundo plano redirigiendo la salida a `logs\backend.log`.
3. Abre el frontend en modo servidor estático (Python `http.server`) si existe el build, o ejecuta `npm run dev` si no.
4. Abre `http://localhost:5173` en el navegador predeterminado.

```batch
@echo off
echo [CNA] Iniciando Sistema...
cd /d %~dp0

echo [1/3] Compilando backend...
cd backend
call mvn -DskipTests -q package
if errorlevel 1 (echo ERROR: Fallo la compilacion del backend & pause & exit /b 1)

echo [2/3] Iniciando backend en segundo plano...
start "CNA Backend" /B java -Dfile.encoding=UTF-8 ^
  -Dspring.profiles.active=local ^
  -jar target\cna-backend-1.0.0.jar ^
  > ..\logs\backend.log 2>&1

echo [3/3] Iniciando frontend...
cd ..\frontend
if exist dist (
  python -m http.server 5173 --directory dist
) else (
  npm run dev
)
```

---

## 10. DESPLIEGUE EN RENDER

### 10.1 Backend como Web Service

1. Desde el [Dashboard de Render](https://dashboard.render.com), crear un nuevo **Web Service**.
2. Conectar el repositorio de GitHub y seleccionar la rama `main`.
3. Configurar el servicio:

| Campo               | Valor                                               |
|---------------------|-----------------------------------------------------|
| **Name**            | `cna-backend`                                       |
| **Environment**     | `Java`                                              |
| **Build Command**   | `cd backend && mvn -DskipTests package`             |
| **Start Command**   | `java -Dfile.encoding=UTF-8 -jar backend/target/cna-backend-1.0.0.jar` |
| **Plan**            | Free (o Starter para mayor disponibilidad)          |

> **Alternativa recomendada:** Si Maven no puede resolver dependencias en el build de Render (error de acceso a Maven Central), usar un **Dockerfile** que solo copia el WAR precompilado:
>
> ```dockerfile
> FROM eclipse-temurin:21-jre-alpine
> WORKDIR /app
> COPY backend/target/cna-backend-1.0.0.jar app.jar
> EXPOSE 8080
> ENTRYPOINT ["java", "-Dfile.encoding=UTF-8", "-jar", "app.jar"]
> ```
>
> Luego commitear el JAR precompilado y seleccionar tipo **Docker** en Render.

4. Agregar las variables de entorno en la sección **Environment**:

```
MONGODB_URI        = mongodb+srv://...
JWT_SECRET         = <secreto-largo-y-aleatorio>
RENIEC_API_URL     = https://dniruc.apisperu.com/api/v1
RENIEC_API_TOKEN   = <token-apisperu>
RENIEC_PROVIDER    = apisperu
FRONTEND_URL       = https://cna-frontend.onrender.com
```

5. Desplegar y esperar. La URL del servicio será algo como `https://cna-backend.onrender.com`.

### 10.2 Frontend como Static Site

1. Crear un nuevo **Static Site** en Render.
2. Conectar el mismo repositorio.
3. Configurar:

| Campo                   | Valor                        |
|-------------------------|------------------------------|
| **Name**                | `cna-frontend`               |
| **Build Command**       | `cd frontend && npm install && npm run build` |
| **Publish Directory**   | `frontend/dist`              |

4. Agregar variable de entorno:

```
VITE_API_URL = https://cna-backend.onrender.com
```

5. Agregar regla de redirección para el SPA (evita 404 en rutas del frontend):

| Source  | Destination  | Action |
|---------|--------------|--------|
| `/*`    | `/index.html`| `200`  |

> Esta regla se configura en la pestaña **Redirects/Rewrites** del Static Site en Render.

### 10.3 Flujo de redeploy

Cada push a `main` dispara un redeploy automático en Render. Para un redeploy manual:

```bash
# Usando la CLI de Render (opcional)
render deploy --service cna-backend

# O via el Dashboard: Deploy > Manual Deploy > Deploy latest commit
```

---

## 11. SOLUCIÓN DE PROBLEMAS FRECUENTES

### 11.1 Pantalla en blanco al acceder a rutas de administración

**Síntoma:** Al navegar directamente a `/admin/dashboard` o al recargar la página, el navegador muestra una página en blanco o un error 404.

**Causa:** El servidor está sirviendo los archivos estáticos del build pero no tiene configurada la redirección SPA. Las rutas como `/admin/dashboard` no corresponden a ningún archivo físico en `dist/`.

**Solución en Render (producción):**
Agregar la regla en **Redirects/Rewrites**: `/* → /index.html` con código **200** (rewrite, no redirect).

**Solución en desarrollo local con servidor Python:**
Usar `serve.py` incluido en la raíz del proyecto en lugar de `python -m http.server`:

```python
# serve.py
import http.server
import socketserver
import os

class SPAHandler(http.server.SimpleHTTPRequestHandler):
    def do_GET(self):
        path = self.translate_path(self.path)
        if not os.path.exists(path) or os.path.isdir(path):
            self.path = '/index.html'
        return super().do_GET()

os.chdir('frontend/dist')
with socketserver.TCPServer(("", 5173), SPAHandler) as httpd:
    print("Servidor SPA corriendo en http://localhost:5173")
    httpd.serve_forever()
```

---

### 11.2 Login falla — credenciales correctas pero retorna 401

**Síntoma:** Al ingresar las credenciales correctas, el sistema devuelve `401 Unauthorized`.

**Pasos de diagnóstico:**

1. Verificar que el usuario existe en MongoDB:

```javascript
// En MongoDB Compass o Atlas Data Explorer
db.usuarios.findOne({ "username": "admin" })
```

2. Si el documento no existe o el hash está corrupto, ejecutar el script de reset:

```python
# scripts/reset_admin.py
from pymongo import MongoClient
import bcrypt
import os

uri = os.environ.get("MONGODB_URI", "mongodb+srv://...")
client = MongoClient(uri)
db = client["cna_db"]

password_hash = bcrypt.hashpw(b"cna2026", bcrypt.gensalt(10)).decode("utf-8")

db.usuarios.update_one(
    {"username": "admin"},
    {"$set": {
        "username": "admin",
        "password": password_hash,
        "rol": "SUPER_ADMIN",
        "nombre": "Administrador Principal",
        "activo": True
    }},
    upsert=True
)
print("Usuario admin reiniciado correctamente.")
```

Ejecutar:
```bash
pip install pymongo bcrypt
python scripts/reset_admin.py
```

3. Verificar que `JWT_SECRET` tiene el mismo valor en el servidor activo (un cambio borra todas las sesiones activas).

---

### 11.3 RENIEC devuelve 503 o error de conexión

**Síntoma:** El campo DNI muestra "Servicio RENIEC no disponible" aunque el DNI es válido.

**Diagnóstico:**

```bash
# Probar el endpoint directamente
curl "https://dniruc.apisperu.com/api/v1/dni/12345678?token=TU_TOKEN"
```

**Posibles causas y soluciones:**

| Causa                                | Solución                                              |
|--------------------------------------|-------------------------------------------------------|
| `RENIEC_PROVIDER` no es `apisperu`   | Verificar la variable de entorno en Render o `.env`   |
| Token de apisperu.com expirado       | Renovar el token en el panel de apisperu.com          |
| IP del servidor bloqueada por RENIEC | Cambiar a otro proveedor o usar proxy                 |
| Red corporativa bloquea el dominio   | Usar conexión directa o VPN                           |

**Comportamiento esperado ante falla:** El frontend debe mostrar el formulario en modo manual. Si no lo hace, verificar que `src/components/forms/DniLookup.jsx` maneja correctamente el status 503 del servicio.

---

### 11.4 Caracteres con acentos corruptos (ej: `Ã©` en lugar de `é`)

**Síntoma:** Los nombres con acentos o la letra ñ aparecen con caracteres extraños en las respuestas del backend o en los archivos exportados.

**Causa:** La JVM inicia con un encoding diferente a UTF-8 (problema frecuente en servidores Windows o en Render sin configurar).

**Solución:** Agregar el flag de JVM al comando de inicio:

```bash
java -Dfile.encoding=UTF-8 -jar target/cna-backend-1.0.0.jar
```

En Render, el **Start Command** debe incluir este flag:

```
java -Dfile.encoding=UTF-8 -jar backend/target/cna-backend-1.0.0.jar
```

Verificar también que los archivos `.java`, `.properties` y `.json` están guardados en UTF-8 (en VS Code, ver la esquina inferior derecha).

---

### 11.5 El backend no conecta a MongoDB Atlas

**Síntoma:** El backend arranca pero falla con `com.mongodb.MongoTimeoutException` o `Connection refused`.

**Diagnóstico:**

1. Verificar que `MONGODB_URI` está correctamente configurada (sin espacios, comillas, o caracteres especiales sin escapar).
2. En MongoDB Atlas → **Network Access**: verificar que la IP del servidor Render (o `0.0.0.0/0` para pruebas) está en la whitelist.
3. Verificar credenciales en Atlas → **Database Access**.
4. Comprobar que el nombre de la base de datos en la URI (`/cna_db`) coincide con el que usa Spring (`spring.data.mongodb.database`).

---

### 11.6 `mvn package` falla en el build de Render con errores de descarga

**Síntoma:** El build de Render termina con `Could not transfer artifact ... from central`.

**Causa:** Los servidores de build de Render en el plan gratuito tienen acceso a internet restringido o inestable hacia Maven Central.

**Solución definitiva:** Compilar el JAR localmente, commitear el archivo `.jar` precompilado y usar un Dockerfile que solo lo copia (ver sección 10.1).

```bash
# Compilar localmente
cd backend
mvn -DskipTests package

# Commitear el JAR (agregar excepción en .gitignore si target/ está ignorado)
git add target/cna-backend-1.0.0.jar
git commit -m "build: actualizar JAR precompilado para deploy en Render"
git push
```

---

*Fin del Manual Técnico — Sistema CNA · IEST Andrés Avelino Cáceres Dorregaray · v1.0.0*
