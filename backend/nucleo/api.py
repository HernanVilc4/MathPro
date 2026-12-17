from drf_spectacular.types import OpenApiTypes
from drf_spectacular.utils import extend_schema
from rest_framework.decorators import api_view, permission_classes


def endpoint(metodos, *permisos, resumen, etiqueta):
    """Vista de función con permisos por rol y documentación OpenAPI."""

    def decorar(funcion):
        vista = permission_classes(permisos)(funcion) if permisos else funcion
        vista = api_view(metodos)(vista)
        return extend_schema(
            summary=resumen, tags=[etiqueta], request=OpenApiTypes.OBJECT, responses={200: OpenApiTypes.OBJECT}
        )(vista)

    return decorar
