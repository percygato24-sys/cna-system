# Manual de Funcionamiento del Sistema CNA
## IEST Andrés Avelino Cáceres Dorregaray

**Versión:** 1.0  
**Fecha:** Diciembre 2026  
**Audiencia:** Administrador técnico / Supervisor de sistemas

---

## 1. RESUMEN EJECUTIVO

### 1.1 Propósito del sistema

El Sistema Web de Inscripción y Registro de Postulantes al CNA permite al IEST Andrés Avelino Cáceres Dorregaray gestionar digitalmente todo el proceso de admisión: desde que un postulante ingresa su DNI en el portal hasta que el administrador confirma su inscripción y genera reportes.

Elimina el proceso manual en papel, reduce errores de registro y centraliza la información de todos los postulantes en una base de datos en la nube.

### 1.2 Dos interfaces del sistema

| Interfaz | Usuarios | Acceso |
|---|---|---|
| **Portal del Postulante** | Personas que desean inscribirse | Público, sin contraseña |
| **Panel Administrativo** | Personal del IEST autorizado | Protegido con usuario y contraseña |

Ambas interfaces se abren en el mismo navegador web, en la misma dirección (`http://localhost:5173`). El sistema muestra la vista correcta según si el usuario ha iniciado sesión como administrador o no.

### 1.3 Tecnologías usadas

| Componente | Tecnología | Explicación simple |
|---|---|---|
| Pantallas web | React + Vite | El "frontend": lo que ve el usuario en el navegador |
| Lógica del negocio | Spring Boot (Java) | El "backend": procesa las reglas, valida datos, responde peticiones |
| Base de datos | MongoDB Atlas | Almacena toda la información en la nube (servidores de MongoDB Inc.) |
| Verificación de DNI | apisperu.com | Servicio externo que consulta RENIEC y devuelve el nombre del titular |
| Seguridad de acceso | JWT (JSON Web Token) | "Tarjeta de acceso digital" que el sistema emite al administrador al iniciar sesión |

### 1.4 Estado actual

El sistema está **funcionando localmente** (en el equipo del IEST) y **listo para desplegarse en Render** (nube pública). La base de datos ya es remota: vive en MongoDB Atlas y es accesible desde cualquier conexión a internet.

---

## 2. FLUJO COMPLETO DEL SISTEMA

### Flujo 1 — Inscripción de un postulante

```
[Postulante] abre el portal en http://localhost:5173
        │
        ▼
Ingresa su número de DNI
        │
        ▼
[Sistema] consulta apisperu.com (RENIEC)
        │
        ├── Éxito: nombres y apellidos se llenan automáticamente
        └── Fallo (token expirado / sin conexión): el postulante ingresa su nombre manualmente
        │
        ▼
Postulante selecciona:
  • Programa al que postula
  • Convocatoria activa
  • Datos de contacto (teléfono, correo, dirección)
        │
        ▼
[Sistema] valida antes de guardar:
  ✔ ¿Existe convocatoria activa para ese programa?
  ✔ ¿El DNI ya tiene inscripción en ese programa y convocatoria? (evita duplicados)
  ✔ ¿El DNI tiene exactamente 8 dígitos?
        │
        ├── Validación fallida: muestra mensaje de error al postulante, no guarda nada
        │
        └── Validación exitosa:
              │
              ▼
        Crea dos registros en MongoDB:
          • Colección "postulantes": datos personales del postulante
          • Colección "inscripciones": programa, convocatoria, estado=PENDIENTE
              │
              ▼
        Genera código único de inscripción (ej: CNA-2026-00042)
              │
              ▼
        Muestra pantalla de confirmación con:
          • Código de inscripción
          • Nombre completo registrado
          • Programa y convocatoria
          • Instrucción de próximos pasos
```

> **📌 Nota importante:** El postulante NO crea contraseña ni cuenta. Solo recibe un código. El seguimiento posterior lo realiza el administrador.

---

### Flujo 2 — Gestión administrativa

```
[Administrador] abre http://localhost:5173/admin
        │
        ▼
Ingresa usuario y contraseña
        │
        ▼
[Sistema] verifica contraseña (BCrypt) y emite token JWT
  • Validez: 24 horas
  • Si expira: el sistema pide iniciar sesión de nuevo automáticamente
        │
        ▼
Dashboard principal — estadísticas en tiempo real:
  • Total de inscripciones (por estado)
  • Postulantes por programa
  • Inscripciones de hoy
  • Convocatorias activas
        │
        ▼
Acciones disponibles:
  ┌─────────────────────────────────────────────────────────────┐
  │  BUSCAR postulante                                          │
  │    → Buscar por DNI, nombre o código de inscripción         │
  │    → Ver ficha completa del postulante                      │
  │    → Ver todas sus inscripciones                            │
  ├─────────────────────────────────────────────────────────────┤
  │  CONFIRMAR inscripción                                      │
  │    → Estado cambia: PENDIENTE → CONFIRMADA                  │
  │    → Se registra en auditoría: quién confirmó y cuándo      │
  ├─────────────────────────────────────────────────────────────┤
  │  ANULAR inscripción                                         │
  │    → Estado cambia: PENDIENTE/CONFIRMADA → ANULADA          │
  │    → El registro NO se borra; solo cambia su estado         │
  │    → Se registra en auditoría                               │
  ├─────────────────────────────────────────────────────────────┤
  │  REPORTES                                                   │
  │    → Exportar lista de inscritos a Excel (.xlsx)            │
  │    → Exportar a PDF                                         │
  │    → Ver historial de auditoría                             │
  └─────────────────────────────────────────────────────────────┘
```

---

## 3. COMPONENTES DEL SISTEMA

| Componente | Tecnología | Función | Puerto / Ubicación |
|---|---|---|---|
| Portal del postulante | React + Vite | Formulario de inscripción pública | `localhost:5173` |
| Panel administrativo | React + Vite | Gestión de inscripciones y reportes | `localhost:5173/admin` |
| API REST (backend) | Spring Boot (Java 21) | Lógica de negocio, validaciones, seguridad | `localhost:8080` |
| Base de datos | MongoDB Atlas | Almacenamiento persistente en la nube | Cloud (Atlas) |
| Verificación de DNI | apisperu.com | Consulta RENIEC por DNI | Externo (internet) |

### Colecciones en MongoDB Atlas

| Colección | Contenido |
|---|---|
| `postulantes` | Datos personales: DNI, nombre, teléfono, correo, dirección |
| `inscripciones` | Programa, convocatoria, estado, fecha, código único |
| `convocatorias` | Períodos activos por programa |
| `usuarios` | Cuentas de administradores (contraseña como hash BCrypt) |
| `auditoria` | Registro inmutable de cada acción administrativa |

---

## 4. SEGURIDAD

### 4.1 Contraseñas de administradores

Las contraseñas **nunca se guardan en texto plano**. El sistema almacena únicamente el hash BCrypt, que es un valor cifrado unidireccional. Ni el propio sistema puede "ver" la contraseña original; solo puede verificar si la que se escribe coincide con el hash.

### 4.2 Token JWT (acceso al panel admin)

Al iniciar sesión, el sistema emite un token JWT (JSON Web Token) con validez de **24 horas**. Este token viaja en cada petición del panel administrativo y el backend lo verifica antes de ejecutar cualquier operación. Si alguien obtuviera el token sin la contraseña, solo tendría acceso durante esas 24 horas; al expirar, se bloquea automáticamente.

### 4.3 Token RENIEC (apisperu.com)

El token de acceso a la API de RENIEC **nunca llega al navegador del usuario**. Solo existe en el backend (Java). Cuando el postulante ingresa un DNI, su navegador le pregunta al backend del IEST, y es el backend quien consulta a apisperu.com usando el token guardado en la configuración del servidor. El postulante nunca ve ni puede usar ese token.

### 4.4 Prevención de duplicados

El sistema rechaza una inscripción si ya existe otro registro con el mismo DNI para el mismo programa y la misma convocatoria. Esta verificación ocurre en el backend antes de guardar, independientemente de lo que el navegador haga.

### 4.5 Eliminación lógica

Anular una inscripción **no elimina el registro de la base de datos**. El registro permanece con estado `ANULADA`. Esto garantiza trazabilidad: siempre es posible saber que esa persona intentó inscribirse, quién anuló su inscripción y cuándo.

---

## 5. ESTADOS DE UNA INSCRIPCIÓN

### Diagrama de estados

```
                    ┌─────────────┐
   Nueva inscripción│             │
  ────────────────► │  PENDIENTE  │
                    │             │
                    └──────┬──────┘
                           │
              ┌────────────┴────────────┐
              │                         │
     Admin confirma               Admin anula
              │                         │
              ▼                         ▼
     ┌─────────────────┐       ┌───────────────┐
     │   CONFIRMADA    │       │    ANULADA    │
     │                 │       │               │
     └────────┬────────┘       └───────────────┘
              │
       Admin anula
              │
              ▼
     ┌───────────────┐
     │    ANULADA    │
     └───────────────┘
```

### Descripción de cada estado

| Estado | Significado | Acciones disponibles para el admin |
|---|---|---|
| **PENDIENTE** | Inscripción recibida, aún no revisada | Confirmar, Anular |
| **CONFIRMADA** | El administrador verificó y aceptó la inscripción | Anular |
| **ANULADA** | Inscripción descartada (no se borra el registro) | Solo consulta; no se puede reactivar |

> **📌 Nota:** Una inscripción ANULADA no puede volver a PENDIENTE ni a CONFIRMADA desde la interfaz actual. Si un postulante necesita reinscribirse, debe hacerlo desde el portal, generando una nueva inscripción con un nuevo código.

---

## 6. MANTENIMIENTO

### 6.1 Inicio del sistema (cada vez que se enciende el equipo)

El sistema no se inicia solo al encender el equipo. Debe lanzarse manualmente.

**Pasos:**

1. Abrir la carpeta del proyecto `cna-system`
2. Hacer doble clic en `iniciar.cmd`
3. Esperar aproximadamente **20 segundos** mientras el backend carga
4. Abrir el navegador en `http://localhost:5173`

> **📌 Si aparece "No se puede acceder a este sitio"**, esperar 10 segundos más y recargar. El backend de Spring Boot puede tardar hasta 30 segundos en la primera carga.

---

### 6.2 Si el inicio de sesión en el panel admin no funciona

El usuario administrador vive en la colección `usuarios` de MongoDB Atlas. En algunos casos (reinstalación, limpieza de base de datos) ese registro puede no existir.

**Solución:** ejecutar el script de reset incluido en el proyecto.

```
python reset_admin.py
```

Este script crea (o restaura) el usuario administrador con las credenciales por defecto definidas en `reset_admin.py`. Verificar ese archivo para saber el usuario y contraseña que crea.

> **⚠️ Cambiar la contraseña inmediatamente después** desde el panel administrativo (Configuración → Cambiar contraseña).

---

### 6.3 Respaldo de datos

**Automático:** MongoDB Atlas realiza respaldos automáticos diarios sin intervención del administrador. Los respaldos se conservan según el plan contratado (en el plan gratuito M0, el respaldo es limitado; en planes pagos se tienen snapshots con retención configurable).

**Manual desde el sistema:** en el módulo **Reportes**, usar la función **Exportar Excel** para obtener un archivo `.xlsx` con todos los postulantes e inscripciones del período seleccionado. Guardar ese archivo en una carpeta local o en Drive.

**Desde MongoDB Atlas (avanzado):**
1. Ingresar a [cloud.mongodb.com](https://cloud.mongodb.com)
2. Seleccionar el clúster `Cluster0`
3. Ir a la pestaña **Backup** para restaurar un snapshot anterior

---

### 6.4 Actualizar el sistema

Cada vez que un desarrollador modifique el código fuente:

**Backend (Java / Spring Boot):**

```
mvn -DskipTests package
```

Esto genera un nuevo archivo `.jar` en la carpeta `target/`. Reemplazar el JAR anterior y reiniciar el sistema (`iniciar.cmd`).

**Frontend (React):**

```
npm run build
```

Esto genera una nueva versión del frontend en la carpeta `dist/`. El servidor `serve.py` incluido sirve automáticamente el contenido de esa carpeta; no requiere reinicio adicional, solo recargar el navegador.

---

## 7. REGISTRO DE AUDITORÍA

Toda acción administrativa queda registrada automáticamente en la colección `auditoria` de MongoDB. No es posible desactivar este registro desde la interfaz.

### Datos registrados por cada acción

| Campo | Contenido |
|---|---|
| `usuario` | Nombre de usuario del administrador que realizó la acción |
| `accion` | Tipo de acción: CONFIRMAR, ANULAR, EDITAR, CREAR_USUARIO, etc. |
| `fecha` | Fecha y hora exacta (zona horaria UTC) |
| `registro_afectado` | ID del documento afectado (inscripción, usuario, etc.) |
| `detalle` | Descripción adicional del cambio realizado |

### Cómo consultar la auditoría

1. Iniciar sesión en el Panel Administrativo
2. Ir al módulo **Reportes**
3. Seleccionar la pestaña **Auditoría**
4. Filtrar por rango de fechas o por usuario si es necesario

> **📌 El historial de auditoría no puede editarse ni borrarse desde la interfaz del sistema.** Cualquier modificación directa en MongoDB Atlas debe quedar documentada y autorizada.

---

## 8. LIMITACIONES CONOCIDAS

| Limitación | Impacto | Solución recomendada |
|---|---|---|
| El servidor local no se inicia automáticamente al encender el equipo | Debe ejecutarse `iniciar.cmd` manualmente en cada sesión | Para uso continuo, desplegar en Render (ver `README.md`) |
| El token de RENIEC (apisperu.com) puede expirar | El campo de nombre no se llena automáticamente; el postulante debe ingresarlo a mano | Renovar el token en [apisperu.com/admin/dniruc](https://apisperu.com/admin/dniruc) y actualizar el valor en `application.properties` |
| Sin HTTPS en localhost | La conexión local no está cifrada (solo afecta a la red local) | Usar Render u otro proveedor cloud para cifrado TLS en producción |
| Plan gratuito de MongoDB Atlas (M0) | Límite de almacenamiento y sin snapshots avanzados | Migrar a plan pago M10+ si el volumen de postulantes crece |
| Una inscripción ANULADA no puede reactivarse | El postulante debe inscribirse de nuevo si fue anulado por error | Registrar una nueva inscripción desde el portal; la anterior queda en auditoría |

---

## APÉNDICE — Glosario

| Término | Significado |
|---|---|
| **JWT** | JSON Web Token. Credencial digital cifrada que el sistema emite al admin al iniciar sesión. Válida por 24 horas. |
| **BCrypt** | Algoritmo de cifrado unidireccional para contraseñas. No puede revertirse para obtener la contraseña original. |
| **MongoDB Atlas** | Servicio en la nube de MongoDB Inc. que almacena la base de datos del sistema. Accesible desde internet. |
| **API REST** | Interfaz de comunicación entre el frontend (navegador) y el backend (Java). Usa protocolo HTTP. |
| **React / Vite** | Herramientas de desarrollo web para construir la interfaz visual del sistema. |
| **Spring Boot** | Framework Java que contiene la lógica de negocio, validaciones y seguridad del sistema. |
| **apisperu.com** | Proveedor peruano de APIs para consulta de RENIEC (DNI) y SUNAT (RUC). Requiere token de acceso. |
| **Colección** | Equivalente a una "tabla" en bases de datos relacionales. MongoDB usa colecciones en lugar de tablas. |
| **Hash** | Resultado del cifrado unidireccional de una contraseña. El sistema solo guarda el hash, nunca la contraseña. |
| **Eliminación lógica** | Marcar un registro como inactivo/anulado sin borrarlo físicamente de la base de datos. |

---

*Manual generado para uso interno del IEST Andrés Avelino Cáceres Dorregaray. Versión 1.0 — Diciembre 2026.*
