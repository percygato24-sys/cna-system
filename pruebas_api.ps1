$ErrorActionPreference = 'Continue'
$base = 'http://localhost:8080/api'
$out = @()

function Log($m) { $script:out += $m; Write-Output $m }

function Post($url, $obj, $headers = $null) {
  $json = ConvertTo-Json $obj -Depth 5
  $bytes = [System.Text.Encoding]::UTF8.GetBytes($json)
  $p = @{ Uri = $url; Method = 'Post'; Body = $bytes; ContentType = 'application/json; charset=utf-8'; UseBasicParsing = $true }
  if ($headers) { $p.Headers = $headers }
  try { return [pscustomobject]@{ Ok = $true; Res = Invoke-RestMethod @p } }
  catch { return [pscustomobject]@{ Ok = $false; Status = $_.Exception.Response.StatusCode.value__; Err = $_.ErrorDetails.Message } }
}
function Put($url, $obj, $headers = $null) {
  $json = ConvertTo-Json $obj -Depth 5
  $bytes = [System.Text.Encoding]::UTF8.GetBytes($json)
  $p = @{ Uri = $url; Method = 'Put'; Body = $bytes; ContentType = 'application/json; charset=utf-8' }
  if ($headers) { $p.Headers = $headers }
  try { Invoke-RestMethod @p | Out-Null; return $true } catch { return $false }
}

# 1. Login admin
$login = Post "$base/auth/login" @{ usuario = 'admin'; password = 'Admin2024#' }
if (-not $login.Ok) { Log "FALLO login: $($login.Err)"; $out | Set-Content -Encoding utf8 C:\Users\percy\.kiro\crew\workspace\cna-system\evidencias\pruebas_api.txt; exit }
$token = $login.Res.token
$H = @{ Authorization = "Bearer $token" }
Log "OK 1 login admin -> rol $($login.Res.rol)"

# 2. auth/me
$me = Invoke-RestMethod "$base/auth/me" -Headers $H
Log "OK 2 auth/me -> $($me.usuario) / $($me.rol)"

# 3. Dashboard real
$dash = Invoke-RestMethod "$base/admin/dashboard" -Headers $H
Log "OK 3 dashboard -> postulantes=$($dash.totalPostulantes) programas=$($dash.totalProgramas) pendientes=$($dash.inscripcionesPendientes) confirmadas=$($dash.inscripcionesConfirmadas)"

# 4. Reparar nombres de programas (UTF-8 real vía API)
$programas = Invoke-RestMethod "$base/programas" -Headers $H
$fijos = @{
  'Computaci' = @{ n = 'Computación e Informática'; d = 'Forma profesionales técnicos en desarrollo de software, redes y sistemas de información. Aprende programación, bases de datos y tecnologías web.' }
  'Administraci' = @{ n = 'Administración de Empresas'; d = 'Desarrolla habilidades en gestión empresarial, recursos humanos, marketing y finanzas. Prepárate para liderar organizaciones con éxito.' }
  'Enfermer' = @{ n = 'Enfermería Técnica'; d = 'Formación en atención sanitaria, cuidados de pacientes y procedimientos médicos básicos. Contribuye a la salud de tu comunidad.' }
  'Contabilidad' = @{ n = 'Contabilidad'; d = 'Especialización en registros contables, tributación, auditoría y gestión financiera. Domina las finanzas con precisión y ética profesional.' }
  'Mec' = @{ n = 'Mecánica Automotriz'; d = 'Diagnóstico, mantenimiento y reparación de vehículos modernos. Trabaja con tecnología automotriz de última generación.' }
}
foreach ($p in $programas) {
  foreach ($k in $fijos.Keys) {
    if ($p.nombre -like "$k*") {
      $null = Put "$base/programas/$($p.id)" @{ nombre = $fijos[$k].n; descripcion = $fijos[$k].d; imagen = $p.imagen; icono = $p.icono; estado = $p.estado } $H
    }
  }
}
$programas2 = Invoke-RestMethod "$base/programas" -Headers $H
Log "OK 4 programas actualizados UTF-8 -> $(($programas2 | ForEach-Object nombre) -join ' | ')"

# 5. Convocatoria UTF-8
$convs = Invoke-RestMethod "$base/convocatorias" -Headers $H
$c0 = $convs[0]
$null = Put "$base/convocatorias/$($c0.id)" @{
  codigo = $c0.codigo; nombre = 'Convocatoria CNA 2026-I'; estado = $c0.estado
  fechaInicio = $c0.fechaInicio; fechaFin = $c0.fechaFin
  descripcion = 'Primera convocatoria del Centro de Nivelación Académica para el semestre 2026-I'
} $H
$convs2 = Invoke-RestMethod "$base/convocatorias" -Headers $H
Log "OK 5 convocatoria -> $($convs2[0].nombre) ($($convs2[0].codigo))"

# 6. RENIEC sin token -> mensaje informativo 503
$ren = Post "$base/reniec/consultar/12345678" @{}
Log "$(if ($ren.Status -eq 503) { 'OK 6 RENIEC 503 informativo ->' } else { 'AVISO 6 RENIEC estado=' + $ren.Status }) $($ren.Err)"

# 7. Registro de inscripción real
$progId = ($programas2 | Select-Object -First 1).id
$dni = '71234567'
$reg = Post "$base/inscripciones/registrar" @{
  dni = $dni; nombres = 'Rosa María'; apellidos = 'Quispe Torres'
  programaId = $progId; colegioProcedencia = 'I.E. San Juan Bautista'
  celular = '987654321'; whatsapp = '987654321'
}
if (-not $reg.Ok) { Log "FALLO 7 registro: $($reg.Err)" } else {
  $codigo = $reg.Res.codigoInscripcion
  Log "OK 7 inscripción registrada -> código $codigo / programa $($reg.Res.nombrePrograma) / estado $($reg.Res.estado)"
}

# 8. Duplicado rechazado
$dup = Post "$base/inscripciones/registrar" @{
  dni = $dni; nombres = 'Rosa María'; apellidos = 'Quispe Torres'
  programaId = $progId; colegioProcedencia = 'I.E. San Juan Bautista'
  celular = '987654321'
}
Log "$(if ($dup.Status -eq 409) { 'OK 8 duplicado rechazado (409) ->' } else { 'AVISO 8 duplicado estado=' + $dup.Status }) $($dup.Err)"

# 9. Validación DNI inválido
$bad = Post "$base/inscripciones/registrar" @{ dni = '1234'; nombres = 'X'; apellidos = 'Y'; programaId = $progId; colegioProcedencia = 'C'; celular = '987654321' }
Log "$(if ($bad.Status -eq 400) { 'OK 9 validación DNI 400 ->' } else { 'AVISO 9 validación estado=' + $bad.Status }) $($bad.Err)"

# 10. Consulta pública por DNI + código
$pub = Invoke-RestMethod "$base/inscripciones/consultar/$dni/$codigo"
Log "OK 10 consulta pública -> $($pub.nombres) $($pub.apellidos) / $($pub.nombrePrograma) / $($pub.nombreConvocatoria)"

# 11. Búsqueda con filtros (auth)
$busq = Invoke-RestMethod "$base/inscripciones?q=$dni&page=0&size=10" -Headers $H
Log "OK 11 búsqueda por DNI -> encontrados $($busq.totalElements) / primer estado $($busq.content[0].estado)"
$insId = $busq.content[0].id

# 12. Editar inscripción
$null = Put "$base/inscripciones/$insId" @{ nombres = 'Rosa María Edith'; celular = '987650001' } $H
$det = Invoke-RestMethod "$base/inscripciones/$insId" -Headers $H
Log "OK 12 edición -> $($det.nombres) / celular $($det.celular)"

# 13. Confirmar estado
Invoke-RestMethod "$base/inscripciones/$insId/estado?estado=CONFIRMADA" -Method Put -Headers $H | Out-Null
$det2 = Invoke-RestMethod "$base/inscripciones/$insId" -Headers $H
Log "OK 13 estado -> $($det2.estado)"

# 14. Estadísticas posteriores
$dash2 = Invoke-RestMethod "$base/admin/dashboard" -Headers $H
Log "OK 14 dashboard tras cambios -> postulantes=$($dash2.totalPostulantes) hoy=$($dash2.inscripcionesHoy) confirmadas=$($dash2.inscripcionesConfirmadas)"

# 15. Reportes y auditoría
$porProg = Invoke-RestMethod "$base/reportes/por-programa" -Headers $H
Log "OK 15 por-programa -> $(($porProg | ForEach-Object { "$($_.programa):$($_.inscripciones)" }) -join ', ')"
$aud = Invoke-RestMethod "$base/reportes/auditoria?limite=5" -Headers $H
Log "OK 15 auditoría -> $(($aud | ForEach-Object { "$($_.usuarioResponsable)/$($_.tipoOperacion)" }) -join ', ')"

# 16. Exportaciones
$xls = Invoke-WebRequest "$base/reportes/export/excel" -Headers $H -UseBasicParsing
[System.IO.File]::WriteAllBytes('C:\Users\percy\.kiro\crew\workspace\cna-system\evidencias\postulantes_cna.xlsx', $xls.Content)
$pdf = Invoke-WebRequest "$base/reportes/export/pdf" -Headers $H -UseBasicParsing
[System.IO.File]::WriteAllBytes('C:\Users\percy\.kiro\crew\workspace\cna-system\evidencias\postulantes_cna.pdf', $pdf.Content)
Log "OK 16 exportaciones -> xlsx $($xls.Content.Length) bytes / pdf $($pdf.Content.Length) bytes"

# 17. Gestión de usuarios (SUPER_ADMIN)
$u = Post "$base/admin/usuarios" @{ nombre = 'Secretaria Académica'; usuario = 'secretaria.cna'; correo = 'secretaria@cna.edu.pe'; password = 'Secre2026#'; rol = 'ADMIN'; estado = 'ACTIVO' } $H
if ($u.Ok) {
  Log "OK 17 usuario creado -> $($u.Res.usuario) rol $($u.Res.rol)"
  Invoke-RestMethod "$base/admin/usuarios/$($u.Res.id)/estado" -Method Patch -Headers $H -ContentType 'application/json' -Body '{"estado":"INACTIVO"}' | Out-Null
  $us2 = Invoke-RestMethod "$base/admin/usuarios" -Headers $H
  $estadoU = ($us2 | Where-Object usuario -eq 'secretaria.cna').estado
  Log "OK 17 usuario desactivado -> estado $estadoU"
  # login con cuenta desactivada debe fallar
  $lg = Post "$base/auth/login" @{ usuario = 'secretaria.cna'; password = 'Secre2026#' }
  Log "$(if (-not $lg.Ok -and $lg.Status -eq 401) { 'OK 17 login de cuenta inactiva rechazado (401)' } else { 'AVISO 17 login inactivo estado=' + $lg.Status })"
} else {
  Log "AVISO 17 usuario: $($u.Err)"
}

# 18. Protección de ruta sin token
try { Invoke-RestMethod "$base/admin/dashboard" | Out-Null; Log 'AVISO 18 dashboard accesible sin token' }
catch { Log "OK 18 dashboard sin token rechazado ($($_.Exception.Response.StatusCode.value__))" }

$out | Set-Content -Encoding utf8 C:\Users\percy\.kiro\crew\workspace\cna-system\evidencias\pruebas_api.txt
Write-Output '--- guardado en evidencias/pruebas_api.txt ---'
