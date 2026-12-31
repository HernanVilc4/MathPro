"""Motor adaptativo: reglas puras, sin base de datos. Documentación: docs/algoritmo-adaptativo.md

`p` es el diccionario de parámetros (`nucleo.parametros.todos()`).
"""
from dataclasses import dataclass

from contenidos.numeros import sobre_20

NIVELES = {
    "inicial": "Nivel inicial",
    "en_proceso": "En proceso",
    "logrado": "Logrado",
    "destacado": "Destacado",
}
# Proporción de ejercicios de cada dificultad según el nivel de la práctica.
MEZCLAS = {1: {1: 0.7, 2: 0.3}, 2: {1: 0.2, 2: 0.6, 3: 0.2}, 3: {2: 0.3, 3: 0.7}}
PESO_DIFICULTAD = {1: 0.8, 2: 1.0, 3: 1.2}


@dataclass(frozen=True)
class Evidencia:
    """Un ejercicio resuelto. `acerto_primera`: la primera respuesta fue correcta, con o sin pista."""

    acerto_primera: bool
    uso_pista: bool
    resuelto: bool
    dificultad: int


@dataclass(frozen=True)
class Decision:
    accion: str
    mensaje: str
    motivo: str


def nivel(porcentaje, p):
    if porcentaje is None:
        return None
    if porcentaje >= p["umbral_destacado"]:
        return "destacado"
    if porcentaje >= p["umbral_logrado"]:
        return "logrado"
    if porcentaje >= p["umbral_en_proceso"]:
        return "en_proceso"
    return "inicial"


def valor_y_peso(e):
    """Valor demostrado y peso de una evidencia.

    Pedir una pista no resta: el acierto vale lo mismo y solo pesa menos, porque informa menos sobre la autonomía.
    """
    if e.acerto_primera:
        valor, peso = 1.0, 0.5 if e.uso_pista else 1.0
    else:
        valor, peso = (0.5 if e.resuelto else 0.0), 1.0
    return valor, peso * PESO_DIFICULTAD[e.dificultad]


def calcular_dominio(evidencias, pretest, anterior, p):
    """Promedio ponderado (0 a 100) de las evidencias, de la más reciente a la más antigua.

    - Cada evidencia pesa `decaimiento_evidencia` veces la siguiente más reciente.
    - El pretest entra como evidencia inicial con peso `peso_pretest`.
    - La mayor dificultad acertada limita el dominio: practicar solo lo fácil no llega a «Destacado».
      El tope nunca baja un dominio previo: solo impide subir.
    """
    evidencias = list(evidencias)[: int(p["ventana_evidencia"])]
    suma = pesos = 0.0
    for i, e in enumerate(evidencias):
        valor, peso = valor_y_peso(e)
        peso *= p["decaimiento_evidencia"] ** i
        suma += valor * peso
        pesos += peso
    if pretest is not None:
        suma += pretest / 100 * p["peso_pretest"]
        pesos += p["peso_pretest"]
    if not pesos:
        return None
    dominio = 100 * suma / pesos
    if evidencias:
        maxima = max((e.dificultad for e in evidencias if e.acerto_primera), default=1)
        tope = p["topes_dificultad"][maxima - 1]
        if dominio > tope:
            dominio = max(tope, min(anterior or 0, dominio))
    return round(min(100.0, max(0.0, dominio)), 1)


def dificultad_recomendada(dominio, p):
    """1 básico, 2 intermedio, 3 avanzado."""
    return {"inicial": 1, None: 1, "en_proceso": 2}.get(nivel(dominio, p), 3)


def mezcla(dificultad, cantidad):
    """Reparte la práctica por dificultad. La fracción sobrante va al nivel principal."""
    reparto = {d: int(cantidad * parte) for d, parte in MEZCLAS[dificultad].items()}
    reparto[dificultad] += cantidad - sum(reparto.values())
    return {d: n for d, n in sorted(reparto.items()) if n}


def decidir(porcentaje, desaprobadas_seguidas, p):
    """Regla que se aplica al terminar una práctica. Devuelve la acción y su justificación."""
    acierto = f"Tu nota en esta práctica es {sobre_20(porcentaje)} de 20"
    avanza = sobre_20(p["regla_practica_hasta"] + 1)
    if desaprobadas_seguidas >= p["desaprobadas_para_alerta"]:
        return Decision(
            "alternativa",
            "Probemos otra forma de entenderlo: una lección alternativa y ejercicios guiados.",
            f"Llevas {desaprobadas_seguidas} prácticas seguidas que te cuestan; en la última tu nota fue {sobre_20(porcentaje)} de 20. Probamos otra forma de explicarlo y avisamos a tu docente.",
        )
    if porcentaje <= p["regla_refuerzo_hasta"]:
        return Decision(
            "refuerzo",
            "Volvamos a lo esencial con una explicación y ejemplos sencillos.",
            f"{acierto}. Con menos de {sobre_20(p['regla_refuerzo_hasta'] + 1)} conviene volver a lo esencial.",
        )
    if porcentaje <= p["regla_practica_hasta"]:
        return Decision(
            "practica",
            "Vas bien. Una práctica más, hecha para ti, y lo afianzas.",
            f"{acierto}. Con {avanza} o más pasas al siguiente tema.",
        )
    if porcentaje <= p["regla_avance_hasta"]:
        return Decision(
            "avanzar",
            "¡Lo lograste! Sigue con el próximo tema; te avisaremos cuándo repasar este.",
            f"{acierto}. Desde {avanza} se pasa al siguiente tema, con un repaso más adelante para no olvidarlo.",
        )
    return Decision(
        "reto",
        "¡Todo correcto! Acepta un reto avanzado o sigue con el próximo tema.",
        f"{acierto}. Desde {sobre_20(p['regla_avance_hasta'] + 1)} se desbloquea un reto avanzado.",
    )


def ordenar_ruta(resultados, p):
    """Ordena los desempeños de mayor a menor dificultad; a igualdad, por orden curricular.

    `resultados`: {codigo: (orden curricular, porcentaje del pretest o None)}. Devuelve [(codigo, motivo)].
    """

    def motivo(porcentaje):
        if porcentaje is None:
            return "No hay resultado del diagnóstico en este tema: empezamos con unos ejercicios para conocer tu nivel."
        textos = {
            "inicial": "es una de tus mayores dificultades, por eso va primero.",
            "en_proceso": "estás en camino; conviene reforzarlo.",
            "logrado": "buen inicio; lo confirmaremos con más ejercicios.",
            "destacado": "muy buen inicio; dos preguntas no bastan, así que lo confirmaremos con una práctica.",
        }
        return f"Tu nota en el diagnóstico es {sobre_20(porcentaje)} de 20: {textos[nivel(porcentaje, p)]}"

    orden = sorted(resultados, key=lambda c: (-1 if resultados[c][1] is None else resultados[c][1], resultados[c][0]))
    return [(codigo, motivo(resultados[codigo][1])) for codigo in orden]
