"""Tiempo activo. El navegador informa segundos con interacción; el servidor los limita al tiempo real transcurrido."""
from datetime import timedelta

from django.db import transaction
from django.utils import timezone

from .models import SesionAprendizaje

CONTEXTOS = {"leccion", "practica", "laboratorio", "evaluacion", "errores", "otro"}
MAXIMO_POR_LATIDO = 90
CORTE_SESION = timedelta(minutes=30)


@transaction.atomic
def registrar(estudiante, segundos, contexto, cerrar=False):
    ahora = timezone.now()
    contexto = contexto if contexto in CONTEXTOS else "otro"
    sesion = estudiante.sesiones.select_for_update().filter(cerrada=False).order_by("-inicio").first()
    if sesion and ahora - sesion.ultimo_latido > CORTE_SESION:
        sesion.cerrada = True
        sesion.save(update_fields=["cerrada"])
        sesion = None
    if sesion is None:
        sesion = SesionAprendizaje(estudiante=estudiante, inicio=ahora, ultimo_latido=ahora)
        transcurrido = MAXIMO_POR_LATIDO
    else:
        transcurrido = (ahora - sesion.ultimo_latido).total_seconds()
    validos = int(max(0, min(segundos, transcurrido + 2, MAXIMO_POR_LATIDO)))
    sesion.segundos += validos
    sesion.por_contexto[contexto] = sesion.por_contexto.get(contexto, 0) + validos
    sesion.ultimo_latido, sesion.cerrada = ahora, cerrar
    sesion.save()
    return sesion


def segundos_hoy(estudiante):
    inicio = timezone.localtime().replace(hour=0, minute=0, second=0, microsecond=0)
    return sum(estudiante.sesiones.filter(inicio__gte=inicio).values_list("segundos", flat=True))
