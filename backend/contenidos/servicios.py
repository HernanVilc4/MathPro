"""Preguntas: creación con versiones, vista pública sin soluciones y calificación en el servidor."""
from dataclasses import dataclass
from fractions import Fraction

from django.db import transaction
from rest_framework.exceptions import ValidationError

from .generadores import Opcion
from .generadores.base import huella
from .models import Alternativa, Pregunta, TipoError, VersionPregunta
from .numeros import coincide, leer, soles


@transaction.atomic
def guardar_ejercicio(plantilla, semilla, ejercicio, desempeno, banco, origen, **propiedad):
    """Persiste un ejercicio de plantilla como pregunta con su primera versión. `propiedad`: institución y autor, si no es común."""
    pregunta = Pregunta.objects.create(
        desempeno=desempeno, banco=banco, tipo=ejercicio.tipo, dificultad=plantilla.dificultad,
        familia=plantilla.familia, huella=ejercicio.huella, origen=origen, **propiedad,
    )
    con_opciones = isinstance(ejercicio.respuesta, Opcion)
    crear_version(
        pregunta,
        {
            "enunciado": ejercicio.enunciado,
            "visual": ejercicio.visual,
            "respuesta": "" if con_opciones else ejercicio.texto_respuesta,
            "tolerancia": ejercicio.tolerancia,
            "unidad": ejercicio.unidad,
            "procedimiento": ejercicio.procedimiento,
            "explicacion": ejercicio.explicacion,
            "pistas": ejercicio.pistas,
            "tipo_error": ejercicio.tipo_error,
            "errores_numericos": {str(Fraction(v)): t for v, t in ejercicio.errores.items()},
        },
        [
            {"texto": o.texto, "visual": o.visual, "es_correcta": correcta, "tipo_error": o.error}
            for o, correcta in ejercicio.opciones(semilla)
        ]
        if con_opciones
        else [],
    )
    return pregunta


@transaction.atomic
def crear_version(pregunta, contenido, alternativas, autor=None):
    """Agrega una versión y la deja como vigente. Las anteriores no se modifican."""
    ultima = pregunta.versiones.order_by("-numero").values_list("numero", flat=True).first() or 0
    version = VersionPregunta.objects.create(pregunta=pregunta, numero=ultima + 1, autor=autor, **contenido)
    Alternativa.objects.bulk_create(
        Alternativa(version=version, orden=i, **{**a, "tipo_error": a.get("tipo_error") or ""})
        for i, a in enumerate(alternativas, 1)
    )
    pregunta.version_actual = version
    pregunta.huella = huella(version.enunciado, version.visual)
    pregunta.save(update_fields=["version_actual", "huella"])
    return version


def publica(version):
    """Datos que puede recibir el navegador antes de responder: nunca incluye la solución ni qué alternativa es correcta."""
    return {
        "enunciado": version.enunciado,
        "visual": version.visual,
        "tipo": version.pregunta.tipo,
        "tipo_texto": version.pregunta.get_tipo_display(),
        "unidad": version.unidad,
        "alternativas": [{"id": a.id, "texto": a.texto, "visual": a.visual} for a in version.alternativas.all()],
    }


def texto_de(alternativa):
    """Texto de una alternativa; si es una imagen, su descripción."""
    return alternativa.texto or (alternativa.visual or {}).get("alt") or f"Alternativa {alternativa.orden}"


def respuesta_correcta(version):
    if version.respuesta:
        if version.unidad == "soles":
            return {"texto": soles(leer(version.respuesta)[0]), "visual": None}
        return {"texto": f"{version.respuesta} {version.unidad}".strip(), "visual": None}
    correcta = next((a for a in version.alternativas.all() if a.es_correcta), None)
    return {"texto": texto_de(correcta), "visual": correcta.visual} if correcta else {"texto": "", "visual": None}


def solucion(version):
    return {
        "respuesta": respuesta_correcta(version),
        "procedimiento": version.procedimiento,
        "explicacion": version.explicacion,
    }


@dataclass
class Calificacion:
    correcta: bool
    alternativa: Alternativa | None
    valor: str
    tipo_error: str
    texto: str


def calificar(version, alternativa_id=None, valor=""):
    """Califica una respuesta. Solo atribuye un tipo de error cuando la respuesta lo evidencia."""
    alternativas = {a.id: a for a in version.alternativas.all()}
    if alternativas:
        elegida = alternativas.get(alternativa_id)
        if elegida is None:
            raise ValidationError({"alternativa": "Elige una de las alternativas de la pregunta."})
        error = "" if elegida.es_correcta else elegida.tipo_error or TipoError.NO_IDENTIFICADO
        return Calificacion(elegida.es_correcta, elegida, "", error, texto_de(elegida))
    valor = str(valor or "").strip()[:40]
    correcta = coincide(valor, version.respuesta, version.tolerancia)
    error = ""
    if not correcta:
        error = next(
            (tipo for v, tipo in version.errores_numericos.items() if coincide(valor, v, version.tolerancia)),
            TipoError.NO_IDENTIFICADO,
        )
    return Calificacion(correcta, None, valor, error, f"{valor} {version.unidad}".strip())


def exigir_numero(version, valor):
    """En la práctica conviene avisar de un texto que no es un número en lugar de contarlo como error.

    Sin versión siempre se espera un número: así es en los pasos de la práctica guiada.
    """
    if (version is None or version.respuesta) and not leer(valor or ""):
        raise ValidationError({"valor": "Escribe un número, un decimal o una fracción. Por ejemplo: 12, 3.5 o 7/2."})
