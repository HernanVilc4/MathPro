"""Permisos por rol y alcance de datos. Toda consulta de estudiantes pasa por `estudiantes_visibles`."""
from rest_framework.permissions import SAFE_METHODS, BasePermission

from cuentas.models import Estudiante, Rol, Seccion


def _rol(*roles):
    class Permiso(BasePermission):
        message = "Tu rol no tiene acceso a esta función."

        def has_permission(self, request, view):
            return bool(request.user.is_authenticated and request.user.rol in roles)

    return Permiso


EsAdmin = _rol(Rol.ADMINISTRADOR)
EsDocente = _rol(Rol.DOCENTE)
EsEstudiante = _rol(Rol.ESTUDIANTE)
EsPersonal = _rol(Rol.ADMINISTRADOR, Rol.DOCENTE)


class EsAdminOPersonalLee(BasePermission):
    message = "Solo administración puede modificar estos datos."

    def has_permission(self, request, view):
        permiso = EsPersonal if request.method in SAFE_METHODS else EsAdmin
        return permiso().has_permission(request, view)


def de_institucion(consulta, usuario, campo="institucion"):
    """Un administrador sin institución es general; el resto solo ve la suya."""
    if usuario.rol == Rol.ADMINISTRADOR and usuario.institucion_id is None:
        return consulta
    return consulta.filter(**{campo: usuario.institucion_id})


def secciones_visibles(usuario):
    consulta = Seccion.objects.select_related("grado", "periodo", "grado__institucion")
    if usuario.rol == Rol.DOCENTE:
        return consulta.filter(docentes=usuario, grado__institucion=usuario.institucion_id)
    if usuario.rol == Rol.ADMINISTRADOR:
        return de_institucion(consulta, usuario, "grado__institucion")
    return consulta.none()


def estudiantes_visibles(usuario):
    consulta = Estudiante.objects.select_related("usuario")
    if usuario.rol == Rol.ESTUDIANTE:
        return consulta.filter(usuario=usuario)
    if usuario.rol == Rol.DOCENTE:
        return consulta.filter(
            pk__in=Estudiante.objects.filter(
                matriculas__activa=True, matriculas__seccion__in=secciones_visibles(usuario)
            ).values("pk")
        )
    if usuario.rol == Rol.ADMINISTRADOR:
        return de_institucion(consulta, usuario, "usuario__institucion")
    return consulta.none()
