"""«¿Qué crees que hiciste?»: qué error exacto explica una respuesta equivocada y qué pregunta ayuda a corregirla."""
from functools import lru_cache

from .generadores.base import PLANTILLAS
from .models import TipoError
from .numeros import coincide

NO_SE = ["Me apuré.", "No sé qué hice."]
GENERICAS = {
    TipoError.INTERPRETACION: "Respondí otra cosa, no lo que me pedían.",
    TipoError.CALCULO: "Me equivoqué en una cuenta.",
    TipoError.PROCEDIMIENTO: "Me salté un paso o usé otra operación.",
    TipoError.CONCEPTUAL: "Confundí una idea del tema.",
}


@lru_cache(maxsize=None)
def _ejercicios(familia):
    """{huella: ejercicio} de una plantilla que explica sus errores.

    shortcut: la pregunta no guarda su semilla, así que se buscan las primeras; una variante de más allá recibe las
    opciones generales. Si pasa seguido, guardar la semilla en `Pregunta`.
    """
    plantilla = PLANTILLAS.get(familia)
    if not plantilla or not plantilla.generar(0).hizo:
        return {}
    return {e.huella: e for e in map(plantilla.generar, (*range(400), *range(1000, 1400)))}


def _exactos(version):
    ejercicio = _ejercicios(version.pregunta.familia).get(version.pregunta.huella)
    return ejercicio.hizo if ejercicio else {}


def error_exacto(version, alternativa, valor):
    """(qué hizo, pregunta que ayuda), o `None` si la respuesta no lo evidencia."""
    exactos = _exactos(version)
    if not exactos:
        return None
    if alternativa:
        ejercicio = _ejercicios(version.pregunta.familia)[version.pregunta.huella]
        elegido = next((d.valor for d in ejercicio.distractores if d.texto == alternativa.texto), None)
        return exactos.get(elegido)
    return next((x for v, x in exactos.items() if coincide(valor, str(v), version.tolerancia)), None)


def reflexion(version, alternativa, valor, tipo_error):
    """Lo que se pregunta tras el primer error. `fue` es lo que muestra la respuesta, si se puede saber."""
    exactos, exacto = _exactos(version), error_exacto(version, alternativa, valor)
    opciones = list(dict.fromkeys(hizo for hizo, _ in exactos.values())) or list(GENERICAS.values())
    return {
        "opciones": opciones + NO_SE,
        "fue": exacto[0] if exacto else None if exactos else GENERICAS.get(tipo_error),
        "pregunta": exacto[1] if exacto else None,
    }
