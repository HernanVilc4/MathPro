"""Alertas tempranas. Cada regla identifica su problema con `referencia` para no duplicarlo."""
from datetime import timedelta

from django.core.cache import cache
from django.db import IntegrityError, transaction
from django.db.models import Count, Max, Min, Q
from django.utils import timezone

from contenidos.models import Competencia
from contenidos.numeros import sobre_20
from nucleo.parametros import todos

from .models import Alerta, ErrorAprendizaje, PasoRuta, Practica

T, P = Alerta.Tipo, Alerta.Prioridad
DIAS_SIN_REPETIR = 7


def _crear(estudiante, tipo, referencia, motivo, recomendacion, prioridad, desempeno=None, competencia=None):
    """Crea la alerta salvo que siga abierta o se haya resuelto hace pocos días."""
    reciente = timezone.now() - timedelta(days=DIAS_SIN_REPETIR)
    existe = estudiante.alertas.filter(tipo=tipo, referencia=referencia).filter(
        ~Q(estado=Alerta.Estado.RESUELTA) | Q(actualizado__gte=reciente)
    )
    if existe.exists():
        return
    try:
        with transaction.atomic():
            Alerta.objects.create(
                estudiante=estudiante, tipo=tipo, referencia=referencia, motivo=motivo, recomendacion=recomendacion,
                prioridad=prioridad, desempeno=desempeno, competencia=competencia,
            )
    except IntegrityError:
        pass  # otro proceso la creó al mismo tiempo


def _resolver(consulta):
    consulta.exclude(estado=Alerta.Estado.RESUELTA).update(
        estado=Alerta.Estado.RESUELTA, observacion="Resuelta automáticamente: la situación ya no se presenta.",
        actualizado=timezone.now(),
    )


def _cerrar(estudiante, tipo, vigentes):
    """Cierra las alertas cuyo hecho ya no ocurre (volvió a ingresar, completó la actividad)."""
    _resolver(estudiante.alertas.filter(tipo=tipo).exclude(referencia__in=vigentes))


def por_practica(estudiante, dominio, p):
    """Reglas que dependen de la última práctica de un desempeño."""
    d, superadas = dominio.desempeno, {T.DESAPROBADAS, T.ERRORES, T.BAJO_PROGRESO}
    if dominio.desaprobadas_seguidas >= p["desaprobadas_para_alerta"]:
        superadas.discard(T.DESAPROBADAS)
        _crear(
            estudiante, T.DESAPROBADAS, d.codigo,
            f"Desaprobó {dominio.desaprobadas_seguidas} prácticas seguidas en {d.codigo} ({d.nombre_corto}).",
            "Revisar con el estudiante la lección alternativa y resolver juntos dos ejercicios guiados.", P.ALTA, d,
        )
    errores = estudiante.errores.filter(desempeno=d).exclude(estado=ErrorAprendizaje.Estado.SUPERADO)
    if errores.count() >= p["errores_recurrentes"]:
        superadas.discard(T.ERRORES)
        frecuente = (
            errores.exclude(tipo_error="no_identificado").values("tipo_error").annotate(n=Count("id")).order_by("-n").first()
        )
        detalle = f" El más frecuente: {ErrorAprendizaje(tipo_error=frecuente['tipo_error']).get_tipo_error_display().lower()}." if frecuente else ""
        _crear(
            estudiante, T.ERRORES, d.codigo,
            f"Tiene {errores.count()} errores sin superar en {d.codigo} ({d.nombre_corto}).{detalle}",
            "Asignar una actividad de recuperación y revisar sus respuestas incorrectas.", P.MEDIA, d,
        )
    notas = list(
        estudiante.practicas.filter(desempeno=d, fin__isnull=False)
        .exclude(tipo__in=[Practica.Tipo.GUIADA, Practica.Tipo.RETO, Practica.Tipo.SALIDA]).order_by("-fin").values_list("porcentaje", flat=True)
        [: max(4, int(p["sesiones_bajo_progreso"]))]
    )
    if len(notas) >= 4:
        antes, ahora = sum(notas[2:4]) / 2, sum(notas[:2]) / 2
        if antes - ahora >= p["caida_rendimiento"]:
            _crear(
                estudiante, T.CAIDA, d.codigo,
                f"Su rendimiento en {d.codigo} bajó de {sobre_20(antes)} a {sobre_20(ahora)} de 20 en las últimas prácticas.",
                "Conversar con el estudiante para identificar qué cambió y repasar el tema.", P.ALTA, d,
            )
    n = int(p["sesiones_bajo_progreso"])
    if len(notas) >= n and max(notas[:n]) < p["umbral_logrado"] and notas[0] <= notas[n - 1]:
        superadas.discard(T.BAJO_PROGRESO)
        _crear(
            estudiante, T.BAJO_PROGRESO, d.codigo,
            f"Lleva {n} prácticas en {d.codigo} sin mejorar ni alcanzar el nivel Logrado.",
            "Acompañar una práctica guiada y verificar los conocimientos previos de la unidad.", P.MEDIA, d,
        )
    # Las que el docente tiene en seguimiento las cierra el docente.
    _resolver(estudiante.alertas.filter(tipo__in=superadas, referencia=d.codigo).exclude(estado=Alerta.Estado.SEGUIMIENTO))


def por_tiempo(estudiante, p):
    """Reglas que dependen del calendario: se evalúan aunque el estudiante no use la plataforma."""
    from evaluaciones.servicios import pendientes

    ahora = timezone.now()
    ultimo = estudiante.usuario.last_login or estudiante.usuario.date_joined
    dias = (ahora - ultimo).days
    vigentes = []
    if dias >= p["dias_sin_ingresar"]:
        vigentes = ["ingreso"]
        _crear(
            estudiante, T.INACTIVIDAD, "ingreso", f"No ingresa desde hace {dias} días.",
            "Contactar al estudiante o a su familia y verificar si tiene acceso a internet o a un equipo.",
            P.ALTA if dias >= 2 * p["dias_sin_ingresar"] else P.MEDIA,
        )
    elif estudiante.ruta.exclude(estado=PasoRuta.Estado.COMPLETADO).exists():
        ultima = estudiante.practicas.aggregate(u=Max("ejercicios__resuelto"))["u"]
        desde = ultima or estudiante.intentos.aggregate(d=Min("fin"))["d"]  # sin prácticas, cuenta desde su diagnóstico
        if desde and (ahora - desde).days >= p["dias_sin_ingresar"]:
            vigentes = ["practica"]
            _crear(
                estudiante, T.INACTIVIDAD, "practica",
                f"Ingresa, pero no practica desde el {timezone.localtime(ultima):%d/%m/%Y}." if ultima else "Ingresa, pero aún no ha practicado.",
                "Conversar con el estudiante o su apoderado y acordar un horario para practicar.", P.MEDIA,
            )
    _cerrar(estudiante, T.INACTIVIDAD, vigentes)

    vencidas = estudiante.asignaciones.filter(completada__isnull=True, asignacion__vence__lt=ahora).select_related("asignacion__desempeno")
    for a in vencidas:
        _crear(
            estudiante, T.ASIGNACION, str(a.pk), f"No completó la actividad asignada: {a.asignacion} (venció el {timezone.localtime(a.asignacion.vence):%d/%m/%Y}).",
            "Ampliar el plazo o acordar un momento para completarla.", P.MEDIA, a.asignacion.desempeno,
        )
    _cerrar(estudiante, T.ASIGNACION, [str(a.pk) for a in vencidas])

    aplicaciones = pendientes(estudiante)
    for a in aplicaciones:
        _crear(
            estudiante, T.EVALUACION, str(a.pk), f"Tiene pendiente: {a.evaluacion.titulo}.",
            "Programar un momento en el aula de cómputo para que la rinda.", P.MEDIA,
        )
    _cerrar(estudiante, T.EVALUACION, [str(a.pk) for a in aplicaciones])

    dominios = list(estudiante.dominios.select_related("desempeno"))
    criticas = []
    for c in Competencia.objects.all():
        de_c = [d for d in dominios if d.desempeno.competencia_id == c.id and d.evidencias >= p["evidencia_minima"]]
        bajos = [d for d in de_c if (d.dominio or 0) < p["umbral_en_proceso"]]
        if len(bajos) >= 3:
            criticas.append(c.codigo)
            _crear(
                estudiante, T.COMPETENCIA, c.codigo,
                f"Sigue en nivel inicial en {len(bajos)} desempeños de {c.nombre_corto}: {', '.join(d.desempeno.codigo for d in bajos)}.",
                "Planificar un refuerzo presencial de la competencia y ajustar su ruta.", P.ALTA, competencia=c,
            )
    _cerrar(estudiante, T.COMPETENCIA, criticas)


def evaluar(estudiantes, forzar=False):
    """Evalúa las reglas de calendario. Desde los paneles se ejecuta como máximo una vez por hora y estudiante."""
    p = todos()
    pendientes = {f"alertas:{e.pk}": e for e in estudiantes.select_related("usuario")}
    recientes = {} if forzar else cache.get_many(pendientes)
    for clave, e in pendientes.items():
        if clave not in recientes:
            cache.set(clave, 1, 3600)
            por_tiempo(e, p)
