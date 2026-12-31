"""API del personal: panel, fichas, alertas, asignaciones, observaciones, investigación y reportes."""
import json
from types import SimpleNamespace

from django.db import transaction
from django.db.models import Count, Exists, Max, Min, OuterRef, Q
from django.db.models.functions import Coalesce
from django.shortcuts import get_object_or_404
from django.utils import timezone
from openpyxl import Workbook
from rest_framework import mixins, serializers, viewsets
from rest_framework.decorators import action
from rest_framework.exceptions import PermissionDenied, ValidationError
from rest_framework.response import Response

from aprendizaje import alertas, servicios
from aprendizaje.models import (
    Alerta, Asignacion, AsignacionEstudiante, EjercicioPractica, MensajeTutor, ObservacionDocente, PasoRuta, Recomendacion,
)
from contenidos.catalogo import DESEMPENOS
from contenidos.numeros import num
from contenidos.serializadores import DesempenoPorCodigo
from contenidos.servicios import respuesta_correcta
from contenidos.vistas import desempeno_por_codigo
from cuentas.models import Estudiante, Rol, Seccion
from cuentas.servicios import leer_whatsapp
from nucleo import parametros
from nucleo.api import endpoint
from nucleo.auditoria import AuditoriaMixin, auditar
from nucleo.excel import a_bytes, agregar_hoja, descarga
from nucleo.models import Auditoria
from nucleo.paginacion import Paginacion
from nucleo.permisos import EsAdmin, EsPersonal, de_institucion, estudiantes_visibles, secciones_visibles

from . import asistente, exportaciones, pdf
from .consultas import Filtros, estudiantes_de, filas_estudiantes, panel
from .estadistica import analizar, comparar_grupos, matriz_correlaciones
from .ficha import ficha, para_familia


# --- Panel y fichas -------------------------------------------------------------------------------------------------

@endpoint(["GET"], EsPersonal, resumen="Panel de analítica con filtros", etiqueta="Docente")
def ver_panel(request):
    alertas.evaluar(estudiantes_visibles(request.user).filter(usuario__is_active=True, matriculas__activa=True).distinct())
    return Response(panel(Filtros(request)))


def _estudiante(request, pk):
    return get_object_or_404(estudiantes_de(request.user), pk=pk)


@endpoint(["GET"], EsPersonal, resumen="Ficha académica completa de un estudiante", etiqueta="Docente")
def ver_ficha(request, pk):
    return Response(ficha(_estudiante(request, pk)))


@endpoint(["POST"], EsPersonal, resumen="Cambiar o borrar el WhatsApp del apoderado", etiqueta="Docente")
def cambiar_apoderado(request, pk):
    """Vacío autoriza al estudiante a registrarlo de nuevo."""
    estudiante, valor = _estudiante(request, pk), request.data.get("whatsapp_apoderado")
    if valor is None:
        raise ValidationError({"whatsapp_apoderado": "Escribe el número o déjalo vacío."})
    estudiante.whatsapp_apoderado = leer_whatsapp(valor) if str(valor).strip() else ""
    estudiante.save(update_fields=["whatsapp_apoderado"])
    auditar(request, "apoderado.modificar", f"estudiante #{pk}")  # sin el número: es un dato personal
    return Response({"whatsapp_apoderado": estudiante.whatsapp_apoderado})


@endpoint(["POST"], EsPersonal, resumen="Resumen de un estudiante escrito por la IA", etiqueta="Docente")
def resumir_estudiante(request, pk):
    texto = asistente.resumen_estudiante(_estudiante(request, pk))
    auditar(request, "asistente.resumen", f"estudiante #{pk}")
    return Response({"texto": texto})


@endpoint(["POST"], EsPersonal, resumen="Borrador del mensaje para el apoderado escrito por la IA", etiqueta="Docente")
def redactar_mensaje(request, pk):
    """`alerta` (opcional) limita el mensaje a esa alerta. MathPro no lo envía."""
    texto = asistente.mensaje_apoderado(_estudiante(request, pk), request.user, request.data.get("alerta"))
    auditar(request, "asistente.mensaje", f"estudiante #{pk}")
    return Response({"texto": texto})


@endpoint(["POST"], EsPersonal, resumen="Errores comunes de la semana resumidos por la IA, con los filtros del panel", etiqueta="Docente")
def resumir_salon(request):
    texto = asistente.resumen_salon(Filtros(request))
    auditar(request, "asistente.salon")
    return Response({"texto": texto})


class ClaseSerializer(serializers.Serializer):
    desempeno = DesempenoPorCodigo()
    estudiantes = serializers.ListField(child=serializers.IntegerField(), min_length=1, max_length=100)


@endpoint(["POST"], EsPersonal, resumen="Sesión de refuerzo escrita por la IA y ficha de ejercicios de las plantillas", etiqueta="Docente")
def preparar_clase(request):
    pedido = ClaseSerializer(data=request.data)
    pedido.is_valid(raise_exception=True)
    ids, desempeno = set(pedido.validated_data["estudiantes"]), pedido.validated_data["desempeno"]
    if estudiantes_visibles(request.user).filter(pk__in=ids).distinct().count() != len(ids):
        raise ValidationError({"estudiantes": "Hay estudiantes que no están en tus secciones."})
    resultado = asistente.clase(ids, desempeno)
    auditar(request, "asistente.clase", desempeno.codigo, estudiantes=len(ids))
    return Response(resultado)


@endpoint(["GET"], EsPersonal, resumen="Respuestas incorrectas de un estudiante", etiqueta="Docente")
def ver_errores(request, pk):
    errores = _estudiante(request, pk).errores.select_related("desempeno", "version__pregunta").prefetch_related("version__alternativas")
    return Response([
        {
            "id": e.pk, "desempeno": e.desempeno.codigo, "enunciado": e.version.enunciado, "visual": e.version.visual,
            "respuesta_dada": e.respuesta_dada, "respuesta_correcta": respuesta_correcta(e.version), "procedimiento": e.version.procedimiento,
            "tipo_error": e.get_tipo_error_display(), "intentos": e.intentos, "estado": e.estado, "estado_texto": e.get_estado_display(),
            "fecha": e.ultima_falla, "dificultad": e.version.pregunta.dificultad,
        }
        for e in errores[:200]
    ])


@endpoint(["GET"], EsPersonal, resumen="Cómo resolvió cada ejercicio de práctica: respuestas, pasos y revisión de su foto", etiqueta="Docente")
def ver_ejercicios(request, pk):
    """Del más reciente al más antiguo. `?ver=todos` incluye los que resolvió sin fallar; `?desempeno=C1.2` filtra."""
    ejercicios = (
        EjercicioPractica.objects.filter(practica__estudiante=_estudiante(request, pk))
        .select_related("practica__desempeno", "version__pregunta")
        .prefetch_related("intentos__alternativa", "version__alternativas", "revisiones")
        .order_by(Coalesce("resuelto", "practica__inicio").desc(), "-pk")
    )
    if request.query_params.get("desempeno"):
        ejercicios = ejercicios.filter(practica__desempeno=desempeno_por_codigo(request.query_params["desempeno"]))
    revisado = Exists(MensajeTutor.objects.filter(ejercicio=OuterRef("pk")))
    if request.query_params.get("ver") == "todos":
        ejercicios = ejercicios.filter(~Q(estado=EjercicioPractica.Estado.PENDIENTE) | Q(acerto_primera__isnull=False) | ~Q(pasos=[]) | revisado)
    else:
        ejercicios = ejercicios.filter(
            Q(acerto_primera=False) | Q(pasos__contains=[{"acerto": False}]) | Q(pasos__contains=[{"intentos": servicios.INTENTOS_PASO}]) | revisado
        )
    paginador = Paginacion()
    pagina = paginador.paginate_queryset(ejercicios, request)
    return paginador.get_paginated_response([servicios.ejercicio_para_docente(e) for e in pagina])


@endpoint(["GET", "PUT", "DELETE"], EsPersonal, resumen="Ver, reordenar o recalcular la ruta de un estudiante", etiqueta="Docente")
def ver_ruta(request, pk):
    """PUT `{orden: ["C1.2", ...], motivo}` fija esos desempeños al inicio. DELETE devuelve el control al motor."""
    estudiante = _estudiante(request, pk)
    if request.method == "PUT":
        orden, motivo = request.data.get("orden"), str(request.data.get("motivo", "")).strip()
        if not isinstance(orden, list) or not orden or len(set(orden)) != len(orden) or not set(orden) <= set(DESEMPENOS):
            raise ValidationError({"orden": "Indica desempeños válidos y sin repetir."})
        if not estudiante.ruta.exists():
            raise ValidationError("El estudiante aún no tiene ruta: primero debe rendir el diagnóstico.")
        with transaction.atomic():
            estudiante.ruta.update(fijado_por=None)
            for i, codigo in enumerate(orden):
                estudiante.ruta.filter(desempeno__codigo=codigo).update(
                    orden=i, fijado_por=request.user, estado=PasoRuta.Estado.PENDIENTE, motivo=(motivo or "Tu docente lo priorizó para ti.")[:300]
                )
            servicios.recalcular_ruta(estudiante)
        auditar(request, "ruta.modificar", f"estudiante #{pk}", orden=orden)
    elif request.method == "DELETE":
        with transaction.atomic():
            estudiante.ruta.update(fijado_por=None)
            servicios.recalcular_ruta(estudiante)
        auditar(request, "ruta.recalcular", f"estudiante #{pk}")
    return Response([
        {"orden": s.orden, "codigo": s.desempeno.codigo, "nombre": s.desempeno.nombre_corto, "estado": s.estado, "motivo": s.motivo, "fijado": bool(s.fijado_por_id)}
        for s in estudiante.ruta.select_related("desempeno")
    ])


@endpoint(["POST"], EsPersonal, resumen="Reemplazar la recomendación de un desempeño", etiqueta="Docente")
def recomendar(request, pk):
    """El docente sustituye la recomendación del motor. La anterior queda en el historial."""
    estudiante, mensaje = _estudiante(request, pk), str(request.data.get("mensaje", "")).strip()
    if not 5 <= len(mensaje) <= 300:
        raise ValidationError({"mensaje": "Escribe entre 5 y 300 caracteres."})
    desempeno = desempeno_por_codigo(request.data.get("desempeno"))
    with transaction.atomic():
        estudiante.recomendaciones.filter(vigente=True, desempeno=desempeno).update(vigente=False, modificada_por=request.user)
        nueva = Recomendacion.objects.create(
            estudiante=estudiante, desempeno=desempeno, accion="docente", mensaje=mensaje, motivo=f"Indicación de {request.user}.", modificada_por=request.user
        )
    auditar(request, "recomendacion.modificar", f"estudiante #{pk}", desempeno=desempeno.codigo)
    return Response({"id": nueva.pk}, status=201)


# --- Observaciones, alertas y asignaciones --------------------------------------------------------------------------

class EstudianteVisible(serializers.PrimaryKeyRelatedField):
    def get_queryset(self):
        return estudiantes_visibles(self.context["request"].user)


class ObservacionSerializer(serializers.ModelSerializer):
    estudiante = EstudianteVisible()
    desempeno = DesempenoPorCodigo(required=False, allow_null=True)

    class Meta:
        model = ObservacionDocente
        fields = ["id", "estudiante", "desempeno", "texto", "fecha"]


class ObservacionViewSet(AuditoriaMixin, mixins.CreateModelMixin, mixins.UpdateModelMixin, mixins.DestroyModelMixin, viewsets.GenericViewSet):
    serializer_class = ObservacionSerializer
    permission_classes = [EsPersonal]

    def get_queryset(self):
        return ObservacionDocente.objects.filter(docente=self.request.user, estudiante__in=estudiantes_visibles(self.request.user))

    def perform_create(self, serializer):
        self._auditar("crear", serializer.save(docente=self.request.user))


class AlertaSerializer(serializers.ModelSerializer):
    nombre = serializers.StringRelatedField(source="estudiante")
    whatsapp_apoderado = serializers.CharField(source="estudiante.whatsapp_apoderado", read_only=True)
    desempeno = serializers.CharField(source="desempeno.codigo", read_only=True, default=None)
    competencia = serializers.CharField(source="competencia.codigo", read_only=True, default=None)
    tipo_texto = serializers.CharField(source="get_tipo_display", read_only=True)
    prioridad_texto = serializers.CharField(source="get_prioridad_display", read_only=True)
    estado_texto = serializers.CharField(source="get_estado_display", read_only=True)
    atendida_por = serializers.StringRelatedField()

    class Meta:
        model = Alerta
        fields = [
            "id", "estudiante", "nombre", "whatsapp_apoderado", "tipo", "tipo_texto", "motivo", "recomendacion", "prioridad", "prioridad_texto", "desempeno", "competencia",
            "estado", "estado_texto", "observacion", "atendida_por", "fecha", "actualizado",
        ]
        read_only_fields = ["estudiante", "tipo", "motivo", "recomendacion", "prioridad"]


class AlertaViewSet(AuditoriaMixin, mixins.UpdateModelMixin, viewsets.ReadOnlyModelViewSet):
    serializer_class = AlertaSerializer
    permission_classes = [EsPersonal]
    http_method_names = ["get", "patch", "head", "options"]

    def get_queryset(self):
        consulta = Alerta.objects.filter(estudiante__in=estudiantes_visibles(self.request.user)).select_related(
            "estudiante__usuario", "desempeno", "competencia", "atendida_por"
        )
        q = self.request.query_params
        if q.get("abiertas"):
            consulta = consulta.exclude(estado=Alerta.Estado.RESUELTA)
        for campo in ("estado", "tipo", "prioridad", "estudiante"):
            if q.get(campo) and (campo in ("estado", "tipo") or q[campo].isdecimal()):
                consulta = consulta.filter(**{campo: q[campo]})
        if q.get("seccion", "").isdecimal():
            consulta = consulta.filter(estudiante__matriculas__seccion=q["seccion"], estudiante__matriculas__activa=True)
        return consulta

    def _al_dia(self):
        alertas.evaluar(estudiantes_visibles(self.request.user).filter(usuario__is_active=True, matriculas__activa=True).distinct())

    def list(self, request, *args, **kwargs):
        self._al_dia()
        return super().list(request, *args, **kwargs)

    @action(detail=False, url_path="por-estudiante")
    def por_estudiante(self, request):
        """Las mismas alertas y filtros, una entrada por estudiante: primero quien tiene la más urgente y más alertas."""
        self._al_dia()
        consulta = self.get_queryset()
        orden = consulta.order_by().values("estudiante").annotate(urgente=Min("prioridad"), n=Count("id"), ultima=Max("fecha"))
        pagina = [g["estudiante"] for g in self.paginate_queryset(orden.order_by("urgente", "-n", "-ultima", "estudiante"))]
        grupos = {pk: [] for pk in pagina}
        for a in self.get_serializer(consulta.filter(estudiante__in=pagina), many=True).data:
            grupos[a["estudiante"]].append(a)
        respuesta = self.get_paginated_response([{"estudiante": pk, "nombre": g[0]["nombre"], "alertas": g} for pk, g in grupos.items() if g])
        respuesta.data["alertas"] = consulta.count()
        return respuesta

    def perform_update(self, serializer):
        self._auditar("modificar", serializer.save(atendida_por=self.request.user), estado=serializer.instance.estado)


class AsignacionSerializer(serializers.ModelSerializer):
    """Se asigna a una sección completa o a estudiantes elegidos."""

    desempeno = DesempenoPorCodigo()
    desempeno_nombre = serializers.CharField(source="desempeno.nombre_corto", read_only=True)
    tipo_texto = serializers.CharField(source="get_tipo_display", read_only=True)
    seccion = serializers.PrimaryKeyRelatedField(queryset=Seccion.objects.all(), write_only=True, required=False)
    estudiantes = serializers.ListField(child=serializers.IntegerField(), write_only=True, required=False)

    class Meta:
        model = Asignacion
        fields = ["id", "desempeno", "desempeno_nombre", "tipo", "tipo_texto", "dificultad", "instrucciones", "vence", "creada", "seccion", "estudiantes"]

    def validate_vence(self, vence):
        if vence <= timezone.now():
            raise serializers.ValidationError("La fecha límite debe ser futura.")
        return vence

    def validate(self, datos):
        usuario = self.context["request"].user
        seccion, elegidos = datos.pop("seccion", None), datos.pop("estudiantes", None)
        if not self.instance:
            visibles = estudiantes_visibles(usuario).filter(matriculas__activa=True, usuario__is_active=True)
            if seccion:
                if not secciones_visibles(usuario).filter(pk=seccion.pk).exists():
                    raise serializers.ValidationError({"seccion": "No tienes acceso a esta sección."})
                destinatarios = list(visibles.filter(matriculas__seccion=seccion).distinct())
            else:
                destinatarios = list(visibles.filter(pk__in=elegidos or []).distinct())
                if len(destinatarios) != len(set(elegidos or [])):
                    raise serializers.ValidationError({"estudiantes": "Hay estudiantes que no están a tu cargo."})
            if not destinatarios:
                raise serializers.ValidationError({"estudiantes": "Elige una sección con estudiantes o al menos un estudiante."})
            datos["destinatarios"] = destinatarios
        return datos

    @transaction.atomic
    def create(self, datos):
        destinatarios = datos.pop("destinatarios")
        asignacion = Asignacion.objects.create(**datos, docente=self.context["request"].user)
        AsignacionEstudiante.objects.bulk_create(AsignacionEstudiante(asignacion=asignacion, estudiante=e) for e in destinatarios)
        return asignacion

    def to_representation(self, asignacion):
        filas = [
            {"estudiante": d.estudiante_id, "nombre": str(d.estudiante), "completada": d.completada}
            for d in asignacion.destinatarios.select_related("estudiante__usuario")
        ]
        return {
            **super().to_representation(asignacion), "docente": str(asignacion.docente), "destinatarios": filas,
            "completadas": sum(f["completada"] is not None for f in filas),
        }


class AsignacionViewSet(AuditoriaMixin, viewsets.ModelViewSet):
    serializer_class = AsignacionSerializer
    permission_classes = [EsPersonal]
    http_method_names = ["get", "post", "patch", "delete", "head", "options"]

    def get_queryset(self):
        consulta = Asignacion.objects.select_related("desempeno", "docente")
        if self.request.user.rol == Rol.DOCENTE:
            return consulta.filter(docente=self.request.user)
        return de_institucion(consulta, self.request.user, "docente__institucion")


# --- Investigación y reportes ---------------------------------------------------------------------------------------

@endpoint(["GET"], EsPersonal, resumen="Análisis estadístico con filtros y grupos", etiqueta="Investigación")
def investigacion(request):
    filas = filas_estudiantes(Filtros(request))
    return Response({
        **analizar(filas),
        "grupos": [
            {"grupo": g, "nombre": n, **analizar([f for f in filas if f["grupo"] == g])}
            for g, n in exportaciones.GRUPOS.items() if any(f["grupo"] == g for f in filas)
        ],
        "competencias": comparar_grupos(filas, exportaciones.CODIGOS_COMPETENCIA),
        "desempenos": comparar_grupos(filas, DESEMPENOS),
        "correlaciones": matriz_correlaciones(filas),
        "puntos": [
            {
                "codigo": f["codigo_anonimo"], "grupo": f["grupo"],
                **{c: f[c] for c in ("pre_nota", "pos_nota", "dif_nota", "minutos", "practicas", "ejercicios", "errores", "dias_activos")},
            }
            for f in filas
        ],
        "notas": exportaciones.NOTAS,
    })


@endpoint(["GET"], EsPersonal, resumen="Diccionario de datos de la exportación", etiqueta="Investigación")
def ver_diccionario(request):
    return Response([dict(zip(("variable", "descripcion", "tipo", "valores"), v)) for v in exportaciones.diccionario()])


EXPORTACIONES = {
    "xlsx": (exportaciones.investigacion_excel, "mathpro_investigacion.xlsx", None),
    "csv": (exportaciones.investigacion_csv, "mathpro_investigacion.csv", "text/csv; charset=utf-8"),
    "spss": (exportaciones.investigacion_spss, "mathpro_spss.zip", "application/zip"),
}


@endpoint(["GET"], EsPersonal, resumen="Exportación anonimizada (xlsx, csv o spss)", etiqueta="Investigación")
def exportar_investigacion(request, formato):
    if formato not in EXPORTACIONES:
        raise ValidationError("Formato no disponible.")
    generar, nombre, tipo = EXPORTACIONES[formato]
    filas = filas_estudiantes(Filtros(request))
    auditar(request, "reporte.investigacion", formato, filas=len(filas))
    return descarga(generar(filas), nombre, *([tipo] if tipo else []))


@endpoint(["GET"], EsPersonal, resumen="Reporte grupal en PDF o Excel con los filtros aplicados", etiqueta="Reportes")
def reporte_grupal(request, formato):
    filtros = Filtros(request)
    filas = filas_estudiantes(filtros)
    if not filas:
        raise ValidationError("No hay estudiantes con los filtros elegidos.")
    auditar(request, "reporte.grupal", formato, filas=len(filas))
    if formato == "xlsx":
        return descarga(exportaciones.grupal_excel(filas), "reporte_grupal.xlsx")
    if formato != "pdf":
        raise ValidationError("Formato no disponible.")
    secciones = sorted({f["seccion_texto"] for f in filas})
    partes = [", ".join(secciones), f"Periodo {filas[0]['periodo']}"]
    if filtros.desde or filtros.hasta:
        partes.append(f"Actividad del {filtros.desde or 'inicio'} al {filtros.hasta or 'día de hoy'}")
    es_demo = Estudiante.objects.filter(pk__in=[f["id"] for f in filas], usuario__institucion__es_demo=True).exists()
    return descarga(pdf.grupal(filas, " · ".join(partes), es_demo), "reporte_grupal.pdf", "application/pdf")


@endpoint(["GET"], EsPersonal, resumen="Ficha individual en PDF", etiqueta="Reportes")
def reporte_individual(request, pk):
    estudiante = _estudiante(request, pk)
    auditar(request, "reporte.individual", f"estudiante #{pk}")
    return descarga(pdf.individual(ficha(estudiante)), f"ficha_{estudiante.usuario.username}.pdf", "application/pdf")


@endpoint(["GET"], EsPersonal, resumen="Informe de una hoja para el apoderado, en PDF", etiqueta="Reportes")
def reporte_familia(request, pk):
    estudiante = _estudiante(request, pk)
    auditar(request, "reporte.familia", f"estudiante #{pk}")
    return descarga(pdf.familia(para_familia(estudiante), str(request.user)), f"informe_{estudiante.usuario.username}.pdf", "application/pdf")


@endpoint(["GET"], EsPersonal, resumen="Resumen semanal de una sección en PDF, para imprimir", etiqueta="Reportes")
def reporte_semanal(request):
    """Solo admite `seccion`: con otros filtros las cifras ya no serían las de la sección."""
    pk = request.query_params.get("seccion", "")
    if not pk.isdecimal():
        raise ValidationError({"seccion": "Elige una sección para descargar su resumen semanal."})
    seccion = get_object_or_404(secciones_visibles(request.user), pk=pk)
    filas = filas_estudiantes(Filtros(SimpleNamespace(user=request.user, query_params={"seccion": pk})))
    if not filas:
        raise ValidationError({"seccion": "Esta sección no tiene estudiantes matriculados."})
    estudiantes = estudiantes_visibles(request.user).filter(pk__in=[f["id"] for f in filas])
    alertas.evaluar(estudiantes.filter(usuario__is_active=True))
    abiertas = list(Alerta.objects.filter(estudiante__in=estudiantes).exclude(estado=Alerta.Estado.RESUELTA).select_related("desempeno", "competencia"))
    auditar(request, "reporte.semanal", f"sección #{seccion.pk}", filas=len(filas))
    return descarga(pdf.semanal(filas, abiertas, seccion, parametros.todos()), "resumen_semanal.pdf", "application/pdf")


# --- Administración -------------------------------------------------------------------------------------------------

@endpoint(["GET", "PATCH"], EsAdmin, resumen="Parámetros del sistema", etiqueta="Administración")
def ver_parametros(request):
    """Los parámetros son comunes a toda la instalación: solo los modifica la administración general."""
    if request.method == "PATCH":
        if request.user.institucion_id:
            raise PermissionDenied("Los parámetros los modifica la administración general.")
        if not isinstance(request.data, dict) or not request.data:
            raise ValidationError("Envía al menos un parámetro.")
        parametros.guardar(request.data, request.user)
        auditar(request, "parametro.modificar", ", ".join(sorted(request.data)), valores=dict(request.data))
    valores = parametros.todos()
    return Response([
        {"clave": c, "grupo": grupo, "descripcion": d, "defecto": defecto, "valor": valores[c]} for c, (grupo, d, defecto) in parametros.PARAMETROS.items()
    ])


class AuditoriaSerializer(serializers.ModelSerializer):
    usuario = serializers.StringRelatedField()

    class Meta:
        model = Auditoria
        fields = ["id", "usuario", "accion", "objeto", "detalle", "ip", "fecha"]


LIMITE_AUDITORIA = 10_000  # filas por archivo


class AuditoriaViewSet(viewsets.ReadOnlyModelViewSet):
    serializer_class = AuditoriaSerializer
    permission_classes = [EsAdmin]

    def get_queryset(self):
        consulta = de_institucion(Auditoria.objects.select_related("usuario"), self.request.user)
        q = self.request.query_params
        if q.get("accion"):
            consulta = consulta.filter(accion__startswith=q["accion"])
        if q.get("buscar"):
            consulta = consulta.filter(objeto__icontains=q["buscar"])
        filtros = Filtros(self.request)
        if filtros.desde:
            consulta = consulta.filter(fecha__date__gte=filtros.desde)
        if filtros.hasta:
            consulta = consulta.filter(fecha__date__lte=filtros.hasta)
        return consulta

    @action(detail=False, methods=["get"])
    def exportar(self, request):
        """Excel con los filtros aplicados, del registro más reciente al más antiguo."""
        def detalle(valor):
            return ", ".join(map(str, valor)) if isinstance(valor, list) else valor if isinstance(valor, str) else json.dumps(valor, ensure_ascii=False)

        registros = list(self.get_queryset()[: LIMITE_AUDITORIA + 1])
        filas = registros[:LIMITE_AUDITORIA]
        libro = Workbook()
        if len(registros) > LIMITE_AUDITORIA:  # va primero: es lo que se ve al abrir
            agregar_hoja(libro, "Aviso", ["Archivo incompleto"], [
                [f"Solo contiene los {num(LIMITE_AUDITORIA)} registros más recientes de tu búsqueda. Acorta las fechas para obtener los demás."],
            ])
        agregar_hoja(libro, "Auditoría", ["Fecha", "Usuario", "Acción", "Objeto", "Detalle", "IP"], [
            [
                timezone.localtime(r.fecha).replace(tzinfo=None, microsecond=0), str(r.usuario or "Anónimo"), r.accion, r.objeto,
                " · ".join(f"{c}: {detalle(v)}" for c, v in (r.detalle or {}).items()), r.ip,
            ]
            for r in filas
        ])
        auditar(request, "auditoria.exportar", filas=len(filas), filtros={c: v for c, v in request.query_params.items() if v})
        return descarga(a_bytes(libro), "auditoria.xlsx")
