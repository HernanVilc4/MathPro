import re
from pathlib import Path

from django.conf import settings
from django.db.models import Count, Q
from django.http import FileResponse, HttpResponse
from django.shortcuts import get_object_or_404
from rest_framework import mixins, viewsets
from rest_framework.decorators import action
from rest_framework.exceptions import PermissionDenied, ValidationError
from rest_framework.permissions import IsAuthenticated
from rest_framework.response import Response

from cuentas.models import Rol
from nucleo.auditoria import AuditoriaMixin, auditar
from nucleo.permisos import EsAdmin, EsPersonal, de_institucion

from .generar import CAMBIOS, PedidoSerializer, desde_foto, generar, variante
from .models import Competencia, Desempeno, EstadoRevision, Leccion, Pregunta, RecursoEducativo
from .serializadores import (
    FORMATOS, CompetenciaSerializer, DesempenoSerializer, LeccionSerializer, PreguntaSerializer, RecursoSerializer,
    puede_editar, revisar,
)

# «grafico» también encuentra «gráfico».
SIN_TILDES = str.maketrans({c: f"[{g}]" for g in ("aá", "eé", "ií", "oó", "uúü", "nñ") for c in g})


class CompetenciaViewSet(mixins.UpdateModelMixin, viewsets.ReadOnlyModelViewSet):
    """Las cuatro competencias son fijas: solo se ajusta su nombre corto."""

    queryset = Competencia.objects.prefetch_related("desempenos__competencia")
    serializer_class = CompetenciaSerializer
    pagination_class = None
    http_method_names = ["get", "patch", "head", "options"]

    def get_permissions(self):
        return [IsAuthenticated() if self.action in ("list", "retrieve") else EsAdmin()]


class DesempenoViewSet(AuditoriaMixin, mixins.UpdateModelMixin, viewsets.ReadOnlyModelViewSet):
    """Los veinte desempeños son fijos: se ajusta su nombre corto y las aclaraciones pedagógicas."""

    queryset = Desempeno.objects.select_related("competencia")
    serializer_class = DesempenoSerializer
    pagination_class = None
    http_method_names = ["get", "patch", "head", "options"]

    def get_permissions(self):
        return [IsAuthenticated() if self.action in ("list", "retrieve") else EsAdmin()]


class RevisionMixin:
    """Acción de revisión docente compartida por preguntas, lecciones y recursos."""

    @action(detail=True, methods=["post"], permission_classes=[EsPersonal])
    def revisar(self, request, pk=None):
        objeto, estado = self.get_object(), request.data.get("estado")
        if estado not in EstadoRevision.values:
            raise ValidationError({"estado": "Estado no válido."})
        nota = str(request.data.get("nota", "")).strip()
        if estado == EstadoRevision.OBSERVADO and not nota:
            raise ValidationError({"nota": "Describe la observación para que se pueda corregir."})
        revisar(objeto, estado, request.user, nota)
        auditar(request, f"{objeto._meta.model_name}.revisar", f"#{objeto.pk}", estado=estado)
        return Response(self.get_serializer(objeto).data)


class LeccionViewSet(RevisionMixin, AuditoriaMixin, mixins.UpdateModelMixin, viewsets.ReadOnlyModelViewSet):
    """Lecciones para el personal. El docente valida; la administración edita."""

    queryset = Leccion.objects.select_related("unidad__desempeno", "revisado_por").prefetch_related("ejemplos")
    serializer_class = LeccionSerializer
    pagination_class = None
    http_method_names = ["get", "patch", "post", "head", "options"]

    def get_permissions(self):
        return [EsAdmin() if self.action == "partial_update" else EsPersonal()]


class RecursoViewSet(RevisionMixin, AuditoriaMixin, viewsets.ModelViewSet):
    """Videos, documentos y enlaces que agrega la institución. El estudiante solo ve los aprobados."""

    serializer_class = RecursoSerializer
    pagination_class = None
    http_method_names = ["get", "post", "patch", "delete", "head", "options"]

    def get_permissions(self):
        return [IsAuthenticated() if self.action in ("list", "retrieve", "archivo") else EsPersonal()]

    def get_queryset(self):
        usuario = self.request.user
        consulta = de_institucion(RecursoEducativo.objects.select_related("desempeno", "creado_por"), usuario)
        if usuario.rol == Rol.ESTUDIANTE:
            consulta = consulta.filter(estado_revision=EstadoRevision.APROBADO)
        codigo = self.request.query_params.get("desempeno")
        return consulta.filter(desempeno__codigo=codigo) if codigo else consulta

    def perform_create(self, serializer):
        usuario = self.request.user
        if usuario.institucion_id is None:
            raise ValidationError("Ingresa con una cuenta de la institución para agregar materiales.")
        recurso = serializer.save(institucion=usuario.institucion, creado_por=usuario)
        if usuario.rol == Rol.DOCENTE:
            revisar(recurso, EstadoRevision.APROBADO, usuario, "Agregado por el docente.")
        self._auditar("crear", recurso)

    def perform_destroy(self, recurso):
        archivo = recurso.archivo
        super().perform_destroy(recurso)
        if archivo:
            archivo.delete(save=False)

    @action(detail=True, methods=["get"])
    def archivo(self, request, pk=None):
        """Entrega el archivo solo a quien puede ver el recurso."""
        recurso = self.get_object()
        if not recurso.archivo:
            raise ValidationError("El recurso no tiene archivo.")
        tipo = FORMATOS[Path(recurso.archivo.name).suffix][2]
        if settings.USAR_X_ACCEL:
            respuesta = HttpResponse(content_type=tipo)
            respuesta["X-Accel-Redirect"] = f"/archivos-protegidos/{recurso.archivo.name}"
        else:
            respuesta = FileResponse(recurso.archivo.open("rb"), content_type=tipo)
        respuesta["Content-Disposition"] = "inline"
        respuesta["X-Frame-Options"] = "SAMEORIGIN"
        return respuesta


class PreguntaViewSet(RevisionMixin, AuditoriaMixin, viewsets.ModelViewSet):
    serializer_class = PreguntaSerializer
    permission_classes = [EsPersonal]
    http_method_names = ["get", "post", "patch", "head", "options"]

    def get_queryset(self):
        usuario = self.request.user
        consulta = Pregunta.objects.select_related(
            "desempeno__competencia", "version_actual__autor", "revisado_por"
        ).prefetch_related("version_actual__alternativas")
        if usuario.institucion_id:
            consulta = consulta.filter(Q(institucion=None) | Q(institucion=usuario.institucion_id))
        f = self.request.query_params
        for campo, filtro in {
            "desempeno": "desempeno__codigo", "competencia": "desempeno__competencia__codigo", "banco": "banco",
            "tipo": "tipo", "estado": "estado_revision", "origen": "origen",
        }.items():
            if f.get(campo):
                consulta = consulta.filter(**{filtro: f[campo]})
        if f.get("dificultad", "").isdecimal():
            consulta = consulta.filter(dificultad=f["dificultad"])
        for palabra in f.get("buscar", "").lower().split():
            patron = re.escape(palabra).translate(SIN_TILDES)
            consulta = consulta.filter(
                Q(version_actual__enunciado__iregex=patron) | Q(desempeno__codigo__iregex=patron)
                | Q(desempeno__nombre_corto__iregex=patron) | Q(desempeno__competencia__nombre_corto__iregex=patron)
            )
        return consulta

    def perform_update(self, serializer):
        if not puede_editar(self.request.user, serializer.instance):
            raise PermissionDenied("El contenido común lo edita la administración. Puedes observarlo o crear tu propia versión.")
        super().perform_update(serializer)

    @action(detail=True, methods=["get"])
    def versiones(self, request, pk=None):
        from .serializadores import VersionSerializer

        consulta = self.get_object().versiones.select_related("autor").prefetch_related("alternativas")
        return Response(VersionSerializer(consulta, many=True).data)

    @action(detail=False, methods=["post"], url_path="revisar-lote")
    def revisar_lote(self, request):
        """Aprueba varias preguntas que el docente ya leyó (hasta 100)."""
        ids = request.data.get("ids")
        if not isinstance(ids, list) or not 0 < len(ids) <= 100 or not all(isinstance(i, int) for i in ids):
            raise ValidationError({"ids": "Selecciona entre 1 y 100 preguntas."})
        preguntas = list(self.get_queryset().filter(pk__in=ids))
        for p in preguntas:
            revisar(p, EstadoRevision.APROBADO, request.user)
        auditar(request, "pregunta.revisar_lote", cantidad=len(preguntas), ids=[p.pk for p in preguntas])
        return Response({"aprobadas": len(preguntas)})

    @action(detail=False, methods=["post"])
    def generar(self, request):
        """Crea preguntas para las evaluaciones del docente, con plantillas o IA. Quedan pendientes de revisión."""
        pedido = PedidoSerializer(data=request.data)
        pedido.is_valid(raise_exception=True)
        creadas = generar(request, **pedido.validated_data)
        auditar(request, "pregunta.generar", modo=pedido.validated_data["modo"], ids=[p.pk for p in creadas])
        return Response({"creadas": len(creadas), "pedidas": pedido.validated_data["cantidad"], "desempeno": pedido.validated_data["desempeno"].codigo}, status=201)

    @action(detail=True, methods=["post"])
    def variante(self, request, pk=None):
        """Crea con IA otra pregunta a partir de esta: más fácil, más difícil o con otra situación. Queda pendiente."""
        original, cambio = self.get_object(), request.data.get("cambio")
        if not isinstance(cambio, str) or cambio not in CAMBIOS:
            raise ValidationError({"cambio": "Elige qué quieres cambiar."})
        nueva = variante(request, original, cambio)
        auditar(request, "pregunta.generar", f"pregunta #{nueva.pk}", modo="variante", original=original.pk, cambio=CAMBIOS[cambio][0])
        return Response({"id": nueva.pk}, status=201)

    @action(detail=False, methods=["post"], url_path="desde-foto")
    def desde_foto(self, request):
        """Copia con IA las preguntas de una foto (formulario, campo `foto`). Quedan pendientes de revisión."""
        creadas, leidas = desde_foto(request, request.FILES.get("foto"))
        auditar(request, "pregunta.generar", modo="foto", ids=[p.pk for p in creadas])
        return Response({"creadas": len(creadas), "leidas": leidas}, status=201)

    @action(detail=False, methods=["get"])
    def resumen(self, request):
        """Conteo por banco y estado de revisión."""
        filas = self.get_queryset().order_by().values("banco", "estado_revision").annotate(n=Count("id"))
        salida = {}
        for f in filas:
            salida.setdefault(f["banco"], {})[f["estado_revision"]] = f["n"]
        return Response(salida)


def desempeno_por_codigo(codigo):
    return get_object_or_404(Desempeno.objects.select_related("competencia"), codigo=codigo or "")
