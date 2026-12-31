"""Tableros del juego Crucinúmeros: operaciones que se cruzan. Lógica pura, sin base de datos."""
from collections import Counter
from fractions import Fraction

from contenidos.numeros import leer, num

ANCHO, ALTO = 5, 6  # números por fila y por columna: 9 × 11 casillas caben en un teléfono
LARGO = 5  # caracteres que caben en una casilla


def valor(texto):
    return leer(texto)[0]


def cumple(op, a, b, c):
    return {"+": a + b == c, "-": a - b == c, "×": a * b == c, "÷": b != 0 and a == b * c}[op]


def cabe(v, decimales=True):
    """Un número que se puede mostrar: positivo, exacto con dos decimales y corto."""
    return v > 0 and (v * 100).denominator == 1 and (decimales or v.denominator == 1) and len(num(v)) <= LARGO


def _completar(r, conocidos, maximo, ops, decimales):
    """Operación y tres números que respetan los `conocidos` (None = libre); None si no la encuentra."""
    techo = max(maximo, *(v for v in conocidos if v is not None), 0)  # solo una pregunta trae números mayores
    for _ in range(60):
        op = r.choice(ops)
        producto = op in "×÷"
        # Toda operación equivale a total = x ∘ y; en la resta y la división el total va primero.
        orden = (2, 0, 1) if op in "+×" else (0, 1, 2)
        total, x, y = (conocidos[i] for i in orden)

        def azar(tope=None, producto=producto):
            return Fraction(r.randint(2, 10) if producto else r.randint(1, max(1, min(maximo // 2, tope or maximo))))

        if x is None and (total is None or y is None):
            x = azar(total and int(total))
        if y is None:
            y = azar() if total is None else (total / x if producto else total - x)
        elif x is None:
            x = total / y if producto else total - y
        total = (x * y if producto else x + y) if total is None else total
        trio = [None] * 3
        for i, v in zip(orden, (total, x, y), strict=True):
            trio[i] = v
        # Multiplicar o dividir entre 1 no enseña nada, y con dos decimales ya no es un juego.
        if producto and (1 in (x, y) or any((v * 10).denominator != 1 for v in trio)):
            continue
        if all(cabe(v, decimales) and v <= techo for v in trio) and cumple(op, *trio):
            return op, trio
    return None


def _armar(r, claves, ecuaciones, maximo, ops):
    decimales = any(c.denominator != 1 for c in claves)
    numeros, usados, lineas, donde, pendientes = {}, set(), [], [], list(claves)
    for _ in range(ecuaciones * 40):
        if len(lineas) == ecuaciones:
            return numeros, lineas, donde
        if numeros:
            x, y = r.choice(list(numeros))
            dx, dy = r.choice([(1, 0), (0, 1)])
            k = r.randrange(3)
            puntos = [(x + (i - k) * dx, y + (i - k) * dy) for i in range(3)]
        else:
            dx, dy = 1, 0
            puntos = [(i, 0) for i in range(3)]
        xs, ys = zip(*numeros, *puntos, strict=True)
        if max(xs) - min(xs) >= ANCHO or max(ys) - min(ys) >= ALTO or any((p, dx) in usados for p in puntos):
            continue
        conocidos = [numeros.get(p) for p in puntos]
        libres = [i for i, v in enumerate(conocidos) if v is None]
        if not libres:
            continue
        clave = r.choice(libres) if pendientes else None
        if clave is not None:
            conocidos[clave] = pendientes[0]
        hallada = _completar(r, conocidos, maximo, ops, decimales)
        if hallada is None:
            continue
        if clave is not None:
            pendientes.pop(0)
            donde.append(puntos[clave])
        op, trio = hallada
        numeros.update(zip(puntos, trio, strict=True))
        usados.update((p, dx) for p in puntos)
        lineas.append((puntos, op))
    return None


def _deducible(ocultas, lineas):
    """Se resuelve sin adivinar: siempre hay una operación con un solo número por hallar."""
    ocultas = set(ocultas)
    while ocultas:
        halladas = {f[0] for puntos, _ in lineas if len(f := [p for p in puntos if p in ocultas]) == 1}
        if not halladas:
            return False
        ocultas -= halladas
    return True


def crear(r, claves, *, ecuaciones, ocultar, maximo, ops, sobran=0):
    """Tablero resuelto. `claves`: respuestas de las preguntas; su casilla siempre queda vacía.

    `casillas[i]["pregunta"]` es la posición en `claves`; `ecuaciones` son [a, operación, b, resultado] con índices de casilla.
    """
    for _ in range(300):
        armado = _armar(r, claves, ecuaciones, maximo, ops)
        if armado:
            break
    else:
        raise ValueError("No se pudo armar el tablero")
    numeros, lineas, donde = armado
    ocultas = set()
    candidatas = [p for p in numeros if p not in donde]
    r.shuffle(candidatas)
    for p in candidatas:
        if len(ocultas) == ocultar:
            break
        if _deducible(ocultas | {p}, lineas):
            ocultas.add(p)
    ocultas |= set(donde)
    puntos = sorted(numeros, key=lambda p: (p[1], p[0]))
    indice = {p: i for i, p in enumerate(puntos)}
    x0, y0 = min(x for x, _ in puntos), min(y for _, y in puntos)
    fichas = [numeros[p] for p in ocultas]
    for _ in range(sobran * 20):
        if len(fichas) == len(ocultas) + sobran:
            break
        extra = r.choice(fichas) + r.choice([-10, -2, -1, 1, 2, 10])
        if cabe(extra) and extra not in fichas:
            fichas.append(extra)
    return {
        "columnas": 2 * (max(x for x, _ in puntos) - x0) + 1, "filas": 2 * (max(y for _, y in puntos) - y0) + 1,
        "casillas": [
            {
                "x": 2 * (x - x0), "y": 2 * (y - y0), "valor": num(numeros[x, y]), "fija": (x, y) not in ocultas,
                "pregunta": donde.index((x, y)) if (x, y) in donde else None,
            }
            for x, y in puntos
        ],
        "ecuaciones": [[indice[a], op, indice[b], indice[c]] for (a, b, c), op in lineas],
        "fichas": [num(f) for f in sorted(fichas)],
    }


def revisar(tablero, colocadas):
    """Casillas equivocadas de un tablero lleno: preguntas con otro número y operaciones que no se cumplen.

    Acepta cualquier solución válida, no solo la que se generó. Devuelve None si falta llenar o se usan fichas que no hay.
    """
    vacias = {i for i, c in enumerate(tablero["casillas"]) if not c["fija"]}
    if set(colocadas) != vacias or Counter(colocadas.values()) - Counter(tablero["fichas"]):
        return None
    v = [valor(colocadas.get(i, c["valor"])) for i, c in enumerate(tablero["casillas"])]
    mal = {i for i in vacias if tablero["casillas"][i]["pregunta"] is not None and v[i] != valor(tablero["casillas"][i]["valor"])}
    for a, op, b, c in tablero["ecuaciones"]:
        if not cumple(op, v[a], v[b], v[c]):
            mal |= {a, b, c} & vacias
    return sorted(mal)
