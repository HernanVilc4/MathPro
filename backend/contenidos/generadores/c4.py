"""Plantillas de la competencia 4: gestión de datos e incertidumbre. Todos los datos son ficticios."""
from fractions import Fraction
from itertools import permutations, product
from math import comb
from statistics import median

from contenidos.numeros import num, soles, tex

from .base import Ejercicio, Opcion, plantilla

COLOR = {
    "roja": "rojas", "azul": "azules", "verde": "verdes", "amarilla": "amarillas",
    "morada": "moradas", "naranja": "naranjas", "blanca": "blancas", "negra": "negras",
}
MASCULINO = {"roja": "rojo", "amarilla": "amarillo", "morada": "morado", "blanca": "blanco", "negra": "negro"}
NOMBRES = ["Rosa", "Luis", "Killa", "Mateo", "Yadira", "Andrés"]
DIAS = ["lunes", "martes", "miércoles", "jueves", "viernes", "sábado"]
MESES = ["marzo", "abril", "mayo", "junio", "julio", "agosto"]
# Admite 0.66 y 0.67 para 2/3 cuando se pide «fracción o decimal».
TOLERANCIA = 0.007


def bolas(n, color, sustantivo="bola"):
    return f"{n} {sustantivo} {color}" if n == 1 else f"{n} {sustantivo}s {COLOR[color]}"


def tono(color):
    """Nombre del color en masculino: «el color rojo»."""
    return MASCULINO.get(color, color)


def enumerar(partes):
    return ", ".join(partes[:-1]) + f" y {partes[-1]}"


def frac(a, b):
    """Fracción sin simplificar, para mostrar casos favorables sobre posibles."""
    return rf"$\frac{{{a}}}{{{b}}}$"


def errores_tipicos(respuesta, *pares):
    """Descarta los resultados equivocados que coinciden con la respuesta."""
    return {Fraction(v): t for v, t in pares if abs(v - respuesta) > Fraction(1, 100)}


def elegir_distractores(correcto, candidatos, texto):
    """Tres candidatos (valor, tipo de error) con texto distinto entre sí y del correcto."""
    vistos, salida = {texto(correcto)}, []
    for valor, error in candidatos:
        if texto(valor) not in vistos and valor != correcto:
            vistos.add(texto(valor))
            salida.append(Opcion(texto(valor), valor, error))
    return salida[:3]


def decimal(v):
    """Decimal exacto si tiene hasta tres cifras; si no, redondeado a dos."""
    return num(v) if (v * 1000).denominator == 1 else num(v, 2)


def redondeo(v, d=2):
    """«= 0.5» o «≈ 0.33» en LaTeX, según sea exacto o redondeado."""
    v = Fraction(v)
    return f"= {num(v)}" if (v * 10**d).denominator == 1 else rf"\approx {num(v, d)}"


def fraccion(v):
    return f"${tex(v)}$"


def sucesos(n):
    """Sucesos de un dado de n caras: texto y condición."""
    return [
        ("un número par", lambda x: x % 2 == 0),
        ("un múltiplo de 3", lambda x: x % 3 == 0),
        (f"un número mayor que {n - 2}", lambda x: x > n - 2),
        ("un número mayor que 2", lambda x: x > 2),
        ("un número menor que 4", lambda x: x < 4),
        (f"un número menor que {n}", lambda x: x < n),
        (f"el número {n}", lambda x: x == n),
        ("un divisor de 6", lambda x: 6 % x == 0),
        ("un número primo", lambda x: x > 1 and all(x % d for d in range(2, x))),
    ]


# --------------------------------------------------------------------------- C4.1


@plantilla("C4.1", dificultad=1)
def urna_fraccion(r):
    colores = r.sample(list(COLOR), 3)
    cuentas = [r.randint(1, 6) for _ in colores]
    total, favorables, color = sum(cuentas), cuentas[0], colores[0]
    contenido = [c for c, n in zip(colores, cuentas) for _ in range(n)]
    p = Fraction(favorables, total)
    detalle = enumerar([bolas(n, c) for n, c in sorted(zip(cuentas, colores), key=lambda t: t[1])])
    return Ejercicio(
        enunciado=f"Una bolsa contiene {detalle}, todas del mismo tamaño. Se saca una bola sin mirar. "
        f"¿Cuál es la probabilidad de que sea {color}? Escríbela como fracción o decimal.",
        respuesta=p,
        verifica=lambda v: v * len(contenido) == contenido.count(color),
        procedimiento=[
            f"Casos posibles: ${' + '.join(str(contenido.count(c)) for c in sorted(colores))} = {total}$ bolas.",
            f"Casos favorables: {bolas(favorables, color)}.",
            f"Probabilidad: {frac(favorables, total)}" + (f", que equivale a ${tex(p)}$." if p.denominator != total else "."),
        ],
        explicacion="La probabilidad compara los casos favorables con **todos** los casos posibles, no solo con los demás colores.",
        pistas=["Primero cuenta cuántas bolas hay en total.", "La fracción es casos favorables sobre casos posibles."],
        tipo_error="conceptual",
        visual={"tipo": "urna", "bolas": dict(sorted(zip(colores, cuentas)))},
        tolerancia=TOLERANCIA,
        errores=errores_tipicos(
            p,
            (round(Fraction(favorables, total - favorables), 2), "conceptual"),
            (Fraction(1, total), "interpretacion"),
            (Fraction(total - favorables, total), "interpretacion"),
            (favorables, "conceptual"),
        ),
    )


@plantilla("C4.1", dificultad=1)
def ruleta_decimal(r):
    total = r.choice([5, 8, 10, 20])
    colores = r.sample(["roja", "azul", "verde", "amarilla", "morada", "naranja"], 3)
    f = r.randint(2, total - 3)
    otro = r.randint(1, total - f - 1)
    partes = [f, otro, total - f - otro]
    color = colores[0]
    p = Fraction(f, total)
    return Ejercicio(
        enunciado=f"Una ruleta de feria está dividida en {total} sectores iguales y {f} de ellos son de color {tono(color)}. "
        f"¿Qué decimal representa la probabilidad de que la flecha se detenga en el color {tono(color)}?",
        respuesta=Opcion(num(p), p),
        distractores=elegir_distractores(
            p,
            [
                (Fraction(total - f, total), "interpretacion"), (Fraction(f, 10), "conceptual"),
                (Fraction(f, total - f), "conceptual"), (Fraction(1, total), "interpretacion"),
                (Fraction(f + 1, total), "calculo"), (Fraction(f - 1, total), "calculo"),
            ],
            decimal,
        ),
        verifica=lambda v: sum([v] * total) == f,
        procedimiento=[
            f"Sectores favorables: {f}. Sectores posibles: {total}.",
            f"Probabilidad como fracción: {frac(f, total)}.",
            f"Se divide para obtener el decimal: ${f} \\div {total} = {num(p)}$.",
        ],
        explicacion="Una misma probabilidad se puede escribir como fracción o como decimal: basta dividir el numerador entre el denominador.",
        pistas=["Escribe la fracción de sectores de ese color.", "Divide el numerador entre el denominador."],
        tipo="opcion",
        tipo_error="conceptual",
        visual={
            "tipo": "ruleta", "sectores": [{"texto": tono(c), "color": c, "n": n} for c, n in zip(colores, partes)],
            "alt": f"Ruleta de {total} sectores iguales con tres colores",
        },
    )


@plantilla("C4.1", dificultad=2)
def dado_suceso(r):
    n = r.choice([6, 8, 10, 12])
    texto, cumple = r.choice(sucesos(n))
    casos = [x for x in range(1, n + 1) if cumple(x)]
    f = len(casos)
    p = Fraction(f, n)
    return Ejercicio(
        enunciado=f"Se lanza un dado equilibrado de {n} caras, numeradas del 1 al {n}. "
        f"¿Qué fracción representa la probabilidad de obtener {texto}?",
        respuesta=Opcion(fraccion(p), p),
        distractores=elegir_distractores(
            p,
            [
                (Fraction(n - f, n), "interpretacion"), (Fraction(1, n), "conceptual"),
                (Fraction(1, f), "conceptual"), (Fraction(f + 1, n), "calculo"),
                (Fraction(f - 1, n), "calculo"), (Fraction(f + 2, n), "calculo"),
            ],
            fraccion,
        ),
        verifica=lambda v: v == sum(Fraction(1, n) for x in range(1, n + 1) if cumple(x)),
        procedimiento=[
            f"Casos posibles: {n} caras.",
            f"Casos favorables: {', '.join(map(str, casos))}. Son {f}." if f > 1 else f"Caso favorable: solo el {casos[0]}.",
            f"Probabilidad: {frac(f, n)}" + (f" $= {tex(p)}$ al simplificar." if p.denominator != n else "."),
        ],
        explicacion="Conviene escribir la lista de resultados que cumplen la condición antes de contar.",
        pistas=[f"Escribe los números del 1 al {n} y marca los que cumplen la condición.", "Simplifica la fracción al final."],
        tipo="opcion",
        tipo_error="calculo",
    )


@plantilla("C4.1", dificultad=2)
def penales_registrados(r):
    total = r.choice([20, 25, 40, 50])
    goles = r.randint(total // 4, total * 3 // 4)
    atajados = r.randint(1, total - goles - 1)
    nombre = r.choice(NOMBRES)
    p = Fraction(goles, total)
    return Ejercicio(
        enunciado=f"{nombre} practicó penales y anotó los resultados en la tabla. Según este registro, "
        "¿cuál es la probabilidad estimada de que su próximo penal sea gol? Escríbela como decimal.",
        respuesta=p,
        verifica=lambda v: v * (goles + atajados + (total - goles - atajados)) == goles,
        procedimiento=[
            f"Total de penales: ${goles} + {atajados} + {total - goles - atajados} = {total}$.",
            f"Fracción de goles: {frac(goles, total)}.",
            f"En decimal: ${goles} \\div {total} = {num(p)}$.",
        ],
        explicacion="Cuando se tienen registros, la probabilidad se estima con la frecuencia relativa: veces que ocurrió sobre total de intentos.",
        pistas=["La tabla no muestra el total: calcúlalo.", "Divide los goles entre el total de penales."],
        tipo="tabla",
        tipo_error="procedimiento",
        visual={
            "tipo": "tabla", "titulo": "Penales de práctica", "columnas": ["Resultado", "Veces"],
            "filas": [["Gol", goles], ["Atajado", atajados], ["Fuera", total - goles - atajados]],
        },
        errores=errores_tipicos(
            p,
            (round(Fraction(goles, total - goles), 2), "conceptual"),
            (Fraction(total - goles, total), "interpretacion"),
            (Fraction(goles, 100), "procedimiento"),
        ),
    )


@plantilla("C4.1", dificultad=3)
def probabilidad_restante(r):
    grande = Fraction(r.choice([1, 3]), 20)
    mediano = Fraction(r.choice([10, 15, 20, 25, 30]), 100)
    sin_premio = 1 - grande - mediano
    lugar = r.choice(["la tómbola escolar", "la kermés del colegio", "una feria de Huancayo", "la fiesta patronal del pueblo"])
    return Ejercicio(
        enunciado=f"En un juego de {lugar}, la probabilidad de ganar el premio grande es {fraccion(grande)} y la de ganar "
        f"el premio mediano es {num(mediano)}. Solo se puede ganar un premio por jugada. "
        "¿Cuál es la probabilidad, en decimal, de no ganar ningún premio?",
        respuesta=sin_premio,
        verifica=lambda v: grande + mediano + v == 1,
        procedimiento=[
            f"Se escribe todo en decimales: ${tex(grande)} = {num(grande)}$.",
            f"Probabilidad de ganar algún premio: ${num(grande)} + {num(mediano)} = {num(grande + mediano)}$.",
            f"Probabilidad de no ganar: $1 - {num(grande + mediano)} = {num(sin_premio)}$.",
        ],
        explicacion="Las probabilidades de todos los resultados posibles suman 1, así que la que falta se obtiene restando.",
        pistas=["Convierte la fracción en decimal para poder sumar.", "¿Cuánto suman las probabilidades de todos los resultados?"],
        tipo_error="procedimiento",
        errores=errores_tipicos(
            sin_premio,
            (grande + mediano, "interpretacion"), (1 - mediano, "procedimiento"), (1 - grande, "procedimiento"),
        ),
    )


@plantilla("C4.1", dificultad=3)
def total_desde_probabilidad(r):
    p = Fraction(r.choice([15, 20, 30, 35, 40, 45, 60]), 100)
    total = p.denominator * r.randint(2, 4) if p.denominator > 5 else p.denominator * r.randint(4, 10)
    f = int(p * total)
    color = r.choice(["roja", "azul", "verde", "amarilla", "negra"])
    return Ejercicio(
        enunciado=f"Una caja tiene fichas de varios colores y {f} de ellas son {COLOR[color]}. Si se saca una ficha al azar, "
        f"la probabilidad de que sea {color} es {num(p)}. ¿Cuántas fichas hay en la caja?",
        respuesta=total,
        verifica=lambda v: Fraction(f) / v == p,
        procedimiento=[
            f"Probabilidad = favorables ÷ total, así que ${num(p)} = \\frac{{{f}}}{{T}}$.",
            f"Se despeja el total: $T = {f} \\div {num(p)}$.",
            f"$T = {total}$ fichas. Comprobación: ${f} \\div {total} = {num(p)}$.",
        ],
        explicacion="Si conoces la probabilidad y los casos favorables, el total se obtiene dividiendo los favorables entre la probabilidad.",
        pistas=["Plantea la igualdad entre la probabilidad y la fracción favorables sobre total.", "Expresa el decimal como fracción y busca una equivalente."],
        tipo="numerica",
        tipo_error="procedimiento",
        unidad="fichas",
        errores=errores_tipicos(total, (f * p, "procedimiento"), (f * 100 / Fraction(100 - p * 100), "conceptual"), (100, "conceptual")),
    )


@plantilla("C4.1", dificultad=2, examen=True)
def rifa_examen(r):
    total = r.choice([200, 250, 400, 500])
    comprados = r.choice([4, 6, 8, 10, 12, 14, 16, 18, 20])
    familia = r.choice(["de Rosa", "de Mateo", "de Yadira", "de Andrés"])
    p = Fraction(comprados, total)
    return Ejercicio(
        enunciado=f"Para reunir fondos, una promoción vendió {total} boletos de una rifa con un solo premio. La familia {familia} "
        f"compró {comprados} boletos. ¿Cuál es la probabilidad de que gane el premio? Escríbela como decimal.",
        respuesta=p,
        verifica=lambda v: v * total == comprados and 0 <= v <= 1,
        procedimiento=[
            f"Casos favorables: {comprados} boletos. Casos posibles: {total} boletos.",
            f"Fracción: {frac(comprados, total)}.",
            f"Decimal: ${comprados} \\div {total} = {num(p)}$.",
        ],
        explicacion="Cada boleto tiene la misma posibilidad de salir, por eso se divide la cantidad comprada entre el total vendido.",
        pistas=["Compara los boletos comprados con todos los vendidos."],
        tipo="numerica",
        tipo_error="procedimiento",
        errores=errores_tipicos(
            p, (Fraction(1, total), "interpretacion"), (Fraction(comprados, 100), "procedimiento"), (Fraction(total, comprados), "conceptual")
        ),
    )


@plantilla("C4.1", dificultad=2, examen=True)
def letras_examen(r):
    palabra = r.choice(["AREQUIPA", "CUSCO", "TRUJILLO", "MOQUEGUA", "PIURA", "TACNA", "CHIMBOTE", "LIMA", "TARAPOTO"])
    vocal = r.random() < 0.5
    elegidas = [c for c in palabra if (c in "AEIOU") == vocal]
    f, n = len(elegidas), len(palabra)
    p = Fraction(f, n)
    return Ejercicio(
        enunciado=f"Cada letra de la palabra **{palabra}** se escribe en una tarjeta y se mezclan todas. Se elige una tarjeta al azar. "
        f"¿Qué número representa la probabilidad de que {'' if vocal else '**no** '}tenga una vocal?",
        respuesta=Opcion(num(p), p),
        distractores=elegir_distractores(
            p,
            [
                (1 - p, "interpretacion"), (Fraction(f, 10), "conceptual"), (Fraction(1, n), "conceptual"),
                (Fraction(f + 1, n), "calculo"), (Fraction(f + 2, n), "calculo"),
            ],
            num,
        ),
        verifica=lambda v: v == 1 - Fraction(sum((c in "AEIOU") != vocal for c in palabra), n),
        procedimiento=[
            f"La palabra tiene {n} letras, contando las que se repiten.",
            f"{'Vocales' if vocal else 'Letras que no son vocales'}: {', '.join(elegidas)}. Son {f}.",
            f"Probabilidad: {frac(f, n)} $= {num(p)}$.",
        ],
        explicacion="Cada tarjeta es un caso posible, aunque la letra se repita.",
        pistas=["Cuenta todas las tarjetas, incluidas las de letras repetidas."],
        tipo="opcion",
        tipo_error="calculo",
    )


# --------------------------------------------------------------------------- C4.2


@plantilla("C4.2", dificultad=1)
def total_semana(r):
    producto, lugar = r.choice([
        ("empanadas", "el quiosco del colegio"), ("choclos con queso", "un puesto de la plaza"),
        ("vasos de chicha morada", "una bodega"), ("panes con palta", "la cafetería"),
    ])
    dias = DIAS[:5]
    ventas = [r.randint(12, 45) for _ in dias]
    total = sum(ventas)
    return Ejercicio(
        enunciado=f"La tabla muestra la cantidad de {producto} que vendió {lugar} en una semana. ¿Cuántas unidades vendió en total?",
        respuesta=total,
        verifica=lambda v: v - sum(ventas[:2]) - sum(ventas[2:]) == 0,
        procedimiento=[
            "Se suman los valores de la columna «Unidades».",
            f"${' + '.join(map(str, ventas))} = {total}$.",
        ],
        explicacion="El total de una tabla de frecuencias es la suma de todas las frecuencias.",
        pistas=["Suma la segunda columna.", "Agrupa primero los números que forman decenas."],
        tipo="tabla",
        tipo_error="calculo",
        unidad="unidades",
        visual={
            "tipo": "tabla", "titulo": "Ventas de la semana", "columnas": ["Día", "Unidades"],
            "filas": [[d.capitalize(), v] for d, v in zip(dias, ventas)],
        },
        errores=errores_tipicos(
            total, (total - ventas[-1], "calculo"), (total - ventas[0], "calculo"), (max(ventas), "interpretacion"), (total - 10, "calculo")
        ),
    )


@plantilla("C4.2", dificultad=1)
def frecuencia_faltante(r):
    tema, opciones = r.choice([
        ("cuál es su deporte favorito", ["Fútbol", "Vóley", "Básquet", "Natación"]),
        ("cómo llega al colegio", ["A pie", "En combi", "En mototaxi", "En bicicleta"]),
        ("cuál es su fruta preferida", ["Mango", "Plátano", "Granadilla", "Papaya"]),
        ("qué taller prefiere", ["Danza", "Ajedrez", "Teatro", "Robótica"]),
    ])
    votos = [r.randint(3, 14) for _ in opciones]
    falta = r.randrange(4)
    total, conocidos = sum(votos), sum(votos) - votos[falta]
    return Ejercicio(
        enunciado=f"Se preguntó a cada uno de los {total} estudiantes de un grado {tema}. Todos eligieron una sola opción. "
        f"En la tabla se borró un dato. ¿Cuántos eligieron «{opciones[falta]}»?",
        respuesta=votos[falta],
        verifica=lambda v: conocidos + v == total,
        procedimiento=[
            f"Respuestas conocidas: ${' + '.join(str(v) for i, v in enumerate(votos) if i != falta)} = {conocidos}$.",
            f"Dato que falta: ${total} - {conocidos} = {votos[falta]}$.",
        ],
        explicacion="Como cada estudiante eligió una opción, las frecuencias deben sumar el total de encuestados.",
        pistas=["¿Cuánto deben sumar todas las filas?", "Resta al total las respuestas conocidas."],
        tipo="tabla",
        tipo_error="procedimiento",
        unidad="estudiantes",
        visual={
            "tipo": "tabla", "titulo": f"Encuesta a {total} estudiantes", "columnas": ["Opción", "Estudiantes"],
            "filas": [[o, "?" if i == falta else v] for i, (o, v) in enumerate(zip(opciones, votos))],
        },
        errores=errores_tipicos(votos[falta], (conocidos, "interpretacion"), (total, "interpretacion"), (votos[falta] + 10, "calculo")),
    )


@plantilla("C4.2", dificultad=2)
def media_frecuencias(r):
    cosa, columna, unidad = r.choice([
        ("los goles que anotó un equipo en cada partido", "Goles", "goles"),
        ("la cantidad de hermanos de cada estudiante", "Hermanos", "hermanos"),
        ("los libros que leyó cada estudiante en el bimestre", "Libros", "libros"),
    ])
    total = r.choice([10, 20])
    valores = [0, 1, 2, 3, 4]
    cortes = sorted(r.sample(range(1, total), 4))
    f = [b - a for a, b in zip([0, *cortes], [*cortes, total])]
    suma = sum(v * n for v, n in zip(valores, f))
    media = Fraction(suma, total)
    return Ejercicio(
        enunciado=f"La tabla resume {cosa}. Calcula la media (promedio).",
        respuesta=media,
        verifica=lambda v: sum((x - v) * n for x, n in zip(valores, f)) == 0,
        procedimiento=[
            f"Se multiplica cada valor por su frecuencia: ${' + '.join(f'{v}({n})' for v, n in zip(valores, f))} = {suma}$.",
            f"Total de datos: ${' + '.join(map(str, f))} = {total}$.",
            f"Media: ${suma} \\div {total} = {num(media)}$.",
        ],
        explicacion="Cada valor se cuenta tantas veces como indica su frecuencia, por eso se multiplica antes de sumar.",
        pistas=["Un valor con frecuencia 3 aparece tres veces en los datos.", "Divide entre el total de datos, no entre el número de filas."],
        tipo="tabla",
        tipo_error="procedimiento",
        unidad=unidad,
        visual={
            "tipo": "tabla", "titulo": "Tabla de frecuencias", "columnas": [columna, "Frecuencia"],
            "filas": [[v, n] for v, n in zip(valores, f)],
        },
        errores=errores_tipicos(media, (Fraction(suma, 5), "procedimiento"), (Fraction(total, 5), "conceptual"), (2, "procedimiento")),
    )


@plantilla("C4.2", dificultad=2)
def porcentaje_tabla(r):
    total = r.choice([20, 25, 40, 50, 200])
    a = r.randint(total // 5, total // 2)
    b = r.randint(total // 10, total - a - total // 10)
    filas = [["Reciclaje", a], ["Huerto escolar", b], ["Periódico mural", total - a - b]]
    p = Fraction(a * 100, total)

    def texto(v):
        return f"{num(v) if Fraction(v).denominator in (1, 2) else num(v, 1)} %"

    return Ejercicio(
        enunciado="Cada estudiante se inscribió en un solo proyecto, como muestra la tabla. "
        "¿Qué porcentaje de los estudiantes eligió Reciclaje?",
        respuesta=Opcion(texto(p), p),
        distractores=elegir_distractores(
            p,
            [
                (Fraction(a), "interpretacion"), (100 - p, "interpretacion"), (Fraction(a * 100, total - a), "conceptual"),
                (Fraction(b * 100, total), "interpretacion"), (p + 10, "calculo"),
            ],
            texto,
        ),
        verifica=lambda v: v * total / 100 == a,
        procedimiento=[
            f"Total de estudiantes: ${a} + {b} + {total - a - b} = {total}$.",
            f"Fracción que eligió Reciclaje: {frac(a, total)}.",
            f"Porcentaje: ${a} \\div {total} \\times 100 = {num(p)}$ %.",
        ],
        explicacion="La frecuencia relativa en porcentaje compara la parte con el total de la tabla.",
        pistas=["Halla primero el total de inscritos.", "Divide la parte entre el total y multiplica por 100."],
        tipo="tabla",
        tipo_error="interpretacion",
        visual={"tipo": "tabla", "titulo": "Inscripción en proyectos", "columnas": ["Proyecto", "Estudiantes"], "filas": filas},
    )


@plantilla("C4.2", dificultad=3)
def dato_para_promedio(r):
    nombre = r.choice(NOMBRES)
    while True:
        media = r.randint(20, 45)
        datos = [r.randint(12, 55) for _ in range(4)]
        falta = media * 5 - sum(datos)
        if 10 <= falta <= 60 and falta != media:
            break
    return Ejercicio(
        enunciado=f"{nombre} leyó {enumerar([f'{m} minutos el {d}' for m, d in zip(datos, DIAS)])}. "
        f"Quiere que su promedio de lunes a viernes sea de {media} minutos. ¿Cuántos minutos debe leer el viernes?",
        respuesta=falta,
        verifica=lambda v: (sum(datos) + v) / 5 == media,
        procedimiento=[
            f"Para un promedio de {media} en 5 días se necesitan ${media} \\times 5 = {media * 5}$ minutos en total.",
            f"De lunes a jueves leyó ${' + '.join(map(str, datos))} = {sum(datos)}$ minutos.",
            f"Viernes: ${media * 5} - {sum(datos)} = {falta}$ minutos.",
        ],
        explicacion="El promedio multiplicado por la cantidad de datos da la suma total; con ella se encuentra el dato que falta.",
        pistas=["¿Cuántos minutos debe sumar en los cinco días?", "Resta lo que ya leyó de lunes a jueves."],
        tipo_error="procedimiento",
        unidad="minutos",
        errores=errores_tipicos(falta, (media, "conceptual"), (media * 5, "procedimiento"), (round(Fraction(sum(datos), 4), 2), "conceptual")),
    )


@plantilla("C4.2", dificultad=3)
def doble_entrada(r):
    mp, mc, vp, vc = (r.randint(4, 18) for _ in range(4))
    while vc in (vp, mc):
        vc = r.randint(4, 18)
    a, b, unidad = r.choice([("A pie", "En combi", "llegan en combi"), ("Danza", "Teatro", "eligieron teatro"), ("Mañana", "Tarde", "prefieren la tarde")])
    mujeres, primero, total = mp + mc, mp + vp, mp + mc + vp + vc
    return Ejercicio(
        enunciado=f"La tabla de doble entrada resume una encuesta, pero varios datos se borraron. ¿Cuántos varones {unidad}?",
        respuesta=vc,
        verifica=lambda v: mp + (mujeres - mp) + (primero - mp) + v == total,
        procedimiento=[
            f"Total de varones: ${total} - {mujeres} = {total - mujeres}$.",
            f"Varones en la columna «{a}»: ${primero} - {mp} = {vp}$.",
            f"Varones en la columna «{b}»: ${total - mujeres} - {vp} = {vc}$.",
        ],
        explicacion="En una tabla de doble entrada cada fila y cada columna debe sumar su total; eso permite completar los datos uno por uno.",
        pistas=["Empieza por la fila o columna a la que solo le falta un dato.", "Halla primero el total de varones."],
        tipo="tabla",
        tipo_error="procedimiento",
        unidad="varones",
        visual={
            "tipo": "tabla", "titulo": "Resultados de la encuesta", "columnas": ["", a, b, "Total"],
            "filas": [["Mujeres", mp, "?", mujeres], ["Varones", "?", "?", "?"], ["Total", primero, "?", total]],
        },
        errores=errores_tipicos(vc, (total - mujeres, "interpretacion"), (total - primero, "interpretacion"), (vp, "interpretacion"), (mc, "interpretacion")),
    )


@plantilla("C4.2", dificultad=2, examen=True)
def mediana_examen(r):
    edades = [12, 13, 14, 15, 16]
    while True:
        f = [r.randint(1, 9) for _ in edades]
        n = sum(f)
        lista = [e for e, k in zip(edades, f) for _ in range(k)]
        mediana = median(lista)
        if n % 2 and f.count(max(f)) == 1 and mediana != 14 and edades[f.index(max(f))] != mediana:
            break
    moda = edades[f.index(max(f))]
    resto = [(e, "calculo") for e in edades if e not in (moda, 14, mediana)]
    return Ejercicio(
        enunciado="La tabla muestra las edades de los integrantes de un club de ajedrez. ¿Cuál es la mediana de las edades?",
        respuesta=Opcion(f"{mediana} años", mediana),
        distractores=elegir_distractores(mediana, [(moda, "conceptual"), (14, "procedimiento"), *resto], lambda v: f"{v} años"),
        verifica=lambda v: sum(k for e, k in zip(edades, f) if e < v) <= n // 2 and sum(k for e, k in zip(edades, f) if e > v) <= n // 2,
        procedimiento=[
            f"Total de integrantes: ${' + '.join(map(str, f))} = {n}$.",
            f"La mediana ocupa la posición ${(n + 1) // 2}$ cuando las edades están ordenadas.",
            f"Al acumular frecuencias ({', '.join(str(sum(f[: i + 1])) for i in range(5))}), esa posición corresponde a {mediana} años.",
        ],
        explicacion="La mediana es el dato central de la lista ordenada y toma en cuenta cuántas veces se repite cada edad.",
        pistas=["Acumula las frecuencias hasta llegar a la posición central."],
        tipo="tabla",
        tipo_error="conceptual",
        visual={
            "tipo": "tabla", "titulo": "Club de ajedrez", "columnas": ["Edad (años)", "Integrantes"],
            "filas": [[e, k] for e, k in zip(edades, f)],
        },
    )


@plantilla("C4.2", dificultad=2, examen=True)
def recaudacion_examen(r):
    while True:
        precios = [Fraction(r.choice([3, 4, 5, 6, 7, 8, 9]), 2) for _ in range(3)]
        cantidades = [r.randint(6, 20) * 2 for _ in range(3)]
        ingresos = [p * c for p, c in zip(precios, cantidades)]
        if ingresos[0] - ingresos[1] >= 5 and cantidades[0] != cantidades[1]:
            break
    diferencia = ingresos[0] - ingresos[1]
    productos = r.choice([("Papa rellena", "Chicha morada", "Mazamorra"), ("Tamal", "Refresco", "Arroz con leche"), ("Picarones", "Emoliente", "Queque")])
    return Ejercicio(
        enunciado=f"Un aula vendió comida en la feria escolar. Según la tabla, ¿cuántos soles más se recaudaron por «{productos[0]}» "
        f"que por «{productos[1]}»?",
        respuesta=diferencia,
        verifica=lambda v: v + precios[1] * cantidades[1] == precios[0] * cantidades[0],
        procedimiento=[
            f"{productos[0]}: ${num(precios[0])} \\times {cantidades[0]} = {num(ingresos[0])}$ soles.",
            f"{productos[1]}: ${num(precios[1])} \\times {cantidades[1]} = {num(ingresos[1])}$ soles.",
            f"Diferencia: ${num(ingresos[0])} - {num(ingresos[1])} = {num(diferencia)}$ soles.",
        ],
        explicacion="Para saber cuánto se recauda por producto hay que combinar dos columnas: precio por cantidad.",
        pistas=["Calcula primero lo recaudado por cada producto."],
        tipo="tabla",
        tipo_error="procedimiento",
        unidad="soles",
        visual={
            "tipo": "tabla", "titulo": "Ventas en la feria", "columnas": ["Producto", "Precio", "Cantidad vendida"],
            "filas": [[p, soles(x), c] for p, x, c in zip(productos, precios, cantidades)],
        },
        errores=errores_tipicos(
            diferencia,
            (ingresos[0] + ingresos[1], "interpretacion"), (abs(cantidades[0] - cantidades[1]), "interpretacion"), (ingresos[0], "procedimiento"),
        ),
    )


# --------------------------------------------------------------------------- C4.3


@plantilla("C4.3", dificultad=1)
def interpretar_valor(r):
    p = Fraction(r.choice([0, 2, 5, 10, 50, 90, 95, 98, 100]), 100)
    suceso = r.choice([
        "que la combi de Mateo llegue a tiempo", "que salga premiado el boleto de Rosa",
        "que el equipo de Andrés gane su próximo partido", "que se corte la luz en el barrio de Yadira esta noche",
        "que Killa encuentre abierta la biblioteca",
    ])
    frases = [
        ("Es imposible que ocurra.", lambda x: x == 0),
        ("Puede ocurrir, pero es más probable que no ocurra.", lambda x: 0 < x < 1 - x),
        ("Es igual de probable que ocurra o que no ocurra.", lambda x: x == 1 - x),
        ("Es más probable que ocurra, aunque no es seguro.", lambda x: 1 - x < x < 1),
        ("Es seguro que ocurrirá.", lambda x: x == 1),
    ]
    correcta = next(f for f in frases if f[1](p))
    otras = r.sample([f for f in frases if f is not correcta], 3)
    return Ejercicio(
        enunciado=f"En un problema se indica que la probabilidad de {suceso} es {num(p)}. ¿Qué significa ese valor?",
        respuesta=Opcion(*correcta),
        distractores=[Opcion(texto, regla, "conceptual") for texto, regla in otras],
        verifica=lambda regla: regla(p),
        procedimiento=[
            "La probabilidad va de 0 (imposible) a 1 (seguro), y 0.5 está justo en el medio.",
            f"El valor {num(p)} " + {
                0: "es el extremo inferior de la escala.", 1: "es el extremo superior de la escala.", Fraction(1, 2): "está exactamente en el medio.",
            }.get(p, "está más cerca de 0 que de 1." if p < Fraction(1, 2) else "está más cerca de 1 que de 0."),
            f"Conclusión: {correcta[0][0].lower()}{correcta[0][1:]}",
        ],
        explicacion="Cuanto más cerca de 1 está la probabilidad, más esperable es el suceso; solo 0 y 1 expresan certeza.",
        pistas=["Ubica el número en una recta del 0 al 1.", "¿Qué valores indican certeza absoluta?"],
        tipo="opcion",
        tipo_error="conceptual",
    )


@plantilla("C4.3", dificultad=1)
def valor_de_suceso(r):
    n = r.choice([6, 8, 10, 12, 20])
    k = r.randint(1, n)
    texto, cumple = r.choice([
        (f"un número menor que {n + 1}", lambda x: x < n + 1), (f"un número mayor que {n}", lambda x: x > n),
        (f"el número {k}", lambda x: x == k), ("un número par", lambda x: x % 2 == 0), ("un número impar", lambda x: x % 2 == 1),
        ("un número mayor que 0", lambda x: x > 0),
    ])
    favorables = sum(map(cumple, range(1, n + 1)))
    p = Fraction(favorables, n)
    valores = [Fraction(0), Fraction(1, n), Fraction(1, 2), Fraction(1)]
    return Ejercicio(
        enunciado=f"Una bolsa tiene {n} bolillos numerados del 1 al {n}. Se saca uno al azar. "
        f"¿Qué valor expresa la probabilidad de obtener {texto}?",
        respuesta=Opcion(fraccion(p), p),
        distractores=[Opcion(fraccion(v), v, "conceptual") for v in valores if v != p],
        verifica=lambda v: v == 1 - Fraction(sum(not cumple(x) for x in range(1, n + 1)), n),
        procedimiento=[
            f"Se cuenta cuántos de los {n} bolillos cumplen la condición: {favorables}.",
            f"Probabilidad: {frac(favorables, n)}" + (f" $= {tex(p)}$." if p.denominator != n else "."),
        ],
        explicacion="Si ningún resultado cumple, la probabilidad es 0; si todos cumplen, es 1; en los demás casos queda entre ambos.",
        pistas=["¿Cumplen todos los números, algunos o ninguno?", "Compara los que cumplen con el total de bolillos."],
        tipo="opcion",
        tipo_error="conceptual",
    )


@plantilla("C4.3", dificultad=2)
def veces_esperadas(r):
    p = Fraction(r.choice([5, 10, 15, 20, 25, 30, 40]), 100)
    n = r.choice([40, 60, 80, 120, 160, 200])
    esperado = p * n
    nombre = r.choice(NOMBRES)
    return Ejercicio(
        enunciado=f"{nombre} atiende un juego de argollas en la kermés. La probabilidad de que un participante acierte es {num(p)}. "
        f"Si durante el día juegan {n} personas, ¿cuántos aciertos se esperan aproximadamente?",
        respuesta=esperado,
        verifica=lambda v: v / n == p,
        procedimiento=[
            f"Una probabilidad de {num(p)} significa que se esperan {num(p * 100)} aciertos por cada 100 jugadas.",
            f"Para {n} jugadas: ${num(p)} \\times {n} = {num(esperado)}$.",
        ],
        explicacion="La probabilidad anticipa lo que ocurre **aproximadamente** al repetir muchas veces; el resultado real puede variar un poco.",
        pistas=["¿Qué fracción de las jugadas debería acertar?", "Multiplica la probabilidad por la cantidad de jugadas."],
        tipo_error="interpretacion",
        unidad="aciertos",
        errores=errores_tipicos(esperado, (n - esperado, "interpretacion"), (p * 100, "conceptual"), (Fraction(n, 2), "conceptual")),
    )


@plantilla("C4.3", dificultad=2)
def pronostico_lluvia(r):
    k = r.choice([1, 2, 3, 4, 6, 7, 8, 9])
    ciudad = r.choice(["Huancayo", "Cajamarca", "Puno", "Cusco", "Huaraz", "Ayacucho"])
    p = Fraction(k, 10)
    certeza = (
        f"Lloverá con seguridad, porque {num(p)} es mayor que 0.5." if k > 5 else f"No lloverá, porque {num(p)} es menor que 0.5."
    )
    otros = [
        Opcion(f"Lloverá durante el {k * 10} % del día.", ("duración", k), "interpretacion"),
        Opcion(f"Lloverá en el {k * 10} % de la ciudad.", ("territorio", k), "interpretacion"),
        Opcion(certeza, ("certeza", k), "conceptual"),
        Opcion(f"En días con condiciones parecidas, se espera que llueva en {10 - k} de cada 10, aproximadamente.", ("frecuencia", 10 - k), "interpretacion"),
    ]
    return Ejercicio(
        enunciado=f"Un pronóstico indica que la probabilidad de lluvia para mañana en {ciudad} es {num(p)}. "
        "¿Cuál es la interpretación correcta?",
        respuesta=Opcion(
            f"En días con condiciones parecidas, se espera que llueva en {k} de cada 10, aproximadamente.", ("frecuencia", k)
        ),
        distractores=r.sample(otros, 3),
        verifica=lambda v: v[0] == "frecuencia" and Fraction(v[1], 10) == p,
        procedimiento=[
            f"{num(p)} equivale a {frac(k, 10)}: {k} de cada 10.",
            "La probabilidad se refiere a cuántas veces ocurre el suceso en situaciones parecidas, no a su duración ni a su extensión.",
            "Tampoco da certeza sobre un solo día.",
        ],
        explicacion="Una probabilidad se interpreta como una frecuencia esperada en muchas situaciones parecidas.",
        pistas=["Escribe el decimal como «tantos de cada 10».", "¿La probabilidad mide cuánto dura algo o cada cuánto ocurre?"],
        tipo="opcion",
        tipo_error="interpretacion",
    )


@plantilla("C4.3", dificultad=3)
def racha_moneda(r):
    k = r.randint(3, 7)
    cara, otra = r.choice([("cara", "sello"), ("sello", "cara")])
    nombre = r.choice(NOMBRES)
    racha = [s for s in product("cs", repeat=k + 1) if s[:k] == ("c",) * k]
    p = Fraction(sum(s[k] == "c" for s in racha), len(racha))
    return Ejercicio(
        enunciado=f"{nombre} lanzó una moneda equilibrada {k} veces y siempre salió {cara}. "
        f"¿Cuál es la probabilidad de que en el siguiente lanzamiento salga {cara} otra vez?",
        respuesta=Opcion(r"$\frac{1}{2}$, porque los lanzamientos anteriores no influyen.", lambda x: x == 1 - x),
        distractores=[
            Opcion(rf"Menor que $\frac{{1}}{{2}}$, porque ya toca que salga {otra}.", lambda x: x < 1 - x, "conceptual"),
            Opcion(r"Mayor que $\frac{1}{2}$, porque la moneda está en racha.", lambda x: x > 1 - x, "conceptual"),
            Opcion(
                rf"$\frac{{1}}{{{2 ** (k + 1)}}}$, porque se necesitan {k + 1} resultados iguales.",
                lambda x: x == Fraction(1, 2 ** (k + 1)), "interpretacion",
            ),
        ],
        verifica=lambda regla: regla(p),
        procedimiento=[
            "Cada lanzamiento es independiente: la moneda no guarda memoria de los anteriores.",
            "En el siguiente lanzamiento solo hay dos resultados posibles e igual de probables.",
            rf"Por eso la probabilidad de {cara} sigue siendo $\frac{{1}}{{2}}$.",
        ],
        explicacion=f"Obtener {k + 1} veces seguidas {cara} es raro **antes** de empezar, pero una vez que ya salieron {k}, solo falta un lanzamiento.",
        pistas=["¿La moneda puede recordar lo que salió antes?", "Pregúntate solo por el lanzamiento que falta."],
        tipo="opcion",
        tipo_error="conceptual",
    )


@plantilla("C4.3", dificultad=3)
def estimar_contenido(r):
    total = r.choice([5, 8, 10])
    real = r.randint(1, total - 1)
    while real * 2 == total:
        real = r.randint(1, total - 1)
    n = r.choice([200, 400])
    color = r.choice(["roja", "azul", "verde", "amarilla"])
    veces = n * real // total + r.choice([-7, -5, -3, 4, 6, 8])
    f = Fraction(veces, n)
    return Ejercicio(
        enunciado=f"Una bolsa cerrada contiene {total} bolas. Se saca una, se anota su color y se devuelve a la bolsa. "
        f"Tras repetirlo {n} veces, la bola fue {color} en {veces} ocasiones. ¿Cuántas bolas {COLOR[color]} es más razonable pensar que hay?",
        respuesta=real,
        verifica=lambda v: v.denominator == 1 and all(abs(v / total - f) < abs(Fraction(k, total) - f) for k in range(total + 1) if k != v),
        procedimiento=[
            f"Frecuencia relativa: ${veces} \\div {n} {redondeo(f)}$.",
            f"Esa frecuencia se aproxima a la probabilidad, que es «bolas {COLOR[color]}» sobre {total}.",
            f"${veces} \\div {n} \\times {total} {redondeo(f * total, 1)}$, y el entero más cercano es {real}.",
        ],
        explicacion="Al repetir muchas veces, la frecuencia relativa se acerca a la probabilidad; así se puede estimar lo que no se ve.",
        pistas=["¿Qué parte de las extracciones dio ese color?", f"Aplica esa parte a las {total} bolas y redondea."],
        tipo="numerica",
        tipo_error="interpretacion",
        unidad="bolas",
        errores=errores_tipicos(real, (total - real, "interpretacion"), (veces, "interpretacion")),
    )


@plantilla("C4.3", dificultad=2, examen=True)
def prendas_examen(r):
    p = Fraction(r.choice([2, 4, 6, 8]), 100)
    n = r.choice([150, 200, 250, 300, 350, 450])
    esperado = p * n
    prenda = r.choice(["polos", "chompas", "buzos escolares"])
    return Ejercicio(
        enunciado=f"En un taller textil, la probabilidad de que una prenda salga con fallas es {num(p)}. "
        f"Si se confecciona un lote de {n} {prenda}, ¿cuántas prendas con fallas se espera encontrar aproximadamente?",
        respuesta=esperado,
        verifica=lambda v: Fraction(v) * 100 == p * 100 * n,
        procedimiento=[
            f"{num(p)} significa {num(p * 100)} prendas con fallas por cada 100.",
            f"En {n} prendas: ${num(p)} \\times {n} = {num(esperado)}$.",
        ],
        explicacion="El valor esperado se obtiene al aplicar la probabilidad al total de repeticiones.",
        pistas=["¿Cuántas fallas habría en 100 prendas?"],
        tipo_error="interpretacion",
        unidad="prendas",
        errores=errores_tipicos(esperado, (p * 100, "conceptual"), (n - esperado, "interpretacion"), (esperado * 10, "calculo")),
    )


@plantilla("C4.3", dificultad=2, examen=True)
def afirmacion_tiros_examen(r):
    p = r.choice([Fraction(3, 5), Fraction(7, 10), Fraction(3, 4), Fraction(4, 5), Fraction(2, 5), Fraction(3, 10), Fraction(1, 4), Fraction(1, 5)])
    a, b = p.numerator, p.denominator
    nombre = r.choice(NOMBRES)
    tiro = r.choice(["un tiro libre de básquet", "un tiro de tres puntos", "un penal"])
    frases = [
        ("Acertar es más probable que fallar, pero podría fallar.", lambda x: 1 - x < x < 1, "interpretacion"),
        ("Fallar es más probable que acertar, pero podría acertar.", lambda x: 0 < x < 1 - x, "interpretacion"),
        (
            f"De sus próximos {b} tiros acertará exactamente {a}.",
            lambda x: comb(b, a) * x**a * (1 - x) ** (b - a) == 1, "conceptual",
        ),
        ("Acertar y fallar son igual de probables, porque solo hay dos resultados.", lambda x: x == 1 - x, "conceptual"),
    ]
    correcta = next(f for f in frases if f[1](p))
    mas = p > Fraction(1, 2)
    return Ejercicio(
        enunciado=f"La probabilidad de que {nombre} acierte {tiro} es {fraccion(p)}. ¿Qué afirmación es correcta?",
        respuesta=Opcion(correcta[0], correcta[1]),
        distractores=[Opcion(*f) for f in frases if f is not correcta],
        verifica=lambda regla: regla(p),
        procedimiento=[
            f"Probabilidad de acertar: {fraccion(p)}. Probabilidad de fallar: $1 - {tex(p)} = {tex(1 - p)}$.",
            f"Como ${tex(p)} {'>' if mas else '<'} {tex(1 - p)}$, es más probable que {'acierte' if mas else 'falle'}.",
            "Ninguna de las dos probabilidades es 0, así que ambos resultados pueden ocurrir.",
        ],
        explicacion="La probabilidad expresa una tendencia a lo largo de muchos intentos; no asegura el resultado de unos pocos.",
        pistas=["Compara la probabilidad de acertar con la de fallar."],
        tipo="opcion",
        tipo_error="conceptual",
    )


# --------------------------------------------------------------------------- C4.4

SERIES = [
    ("Vasos de emoliente vendidos", "los vasos de emoliente que vendió Rosa cada día", "vasos de emoliente", "vendió Rosa", DIAS, "vasos"),
    ("Pasajeros en mototaxi", "los pasajeros que llevó Luis en su mototaxi cada día", "pasajeros", "llevó Luis", DIAS, "pasajeros"),
    ("Sacos de quinua vendidos", "los sacos de quinua que vendió una cooperativa cada mes", "sacos de quinua", "vendió la cooperativa", MESES, "sacos"),
    ("Libros prestados", "los libros que prestó la biblioteca escolar cada mes", "libros", "prestó la biblioteca", MESES, "libros"),
    ("Visitantes del museo", "los visitantes que recibió el museo del pueblo cada mes", "visitantes", "recibió el museo", MESES, "visitantes"),
]


def en(x):
    return f"el {x}" if x in DIAS else f"en {x}"


def grafico_lineas(titulo, x, valores, eje_y, nombre=None):
    return {
        "tipo": "lineas", "titulo": titulo, "x": [e.capitalize() for e in x], "ejeY": eje_y[0].upper() + eje_y[1:],
        "ejeX": "Día" if x[0] in DIAS else "Mes" if x[0] in MESES else "",
        "series": [{"nombre": nombre or eje_y.capitalize(), "valores": valores}],
    }


@plantilla("C4.4", dificultad=1)
def leer_punto(r):
    titulo, frase, cosa, verbo, x, corto = r.choice(SERIES)
    valores = r.sample(range(20, 85, 5), 6)
    i = r.randrange(6)
    vecinos = [(valores[j], "grafico") for j in (i - 1, i + 1) if 0 <= j < 6]
    return Ejercicio(
        enunciado=f"El gráfico muestra {frase}. ¿Cuántos {cosa} {verbo} {en(x[i])}?",
        respuesta=valores[i],
        verifica=lambda v: {a: b for a, b in zip(x, valores)}[x[i]] == v,
        procedimiento=[
            f"Se ubica «{x[i].capitalize()}» en el eje horizontal y se sube hasta el punto de la línea.",
            f"Desde el punto se mira hacia el eje vertical: marca {valores[i]}.",
        ],
        explicacion="Cada punto relaciona un momento (eje horizontal) con una cantidad (eje vertical).",
        pistas=["Busca primero el momento en el eje horizontal.", "Observa a qué altura está el punto."],
        tipo="grafico",
        tipo_error="grafico",
        unidad=corto,
        visual=grafico_lineas(titulo, x, valores, corto),
        errores=errores_tipicos(valores[i], *vecinos),
    )


@plantilla("C4.4", dificultad=1)
def punto_extremo(r):
    titulo, frase, cosa, verbo, x, corto = r.choice(SERIES)
    valores = r.sample(range(20, 85, 5), 6)
    maximo = r.random() < 0.5
    orden = sorted(range(6), key=lambda i: valores[i], reverse=maximo)
    i, opuesto = orden[0], orden[-1]
    signo = 1 if maximo else -1
    otros = [(opuesto, "interpretacion"), (orden[1], "grafico"), (orden[2], "grafico")]
    return Ejercicio(
        enunciado=f"El gráfico muestra {frase}. ¿{'Qué día' if x is DIAS else 'En qué mes'} {verbo} {'más' if maximo else 'menos'} {cosa}?",
        respuesta=Opcion(x[i].capitalize(), i),
        distractores=[Opcion(x[j].capitalize(), j, e) for j, e in otros],
        verifica=lambda j: all(signo * valores[j] >= signo * v for v in valores),
        procedimiento=[
            f"Se busca el punto más {'alto' if maximo else 'bajo'} de la línea.",
            f"Ese punto corresponde a {valores[i]} {corto} y está sobre «{x[i].capitalize()}».",
        ],
        explicacion="En un gráfico de líneas, el punto más alto indica el valor máximo y el más bajo, el mínimo.",
        pistas=[f"Recorre la línea y detente en el punto más {'alto' if maximo else 'bajo'}.", "Baja desde ese punto hasta el eje horizontal."],
        tipo="grafico",
        tipo_error="grafico",
        visual=grafico_lineas(titulo, x, valores, corto),
    )


@plantilla("C4.4", dificultad=2)
def diferencia_puntos(r):
    titulo, frase, cosa, verbo, x, corto = r.choice(SERIES)
    valores = r.sample(range(20, 95, 5), 6)
    i, j = r.sample(range(6), 2)
    if valores[i] > valores[j]:
        i, j = j, i
    d = valores[j] - valores[i]
    return Ejercicio(
        enunciado=f"El gráfico muestra {frase}. ¿Cuántos {cosa} más {verbo} {en(x[j])} que {en(x[i])}?",
        respuesta=d,
        verifica=lambda v: valores[i] + v == valores[j],
        procedimiento=[
            f"Lectura de «{x[j].capitalize()}»: {valores[j]}. Lectura de «{x[i].capitalize()}»: {valores[i]}.",
            f"Diferencia: ${valores[j]} - {valores[i]} = {d}$.",
        ],
        explicacion="Para comparar dos momentos se leen ambos valores en el eje vertical y se restan.",
        pistas=["Lee los dos valores antes de operar.", "«Cuántos más» se responde con una resta."],
        tipo="grafico",
        tipo_error="grafico",
        unidad=corto,
        visual=grafico_lineas(titulo, x, valores, corto),
        errores=errores_tipicos(d, (valores[i] + valores[j], "interpretacion"), (valores[j], "procedimiento"), (d + 5, "grafico"), (d - 5, "grafico")),
    )


@plantilla("C4.4", dificultad=2)
def mayor_aumento(r):
    titulo, frase, cosa, _, x, corto = r.choice(SERIES)
    while True:
        valores = r.sample(range(20, 95, 5), 6)
        cambios = [b - a for a, b in zip(valores, valores[1:])]
        mejor = max(cambios)
        if mejor > 0 and cambios.count(mejor) == 1 and min(cambios) < 0:
            break
    i, peor = cambios.index(mejor), cambios.index(min(cambios))
    hacia_maximo = max(valores.index(max(valores)) - 1, 0)

    def texto(k):
        return f"De {x[k]} a {x[k + 1]}"

    return Ejercicio(
        enunciado=f"El gráfico muestra {frase}. ¿En qué tramo se produjo el mayor aumento?",
        respuesta=Opcion(texto(i), i),
        distractores=elegir_distractores(
            i, [(peor, "interpretacion"), (hacia_maximo, "conceptual"), *((k, "grafico") for k in range(5))], texto
        ),
        verifica=lambda k: all(valores[k + 1] - valores[k] > valores[m + 1] - valores[m] for m in range(5) if m != k),
        procedimiento=[
            "Cambios entre momentos seguidos: " + "; ".join(f"{texto(k).lower()}, ${c:+d}$" for k, c in enumerate(cambios)) + ".",
            f"El mayor aumento es ${mejor:+d}$: {texto(i).lower()}.",
        ],
        explicacion="El mayor aumento está en el tramo que sube con más inclinación, que no siempre termina en el punto más alto.",
        pistas=["Fíjate solo en los tramos que suben.", "Compara cuánto sube cada tramo, no a qué altura llega."],
        tipo="grafico",
        tipo_error="grafico",
        visual=grafico_lineas(titulo, x, valores, corto),
    )


@plantilla("C4.4", dificultad=2)
def elegir_grafico(r):
    cosa, eje, inicio = r.choice([
        ("el nivel de agua de un tanque", "Nivel (cm)", 60), ("la cantidad de personas en un mercado", "Personas", 80),
        ("la temperatura dentro de un horno de pan", "Temperatura (°C)", 100),
    ])
    h = r.choice([6, 7, 8, 9])
    horas = [f"{h + i}:00" for i in range(4)]
    frases = {1: "subió", 0: "se mantuvo igual", -1: "bajó"}
    ordenes = list(permutations((1, 0, -1)))
    a, b, c = patron = r.choice(ordenes)
    opuesto = (-a, -b, -c)
    otros = r.sample([o for o in ordenes if o not in (patron, opuesto)], 2)

    def opcion(signos, error=""):
        valores = [inicio]
        for s, paso in zip(signos, (30, 40, 20)):
            valores.append(valores[-1] + s * paso)
        visual = grafico_lineas("", horas, valores, eje, nombre=eje)
        return Opcion("", valores, error, {**visual, "ejeX": "Hora", "alt": f"Valores: {', '.join(map(str, valores))}"})

    return Ejercicio(
        enunciado=f"Se observó {cosa} durante tres horas. En la primera hora {frases[a]}, en la segunda {frases[b]} y en la tercera "
        f"{frases[c]}. La observación empezó a las {horas[0]}. ¿Qué gráfico representa la situación?",
        respuesta=opcion(patron),
        distractores=[opcion(opuesto, "grafico"), *(opcion(o, "interpretacion") for o in otros)],
        verifica=lambda v: [(y > x) - (y < x) for x, y in zip(v, v[1:])] == list(patron),
        procedimiento=[
            "Un tramo que sube indica aumento; uno horizontal, que no hubo cambio; uno que baja, disminución.",
            f"La línea debe tener, en orden: {', '.join({1: 'un tramo que sube', 0: 'un tramo horizontal', -1: 'un tramo que baja'}[s] for s in patron)}.",
        ],
        explicacion="La inclinación de cada tramo cuenta qué ocurrió en ese intervalo, y el orden de los tramos sigue el orden del tiempo.",
        pistas=["Dibuja con el dedo la forma que describe el texto.", "¿Cómo se ve un tramo en el que nada cambia?"],
        tipo="imagen",
        tipo_error="grafico",
    )


@plantilla("C4.4", dificultad=3)
def comparar_series(r):
    producto = r.choice(["cuadernos", "panes", "jugos", "helados"])
    while True:
        norte, sur = ([r.randrange(20, 85, 5) for _ in MESES] for _ in range(2))
        veces = sum(a > b for a, b in zip(norte, sur))
        if veces in (1, 2, 4, 5) and all(a != b for a, b in zip(norte, sur)):
            break
    meses = [m for m, a, b in zip(MESES, norte, sur) if a > b]
    return Ejercicio(
        enunciado=f"El gráfico compara los {producto} que vendieron dos bodegas. ¿En cuántos meses la bodega Norte vendió más que la bodega Sur?",
        respuesta=veces,
        verifica=lambda v: v + sum(b > a for a, b in zip(norte, sur)) == len(MESES),
        procedimiento=[
            "En cada mes se compara qué línea está más arriba.",
            f"La línea de Norte está por encima en: {enumerar(meses) if len(meses) > 1 else meses[0]}.",
            f"Son {veces} meses." if veces > 1 else "Es 1 mes.",
        ],
        explicacion="Cuando hay dos líneas, la que está más arriba en un mes tiene el valor mayor en ese mes.",
        pistas=["Usa la leyenda para saber qué línea es cada bodega.", "Revisa los meses uno por uno."],
        tipo="grafico",
        tipo_error="grafico",
        unidad="meses",
        visual={
            "tipo": "lineas", "titulo": f"Venta de {producto}", "x": [m.capitalize() for m in MESES], "ejeX": "Mes", "ejeY": "Unidades",
            "series": [{"nombre": "Norte", "valores": norte}, {"nombre": "Sur", "valores": sur}],
        },
        errores=errores_tipicos(veces, (6 - veces, "interpretacion"), (6, "interpretacion")),
    )


@plantilla("C4.4", dificultad=3)
def aumento_porcentual(r):
    titulo, frase, _, _, x, corto = r.choice(SERIES)
    inicio, fin = r.choice([(40, 50), (40, 60), (50, 60), (60, 75), (50, 80), (20, 35), (25, 40), (40, 70), (80, 100), (50, 75), (60, 90)])
    medios = [r.randrange(20, 100, 5) for _ in range(4)]
    valores = [inicio, *medios, fin]
    p = Fraction((fin - inicio) * 100, inicio)
    return Ejercicio(
        enunciado=f"El gráfico muestra {frase}. ¿En qué porcentaje aumentó la cantidad entre {'el ' if x is DIAS else ''}{x[0]} y {'el ' if x is DIAS else ''}{x[-1]}?",
        respuesta=p,
        verifica=lambda v: inicio * (1 + v / 100) == fin,
        procedimiento=[
            f"Valor inicial ({x[0]}): {inicio}. Valor final ({x[-1]}): {fin}.",
            f"Aumento: ${fin} - {inicio} = {fin - inicio}$.",
            f"Respecto del inicio: ${fin - inicio} \\div {inicio} \\times 100 = {num(p)}$ %.",
        ],
        explicacion="El porcentaje de aumento se calcula siempre respecto del valor inicial.",
        pistas=["Solo importan el primer y el último punto.", "¿Respecto de qué valor se mide el aumento?"],
        tipo="grafico",
        tipo_error="formula",
        unidad="%",
        visual=grafico_lineas(titulo, x, valores, corto),
        errores=errores_tipicos(
            p,
            (fin - inicio, "interpretacion"), (round(Fraction((fin - inicio) * 100, fin), 2), "formula"), (Fraction(fin * 100, inicio), "procedimiento"),
        ),
    )


@plantilla("C4.4", dificultad=2, examen=True)
def temperatura_examen(r):
    horas = ["6:00", "9:00", "12:00", "15:00", "18:00", "21:00"]
    pico = r.choice([2, 3])
    t = [r.randint(2, 6)]
    for i in range(1, 6):
        t.append(t[-1] + r.randint(2, 5) if i <= pico else t[-1] - r.randint(2, 4))
    datos = dict(zip(horas, t))
    i = r.randrange(pico)
    j = r.randrange(pico, 5)
    sube, baja = t[i + 1] - t[i], t[j] - t[j + 1]
    h1, h2, h3, h4 = horas[i], horas[i + 1], horas[j], horas[j + 1]
    ciertas = [
        (f"Entre las {h1} y las {h2} la temperatura subió {sube} °C.", lambda d: d[h2] - d[h1] == sube),
        (f"Entre las {h3} y las {h4} la temperatura bajó {baja} °C.", lambda d: d[h3] - d[h4] == baja),
        (f"La temperatura más alta se registró a las {horas[pico]}.", lambda d: max(d, key=d.get) == horas[pico]),
    ]
    otra = horas[5 - pico]
    falsas = [
        Opcion(f"Entre las {h1} y las {h2} la temperatura subió {t[i + 1]} °C.", lambda d: d[h2] - d[h1] == t[i + 1], "interpretacion"),
        Opcion(f"Entre las {h3} y las {h4} la temperatura subió {baja} °C.", lambda d: d[h4] - d[h3] == baja, "grafico"),
        Opcion(f"La temperatura más alta se registró a las {otra}.", lambda d: max(d, key=d.get) == otra, "grafico"),
    ]
    correcta = r.choice(ciertas)
    return Ejercicio(
        enunciado="El gráfico muestra la temperatura registrada durante un día en un pueblo de la sierra. ¿Qué afirmación es correcta?",
        respuesta=Opcion(*correcta),
        distractores=falsas,
        verifica=lambda regla: regla(datos),
        procedimiento=[
            "Se leen los puntos: " + ", ".join(f"{v} °C a las {h}" for h, v in datos.items()) + ".",
            f"La temperatura sube hasta las {horas[pico]} y después baja.",
            f"Al comprobar cada afirmación con esos valores, la correcta es: «{correcta[0]}»",
        ],
        explicacion="Para evaluar una afirmación sobre un gráfico hay que comprobarla con los valores leídos, distinguiendo el valor del cambio.",
        pistas=["Lee los dos valores de cada intervalo y réstalos."],
        tipo="grafico",
        tipo_error="grafico",
        visual={
            "tipo": "lineas", "titulo": "Temperatura durante el día", "x": horas, "ejeX": "Hora", "ejeY": "Temperatura (°C)",
            "series": [{"nombre": "Temperatura", "valores": t}],
        },
    )


@plantilla("C4.4", dificultad=2, examen=True)
def promedio_grafico_examen(r):
    while True:
        v = [r.randrange(10, 41, 2) for _ in range(5)]
        if sum(v) % 5 == 0 and len(set(v)) > 3:
            break
    media = sum(v) // 5
    actividad = r.choice(["a un taller de danza", "al club de ajedrez", "a las asesorías de Matemática"])
    return Ejercicio(
        enunciado=f"El gráfico muestra cuántos estudiantes asistieron {actividad} durante cinco semanas. ¿Cuál fue el promedio de asistencia por semana?",
        respuesta=media,
        verifica=lambda x: sum(a - x for a in v) == 0,
        procedimiento=[
            f"Se leen los cinco puntos: {enumerar([str(a) for a in v])}.",
            f"Suma: ${' + '.join(map(str, v))} = {sum(v)}$.",
            f"Promedio: ${sum(v)} \\div 5 = {media}$ estudiantes.",
        ],
        explicacion="Los puntos del gráfico son datos como los de una tabla: se leen, se suman y se dividen entre la cantidad de semanas.",
        pistas=["Anota el valor de cada semana antes de calcular."],
        tipo="grafico",
        tipo_error="procedimiento",
        unidad="estudiantes",
        visual={
            "tipo": "lineas", "titulo": "Asistencia semanal", "x": [f"Sem. {i}" for i in range(1, 6)], "ejeX": "Semana", "ejeY": "Estudiantes",
            "series": [{"nombre": "Asistentes", "valores": v}],
        },
        errores=errores_tipicos(
            media, (sum(v), "procedimiento"), (Fraction(max(v) + min(v), 2), "conceptual"), (median(v), "conceptual"), (max(v), "interpretacion")
        ),
    )


# --------------------------------------------------------------------------- C4.5


@plantilla("C4.5", dificultad=1)
def color_extremo(r):
    colores = sorted(r.sample(list(COLOR), 4))
    cuentas = dict(zip(colores, r.sample(range(1, 9), 4)))
    mas = r.random() < 0.5
    orden = sorted(colores, key=cuentas.get, reverse=mas)
    correcto, signo = orden[0], 1 if mas else -1
    detalle = enumerar([bolas(n, c) for c, n in cuentas.items()])
    total = sum(cuentas.values())
    return Ejercicio(
        enunciado=f"En una bolsa hay {detalle}. Se saca una sin mirar. ¿Qué color es {'más' if mas else 'menos'} probable obtener?",
        respuesta=Opcion(tono(correcto).capitalize(), correcto),
        distractores=[
            Opcion(tono(c).capitalize(), c, e) for c, e in zip(orden[1:], ("calculo", "calculo", "interpretacion"))
        ],
        verifica=lambda c: all(signo * Fraction(cuentas[c], total) >= signo * Fraction(n, total) for n in cuentas.values()),
        procedimiento=[
            f"Todas las bolas tienen la misma posibilidad de salir, y en total hay {total}.",
            f"El color con {'más' if mas else 'menos'} bolas es el {tono(correcto)}: {bolas(cuentas[correcto], correcto)}, con probabilidad {frac(cuentas[correcto], total)}.",
        ],
        explicacion="Si el total es el mismo, el color con más bolas es el más probable y el que tiene menos, el menos probable.",
        pistas=["Compara la cantidad de bolas de cada color."],
        tipo="opcion",
        tipo_error="interpretacion",
        visual={"tipo": "urna", "bolas": cuentas},
    )


@plantilla("C4.5", dificultad=1)
def suceso_mas_probable(r):
    n = r.choice([6, 8, 10, 12])
    mas = r.random() < 0.5
    signo = 1 if mas else -1
    while True:
        cuatro = [(t, c, sum(map(c, range(1, n + 1)))) for t, c in r.sample(sucesos(n), 4)]
        cuatro.sort(key=lambda s: signo * s[2], reverse=True)
        if cuatro[0][2] != cuatro[1][2]:
            break
    mejor = cuatro[0]
    return Ejercicio(
        enunciado=f"{r.choice(NOMBRES)} lanza un dado equilibrado de {n} caras, numeradas del 1 al {n}. "
        f"¿Cuál de estos sucesos es **{'más' if mas else 'menos'}** probable?",
        respuesta=Opcion(f"Obtener {mejor[0]}", mejor[1]),
        distractores=[
            Opcion(f"Obtener {t}", c, "interpretacion" if i == 2 else "calculo") for i, (t, c, _) in enumerate(cuatro[1:])
        ],
        verifica=lambda c: all(
            signo * len([x for x in range(1, n + 1) if c(x)]) >= signo * len([x for x in range(1, n + 1) if otro(x)]) for _, otro, _ in cuatro
        ),
        procedimiento=[
            "Se cuentan los resultados favorables de cada suceso: " + "; ".join(f"{t}, {k}" for t, _, k in cuatro) + ".",
            f"Todos se comparan con el mismo total, {n}. El {'mayor' if mas else 'menor'} conteo es {mejor[2]}: {mejor[0]}.",
        ],
        explicacion="Con el mismo experimento basta comparar cuántos resultados favorecen a cada suceso.",
        pistas=["Escribe los resultados que favorecen a cada suceso.", "Compara cuántos son, no qué tan grandes son los números."],
        tipo="opcion",
        tipo_error="calculo",
    )


@plantilla("C4.5", dificultad=2)
def dos_bolsas(r):
    pares = [
        ((3, 2), (5, 5)), ((2, 3), (4, 8)), ((3, 5), (5, 15)), ((4, 4), (3, 2)), ((2, 2), (6, 9)), ((3, 6), (2, 4)),
        ((4, 6), (2, 3)), ((5, 3), (6, 6)), ((1, 3), (2, 8)), ((6, 4), (3, 1)), ((2, 6), (3, 9)), ((4, 1), (6, 4)),
    ]
    (ra, oa), (rb, ob) = r.sample(r.choice(pares), 2)
    color, otro = r.sample(["roja", "azul", "verde", "amarilla"], 2)
    ta, tb = ra + oa, rb + ob
    relacion = {"A": ra * tb > rb * ta, "B": ra * tb < rb * ta, "=": ra * tb == rb * ta}
    textos = {
        "A": "En la bolsa A", "B": "En la bolsa B", "=": "Es igual de probable en las dos",
        "?": "No se puede comparar, porque tienen distinta cantidad de bolas",
    }
    pa, pb = Fraction(ra, ta), Fraction(rb, tb)
    correcta = "A" if pa > pb else "B" if pb > pa else "="
    cierre = {"A": "La bolsa A da la probabilidad mayor.", "B": "La bolsa B da la probabilidad mayor.", "=": "Las dos probabilidades son iguales."}
    return Ejercicio(
        enunciado=f"Observa el contenido de dos bolsas. Se saca una bola de una de ellas sin mirar. ¿En cuál es más probable obtener una bola {color}?",
        respuesta=Opcion(textos[correcta], correcta),
        distractores=[Opcion(t, k, "conceptual") for k, t in textos.items() if k != correcta],
        verifica=lambda k: relacion.get(k, False),
        procedimiento=[
            f"Bolsa A: {frac(ra, ta)} ${redondeo(pa, 3)}$.",
            f"Bolsa B: {frac(rb, tb)} ${redondeo(pb, 3)}$.",
            cierre[correcta],
        ],
        explicacion="Cuando los totales son distintos no basta contar bolas del color: hay que comparar las fracciones.",
        pistas=["Halla el total de bolas de cada bolsa.", "Compara las fracciones, no las cantidades."],
        tipo="tabla",
        tipo_error="conceptual",
        visual={
            "tipo": "tabla", "titulo": "Contenido de las bolsas", "columnas": ["Bolsa", f"Bolas {COLOR[color]}", f"Bolas {COLOR[otro]}"],
            "filas": [["A", ra, oa], ["B", rb, ob]],
        },
    )


@plantilla("C4.5", dificultad=2)
def ruletas_imagen(r):
    while True:
        ruletas = [(r.randint(1, n - 1), n) for n in r.sample([3, 4, 5, 6, 8, 10], 4)]
        ruletas.sort(key=lambda t: Fraction(*t), reverse=True)
        if len({Fraction(*t) for t in ruletas}) == 4 and ruletas[0][0] != max(g for g, _ in ruletas):
            break
    color, otro = r.sample(["verde", "roja", "azul", "amarilla", "morada"], 2)
    mas_sectores = max(ruletas, key=lambda t: t[0])

    def opcion(t, error=""):
        g, n = t
        visual = {
            "tipo": "ruleta", "sectores": [{"texto": tono(color), "color": color, "n": g}, {"texto": tono(otro), "color": otro, "n": n - g}],
            "alt": f"Ruleta de {n} sectores iguales: {g} de color {tono(color)} y {n - g} de color {tono(otro)}",
        }
        return Opcion("", t, error, visual)

    g, n = ruletas[0]
    return Ejercicio(
        enunciado=f"Cada ruleta tiene sectores iguales de dos colores: {tono(color)} y {tono(otro)}. {r.choice(NOMBRES)} gana si la flecha "
        f"se detiene en el color {tono(color)}. ¿Qué ruleta le conviene elegir?",
        respuesta=opcion(ruletas[0]),
        distractores=[opcion(t, "conceptual" if t == mas_sectores else "interpretacion") for t in ruletas[1:]],
        verifica=lambda t: all(t[0] * m >= k * t[1] for k, m in ruletas),
        procedimiento=[
            f"Fracción de color {tono(color)} en cada ruleta: " + ", ".join(frac(*t) for t in ruletas) + ".",
            f"La mayor es {frac(g, n)} ${redondeo(Fraction(g, n))}$.",
        ],
        explicacion="La probabilidad depende de la parte del círculo que ocupa el color, no de la cantidad de sectores.",
        pistas=["Estima qué parte del círculo ocupa el color en cada ruleta.", "Escribe la fracción de cada ruleta y compáralas."],
        tipo="imagen",
        tipo_error="conceptual",
    )


@plantilla("C4.5", dificultad=3)
def suma_dados(r):
    mas = r.random() < 0.5
    signo = 1 if mas else -1
    formas = {s: [(a, b) for a, b in product(range(1, 7), repeat=2) if a + b == s] for s in range(2, 13)}
    while True:
        sumas = r.sample(range(2, 13), 4)
        sumas.sort(key=lambda s: signo * len(formas[s]), reverse=True)
        if len(formas[sumas[0]]) != len(formas[sumas[1]]):
            break
    s = sumas[0]
    trampa = max(sumas) if mas else min(sumas)
    apuestas = dict(zip(sumas, r.sample(NOMBRES, 4)))
    detalle = enumerar([f"{apuestas[k]} eligió {k}" for k in r.sample(sumas, 4)])
    return Ejercicio(
        enunciado=f"En un juego se lanzan dos dados de 6 caras y se suman los puntos. Gana quien haya elegido la suma que salga: {detalle}. "
        f"¿Quién tiene **{'más' if mas else 'menos'}** probabilidad de ganar?",
        respuesta=Opcion(apuestas[s], s),
        distractores=[Opcion(apuestas[k], k, "conceptual" if k == trampa else "calculo") for k in sumas[1:]],
        verifica=lambda k: all(signo * (6 - abs(k - 7)) >= signo * (6 - abs(m - 7)) for m in sumas),
        procedimiento=[
            "Con dos dados hay $6 \\times 6 = 36$ resultados igual de probables.",
            "Formas de obtener cada suma: " + "; ".join(f"suma {k}, {len(formas[k])}" for k in sorted(sumas)) + ".",
            f"La suma {s} se logra con " + ", ".join(f"({a}; {b})" for a, b in formas[s]) + f": probabilidad {frac(len(formas[s]), 36)}. Es la elección de {apuestas[s]}.",
        ],
        explicacion="No todas las sumas son igual de probables: las cercanas a 7 se obtienen de más maneras que las de los extremos.",
        pistas=["Escribe las parejas de puntos que dan cada suma.", "La pareja (2; 5) es distinta de la (5; 2)."],
        tipo="opcion",
        tipo_error="conceptual",
    )


@plantilla("C4.5", dificultad=3)
def agregar_bolas(r):
    colores = r.sample(["roja", "azul", "verde", "amarilla", "blanca", "negra"], 3)
    propias = r.randint(2, 6)
    b, c = r.randint(3, 8), r.randint(2, 7)
    while b + c <= propias + 1:
        b += 1
    color = colores[0]
    minimo = b + c - propias + 1
    detalle = enumerar([bolas(n, k) for n, k in zip((propias, b, c), colores)])
    return Ejercicio(
        enunciado=f"Una bolsa contiene {detalle}. Se quiere que la probabilidad de sacar una bola {color} sea **mayor** "
        f"que la de sacar una bola de otro color. ¿Cuántas bolas {COLOR[color]} hay que agregar como mínimo?",
        respuesta=minimo,
        verifica=lambda v: next(k for k in range(100) if Fraction(propias + k, propias + k + b + c) > Fraction(1, 2)) == v,
        procedimiento=[
            f"Bolas que no son {COLOR[color]}: ${b} + {c} = {b + c}$.",
            f"Debe haber más de {b + c} bolas {COLOR[color]}, es decir, al menos {b + c + 1}.",
            f"Ya hay {propias}, así que se agregan ${b + c + 1} - {propias} = {minimo}$.",
        ],
        explicacion="Un suceso es más probable que su contrario cuando sus casos favorables superan la mitad del total.",
        pistas=["¿Cuántas bolas hay de los otros colores juntos?", "Con la misma cantidad solo habría empate."],
        tipo="problema",
        tipo_error="interpretacion",
        unidad="bolas",
        visual={"tipo": "urna", "bolas": dict(zip(colores, (propias, b, c)))},
        errores=errores_tipicos(
            minimo, (minimo - 1, "conceptual"), (max(b, c) - propias + 1, "interpretacion"), (b + c + 1, "procedimiento"), (b + c, "procedimiento")
        ),
    )


@plantilla("C4.5", dificultad=2, examen=True)
def talleres_examen(r):
    talleres = r.sample(["Danza", "Teatro", "Música", "Robótica", "Ajedrez"], 3)
    while True:
        filas = {t: (r.randint(4, 15), r.randint(4, 15)) for t in talleres}
        totales = {t: sum(f) for t, f in filas.items()}
        mujeres, varones = (sum(f[i] for f in filas.values()) for i in (0, 1))
        if len(set(totales.values())) == 3 and mujeres != varones:
            break
    comparaciones = [
        (f"Es más probable elegir a alguien de {a} que a alguien de {b}.", lambda a=a, b=b: totales[a] > totales[b])
        for a in talleres for b in talleres if a != b
    ] + [
        ("Es más probable elegir a una mujer que a un varón.", lambda: mujeres > varones),
        ("Es más probable elegir a un varón que a una mujer.", lambda: varones > mujeres),
    ]
    correcta = r.choice([c for c in comparaciones if c[1]()])
    falsas = r.sample([c for c in comparaciones if not c[1]()], 2)
    grupo = sum(totales.values())
    return Ejercicio(
        enunciado="La tabla muestra los inscritos en tres talleres; cada estudiante está en uno solo. Se sortea un premio entre todos. "
        "¿Qué afirmación es correcta?",
        respuesta=Opcion(*correcta),
        distractores=[
            *(Opcion(t, regla, "interpretacion") for t, regla in falsas),
            Opcion(
                "Los tres talleres tienen la misma probabilidad, porque son tres.", lambda: len(set(totales.values())) == 1, "conceptual"
            ),
        ],
        verifica=lambda regla: regla(),
        procedimiento=[
            "Inscritos por taller: " + ", ".join(f"{n} en {t}" for t, n in totales.items()) + ".",
            f"Total de mujeres: {mujeres}. Total de varones: {varones}.",
            f"Todos los casos se comparan con el mismo total, {grupo}; el grupo con más inscritos es más probable.",
            f"Afirmación correcta: «{correcta[0]}»",
        ],
        explicacion="Para evaluar la afirmación se calculan los totales de cada grupo: mayor cantidad en el mismo sorteo significa mayor probabilidad.",
        pistas=["Suma cada fila y cada columna antes de comparar."],
        tipo="tabla",
        tipo_error="interpretacion",
        visual={
            "tipo": "tabla", "titulo": "Inscritos en los talleres", "columnas": ["Taller", "Mujeres", "Varones"],
            "filas": [[t, *f] for t, f in filas.items()],
        },
    )


@plantilla("C4.5", dificultad=2, examen=True)
def mejor_marca_examen(r):
    nombres = r.sample(NOMBRES, 4)
    while True:
        datos = {}
        for nombre, intentos in zip(nombres, r.sample([10, 15, 20, 25, 30, 40], 4)):
            datos[nombre] = (intentos * r.choice([2, 3, 4]) // 5 + r.choice([0, 1, 2]), intentos)
        razon = {k: Fraction(*v) for k, v in datos.items()}
        mejor = max(razon, key=razon.get)
        mas_aciertos = max(datos, key=lambda k: datos[k][0])
        if len(set(razon.values())) == 4 and mejor != mas_aciertos and razon[mejor] < 1:
            break
    menos_intentos = min(datos, key=lambda k: datos[k][1])
    return Ejercicio(
        enunciado="En una competencia de sapo, cuatro amigos anotaron sus lanzamientos. Según estos registros, "
        "¿quién tiene mayor probabilidad estimada de acertar su próximo lanzamiento?",
        respuesta=Opcion(mejor, mejor),
        distractores=[
            Opcion(k, k, "conceptual" if k == mas_aciertos else "interpretacion" if k == menos_intentos else "calculo") for k in nombres if k != mejor
        ],
        verifica=lambda k: all(datos[k][0] * n >= a * datos[k][1] for a, n in datos.values()),
        procedimiento=[
            "Se divide aciertos entre lanzamientos: " + "; ".join(f"{k}, {frac(*v)} ${redondeo(razon[k])}$" for k, v in datos.items()) + ".",
            f"El valor más alto corresponde a {mejor}.",
        ],
        explicacion="Tener más aciertos no significa ser más efectivo: hay que compararlos con la cantidad de lanzamientos.",
        pistas=["Compara qué parte de sus lanzamientos acertó cada persona."],
        tipo="tabla",
        tipo_error="conceptual",
        visual={
            "tipo": "tabla", "titulo": "Juego de sapo", "columnas": ["Participante", "Lanzamientos", "Aciertos"],
            "filas": [[k, n, a] for k, (a, n) in datos.items()],
        },
    )
