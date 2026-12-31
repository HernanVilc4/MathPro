set -e
python manage.py migrate --noinput
python manage.py createcachetable
python manage.py collectstatic --noinput -v 0
python manage.py sembrar_contenido
if [ "${CARGAR_DEMO:-0}" = "1" ] && [ "${ENTORNO:-desarrollo}" != "produccion" ]; then
  python manage.py cargar_demo
fi
# Alertas de calendario: al iniciar y cada 6 horas, aunque nadie abra el panel.
(while :; do python manage.py generar_alertas || true; sleep 21600; done) &
exec gunicorn config.wsgi --bind 0.0.0.0:8000 --workers "${TRABAJADORES:-3}" --timeout 120 --access-logfile -
