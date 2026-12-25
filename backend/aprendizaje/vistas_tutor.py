from rest_framework.exceptions import ValidationError
from rest_framework.response import Response

from contenidos.vistas import desempeno_por_codigo
from nucleo.api import endpoint
from nucleo.parametros import parametro
from nucleo.permisos import EsEstudiante

from . import proveedores, tutor
from .vistas_estudiante import estudiante_habilitado


@endpoint(["GET"], EsEstudiante, resumen="Conversación con el tutor y modo disponible", etiqueta="Tutor")
def conversacion(request):
    estudiante = estudiante_habilitado(request)
    desempeno = desempeno_por_codigo(request.query_params.get("desempeno"))
    mensajes = estudiante.mensajes_tutor.filter(desempeno=desempeno).order_by("-fecha")[:20]
    return Response({
        "activo": parametro("tutor_activo"), "modo": "ia" if proveedores.configurado() else "reglas", "sugerencias": tutor.SUGERENCIAS,
        "mensajes": [{"pregunta": m.pregunta, "respuesta": m.respuesta, "modo": m.modo, "fecha": m.fecha} for m in reversed(mensajes)],
    })


@endpoint(["POST"], EsEstudiante, resumen="Preguntar al tutor sobre un desempeño", etiqueta="Tutor")
def preguntar(request):
    estudiante, texto = estudiante_habilitado(request), str(request.data.get("texto", "")).strip()
    if not 1 <= len(texto) <= tutor.MAXIMO_CARACTERES:
        raise ValidationError({"texto": f"Escribe entre 1 y {tutor.MAXIMO_CARACTERES} caracteres."})
    ejercicio = request.data.get("ejercicio")
    if ejercicio is not None and not isinstance(ejercicio, int):
        raise ValidationError({"ejercicio": "Valor no válido."})
    return Response(tutor.responder(estudiante, desempeno_por_codigo(request.data.get("desempeno")), texto, ejercicio))


@endpoint(["POST"], EsEstudiante, resumen="Revisar con IA la foto del procedimiento de un ejercicio", etiqueta="Tutor")
def foto(request, pk):
    return Response(tutor.revisar_foto(estudiante_habilitado(request), pk, request.FILES.get("foto")))
