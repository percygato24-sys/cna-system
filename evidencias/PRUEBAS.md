# Evidencias de pruebas — Etapas 6 a 10

Fecha: 2026-12-16 · Backend Spring Boot 3.3.5 (Java 21) · MongoDB Atlas (`cna_database`, cluster0.x7ksxcj) · Frontend React 19 + Vite.

## Compilación y build

| Verificación | Resultado |
|---|---|
| `mvn clean compile` (backend) | OK, sin errores |
| `mvn -DskipTests package` (backend) | BUILD SUCCESS — `backend/target/cna-backend-1.0.0.jar` |
| `npm run build` (frontend) | OK — bundle `dist/` generado (1.1 MB JS) |

## Pruebas funcionales contra la API real (puerto 8080)

| # | Prueba | Resultado |
|---|---|---|
| 1 | Login `admin / Admin2024#` | OK — rol SUPER_ADMIN, JWT emitido |
| 2 | `GET /api/auth/me` con token | OK — `admin / SUPER_ADMIN` |
| 3 | `GET /api/admin/dashboard` | OK — totalPostulantes=0→1, programas=5 (datos reales de Atlas) |
| 4 | Nombres/descripciones de los 5 programas en UTF-8 | OK — ver `programas_response.json` |
| 5 | Convocatoria activa leída de MongoDB | OK — `Convocatoria CNA 2026-I` (CNA-2024-I) |
| 6 | `GET /api/reniec/consultar/12345678` sin token de proveedor | HTTP 503 con mensaje informativo (adaptador listo, falta credencial) |
| 7 | `POST /api/inscripciones/registrar` | OK — código `CNA-2026-648053`, estado PENDIENTE |
| 8 | Registro duplicado (mismo DNI + programa + convocatoria) | HTTP 409 rechazado |
| 9 | DNI de 4 dígitos | HTTP 400 por validación `@Pattern` |
| 10 | Consulta pública por DNI + código | OK — `Rosa María Quispe Torres` (ver `inscripcion_response.json`) |
| 11 | Búsqueda administrativa por DNI (`?q=`) | OK — 1 coincidencia vía MongoTemplate |
| 12 | Edición de inscripción (`PUT /api/inscripciones/{id}`) | OK — nombres y celular actualizados |
| 13 | Cambio de estado a CONFIRMADA | OK |
| 14 | Dashboard tras los cambios | OK — postulantes=1, inscripciones hoy=1, confirmadas=1 |
| 15 | `GET /api/reportes/por-programa` y `/api/reportes/auditoria` | OK — conteos reales y auditoría (`PUBLICO/CREATE`, `admin/UPDATE`) |
| 16 | Exportación Excel (Apache POI) y PDF (iText) | OK — `postulantes_cna.xlsx` (3 808 B) y `postulantes_cna.pdf` (1 524 B) |
| 17 | Crear usuario ADMIN, desactivarlo y probar su login | OK — cuenta `secretaria.cna` creada, login inactivo rechazado con 401 |
| 18 | `GET /api/admin/dashboard` sin token | HTTP 403 rechazado |

## Archivos de evidencia

- `evidencias/programas_response.json` — catálogo real desde MongoDB (UTF-8 correcto).
- `evidencias/inscripcion_response.json` — inscripción de prueba consultada públicamente.
- `evidencias/convocatorias_response.json` — convocatoria activa.
- `evidencias/reniec_sin_token.txt` y `reniec_body.json` — HTTP 503 y cuerpo del mensaje.
- `evidencias/postulantes_cna.xlsx` / `postulantes_cna.pdf` — exportaciones generadas.
- `evidencias/backend.log` — arranque del backend conectado al replica set de Atlas.
- `evidencias/pruebas_api.txt` — salida cruda del script `pruebas_api.ps1`.

## Notas

- La unicidad de inscripción está protegida dos veces: chequeo de servicio y `@CompoundIndex` único en MongoDB.
- La anulación usa eliminación lógica (`estado=ANULADA`, `activo=false`); el historial se conserva.
- RENIEC funciona con la interfaz `ReniecService` + adaptador `ApisNetPeReniecAdapter`; basta configurar `RENIEC_API_URL` y `RENIEC_API_TOKEN` para activar la consulta real.
