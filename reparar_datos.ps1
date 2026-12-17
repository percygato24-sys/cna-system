$ErrorActionPreference = 'Stop'
$base = 'http://localhost:8080/api'
$root = 'C:\Users\percy\.kiro\crew\workspace\cna-system'

# Leer payloads correctos desde JSON UTF-8 escrito por el agente
$raw = [System.IO.File]::ReadAllBytes("$root\reparar_payloads.json")
$json = [System.Text.Encoding]::UTF8.GetString($raw) | ConvertFrom-Json

function Login() {
  $body = [System.Text.Encoding]::UTF8.GetBytes('{"usuario":"admin","password":"Admin2024#"}')
  $req = [System.Net.HttpWebRequest]::Create("$base/auth/login")
  $req.Method = 'POST'; $req.ContentType = 'application/json; charset=utf-8'
  $rs = $req.GetRequestStream(); $rs.Write($body, 0, $body.Length); $rs.Close()
  $resp = $req.GetResponse()
  $sr = New-Object IO.StreamReader($resp.GetResponseStream(), [Text.Encoding]::UTF8)
  ($sr.ReadToEnd() | ConvertFrom-Json).token
}
function SendJson($method, $url, $obj, $token) {
  $payload = ConvertTo-Json $obj -Depth 5
  $bytes = [System.Text.Encoding]::UTF8.GetBytes($payload)
  $req = [System.Net.HttpWebRequest]::Create($url)
  $req.Method = $method
  $req.ContentType = 'application/json; charset=utf-8'
  if ($token) { $req.Headers.Add('Authorization', "Bearer $token") }
  $rs = $req.GetRequestStream(); $rs.Write($bytes, 0, $bytes.Length); $rs.Close()
  $resp = $req.GetResponse()
  $sr = New-Object IO.StreamReader($resp.GetResponseStream(), [Text.Encoding]::UTF8)
  $txt = $sr.ReadToEnd(); $resp.Close(); $txt
}
function GetJson($url, $token) {
  $req = [System.Net.HttpWebRequest]::Create($url)
  if ($token) { $req.Headers.Add('Authorization', "Bearer $token") }
  $resp = $req.GetResponse()
  $sr = New-Object IO.StreamReader($resp.GetResponseStream(), [Text.Encoding]::UTF8)
  $txt = $sr.ReadToEnd(); $resp.Close(); $txt
}

$token = Login

# Programas: reparar nombre/descripcion
$programas = GetJson "$base/programas" $token | ConvertFrom-Json
$guardados = @()
foreach ($p in $programas) {
  foreach ($fix in $json.programas) {
    if ($p.nombre -like "$($fix.clave)*") {
      $null = SendJson 'PUT' "$base/programas/$($p.id)" @{
        nombre = $fix.nombre; descripcion = $fix.descripcion
        imagen = $p.imagen; icono = $p.icono; estado = $p.estado
      } $token
      $guardados += $fix.nombre
    }
  }
}

# Convocatoria: descripcion correcta
$convs = GetJson "$base/convocatorias" $token | ConvertFrom-Json
$c0 = $convs[0]
$null = SendJson 'PUT' "$base/convocatorias/$($c0.id)" @{
  codigo = $c0.codigo; nombre = $json.convocatoria.nombre
  descripcion = $json.convocatoria.descripcion
  fechaInicio = $c0.fechaInicio; fechaFin = $c0.fechaFin; estado = $c0.estado
} $token

# Postulante de prueba: nombres/apellidos correctos
$ins = GetJson "$base/inscripciones?q=71234567&size=1" $token | ConvertFrom-Json
$null = SendJson 'PUT' "$base/inscripciones/$($ins.content[0].id)" @{
  nombres = $json.postulante.nombres; apellidos = $json.postulante.apellidos
} $token

# Guardar respuestas UTF-8 crudas como evidencia
[System.IO.File]::WriteAllBytes("$root\evidencias\programas_response.json",
  [System.Text.Encoding]::UTF8.GetBytes((GetJson "$base/programas/activos" $null)))
[System.IO.File]::WriteAllBytes("$root\evidencias\inscripcion_response.json",
  [System.Text.Encoding]::UTF8.GetBytes((GetJson "$base/inscripciones/consultar/71234567/$($ins.content[0].codigoInscripcion)" $null)))
[System.IO.File]::WriteAllBytes("$root\evidencias\convocatorias_response.json",
  [System.Text.Encoding]::UTF8.GetBytes((GetJson "$base/convocatorias/activa" $null)))

# RENIEC: estado HTTP exacto y cuerpo (via curl.exe)
$reniecOut = cmd /c "curl -s -o C:\Users\percy\.kiro\crew\workspace\cna-system\evidencias\reniec_body.json -w %{http_code} http://localhost:8080/api/reniec/consultar/12345678" 2>&1
$reniecLine = "RENIEC status=$reniecOut"
[System.IO.File]::WriteAllText("$root\evidencias\reniec_sin_token.txt", $reniecLine, [System.Text.Encoding]::UTF8)

# Exportaciones finales
$hdr = @{ Authorization = "Bearer $token" }
$xls = Invoke-WebRequest "$base/reportes/export/excel" -Headers $hdr -UseBasicParsing
[System.IO.File]::WriteAllBytes("$root\evidencias\postulantes_cna.xlsx", $xls.Content)
$pdf = Invoke-WebRequest "$base/reportes/export/pdf" -Headers $hdr -UseBasicParsing
[System.IO.File]::WriteAllBytes("$root\evidencias\postulantes_cna.pdf", $pdf.Content)

"Programas reparados: $($guardados -join ' | ')"
"Exports: xlsx $($xls.Content.Length) bytes, pdf $($pdf.Content.Length) bytes"
