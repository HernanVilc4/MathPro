"""Crucinúmeros: un camino de niveles con los temas de la ruta de cada estudiante. No modifica dominio ni notas."""
import random

from django.db import transaction
from django.utils import timezone
from rest_framework.exceptions import ValidationError

from contenidos.generadores import Opcion, plantillas_de
from contenidos.models import Desempeno
from contenidos.numeros import num
from nucleo.errores import Conflicto
from nucleo.parametros import todos

from . import crucigrama, gamificacion
from .models import Actividad, NivelJuego
from .servicios import lecciones_visibles

NIVELES = 77  # 3 de arranque, 3 por cada uno de los 20 temas y 14 de repaso; después siguen los mixtos
DIFICIL = 3
# (tipo, dificultad): operaciones, preguntas, casillas vacías sin contar las preguntas, fichas que sobran
FORMAS = {
    ("arranque", 1): (2, 0, 2, 0), ("arranque", 2): (3, 0, 3, 0), ("arranque", 3): (4, 0, 4, 0),
    ("tema", 1): (4, 1, 2, 0), ("tema", 2): (6, 2, 4, 0), ("tema", 3): (7, 3, 5, 1),
    ("repaso", 2): (7, 3, 5, 0), ("mixto", 3): (9, 4, 7, 3),
}


def plan(nivel):
    """(tipo, posición del tema en el camino o None, dificultad)."""
    if nivel <= 3:
        return "arranque", None, nivel
    if nivel > NIVELES:
        return "mixto", None, DIFICIL
    if nivel % 5 == 0 and nivel > 5:
        return "repaso", None, 2
    posicion, paso = divmod(nivel - 4 - max(0, (nivel - 1) // 5 - 1), 3)
    return "tema", posicion, paso + 1


def _orden(estudiante, jugados):
    """Los 20 temas en el orden de la ruta. Un tema ya empezado conserva su lugar aunque la ruta cambie."""
    fijos = {plan(j.nivel)[1]: j.desempeno for j in jugados if j.desempeno_id}
    ruta = [p.desempeno for p in estudiante.ruta.select_related("desempeno__competencia")]
    usados = {d.pk for d in fijos.values()}
    libres = []
    for d in [*ruta, *Desempeno.objects.select_related("competencia")]:
        if d.pk not in usados:
            usados.add(d.pk)
            libres.append(d)
    return [fijos[i] if i in fijos else libres.pop(0) for i in range(len(fijos) + len(libres))]


def _jugados(estudiante):
    return list(estudiante.niveles_juego.select_related("desempeno__competencia"))


def _tema(d):
    return d and {"codigo": d.codigo, "nombre": d.nombre_corto, "descripcion": d.descripcion, "competencia": d.competencia.codigo}


def camino(estudiante):
    jugados = _jugados(estudiante)
    estrellas = {j.nivel: j.estrellas for j in jugados if j.superado}
    orden, actual = _orden(estudiante, jugados), len(estrellas) + 1
    niveles = []
    for n in range(1, max(NIVELES, actual) + 1):
        tipo, posicion, dificultad = plan(n)
        niveles.append({
            "nivel": n, "tipo": tipo, "dificultad": dificultad, "estrellas": estrellas.get(n),
            "desempeno": _tema(orden[posicion]) if posicion is not None else None,
        })
    return {"actual": actual, "estrellas": sum(estrellas.values()), "niveles": niveles}


def _pregunta(r, desempeno, dificultad, usados):
    """Pregunta de respuesta numérica corta, de la dificultad pedida o la más cercana. Nunca usa plantillas de examen."""
    plantillas = plantillas_de(desempeno.codigo)
    r.shuffle(plantillas)
    plantillas.sort(key=lambda p: (abs(p.dificultad - dificultad), p.familia in usados))
    repetida = None
    for p in plantillas:
        for _ in range(12):
            e = p.generar(r.randrange(10**6))
            if isinstance(e.respuesta, Opcion):
                break
            if crucigrama.cabe(crucigrama.Fraction(e.respuesta)) and not e.problemas():
                pregunta = {
                    "desempeno": desempeno.codigo, "enunciado": e.enunciado, "visual": e.visual, "unidad": e.unidad,
                    "valor": num(e.respuesta), "procedimiento": e.procedimiento, "explicacion": e.explicacion,
                }
                if pregunta["valor"] not in usados:
                    usados |= {p.familia, pregunta["valor"]}
                    return pregunta
                repetida = pregunta
    if repetida is None:
        raise ValueError(f"Sin preguntas numéricas para {desempeno.codigo}")
    return repetida


def _temas_de(r, nivel, orden, cantidad):
    tipo, posicion, _ = plan(nivel)
    if tipo == "tema":
        return [orden[posicion]] * cantidad
    # El repaso mezcla los temas ya vistos en el camino; el nivel mixto, todos.
    vistos = orden if tipo == "mixto" else orden[: (plan(nivel - 1)[1] or 0) + 1]
    return (r.sample(vistos, len(vistos)) * cantidad)[:cantidad]


def _tablero(nivel, orden, cambios, r=None):
    """Tablero nuevo. Cada cambio pedido en el mismo nivel deja menos casillas vacías."""
    r = r or random.Random()
    tipo, _, dificultad = plan(nivel)
    ecuaciones, cantidad, ocultar, sobran = FORMAS[tipo, dificultad]
    usados = set()
    preguntas = [_pregunta(r, d, dificultad, usados) for d in _temas_de(r, nivel, orden, cantidad)]
    tablero = crucigrama.crear(
        r, [crucigrama.valor(p["valor"]) for p in preguntas], ecuaciones=ecuaciones,
        ocultar=max(1 if cantidad else 2, ocultar + nivel // 30 - cambios), maximo=20 if tipo == "arranque" else min(200, 30 + 2 * nivel),
        ops="+-" if nivel < 3 else "+-×" if nivel == 3 else "+-×÷", sobran=0 if cambios else sobran,
    )
    return {"id": r.randrange(10**9), **tablero, "preguntas": preguntas}


def _publico(estudiante, j):
    """Lo que ve el navegador: sin los números de las casillas vacías ni las respuestas de las preguntas."""
    tipo, _, dificultad = plan(j.nivel)
    lecciones = dict(lecciones_visibles(estudiante).filter(es_alternativa=False).values_list("unidad__desempeno__codigo", "pk"))
    t = j.tablero
    return {
        "nivel": j.nivel, "tipo": tipo, "dificultad": dificultad, "desempeno": _tema(j.desempeno), "estrellas": j.estrellas,
        "pistas": j.pistas, "errores": j.errores, "id": t["id"], "columnas": t["columnas"], "filas": t["filas"], "ecuaciones": t["ecuaciones"],
        "fichas": t["fichas"],
        "casillas": [{"x": c["x"], "y": c["y"], "pregunta": c["pregunta"], "valor": c["valor"] if c["fija"] else None} for c in t["casillas"]],
        "preguntas": [
            {**{c: p[c] for c in ("desempeno", "enunciado", "visual", "unidad")}, "leccion": lecciones.get(p["desempeno"])} for p in t["preguntas"]
        ],
    }


@transaction.atomic
def abrir(estudiante, nivel, otro=False):
    """Tablero pendiente del nivel, o uno nuevo si no hay o se pide `otro`."""
    if not 1 <= nivel <= 9999:
        raise ValidationError({"nivel": "Ese nivel no existe."})
    jugados = _jugados(estudiante)
    if nivel > sum(1 for j in jugados if j.superado) + 1:
        raise Conflicto("Supera antes el nivel anterior.", code="nivel_bloqueado")
    orden, posicion = _orden(estudiante, jugados), plan(nivel)[1]
    NivelJuego.objects.get_or_create(
        estudiante=estudiante, nivel=nivel, defaults={"desempeno": orden[posicion] if posicion is not None else None}
    )
    j = _bloquear(estudiante, nivel)
    if otro or j.tablero is None:
        j.cambios = j.cambios + 1 if otro and j.tablero else 0
        j.tablero, j.pistas, j.errores = _tablero(nivel, orden, j.cambios), 0, 0
        j.save()
    return _publico(estudiante, j)


def _bloquear(estudiante, nivel):
    return NivelJuego.objects.select_for_update(of=["self"]).select_related("desempeno__competencia").get(estudiante=estudiante, nivel=nivel)


def _en_juego(estudiante, nivel, tablero, colocadas):
    """Nivel abierto y sus fichas colocadas {casilla: número}, ya validadas."""
    j = NivelJuego.objects.filter(estudiante=estudiante, nivel=nivel).first() and _bloquear(estudiante, nivel)
    if not j or not j.tablero or j.tablero["id"] != tablero:
        raise Conflicto("Este tablero ya no está abierto. Vuelve a entrar al nivel.", code="tablero_cerrado")
    vacias = {str(i): i for i, c in enumerate(j.tablero["casillas"]) if not c["fija"]}
    if not isinstance(colocadas, dict) or not set(colocadas) <= set(vacias) or not all(v in j.tablero["fichas"] for v in colocadas.values()):
        raise ValidationError({"colocadas": "Hay fichas o casillas que no son de este tablero."})
    return j, {vacias[i]: v for i, v in colocadas.items()}


@transaction.atomic
def pista(estudiante, nivel, tablero, colocadas, casilla=None):
    """Coloca un número correcto: el de `casilla` si le falta; si no, corrige lo equivocado antes de llenar un vacío."""
    j, puestas = _en_juego(estudiante, nivel, tablero, colocadas)
    casillas, fichas = j.tablero["casillas"], j.tablero["fichas"]
    faltan = [i for i, c in enumerate(casillas) if not c["fija"] and puestas.get(i) != c["valor"]]
    if not faltan:
        raise Conflicto("Ya está todo en su lugar: toca «Comprobar».", code="sin_pistas")
    i = casilla if isinstance(casilla, int) and casilla in faltan else min(faltan, key=lambda i: (i not in puestas, i))
    correcto = casillas[i]["valor"]
    puestas.pop(i, None)
    if list(puestas.values()).count(correcto) == fichas.count(correcto):
        # Todas las fichas con ese número están puestas: se saca una que está en el lugar equivocado.
        puestas.pop(next(k for k, v in puestas.items() if v == correcto and casillas[k]["valor"] != correcto))
    j.pistas += 1
    j.save(update_fields=["pistas", "actualizado"])
    return {"casilla": i, "colocadas": {**puestas, i: correcto}, "pistas": j.pistas}


@transaction.atomic
def comprobar(estudiante, nivel, tablero, colocadas):
    j, puestas = _en_juego(estudiante, nivel, tablero, colocadas)
    mal = crucigrama.revisar(j.tablero, puestas)
    if mal is None:
        raise ValidationError({"colocadas": "Llena todas las casillas antes de comprobar."})
    if mal:
        j.errores += 1
        j.save(update_fields=["errores", "actualizado"])
        return {"correcto": False, "mal": mal, "errores": j.errores}
    fallas = j.pistas + j.errores
    estrellas = 3 if not fallas else 2 if fallas <= 2 else 1
    preguntas, primera = j.tablero["preguntas"], j.superado is None
    j.estrellas, j.superado, j.tablero = max(j.estrellas or 0, estrellas), j.superado or timezone.now(), None
    j.save()
    p = todos()
    xp = gamificacion.xp_por_nivel(estudiante, nivel, plan(nivel)[2], p)
    if primera:
        Actividad.objects.create(
            estudiante=estudiante, tipo=Actividad.Tipo.JUEGO, desempeno=j.desempeno, descripcion=f"Superó el nivel {nivel} de Crucinúmeros"
        )
    return {
        "correcto": True, "estrellas": estrellas, "xp": xp, "insignias": gamificacion.actualizar(estudiante, p),
        "soluciones": [
            {"respuesta": {"texto": f"{q['valor']} {q['unidad']}".strip(), "visual": None}, "procedimiento": q["procedimiento"], "explicacion": q["explicacion"]}
            for q in preguntas
        ],
    }
