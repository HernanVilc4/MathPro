# Respalda la base de datos y los archivos subidos en database/respaldos. Uso: .\scripts\respaldar.ps1
$ErrorActionPreference = 'Stop'
Set-Location (Join-Path $PSScriptRoot '..')
function Invoke-Compose { docker compose @args; if ($LASTEXITCODE) { throw "Fallo: docker compose $args" } }

$base = "database/respaldos/mathpro-$(Get-Date -Format 'yyyyMMdd-HHmmss')"
Invoke-Compose exec -T db sh -c 'pg_dump -Fc -U $POSTGRES_USER -d $POSTGRES_DB -f /tmp/respaldo.dump'
Invoke-Compose cp db:/tmp/respaldo.dump "$base.dump"
Invoke-Compose exec -T backend tar -czf /tmp/archivos.tgz -C /app/media .
Invoke-Compose cp backend:/tmp/archivos.tgz "$base.tgz"
Write-Host "Respaldo creado: $base.dump y $base.tgz. Contiene datos personales: guardalo cifrado y fuera de este equipo."
