"""Flujo de aprendizaje: ruta, prácticas, dominio, memoria de errores y repasos."""
import re
from datetime import timedelta
from math import ceil

from django.db import IntegrityError, transaction
from django.db.models import Q
from django.utils import timezone
from rest_framework.exceptions import ValidationError

from contenidos.models import Desempeno, Leccion, TipoError
from contenidos.numeros import coincide
from contenidos.pasos import dividir, pide
from contenidos.reflexion import error_exacto, reflexion
from contenidos.servicios import calificar, exigir_numero, publica, solucion, texto_de
from nucleo.errores import Conflicto
from nucleo.parametros import todos

from . import alertas, gamificacion, motor
from .models import (
    Actividad, Asignacion, DominioDesempeno, EjercicioPractica, ErrorAprendizaje, IntentoPractica, PasoRuta, Practica,
    ProgresoLeccion, Recomendacion, RepasoProgramado,
)
from .seleccion import con_pasos, elegir, equivalente

PASOS_LECTURA = ["teoria", "cotidianos", "visuales", "ejemplos", "resumen"]
PASOS_LECCION = ["teoria", "cotidianos", "visuales", "ejemplos", "actividad", "guiada", "independiente", "corta", "resumen"]
PASOS_ALTERNATIVA = ["teoria", "visuales", "ejemplos", "guiada", "resumen"]
TIPOS_QUE_DECIDEN = {Practica.Tipo.INDEPENDIENTE, Practica.Tipo.RECUPERACION, Practica.Tipo.CORTA, Practica.Tipo.CLASE}
TIPOS_DE_CLASE = {Practica.Tipo.CLASE, Practica.Tipo.SALIDA}
SIN_AYUDA = {Practica.Tipo.CORTA, Practica.Tipo.SALIDA}  # un intento y sin pistas
REPARTOS = {Practica.Tipo.GUIADA: {1: 3}, Practica.Tipo.CORTA: {1: 1, 2: 3, 3: 1}, Practica.Tipo.RETO: {3: 5}}
# Estimación para orientar, no una medición: 2 minutos por ejercicio, 100 palabras por minuto y 5 minutos de laboratorio.
MINUTOS_EJERCICIO, PALABRAS_MINUTO, MINUTOS_LABORATORIO = 2, 100, 5
MENSAJES_ERROR = [
    "Casi. Revisa la pista e inténtalo otra vez.",
    "Equivocarse también es aprender. Mira la pista y prueba de nuevo.",
    "Todavía no, pero vas a lograrlo. Lee la pista con calma.",
]


# --- Ruta y dominio -------------------------------------------------------------------------------------------------

@transaction.atomic
def aplicar_pretest(estudiante, porcentajes):
    """Registra el nivel inicial por desempeño y crea la ruta. `porcentajes`: {codigo: 0-100}."""
    p = todos()
    desempenos = {d.codigo: d for d in Desempeno.objects.all()}
    for codigo, d in desempenos.items():
        valor = porcentajes.get(codigo)
        dominio, _ = DominioDesempeno.objects.get_or_create(estudiante=estudiante, desempeno=d)
        dominio.inicial = valor
        dominio.dominio = motor.calcular_dominio(_evidencias(estudiante, d, p), valor, dominio.dominio, p)
        dominio.save()
    recalcular_ruta(estudiante, p)


@transaction.atomic
def recalcular_ruta(estudiante, p=None):
    """Ordena los pasos no completados. Los que fijó un docente quedan primero, en su orden."""
    p = p or todos()
    dominios = {d.desempeno.codigo: d for d in estudiante.dominios.select_related("desempeno")}
    pasos = {s.desempeno.codigo: s for s in estudiante.ruta.select_related("desempeno")}
    desempenos = {d.codigo: d for d in Desempeno.objects.all()}
    fijos = [c for c, s in pasos.items() if s.fijado_por_id and s.estado != PasoRuta.Estado.COMPLETADO]
    hechos = [c for c, s in pasos.items() if s.estado == PasoRuta.Estado.COMPLETADO]
    libres = {
        c: (d.orden, dominios[c].dominio if c in dominios else None)
        for c, d in desempenos.items() if c not in fijos and c not in hechos
    }
    secuencia = [(c, pasos[c].motivo) for c in [*hechos, *fijos]] + motor.ordenar_ruta(libres, p)
    for orden, (codigo, motivo) in enumerate(secuencia, 1):
        PasoRuta.objects.update_or_create(
            estudiante=estudiante, desempeno=desempenos[codigo], defaults={"orden": orden, "motivo": motivo}
        )
    primero = next((c for c, _ in secuencia if c not in hechos), None)
    if primero:
        _recomendar(
            estudiante, desempenos[primero],
            motor.Decision("ruta", f"Empieza por {desempenos[primero].nombre_corto}.", dict(secuencia)[primero]),
            {"orden": [c for c, _ in secuencia]},
        )


def _recomendar(estudiante, desempeno, decision, datos):
    estudiante.recomendaciones.filter(vigente=True, desempeno=desempeno).update(vigente=False)
    if decision.accion == "ruta":
        estudiante.recomendaciones.filter(vigente=True, accion="ruta").update(vigente=False)
    return Recomendacion.objects.create(
        estudiante=estudiante, desempeno=desempeno, accion=decision.accion, mensaje=decision.mensaje,
        motivo=decision.motivo, datos=datos,
    )


def _evidencias(estudiante, desempeno, p):
    filas = EjercicioPractica.objects.filter(
        practica__estudiante=estudiante, version__pregunta__desempeno=desempeno, resuelto__isnull=False
    ).exclude(practica__tipo=Practica.Tipo.GUIADA)
    return [
        motor.Evidencia(bool(acerto), pistas > 0, estado != EjercicioPractica.Estado.NO_RESUELTO, dificultad)
        for acerto, pistas, estado, dificultad in filas.order_by("-resuelto", "-id").values_list(
            "acerto_primera", "pistas_usadas", "estado", "version__pregunta__dificultad"
        )[: int(p["ventana_evidencia"])]
    ]


def actualizar_dominio(estudiante, desempeno, p):
    dominio, _ = DominioDesempeno.objects.get_or_create(estudiante=estudiante, desempeno=desempeno)
    evidencias = _evidencias(estudiante, desempeno, p)
    dominio.dominio = motor.calcular_dominio(evidencias, dominio.inicial, dominio.dominio, p)
    dominio.evidencias = EjercicioPractica.objects.filter(
        practica__estudiante=estudiante, version__pregunta__desempeno=desempeno, resuelto__isnull=False
    ).exclude(practica__tipo=Practica.Tipo.GUIADA).count()
    dominio.ultima_actividad = timezone.now()
    return dominio


def _actualizar_paso(estudiante, dominio, p):
    """Completa el paso con dominio y evidencia suficientes; lo reabre si el dominio cae."""
    paso = estudiante.ruta.filter(desempeno=dominio.desempeno).first()
    if not paso:
        return
    logrado = (dominio.dominio or 0) >= p["umbral_logrado"] and dominio.evidencias >= p["evidencia_minima"]
    paso.estado = PasoRuta.Estado.COMPLETADO if logrado else PasoRuta.Estado.EN_CURSO
    paso.save(update_fields=["estado", "actualizado"])
    if not logrado and dominio.desaprobadas_seguidas >= p["desaprobadas_para_alerta"]:
        siguiente = (
            estudiante.ruta.filter(orden__gt=paso.orden).exclude(estado=PasoRuta.Estado.COMPLETADO).order_by("orden").first()
        )
        if siguiente:
            paso.orden, siguiente.orden = siguiente.orden, paso.orden
            paso.motivo = "Lo retomaremos enseguida con otra estrategia, para no frenar tu avance."
            paso.save(update_fields=["orden", "motivo"])
            siguiente.save(update_fields=["orden"])


# --- Prácticas ------------------------------------------------------------------------------------------------------

def _componer(estudiante, desempeno, tipo, dificultad, p, cantidad=None):
    """Lista de (pregunta, error que se repasa o None)."""
    reparto = REPARTOS.get(tipo) or motor.mezcla(dificultad, cantidad or int(p["ejercicios_practica"]))
    seleccion = []
    if tipo == Practica.Tipo.GUIADA:
        seleccion = [(q, None) for q in con_pasos(estudiante, desempeno, 3)]
        reparto = {1: 3 - len(seleccion)}
    if tipo == Practica.Tipo.REPASO:
        hoy = timezone.localdate()
        errores = estudiante.errores.filter(desempeno=desempeno).exclude(estado=ErrorAprendizaje.Estado.SUPERADO)
        vencidos = estudiante.errores.filter(desempeno=desempeno, programados__realizado=None, programados__fecha__lte=hoy)
        for error in (vencidos if vencidos.exists() else errores).select_related("pregunta__desempeno")[:10]:
            otra = equivalente(estudiante, error.pregunta, {q.pk for q, _ in seleccion})
            if otra.pk not in {q.pk for q, _ in seleccion}:
                seleccion.append((otra, error))
        general = estudiante.repasos.filter(desempeno=desempeno, error=None, realizado=None, fecha__lte=hoy).exists()
        reparto = motor.mezcla(dificultad, 5) if general or not seleccion else {}
    for d, n in reparto.items():
        seleccion += [(q, None) for q in elegir(estudiante, desempeno, d, n, {q.pk for q, _ in seleccion})]
    return seleccion


@transaction.atomic
def crear_practica(estudiante, desempeno, tipo, dificultad=None, asignacion=None, cantidad=None):
    """Crea una práctica o devuelve la que quedó abierta, para continuar donde se dejó."""
    abierta = estudiante.practicas.filter(desempeno=desempeno, tipo=tipo, fin=None).first()
    if abierta:
        if asignacion and abierta.asignacion_id is None:
            abierta.asignacion = asignacion
            abierta.save(update_fields=["asignacion"])
        return abierta
    p = todos()
    dominio = estudiante.dominios.filter(desempeno=desempeno).values_list("dominio", flat=True).first()
    fija = {Practica.Tipo.GUIADA: 1, Practica.Tipo.CORTA: 2, Practica.Tipo.RETO: 3}.get(tipo)
    dificultad = fija or dificultad or motor.dificultad_recomendada(dominio, p)
    seleccion = _componer(estudiante, desempeno, tipo, dificultad, p, cantidad)
    if not seleccion:
        raise Conflicto("No hay ejercicios disponibles para este tema. Avisa a tu docente.")
    try:
        with transaction.atomic():
            practica = Practica.objects.create(
                estudiante=estudiante, desempeno=desempeno, tipo=tipo, dificultad=dificultad, asignacion=asignacion
            )
    except IntegrityError:
        return estudiante.practicas.get(desempeno=desempeno, tipo=tipo, fin=None)
    EjercicioPractica.objects.bulk_create(
        EjercicioPractica(practica=practica, version=q.version_actual, orden=i, error=error)
        for i, (q, error) in enumerate(seleccion, 1)
    )
    return practica


def intentos_permitidos(practica):
    return 1 if practica.tipo in SIN_AYUDA else 2


def con_pistas(practica):
    return practica.tipo not in SIN_AYUDA


INTENTOS_PASO = 2


def _pasos(ejercicio):
    """Pasos del procedimiento con valores por calcular: solo en la práctica guiada y si hay al menos dos."""
    if ejercicio.practica.tipo != Practica.Tipo.GUIADA:
        return None
    pasos = dividir(ejercicio.version.procedimiento)
    return pasos if len(pide(pasos)) >= 2 else None


def _terminado(registro):
    return registro["acerto"] or registro["intentos"] >= INTENTOS_PASO


def _pasos_visibles(pasos, registros, cerrado):
    """Hasta el valor que toca calcular: los pasos siguientes mostrarían ese resultado o la respuesta final."""
    ultimo, salida, k = pide(pasos)[-1], [], 0
    for i, paso in enumerate(pasos):
        if "esperado" not in paso:
            if i > ultimo and not cerrado:
                break
            salida.append({"texto": paso["texto"]})
            continue
        r = registros[k] if k < len(registros) else {"intentos": 0, "acerto": False}
        k += 1
        if cerrado or _terminado(r):
            salida.append({"texto": paso["texto"], "acerto": r["acerto"] if r["intentos"] else None})
            continue
        salida.append({"antes": paso["antes"], "despues": paso["despues"], "intentos": r["intentos"]})
        break
    return salida


def ejercicio_para_estudiante(ejercicio):
    """Estado del ejercicio. La solución solo viaja cuando ya está cerrado."""
    intentos = list(ejercicio.intentos.all())
    datos = {
        "id": ejercicio.id,
        "orden": ejercicio.orden,
        "estado": ejercicio.estado,
        "dificultad": ejercicio.version.pregunta.dificultad,
        **publica(ejercicio.version),
        "intentos": [{"alternativa": i.alternativa_id, "valor": i.valor, "es_correcta": i.es_correcta} for i in intentos],
        "pistas_totales": len(ejercicio.version.pistas) if con_pistas(ejercicio.practica) else 0,
        "pistas": ejercicio.version.pistas[: ejercicio.pistas_usadas],
    }
    if ejercicio.practica.tipo == Practica.Tipo.GUIADA:
        datos["pistas"] = ejercicio.version.pistas
    pasos = _pasos(ejercicio)
    if pasos:
        datos["pasos"] = _pasos_visibles(pasos, ejercicio.pasos, ejercicio.estado != EjercicioPractica.Estado.PENDIENTE)
    if ejercicio.estado != EjercicioPractica.Estado.PENDIENTE:
        datos["solucion"] = solucion(ejercicio.version)
    return datos


def _con_unidad(valor, unidad):
    if re.search(r"[^\d\s.,/−-]", valor):  # ya escribió la unidad: «35 %», «S/ 12.50»
        return valor
    return f"S/ {valor}" if unidad == "soles" else f"{valor} {unidad}".strip()


def ejercicio_para_docente(ejercicio):
    """Qué respondió el estudiante, en qué paso falló y qué dijo la revisión de su foto."""
    version, pasos, k = ejercicio.version, [], 0
    for paso in _pasos(ejercicio) or []:
        fila = {"texto": paso["texto"], "pide": "esperado" in paso}
        if fila["pide"]:
            r = ejercicio.pasos[k] if k < len(ejercicio.pasos) else {"intentos": 0, "acerto": False}
            k += 1
            # Los registros anteriores a este dato no guardaron lo que escribió: solo cuántas veces lo intentó.
            fila.update(intentos=r["intentos"], acerto=r["acerto"], respuestas=r.get("respuestas", []))
        pasos.append(fila)
    return {
        "id": ejercicio.pk, "desempeno": ejercicio.practica.desempeno.codigo, "practica": ejercicio.practica.get_tipo_display(),
        "fecha": ejercicio.resuelto or ejercicio.practica.inicio, "enunciado": version.enunciado, "visual": version.visual,
        "estado": ejercicio.estado, "estado_texto": ejercicio.get_estado_display(), "pistas": ejercicio.pistas_usadas,
        "respuestas": [
            {
                "texto": texto_de(i.alternativa) if i.alternativa else _con_unidad(i.valor, version.unidad),
                "visual": i.alternativa.visual if i.alternativa else None,
                "es_correcta": i.es_correcta,
                "tipo_error": i.get_tipo_error_display() if i.tipo_error and i.tipo_error != TipoError.NO_IDENTIFICADO else None,
                "hizo": exacto[0] if (exacto := None if i.es_correcta else error_exacto(version, i.alternativa, i.valor)) else None,
                "reflexion": i.reflexion or None,
            }
            for i in ejercicio.intentos.all()
        ],
        "pasos": pasos,
        "revisiones": [{"texto": m.respuesta, "fecha": m.fecha} for m in ejercicio.revisiones.all()],
        "solucion": solucion(version),
    }


def _bloquear(estudiante, ejercicio_id):
    ejercicio = (
        EjercicioPractica.objects.select_for_update(of=("self",))
        .select_related("practica__desempeno", "version__pregunta__desempeno", "error")
        .filter(practica__estudiante=estudiante, pk=ejercicio_id).first()
    )
    if ejercicio is None:
        raise ValidationError("El ejercicio no existe.")
    if ejercicio.estado != EjercicioPractica.Estado.PENDIENTE:
        raise Conflicto("Este ejercicio ya está resuelto.")
    practica = ejercicio.practica
    if practica.tipo in TIPOS_DE_CLASE and (
        practica.de_clase.filter(clase__pausada=True).exists() or practica.de_salida.filter(clase__pausada=True).exists()
    ):
        raise Conflicto("Tu docente pausó la clase. Espera a que la reanude.")
    return ejercicio


@transaction.atomic
def pedir_pista(estudiante, ejercicio_id):
    ejercicio = _bloquear(estudiante, ejercicio_id)
    if not con_pistas(ejercicio.practica):
        raise Conflicto("Aquí no se usan pistas.")
    ejercicio.pistas_usadas = min(ejercicio.pistas_usadas + 1, len(ejercicio.version.pistas))
    ejercicio.save(update_fields=["pistas_usadas"])
    return ejercicio_para_estudiante(ejercicio)


@transaction.atomic
def responder_paso(estudiante, ejercicio_id, valor=""):
    """Comprueba el valor intermedio que toca. Tras dos intentos se muestra y se pasa al siguiente paso."""
    ejercicio = _bloquear(estudiante, ejercicio_id)
    pasos = _pasos(ejercicio)
    if pasos is None:
        raise Conflicto("Este ejercicio no se resuelve por pasos.")
    esperados = [pasos[i]["esperado"] for i in pide(pasos)]
    registros = ejercicio.pasos
    k = len(registros) - 1 if registros and not _terminado(registros[-1]) else len(registros)
    if k >= len(esperados):
        raise Conflicto("Ya completaste los pasos. Ahora escribe tu respuesta.")
    exigir_numero(None, valor)
    if k == len(registros):
        registros.append({"intentos": 0, "acerto": False, "respuestas": []})
    r = registros[k]
    r["intentos"] += 1
    r.setdefault("respuestas", []).append(str(valor).strip()[:40])
    r["acerto"] = coincide(valor, esperados[k], ejercicio.version.tolerancia)
    ejercicio.save(update_fields=["pasos"])
    sigue = "Con eso ya puedes responder." if k == len(esperados) - 1 else "Sigue con el siguiente paso."
    if r["acerto"]:
        mensaje = f"¡Bien! {sigue}"
    elif _terminado(r):
        mensaje = f"Este era el valor. Revisa cómo se obtiene. {sigue}"
    else:
        mensaje = "Revisa ese cálculo e inténtalo otra vez."
    return {"correcta": r["acerto"], "mensaje": mensaje, "ejercicio": ejercicio_para_estudiante(ejercicio)}


@transaction.atomic
def responder(estudiante, ejercicio_id, alternativa=None, valor=""):
    ejercicio = _bloquear(estudiante, ejercicio_id)
    exigir_numero(ejercicio.version, valor)
    nota = calificar(ejercicio.version, alternativa, valor)
    numero = ejercicio.intentos.count() + 1
    IntentoPractica.objects.create(
        ejercicio=ejercicio, numero=numero, alternativa=nota.alternativa, valor=nota.valor,
        es_correcta=nota.correcta, tipo_error=nota.tipo_error,
    )
    if numero == 1:
        ejercicio.acerto_primera = nota.correcta
    if nota.correcta:
        autonomo = numero == 1 and ejercicio.pistas_usadas == 0
        ejercicio.estado = EjercicioPractica.Estado.PRIMER_INTENTO if autonomo else EjercicioPractica.Estado.CON_AYUDA
        mensaje = "¡Correcto!" if numero == 1 else "¡Bien! Corregiste tu respuesta."
    else:
        _registrar_error(ejercicio, nota)
        if numero >= intentos_permitidos(ejercicio.practica):
            ejercicio.estado = EjercicioPractica.Estado.NO_RESUELTO
            mensaje = "Veamos juntos el procedimiento. Más adelante tendrás un ejercicio parecido."
        else:
            mensaje = MENSAJES_ERROR[ejercicio.pk % len(MENSAJES_ERROR)]
            ejercicio.pistas_usadas = max(1, ejercicio.pistas_usadas) if ejercicio.version.pistas else 0
    cerrado = ejercicio.estado != EjercicioPractica.Estado.PENDIENTE
    if cerrado:
        ejercicio.resuelto = timezone.now()
    ejercicio.save()
    respuesta = {"correcta": nota.correcta, "mensaje": mensaje, "xp": 0, "practica": None}
    if not nota.correcta and nota.tipo_error != "no_identificado":
        respuesta["posible_error"] = IntentoPractica(tipo_error=nota.tipo_error).get_tipo_error_display()
    if not nota.correcta and numero == 1:
        respuesta["reflexion"] = reflexion(ejercicio.version, nota.alternativa, nota.valor, nota.tipo_error)
    if cerrado:
        p = todos()
        dominio = estudiante.dominios.filter(desempeno=ejercicio.practica.desempeno).values_list("dominio", flat=True).first()
        respuesta["xp"] = gamificacion.xp_por_ejercicio(ejercicio, dominio, p)
        if ejercicio.error:
            _avanzar_repaso_de_error(ejercicio.error, ejercicio.acerto_primera, p)
        if not ejercicio.practica.ejercicios.filter(estado=EjercicioPractica.Estado.PENDIENTE).exists():
            respuesta["practica"] = _finalizar(ejercicio.practica, p)
    respuesta["ejercicio"] = ejercicio_para_estudiante(ejercicio)
    return respuesta


@transaction.atomic
def reflexionar(estudiante, ejercicio_id, texto):
    """Guarda qué cree que hizo en su primer error. Una sola vez y solo entre las opciones ofrecidas."""
    intento = IntentoPractica.objects.select_related("ejercicio__version__pregunta", "alternativa").filter(
        ejercicio=ejercicio_id, ejercicio__practica__estudiante=estudiante, numero=1, es_correcta=False
    ).first()
    if intento is None:
        raise ValidationError("No hay un error que revisar en este ejercicio.")
    if texto not in reflexion(intento.ejercicio.version, intento.alternativa, intento.valor, intento.tipo_error)["opciones"]:
        raise ValidationError({"texto": "Elige una de las opciones."})
    if not intento.reflexion:
        intento.reflexion = texto
        intento.save(update_fields=["reflexion"])


def cerrar_incompleta(practica):
    """Al terminar la clase: cuenta lo que respondió y descarta lo que no llegó a ver, sin tomarlo como error."""
    pendientes = practica.ejercicios.filter(estado=EjercicioPractica.Estado.PENDIENTE)
    if not practica.ejercicios.filter(intentos__isnull=False).exists():
        practica.delete()
        return
    pendientes.filter(intentos__isnull=True).delete()
    pendientes.update(estado=EjercicioPractica.Estado.NO_RESUELTO, resuelto=timezone.now())
    _finalizar(practica, todos())


def _finalizar(practica, p):
    """Cierra la práctica, actualiza el dominio y guarda la decisión del motor con su motivo."""
    estudiante, desempeno = practica.estudiante, practica.desempeno
    ejercicios = list(practica.ejercicios.all())
    aciertos = sum(1 for e in ejercicios if e.acerto_primera)
    practica.fin = timezone.now()
    practica.porcentaje = round(100 * aciertos / len(ejercicios), 2)
    practica.save(update_fields=["fin", "porcentaje"])
    antes = estudiante.dominios.filter(desempeno=desempeno).values_list("dominio", flat=True).first()
    dominio = actualizar_dominio(estudiante, desempeno, p)
    decision = None
    if practica.tipo in TIPOS_QUE_DECIDEN:
        desaprobo = practica.porcentaje <= p["regla_refuerzo_hasta"]
        dominio.desaprobadas_seguidas = dominio.desaprobadas_seguidas + 1 if desaprobo else 0
        decision = motor.decidir(practica.porcentaje, dominio.desaprobadas_seguidas, p)
    dominio.save()
    if decision:
        _recomendar(estudiante, desempeno, decision, {
            "practica": practica.id, "aciertos": aciertos, "total": len(ejercicios), "dominio_anterior": antes,
            "dominio": dominio.dominio, "evidencias": dominio.evidencias, "desaprobadas_seguidas": dominio.desaprobadas_seguidas,
        })
        if decision.accion in ("avanzar", "reto"):
            _programar_repaso_general(estudiante, desempeno, 0, p)
    if practica.tipo == Practica.Tipo.REPASO:
        _avanzar_repaso_general(practica, ejercicios, p)
    _actualizar_paso(estudiante, dominio, p)
    _marcar_practica_en_leccion(practica)
    _completar_asignacion(practica)
    Actividad.objects.create(
        estudiante=estudiante, tipo=Actividad.Tipo.PRACTICA, desempeno=desempeno,
        descripcion=f"{practica.get_tipo_display()} de {desempeno.codigo}: {aciertos} de {len(ejercicios)}",
        datos={"practica": practica.id, "porcentaje": practica.porcentaje},
    )
    alertas.por_practica(estudiante, dominio, p)
    insignias = gamificacion.actualizar(estudiante, p)
    return {
        "id": practica.id, "aciertos": aciertos, "total": len(ejercicios), "porcentaje": practica.porcentaje,
        "con_ayuda": sum(1 for e in ejercicios if e.estado == EjercicioPractica.Estado.CON_AYUDA),
        "dominio_anterior": antes, "dominio": dominio.dominio, "nivel": motor.nivel(dominio.dominio, p),
        "evidencia_suficiente": dominio.evidencias >= p["evidencia_minima"],
        "decision": decision and {"accion": decision.accion, "mensaje": decision.mensaje, "motivo": decision.motivo},
        "insignias": insignias,
    }


def _completar_asignacion(practica):
    ahora = timezone.now()
    if practica.asignacion_id:
        practica.estudiante.asignaciones.filter(pk=practica.asignacion_id, completada=None).update(completada=ahora)


# --- Memoria de errores y repetición espaciada ----------------------------------------------------------------------

def _registrar_error(ejercicio, nota):
    """Guarda el error. Si el ejercicio repasa un error previo, actualiza ese en lugar de crear otro."""
    estudiante, ahora = ejercicio.practica.estudiante, timezone.now()
    error = ejercicio.error
    if error is None:
        pregunta = ejercicio.version.pregunta
        error, creado = ErrorAprendizaje.objects.get_or_create(
            estudiante=estudiante, pregunta=pregunta,
            defaults={
                "desempeno": pregunta.desempeno, "version": ejercicio.version, "respuesta_dada": nota.texto,
                "tipo_error": nota.tipo_error, "ultima_falla": ahora,
            },
        )
        if not creado:
            error.version, error.respuesta_dada = ejercicio.version, nota.texto
    else:
        creado = False
    if not creado:
        error.intentos += 1
        error.ultima_falla = ahora
        error.estado, error.repasos_correctos, error.superado = ErrorAprendizaje.Estado.PENDIENTE, 0, None
        if nota.tipo_error != "no_identificado":
            error.tipo_error = nota.tipo_error
        error.save()
    _programar_repaso_error(error, 0, todos())


def _fecha_repaso(etapa, p):
    return timezone.localdate() + timedelta(days=int(p["dias_repaso"][etapa]))


def _programar_repaso_error(error, etapa, p):
    RepasoProgramado.objects.update_or_create(
        error=error, realizado=None,
        defaults={"estudiante_id": error.estudiante_id, "desempeno_id": error.desempeno_id, "etapa": etapa, "fecha": _fecha_repaso(etapa, p)},
    )


def _avanzar_repaso_de_error(error, acerto, p):
    """Un acierto solo cuenta si el repaso ya tocaba: así los aciertos ocurren en días distintos."""
    repaso = error.programados.filter(realizado=None).first()
    if not acerto or repaso is None or repaso.fecha > timezone.localdate():
        return  # el fallo ya reinició el ciclo en `_registrar_error`
    repaso.realizado = timezone.now()
    repaso.save(update_fields=["realizado"])
    error.repasos_correctos += 1
    error.estado = ErrorAprendizaje.Estado.EN_REPASO
    if error.repasos_correctos >= p["repasos_para_superar"]:
        error.estado = ErrorAprendizaje.Estado.SUPERADO
        error.superado = error.superado or timezone.now()
    error.save()
    if repaso.etapa + 1 < len(p["dias_repaso"]):
        _programar_repaso_error(error, repaso.etapa + 1, p)


def _programar_repaso_general(estudiante, desempeno, etapa, p):
    RepasoProgramado.objects.update_or_create(
        estudiante=estudiante, desempeno=desempeno, error=None, realizado=None,
        defaults={"etapa": etapa, "fecha": _fecha_repaso(etapa, p)},
    )


def _avanzar_repaso_general(practica, ejercicios, p):
    repaso = practica.estudiante.repasos.filter(
        desempeno=practica.desempeno, error=None, realizado=None, fecha__lte=timezone.localdate()
    ).first()
    propios = [e for e in ejercicios if e.error_id is None]
    if not repaso or not propios:
        return
    repaso.realizado = timezone.now()
    repaso.save(update_fields=["realizado"])
    correcto = 100 * sum(1 for e in propios if e.acerto_primera) / len(propios) > p["regla_practica_hasta"]
    etapa = repaso.etapa + 1 if correcto else 0
    if etapa < len(p["dias_repaso"]):
        _programar_repaso_general(practica.estudiante, practica.desempeno, etapa, p)


def repasos_para_hoy(estudiante):
    """Desempeños con repasos vencidos y cuántos tiene cada uno."""
    conteo = {}
    for r in estudiante.repasos.filter(realizado=None, fecha__lte=timezone.localdate()).select_related("desempeno"):
        fila = conteo.setdefault(r.desempeno.codigo, {"desempeno": r.desempeno, "cantidad": 0})
        fila["cantidad"] += 1
    return list(conteo.values())


# --- Lecciones ------------------------------------------------------------------------------------------------------

def pasos_de(leccion):
    return PASOS_ALTERNATIVA if leccion.es_alternativa else PASOS_LECCION


def minutos_leccion(leccion, hechos, p):
    """Minutos que faltan en la lección, de 5 en 5. Cuenta solo los pasos sin hacer; 0 si está completa."""
    ejemplos = [t for e in leccion.ejemplos.all() for t in (e.enunciado, *e.pasos, e.respuesta)]
    textos = {
        "teoria": [leccion.explicacion], "cotidianos": [leccion.ejemplos_cotidianos], "ejemplos": ejemplos,
        "visuales": [v.get("texto", "") for v in leccion.visuales], "resumen": [leccion.resumen, leccion.repaso],
    }
    ejercicios = {
        "guiada": sum(REPARTOS[Practica.Tipo.GUIADA].values()), "corta": sum(REPARTOS[Practica.Tipo.CORTA].values()),
        "independiente": int(p["ejercicios_practica"]),
    }
    minutos = 0
    for paso in set(pasos_de(leccion)) - set(hechos):
        palabras = sum(len(t.split()) for t in textos.get(paso, ()))
        minutos += palabras / PALABRAS_MINUTO + MINUTOS_EJERCICIO * ejercicios.get(paso, 0) + MINUTOS_LABORATORIO * (paso == "actividad")
    return 5 * ceil(minutos / 5)


def lugar_leccion(leccion):
    """Lugar de su tema entre las lecciones publicadas de la competencia: {orden, total}. Vacío si la principal no está publicada."""
    desempeno = leccion.unidad.desempeno
    temas = list(Leccion.objects.filter(
        es_alternativa=False, publicada=True, unidad__desempeno__competencia=desempeno.competencia_id
    ).values_list("unidad__desempeno", flat=True))
    return {"orden": temas.index(desempeno.pk) + 1, "total": len(temas)} if desempeno.pk in temas else None


@transaction.atomic
def marcar_paso(estudiante, leccion, paso):
    pasos = pasos_de(leccion)
    if paso not in pasos:
        return None
    progreso, _ = ProgresoLeccion.objects.select_for_update().get_or_create(estudiante=estudiante, leccion=leccion)
    if paso in progreso.pasos:
        return progreso
    if not progreso.pasos:
        Actividad.objects.create(
            estudiante=estudiante, tipo=Actividad.Tipo.LECCION, desempeno=leccion.unidad.desempeno, descripcion=f"Comenzó «{leccion.titulo}»"
        )
        estudiante.ruta.filter(desempeno=leccion.unidad.desempeno, estado=PasoRuta.Estado.PENDIENTE).update(estado=PasoRuta.Estado.EN_CURSO)
    progreso.pasos = [x for x in pasos if x in progreso.pasos or x == paso]
    progreso.porcentaje = round(100 * len(progreso.pasos) / len(pasos))
    if len(progreso.pasos) == len(pasos):
        progreso.completada = timezone.now()
        Actividad.objects.create(
            estudiante=estudiante, tipo=Actividad.Tipo.LECCION, desempeno=leccion.unidad.desempeno, descripcion=f"Completó «{leccion.titulo}»"
        )
        gamificacion.otorgar(estudiante, 40, "Lección completada", f"leccion:{leccion.pk}")
        estudiante.asignaciones.filter(
            asignacion__tipo=Asignacion.Tipo.LECCION, asignacion__desempeno=leccion.unidad.desempeno, completada=None
        ).update(completada=progreso.completada)
    progreso.save()
    if progreso.completada:
        gamificacion.actualizar(estudiante)
    return progreso


def _marcar_practica_en_leccion(practica):
    """Las prácticas completan su paso desde el servidor, en la lección principal y en la alternativa."""
    paso = {Practica.Tipo.RECUPERACION: "independiente", Practica.Tipo.CLASE: "independiente", Practica.Tipo.RETO: "independiente"}.get(practica.tipo, practica.tipo)
    for leccion in lecciones_visibles(practica.estudiante).filter(unidad__desempeno=practica.desempeno):
        marcar_paso(practica.estudiante, leccion, paso)


def registrar_actividad_laboratorio(estudiante, simulador, reto, desempeno):
    """Actividad guiada completada en un simulador. Premia una vez por reto."""
    xp = gamificacion.otorgar(estudiante, 10, "Actividad de laboratorio", f"lab:{simulador}:{reto}"[:80])
    if xp or not estudiante.actividades.filter(tipo=Actividad.Tipo.LABORATORIO, datos__simulador=simulador, datos__reto=reto).exists():
        Actividad.objects.create(
            estudiante=estudiante, tipo=Actividad.Tipo.LABORATORIO, desempeno=desempeno,
            descripcion=f"Laboratorio «{simulador}»: {reto}"[:200], datos={"simulador": simulador, "reto": reto},
        )
    for leccion in Leccion.objects.filter(unidad__desempeno=desempeno, simulador=simulador).select_related("unidad__desempeno"):
        marcar_paso(estudiante, leccion, "actividad")
    return xp, gamificacion.actualizar(estudiante)


# --- Avance ---------------------------------------------------------------------------------------------------------

def avance(dominio, evidencias, leccion_pct, p):
    """Avance de un desempeño: 30 % lección y 70 % dominio demostrado en práctica respecto del nivel Logrado."""
    practica = min(1, (dominio or 0) / p["umbral_logrado"]) * min(1, evidencias / p["evidencia_minima"]) if evidencias else 0
    return round(0.3 * (leccion_pct or 0) + 70 * practica, 1)


def avance_por_desempeno(estudiante, p):
    lecciones = dict(
        estudiante.lecciones.filter(leccion__es_alternativa=False).values_list("leccion__unidad__desempeno__codigo", "porcentaje")
    )
    dominios = {d.desempeno.codigo: d for d in estudiante.dominios.select_related("desempeno")}
    salida = {}
    for d in Desempeno.objects.all():
        x = dominios.get(d.codigo)
        salida[d.codigo] = avance(x and x.dominio, x.evidencias if x else 0, lecciones.get(d.codigo), p)
    return salida


def lecciones_visibles(estudiante):
    return Leccion.objects.filter(publicada=True).exclude(Q(es_alternativa=True) & ~Q(
        unidad__desempeno__in=Recomendacion.objects.filter(estudiante=estudiante, accion__in=["alternativa", "refuerzo"]).values("desempeno")
    )).select_related("unidad__desempeno__competencia")
