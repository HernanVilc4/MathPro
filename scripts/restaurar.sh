#!/bin/sh
# Reemplaza la base de datos y los archivos por los de un respaldo.
# Uso: sh scripts/restaurar.sh database/respaldos/mathpro-AAAAMMDD-HHMMSS.dump
set -e
[ -f "$1" ] && [ -f "${1%.dump}.tgz" ] || { echo "Indica un .dump que tenga su .tgz al lado."; exit 1; }
carpeta=$(cd "$(dirname "$1")" && pwd)
dump="$carpeta/$(basename "$1")"
cd "$(dirname "$0")/.."
printf 'Se borrarán los datos actuales. Escribe RESTAURAR para continuar: '
read -r respuesta
[ "$respuesta" = RESTAURAR ] || exit 1
docker compose cp "$dump" db:/tmp/restaurar.dump
docker compose exec -T db sh -c 'pg_restore -l -f /dev/null /tmp/restaurar.dump' # comprueba el archivo antes de borrar nada
docker compose stop web backend
docker compose exec -T db sh -c 'dropdb --force --if-exists -U $POSTGRES_USER --maintenance-db postgres $POSTGRES_DB && createdb -U $POSTGRES_USER --maintenance-db postgres $POSTGRES_DB && pg_restore --exit-on-error --no-owner -U $POSTGRES_USER -d $POSTGRES_DB /tmp/restaurar.dump'
docker compose up -d --wait
docker compose cp "${dump%.dump}.tgz" backend:/tmp/restaurar.tgz
docker compose exec -T backend sh -c 'find /app/media -mindepth 1 -delete && tar -xzf /tmp/restaurar.tgz -C /app/media'
echo "Restauración terminada."
