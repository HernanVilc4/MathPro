"""API del estudiante. Cada consulta parte de `request.user.estudiante`: no recibe el id de otra persona."""
from django.db.models import Count, Q
from django.shortcuts import get_object_or_404
from django.utils import timezone
from rest_framework.exceptions import PermissionDenied, ValidationError
from rest_framework.response import Response

from analitica.ficha import evolucion, matriz, por_competencia
from contenidos.models import Leccion, RecursoEducativo
from contenidos.servicios import solucion
from contenidos.vistas import desempeno_por_codigo
from cuentas.servicios import registrar_whatsapp
from evaluaciones.servicios import comparar, diagnostico_pendiente, intento_en_curso, pendientes
from nucleo.api import endpoint
from nucleo.auditoria import auditar
from nucleo.errores import Conflicto
from nucleo.parametros import parametro, todos
from nucleo.permisos import EsEstudiante

from . import gamificacion, juego, servicios, tiempo
from .models import Asignacion, ErrorAprendizaje, Practica

ETIQUETA = "Estudiante: aprendizaje"


def estudiante_habilitado(request):
    """Estudiante con diagnóstico rendido y sin evaluación en curso: durante un examen no hay ayudas."""
    estudiante = request.user.estudiante
    if diagnostico_pendiente(estudiante):
        raise PermissionDenied("Primero completa tu examen diagnóstico.", code="diagnostico_pendiente")
    if intento_en_curso(estudiante):
        raise Conflicto("Termina tu evaluación en curso para volver a estudiar.", code="examen_en_curso")
    return estudiante


def _desempeno(d):
    return {"codigo": d.codigo, "nombre": d.nombre_corto, "descripcion": d.descripcion, "competencia": d.competencia.codigo}


def _asignaciones(estudiante):
    filas = estudiante.asignaciones.select_related("asignacion__desempeno__competencia", "asignacion__docente")
    return [
        {
            "id": a.pk, "tipo": a.asignacion.tipo, "tipo_texto": a.asignacion.get_tipo_display(),
            "desempeno": _desempeno(a.asignacion.desempeno), "dificultad": a.asignacion.dificultad,
            "instrucciones": a.asignacion.instrucciones, "vence": a.asignacion.vence, "completada": a.completada,
            "docente": str(a.asignacion.docente),
        }
        for a in filas.order_by("completada", "asignacion__vence")[:30]
    ]


def _recomendacion(r):
    return r and {"accion": r.accion, "mensaje": r.mensaje, "motivo": r.motivo, "desempeno": r.desempeno and _desempeno(r.desempeno)}


def _siguiente(estudiante, p):
    """Qué continuar: práctica abierta, lección a medias o primer paso pendiente de la ruta."""
    abierta = estudiante.practicas.filter(fin=None).select_related("desempeno__competencia").first()
    if abierta:
        hechos, total = abierta.ejercicios.exclude(estado="pendiente").count(), abierta.ejercicios.count()
        return {
            "tipo": "practica", "id": abierta.pk, "desempeno": _desempeno(abierta.desempeno),
            "texto": f"{abierta.get_tipo_display()}: llevas {hechos} de {total} ejercicios",
            "minutos": servicios.MINUTOS_EJERCICIO * (total - hechos), "lugar": None,
        }
    leccion = (
        estudiante.lecciones.filter(completada=None, porcentaje__gt=0).select_related("leccion__unidad__desempeno__competencia")
        .order_by("-actualizado").first()
    )
    if leccion:
        return {
            "tipo": "leccion", "id": leccion.leccion_id, "desempeno": _desempeno(leccion.leccion.unidad.desempeno),
            "texto": f"{leccion.leccion.titulo}: {leccion.porcentaje} % completado",
            "minutos": servicios.minutos_leccion(leccion.leccion, leccion.pasos, p), "lugar": servicios.lugar_leccion(leccion.leccion),
        }
    paso = estudiante.ruta.exclude(estado="completado").select_related("desempeno__competencia", "desempeno__unidad").first()
    if not paso:
        return None
    principal = paso.desempeno.unidad.lecciones.filter(es_alternativa=False, publicada=True).first()
    return {
        "tipo": "leccion", "id": principal and principal.pk, "desempeno": _desempeno(paso.desempeno),
        "texto": principal.titulo if principal else paso.desempeno.nombre_corto,
        "minutos": principal and servicios.minutos_leccion(principal, (), p), "lugar": principal and servicios.lugar_leccion(principal),
    }


@endpoint(["GET"], EsEstudiante, resumen="Panel principal del estudiante", etiqueta=ETIQUETA)
def inicio(request):
    estudiante, p = request.user.estudiante, todos()
    diagnostico = diagnostico_pendiente(estudiante)
    en_curso = intento_en_curso(estudiante)
    filas = matriz(estudiante, p)
    recomendacion = (
        estudiante.recomendaciones.filter(vigente=True).select_related("desempeno__competencia").first()
    )
    repasos = servicios.repasos_para_hoy(estudiante)
    asignaciones = [a for a in _asignaciones(estudiante) if not a["completada"]]
    evaluaciones = pendientes(estudiante)
    matricula = estudiante.matricula
    return Response({
        "nombre": request.user.first_name, "seccion": str(matricula.seccion) if matricula else None,
        "avatar": estudiante.avatar or gamificacion.AVATAR_INICIAL,
        "diagnostico_pendiente": diagnostico,
        "intento_en_curso": en_curso and {"id": en_curso.pk, "titulo": en_curso.aplicacion.evaluacion.titulo},
        "evaluaciones_pendientes": [{"id": a.pk, "titulo": a.evaluacion.titulo, "tipo": a.evaluacion.tipo} for a in evaluaciones],
        **gamificacion.estado_xp(estudiante), "racha": gamificacion.racha(estudiante),
        "dias_semana": gamificacion.dias_semana(estudiante),
        "ruta": [{"codigo": c, "estado": e} for c, e in estudiante.ruta.values_list("desempeno__codigo", "estado")],
        "minutos_hoy": round(tiempo.segundos_hoy(estudiante) / 60), "meta_diaria": p["meta_diaria_min"],
        "competencias": por_competencia(filas),
        "siguiente": None if diagnostico else _siguiente(estudiante, p),
        "minutos_practica": servicios.MINUTOS_EJERCICIO * int(p["ejercicios_practica"]),
        "recomendacion": _recomendacion(recomendacion),
        "repasos": [{"desempeno": _desempeno(r["desempeno"]), "cantidad": r["cantidad"]} for r in repasos],
        "asignaciones": asignaciones,
        "misiones": gamificacion.misiones(estudiante),
    })


@endpoint(["GET"], EsEstudiante, resumen="Ruta personalizada con el motivo de cada paso", etiqueta=ETIQUETA)
def ruta(request):
    estudiante = estudiante_habilitado(request)
    filas = {f["codigo"]: f for f in matriz(estudiante)}
    lecciones = {
        le.unidad.desempeno_id: le.pk
        for le in Leccion.objects.filter(es_alternativa=False, publicada=True).select_related("unidad")
    }
    recomendaciones = {}
    for r in estudiante.recomendaciones.filter(vigente=True).select_related("desempeno"):
        recomendaciones.setdefault(r.desempeno_id, r)
    pasos = []
    for s in estudiante.ruta.select_related("desempeno__competencia"):
        fila, r = filas[s.desempeno.codigo], recomendaciones.get(s.desempeno_id)
        pasos.append({
            "orden": s.orden, "estado": s.estado, "motivo": s.motivo, "fijado": bool(s.fijado_por_id),
            "desempeno": _desempeno(s.desempeno), "leccion": lecciones.get(s.desempeno_id),
            **{c: fila[c] for c in ("inicial", "dominio", "nivel", "avance", "evidencia_suficiente", "errores_pendientes")},
            "accion": r and r.accion, "mensaje": r and r.mensaje,
        })
    return Response({"pasos": pasos, "repasos": [
        {"desempeno": _desempeno(r["desempeno"]), "cantidad": r["cantidad"]} for r in servicios.repasos_para_hoy(estudiante)
    ]})


@endpoint(["GET"], EsEstudiante, resumen="Mi progreso: matriz, competencias, evolución y comparación", etiqueta=ETIQUETA)
def progreso(request):
    from analitica.ficha import historial, resumen

    estudiante = request.user.estudiante
    filas = matriz(estudiante)
    return Response({
        "progreso": round(sum(f["avance"] for f in filas) / len(filas), 1), "matriz": filas, "competencias": por_competencia(filas),
        "evolucion": evolucion(estudiante), "comparacion": comparar(estudiante), "resumen": resumen(estudiante),
        "historial": historial(estudiante, 30),
    })


# --- Lecciones ------------------------------------------------------------------------------------------------------

@endpoint(["GET"], EsEstudiante, resumen="Lecciones disponibles y avance", etiqueta=ETIQUETA)
def lecciones(request):
    estudiante = estudiante_habilitado(request)
    avance, p = {x.leccion_id: x for x in estudiante.lecciones.all()}, todos()
    return Response([
        {
            "id": le.pk, "titulo": le.titulo, "es_alternativa": le.es_alternativa, "desempeno": _desempeno(le.unidad.desempeno),
            "unidad": le.unidad.titulo, "porcentaje": avance[le.pk].porcentaje if le.pk in avance else 0,
            "completada": avance[le.pk].completada if le.pk in avance else None,
            "minutos": servicios.minutos_leccion(le, avance[le.pk].pasos if le.pk in avance else (), p),
        }
        for le in servicios.lecciones_visibles(estudiante).prefetch_related("ejemplos")
    ])


@endpoint(["GET"], EsEstudiante, resumen="Contenido de una lección y mi avance", etiqueta=ETIQUETA)
def leccion(request, pk):
    estudiante = estudiante_habilitado(request)
    le = get_object_or_404(servicios.lecciones_visibles(estudiante).prefetch_related("ejemplos"), pk=pk)
    avance = estudiante.lecciones.filter(leccion=le).first()
    unidad, desempeno = le.unidad, le.unidad.desempeno
    recursos = RecursoEducativo.objects.filter(
        institucion=request.user.institucion_id, desempeno=desempeno, estado_revision="aprobado"
    )
    alternativa = servicios.lecciones_visibles(estudiante).filter(unidad=unidad, es_alternativa=not le.es_alternativa).first()
    return Response({
        "id": le.pk, "titulo": le.titulo, "es_alternativa": le.es_alternativa, "desempeno": _desempeno(desempeno),
        "unidad": unidad.titulo, "objetivo": unidad.objetivo, "previos": unidad.conocimientos_previos,
        "explicacion": le.explicacion, "cotidianos": le.ejemplos_cotidianos, "visuales": le.visuales,
        "ejemplos": [{"enunciado": e.enunciado, "visual": e.visual, "pasos": e.pasos, "respuesta": e.respuesta} for e in le.ejemplos.all()],
        "simulador": le.simulador, "resumen": le.resumen, "repaso": le.repaso,
        "recursos": [
            {"id": r.pk, "tipo": r.tipo, "titulo": r.titulo, "descripcion": r.descripcion, "fuente": r.fuente, "url": r.url}
            for r in recursos
        ],
        "pasos": servicios.pasos_de(le), "hechos": avance.pasos if avance else [], "porcentaje": avance.porcentaje if avance else 0,
        "minutos": servicios.minutos_leccion(le, avance.pasos if avance else (), todos()), "lugar": servicios.lugar_leccion(le),
        "otra_version": alternativa and {"id": alternativa.pk, "titulo": alternativa.titulo, "es_alternativa": alternativa.es_alternativa},
        "validada": le.estado_revision == "aprobado",
    })


@endpoint(["POST"], EsEstudiante, resumen="Marcar leído un paso de la lección", etiqueta=ETIQUETA)
def marcar_paso(request, pk):
    estudiante = estudiante_habilitado(request)
    le = get_object_or_404(servicios.lecciones_visibles(estudiante), pk=pk)
    paso = request.data.get("paso")
    if paso not in servicios.PASOS_LECTURA:
        raise ValidationError({"paso": "Las prácticas y el laboratorio se registran al completarlos."})
    avance = servicios.marcar_paso(estudiante, le, paso)
    if avance is None:
        raise ValidationError({"paso": "Esta lección no tiene ese paso."})
    return Response({
        "hechos": avance.pasos, "porcentaje": avance.porcentaje, "completada": avance.completada,
        "minutos": servicios.minutos_leccion(le, avance.pasos, todos()),
    })


# --- Prácticas ------------------------------------------------------------------------------------------------------

def _practica(practica):
    ejercicios = practica.ejercicios.select_related("version__pregunta", "practica").prefetch_related("version__alternativas", "intentos")
    return {
        "id": practica.pk, "tipo": practica.tipo, "tipo_texto": practica.get_tipo_display(), "dificultad": practica.dificultad,
        "desempeno": _desempeno(practica.desempeno), "terminada": practica.fin is not None, "porcentaje": practica.porcentaje,
        "ejercicios": [servicios.ejercicio_para_estudiante(e) for e in ejercicios],
    }


@endpoint(["GET", "POST"], EsEstudiante, resumen="Mis prácticas recientes o crear una práctica", etiqueta=ETIQUETA)
def practicas(request):
    estudiante = estudiante_habilitado(request)
    if request.method == "GET":
        filas = estudiante.practicas.select_related("desempeno__competencia").annotate(
            total=Count("ejercicios"), hechos=Count("ejercicios", filter=~Q(ejercicios__estado="pendiente"))
        ).order_by("-inicio")[:20]  # al agrupar, Django ignora el orden del modelo
        return Response([
            {
                "id": x.pk, "tipo_texto": x.get_tipo_display(), "desempeno": _desempeno(x.desempeno), "dificultad": x.dificultad,
                "inicio": x.inicio, "fin": x.fin, "porcentaje": x.porcentaje, "hechos": x.hechos, "total": x.total,
                "minutos": servicios.MINUTOS_EJERCICIO * (x.total - x.hechos),
            }
            for x in filas
        ])
    d = request.data
    asignacion = None
    if d.get("asignacion"):
        asignacion = get_object_or_404(estudiante.asignaciones.select_related("asignacion__desempeno__competencia"), pk=d["asignacion"])
        if asignacion.asignacion.tipo == Asignacion.Tipo.LECCION:
            raise ValidationError("Esta actividad se completa en la lección.")
        desempeno, dificultad = asignacion.asignacion.desempeno, asignacion.asignacion.dificultad
        es_recuperacion = asignacion.asignacion.tipo == Asignacion.Tipo.RECUPERACION
        tipo = Practica.Tipo.RECUPERACION if es_recuperacion else Practica.Tipo.INDEPENDIENTE
    else:
        desempeno, dificultad, tipo = desempeno_por_codigo(d.get("desempeno")), d.get("dificultad"), d.get("tipo", "independiente")
        if tipo not in Practica.Tipo.values or tipo in {Practica.Tipo.RECUPERACION, *servicios.TIPOS_DE_CLASE}:
            raise ValidationError({"tipo": "Tipo de práctica no válido."})
        if dificultad not in (None, 1, 2, 3):
            raise ValidationError({"dificultad": "Elige básico, intermedio o avanzado."})
    return Response(_practica(servicios.crear_practica(estudiante, desempeno, tipo, dificultad, asignacion)), status=201)


@endpoint(["GET"], EsEstudiante, resumen="Estado de una práctica", etiqueta=ETIQUETA)
def practica(request, pk):
    estudiante = estudiante_habilitado(request)
    return Response(_practica(get_object_or_404(estudiante.practicas.select_related("desempeno__competencia"), pk=pk)))


@endpoint(["POST"], EsEstudiante, resumen="Responder un ejercicio", etiqueta=ETIQUETA)
def responder(request, pk):
    alternativa = request.data.get("alternativa")
    if alternativa is not None and not isinstance(alternativa, int):
        raise ValidationError({"alternativa": "Valor no válido."})
    return Response(servicios.responder(estudiante_habilitado(request), pk, alternativa, str(request.data.get("valor") or "")))


@endpoint(["POST"], EsEstudiante, resumen="Comprobar un paso de la práctica guiada", etiqueta=ETIQUETA)
def paso(request, pk):
    return Response(servicios.responder_paso(estudiante_habilitado(request), pk, str(request.data.get("valor") or "")))


@endpoint(["POST"], EsEstudiante, resumen="Guardar qué creo que hice en mi primer error", etiqueta=ETIQUETA)
def reflexionar(request, pk):
    servicios.reflexionar(estudiante_habilitado(request), pk, str(request.data.get("texto") or ""))
    return Response(status=204)


@endpoint(["POST"], EsEstudiante, resumen="Pedir una pista", etiqueta=ETIQUETA)
def pista(request, pk):
    return Response(servicios.pedir_pista(estudiante_habilitado(request), pk))


# --- Errores --------------------------------------------------------------------------------------------------------

@endpoint(["GET"], EsEstudiante, resumen="Mi memoria de errores y próximos repasos", etiqueta=ETIQUETA)
def errores(request):
    estudiante = estudiante_habilitado(request)
    consulta = estudiante.errores.select_related("desempeno__competencia", "version__pregunta").prefetch_related(
        "version__alternativas", "programados"
    )
    estado = request.query_params.get("estado")
    if estado in ErrorAprendizaje.Estado.values:
        consulta = consulta.filter(estado=estado)
    hoy, filas = timezone.localdate(), []
    for e in consulta[:200]:
        proximo = next((r.fecha for r in e.programados.all() if r.realizado is None), None)
        filas.append({
            "id": e.pk, "desempeno": _desempeno(e.desempeno), "enunciado": e.version.enunciado, "visual": e.version.visual,
            "respuesta_dada": e.respuesta_dada, "solucion": solucion(e.version), "tipo_error": e.tipo_error,
            "tipo_error_texto": e.get_tipo_error_display(), "intentos": e.intentos, "fecha": e.ultima_falla,
            "dificultad": e.version.pregunta.dificultad, "estado": e.estado, "estado_texto": e.get_estado_display(),
            "repasos_correctos": e.repasos_correctos, "proximo_repaso": proximo, "toca_hoy": bool(proximo and proximo <= hoy),
        })
    conteo = {"pendiente": 0, "en_repaso": 0, "superado": 0}
    for valor in estudiante.errores.values_list("estado", flat=True):
        conteo[valor] += 1
    return Response({
        "errores": filas, "conteo": conteo, "repasos_para_superar": parametro("repasos_para_superar"),
        "repasos": [{"desempeno": _desempeno(r["desempeno"]), "cantidad": r["cantidad"]} for r in servicios.repasos_para_hoy(estudiante)],
    })


# --- Logros, perfil, tiempo y laboratorio ---------------------------------------------------------------------------

@endpoint(["GET"], EsEstudiante, resumen="Insignias, misiones, puntos y racha", etiqueta=ETIQUETA)
def logros(request):
    estudiante = request.user.estudiante
    return Response({
        **gamificacion.estado_xp(estudiante), "racha": gamificacion.racha(estudiante), "dias_semana": gamificacion.dias_semana(estudiante),
        "misiones": gamificacion.misiones(estudiante), "insignias": gamificacion.insignias(estudiante, todos()),
        "movimientos": [{"puntos": m.puntos, "motivo": m.motivo, "fecha": m.fecha} for m in estudiante.movimientos_xp.all()[:15]],
    })


@endpoint(["GET", "PATCH"], EsEstudiante, resumen="Mi perfil, avatar y WhatsApp de mi apoderado (se registra una vez)", etiqueta=ETIQUETA)
def perfil(request):
    estudiante = request.user.estudiante
    nivel = gamificacion.estado_xp(estudiante)["nivel"]
    if request.method == "PATCH" and "whatsapp_apoderado" in request.data:
        registrar_whatsapp(estudiante, request.data["whatsapp_apoderado"])
        auditar(request, "apoderado.registrar", f"estudiante #{estudiante.pk}")
    elif request.method == "PATCH":
        avatar = gamificacion.validar_avatar(request.data.get("avatar"), nivel)
        if avatar is None:
            raise ValidationError({"avatar": "Elige piezas que ya hayas desbloqueado."})
        estudiante.avatar = avatar
        estudiante.save(update_fields=["avatar"])
    matricula = estudiante.matricula
    return Response({
        "nombre": str(estudiante), "codigo": request.user.username, "institucion": request.user.institucion.nombre,
        "seccion": str(matricula.seccion) if matricula else None, "registro": request.user.date_joined, "nivel": nivel,
        "avatar": estudiante.avatar or gamificacion.AVATAR_INICIAL, "opciones": gamificacion.AVATAR,
        "whatsapp_apoderado": estudiante.whatsapp_apoderado,
    })


@endpoint(["POST"], EsEstudiante, resumen="Registrar segundos con interacción", etiqueta=ETIQUETA)
def latido(request):
    segundos = request.data.get("segundos")
    if not isinstance(segundos, (int, float)) or isinstance(segundos, bool) or segundos < 0:
        raise ValidationError({"segundos": "Valor no válido."})
    estudiante = request.user.estudiante
    tiempo.registrar(estudiante, segundos, str(request.data.get("contexto", "otro")))
    return Response({"minutos_hoy": round(tiempo.segundos_hoy(estudiante) / 60)})


@endpoint(["GET", "POST"], EsEstudiante, resumen="Retos de laboratorio completados o registrar uno", etiqueta=ETIQUETA)
def laboratorio(request):
    estudiante = estudiante_habilitado(request)
    if request.method == "POST":
        simulador, reto = str(request.data.get("simulador", "")), str(request.data.get("reto", ""))
        desempeno = desempeno_por_codigo(request.data.get("desempeno"))
        if not Leccion.objects.filter(simulador=simulador, unidad__desempeno=desempeno).exists() or not 0 < len(reto) <= 40:
            raise ValidationError("Actividad de laboratorio no reconocida.")
        xp, insignias = servicios.registrar_actividad_laboratorio(estudiante, simulador, reto, desempeno)
        return Response({"xp": xp, "insignias": insignias})
    hechos = {}
    for datos in estudiante.actividades.filter(tipo="laboratorio").values_list("datos", flat=True):
        hechos.setdefault(datos.get("simulador"), set()).add(datos.get("reto"))
    return Response({s: sorted(r) for s, r in hechos.items()})


# --- Juego ----------------------------------------------------------------------------------------------------------

@endpoint(["GET"], EsEstudiante, resumen="Camino de niveles de Crucinúmeros", etiqueta=ETIQUETA)
def camino_juego(request):
    return Response(juego.camino(estudiante_habilitado(request)))


@endpoint(["POST"], EsEstudiante, resumen="Abrir un nivel del juego; con `otro`, cambiar el tablero", etiqueta=ETIQUETA)
def abrir_nivel(request, nivel):
    return Response(juego.abrir(estudiante_habilitado(request), nivel, request.data.get("otro") is True))


@endpoint(["POST"], EsEstudiante, resumen="Pista del juego: coloca un número correcto", etiqueta=ETIQUETA)
def pista_nivel(request, nivel):
    d = request.data
    return Response(juego.pista(estudiante_habilitado(request), nivel, d.get("tablero"), d.get("colocadas"), d.get("casilla")))


@endpoint(["POST"], EsEstudiante, resumen="Comprobar un tablero lleno; si es correcto, supera el nivel", etiqueta=ETIQUETA)
def comprobar_nivel(request, nivel):
    return Response(juego.comprobar(estudiante_habilitado(request), nivel, request.data.get("tablero"), request.data.get("colocadas")))
