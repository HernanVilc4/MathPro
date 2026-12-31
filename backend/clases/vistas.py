"""API de la clase en vivo: el personal la dirige y cada estudiante ve solo su equipo o su práctica."""
from django.shortcuts import get_object_or_404
from django.utils import timezone
from openpyxl import Workbook
from rest_framework import serializers
from rest_framework.exceptions import ValidationError
from rest_framework.response import Response

from aprendizaje.vistas_estudiante import estudiante_habilitado
from contenidos.models import Dificultad
from contenidos.serializadores import DesempenoPorCodigo
from nucleo.api import endpoint
from nucleo.auditoria import auditar
from nucleo.excel import a_bytes, agregar_hoja, descarga
from nucleo.permisos import EsEstudiante, EsPersonal, secciones_visibles

from . import servicios
from .models import ClaseVivo

DOCENTE, ESTUDIANTE = "Clase en vivo", "Estudiante: clase en vivo"


def _seccion(request, pk):
    if not str(pk or "").isdecimal():
        raise ValidationError({"seccion": "Elige una sección."})
    return get_object_or_404(secciones_visibles(request.user), pk=pk)


def _clase(request, pk):
    clases = ClaseVivo.objects.filter(seccion__in=secciones_visibles(request.user))
    return get_object_or_404(clases.select_related("seccion__grado", "desempeno", "docente"), pk=pk)


class IniciarSerializer(serializers.Serializer):
    seccion = serializers.IntegerField()
    desempeno = DesempenoPorCodigo()
    modo = serializers.ChoiceField(choices=ClaseVivo.Modo.choices)
    dificultad = serializers.ChoiceField(choices=Dificultad.choices, default=Dificultad.BASICO)
    cantidad = serializers.IntegerField(min_value=servicios.CANTIDADES[0], max_value=servicios.CANTIDADES[-1], default=5)
    ausentes = serializers.ListField(child=serializers.IntegerField(), default=list, max_length=100)
    equipos = serializers.ListField(
        child=serializers.ListField(child=serializers.IntegerField(), max_length=100), default=list, max_length=50
    )


class CambioSerializer(serializers.Serializer):
    pausada = serializers.BooleanField(required=False)
    con_salida = serializers.BooleanField(required=False)


class ParticipanteSerializer(serializers.Serializer):
    presente = serializers.BooleanField(required=False)
    ayuda = serializers.BooleanField(required=False)
    nota = serializers.FloatField(min_value=0, max_value=20, required=False, allow_null=True)
    equipo = serializers.IntegerField(required=False, min_value=1)


def _validar(serializador, request):
    pedido = serializador(data=request.data)
    pedido.is_valid(raise_exception=True)
    return dict(pedido.validated_data)


@endpoint(["GET", "POST"], EsPersonal, resumen="Clases recientes o iniciar una clase en vivo", etiqueta=DOCENTE)
def clases(request):
    if request.method == "GET":
        filas = ClaseVivo.objects.filter(seccion__in=secciones_visibles(request.user))
        if request.query_params.get("seccion"):
            filas = filas.filter(seccion=_seccion(request, request.query_params["seccion"]))
        return Response([servicios.resumen(c) for c in filas.select_related("seccion__grado", "desempeno", "docente")[:50]])
    datos = _validar(IniciarSerializer, request)
    clase = servicios.iniciar(request.user, _seccion(request, datos.pop("seccion")), **datos)
    auditar(request, "clase.iniciar", f"#{clase.pk} {clase}")
    return Response(servicios.estado(clase), status=201)


@endpoint(["GET"], EsPersonal, resumen="Salón, tema sugerido y equipos anteriores para preparar la clase", etiqueta=DOCENTE)
def preparar(request):
    return Response(servicios.preparar(_seccion(request, request.query_params.get("seccion"))))


@endpoint(["GET", "PATCH"], EsPersonal, resumen="Seguir la clase, pausarla o abrir la pregunta de salida", etiqueta=DOCENTE)
def clase(request, pk):
    actual = _clase(request, pk)
    if request.method == "PATCH":
        servicios.cambiar(actual, **_validar(CambioSerializer, request))
        actual = _clase(request, pk)
    return Response(servicios.estado(actual))


@endpoint(["POST"], EsPersonal, resumen="Terminar la clase y guardar las notas", etiqueta=DOCENTE)
def cerrar(request, pk):
    servicios.cerrar(_clase(request, pk))
    auditar(request, "clase.cerrar", f"#{pk}")
    return Response(servicios.estado(_clase(request, pk)))


@endpoint(["PATCH"], EsPersonal, resumen="Asistencia, ayuda atendida, nota o equipo de un estudiante", etiqueta=DOCENTE)
def participante(request, pk, estudiante):
    datos = _validar(ParticipanteSerializer, request)
    servicios.cambiar_participante(_clase(request, pk), estudiante, datos)
    if {"nota", "presente"} & set(datos):
        auditar(request, "clase.calificar", f"clase #{pk}, estudiante #{estudiante}", **datos)
    return Response(servicios.estado(_clase(request, pk)))


@endpoint(["GET"], EsPersonal, resumen="Los errores más repetidos de la clase, sin nombres", etiqueta=DOCENTE)
def errores(request, pk):
    return Response(servicios.errores_de(_clase(request, pk)))


@endpoint(["GET"], EsPersonal, resumen="Notas de las clases de una sección, en Excel", etiqueta=DOCENTE)
def notas_excel(request):
    seccion = _seccion(request, request.query_params.get("seccion"))
    terminadas = list(seccion.clases.filter(fin__isnull=False).select_related("desempeno").prefetch_related("participantes").order_by("inicio"))
    # Quien ya no está en la sección se omite; quien faltó lleva «Faltó», no cero.
    notas = {(c.pk, p.estudiante_id): p.nota_final if p.presente else "Faltó" for c in terminadas for p in c.participantes.all()}
    filas = []
    for e in servicios.inscritos(seccion):
        propias = [notas.get((c.pk, e.pk)) for c in terminadas]
        numeros = [n for n in propias if isinstance(n, float)]
        filas.append([e.usuario.username, str(e), *propias, round(sum(numeros) / len(numeros), 1) if numeros else None])
    libro = Workbook()
    titulos = [f"{timezone.localtime(c.inicio):%d/%m/%Y} {c.desempeno.codigo}" for c in terminadas]
    agregar_hoja(libro, "Notas de clase", ["Código", "Estudiante", *titulos, "Promedio (0 a 20)"], filas)
    auditar(request, "clase.exportar", f"sección #{seccion.pk}")
    return descarga(a_bytes(libro), "notas-de-clase.xlsx")


# --- Estudiante -----------------------------------------------------------------------------------------------------

@endpoint(["GET"], EsEstudiante, resumen="Mi clase en vivo, si hay una", etiqueta=ESTUDIANTE)
def mi_clase(request):
    p = servicios.participacion(request.user.estudiante)
    return Response({"clase": servicios.para_estudiante(p) if p else None})


@endpoint(["POST"], EsEstudiante, resumen="Abrir mi práctica de la clase o la pregunta de salida", etiqueta=ESTUDIANTE)
def mi_practica(request):
    return Response({"practica": servicios.abrir_practica(estudiante_habilitado(request)).pk})


@endpoint(["POST"], EsEstudiante, resumen="Pedir ayuda al docente o retirar el pedido", etiqueta=ESTUDIANTE)
def mi_ayuda(request):
    servicios.pedir_ayuda(request.user.estudiante, request.data.get("pide") is not False)
    return Response(status=204)


@endpoint(["POST"], EsEstudiante, resumen="Responder por mi equipo", etiqueta=ESTUDIANTE)
def responder(request, pk):
    alternativa, vistos = request.data.get("alternativa"), request.data.get("vistos")
    if alternativa is not None and not isinstance(alternativa, int):
        raise ValidationError({"alternativa": "Valor no válido."})
    return Response(servicios.responder_equipo(
        estudiante_habilitado(request), pk, vistos, alternativa, str(request.data.get("valor") or "")
    ))


@endpoint(["GET"], EsEstudiante, resumen="Mis notas de clase, de 0 a 20", etiqueta=ESTUDIANTE)
def mis_notas(request):
    return Response(servicios.notas_de(request.user.estudiante))
