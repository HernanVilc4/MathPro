import uuid
from pathlib import Path

from django.conf import settings
from django.db import models
from django.db.models import Q


class EstadoRevision(models.TextChoices):
    PENDIENTE = "pendiente", "Pendiente de revisión"
    OBSERVADO = "observado", "Con observaciones"
    APROBADO = "aprobado", "Aprobado por docente"


class Dificultad(models.IntegerChoices):
    BASICO = 1, "Básico"
    INTERMEDIO = 2, "Intermedio"
    AVANZADO = 3, "Avanzado"


class TipoError(models.TextChoices):
    CALCULO = "calculo", "Error de cálculo"
    INTERPRETACION = "interpretacion", "Error de interpretación"
    CONCEPTUAL = "conceptual", "Error conceptual"
    PROCEDIMIENTO = "procedimiento", "Error de procedimiento"
    GRAFICO = "grafico", "Error de representación gráfica"
    FORMULA = "formula", "Error de aplicación de fórmulas"
    NO_IDENTIFICADO = "no_identificado", "Error aún no identificado"


class Competencia(models.Model):
    codigo = models.CharField(max_length=4, unique=True)
    nombre = models.CharField(max_length=120)
    nombre_corto = models.CharField(max_length=40)
    orden = models.PositiveSmallIntegerField(unique=True)

    class Meta:
        ordering = ["orden"]

    def __str__(self):
        return self.nombre


class Desempeno(models.Model):
    competencia = models.ForeignKey(Competencia, models.PROTECT, related_name="desempenos")
    codigo = models.CharField(max_length=6, unique=True)
    descripcion = models.CharField(max_length=200)
    nombre_corto = models.CharField(max_length=60)
    orden = models.PositiveSmallIntegerField(unique=True)
    requiere_aclaracion = models.BooleanField(default=False)
    nota_pedagogica = models.TextField("interpretación adoptada y dudas para el docente", blank=True)

    class Meta:
        ordering = ["orden"]

    def __str__(self):
        return f"{self.codigo} {self.descripcion}"


class Revisable(models.Model):
    estado_revision = models.CharField(
        max_length=10, choices=EstadoRevision.choices, default=EstadoRevision.PENDIENTE, db_index=True
    )
    revisado_por = models.ForeignKey(settings.AUTH_USER_MODEL, models.SET_NULL, null=True, blank=True, related_name="+")
    fecha_revision = models.DateTimeField(null=True, blank=True)
    nota_revision = models.TextField(blank=True)

    class Meta:
        abstract = True


class Unidad(models.Model):
    desempeno = models.OneToOneField(Desempeno, models.PROTECT, related_name="unidad")
    titulo = models.CharField(max_length=120)
    objetivo = models.TextField()
    conocimientos_previos = models.JSONField(default=list)

    class Meta:
        ordering = ["desempeno__orden"]

    def __str__(self):
        return self.titulo


class Leccion(Revisable):
    """Los textos admiten **negrita**, listas con guion y expresiones KaTeX entre signos de dólar."""

    unidad = models.ForeignKey(Unidad, models.CASCADE, related_name="lecciones")
    orden = models.PositiveSmallIntegerField(default=1)
    es_alternativa = models.BooleanField("explicación alternativa para quien necesita otra estrategia", default=False)
    titulo = models.CharField(max_length=140)
    explicacion = models.TextField()
    ejemplos_cotidianos = models.TextField(blank=True)
    visuales = models.JSONField(default=list, blank=True)
    simulador = models.CharField(max_length=40, blank=True)
    resumen = models.TextField(blank=True)
    repaso = models.TextField(blank=True)
    publicada = models.BooleanField(default=True)

    class Meta:
        ordering = ["unidad__desempeno__orden", "es_alternativa", "orden"]
        constraints = [models.UniqueConstraint(fields=["unidad", "orden"], name="leccion_orden_unico")]

    def __str__(self):
        return self.titulo


class EjemploResuelto(models.Model):
    leccion = models.ForeignKey(Leccion, models.CASCADE, related_name="ejemplos")
    orden = models.PositiveSmallIntegerField()
    enunciado = models.TextField()
    visual = models.JSONField(null=True, blank=True)
    pasos = models.JSONField()
    respuesta = models.TextField()

    class Meta:
        ordering = ["orden"]
        constraints = [models.UniqueConstraint(fields=["leccion", "orden"], name="ejemplo_orden_unico")]


def ruta_recurso(instancia, nombre):
    """Nombre aleatorio: el nombre original nunca llega al disco."""
    return f"recursos/{uuid.uuid4().hex}{Path(nombre).suffix.lower()}"


class RecursoEducativo(Revisable):
    class Tipo(models.TextChoices):
        VIDEO_ENLACE = "video_enlace", "Video por enlace"
        VIDEO_ARCHIVO = "video_archivo", "Video alojado"
        DOCUMENTO = "documento", "Documento PDF"
        ENLACE = "enlace", "Enlace educativo"

    institucion = models.ForeignKey("cuentas.Institucion", models.CASCADE, related_name="recursos")
    desempeno = models.ForeignKey(Desempeno, models.PROTECT, related_name="recursos")
    tipo = models.CharField(max_length=15, choices=Tipo.choices)
    titulo = models.CharField(max_length=140)
    descripcion = models.TextField(blank=True)
    fuente = models.CharField("autor o entidad de origen", max_length=140, blank=True)
    url = models.URLField(blank=True)
    archivo = models.FileField(upload_to=ruta_recurso, blank=True)
    creado_por = models.ForeignKey(settings.AUTH_USER_MODEL, models.SET_NULL, null=True, related_name="recursos")
    creado = models.DateTimeField(auto_now_add=True)

    class Meta:
        ordering = ["desempeno__orden", "-creado"]

    def __str__(self):
        return self.titulo


class Pregunta(Revisable):
    class Banco(models.TextChoices):
        PRACTICA = "practica", "Práctica"
        PRETEST = "pretest", "Pretest"
        POSTEST = "postest", "Postest"
        RETENCION = "retencion", "Retención"
        DOCENTE = "evaluacion", "Evaluaciones del docente"

    class Tipo(models.TextChoices):
        OPCION = "opcion", "Selección múltiple"
        NUMERICA = "numerica", "Respuesta numérica"
        IMAGEN = "imagen", "Selección de imágenes"
        GRAFICO = "grafico", "Interpretación de gráficos"
        TABLA = "tabla", "Interpretación de tablas"
        PROBLEMA = "problema", "Problema contextualizado"

    class Origen(models.TextChoices):
        INICIAL = "inicial", "Contenido inicial"
        GENERADA = "generada", "Generada automáticamente"
        DOCENTE = "docente", "Creada por docente"

    institucion = models.ForeignKey(
        "cuentas.Institucion", models.CASCADE, null=True, blank=True, related_name="preguntas",
        help_text="Vacío: contenido común a todas las instituciones",
    )
    desempeno = models.ForeignKey(Desempeno, models.PROTECT, related_name="preguntas")
    banco = models.CharField(max_length=10, choices=Banco.choices)
    tipo = models.CharField(max_length=10, choices=Tipo.choices)
    dificultad = models.PositiveSmallIntegerField(choices=Dificultad.choices)
    familia = models.CharField(
        "plantilla de origen; agrupa ejercicios equivalentes", max_length=60, blank=True, db_index=True
    )
    huella = models.CharField("resumen del enunciado para evitar duplicados", max_length=64, unique=True)
    origen = models.CharField(max_length=10, choices=Origen.choices)
    activa = models.BooleanField(default=True)
    creada_por = models.ForeignKey(
        settings.AUTH_USER_MODEL, models.SET_NULL, null=True, blank=True, related_name="preguntas"
    )
    creada = models.DateTimeField(auto_now_add=True)
    version_actual = models.ForeignKey("VersionPregunta", models.PROTECT, null=True, related_name="+")

    class Meta:
        ordering = ["desempeno__orden", "dificultad", "id"]
        indexes = [models.Index(fields=["banco", "desempeno", "dificultad", "activa"], name="pregunta_seleccion")]

    def __str__(self):
        return f"Pregunta {self.pk}"


class VersionPregunta(models.Model):
    """Contenido inmutable: editar una pregunta crea otra versión y los intentos anteriores conservan la suya."""

    pregunta = models.ForeignKey(Pregunta, models.CASCADE, related_name="versiones")
    numero = models.PositiveSmallIntegerField(default=1)
    enunciado = models.TextField()
    visual = models.JSONField(null=True, blank=True)
    respuesta = models.CharField("respuesta numérica; vacío si usa alternativas", max_length=40, blank=True)
    tolerancia = models.FloatField(default=0)
    unidad = models.CharField(max_length=20, blank=True)
    procedimiento = models.JSONField(default=list)
    explicacion = models.TextField()
    pistas = models.JSONField(default=list)
    tipo_error = models.CharField(
        "error más probable", max_length=16, choices=TipoError.choices, default=TipoError.NO_IDENTIFICADO
    )
    errores_numericos = models.JSONField("respuesta equivocada típica → tipo de error", default=dict, blank=True)
    creada = models.DateTimeField(auto_now_add=True)
    autor = models.ForeignKey(settings.AUTH_USER_MODEL, models.SET_NULL, null=True, blank=True, related_name="+")

    class Meta:
        ordering = ["-numero"]
        constraints = [models.UniqueConstraint(fields=["pregunta", "numero"], name="version_unica")]


class Alternativa(models.Model):
    version = models.ForeignKey(VersionPregunta, models.CASCADE, related_name="alternativas")
    orden = models.PositiveSmallIntegerField()
    texto = models.TextField(blank=True)
    visual = models.JSONField(null=True, blank=True)
    es_correcta = models.BooleanField(default=False)
    tipo_error = models.CharField(max_length=16, choices=TipoError.choices, blank=True)

    class Meta:
        ordering = ["orden"]
        constraints = [
            models.UniqueConstraint(fields=["version", "orden"], name="alternativa_orden_unico"),
            models.UniqueConstraint(fields=["version"], condition=Q(es_correcta=True), name="una_alternativa_correcta"),
        ]
