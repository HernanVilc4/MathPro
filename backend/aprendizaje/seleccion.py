"""Elección de ejercicios: primero los no vistos; si faltan, variantes nuevas; al final, los vistos hace más tiempo."""
import random

from django.db import transaction
from django.db.models import Max, Q

from contenidos.generadores import plantillas_de, producir
from contenidos.generadores.base import PLANTILLAS
from contenidos.models import Desempeno, EstadoRevision, Pregunta
from contenidos.pasos import por_pasos
from contenidos.servicios import guardar_ejercicio

# shortcut: tope de ejercicios por desempeño y dificultad; subirlo si una sección agota las variantes.
TOPE_BANCO = 60
SEMILLA_VARIANTES = 1000


def _disponibles(estudiante, desempeno):
    return (
        Pregunta.objects.filter(desempeno=desempeno, banco=Pregunta.Banco.PRACTICA, activa=True)
        .filter(Q(institucion=None) | Q(institucion=estudiante.usuario.institucion_id))
        .exclude(estado_revision=EstadoRevision.OBSERVADO)
        .select_related("version_actual")
    )


@transaction.atomic
def _crear_variantes(desempeno, plantillas, dificultad, cantidad):
    """Genera ejercicios verificados. El bloqueo evita que dos estudiantes creen la misma variante a la vez."""
    Desempeno.objects.select_for_update().get(pk=desempeno.pk)
    existentes = Pregunta.objects.filter(desempeno=desempeno)
    generadas = existentes.filter(
        origen=Pregunta.Origen.GENERADA, dificultad=dificultad, banco=Pregunta.Banco.PRACTICA
    ).count()
    if not plantillas or generadas + cantidad > TOPE_BANCO:
        return []
    try:
        nuevas = producir(
            plantillas, cantidad, set(existentes.values_list("huella", flat=True)), SEMILLA_VARIANTES + generadas
        )
    except ValueError:
        return []
    return [
        guardar_ejercicio(p, semilla, e, desempeno, Pregunta.Banco.PRACTICA, Pregunta.Origen.GENERADA)
        for p, semilla, e in nuevas
    ]


def elegir(estudiante, desempeno, dificultad, cantidad, excluir=()):
    consulta = _disponibles(estudiante, desempeno).filter(dificultad=dificultad).exclude(pk__in=excluir)
    vistas = dict(
        estudiante.practicas.filter(ejercicios__version__pregunta__desempeno=desempeno)
        .values_list("ejercicios__version__pregunta")
        .annotate(Max("inicio"))
    )
    nuevas = [p for p in consulta if p.pk not in vistas]
    random.shuffle(nuevas)
    elegidas = nuevas[:cantidad]
    faltan = cantidad - len(elegidas)
    if faltan:
        elegidas += _crear_variantes(desempeno, plantillas_de(desempeno.codigo, dificultad), dificultad, faltan)
        faltan = cantidad - len(elegidas)
    if faltan:
        ya = {p.pk for p in elegidas}
        repetidas = sorted((p for p in consulta if p.pk in vistas and p.pk not in ya), key=lambda p: vistas[p.pk])
        elegidas += repetidas[:faltan]
    return elegidas


def con_pasos(estudiante, desempeno, cantidad):
    """Para la práctica guiada: ejercicios básicos o intermedios que se resuelven por pasos; primero los no vistos.

    Los intermedios entran porque en varios desempeños los básicos no tienen cálculos intermedios.
    """
    vistas = set(estudiante.practicas.values_list("ejercicios__version__pregunta", flat=True))
    candidatas = [
        p for p in _disponibles(estudiante, desempeno).filter(dificultad__lte=2)
        if p.version_actual and por_pasos(p.version_actual.procedimiento)
    ]
    random.shuffle(candidatas)
    candidatas.sort(key=lambda p: (p.pk in vistas, p.dificultad))
    return candidatas[:cantidad]


def equivalente(estudiante, pregunta, excluir=()):
    """Otro ejercicio de la misma plantilla; si no hay, del mismo desempeño y dificultad."""
    if pregunta.familia:
        vistas = set(estudiante.practicas.values_list("ejercicios__version__pregunta", flat=True))
        misma = [
            p for p in _disponibles(estudiante, pregunta.desempeno).filter(familia=pregunta.familia)
            if p.pk != pregunta.pk and p.pk not in excluir
        ]
        nuevas = [p for p in misma if p.pk not in vistas]
        if nuevas:
            return random.choice(nuevas)
        plantilla = PLANTILLAS.get(pregunta.familia)
        creadas = _crear_variantes(pregunta.desempeno, [plantilla], pregunta.dificultad, 1) if plantilla else []
        if creadas or misma:
            return (creadas or [random.choice(misma)])[0]
    otras = elegir(estudiante, pregunta.desempeno, pregunta.dificultad, 1, {pregunta.pk, *excluir})
    return otras[0] if otras else pregunta
