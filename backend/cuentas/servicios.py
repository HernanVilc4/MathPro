"""Altas de usuarios, claves temporales, matrícula y límite de intentos de acceso."""
import re
import secrets

from django.core.cache import cache
from django.db import connection, transaction
from django.utils import timezone
from rest_framework.exceptions import Throttled, ValidationError

from nucleo.errores import Conflicto

from .models import Estudiante, Matricula, Usuario

ALFABETO = "abcdefghjkmnpqrstuvwxyzABCDEFGHJKMNPQRSTUVWXYZ23456789"  # sin caracteres que se confunden al copiar
MAX_FALLOS_USUARIO = 5
MAX_FALLOS_IP = 60  # un aula completa comparte la IP pública del colegio
BLOQUEO_SEGUNDOS = 15 * 60


def clave_temporal():
    return "".join(secrets.choice(ALFABETO) for _ in range(10))


def siguiente_codigo():
    """Código del próximo estudiante: el año en curso y un número correlativo (20260001). Usar dentro de una transacción."""
    anio = timezone.localdate().year
    with connection.cursor() as cursor:
        cursor.execute("SELECT pg_advisory_xact_lock(hashtext('codigo_estudiante'))")  # dos altas a la vez no repiten número
    usados = Usuario.objects.filter(username__regex=rf"^{anio}[0-9]{{4}}$").values_list("username", flat=True)
    # shortcut: 9999 códigos por año, ampliar a 5 cifras si una instalación reúne más estudiantes.
    return str(max(map(int, usados), default=anio * 10_000) + 1)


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


def leer_whatsapp(valor):
    """Celular peruano de 9 dígitos. Acepta espacios, guiones y el prefijo +51."""
    numero = re.sub(r"^\+51|[\s-]", "", str(valor or "").strip())
    if not re.fullmatch(r"9[0-9]{8}", numero):
        raise ValidationError({"whatsapp_apoderado": "Escribe un celular de 9 dígitos que empiece con 9."})
    return numero


def registrar_whatsapp(estudiante, valor):
    """Registro del propio estudiante: solo si está vacío. Para cambiarlo, el docente lo edita o lo borra."""
    numero = leer_whatsapp(valor)
    if not Estudiante.objects.filter(pk=estudiante.pk, whatsapp_apoderado="").update(whatsapp_apoderado=numero):
        raise Conflicto("El número ya está registrado. Pide a tu docente que lo cambie.")
    estudiante.whatsapp_apoderado = numero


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
