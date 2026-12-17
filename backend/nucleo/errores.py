from django.db.models import ProtectedError
from rest_framework.exceptions import APIException
from rest_framework.views import exception_handler


class Conflicto(APIException):
    status_code = 409
    default_detail = "La operación no es posible en el estado actual."
    default_code = "conflicto"


def manejar_error(exc, context):
    """Agrega `codigo` para que el frontend distinga casos sin comparar textos."""
    if isinstance(exc, ProtectedError):
        exc = Conflicto("No se puede eliminar porque tiene información asociada.", code="en_uso")
    respuesta = exception_handler(exc, context)
    if respuesta is not None and isinstance(respuesta.data, dict) and "detail" in respuesta.data:
        respuesta.data["codigo"] = getattr(respuesta.data["detail"], "code", "error")
    return respuesta
