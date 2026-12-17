#!/bin/sh
# Respalda la base de datos y los archivos subidos en database/respaldos. Uso: sh scripts/respaldar.sh
set -e
cd "$(dirname "$0")/.."
base="database/respaldos/mathpro-$(date +%Y%m%d-%H%M%S)"
docker compose exec -T db sh -c 'pg_dump -Fc -U $POSTGRES_USER -d $POSTGRES_DB -f /tmp/respaldo.dump'
docker compose cp db:/tmp/respaldo.dump "$base.dump"
docker compose exec -T backend sh -c 'tar -czf /tmp/archivos.tgz -C /app/media .'
docker compose cp backend:/tmp/archivos.tgz "$base.tgz"
echo "Respaldo creado: $base.dump y $base.tgz. Contiene datos personales: guárdalo cifrado y fuera de este equipo."
