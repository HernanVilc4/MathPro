"""Seguimiento individual: matriz de los veinte desempeños, resumen y evolución de un estudiante."""
from collections import Counter, defaultdict
from datetime import timedelta

from django.db.models import Count, Sum
from django.utils import timezone

from aprendizaje.gamificacion import dias_de_estudio
from aprendizaje.models import EjercicioPractica, ErrorAprendizaje
from aprendizaje.motor import NIVELES, nivel
from aprendizaje.servicios import avance_por_desempeno, lecciones_visibles
from contenidos.models import Desempeno, TipoError
from evaluaciones.servicios import comparar
from nucleo.parametros import todos

Estado = EjercicioPractica.Estado


def lunes_de(fecha):
    return fecha - timedelta(days=fecha.weekday())


def matriz(estudiante, p=None):
    p = p or todos()
    dominios = {d.desempeno_id: d for d in estudiante.dominios.all()}
    pasos = {s.desempeno_id: s for s in estudiante.ruta.all()}
    avances = avance_por_desempeno(estudiante, p)
    ejercicios = dict(
        EjercicioPractica.objects.filter(practica__estudiante=estudiante, resuelto__isnull=False).order_by()
        .values_list("version__pregunta__desempeno").annotate(Count("id"))
    )
    errores = defaultdict(Counter)
    for desempeno, tipo in estudiante.errores.exclude(estado=ErrorAprendizaje.Estado.SUPERADO).order_by().values_list("desempeno", "tipo_error"):
        errores[desempeno][tipo] += 1
    filas = []
    for d in Desempeno.objects.select_related("competencia"):
        x, paso = dominios.get(d.pk), pasos.get(d.pk)
        conocidos = [(t, n) for t, n in errores[d.pk].most_common() if t != TipoError.NO_IDENTIFICADO]
        filas.append({
            "codigo": d.codigo, "nombre": d.nombre_corto, "descripcion": d.descripcion, "competencia": d.competencia.codigo,
            "inicial": x and x.inicial, "nivel_inicial": nivel(x and x.inicial, p),
            "dominio": x and x.dominio, "nivel": nivel(x and x.dominio, p),
            "final": x and x.final, "nivel_final": nivel(x and x.final, p),
            "evidencias": x.evidencias if x else 0,
            "evidencia_suficiente": bool(x and x.evidencias >= p["evidencia_minima"]),
            "ejercicios": ejercicios.get(d.pk, 0), "avance": avances[d.codigo],
            "ultima_actividad": x and x.ultima_actividad,
            "errores_pendientes": sum(errores[d.pk].values()),
            "dificultad_identificada": TipoError(conocidos[0][0]).label if conocidos else None,
            "estado": paso.estado if paso else "sin_ruta",
            "estado_texto": paso.get_estado_display() if paso else "Sin ruta",
        })
    return filas


def por_competencia(filas):
    """Promedios por competencia a partir de la matriz. Sin datos queda vacío, no cero."""

    def promedio(valores):
        validos = [v for v in valores if v is not None]
        return round(sum(validos) / len(validos), 1) if validos else None

    grupos = defaultdict(list)
    for f in filas:
        grupos[f["competencia"]].append(f)
    return [
        {
            "codigo": codigo, **{campo: promedio(f[campo] for f in grupo) for campo in ("inicial", "dominio", "final", "avance")},
            "logrados": sum(f["estado"] == "completado" for f in grupo), "total": len(grupo),
        }
        for codigo, grupo in sorted(grupos.items())
    ]


def evolucion(estudiante, semanas=12):
    """Por semana: minutos activos, ejercicios y porcentaje de acierto en la primera respuesta."""
    inicio = lunes_de(timezone.localdate()) - timedelta(weeks=semanas - 1)
    filas = {
        inicio + timedelta(weeks=i): {"segundos": 0, "ejercicios": 0, "aciertos": 0} for i in range(semanas)
    }
    for cuando, segundos in estudiante.sesiones.filter(inicio__date__gte=inicio).values_list("inicio", "segundos"):
        filas[lunes_de(timezone.localtime(cuando).date())]["segundos"] += segundos
    resueltos = EjercicioPractica.objects.filter(practica__estudiante=estudiante, resuelto__date__gte=inicio)
    for cuando, acerto in resueltos.values_list("resuelto", "acerto_primera"):
        fila = filas[lunes_de(timezone.localtime(cuando).date())]
        fila["ejercicios"] += 1
        fila["aciertos"] += bool(acerto)
    return [
        {
            "semana": semana, "minutos": round(f["segundos"] / 60), "ejercicios": f["ejercicios"],
            "porcentaje": round(100 * f["aciertos"] / f["ejercicios"], 1) if f["ejercicios"] else None,
        }
        for semana, f in filas.items()
    ]


def resumen(estudiante):
    estados = dict(
        EjercicioPractica.objects.filter(practica__estudiante=estudiante).exclude(estado=Estado.PENDIENTE).order_by()
        .values_list("estado").annotate(Count("id"))
    )
    totales = EjercicioPractica.objects.filter(practica__estudiante=estudiante)
    visibles = set(lecciones_visibles(estudiante).filter(es_alternativa=False).values_list("pk", flat=True))
    completas = set(estudiante.lecciones.filter(completada__isnull=False).values_list("leccion", flat=True))
    errores = dict(estudiante.errores.order_by().values_list("estado").annotate(Count("id")))
    return {
        "ejercicios": sum(estados.values()),
        "correctos": estados.get(Estado.PRIMER_INTENTO, 0) + estados.get(Estado.CON_AYUDA, 0),
        "incorrectos": estados.get(Estado.NO_RESUELTO, 0),
        "primer_intento": estados.get(Estado.PRIMER_INTENTO, 0),
        "con_ayuda": estados.get(Estado.CON_AYUDA, 0),
        "respuestas_incorrectas": totales.filter(intentos__es_correcta=False).count(),
        "intentos": totales.filter(intentos__isnull=False).count(),
        "pistas": totales.aggregate(t=Sum("pistas_usadas"))["t"] or 0,
        "practicas": estudiante.practicas.filter(fin__isnull=False).count(),
        "lecciones_completadas": len(completas & visibles),
        "lecciones_pendientes": len(visibles - completas),
        "minutos": round((estudiante.sesiones.aggregate(t=Sum("segundos"))["t"] or 0) / 60),
        "dias_activos": len(dias_de_estudio(estudiante)),
        "errores_pendientes": errores.get("pendiente", 0) + errores.get("en_repaso", 0),
        "errores_superados": errores.get("superado", 0),
    }


def errores_recurrentes(estudiante):
    """Tipos de error más frecuentes entre los no superados."""
    filas = (
        estudiante.errores.exclude(estado=ErrorAprendizaje.Estado.SUPERADO).order_by()
        .values("tipo_error", "desempeno__codigo").annotate(n=Count("id")).order_by("-n")[:8]
    )
    return [{"tipo": TipoError(f["tipo_error"]).label, "desempeno": f["desempeno__codigo"], "cantidad": f["n"]} for f in filas]


def historial(estudiante, limite=60):
    return [
        {"tipo": a.tipo, "tipo_texto": a.get_tipo_display(), "descripcion": a.descripcion, "desempeno": a.desempeno and a.desempeno.codigo, "fecha": a.fecha}
        for a in estudiante.actividades.select_related("desempeno")[:limite]
    ]


def para_familia(estudiante, semanas=4):
    """Lo que se cuenta al apoderado: sin observaciones internas, comparaciones con otros ni datos de contacto."""
    p, desde = todos(), timezone.localdate() - timedelta(weeks=semanas) + timedelta(days=1)
    filas, matricula = matriz(estudiante, p), estudiante.matricula
    resueltos = EjercicioPractica.objects.filter(practica__estudiante=estudiante, resuelto__date__gte=desde).count()
    intentos = estudiante.intentos.filter(nota__isnull=False).select_related("aplicacion__evaluacion")
    if matricula:
        intentos = intentos.filter(aplicacion__seccion__periodo=matricula.seccion.periodo_id)
    notas = {}
    for i in intentos.order_by("numero"):  # cuenta el primer intento, igual que en los resultados
        notas.setdefault(i.aplicacion_id, {"titulo": i.aplicacion.evaluacion.titulo, "nota": i.nota, "fecha": i.fin})
    con_dato = sorted((f for f in filas if f["dominio"] is not None), key=lambda f: f["dominio"])
    return {
        "nombre": str(estudiante), "nombres": estudiante.usuario.first_name, "seccion": str(matricula.seccion) if matricula else None,
        "institucion": estudiante.usuario.institucion.nombre, "es_demo": estudiante.usuario.institucion.es_demo,
        "competencias": [{**c, "nivel": nivel(c["dominio"], p)} for c in por_competencia(filas)],
        "logrados": sum(f["estado"] == "completado" for f in filas), "total": len(filas),
        "domina": [f["nombre"] for f in reversed(con_dato) if f["estado"] == "completado"][:4],
        "reforzar": [f["nombre"] for f in con_dato if f["dominio"] < p["umbral_logrado"]][:3],
        "dias": len(dias_de_estudio(estudiante, desde)), "ejercicios": resueltos,
        "minutos": round((estudiante.sesiones.filter(inicio__date__gte=desde).aggregate(t=Sum("segundos"))["t"] or 0) / 60),
        "notas": sorted(notas.values(), key=lambda n: n["fecha"], reverse=True)[:5],
        "repasos": estudiante.errores.exclude(estado=ErrorAprendizaje.Estado.SUPERADO).exists(),
    }


def ficha(estudiante):
    """Ficha académica completa para el docente y el reporte PDF."""
    p = todos()
    filas, matricula = matriz(estudiante, p), estudiante.matricula
    usuario = estudiante.usuario
    return {
        "estudiante": {
            "id": estudiante.pk, "usuario": usuario.pk, "nombre": str(estudiante), "codigo": usuario.username,
            "grado": matricula and matricula.seccion.grado.nombre, "seccion": str(matricula.seccion) if matricula else None,
            "periodo": matricula and matricula.seccion.periodo.nombre, "institucion": usuario.institucion.nombre,
            "grupo": estudiante.get_grupo_display(), "avatar": estudiante.avatar, "es_demo": usuario.institucion.es_demo,
            "registro": usuario.date_joined, "ultima_conexion": usuario.last_login,
            "whatsapp_apoderado": estudiante.whatsapp_apoderado,
        },
        "comparacion": comparar(estudiante),
        "progreso": round(sum(f["avance"] for f in filas) / len(filas), 1),
        "resumen": resumen(estudiante),
        "matriz": filas,
        "competencias": por_competencia(filas),
        "evolucion": evolucion(estudiante),
        "errores_recurrentes": errores_recurrentes(estudiante),
        "superados": [f["codigo"] for f in filas if f["estado"] == "completado"],
        "reforzar": [
            f["codigo"] for f in filas if f["dominio"] is not None and f["dominio"] < p["umbral_logrado"]
        ],
        "historial": historial(estudiante),
        "niveles": NIVELES,
        "recomendaciones": [
            {
                "id": r.pk, "desempeno": r.desempeno and r.desempeno.codigo, "accion": r.accion, "accion_texto": r.get_accion_display(),
                "mensaje": r.mensaje, "motivo": r.motivo, "datos": r.datos, "vigente": r.vigente, "fecha": r.fecha,
                "modificada_por": str(r.modificada_por) if r.modificada_por else None,
            }
            for r in estudiante.recomendaciones.select_related("desempeno", "modificada_por")[:30]
        ],
        "observaciones": [
            {
                "id": o.pk, "texto": o.texto, "fecha": o.fecha, "docente": str(o.docente) if o.docente else None,
                "desempeno": o.desempeno and o.desempeno.codigo,
            }
            for o in estudiante.observaciones.select_related("docente", "desempeno")
        ],
    }
