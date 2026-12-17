# Reemplaza la base de datos y los archivos por los de un respaldo.
# Uso: .\scripts\restaurar.ps1 database\respaldos\mathpro-AAAAMMDD-HHMMSS.dump
param([Parameter(Mandatory)][string]$Respaldo, [switch]$SinPreguntar)
$ErrorActionPreference = 'Stop'
$dump = (Resolve-Path $Respaldo).Path
$archivos = [IO.Path]::ChangeExtension($dump, 'tgz')
if (-not (Test-Path $archivos)) { throw "Falta $archivos, que se crea junto con el .dump" }
Set-Location (Join-Path $PSScriptRoot '..')
function Invoke-Compose { docker compose @args; if ($LASTEXITCODE) { throw "Fallo: docker compose $args" } }

if (-not $SinPreguntar -and (Read-Host 'Se borraran los datos actuales. Escribe RESTAURAR para continuar') -cne 'RESTAURAR') { exit 1 }
Invoke-Compose cp $dump db:/tmp/restaurar.dump
Invoke-Compose exec -T db pg_restore -l -f /dev/null /tmp/restaurar.dump  # comprueba el archivo antes de borrar nada
Invoke-Compose stop web backend
Invoke-Compose exec -T db sh -c 'dropdb --force --if-exists -U $POSTGRES_USER --maintenance-db postgres $POSTGRES_DB && createdb -U $POSTGRES_USER --maintenance-db postgres $POSTGRES_DB && pg_restore --exit-on-error --no-owner -U $POSTGRES_USER -d $POSTGRES_DB /tmp/restaurar.dump'
Invoke-Compose up -d --wait
Invoke-Compose cp $archivos backend:/tmp/restaurar.tgz
Invoke-Compose exec -T backend sh -c 'find /app/media -mindepth 1 -delete && tar -xzf /tmp/restaurar.tgz -C /app/media'
Write-Host 'Restauracion terminada.'
