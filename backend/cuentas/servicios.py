"""Altas de usuarios, claves temporales, matrícula y límite de intentos de acceso."""
import secrets

from django.core.cache import cache
from django.db import transaction
from django.utils import timezone
from rest_framework.exceptions import Throttled

from .models import Matricula

ALFABETO = "abcdefghjkmnpqrstuvwxyzABCDEFGHJKMNPQRSTUVWXYZ23456789"  # sin caracteres que se confunden al copiar
MAX_FALLOS_USUARIO = 5
MAX_FALLOS_IP = 60  # un aula completa comparte la IP pública del colegio
BLOQUEO_SEGUNDOS = 15 * 60


def clave_temporal():
    return "".join(secrets.choice(ALFABETO) for _ in range(10))


def restablecer_clave(usuario, atendida_por):
    clave = clave_temporal()
    usuario.set_password(clave)
    usuario.debe_cambiar_clave = True
    usuario.save(update_fields=["password", "debe_cambiar_clave"])
    usuario.solicitudes.filter(atendida=None).update(atendida=timezone.now(), atendida_por=atendida_por)
    return clave


@transaction.atomic
def matricular(estudiante, seccion):
    """Deja una única matrícula activa y conserva las anteriores como historial."""
    estudiante.matriculas.filter(activa=True).exclude(seccion=seccion).update(activa=False)
    if seccion:
        Matricula.objects.update_or_create(estudiante=estudiante, seccion=seccion, defaults={"activa": True})


def _claves(usuario, ip):
    return [(f"acceso:u:{usuario.lower()[:150]}", MAX_FALLOS_USUARIO), (f"acceso:ip:{ip}", MAX_FALLOS_IP)]


def exigir_intentos_disponibles(usuario, ip):
    if any(cache.get(clave, 0) >= maximo for clave, maximo in _claves(usuario, ip)):
        raise Throttled(detail="Demasiados intentos. Espera 15 minutos o pide ayuda a tu docente.", code="bloqueado")


def anotar_fallo(usuario, ip):
    for clave, _ in _claves(usuario, ip):
        if not cache.add(clave, 1, BLOQUEO_SEGUNDOS):
            cache.incr(clave)


def limpiar_fallos(usuario, ip):
    cache.delete(_claves(usuario, ip)[0][0])
