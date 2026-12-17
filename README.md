# Sistema CNA — IEST «Andrés Avelino Cáceres Dorregaray»

**Sistema Web de Inscripción y Registro de Postulantes al Centro de Nivelación Académica**

Instituto de Educación Superior Tecnológico Público «Andrés Avelino Cáceres Dorregaray» — Valle Grande, Huancayo, Junín.

---

## Stack tecnológico

| Capa | Tecnología |
|------|-----------|
| Frontend | React 18 + Vite + Tailwind CSS |
| Backend | Spring Boot 3 + Java 21 + Maven |
| Base de datos | MongoDB Atlas |
| Autenticación | JWT + BCrypt |
| RENIEC | apisperu.com (dniruc.apisperu.com) |
| Despliegue | Render (backend + frontend) |

---

## Inicio rápido (local)

### Requisitos
- Java 21+
- Maven 3.8+
- Node.js 18+
- Python 3.8+ (para el servidor SPA local)

### 1. Clonar el repositorio
```bash
git clone https://github.com/percygato24-sys/cna-system.git
cd cna-system
```

### 2. Configurar variables de entorno

**Backend** — editar `backend/src/main/resources/application.properties` o crear variables de entorno:
```
MONGODB_URI=mongodb+srv://...
JWT_SECRET=tu-secreto
RENIEC_API_TOKEN=tu-token-apisperu
```

**Frontend** — crear `frontend/.env.local`:
```
VITE_API_URL=http://localhost:8080/api
```

### 3. Compilar y ejecutar backend
```bash
cd backend
mvn -DskipTests package
java -Dfile.encoding=UTF-8 -jar target/cna-backend-1.0.0.jar
```

### 4. Compilar y ejecutar frontend
```bash
cd frontend
npm install
npm run build
cd ..
python serve.py
```

### 5. Acceder al sistema
- **Portal postulante:** http://localhost:5173
- **Panel admin:** http://localhost:5173/admin/login
- **Credenciales:** admin / Admin2024#

> **Atajo:** doble clic en `iniciar.cmd` para levantar todo automáticamente.

---

## Despliegue en Render

Ver instrucciones completas en [`docs/MANUAL_TECNICO.md`](docs/MANUAL_TECNICO.md) → sección 10.

### Variables de entorno en Render (Backend)

| Variable | Valor |
|----------|-------|
| `MONGODB_URI` | Cadena de conexión Atlas |
| `JWT_SECRET` | Clave secreta larga |
| `RENIEC_PROVIDER` | `apisperu` |
| `RENIEC_API_URL` | `https://dniruc.apisperu.com/api/v1/dni` |
| `RENIEC_API_TOKEN` | Token de apisperu.com |
| `FRONTEND_URL` | URL del frontend en Render |

### Variables de entorno en Render (Frontend)

| Variable | Valor |
|----------|-------|
| `VITE_API_URL` | URL del backend en Render + `/api` |

---

## Estructura del proyecto

```
cna-system/
├── backend/          # Spring Boot API REST
├── frontend/         # React + Vite
├── docs/             # Manuales
│   ├── MANUAL_TECNICO.md
│   ├── MANUAL_USUARIO.md
│   └── MANUAL_FUNCIONAMIENTO.md
├── serve.py          # Servidor SPA para uso local
├── iniciar.cmd       # Script de inicio rápido (Windows)
├── reset_admin.py    # Script de emergencia para recrear admin
└── render.yaml       # Configuración de Render
```

---

## Colecciones MongoDB

| Colección | Propósito |
|-----------|-----------|
| `usuarios` | Administradores del sistema |
| `postulantes` | Datos personales (DNI, nombre) |
| `inscripciones` | Registro de inscripciones |
| `programas_estudio` | Carreras disponibles |
| `convocatorias` | Periodos de inscripción |
| `auditoria` | Log de acciones administrativas |

---

## Programas disponibles

1. Computación e Informática
2. Administración de Empresas
3. Enfermería Técnica
4. Contabilidad
5. Mecánica Automotriz

Cada programa tiene 3 niveles: Básico, Intermedio y Avanzado (2 meses cada uno).

---

## Documentación

- [Manual Técnico](docs/MANUAL_TECNICO.md)
- [Manual de Usuario](docs/MANUAL_USUARIO.md)
- [Manual de Funcionamiento](docs/MANUAL_FUNCIONAMIENTO.md)
