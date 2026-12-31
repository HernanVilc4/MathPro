from urllib.parse import urlparse

from django.conf import settings
from django.db import IntegrityError, transaction
from django.utils import timezone
from rest_framework import serializers

from cuentas.models import Rol
from nucleo.parametros import parametro

from .generadores.base import huella
from .models import (
    Alternativa, Competencia, Desempeno, Dificultad, EjemploResuelto, EstadoRevision, Leccion, Pregunta, RecursoEducativo,
    VersionPregunta,
)
from .numeros import leer
from .servicios import crear_version

TIPOS_VISUAL = {
    "fraccion", "tabla", "lineas", "barras", "recta", "plano", "geometria", "solido", "cubos", "vista", "balanza",
    "baldosas", "urna", "ruleta",
}
# Firma inicial de cada formato: la extensión por sí sola no prueba el contenido.
FORMATOS = {
    ".pdf": ("documento", lambda b: b.startswith(b"%PDF-"), "application/pdf"),
    ".mp4": ("video_archivo", lambda b: b[4:8] == b"ftyp", "video/mp4"),
    ".webm": ("video_archivo", lambda b: b.startswith(b"\x1a\x45\xdf\xa3"), "video/webm"),
}


class DesempenoSerializer(serializers.ModelSerializer):
    competencia = serializers.CharField(source="competencia.codigo", read_only=True)

    class Meta:
        model = Desempeno
        fields = [
            "id", "codigo", "competencia", "descripcion", "nombre_corto", "orden", "requiere_aclaracion", "nota_pedagogica",
        ]
        read_only_fields = ["codigo", "descripcion", "orden"]


class CompetenciaSerializer(serializers.ModelSerializer):
    desempenos = DesempenoSerializer(many=True, read_only=True)

    class Meta:
        model = Competencia
        fields = ["id", "codigo", "nombre", "nombre_corto", "orden", "desempenos"]
        read_only_fields = ["codigo", "nombre", "orden"]


def validar_visual(visual):
    if visual is not None and (not isinstance(visual, dict) or visual.get("tipo") not in TIPOS_VISUAL):
        raise serializers.ValidationError("La representación no tiene un tipo conocido.")
    return visual


class EjemploSerializer(serializers.ModelSerializer):
    visual = serializers.JSONField(required=False, allow_null=True, validators=[validar_visual])
    pasos = serializers.ListField(child=serializers.CharField(), min_length=1)

    class Meta:
        model = EjemploResuelto
        fields = ["enunciado", "visual", "pasos", "respuesta"]


class LeccionSerializer(serializers.ModelSerializer):
    """Lección completa para el personal. Guardar cambios devuelve el contenido a «Pendiente de revisión»."""

    desempeno = serializers.CharField(source="unidad.desempeno.codigo", read_only=True)
    unidad_titulo = serializers.CharField(source="unidad.titulo", read_only=True)
    objetivo = serializers.CharField(source="unidad.objetivo", read_only=True)
    ejemplos = EjemploSerializer(many=True)
    revisado_por_nombre = serializers.StringRelatedField(source="revisado_por")

    class Meta:
        model = Leccion
        fields = [
            "id", "desempeno", "unidad_titulo", "objetivo", "orden", "es_alternativa", "titulo", "explicacion",
            "ejemplos_cotidianos", "visuales", "simulador", "resumen", "repaso", "publicada", "ejemplos", "estado_revision",
            "revisado_por_nombre", "fecha_revision", "nota_revision",
        ]
        read_only_fields = [
            "orden", "es_alternativa", "visuales", "simulador", "estado_revision", "fecha_revision", "nota_revision",
        ]

    @transaction.atomic
    def update(self, leccion, datos):
        ejemplos = datos.pop("ejemplos", None)
        if set(datos) - {"publicada"} or ejemplos is not None:
            leccion.estado_revision, leccion.revisado_por, leccion.fecha_revision = EstadoRevision.PENDIENTE, None, None
        leccion = super().update(leccion, datos)
        if ejemplos is not None:
            leccion.ejemplos.all().delete()
            EjemploResuelto.objects.bulk_create(
                EjemploResuelto(leccion=leccion, orden=i, **e) for i, e in enumerate(ejemplos, 1)
            )
        return leccion


class DesempenoPorCodigo(serializers.SlugRelatedField):
    """La API nombra los desempeños por su código («C1.2»), igual en todas las rutas."""

    def __init__(self, **opciones):
        super().__init__(slug_field="codigo", queryset=Desempeno.objects.all(), **opciones)


class RecursoSerializer(serializers.ModelSerializer):
    desempeno = DesempenoPorCodigo()
    creado_por_nombre = serializers.StringRelatedField(source="creado_por")
    tiene_archivo = serializers.SerializerMethodField()

    class Meta:
        model = RecursoEducativo
        fields = [
            "id", "desempeno", "tipo", "titulo", "descripcion", "fuente", "url", "archivo",
            "tiene_archivo", "creado", "creado_por_nombre", "estado_revision", "nota_revision",
        ]
        read_only_fields = ["estado_revision", "nota_revision"]
        extra_kwargs = {"archivo": {"write_only": True, "required": False}}

    def get_tiene_archivo(self, recurso) -> bool:
        return bool(recurso.archivo)

    def validate(self, datos):
        actual = self.instance
        tipo = datos.get("tipo", actual and actual.tipo)
        if actual and tipo != actual.tipo:
            raise serializers.ValidationError({"tipo": "El tipo no se cambia; crea otro recurso."})
        if tipo in (RecursoEducativo.Tipo.VIDEO_ENLACE, RecursoEducativo.Tipo.ENLACE):
            url = datos.get("url", actual and actual.url)
            partes = urlparse(url or "")
            if partes.scheme != "https" or not partes.hostname:
                raise serializers.ValidationError({"url": "Escribe un enlace completo que empiece con https://"})
            permitidos = parametro("dominios_video")
            if tipo == RecursoEducativo.Tipo.VIDEO_ENLACE and not any(
                partes.hostname == d or partes.hostname.endswith(f".{d}") for d in permitidos
            ):
                raise serializers.ValidationError({"url": f"Dominio no autorizado para videos. Permitidos: {', '.join(permitidos)}."})
            datos["archivo"] = ""
        else:
            archivo = datos.get("archivo")
            if not archivo and not (actual and actual.archivo):
                raise serializers.ValidationError({"archivo": "Selecciona un archivo."})
            if archivo:
                self._validar_archivo(archivo, tipo)
            datos["url"] = ""
        return datos

    def _validar_archivo(self, archivo, tipo):
        extension = "." + archivo.name.rsplit(".", 1)[-1].lower()
        formato = FORMATOS.get(extension)
        inicio = archivo.read(16)
        archivo.seek(0)
        if not formato or formato[0] != tipo or not formato[1](inicio):
            esperado = "PDF" if tipo == RecursoEducativo.Tipo.DOCUMENTO else "MP4 o WebM"
            raise serializers.ValidationError({"archivo": f"El archivo debe ser {esperado} válido."})
        if archivo.size > settings.TAMANO_MAXIMO_RECURSO_MB * 1024 * 1024:
            raise serializers.ValidationError({"archivo": f"El máximo es {settings.TAMANO_MAXIMO_RECURSO_MB} MB."})


class AlternativaSerializer(serializers.ModelSerializer):
    visual = serializers.JSONField(required=False, allow_null=True, validators=[validar_visual])

    class Meta:
        model = Alternativa
        fields = ["id", "texto", "visual", "es_correcta", "tipo_error"]


class VersionSerializer(serializers.ModelSerializer):
    visual = serializers.JSONField(required=False, allow_null=True, validators=[validar_visual])
    procedimiento = serializers.ListField(child=serializers.CharField(), min_length=1)
    pistas = serializers.ListField(child=serializers.CharField(), default=list)
    alternativas = AlternativaSerializer(many=True, default=list)
    autor = serializers.StringRelatedField()

    class Meta:
        model = VersionPregunta
        fields = [
            "id", "numero", "enunciado", "visual", "respuesta", "tolerancia", "unidad", "procedimiento", "explicacion",
            "pistas", "tipo_error", "alternativas", "creada", "autor",
        ]
        read_only_fields = ["numero"]
        extra_kwargs = {"tolerancia": {"min_value": 0}}

    def validate(self, datos):
        alternativas, respuesta = datos.get("alternativas", []), datos.get("respuesta", "")
        if alternativas:
            if respuesta:
                raise serializers.ValidationError({"respuesta": "Usa alternativas o respuesta numérica, no ambas."})
            if not 2 <= len(alternativas) <= 6:
                raise serializers.ValidationError({"alternativas": "Escribe entre 2 y 6 alternativas."})
            if sum(a.get("es_correcta", False) for a in alternativas) != 1:
                raise serializers.ValidationError({"alternativas": "Marca exactamente una alternativa correcta."})
            textos = [(a.get("texto", "").strip().lower(), str(a.get("visual"))) for a in alternativas]
            if len(set(textos)) != len(textos) or any(not t and v == "None" for t, v in textos):
                raise serializers.ValidationError({"alternativas": "Hay alternativas vacías o repetidas."})
            valores = [leer(t)[0] for t, _ in textos if leer(t)]
            if len(set(valores)) != len(valores):
                raise serializers.ValidationError({"alternativas": "Dos alternativas tienen el mismo valor numérico."})
        elif not leer(respuesta):
            raise serializers.ValidationError({"respuesta": "Escribe un número (12, 3.5 o 7/2) o agrega alternativas."})
        return datos


class PreguntaSerializer(serializers.ModelSerializer):
    """Banco de preguntas para el personal, con la solución. Cada edición del contenido crea una versión."""

    contenido = VersionSerializer(source="version_actual")
    desempeno = DesempenoPorCodigo()
    competencia = serializers.CharField(source="desempeno.competencia.codigo", read_only=True)
    dificultad = serializers.ChoiceField(choices=Dificultad.choices)
    propia = serializers.SerializerMethodField()
    revisado_por_nombre = serializers.StringRelatedField(source="revisado_por")

    class Meta:
        model = Pregunta
        fields = [
            "id", "desempeno", "competencia", "banco", "tipo", "dificultad", "origen", "activa",
            "familia", "creada", "estado_revision", "revisado_por_nombre", "fecha_revision", "nota_revision", "propia",
            "contenido",
        ]
        read_only_fields = ["origen", "familia", "estado_revision", "fecha_revision", "nota_revision"]

    def get_propia(self, pregunta) -> bool:
        return puede_editar(self.context["request"].user, pregunta)

    def validate(self, datos):
        usuario = self.context["request"].user
        banco = datos.get("banco", getattr(self.instance, "banco", None))
        if usuario.rol == Rol.DOCENTE and banco not in (Pregunta.Banco.PRACTICA, Pregunta.Banco.DOCENTE):
            raise serializers.ValidationError({"banco": "Los bancos oficiales los gestiona la administración."})
        if self.instance and banco != self.instance.banco:
            raise serializers.ValidationError({"banco": "El banco no se cambia: mezclaría práctica y evaluación."})
        contenido = datos.get("version_actual")
        tipo = datos.get("tipo", getattr(self.instance, "tipo", None))
        if contenido:
            alternativas = contenido.get("alternativas", [])
            if tipo in (Pregunta.Tipo.OPCION, Pregunta.Tipo.IMAGEN) and not alternativas:
                raise serializers.ValidationError({"tipo": "Este tipo de pregunta necesita alternativas."})
            if tipo == Pregunta.Tipo.NUMERICA and alternativas:
                raise serializers.ValidationError({"tipo": "Una respuesta numérica no lleva alternativas."})
            if tipo in (Pregunta.Tipo.GRAFICO, Pregunta.Tipo.TABLA) and not contenido.get("visual"):
                raise serializers.ValidationError({"tipo": "Agrega el gráfico o la tabla que se interpreta."})
            repetida = Pregunta.objects.filter(huella=huella(contenido["enunciado"], contenido.get("visual")))
            if repetida.exclude(pk=getattr(self.instance, "pk", None)).exists():
                raise serializers.ValidationError({"contenido": {"enunciado": ["Ya existe una pregunta con este enunciado."]}})
        return datos

    def _guardar_version(self, pregunta, contenido):
        contenido = dict(contenido)
        alternativas = [dict(a) for a in contenido.pop("alternativas", [])]
        crear_version(pregunta, contenido, alternativas, self.context["request"].user)

    @transaction.atomic
    def create(self, datos):
        usuario, contenido = self.context["request"].user, datos.pop("version_actual")
        origen = datos.pop("origen", Pregunta.Origen.DOCENTE)
        try:
            pregunta = Pregunta.objects.create(
                **datos, institucion=usuario.institucion, creada_por=usuario, origen=origen,
                huella=huella(contenido["enunciado"], contenido.get("visual")),
            )
        except IntegrityError:
            raise serializers.ValidationError({"contenido": {"enunciado": ["Ya existe una pregunta con este enunciado."]}})
        self._guardar_version(pregunta, contenido)
        if usuario.rol == Rol.DOCENTE and origen == Pregunta.Origen.DOCENTE:
            revisar(pregunta, EstadoRevision.APROBADO, usuario, "Creada por el docente.")
        return pregunta

    @transaction.atomic
    def update(self, pregunta, datos):
        contenido = datos.pop("version_actual", None)
        pregunta = super().update(pregunta, datos)
        if contenido:
            self._guardar_version(pregunta, contenido)
            usuario = self.context["request"].user
            estado = EstadoRevision.APROBADO if usuario.rol == Rol.DOCENTE else EstadoRevision.PENDIENTE
            revisar(pregunta, estado, usuario, "Contenido editado.")
        return pregunta


def puede_editar(usuario, pregunta):
    """Cada institución edita lo suyo; el contenido común solo lo edita la administración."""
    if usuario.rol == Rol.ADMINISTRADOR and usuario.institucion_id is None:
        return True
    if pregunta.institucion_id is None:
        return usuario.rol == Rol.ADMINISTRADOR
    return pregunta.institucion_id == usuario.institucion_id


def revisar(objeto, estado, usuario, nota=""):
    """Registra la revisión pedagógica de una pregunta, lección o recurso."""
    objeto.estado_revision = estado
    objeto.revisado_por = None if estado == EstadoRevision.PENDIENTE else usuario
    objeto.fecha_revision = None if estado == EstadoRevision.PENDIENTE else timezone.now()
    objeto.nota_revision = nota[:1000]
    objeto.save(update_fields=["estado_revision", "revisado_por", "fecha_revision", "nota_revision"])
