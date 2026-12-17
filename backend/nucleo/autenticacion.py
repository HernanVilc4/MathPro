from drf_spectacular.authentication import SessionScheme
from rest_framework.authentication import SessionAuthentication
from rest_framework.exceptions import PermissionDenied

RUTAS_CON_CLAVE_TEMPORAL = ("/api/auth/",)


class SesionConClaveVigente(SessionAuthentication):
    """Sesión de Django (con CSRF). Con una contraseña temporal solo se permite cambiarla."""

    def authenticate(self, request):
        resultado = super().authenticate(request)
        if resultado and resultado[0].debe_cambiar_clave and not request.path.startswith(RUTAS_CON_CLAVE_TEMPORAL):
            raise PermissionDenied("Debes cambiar tu contraseña temporal antes de continuar.", code="clave_temporal")
        return resultado

    def authenticate_header(self, request):
        return "Session"


class EsquemaDeSesion(SessionScheme):
    """Documenta la cookie de sesión en OpenAPI."""

    target_class = SesionConClaveVigente
    priority = 1
