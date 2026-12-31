from django.conf import settings
from django.db import models
from django.db.models import Q

from contenidos.models import Dificultad, TipoError

ESTUDIANTE = "cuentas.Estudiante"
DESEMPENO = "contenidos.Desempeno"


class DominioDesempeno(models.Model):
    """Estado actual de un estudiante en un desempeño. `inicial` y `final` provienen del pretest y postest."""

    estudiante = models.ForeignKey(ESTUDIANTE, models.CASCADE, related_name="dominios")
    desempeno = models.ForeignKey(DESEMPENO, models.PROTECT, related_name="dominios")
    inicial = models.FloatField(null=True, blank=True)
    dominio = models.FloatField(null=True, blank=True)
    final = models.FloatField(null=True, blank=True)
    evidencias = models.PositiveIntegerField(default=0)
    desaprobadas_seguidas = models.PositiveSmallIntegerField(default=0)
    ultima_actividad = models.DateTimeField(null=True, blank=True)

    class Meta:
        ordering = ["desempeno__orden"]
        constraints = [
            models.UniqueConstraint(fields=["estudiante", "desempeno"], name="dominio_unico"),
            models.CheckConstraint(
                condition=Q(dominio__isnull=True) | Q(dominio__gte=0, dominio__lte=100), name="dominio_0_100"
            ),
        ]


class PasoRuta(models.Model):
    class Estado(models.TextChoices):
        PENDIENTE = "pendiente", "Pendiente"
        EN_CURSO = "en_curso", "En curso"
        COMPLETADO = "completado", "Completado"

    estudiante = models.ForeignKey(ESTUDIANTE, models.CASCADE, related_name="ruta")
    desempeno = models.ForeignKey(DESEMPENO, models.PROTECT, related_name="+")
    orden = models.PositiveSmallIntegerField()
    estado = models.CharField(max_length=10, choices=Estado.choices, default=Estado.PENDIENTE)
    motivo = models.CharField(max_length=300)
    fijado_por = models.ForeignKey(settings.AUTH_USER_MODEL, models.SET_NULL, null=True, blank=True, related_name="+")
    actualizado = models.DateTimeField(auto_now=True)

    class Meta:
        ordering = ["orden"]
        constraints = [models.UniqueConstraint(fields=["estudiante", "desempeno"], name="paso_unico")]


class Recomendacion(models.Model):
    """Decisión del motor adaptativo, con la regla aplicada, el motivo y los datos que la sustentan."""

    class Accion(models.TextChoices):
        RUTA = "ruta", "Ruta de aprendizaje"
        REFUERZO = "refuerzo", "Refuerzo básico"
        PRACTICA = "practica", "Nueva práctica"
        AVANZAR = "avanzar", "Avanzar y repasar"
        RETO = "reto", "Reto avanzado"
        ALTERNATIVA = "alternativa", "Lección alternativa"
        DOCENTE = "docente", "Indicación del docente"

    estudiante = models.ForeignKey(ESTUDIANTE, models.CASCADE, related_name="recomendaciones")
    desempeno = models.ForeignKey(DESEMPENO, models.PROTECT, null=True, blank=True, related_name="+")
    accion = models.CharField(max_length=12, choices=Accion.choices)
    mensaje = models.CharField("texto para el estudiante", max_length=300)
    motivo = models.CharField("regla aplicada", max_length=400)
    datos = models.JSONField(default=dict)
    vigente = models.BooleanField(default=True)
    modificada_por = models.ForeignKey(
        settings.AUTH_USER_MODEL, models.SET_NULL, null=True, blank=True, related_name="+"
    )
    fecha = models.DateTimeField(auto_now_add=True)

    class Meta:
        ordering = ["-fecha", "-id"]
        indexes = [models.Index(fields=["estudiante", "vigente"], name="recomendacion_vigente")]


class Asignacion(models.Model):
    class Tipo(models.TextChoices):
        LECCION = "leccion", "Lección"
        PRACTICA = "practica", "Práctica"
        RECUPERACION = "recuperacion", "Recuperación"

    docente = models.ForeignKey(settings.AUTH_USER_MODEL, models.CASCADE, related_name="asignaciones")
    desempeno = models.ForeignKey(DESEMPENO, models.PROTECT, related_name="+")
    tipo = models.CharField(max_length=12, choices=Tipo.choices)
    dificultad = models.PositiveSmallIntegerField(choices=Dificultad.choices, default=Dificultad.BASICO)
    instrucciones = models.TextField(blank=True)
    vence = models.DateTimeField()
    creada = models.DateTimeField(auto_now_add=True)

    class Meta:
        ordering = ["-creada"]

    def __str__(self):
        return f"{self.get_tipo_display()} {self.desempeno.codigo}"


class AsignacionEstudiante(models.Model):
    asignacion = models.ForeignKey(Asignacion, models.CASCADE, related_name="destinatarios")
    estudiante = models.ForeignKey(ESTUDIANTE, models.CASCADE, related_name="asignaciones")
    completada = models.DateTimeField(null=True, blank=True)

    class Meta:
        constraints = [models.UniqueConstraint(fields=["asignacion", "estudiante"], name="asignacion_unica")]


class Practica(models.Model):
    class Tipo(models.TextChoices):
        GUIADA = "guiada", "Práctica guiada"
        INDEPENDIENTE = "independiente", "Práctica independiente"
        CORTA = "corta", "Evaluación corta"
        REPASO = "repaso", "Repaso"
        RETO = "reto", "Reto avanzado"
        RECUPERACION = "recuperacion", "Recuperación"
        CLASE = "clase", "Práctica en clase"
        SALIDA = "salida", "Pregunta de salida"

    estudiante = models.ForeignKey(ESTUDIANTE, models.CASCADE, related_name="practicas")
    desempeno = models.ForeignKey(DESEMPENO, models.PROTECT, related_name="practicas")
    tipo = models.CharField(max_length=14, choices=Tipo.choices)
    dificultad = models.PositiveSmallIntegerField(choices=Dificultad.choices)
    asignacion = models.ForeignKey(
        AsignacionEstudiante, models.SET_NULL, null=True, blank=True, related_name="practicas"
    )
    inicio = models.DateTimeField(auto_now_add=True)
    fin = models.DateTimeField(null=True, blank=True)
    porcentaje = models.FloatField("aciertos en la primera respuesta", null=True, blank=True)

    class Meta:
        ordering = ["-inicio"]
        indexes = [models.Index(fields=["estudiante", "desempeno", "-fin"], name="practica_historial")]
        constraints = [
            models.UniqueConstraint(
                fields=["estudiante", "desempeno", "tipo"], condition=Q(fin__isnull=True), name="una_practica_abierta"
            )
        ]


class EjercicioPractica(models.Model):
    class Estado(models.TextChoices):
        PENDIENTE = "pendiente", "Pendiente"
        PRIMER_INTENTO = "primer_intento", "Correcto al primer intento"
        CON_AYUDA = "con_ayuda", "Correcto con ayuda"
        NO_RESUELTO = "no_resuelto", "No resuelto"

    practica = models.ForeignKey(Practica, models.CASCADE, related_name="ejercicios")
    version = models.ForeignKey("contenidos.VersionPregunta", models.PROTECT, related_name="+")
    orden = models.PositiveSmallIntegerField()
    estado = models.CharField(max_length=14, choices=Estado.choices, default=Estado.PENDIENTE)
    acerto_primera = models.BooleanField("primera respuesta correcta, con o sin pista", null=True)
    pistas_usadas = models.PositiveSmallIntegerField(default=0)
    pasos = models.JSONField("respuestas, intentos y acierto en cada valor intermedio de la práctica guiada", default=list, blank=True)
    error = models.ForeignKey("ErrorAprendizaje", models.SET_NULL, null=True, blank=True, related_name="repasos")
    resuelto = models.DateTimeField(null=True, blank=True, db_index=True)

    class Meta:
        ordering = ["orden"]
        constraints = [models.UniqueConstraint(fields=["practica", "version"], name="ejercicio_unico")]


class IntentoPractica(models.Model):
    ejercicio = models.ForeignKey(EjercicioPractica, models.CASCADE, related_name="intentos")
    numero = models.PositiveSmallIntegerField()
    alternativa = models.ForeignKey("contenidos.Alternativa", models.PROTECT, null=True, blank=True, related_name="+")
    valor = models.CharField(max_length=40, blank=True)
    es_correcta = models.BooleanField()
    tipo_error = models.CharField(max_length=16, choices=TipoError.choices, blank=True)
    reflexion = models.CharField("qué cree el estudiante que hizo", max_length=120, blank=True)
    fecha = models.DateTimeField(auto_now_add=True)

    class Meta:
        ordering = ["numero"]
        constraints = [models.UniqueConstraint(fields=["ejercicio", "numero"], name="intento_practica_unico")]


class ErrorAprendizaje(models.Model):
    """Memoria de errores. Alimenta «Mis errores» y los repasos espaciados."""

    class Estado(models.TextChoices):
        PENDIENTE = "pendiente", "Por recuperar"
        EN_REPASO = "en_repaso", "En repaso"
        SUPERADO = "superado", "Superado"

    estudiante = models.ForeignKey(ESTUDIANTE, models.CASCADE, related_name="errores")
    desempeno = models.ForeignKey(DESEMPENO, models.PROTECT, related_name="+")
    pregunta = models.ForeignKey("contenidos.Pregunta", models.PROTECT, related_name="+")
    version = models.ForeignKey("contenidos.VersionPregunta", models.PROTECT, related_name="+")
    respuesta_dada = models.TextField()
    tipo_error = models.CharField(max_length=16, choices=TipoError.choices, default=TipoError.NO_IDENTIFICADO)
    intentos = models.PositiveSmallIntegerField(default=1)
    estado = models.CharField(max_length=10, choices=Estado.choices, default=Estado.PENDIENTE)
    repasos_correctos = models.PositiveSmallIntegerField(default=0)
    fecha = models.DateTimeField(auto_now_add=True)
    ultima_falla = models.DateTimeField()
    superado = models.DateTimeField(null=True, blank=True)

    class Meta:
        ordering = ["-ultima_falla"]
        indexes = [models.Index(fields=["estudiante", "estado", "desempeno"], name="error_por_estado")]
        constraints = [models.UniqueConstraint(fields=["estudiante", "pregunta"], name="error_por_pregunta")]


class RepasoProgramado(models.Model):
    """Próximo repaso de un error o, si `error` está vacío, del desempeño completo."""

    estudiante = models.ForeignKey(ESTUDIANTE, models.CASCADE, related_name="repasos")
    desempeno = models.ForeignKey(DESEMPENO, models.PROTECT, related_name="+")
    error = models.ForeignKey(ErrorAprendizaje, models.CASCADE, null=True, blank=True, related_name="programados")
    etapa = models.PositiveSmallIntegerField(default=0)
    fecha = models.DateField(db_index=True)
    realizado = models.DateTimeField(null=True, blank=True)

    class Meta:
        ordering = ["fecha"]
        constraints = [
            models.UniqueConstraint(fields=["error"], condition=Q(realizado__isnull=True), name="un_repaso_por_error"),
            models.UniqueConstraint(
                fields=["estudiante", "desempeno"],
                condition=Q(realizado__isnull=True, error__isnull=True),
                name="un_repaso_por_desempeno",
            ),
        ]


class ProgresoLeccion(models.Model):
    estudiante = models.ForeignKey(ESTUDIANTE, models.CASCADE, related_name="lecciones")
    leccion = models.ForeignKey("contenidos.Leccion", models.CASCADE, related_name="progresos")
    pasos = models.JSONField(default=list)
    porcentaje = models.PositiveSmallIntegerField(default=0)
    completada = models.DateTimeField(null=True, blank=True)
    actualizado = models.DateTimeField(auto_now=True)

    class Meta:
        constraints = [models.UniqueConstraint(fields=["estudiante", "leccion"], name="progreso_leccion_unico")]


class SesionAprendizaje(models.Model):
    """Tiempo con interacción real. No registra nada externo a la plataforma."""

    estudiante = models.ForeignKey(ESTUDIANTE, models.CASCADE, related_name="sesiones")
    inicio = models.DateTimeField(db_index=True)
    ultimo_latido = models.DateTimeField()
    segundos = models.PositiveIntegerField(default=0)
    por_contexto = models.JSONField(default=dict)
    cerrada = models.BooleanField(default=False)

    class Meta:
        ordering = ["-inicio"]


class Actividad(models.Model):
    class Tipo(models.TextChoices):
        INGRESO = "ingreso", "Inicio de sesión"
        SALIDA = "salida", "Cierre de sesión"
        LECCION = "leccion", "Lección"
        PRACTICA = "practica", "Práctica"
        LABORATORIO = "laboratorio", "Laboratorio"
        EVALUACION = "evaluacion", "Evaluación"
        LOGRO = "logro", "Logro"
        JUEGO = "juego", "Juego"

    estudiante = models.ForeignKey(ESTUDIANTE, models.CASCADE, related_name="actividades")
    tipo = models.CharField(max_length=12, choices=Tipo.choices)
    descripcion = models.CharField(max_length=200)
    desempeno = models.ForeignKey(DESEMPENO, models.SET_NULL, null=True, blank=True, related_name="+")
    datos = models.JSONField(default=dict, blank=True)
    fecha = models.DateTimeField(auto_now_add=True)

    class Meta:
        ordering = ["-fecha", "-id"]
        indexes = [models.Index(fields=["estudiante", "-fecha"], name="actividad_cronologica")]


class NivelJuego(models.Model):
    """Nivel de Crucinúmeros abierto o superado. `tablero` guarda la solución: nunca se envía completo al navegador."""

    estudiante = models.ForeignKey(ESTUDIANTE, models.CASCADE, related_name="niveles_juego")
    nivel = models.PositiveSmallIntegerField()
    desempeno = models.ForeignKey(DESEMPENO, models.PROTECT, null=True, blank=True, related_name="+")
    tablero = models.JSONField("tablero en juego; vacío si no hay uno abierto", null=True, blank=True)
    pistas = models.PositiveSmallIntegerField(default=0)
    errores = models.PositiveSmallIntegerField("comprobaciones con errores", default=0)
    cambios = models.PositiveSmallIntegerField("veces que pidió otro tablero", default=0)
    estrellas = models.PositiveSmallIntegerField("mejor resultado, de 1 a 3", null=True, blank=True)
    superado = models.DateTimeField(null=True, blank=True)
    actualizado = models.DateTimeField(auto_now=True)

    class Meta:
        ordering = ["nivel"]
        constraints = [models.UniqueConstraint(fields=["estudiante", "nivel"], name="nivel_juego_unico")]


class Insignia(models.Model):
    codigo = models.SlugField(primary_key=True)
    nombre = models.CharField(max_length=60)
    descripcion = models.CharField(max_length=160)
    categoria = models.CharField(max_length=10, choices=[("insignia", "Insignia"), ("medalla", "Medalla")])
    icono = models.CharField(max_length=30)
    orden = models.PositiveSmallIntegerField(default=0)

    class Meta:
        ordering = ["orden"]


class Logro(models.Model):
    estudiante = models.ForeignKey(ESTUDIANTE, models.CASCADE, related_name="logros")
    insignia = models.ForeignKey(Insignia, models.CASCADE, related_name="logros")
    fecha = models.DateTimeField(auto_now_add=True)

    class Meta:
        ordering = ["-fecha"]
        constraints = [models.UniqueConstraint(fields=["estudiante", "insignia"], name="logro_unico")]


class MovimientoXP(models.Model):
    """Puntos de motivación, independientes de las notas. `clave` impide premiar dos veces lo mismo."""

    estudiante = models.ForeignKey(ESTUDIANTE, models.CASCADE, related_name="movimientos_xp")
    puntos = models.PositiveSmallIntegerField()
    motivo = models.CharField(max_length=120)
    clave = models.CharField(max_length=80)
    fecha = models.DateTimeField(auto_now_add=True)

    class Meta:
        ordering = ["-fecha", "-id"]
        constraints = [models.UniqueConstraint(fields=["estudiante", "clave"], name="xp_una_vez")]


class Alerta(models.Model):
    class Tipo(models.TextChoices):
        INACTIVIDAD = "inactividad", "Sin ingresar o practicar"
        DESAPROBADAS = "desaprobadas", "Prácticas desaprobadas seguidas"
        ERRORES = "errores", "Errores recurrentes"
        CAIDA = "caida", "Caída del rendimiento"
        ASIGNACION = "asignacion", "Actividad asignada sin completar"
        COMPETENCIA = "competencia", "Dificultad persistente en una competencia"
        BAJO_PROGRESO = "bajo_progreso", "Bajo progreso"
        EVALUACION = "evaluacion", "Evaluación pendiente"

    class Prioridad(models.IntegerChoices):
        ALTA = 1, "Alta"
        MEDIA = 2, "Media"
        BAJA = 3, "Baja"

    class Estado(models.TextChoices):
        PENDIENTE = "pendiente", "Pendiente"
        REVISADA = "revisada", "Revisada"
        SEGUIMIENTO = "seguimiento", "En seguimiento"
        RESUELTA = "resuelta", "Resuelta"

    estudiante = models.ForeignKey(ESTUDIANTE, models.CASCADE, related_name="alertas")
    tipo = models.CharField(max_length=14, choices=Tipo.choices)
    referencia = models.CharField("identifica el problema para no duplicarlo", max_length=40, blank=True)
    motivo = models.CharField(max_length=300)
    recomendacion = models.CharField(max_length=300)
    prioridad = models.PositiveSmallIntegerField(choices=Prioridad.choices)
    desempeno = models.ForeignKey(DESEMPENO, models.PROTECT, null=True, blank=True, related_name="+")
    competencia = models.ForeignKey("contenidos.Competencia", models.PROTECT, null=True, blank=True, related_name="+")
    estado = models.CharField(max_length=12, choices=Estado.choices, default=Estado.PENDIENTE)
    observacion = models.TextField(blank=True)
    atendida_por = models.ForeignKey(settings.AUTH_USER_MODEL, models.SET_NULL, null=True, blank=True, related_name="+")
    fecha = models.DateTimeField(auto_now_add=True)
    actualizado = models.DateTimeField(auto_now=True)

    class Meta:
        ordering = ["prioridad", "-fecha"]
        indexes = [models.Index(fields=["estado", "prioridad"], name="alerta_estado")]
        constraints = [
            models.UniqueConstraint(
                fields=["estudiante", "tipo", "referencia"], condition=~Q(estado="resuelta"), name="alerta_abierta_unica"
            )
        ]

    def __str__(self):
        return self.get_tipo_display()


class ObservacionDocente(models.Model):
    estudiante = models.ForeignKey(ESTUDIANTE, models.CASCADE, related_name="observaciones")
    docente = models.ForeignKey(settings.AUTH_USER_MODEL, models.SET_NULL, null=True, related_name="observaciones")
    desempeno = models.ForeignKey(DESEMPENO, models.PROTECT, null=True, blank=True, related_name="+")
    texto = models.TextField()
    fecha = models.DateTimeField(auto_now_add=True)

    class Meta:
        ordering = ["-fecha"]

    def __str__(self):
        return "Observación"


class MensajeTutor(models.Model):
    estudiante = models.ForeignKey(ESTUDIANTE, models.CASCADE, related_name="mensajes_tutor")
    desempeno = models.ForeignKey(DESEMPENO, models.PROTECT, related_name="+")
    ejercicio = models.ForeignKey(
        EjercicioPractica, models.SET_NULL, null=True, blank=True, related_name="revisiones",
        verbose_name="ejercicio de la foto revisada; vacío en el chat, que es privado",
    )
    pregunta = models.TextField()
    respuesta = models.TextField()
    modo = models.CharField(max_length=10, choices=[("reglas", "Ayuda sin IA"), ("ia", "Asistente con IA")])
    fecha = models.DateTimeField(auto_now_add=True)

    class Meta:
        ordering = ["fecha"]
