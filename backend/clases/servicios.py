"""Clase en vivo: iniciar, seguir, calificar de 0 a 20 y cerrar.

En la clase individual cada estudiante hace una práctica normal, que cuenta para su dominio. En la de equipos las respuestas
son del equipo: dan nota y puntos, pero no cambian el dominio ni la ruta de nadie.
"""
from collections import Counter, defaultdict
from datetime import timedelta

from django.db import IntegrityError, transaction
from django.db.models import Avg, Prefetch
from django.utils import timezone
from rest_framework.exceptions import PermissionDenied, ValidationError

from aprendizaje import gamificacion
from aprendizaje.models import Actividad, EjercicioPractica, IntentoPractica, PasoRuta, Practica
from aprendizaje.motor import mezcla
from aprendizaje.seleccion import elegir
from aprendizaje.servicios import cerrar_incompleta, crear_practica
from contenidos.reflexion import error_exacto, reflexion
from contenidos.servicios import calificar, exigir_numero, publica, solucion, texto_de
from cuentas.models import Estudiante
from evaluaciones.servicios import diagnostico_pendiente, intento_en_curso
from nucleo.errores import Conflicto

from .models import ClaseVivo, EjercicioEquipo, EquipoClase, IntentoEquipo, ParticipanteClase

Estado = EjercicioEquipo.Estado
EJERCICIOS_SALIDA, INTENTOS_EQUIPO, XP_EQUIPO = 3, 2, 20
CANTIDADES, INTEGRANTES = range(3, 11), range(2, 7)
# shortcut: una clase olvidada se cierra al consultarla pasadas estas horas; con jornadas más largas, volverlo parámetro.
HORAS_MAXIMAS = 6
MINUTOS_DETENIDO = 5


# --- Preparar e iniciar ---------------------------------------------------------------------------------------------

def inscritos(seccion):
    return Estudiante.objects.filter(
        matriculas__activa=True, matriculas__seccion=seccion, usuario__is_active=True
    ).select_related("usuario").distinct().order_by("usuario__last_name", "usuario__first_name")


def preparar(seccion):
    """Lista del salón, el tema que toca a la mayoría y los equipos de la última vez."""
    estudiantes = list(inscritos(seccion).annotate(promedio=Avg("dominios__dominio")))
    siguiente = {}
    pasos = PasoRuta.objects.filter(estudiante__in=estudiantes).exclude(estado=PasoRuta.Estado.COMPLETADO)
    for estudiante, codigo in pasos.order_by("estudiante", "orden").values_list("estudiante", "desempeno__codigo"):
        siguiente.setdefault(estudiante, codigo)
    tema = Counter(siguiente.values()).most_common(1)
    anterior = seccion.clases.filter(modo=ClaseVivo.Modo.EQUIPOS).first()
    equipos = defaultdict(list)
    if anterior:
        for p in anterior.participantes.exclude(equipo=None).select_related("equipo"):
            equipos[p.equipo.numero].append(p.estudiante_id)
    abierta = clase_abierta(seccion)
    return {
        "abierta": abierta and abierta.pk,
        "tema": tema[0][0] if tema else None, "tema_estudiantes": tema[0][1] if tema else 0,
        "equipos_anteriores": [equipos[n] for n in sorted(equipos)],
        "estudiantes": [{"id": e.pk, "nombre": str(e), "dominio": e.promedio, "diagnostico": not diagnostico_pendiente(e)} for e in estudiantes],
    }


def clase_abierta(seccion):
    clase = ClaseVivo.objects.filter(seccion=seccion, fin=None).first()
    if clase and clase.inicio < timezone.now() - timedelta(hours=HORAS_MAXIMAS):
        try:
            cerrar(clase)
        except Conflicto:  # otra consulta la cerró en este mismo momento
            pass
        return None
    return clase


@transaction.atomic
def iniciar(docente, seccion, desempeno, modo, dificultad, cantidad, ausentes=(), equipos=()):
    if clase_abierta(seccion):
        raise Conflicto("Esta sección ya tiene una clase en vivo. Ciérrala antes de empezar otra.")
    del_salon = {e.pk: e for e in inscritos(seccion)}
    if set(ausentes) - set(del_salon):
        raise ValidationError({"ausentes": "Hay estudiantes que no son de esta sección."})
    presentes = set(del_salon) - set(ausentes)
    if not presentes:
        raise ValidationError({"ausentes": "Marca al menos a un estudiante presente."})
    en_equipo = [e for equipo in equipos for e in equipo]
    if modo == ClaseVivo.Modo.EQUIPOS:
        if len(en_equipo) != len(set(en_equipo)) or set(en_equipo) != presentes:
            raise ValidationError({"equipos": "Cada estudiante presente debe estar en un solo equipo."})
        if any(len(e) not in INTEGRANTES for e in equipos):
            raise ValidationError({"equipos": f"Cada equipo lleva de {INTEGRANTES[0]} a {INTEGRANTES[-1]} integrantes."})
    try:
        with transaction.atomic():
            clase = ClaseVivo.objects.create(
                docente=docente, seccion=seccion, desempeno=desempeno, modo=modo, dificultad=dificultad, cantidad=cantidad
            )
    except IntegrityError:
        raise Conflicto("Esta sección ya tiene una clase en vivo.") from None
    equipo_de = {}
    if modo == ClaseVivo.Modo.EQUIPOS:
        for numero, integrantes in enumerate(equipos, 1):
            equipo = EquipoClase.objects.create(clase=clase, numero=numero)
            equipo_de.update(dict.fromkeys(integrantes, equipo))
            _dar_ejercicios(equipo, del_salon[integrantes[0]], clase)
    ParticipanteClase.objects.bulk_create(
        ParticipanteClase(clase=clase, estudiante=e, presente=pk in presentes, equipo=equipo_de.get(pk)) for pk, e in del_salon.items()
    )
    return clase


def _dar_ejercicios(equipo, estudiante, clase):
    preguntas = []
    for dificultad, n in mezcla(clase.dificultad, clase.cantidad).items():
        preguntas += elegir(estudiante, clase.desempeno, dificultad, n, {q.pk for q in preguntas})
    if not preguntas:
        raise Conflicto("No hay ejercicios disponibles para este desempeño.")
    EjercicioEquipo.objects.bulk_create(
        EjercicioEquipo(equipo=equipo, version=q.version_actual, orden=i) for i, q in enumerate(preguntas, 1)
    )


# --- Seguimiento del docente ----------------------------------------------------------------------------------------

def _marcador(ejercicios):
    """Vale para una práctica y para un equipo: ambos guardan `estado` e `intentos`. Usa lo precargado."""
    if not ejercicios:
        return None
    intentos = {e.pk: list(e.intentos.all()) for e in ejercicios}
    hechos = [e for e in ejercicios if e.estado != Estado.PENDIENTE]
    todos = sorted((i for lista in intentos.values() for i in lista), key=lambda i: i.fecha)
    seguidos = 0
    for i in reversed(todos):
        if i.es_correcta:
            break
        seguidos += 1
    aciertos = sum(bool(lista and lista[0].es_correcta) for lista in intentos.values())
    actual = next((e for e in ejercicios if e.estado == Estado.PENDIENTE), None)
    return {
        "hechos": len(hechos), "total": len(ejercicios), "aciertos": aciertos,
        "errores": sum(not i.es_correcta for i in todos), "seguidos": seguidos,
        "actual": actual and actual.orden, "ultima": todos[-1].fecha if todos else None,
        "estados": [e.estado for e in ejercicios],
        "nota": round(20 * aciertos / len(ejercicios), 1) if todos else None,
    }


def _con_ejercicios(clase):
    """Participantes y equipos con todo precargado: la pantalla del docente se consulta cada pocos segundos."""
    practica = Prefetch("ejercicios", EjercicioPractica.objects.prefetch_related("intentos"))
    participantes = list(
        clase.participantes.select_related("estudiante__usuario", "equipo")
        .prefetch_related(Prefetch("practica", Practica.objects.prefetch_related(practica)), Prefetch("salida", Practica.objects.prefetch_related(practica)))
    )
    equipos = list(clase.equipos.prefetch_related(Prefetch("ejercicios", EjercicioEquipo.objects.prefetch_related("intentos"))))
    return participantes, equipos


def _de_practica(practica):
    return _marcador(list(practica.ejercicios.all())) if practica else None


def _atencion(clase, marcador, ayuda):
    """Por qué conviene acercarse; vacío si todo va bien."""
    if ayuda:
        return "ayuda"
    if clase.fin or clase.pausada or (marcador and marcador["hechos"] == marcador["total"]):
        return None
    if marcador and marcador["seguidos"] >= 2:
        return "fallos"
    desde = (marcador and marcador["ultima"]) or clase.inicio
    return "detenido" if desde < timezone.now() - timedelta(minutes=MINUTOS_DETENIDO) else None


def _participante(p, calculada):
    return {
        "id": p.estudiante_id, "nombre": str(p.estudiante), "presente": p.presente, "equipo": p.equipo and p.equipo.numero,
        "ayuda": p.ayuda, "nota_docente": p.nota_docente, "nota": (calculada if p.nota_docente is None else p.nota_docente) if p.presente else None,
    }


def estado(clase):
    """Lo que ve el docente. Con la clase abierta la nota se calcula al momento; cerrada, es la guardada."""
    participantes, equipos = _con_ejercicios(clase)
    de_equipo = {e.pk: _marcador(list(e.ejercicios.all())) for e in equipos}
    tarjetas, individuales = [], clase.modo == ClaseVivo.Modo.INDIVIDUAL
    filas = []
    for p in participantes:
        marcador = _de_practica(p.practica) if individuales else de_equipo.get(p.equipo_id)
        fila = _participante(p, p.nota if clase.fin else marcador and marcador["nota"])
        salida = _de_practica(p.salida)
        filas.append({**fila, "salida": salida and {c: salida[c] for c in ("hechos", "total", "aciertos")}})
        if individuales and p.presente:
            tarjetas.append({"id": p.estudiante_id, "titulo": fila["nombre"], "integrantes": [], "marcador": marcador, "atencion": _atencion(clase, marcador, p.ayuda)})
    for e in equipos:
        suyos = [f for f in filas if f["equipo"] == e.numero and f["presente"]]
        marcador = de_equipo[e.pk]
        tarjetas.append({
            "id": e.numero, "titulo": f"Equipo {e.numero}", "integrantes": [f["nombre"] for f in suyos], "marcador": marcador,
            "atencion": _atencion(clase, marcador, any(f["ayuda"] for f in suyos)) if suyos else None,
        })
    return {**resumen(clase), "pausada": clase.pausada, "con_salida": clase.con_salida, "tarjetas": tarjetas, "participantes": filas}


def resumen(clase):
    return {
        "id": clase.pk, "seccion": clase.seccion_id, "seccion_texto": str(clase.seccion), "modo": clase.modo,
        "modo_texto": clase.get_modo_display(), "desempeno": clase.desempeno.codigo, "desempeno_nombre": clase.desempeno.nombre_corto,
        "dificultad": clase.dificultad, "cantidad": clase.cantidad, "inicio": clase.inicio, "fin": clase.fin,
        "docente": str(clase.docente) if clase.docente else None,
    }


def errores_de(clase, limite=3):
    """«El error de hoy»: los más repetidos, sin decir de quién son. Agrupa por el error exacto y, si no se sabe, por la respuesta."""
    con = ("ejercicio__version__pregunta", "alternativa")
    practicas = clase.participantes.values("practica")
    fallidos = [
        *IntentoPractica.objects.filter(ejercicio__practica__in=practicas, es_correcta=False).select_related(*con),
        *IntentoEquipo.objects.filter(ejercicio__equipo__clase=clase, es_correcta=False).select_related(*con),
    ]
    grupos = defaultdict(list)
    for i in fallidos:
        version = i.ejercicio.version
        exacto = error_exacto(version, i.alternativa, i.valor)
        respuesta = texto_de(i.alternativa) if i.alternativa else f"{i.valor} {version.unidad}".strip()
        grupos[exacto or (version.pk, respuesta)].append((i, exacto, respuesta))
    salida = []
    for casos in sorted(grupos.values(), key=len, reverse=True)[:limite]:
        intento, exacto, respuesta = casos[0]
        version = intento.ejercicio.version
        salida.append({
            "veces": len(casos), **publica(version), "respuesta": respuesta,
            "respuesta_visual": intento.alternativa.visual if intento.alternativa else None,
            "hizo": exacto[0] if exacto else None, "pregunta": exacto[1] if exacto else None, "solucion": solucion(version),
        })
    return salida


# --- Cambios del docente --------------------------------------------------------------------------------------------

def _abierta(pk):
    """Bloquea la clase: cerrar y responder no se cruzan."""
    clase = ClaseVivo.objects.select_for_update(of=("self",)).select_related("desempeno", "seccion").get(pk=pk)
    if clase.fin:
        raise Conflicto("Esta clase ya terminó.")
    return clase


@transaction.atomic
def cambiar(clase, pausada=None, con_salida=None):
    clase = _abierta(clase.pk)
    if pausada is not None:
        clase.pausada = pausada
    if con_salida is not None:
        clase.con_salida = con_salida
    clase.save(update_fields=["pausada", "con_salida"])
    return clase


@transaction.atomic
def cambiar_participante(clase, estudiante_id, datos):
    """`datos`: presente, ayuda, nota (vacía vuelve a la calculada) y equipo. La asistencia y la nota se corrigen también después."""
    clase = ClaseVivo.objects.select_for_update().get(pk=clase.pk)
    p = clase.participantes.select_for_update(of=("self",)).filter(estudiante=estudiante_id).first()
    if p is None:
        raise ValidationError("Ese estudiante no está en la clase.")
    if "presente" in datos:
        p.presente = datos["presente"]
        if not p.presente:
            p.ayuda, p.nota_docente = False, None
        elif clase.fin and p.nota is None and p.equipo:
            p.nota = (_marcador(list(p.equipo.ejercicios.prefetch_related("intentos"))) or {}).get("nota")
    if "ayuda" in datos:
        p.ayuda = datos["ayuda"]
        if p.equipo_id and not p.ayuda:
            clase.participantes.filter(equipo=p.equipo_id).update(ayuda=False)
    if "nota" in datos:
        if not p.presente:
            raise ValidationError({"nota": "Quien no asistió queda sin nota. Márcalo presente para calificarlo."})
        p.nota_docente = datos["nota"]
    if datos.get("equipo") is not None:
        if clase.fin:
            raise Conflicto("Esta clase ya terminó.")
        p.equipo = clase.equipos.filter(numero=datos["equipo"]).first()
        if p.equipo is None:
            raise ValidationError({"equipo": "Ese equipo no existe."})
    p.save()
    return p


@transaction.atomic
def cerrar(clase):
    clase = _abierta(clase.pk)
    participantes, equipos = _con_ejercicios(clase)
    de_equipo = {e.pk: _marcador(list(e.ejercicios.all())) for e in equipos}
    clase.fin, clase.pausada, clase.con_salida = timezone.now(), False, False
    clase.save(update_fields=["fin", "pausada", "con_salida"])
    for p in participantes:
        marcador = _de_practica(p.practica) if clase.modo == ClaseVivo.Modo.INDIVIDUAL else de_equipo.get(p.equipo_id)
        p.nota, p.ayuda = marcador["nota"] if marcador and p.presente else None, False
        p.save(update_fields=["nota", "ayuda"])
        for practica in (p.practica, p.salida):
            if practica and not practica.fin:
                cerrar_incompleta(Practica.objects.get(pk=practica.pk))
        if p.presente and clase.modo == ClaseVivo.Modo.EQUIPOS and p.nota is not None:
            gamificacion.otorgar(p.estudiante, XP_EQUIPO, "Trabajo en equipo", f"clase:{clase.pk}")
            Actividad.objects.create(
                estudiante=p.estudiante, tipo=Actividad.Tipo.PRACTICA, desempeno=clase.desempeno, datos={"clase": clase.pk},
                descripcion=f"Clase en equipo de {clase.desempeno.codigo}: {marcador['aciertos']} de {marcador['total']}",
            )
    return clase


# --- Estudiante -----------------------------------------------------------------------------------------------------

def participacion(estudiante):
    """Su lugar en la clase abierta de su sección, o nada. Durante un examen no se le avisa."""
    matricula = estudiante.matriculas.filter(activa=True).select_related("seccion").first()
    clase = matricula and clase_abierta(matricula.seccion)
    if not clase or intento_en_curso(estudiante):
        return None
    return clase.participantes.filter(estudiante=estudiante).select_related(
        "clase__desempeno__competencia", "clase__docente", "clase__seccion", "equipo", "practica", "salida"
    ).first()


def _nombre(p):
    return p.estudiante.usuario.first_name


def _ejercicio(e):
    """La solución solo viaja cuando ya está cerrado; la pista, después del primer error."""
    intentos = list(e.intentos.all())
    datos = {
        "id": e.pk, "orden": e.orden, "estado": e.estado, "dificultad": e.version.pregunta.dificultad, **publica(e.version),
        "intentos": [{"alternativa": i.alternativa_id, "valor": i.valor, "es_correcta": i.es_correcta} for i in intentos],
        "pistas_totales": 0, "pistas": e.version.pistas[:1] if intentos and e.estado == Estado.PENDIENTE else [],
    }
    if e.estado != Estado.PENDIENTE:
        datos["solucion"] = solucion(e.version)
    return datos


def para_estudiante(p):
    clase, d = p.clase, p.clase.desempeno
    datos = {
        "id": clase.pk, "modo": clase.modo, "docente": str(clase.docente) if clase.docente else None, "pausada": clase.pausada,
        "presente": p.presente, "ayuda": p.ayuda, "diagnostico_pendiente": diagnostico_pendiente(p.estudiante),
        "desempeno": {"codigo": d.codigo, "nombre": d.nombre_corto, "competencia": d.competencia.codigo},
        "salida": clase.con_salida and not (p.salida and p.salida.fin), "practica": p.practica_id,
        "practica_terminada": bool(p.practica and p.practica.fin), "equipo": None,
    }
    if p.equipo and p.presente and not datos["diagnostico_pendiente"]:
        integrantes = list(p.equipo.integrantes.filter(presente=True).select_related("estudiante__usuario"))
        ejercicios = list(p.equipo.ejercicios.select_related("version__pregunta").prefetch_related("version__alternativas", "intentos"))
        actual = next((e.orden for e in ejercicios if e.estado == Estado.PENDIENTE), None)
        datos["equipo"] = {
            "numero": p.equipo.numero, "integrantes": [{"nombre": _nombre(x), "yo": x.pk == p.pk} for x in integrantes],
            "turno": _nombre(integrantes[(actual - 1) % len(integrantes)]) if actual else None,
            "ejercicios": [_ejercicio(e) for e in ejercicios], "nota": _marcador(ejercicios)["nota"],
        }
    return datos


def _exigir(p):
    if p is None or not p.presente:
        raise Conflicto("No hay una clase en vivo para ti en este momento.")
    if diagnostico_pendiente(p.estudiante):
        raise PermissionDenied("Primero completa tu examen diagnóstico.", code="diagnostico_pendiente")
    if p.clase.pausada:
        raise Conflicto("Tu docente pausó la clase. Espera a que la reanude.")
    return p


@transaction.atomic
def abrir_practica(estudiante):
    """La práctica individual de la clase o, si el docente ya la abrió, la pregunta de salida."""
    p = _exigir(participacion(estudiante))
    clase = p.clase
    p = ParticipanteClase.objects.select_for_update(of=("self",)).select_related("practica", "salida").get(pk=p.pk)
    campo = "salida" if clase.con_salida else "practica"
    if campo == "practica" and clase.modo == ClaseVivo.Modo.EQUIPOS:
        raise Conflicto("Esta clase se resuelve en equipo.")
    if getattr(p, campo) is None:
        tipo, cantidad = (Practica.Tipo.SALIDA, EJERCICIOS_SALIDA) if campo == "salida" else (Practica.Tipo.CLASE, clase.cantidad)
        setattr(p, campo, crear_practica(estudiante, clase.desempeno, tipo, clase.dificultad, cantidad=cantidad))
        p.save(update_fields=[campo])
    return getattr(p, campo)


def pedir_ayuda(estudiante, pide):
    p = participacion(estudiante)
    if p is None or not p.presente:
        raise Conflicto("No hay una clase en vivo para ti en este momento.")
    p.ayuda = pide
    p.save(update_fields=["ayuda"])


@transaction.atomic
def responder_equipo(estudiante, ejercicio_id, vistos, alternativa=None, valor=""):
    """`vistos`: cuántas respuestas mostraba su pantalla. Así dos celulares no gastan los dos intentos a la vez."""
    p = _exigir(participacion(estudiante))
    _abierta(p.clase_id)
    e = EjercicioEquipo.objects.select_for_update(of=("self",)).select_related("version__pregunta").filter(
        equipo=p.equipo_id, pk=ejercicio_id
    ).first()
    if e is None:
        raise ValidationError("El ejercicio no es de tu equipo.")
    numero = e.intentos.count() + 1
    if e.estado != Estado.PENDIENTE or vistos != numero - 1:
        raise Conflicto("Tu equipo ya respondió desde otro celular. Mira cómo quedó.")
    if e.equipo.ejercicios.filter(orden__lt=e.orden, estado=Estado.PENDIENTE).exists():
        raise Conflicto("Primero resuelvan el ejercicio anterior.")
    exigir_numero(e.version, valor)
    nota = calificar(e.version, alternativa, valor)
    IntentoEquipo.objects.create(
        ejercicio=e, numero=numero, alternativa=nota.alternativa, valor=nota.valor, es_correcta=nota.correcta, tipo_error=nota.tipo_error,
    )
    if nota.correcta:
        e.estado = Estado.PRIMER_INTENTO if numero == 1 else Estado.CON_AYUDA
        mensaje = "¡Correcto!" if numero == 1 else "¡Bien! Lo corrigieron juntos."
    elif numero >= INTENTOS_EQUIPO:
        e.estado, mensaje = Estado.NO_RESUELTO, "Revisen juntos el procedimiento."
    else:
        mensaje = "Todavía no. Lean la pista y conversen antes de responder otra vez."
    e.save(update_fields=["estado"])
    respuesta = {"correcta": nota.correcta, "mensaje": mensaje, "ejercicio": _ejercicio(e)}
    if not nota.correcta and numero == 1:
        respuesta["reflexion"] = reflexion(e.version, nota.alternativa, nota.valor, nota.tipo_error)
    return respuesta


def notas_de(estudiante):
    """Sus clases terminadas. Si faltó o no trabajó, la nota va vacía."""
    filas = estudiante.clases.filter(clase__fin__isnull=False).select_related("clase__desempeno", "equipo").order_by("-clase__inicio")
    return [
        {
            "id": p.clase_id, "fecha": p.clase.inicio, "desempeno": p.clase.desempeno.codigo, "titulo": p.clase.desempeno.nombre_corto,
            "equipo": p.equipo and p.equipo.numero, "presente": p.presente, "nota": p.nota_final,
        }
        for p in filas[:100]
    ]
