"""Clase en vivo: trabajo del salón, individual o por equipos, sobre un desempeño."""
from django.conf import settings
from django.core.validators import MaxValueValidator, MinValueValidator
from django.db import models
from django.db.models import Q

from contenidos.models import Dificultad, TipoError

ESTUDIANTE, PRACTICA = "cuentas.Estudiante", "aprendizaje.Practica"


class ClaseVivo(models.Model):
    class Modo(models.TextChoices):
        INDIVIDUAL = "individual", "Individual"
        EQUIPOS = "equipos", "Por equipos"

    docente = models.ForeignKey(settings.AUTH_USER_MODEL, models.SET_NULL, null=True, related_name="clases")
    seccion = models.ForeignKey("cuentas.Seccion", models.CASCADE, related_name="clases")
    desempeno = models.ForeignKey("contenidos.Desempeno", models.PROTECT, related_name="+")
    modo = models.CharField(max_length=10, choices=Modo.choices)
    dificultad = models.PositiveSmallIntegerField(choices=Dificultad.choices)
    cantidad = models.PositiveSmallIntegerField("ejercicios para cada estudiante o equipo")
    pausada = models.BooleanField(default=False)
    con_salida = models.BooleanField("pregunta de salida abierta", default=False)
    inicio = models.DateTimeField(auto_now_add=True)
    fin = models.DateTimeField(null=True, blank=True)

    class Meta:
        ordering = ["-inicio"]
        constraints = [models.UniqueConstraint(fields=["seccion"], condition=Q(fin__isnull=True), name="una_clase_abierta")]

    def __str__(self):
        return f"{self.desempeno.codigo} {self.seccion}"


class EquipoClase(models.Model):
    clase = models.ForeignKey(ClaseVivo, models.CASCADE, related_name="equipos")
    numero = models.PositiveSmallIntegerField()

    class Meta:
        ordering = ["numero"]
        constraints = [models.UniqueConstraint(fields=["clase", "numero"], name="equipo_unico")]


class ParticipanteClase(models.Model):
    """Quien no asistió queda sin nota, nunca con cero."""

    clase = models.ForeignKey(ClaseVivo, models.CASCADE, related_name="participantes")
    estudiante = models.ForeignKey(ESTUDIANTE, models.CASCADE, related_name="clases")
    equipo = models.ForeignKey(EquipoClase, models.SET_NULL, null=True, blank=True, related_name="integrantes")
    presente = models.BooleanField(default=True)
    ayuda = models.BooleanField("pidió ayuda y falta atenderlo", default=False)
    nota = models.FloatField("nota de 0 a 20 calculada al cerrar; vacía si no trabajó", null=True, blank=True)
    nota_docente = models.FloatField(
        "nota puesta por el docente; reemplaza a la calculada", null=True, blank=True,
        validators=[MinValueValidator(0), MaxValueValidator(20)],
    )
    practica = models.ForeignKey(PRACTICA, models.SET_NULL, null=True, blank=True, related_name="de_clase")
    salida = models.ForeignKey(PRACTICA, models.SET_NULL, null=True, blank=True, related_name="de_salida")

    class Meta:
        ordering = ["estudiante__usuario__last_name", "estudiante__usuario__first_name", "id"]
        constraints = [models.UniqueConstraint(fields=["clase", "estudiante"], name="participante_unico")]

    @property
    def nota_final(self):
        if not self.presente:
            return None
        return self.nota if self.nota_docente is None else self.nota_docente


class EjercicioEquipo(models.Model):
    """Aparte de las prácticas: el trabajo en equipo no cambia el dominio de nadie."""

    class Estado(models.TextChoices):
        PENDIENTE = "pendiente", "Pendiente"
        PRIMER_INTENTO = "primer_intento", "Correcto al primer intento"
        CON_AYUDA = "con_ayuda", "Correcto con ayuda"
        NO_RESUELTO = "no_resuelto", "No resuelto"

    equipo = models.ForeignKey(EquipoClase, models.CASCADE, related_name="ejercicios")
    version = models.ForeignKey("contenidos.VersionPregunta", models.PROTECT, related_name="+")
    orden = models.PositiveSmallIntegerField()
    estado = models.CharField(max_length=14, choices=Estado.choices, default=Estado.PENDIENTE)

    class Meta:
        ordering = ["orden"]
        constraints = [models.UniqueConstraint(fields=["equipo", "orden"], name="ejercicio_equipo_unico")]


class IntentoEquipo(models.Model):
    ejercicio = models.ForeignKey(EjercicioEquipo, models.CASCADE, related_name="intentos")
    numero = models.PositiveSmallIntegerField()
    alternativa = models.ForeignKey("contenidos.Alternativa", models.PROTECT, null=True, blank=True, related_name="+")
    valor = models.CharField(max_length=40, blank=True)
    es_correcta = models.BooleanField()
    tipo_error = models.CharField(max_length=16, choices=TipoError.choices, blank=True)
    fecha = models.DateTimeField(auto_now_add=True)

    class Meta:
        ordering = ["numero"]
        constraints = [models.UniqueConstraint(fields=["ejercicio", "numero"], name="intento_equipo_unico")]
