"""Evaluaciones: disponibilidad, autoguardado, calificación en el servidor y comparación pretest/postest."""
import random
from collections import defaultdict
from datetime import timedelta
from decimal import ROUND_HALF_UP, Decimal

from django.db import IntegrityError, transaction
from django.db.models import F, Q
from django.utils import timezone
from rest_framework.exceptions import ValidationError

from contenidos.models import EstadoRevision, Pregunta
from contenidos.servicios import calificar, publica, solucion, texto_de
from nucleo.errores import Conflicto
from nucleo.parametros import parametro, todos

from .models import AplicacionEvaluacion, Evaluacion, IntentoEvaluacion, RespuestaEvaluacion

Tipo, Estado = Evaluacion.Tipo, IntentoEvaluacion.Estado
REQUISITO = {Tipo.POSTEST: Tipo.PRETEST, Tipo.RETENCION: Tipo.POSTEST}
GRACIA = timedelta(seconds=15)  # margen para respuestas enviadas justo al terminar el tiempo
CENTESIMA = Decimal("0.01")


def asegurar_aplicaciones(seccion):
    """Toda sección recibe los instrumentos oficiales: el pretest abierto y los demás cerrados."""
    oficiales = Evaluacion.objects.filter(archivada=False).exclude(tipo=Tipo.DOCENTE).filter(
        Q(institucion=None) | Q(institucion=seccion.grado.institucion_id)
    )
    for e in oficiales:
        AplicacionEvaluacion.objects.get_or_create(
            evaluacion=e, seccion=seccion, defaults={"habilitada": e.tipo == Tipo.PRETEST}
        )


def sin_aprobar(evaluacion):
    """Cantidad de preguntas de la versión vigente que ningún docente ha aprobado."""
    version = evaluacion.versiones.first()
    return version.preguntas.exclude(version_pregunta__pregunta__estado_revision=EstadoRevision.APROBADO).count() if version else 0


def proponer(preguntas, codigos, cantidad, dificultad=None, excluir=()):
    """Elige al azar repartiendo por igual entre los temas: primero las aprobadas y sin repetir plantilla mientras alcance.

    `excluir`: las que ya están en la evaluación. Devuelve menos si no hay suficientes.
    """
    usadas = set(Pregunta.objects.filter(pk__in=excluir).values_list("familia", flat=True))
    candidatas = preguntas.filter(desempeno__codigo__in=codigos).exclude(pk__in=excluir).exclude(estado_revision=EstadoRevision.OBSERVADO)
    if dificultad:
        candidatas = candidatas.filter(dificultad=dificultad)
    por_tema = defaultdict(list)
    for p in candidatas.values("pk", "familia", "estado_revision", codigo=F("desempeno__codigo")):
        por_tema[p["codigo"]].append(p)
    for lista in por_tema.values():
        random.shuffle(lista)
        lista.sort(key=lambda p: p["estado_revision"] != EstadoRevision.APROBADO)
    elegidas = []
    while len(elegidas) < cantidad and any(por_tema.values()):
        for codigo in codigos:
            lista = por_tema[codigo]
            if not lista or len(elegidas) == cantidad:
                continue
            nueva = next((i for i, p in enumerate(lista) if not p["familia"] or p["familia"] not in usadas), 0)
            p = lista.pop(nueva)
            usadas.add(p["familia"])
            elegidas.append(p["pk"])
    return elegidas


def aplicaciones_de(estudiante):
    matricula = estudiante.matriculas.filter(activa=True).first()
    if not matricula:
        return AplicacionEvaluacion.objects.none()
    return AplicacionEvaluacion.objects.filter(seccion=matricula.seccion_id, evaluacion__archivada=False).select_related(
        "evaluacion", "seccion__periodo"
    )


def abierta(aplicacion, ahora=None):
    ahora = ahora or timezone.now()
    return (
        aplicacion.habilitada
        and (aplicacion.desde is None or aplicacion.desde <= ahora)
        and (aplicacion.hasta is None or ahora < aplicacion.hasta)
    )


def entregados(estudiante):
    return estudiante.intentos.exclude(estado=Estado.EN_CURSO)


def intento_oficial(estudiante, tipo, periodo=None):
    """Primer intento entregado del instrumento oficial en el periodo. Los reintentos no reemplazan la nota oficial."""
    consulta = entregados(estudiante).filter(aplicacion__evaluacion__tipo=tipo)
    if periodo is None:
        matricula = estudiante.matriculas.filter(activa=True).select_related("seccion").first()
        periodo = matricula and matricula.seccion.periodo_id
    if periodo:
        consulta = consulta.filter(aplicacion__seccion__periodo=periodo)
    return consulta.order_by("inicio").first()


def cerrar_vencidos(intentos):
    """Entrega lo guardado en los intentos cuyo tiempo terminó (pestaña cerrada, corte de luz)."""
    vencidos = intentos.filter(estado=Estado.EN_CURSO, limite__lt=timezone.now() - GRACIA)
    for pk in vencidos.values_list("pk", flat=True):
        entregar(pk, vencido=True)


def situacion(estudiante, aplicacion):
    """Estado de una evaluación para el estudiante y motivo si no puede rendirla."""
    intentos = [i for i in estudiante.intentos.all() if i.aplicacion_id == aplicacion.id]
    en_curso = next((i for i in intentos if i.estado == Estado.EN_CURSO), None)
    if en_curso:
        return "en_curso", "", en_curso
    ultimo = intentos[0] if intentos else None
    if len(intentos) >= aplicacion.intentos_maximos:
        return "completada", "", ultimo
    requisito = REQUISITO.get(aplicacion.evaluacion.tipo)
    if requisito and intento_oficial(estudiante, requisito) is None:
        return "bloqueada", f"Primero debes rendir: {Tipo(requisito).label}.", ultimo
    if aplicacion.evaluacion.tipo == Tipo.RETENCION and timezone.now() < inicio_retencion(estudiante):
        return "programada", f"Podrás rendirlo desde el {timezone.localtime(inicio_retencion(estudiante)):%d/%m/%Y}.", ultimo
    if not abierta(aplicacion):
        ahora = timezone.now()
        if aplicacion.habilitada and aplicacion.desde and aplicacion.desde > ahora:
            return "programada", f"Se abre el {timezone.localtime(aplicacion.desde):%d/%m/%Y a las %H:%M}.", ultimo
        return "cerrada", "Tu docente aún no la ha habilitado o ya terminó el plazo.", ultimo
    return "disponible", "", ultimo


def inicio_retencion(estudiante):
    """La retención se mide días después del postest, no antes."""
    return intento_oficial(estudiante, Tipo.POSTEST).fin + timedelta(days=int(parametro("dias_retencion")))


def pendientes(estudiante):
    """Evaluaciones que el estudiante puede rendir hoy y todavía no ha rendido."""
    rendidas = set(entregados(estudiante).values_list("aplicacion", flat=True))
    return [
        a for a in aplicaciones_de(estudiante)
        if a.pk not in rendidas and situacion(estudiante, a)[0] in ("disponible", "en_curso")
    ]


def diagnostico_pendiente(estudiante):
    return parametro("exigir_diagnostico") and intento_oficial(estudiante, Tipo.PRETEST) is None


def intento_en_curso(estudiante):
    cerrar_vencidos(estudiante.intentos)
    return estudiante.intentos.filter(estado=Estado.EN_CURSO).select_related("aplicacion__evaluacion").first()


@transaction.atomic
def iniciar(estudiante, aplicacion):
    """Crea el intento con su orden de preguntas, o devuelve el que está en curso para continuarlo."""
    en_curso = intento_en_curso(estudiante)
    if en_curso:
        if en_curso.aplicacion_id == aplicacion.id:
            return en_curso
        raise Conflicto("Tienes otra evaluación en curso. Entrégala antes de empezar esta.")
    estado, motivo, _ = situacion(estudiante, aplicacion)
    if estado != "disponible":
        raise Conflicto(motivo or "Ya completaste esta evaluación.")
    version = aplicacion.evaluacion.versiones.first()
    preguntas = list(version.preguntas.all()) if version else []
    if not preguntas:
        raise Conflicto("La evaluación todavía no tiene preguntas.")
    ahora = timezone.now()
    limite = ahora + timedelta(minutes=aplicacion.duracion_min)
    if aplicacion.hasta:
        limite = min(limite, aplicacion.hasta)
    try:
        with transaction.atomic():
            intento = IntentoEvaluacion.objects.create(
                aplicacion=aplicacion, version=version, estudiante=estudiante, inicio=ahora, limite=limite,
                numero=estudiante.intentos.filter(aplicacion=aplicacion).count() + 1,
            )
    except IntegrityError:
        raise Conflicto("La evaluación ya se inició en otra ventana. Vuelve a abrirla para continuar.")
    if aplicacion.orden_aleatorio:
        random.Random(f"intento-{intento.pk}").shuffle(preguntas)  # reproducible para auditoría
    RespuestaEvaluacion.objects.bulk_create(
        RespuestaEvaluacion(intento=intento, pregunta=q, orden=i) for i, q in enumerate(preguntas, 1)
    )
    return intento


def _respuestas(intento):
    return intento.respuestas.select_related(
        "pregunta__version_pregunta__pregunta__desempeno__competencia", "alternativa"
    ).prefetch_related("pregunta__version_pregunta__alternativas")


def _pregunta(respuesta, mezclar):
    datos = publica(respuesta.pregunta.version_pregunta)
    if mezclar:  # distinto por estudiante, pero igual si recarga la página
        random.Random(f"respuesta-{respuesta.pk}").shuffle(datos["alternativas"])
    return datos


def para_rendir(intento):
    """Estado del examen para el navegador: sin soluciones, pistas ni dificultad."""
    return {
        "id": intento.id,
        "titulo": intento.aplicacion.evaluacion.titulo,
        "tipo": intento.aplicacion.evaluacion.tipo,
        "instrucciones": intento.aplicacion.evaluacion.instrucciones,
        "segundos_restantes": max(0, int((intento.limite - timezone.now()).total_seconds())),
        "preguntas": [
            {
                "id": r.id, "orden": r.orden, **_pregunta(r, intento.aplicacion.orden_aleatorio),
                "alternativa": r.alternativa_id, "valor": r.valor, "marcada": r.marcada,
            }
            for r in _respuestas(intento)
        ],
    }


@transaction.atomic
def guardar_respuesta(intento_id, estudiante, respuesta_id, alternativa, valor, marcada):
    """Autoguardado. Devuelve los segundos restantes según el servidor."""
    intento = IntentoEvaluacion.objects.select_for_update().filter(pk=intento_id, estudiante=estudiante).first()
    if intento is None:
        raise ValidationError("La evaluación no existe.")
    if intento.estado != Estado.EN_CURSO or timezone.now() > intento.limite + GRACIA:
        raise Conflicto("El tiempo terminó o la evaluación ya fue entregada.", code="intento_cerrado")
    respuesta = intento.respuestas.select_related("pregunta__version_pregunta").filter(pk=respuesta_id).first()
    if respuesta is None:
        raise ValidationError("La pregunta no pertenece a esta evaluación.")
    if alternativa and not respuesta.pregunta.version_pregunta.alternativas.filter(pk=alternativa).exists():
        raise ValidationError({"alternativa": "La alternativa no pertenece a la pregunta."})
    respuesta.alternativa_id = alternativa or None
    respuesta.valor = str(valor or "").strip()[:40]
    respuesta.marcada = bool(marcada)
    respuesta.save()
    return max(0, int((intento.limite - timezone.now()).total_seconds()))


@transaction.atomic
def entregar(intento_id, vencido=False):
    """Califica en escala de 0 a 20. Las omitidas no suman y quedan sin marcar como incorrectas."""
    intento = (
        IntentoEvaluacion.objects.select_for_update(of=("self",))
        .select_related("aplicacion__evaluacion", "estudiante").get(pk=intento_id)
    )
    if intento.estado != Estado.EN_CURSO:
        return intento
    obtenido = total = Decimal(0)
    respuestas = list(_respuestas(intento))
    for r in respuestas:
        total += r.pregunta.puntaje
        if r.respondida:
            r.es_correcta = calificar(r.pregunta.version_pregunta, r.alternativa_id, r.valor).correcta
            obtenido += r.pregunta.puntaje if r.es_correcta else 0
    RespuestaEvaluacion.objects.bulk_update(respuestas, ["es_correcta"])
    intento.nota = (20 * obtenido / total).quantize(CENTESIMA, ROUND_HALF_UP)
    intento.porcentaje = (100 * obtenido / total).quantize(CENTESIMA, ROUND_HALF_UP)
    ahora = timezone.now()
    intento.estado = Estado.VENCIDO if vencido or ahora > intento.limite + GRACIA else Estado.ENTREGADO
    intento.fin = min(ahora, intento.limite)
    intento.save()
    _aplicar_resultado(intento, respuestas)
    return intento


def _aplicar_resultado(intento, respuestas):
    from aprendizaje import gamificacion
    from aprendizaje.models import Actividad, DominioDesempeno
    from aprendizaje.servicios import aplicar_pretest

    evaluacion, estudiante = intento.aplicacion.evaluacion, intento.estudiante
    Actividad.objects.create(
        estudiante=estudiante, tipo=Actividad.Tipo.EVALUACION, descripcion=f"Rindió «{evaluacion.titulo}»"[:200],
        datos={"intento": intento.id},
    )
    if intento.numero == 1 and evaluacion.es_oficial:
        por_desempeno = {c: v["porcentaje"] for c, v in agrupar(respuestas)["desempenos"].items()}
        if evaluacion.tipo == Tipo.PRETEST:
            aplicar_pretest(estudiante, por_desempeno)
        elif evaluacion.tipo == Tipo.POSTEST:
            for d in estudiante.dominios.select_related("desempeno"):
                DominioDesempeno.objects.filter(pk=d.pk).update(final=por_desempeno.get(d.desempeno.codigo))
    gamificacion.otorgar(estudiante, 50, "Evaluación completada", f"evaluacion:{intento.aplicacion_id}")
    gamificacion.actualizar(estudiante)


def _vacio():
    return {"correctas": 0, "incorrectas": 0, "omitidas": 0, "puntaje": Decimal(0), "maximo": Decimal(0)}


def agrupar(respuestas):
    """Totales por competencia y desempeño."""
    competencias, desempenos, total = defaultdict(_vacio), defaultdict(_vacio), _vacio()
    for r in respuestas:
        d = r.pregunta.version_pregunta.pregunta.desempeno
        clave = "omitidas" if r.es_correcta is None else "correctas" if r.es_correcta else "incorrectas"
        for grupo in (competencias[d.competencia.codigo], desempenos[d.codigo], total):
            grupo[clave] += 1
            grupo["maximo"] += r.pregunta.puntaje
            grupo["puntaje"] += r.pregunta.puntaje if r.es_correcta else 0
    for grupo in (*competencias.values(), *desempenos.values(), total):
        grupo["porcentaje"] = round(float(100 * grupo["puntaje"] / grupo["maximo"]), 2)
        grupo["nota"] = round(float(20 * grupo["puntaje"] / grupo["maximo"]), 2)
        grupo["puntaje"], grupo["maximo"] = float(grupo["puntaje"]), float(grupo["maximo"])
    ordenar = lambda g: dict(sorted(g.items()))  # noqa: E731
    return {"competencias": ordenar(competencias), "desempenos": ordenar(desempenos), "total": total}


def resultado(intento, con_respuestas):
    """Resultado de un intento entregado.

    Las soluciones de los instrumentos oficiales se reservan al personal: publicarlas invalidaría el instrumento.
    """
    from aprendizaje.motor import nivel

    respuestas = list(_respuestas(intento))
    grupos, p = agrupar(respuestas), todos()
    for g in (*grupos["competencias"].values(), *grupos["desempenos"].values()):
        g["nivel"] = nivel(g["porcentaje"], p)
    datos = {
        "id": intento.id,
        "titulo": intento.aplicacion.evaluacion.titulo,
        "tipo": intento.aplicacion.evaluacion.tipo,
        "version": intento.version.numero,
        "numero": intento.numero,
        "estado": intento.estado,
        "inicio": intento.inicio,
        "fin": intento.fin,
        "nota": float(intento.nota),
        "porcentaje": float(intento.porcentaje),
        "segundos": int((intento.fin - intento.inicio).total_seconds()),
        "nivel": nivel(float(intento.porcentaje), p),
        **grupos,
        "dificultades": [c for c, g in grupos["desempenos"].items() if g["porcentaje"] < p["umbral_logrado"]],
    }
    if con_respuestas:
        datos["respuestas"] = [
            {
                "orden": r.orden,
                "pregunta": r.pregunta.version_pregunta.pregunta_id,
                "desempeno": r.pregunta.version_pregunta.pregunta.desempeno.codigo,
                **publica(r.pregunta.version_pregunta),
                "respondio": texto_de(r.alternativa) if r.alternativa else r.valor,
                "respondio_visual": r.alternativa.visual if r.alternativa else None,
                "es_correcta": r.es_correcta,
                "solucion": solucion(r.pregunta.version_pregunta),
            }
            for r in respuestas
        ]
    return datos


def comparar(estudiante, periodo=None):
    """Pretest frente a postest. Los datos ausentes quedan vacíos: nunca se convierten en cero."""
    pre, post, ret = (intento_oficial(estudiante, t, periodo) for t in (Tipo.PRETEST, Tipo.POSTEST, Tipo.RETENCION))
    grupos = {n: agrupar(_respuestas(i)) if i else None for n, i in (("pre", pre), ("post", post), ("ret", ret))}

    def pares(nivel):
        claves = sorted({c for g in grupos.values() if g for c in g[nivel]})
        filas = []
        for c in claves:
            v = {n: g[nivel].get(c, {}).get("porcentaje") if g else None for n, g in grupos.items()}
            v["diferencia"] = round(v["post"] - v["pre"], 2) if None not in (v["pre"], v["post"]) else None
            filas.append({"codigo": c, **v})
        return filas

    desempenos, umbral = pares("desempenos"), todos()["umbral_logrado"]
    completo = bool(pre and post)
    return {
        "pretest": float(pre.nota) if pre else None,
        "postest": float(post.nota) if post else None,
        "retencion": float(ret.nota) if ret else None,
        "diferencia": round(float(post.nota - pre.nota), 2) if completo else None,
        "porcentaje_inicial": float(pre.porcentaje) if pre else None,
        "porcentaje_final": float(post.porcentaje) if post else None,
        "porcentaje_retencion": float(ret.porcentaje) if ret else None,
        "puntos_porcentuales": round(float(post.porcentaje - pre.porcentaje), 2) if completo else None,
        "incremento_relativo": round(float(100 * (post.nota - pre.nota) / pre.nota), 2) if completo and pre.nota else None,
        "competencias": pares("competencias"),
        "desempenos": desempenos,
        "superadas": [d["codigo"] for d in desempenos if d["post"] is not None and d["pre"] is not None and d["pre"] < umbral <= d["post"]],
        "persistentes": [d["codigo"] for d in desempenos if d["post"] is not None and d["post"] < umbral],
        "completo": completo,
    }
