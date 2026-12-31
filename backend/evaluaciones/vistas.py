from django.db import transaction
from django.db.models import Count, Q
from django.shortcuts import get_object_or_404
from django.utils import timezone
from django.utils.text import slugify
from openpyxl import Workbook
from rest_framework import mixins, serializers, viewsets
from rest_framework.decorators import action
from rest_framework.exceptions import PermissionDenied, ValidationError
from rest_framework.response import Response

from analitica import pdf
from analitica.consultas import promedio
from contenidos.models import Desempeno, Dificultad, Pregunta
from cuentas.models import Rol
from nucleo.api import endpoint
from nucleo.auditoria import AuditoriaMixin, auditar
from nucleo.errores import Conflicto
from nucleo.excel import a_bytes, agregar_hoja, descarga
from nucleo.parametros import parametro
from nucleo.permisos import EsEstudiante, EsPersonal, estudiantes_visibles, secciones_visibles

from . import servicios
from .models import AplicacionEvaluacion, Evaluacion, IntentoEvaluacion, PreguntaEvaluacion, VersionEvaluacion

# Los instrumentos oficiales solo usan su banco reservado; el docente puede reutilizar preguntas de práctica.
BANCOS_DE_TIPO = {
    Evaluacion.Tipo.PRETEST: [Pregunta.Banco.PRETEST], Evaluacion.Tipo.POSTEST: [Pregunta.Banco.POSTEST],
    Evaluacion.Tipo.RETENCION: [Pregunta.Banco.RETENCION], Evaluacion.Tipo.DOCENTE: [Pregunta.Banco.DOCENTE, Pregunta.Banco.PRACTICA],
}


def disponibles(usuario, tipo):
    """Preguntas activas que `usuario` puede poner en una evaluación de este tipo."""
    consulta = Pregunta.objects.filter(activa=True, banco__in=BANCOS_DE_TIPO[tipo])
    if usuario.institucion_id:
        consulta = consulta.filter(Q(institucion=None) | Q(institucion=usuario.institucion_id))
    return consulta


def para_revisar(version, orden):
    """Una pregunta con su solución, para el docente."""
    p = version.pregunta
    return {
        "orden": orden, "pregunta": p.pk, "desempeno": p.desempeno.codigo, "estado_revision": p.estado_revision,
        **servicios.publica(version), "solucion": servicios.solucion(version),
    }


class PropuestaSerializer(serializers.Serializer):
    desempenos = serializers.ListField(child=serializers.SlugRelatedField(slug_field="codigo", queryset=Desempeno.objects.all()), min_length=1, max_length=20)
    cantidad = serializers.IntegerField(min_value=1, max_value=40)
    dificultad = serializers.ChoiceField(Dificultad.choices, required=False, allow_null=True)
    excluir = serializers.ListField(child=serializers.IntegerField(), required=False, max_length=100)


# --- Personal -------------------------------------------------------------------------------------------------------

class EvaluacionSerializer(serializers.ModelSerializer):
    """`preguntas`: ids en orden. Cambiarlas crea una versión; los intentos rendidos conservan la suya."""

    preguntas = serializers.ListField(child=serializers.IntegerField(), required=False, write_only=True)
    tipo_texto = serializers.CharField(source="get_tipo_display", read_only=True)
    editable = serializers.SerializerMethodField()

    class Meta:
        model = Evaluacion
        fields = ["id", "tipo", "tipo_texto", "titulo", "instrucciones", "creada", "archivada", "preguntas", "editable"]

    def get_editable(self, evaluacion) -> bool:
        return puede_editar(self.context["request"].user, evaluacion)

    def validate(self, datos):
        usuario = self.context["request"].user
        tipo = datos.get("tipo", getattr(self.instance, "tipo", None))
        if self.instance and tipo != self.instance.tipo:
            raise serializers.ValidationError({"tipo": "El tipo no se cambia."})
        if usuario.rol == Rol.DOCENTE and tipo != Evaluacion.Tipo.DOCENTE:
            raise serializers.ValidationError({"tipo": "Los instrumentos oficiales los crea la administración."})
        ids = datos.get("preguntas")
        if ids is None and not self.instance:
            raise serializers.ValidationError({"preguntas": "Elige al menos una pregunta."})
        if ids is not None:
            if not ids or len(ids) != len(set(ids)) or len(ids) > 100:
                raise serializers.ValidationError({"preguntas": "Elige entre 1 y 100 preguntas distintas."})
            encontradas = {p.pk: p for p in disponibles(usuario, tipo).filter(pk__in=ids).select_related("version_actual")}
            if len(encontradas) != len(ids):
                raise serializers.ValidationError(
                    {"preguntas": "Solo se aceptan preguntas activas del banco que corresponde a este tipo de evaluación."}
                )
            datos["preguntas"] = [encontradas[i] for i in ids]
        return datos

    def to_representation(self, evaluacion):
        datos = super().to_representation(evaluacion)
        version = evaluacion.versiones.first()
        datos.update(
            version=version and version.numero,
            total_preguntas=version.preguntas.count() if version else 0,
            sin_aprobar=servicios.sin_aprobar(evaluacion),
            seleccion=list(version.preguntas.values_list("version_pregunta__pregunta", flat=True)) if version else [],
        )
        return datos

    @transaction.atomic
    def create(self, datos):
        usuario, preguntas = self.context["request"].user, datos.pop("preguntas")
        evaluacion = Evaluacion.objects.create(**datos, institucion=usuario.institucion, creada_por=usuario)
        versionar(evaluacion, preguntas)
        return evaluacion

    @transaction.atomic
    def update(self, evaluacion, datos):
        preguntas = datos.pop("preguntas", None)
        evaluacion = super().update(evaluacion, datos)
        if preguntas:
            versionar(evaluacion, preguntas)
        return evaluacion


def puede_editar(usuario, evaluacion):
    if usuario.rol == Rol.ADMINISTRADOR:
        return usuario.institucion_id is None or evaluacion.institucion_id in (None, usuario.institucion_id)
    return evaluacion.creada_por_id == usuario.pk


def versionar(evaluacion, preguntas):
    """Nueva versión con la redacción vigente de cada pregunta; todas pesan igual y la nota se lleva a la escala 0-20."""
    anterior = evaluacion.versiones.first()
    version = VersionEvaluacion.objects.create(evaluacion=evaluacion, numero=anterior.numero + 1 if anterior else 1)
    puntaje = 0.5 if len(preguntas) == 40 else 1
    PreguntaEvaluacion.objects.bulk_create(
        PreguntaEvaluacion(version=version, version_pregunta=p.version_actual, orden=i, puntaje=puntaje)
        for i, p in enumerate(preguntas, 1)
    )
    return version


def evaluaciones_visibles(usuario):
    consulta = Evaluacion.objects.all()
    if usuario.institucion_id:
        consulta = consulta.filter(Q(institucion=None) | Q(institucion=usuario.institucion_id))
    if usuario.rol == Rol.DOCENTE:
        consulta = consulta.filter(~Q(tipo=Evaluacion.Tipo.DOCENTE) | Q(creada_por=usuario))
    return consulta


class EvaluacionViewSet(AuditoriaMixin, viewsets.ModelViewSet):
    serializer_class = EvaluacionSerializer
    permission_classes = [EsPersonal]
    pagination_class = None
    http_method_names = ["get", "post", "patch", "head", "options"]

    def get_queryset(self):
        return evaluaciones_visibles(self.request.user)

    @transaction.atomic
    def create(self, request, *args, **kwargs):
        """Con `seccion` también la programa, con los campos de `/aplicaciones`. Si algo no es válido, no se guarda nada."""
        respuesta = super().create(request, *args, **kwargs)
        if request.data.get("seccion"):
            aplicacion = AplicacionSerializer(data={**request.data, "evaluacion": respuesta.data["id"]}, context=self.get_serializer_context())
            aplicacion.is_valid(raise_exception=True)
            self._auditar("crear", aplicacion.save())
        return respuesta

    @action(detail=False, methods=["post"])
    def proponer(self, request):
        """Preguntas al azar para una evaluación del docente. No guarda nada; pueden ser menos que las pedidas."""
        pedido = PropuestaSerializer(data=request.data)
        pedido.is_valid(raise_exception=True)
        d = pedido.validated_data
        codigos = list(dict.fromkeys(x.codigo for x in d["desempenos"]))
        ids = servicios.proponer(disponibles(request.user, Evaluacion.Tipo.DOCENTE), codigos, d["cantidad"], d.get("dificultad"), d.get("excluir", []))
        preguntas = Pregunta.objects.filter(pk__in=ids).select_related("desempeno", "version_actual").prefetch_related("version_actual__alternativas")
        return Response([para_revisar(p.version_actual, i) for i, p in enumerate(preguntas, 1)])

    def perform_update(self, serializer):
        if not puede_editar(self.request.user, serializer.instance):
            raise PermissionDenied("Este instrumento lo gestiona la administración.")
        super().perform_update(serializer)

    @action(detail=True, methods=["post"], url_path="actualizar-version")
    def actualizar_version(self, request, pk=None):
        """Incorpora la redacción vigente de las mismas preguntas."""
        evaluacion = self.get_object()
        if not puede_editar(request.user, evaluacion):
            raise PermissionDenied("Este instrumento lo gestiona la administración.")
        actual = evaluacion.versiones.first()
        filas = list(actual.preguntas.select_related("version_pregunta__pregunta__version_actual"))
        if all(f.version_pregunta_id == f.version_pregunta.pregunta.version_actual_id for f in filas):
            raise Conflicto("La evaluación ya usa la última redacción de todas sus preguntas.")
        versionar(evaluacion, [f.version_pregunta.pregunta for f in filas])
        auditar(request, "evaluacion.version", evaluacion)
        return Response(self.get_serializer(evaluacion).data)

    @action(detail=True, methods=["get"])
    def preguntas(self, request, pk=None):
        """Preguntas de la versión vigente con solución, para revisión docente."""
        version = self.get_object().versiones.first()
        filas = version.preguntas.select_related("version_pregunta__pregunta__desempeno").prefetch_related(
            "version_pregunta__alternativas"
        )
        return Response([para_revisar(f.version_pregunta, f.orden) for f in filas])


class AplicacionSerializer(serializers.ModelSerializer):
    seccion_texto = serializers.StringRelatedField(source="seccion")
    evaluacion_titulo = serializers.CharField(source="evaluacion.titulo", read_only=True)
    tipo = serializers.CharField(source="evaluacion.tipo", read_only=True)
    rindieron = serializers.IntegerField(read_only=True)
    en_curso = serializers.IntegerField(read_only=True)
    estudiantes = serializers.IntegerField(read_only=True)

    class Meta:
        model = AplicacionEvaluacion
        fields = [
            "id", "evaluacion", "evaluacion_titulo", "tipo", "seccion", "seccion_texto", "habilitada", "desde", "hasta",
            "duracion_min", "intentos_maximos", "orden_aleatorio", "rindieron", "en_curso", "estudiantes",
        ]

    def validate(self, datos):
        usuario, actual = self.context["request"].user, self.instance
        evaluacion = datos.get("evaluacion", actual and actual.evaluacion)
        seccion = datos.get("seccion", actual and actual.seccion)
        if actual and (evaluacion != actual.evaluacion or seccion != actual.seccion):
            raise serializers.ValidationError("No se cambia la evaluación ni la sección de una aplicación.")
        if not evaluaciones_visibles(usuario).filter(pk=evaluacion.pk).exists():
            raise serializers.ValidationError({"evaluacion": "No tienes acceso a esta evaluación."})
        if not secciones_visibles(usuario).filter(pk=seccion.pk).exists():
            raise serializers.ValidationError({"seccion": "No tienes acceso a esta sección."})
        desde, hasta = datos.get("desde", actual and actual.desde), datos.get("hasta", actual and actual.hasta)
        if desde and hasta and hasta <= desde:
            raise serializers.ValidationError({"hasta": "Debe ser posterior a la apertura."})
        if datos.get("habilitada") and parametro("bloquear_sin_validar") and servicios.sin_aprobar(evaluacion):
            raise serializers.ValidationError(
                {"habilitada": "La evaluación tiene preguntas sin aprobar. Revísalas antes de habilitarla."}
            )
        return datos


class AplicacionViewSet(AuditoriaMixin, mixins.CreateModelMixin, mixins.UpdateModelMixin, viewsets.ReadOnlyModelViewSet):
    """Disponibilidad de cada evaluación por sección."""

    serializer_class = AplicacionSerializer
    permission_classes = [EsPersonal]
    pagination_class = None
    http_method_names = ["get", "post", "patch", "head", "options"]

    def get_queryset(self):
        usuario = self.request.user
        consulta = AplicacionEvaluacion.objects.filter(
            seccion__in=secciones_visibles(usuario), evaluacion__in=evaluaciones_visibles(usuario)
        ).select_related("evaluacion", "seccion__grado")
        for campo in ("evaluacion", "seccion"):
            if self.request.query_params.get(campo, "").isdecimal():
                consulta = consulta.filter(**{campo: self.request.query_params[campo]})
        entregado = ~Q(intentos__estado=IntentoEvaluacion.Estado.EN_CURSO) & Q(intentos__isnull=False)
        return consulta.annotate(
            rindieron=Count("intentos__estudiante", filter=entregado, distinct=True),
            en_curso=Count("intentos", filter=Q(intentos__estado=IntentoEvaluacion.Estado.EN_CURSO), distinct=True),
            estudiantes=Count("seccion__matriculas", filter=Q(seccion__matriculas__activa=True), distinct=True),
        )

    def _resultados(self, aplicacion):
        """Un renglón por estudiante matriculado, haya rendido o no."""
        servicios.cerrar_vencidos(aplicacion.intentos)
        intentos = {}
        for i in aplicacion.intentos.order_by("-numero"):
            intentos.setdefault(i.estudiante_id, []).append(i)
        matriculados = estudiantes_visibles(self.request.user).filter(
            matriculas__seccion=aplicacion.seccion_id, matriculas__activa=True
        )
        return [
            {
                "estudiante": e.pk, "nombre": str(e), "codigo": e.usuario.username,
                "intentos": [
                    {
                        "id": i.pk, "numero": i.numero, "estado": i.estado, "estado_texto": i.get_estado_display(),
                        "inicio": i.inicio, "fin": i.fin, "nota": i.nota, "porcentaje": i.porcentaje,
                    }
                    for i in intentos.get(e.pk, [])
                ],
            }
            for e in matriculados
        ]

    @action(detail=True, methods=["get"])
    def resultados(self, request, pk=None):
        return Response(self._resultados(self.get_object()))

    @action(detail=True, methods=["get"], url_path=r"reporte/(?P<formato>\w+)")
    def reporte(self, request, pk=None, formato=None):
        """PDF (`pdf`) o Excel (`xlsx`) con las mismas cifras y filas que `resultados`."""
        aplicacion = self.get_object()
        if formato not in ("pdf", "xlsx"):
            raise ValidationError("Formato no disponible.")
        estudiantes = self._resultados(aplicacion)
        # Intento oficial: el primero entregado. La lista viene del más reciente al más antiguo.
        notas = [float([i["nota"] for i in e["intentos"] if i["nota"] is not None][-1]) for e in estudiantes if any(i["nota"] is not None for i in e["intentos"])]
        filas = [
            [
                e["nombre"], e["codigo"], i and i["numero"], i and i["nota"], i and i["porcentaje"], i["estado_texto"] if i else "Sin rendir",
                f"{timezone.localtime(i['inicio']):%d/%m/%Y %H:%M}" if i else None,
            ]
            for e in estudiantes for i in e["intentos"] or [None]
        ]
        columnas = ["Estudiante", "Código", "Intento", "Nota", "Acierto (%)", "Situación", "Inicio"]
        cifras = [
            ("Rindieron", f"{len(notas)} de {len(estudiantes)}"), ("Promedio de 20", promedio(notas)),
            ("Nota más alta", max(notas, default=None)), ("Nota más baja", min(notas, default=None)),
        ]
        # Cada intervalo incluye su inicio; el último, también el 20.
        intervalos = [(f"{n} a {n + 4}", sum(min(4, x // 4) * 4 == n for x in notas)) for n in range(0, 20, 4)]
        titulo, seccion = aplicacion.evaluacion.titulo, str(aplicacion.seccion)
        auditar(request, "reporte.evaluacion", f"#{aplicacion.pk} {titulo}, {seccion}", formato=formato, estudiantes=len(estudiantes))
        nombre = f"resultados_{slugify(f'{titulo} {seccion}')}.{formato}"
        if formato == "pdf":
            alcance = f"{seccion}, periodo {aplicacion.seccion.periodo}, {aplicacion.duracion_min} minutos"
            es_demo = aplicacion.seccion.grado.institucion.es_demo
            return descarga(pdf.evaluacion(titulo, alcance, cifras, intervalos, columnas, filas, es_demo), nombre, "application/pdf")
        libro = Workbook()
        agregar_hoja(libro, "Resultados", columnas, filas)
        agregar_hoja(libro, "Resumen", ["Dato", "Valor"], [
            ("Evaluación", titulo), ("Sección", seccion), *cifras, *((f"Estudiantes con nota de {i}", n) for i, n in intervalos),
        ])
        return descarga(a_bytes(libro), nombre)


@endpoint(["GET"], EsPersonal, resumen="Detalle de un intento con respuestas y soluciones", etiqueta="Evaluaciones")
def detalle_intento(request, pk):
    intento = get_object_or_404(
        IntentoEvaluacion.objects.select_related("aplicacion__evaluacion", "version", "estudiante__usuario").exclude(
            estado=IntentoEvaluacion.Estado.EN_CURSO
        ),
        pk=pk, estudiante__in=estudiantes_visibles(request.user),
    )
    return Response({**servicios.resultado(intento, True), "nombre": str(intento.estudiante), "estudiante": intento.estudiante_id})


# --- Estudiante -----------------------------------------------------------------------------------------------------

@endpoint(["GET"], EsEstudiante, resumen="Evaluaciones de mi sección y su situación", etiqueta="Estudiante: evaluaciones")
def mis_evaluaciones(request):
    estudiante = request.user.estudiante
    servicios.cerrar_vencidos(estudiante.intentos)
    salida = []
    for a in servicios.aplicaciones_de(estudiante):
        estado, motivo, intento = servicios.situacion(estudiante, a)
        version = a.evaluacion.versiones.first()
        salida.append({
            "id": a.pk, "titulo": a.evaluacion.titulo, "tipo": a.evaluacion.tipo, "tipo_texto": a.evaluacion.get_tipo_display(),
            "instrucciones": a.evaluacion.instrucciones, "duracion_min": a.duracion_min, "desde": a.desde, "hasta": a.hasta,
            "preguntas": version.preguntas.count() if version else 0, "estado": estado, "motivo": motivo,
            "intento": intento and intento.pk,
            "nota": intento and intento.nota, "rendida": intento and intento.fin,
        })
    orden = ["pretest", "postest", "retencion", "docente"]
    return Response(sorted(salida, key=lambda x: orden.index(x["tipo"])))


@endpoint(["POST"], EsEstudiante, resumen="Iniciar o continuar una evaluación", etiqueta="Estudiante: evaluaciones")
def iniciar(request, pk):
    estudiante = request.user.estudiante
    aplicacion = get_object_or_404(servicios.aplicaciones_de(estudiante), pk=pk)
    return Response(servicios.para_rendir(servicios.iniciar(estudiante, aplicacion)))


def _intento_propio(request, pk):
    estudiante = request.user.estudiante
    servicios.cerrar_vencidos(estudiante.intentos.filter(pk=pk))
    return get_object_or_404(estudiante.intentos.select_related("aplicacion__evaluacion", "version"), pk=pk)


@endpoint(["GET"], EsEstudiante, resumen="Estado de un intento: preguntas si está en curso o resultado", etiqueta="Estudiante: evaluaciones")
def intento(request, pk):
    actual = _intento_propio(request, pk)
    if actual.estado == IntentoEvaluacion.Estado.EN_CURSO:
        return Response({"en_curso": True, **servicios.para_rendir(actual)})
    return Response({"en_curso": False, **servicios.resultado(actual, not actual.aplicacion.evaluacion.es_oficial)})


@endpoint(["POST"], EsEstudiante, resumen="Autoguardar una respuesta", etiqueta="Estudiante: evaluaciones")
def responder(request, pk):
    d = request.data
    alternativa = d.get("alternativa")
    if alternativa is not None and not isinstance(alternativa, int):
        raise ValidationError({"alternativa": "Valor no válido."})
    if not isinstance(d.get("respuesta"), int):
        raise ValidationError({"respuesta": "Indica la pregunta que se responde."})
    segundos = servicios.guardar_respuesta(
        pk, request.user.estudiante, d["respuesta"], alternativa, d.get("valor"), d.get("marcada")
    )
    return Response({"guardado": True, "segundos_restantes": segundos})


@endpoint(["POST"], EsEstudiante, resumen="Entregar la evaluación", etiqueta="Estudiante: evaluaciones")
def entregar(request, pk):
    actual = _intento_propio(request, pk)
    servicios.entregar(actual.pk)
    return Response({"id": actual.pk})


@endpoint(["GET"], EsEstudiante, resumen="Comparación de mi examen inicial y final", etiqueta="Estudiante: evaluaciones")
def mi_comparacion(request):
    return Response(servicios.comparar(request.user.estudiante))
