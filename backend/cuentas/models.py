import secrets

from django.contrib.auth.models import AbstractUser
from django.db import models
from django.db.models import Q


class Institucion(models.Model):
    nombre = models.CharField(max_length=160, unique=True)
    ciudad = models.CharField(max_length=80, blank=True)
    activa = models.BooleanField(default=True)
    es_demo = models.BooleanField("contiene solo datos ficticios", default=False)

    class Meta:
        ordering = ["nombre"]

    def __str__(self):
        return self.nombre


class PeriodoAcademico(models.Model):
    institucion = models.ForeignKey(Institucion, models.PROTECT, related_name="periodos")
    nombre = models.CharField(max_length=60)
    inicio = models.DateField()
    fin = models.DateField()
    activo = models.BooleanField(default=True)

    class Meta:
        ordering = ["-inicio"]
        constraints = [
            models.UniqueConstraint(fields=["institucion", "nombre"], name="periodo_unico"),
            models.CheckConstraint(condition=Q(fin__gt=models.F("inicio")), name="periodo_fechas_validas"),
        ]

    def __str__(self):
        return self.nombre


class Grado(models.Model):
    institucion = models.ForeignKey(Institucion, models.PROTECT, related_name="grados")
    nombre = models.CharField(max_length=60)
    orden = models.PositiveSmallIntegerField(default=1)

    class Meta:
        ordering = ["orden", "nombre"]
        constraints = [models.UniqueConstraint(fields=["institucion", "nombre"], name="grado_unico")]

    def __str__(self):
        return self.nombre


class Rol(models.TextChoices):
    ADMINISTRADOR = "administrador", "Administrador"
    DOCENTE = "docente", "Docente"
    ESTUDIANTE = "estudiante", "Estudiante"


class Usuario(AbstractUser):
    rol = models.CharField(max_length=15, choices=Rol.choices, db_index=True)
    institucion = models.ForeignKey(Institucion, models.PROTECT, null=True, blank=True, related_name="usuarios")
    debe_cambiar_clave = models.BooleanField(default=False)
    tema = models.CharField(max_length=10, default="sistema", choices=[(t, t) for t in ("sistema", "claro", "oscuro")])

    REQUIRED_FIELDS = []

    class Meta:
        ordering = ["last_name", "first_name", "username"]
        constraints = [
            models.CheckConstraint(
                condition=Q(rol=Rol.ADMINISTRADOR) | Q(institucion__isnull=False), name="usuario_con_institucion"
            )
        ]

    def __str__(self):
        return self.get_full_name() or self.username

    def save(self, *args, **kwargs):
        if self.is_superuser and not self.rol:
            self.rol = Rol.ADMINISTRADOR
        super().save(*args, **kwargs)


class Seccion(models.Model):
    grado = models.ForeignKey(Grado, models.PROTECT, related_name="secciones")
    periodo = models.ForeignKey(PeriodoAcademico, models.PROTECT, related_name="secciones")
    nombre = models.CharField(max_length=20)
    docentes = models.ManyToManyField(Usuario, related_name="secciones", blank=True, limit_choices_to={"rol": Rol.DOCENTE})

    class Meta:
        ordering = ["grado__orden", "nombre"]
        constraints = [models.UniqueConstraint(fields=["grado", "periodo", "nombre"], name="seccion_unica")]

    def __str__(self):
        return f"{self.grado} {self.nombre}"


def generar_codigo_anonimo():
    return f"MP-{secrets.token_hex(4).upper()}"


class Estudiante(models.Model):
    class Grupo(models.TextChoices):
        SIN_ASIGNAR = "sin_asignar", "Sin asignar"
        EXPERIMENTAL = "experimental", "Experimental"
        CONTROL = "control", "Control"

    usuario = models.OneToOneField(Usuario, models.CASCADE, related_name="estudiante")
    codigo_anonimo = models.CharField(max_length=20, unique=True, default=generar_codigo_anonimo, editable=False)
    grupo = models.CharField(max_length=15, choices=Grupo.choices, default=Grupo.SIN_ASIGNAR)
    avatar = models.JSONField(default=dict, blank=True)
    autorizacion_familiar = models.BooleanField(default=False)
    fecha_autorizacion = models.DateField(null=True, blank=True)
    whatsapp_apoderado = models.CharField("celular de 9 dígitos; el estudiante lo registra una vez y solo el personal lo cambia", max_length=9, blank=True)

    class Meta:
        ordering = ["usuario__last_name", "usuario__first_name"]

    def __str__(self):
        return str(self.usuario)

    @property
    def matricula(self):
        """Matrícula activa; usa el prefetch `matriculas` cuando existe."""
        return next((m for m in self.matriculas.all() if m.activa), None)


class Matricula(models.Model):
    estudiante = models.ForeignKey(Estudiante, models.CASCADE, related_name="matriculas")
    seccion = models.ForeignKey(Seccion, models.PROTECT, related_name="matriculas")
    fecha = models.DateField(auto_now_add=True)
    activa = models.BooleanField(default=True)

    class Meta:
        constraints = [
            models.UniqueConstraint(fields=["estudiante", "seccion"], name="matricula_unica"),
            models.UniqueConstraint(fields=["estudiante"], condition=Q(activa=True), name="una_matricula_activa"),
        ]


class SolicitudAcceso(models.Model):
    """Pedido de recuperación: lo atiende un docente o administrador, sin enviar claves por canales externos."""

    usuario = models.ForeignKey(Usuario, models.CASCADE, related_name="solicitudes")
    fecha = models.DateTimeField(auto_now_add=True)
    atendida = models.DateTimeField(null=True, blank=True)
    atendida_por = models.ForeignKey(Usuario, models.SET_NULL, null=True, blank=True, related_name="+")

    class Meta:
        ordering = ["-fecha"]
        constraints = [
            models.UniqueConstraint(fields=["usuario"], condition=Q(atendida__isnull=True), name="una_solicitud_abierta")
        ]
