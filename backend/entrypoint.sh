set -e
python manage.py migrate --noinput
python manage.py createcachetable
python manage.py collectstatic --noinput -v 0
python manage.py sembrar_contenido
if [ "${CARGAR_DEMO:-0}" = "1" ] && [ "${ENTORNO:-desarrollo}" != "produccion" ]; then
  python manage.py cargar_demo
fi
exec gunicorn config.wsgi --bind 0.0.0.0:8000 --workers "${TRABAJADORES:-3}" --timeout 120 --access-logfile -
