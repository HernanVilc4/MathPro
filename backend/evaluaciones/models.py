from django.conf import settings
from django.core.validators import MaxValueValidator, MinValueValidator
from django.db import models
from django.db.models import Q


class Evaluacion(models.Model):
    class Tipo(models.TextChoices):
        PRETEST = "pretest", "Examen diagnóstico (pretest)"
        POSTEST = "postest", "Examen final (postest)"
        RETENCION = "retencion", "Examen de retención"
        DOCENTE = "docente", "Evaluación del docente"

    institucion = models.ForeignKey(
        "cuentas.Institucion", models.CASCADE, null=True, blank=True, related_name="evaluaciones",
        help_text="Vacío: instrumento común a todas las instituciones",
    )
    tipo = models.CharField(max_length=10, choices=Tipo.choices)
    titulo = models.CharField(max_length=140)
    instrucciones = models.TextField(blank=True)
    creada_por = models.ForeignKey(settings.AUTH_USER_MODEL, models.SET_NULL, null=True, blank=True, related_name="+")
    creada = models.DateTimeField(auto_now_add=True)
    archivada = models.BooleanField(default=False)

    class Meta:
        ordering = ["-creada"]

    def __str__(self):
        return self.titulo

    @property
    def es_oficial(self):
        return self.tipo != self.Tipo.DOCENTE


class VersionEvaluacion(models.Model):
    evaluacion = models.ForeignKey(Evaluacion, models.CASCADE, related_name="versiones")
    numero = models.PositiveSmallIntegerField()
    creada = models.DateTimeField(auto_now_add=True)

    class Meta:
        ordering = ["-numero"]
        constraints = [models.UniqueConstraint(fields=["evaluacion", "numero"], name="version_evaluacion_unica")]


class PreguntaEvaluacion(models.Model):
    version = models.ForeignKey(VersionEvaluacion, models.CASCADE, related_name="preguntas")
    version_pregunta = models.ForeignKey("contenidos.VersionPregunta", models.PROTECT, related_name="+")
    orden = models.PositiveSmallIntegerField()
    puntaje = models.DecimalField(max_digits=5, decimal_places=2, default=0.5)

    class Meta:
        ordering = ["orden"]
        constraints = [
            models.UniqueConstraint(fields=["version", "version_pregunta"], name="pregunta_una_vez_por_version")
        ]


class AplicacionEvaluacion(models.Model):
    """Disponibilidad de un instrumento en una sección. La controla el docente."""

    evaluacion = models.ForeignKey(Evaluacion, models.CASCADE, related_name="aplicaciones")
    seccion = models.ForeignKey("cuentas.Seccion", models.CASCADE, related_name="aplicaciones")
    habilitada = models.BooleanField(default=False)
    desde = models.DateTimeField(null=True, blank=True)
    hasta = models.DateTimeField(null=True, blank=True)
    duracion_min = models.PositiveSmallIntegerField(default=90, validators=[MinValueValidator(5), MaxValueValidator(300)])
    intentos_maximos = models.PositiveSmallIntegerField(
        default=1, validators=[MinValueValidator(1), MaxValueValidator(5)]
    )
    orden_aleatorio = models.BooleanField(default=True)

    class Meta:
        ordering = ["seccion", "evaluacion"]
        constraints = [models.UniqueConstraint(fields=["evaluacion", "seccion"], name="aplicacion_unica")]

    def __str__(self):
        return f"{self.evaluacion.titulo}, {self.seccion}"


class IntentoEvaluacion(models.Model):
    class Estado(models.TextChoices):
        EN_CURSO = "en_curso", "En curso"
        ENTREGADO = "entregado", "Entregado"
        VENCIDO = "vencido", "Cerrado por tiempo"

    aplicacion = models.ForeignKey(AplicacionEvaluacion, models.PROTECT, related_name="intentos")
    version = models.ForeignKey(VersionEvaluacion, models.PROTECT, related_name="intentos")
    estudiante = models.ForeignKey("cuentas.Estudiante", models.CASCADE, related_name="intentos")
    numero = models.PositiveSmallIntegerField(default=1)
    estado = models.CharField(max_length=10, choices=Estado.choices, default=Estado.EN_CURSO)
    inicio = models.DateTimeField()
    limite = models.DateTimeField()
    fin = models.DateTimeField(null=True, blank=True)
    nota = models.DecimalField(max_digits=4, decimal_places=2, null=True, blank=True)
    porcentaje = models.DecimalField(max_digits=5, decimal_places=2, null=True, blank=True)

    class Meta:
        ordering = ["-inicio"]
        indexes = [models.Index(fields=["estudiante", "estado"], name="intento_estudiante")]
        constraints = [
            models.UniqueConstraint(fields=["aplicacion", "estudiante", "numero"], name="intento_unico"),
            models.UniqueConstraint(fields=["estudiante"], condition=Q(estado="en_curso"), name="un_intento_en_curso"),
            models.CheckConstraint(condition=Q(nota__isnull=True) | Q(nota__gte=0, nota__lte=20), name="nota_0_20"),
        ]


class RespuestaEvaluacion(models.Model):
    """Se crea una fila por pregunta al iniciar; `orden` es el orden que ve el estudiante."""

    intento = models.ForeignKey(IntentoEvaluacion, models.CASCADE, related_name="respuestas")
    pregunta = models.ForeignKey(PreguntaEvaluacion, models.PROTECT, related_name="respuestas")
    orden = models.PositiveSmallIntegerField()
    alternativa = models.ForeignKey("contenidos.Alternativa", models.PROTECT, null=True, blank=True, related_name="+")
    valor = models.CharField(max_length=40, blank=True)
    marcada = models.BooleanField(default=False)
    es_correcta = models.BooleanField("vacío hasta calificar o si se omitió", null=True)
    actualizado = models.DateTimeField(auto_now=True)

    class Meta:
        ordering = ["orden"]
        constraints = [models.UniqueConstraint(fields=["intento", "pregunta"], name="respuesta_unica")]

    @property
    def respondida(self):
        return bool(self.alternativa_id or self.valor)
