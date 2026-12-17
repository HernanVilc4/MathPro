"""Plantillas de la competencia 3: forma, movimiento y localización."""
import math
from fractions import Fraction
from itertools import pairwise, product

from contenidos.numeros import num, tex

from .base import Ejercicio, Opcion, plantilla

F = Fraction
PI = F(314, 100)


# --- Ayudas comunes ---------------------------------------------------------------------------


def tres(correcta, candidatos):
    """Primeros tres distractores que difieren de la respuesta y entre sí."""
    salida = []
    for o in candidatos:
        if o.valor != correcta and o.valor not in [s.valor for s in salida]:
            salida.append(o)
    return salida[:3]


def distintos(respuesta, errores, tolerancia=0):
    """Quita los resultados equivocados que coincidirían con la respuesta."""
    return {v: t for v, t in errores.items() if abs(F(v) - respuesta) > F(str(tolerancia))}


def tolerancia(valor):
    """Margen de una milésima parte: admite usar 3.1416 en lugar de 3.14."""
    return max(0.01, round(float(valor) / 1000, 2))


def por_pi(coeficiente):
    return r"$\pi$" if coeficiente == 1 else rf"${tex(coeficiente)}\pi$"


def punto(x, y):
    return [round(float(x), 2), round(float(y), 2)]


def etiqueta(x, y, texto):
    return {"x": round(float(x), 2), "y": round(float(y), 2), "texto": texto}


def geometria(formas, etiquetas, alt):
    return {"tipo": "geometria", "formas": formas, "etiquetas": etiquetas, "alt": alt}


def poligono(puntos, relleno="color"):
    return {"t": "poligono", "p": [punto(x, y) for x, y in puntos], "relleno": relleno}


def largo(a, b):
    """Distancia entre puntos con coordenadas que dan longitudes enteras."""
    return math.isqrt((a[0] - b[0]) ** 2 + (a[1] - b[1]) ** 2)


def contorno(puntos):
    return sum(largo(a, b) for a, b in pairwise([*puntos, puntos[0]]))


# --- C3.1 Formas geométricas ------------------------------------------------------------------

FIGURAS = {
    "cuadrado": [(0, 0), (4, 0), (4, 4), (0, 4)],
    "rectángulo": [(0, 0), (6, 0), (6, 3), (0, 3)],
    "rombo": [(0, 0), (5, 0), (8, 4), (3, 4)],
    "romboide": [(0, 0), (6, 0), (8, 3), (2, 3)],
    "trapecio": [(0, 0), (8, 0), (6, 3), (2, 3)],
}
DESCRIPCIONES = {
    "cuadrado": "tiene los cuatro lados iguales y los cuatro ángulos rectos",
    "rectángulo": "tiene los cuatro ángulos rectos, pero su largo y su ancho son diferentes",
    "rombo": "tiene los cuatro lados iguales, pero ninguno de sus ángulos es recto",
    "romboide": "tiene los lados opuestos paralelos, sus lados vecinos son de distinta medida y ningún ángulo es recto",
    "trapecio": "tiene solamente un par de lados paralelos",
}


def medir(p):
    """(lados iguales, ángulos rectos, pares de lados paralelos) calculado con las coordenadas."""
    lados = [(b[0] - a[0], b[1] - a[1]) for a, b in pairwise([*p, p[0]])]
    iguales = len({x * x + y * y for x, y in lados}) == 1
    rectos = all(a[0] * b[0] + a[1] * b[1] == 0 for a, b in pairwise([*lados, lados[0]]))
    paralelos = sum(lados[i][0] * lados[i + 2][1] == lados[i][1] * lados[i + 2][0] for i in (0, 1))
    return iguales, rectos, paralelos


@plantilla("C3.1", 1)
def figura_descrita(r):
    nombre = r.choice(list(FIGURAS))
    objeto = r.choice(
        ["una ventana", "un mantel", "una losa de la vereda", "un retazo de tela", "un letrero", "una mayólica", "un espejo"]
    )
    quien = r.choice(["Rosa", "Luis", "Killa", "Mateo", "Yadira", "Andrés"])
    otras = r.sample([f for f in FIGURAS if f != nombre], 3)
    return Ejercicio(
        enunciado=f"{quien} describe la forma de {objeto}: «Es un cuadrilátero que {DESCRIPCIONES[nombre]}». "
        "¿Qué figura es?",
        respuesta=Opcion(nombre.capitalize(), nombre),
        distractores=[Opcion(f.capitalize(), f, "conceptual") for f in otras],
        verifica=lambda v: medir(FIGURAS[v]) == medir(FIGURAS[nombre]),
        procedimiento=[
            "Separa la descripción en pistas: lados iguales, ángulos rectos y lados paralelos.",
            f"La descripción dice que {DESCRIPCIONES[nombre]}.",
            f"El cuadrilátero que cumple todas esas condiciones es el {nombre}.",
        ],
        explicacion=f"Un {nombre} es el cuadrilátero que {DESCRIPCIONES[nombre]}.",
        pistas=["Dibuja un cuadrilátero que cumpla lo que se describe.", "Fíjate primero en los ángulos y luego en los lados."],
        tipo="opcion", tipo_error="conceptual",
    )


@plantilla("C3.1", 1)
def cerco_rectangular(r):
    a, b = r.choice(range(14, 41, 2)), r.choice(range(5, 13))
    cosa, material = r.choice(
        [("una chacra de papas", "malla"), ("un corral de cuyes", "alambre"), ("un jardín del colegio", "cerco de madera")]
    )
    respuesta = F(2 * (a + b))
    return Ejercicio(
        enunciado=f"La figura representa {cosa} de forma rectangular. ¿Cuántos metros de {material} se necesitan para "
        "rodear todo el borde una sola vez?",
        visual=geometria(
            [poligono([(0, 0), (a, 0), (a, b), (0, b)])],
            [etiqueta(a / 2, -b * 0.18, f"{a} m"), etiqueta(a + a * 0.08, b / 2, f"{b} m")],
            f"Rectángulo de {a} m de largo y {b} m de ancho",
        ),
        respuesta=respuesta,
        verifica=lambda v: v / 2 - a == b,
        procedimiento=[
            "En un rectángulo los lados opuestos miden lo mismo, aunque en la figura solo aparezcan dos medidas.",
            f"Perímetro: ${a}+{b}+{a}+{b}={2 * (a + b)}$ m.",
        ],
        explicacion="Rodear el borde es medir el perímetro, es decir, sumar los cuatro lados.",
        pistas=["¿Cuántos lados tiene el borde y cuánto mide cada uno?", "Los lados que no tienen número miden igual que su opuesto."],
        tipo="problema", tipo_error="procedimiento", unidad="m",
        errores=distintos(respuesta, {a + b: "procedimiento", a * b: "conceptual"}),
    )


NOMBRES_POLIGONO = {
    5: "pentágono regular", 6: "hexágono regular", 8: "octágono regular", 9: "eneágono regular", 10: "decágono regular",
    12: "dodecágono regular", 15: "polígono regular de 15 lados", 18: "polígono regular de 18 lados",
    20: "polígono regular de 20 lados",
}


@plantilla("C3.1", 2)
def angulo_interior(r):
    n = r.choice(list(NOMBRES_POLIGONO))
    contexto = r.choice(
        ["El borde de la pileta de una plaza tiene la forma de un", "La base de una glorieta es un", "Una artesana recorta una base de madera con forma de"]
    )
    respuesta = F(180 * (n - 2), n)
    puntos = [(5 * math.cos(2 * math.pi * k / n), 5 * math.sin(2 * math.pi * k / n)) for k in range(n)]
    return Ejercicio(
        enunciado=f"{contexto} {NOMBRES_POLIGONO[n]}. ¿Cuántos grados mide cada uno de sus ángulos interiores?",
        visual=geometria([poligono(puntos)], [], f"Polígono regular de {n} lados"),
        respuesta=respuesta,
        verifica=lambda v: n * (180 - v) == 360,
        procedimiento=[
            rf"Desde un vértice, el polígono se divide en ${n}-2={n - 2}$ triángulos.",
            rf"Suma de los ángulos interiores: ${n - 2}\times 180°={tex(180 * (n - 2))}°$.",
            rf"Como es regular, se reparte en {n} ángulos iguales: ${tex(180 * (n - 2))}°\div {n}={num(respuesta)}°$.",
        ],
        explicacion="Un polígono de $n$ lados se divide en $n-2$ triángulos, por eso sus ángulos interiores suman $(n-2)\\times 180°$.",
        pistas=["¿En cuántos triángulos puedes dividir la figura desde un solo vértice?", "Los ángulos de cada triángulo suman 180°."],
        tipo="numerica", tipo_error="formula", unidad="°",
        errores=distintos(respuesta, {F(360, n): "conceptual", 180 * (n - 2): "procedimiento", 180 * n: "formula"}),
    )


EN_PLANO = {
    "cuadrado": [(0, 1), (3, 0), (4, 3), (1, 4)],
    "rectángulo": [(0, 2), (2, 0), (5, 3), (3, 5)],
    "rombo": [(0, 2), (3, 0), (6, 2), (3, 4)],
    "romboide": [(0, 0), (4, 0), (5, 3), (1, 3)],
    "trapecio": [(0, 0), (5, 0), (4, 3), (1, 3)],
}


@plantilla("C3.1", 2)
def figura_en_plano(r):
    nombre, dx, dy = r.choice(list(EN_PLANO)), r.randint(-4, 1), r.randint(-4, 2)
    p = [(x + dx, y + dy) for x, y in EN_PLANO[nombre]]
    otras = r.sample([f for f in EN_PLANO if f != nombre], 3)
    cuadrados = [(b[0] - a[0]) ** 2 + (b[1] - a[1]) ** 2 for a, b in pairwise([*p, p[0]])]
    lados = ", ".join(rf"{par}^2={c}" for par, c in zip(("AB", "BC", "CD", "DA"), cuadrados, strict=True))
    iguales, rectos, paralelos = medir(p)
    return Ejercicio(
        enunciado="En el plano de una plaza se marcaron los puntos A, B, C y D, y se unieron en ese orden hasta cerrar la "
        "figura. ¿Cuál es el nombre más preciso del cuadrilátero que se forma?",
        visual={
            "tipo": "plano", "rango": [-5, 8, -5, 8],
            "puntos": [{"x": x, "y": y, "etiqueta": letra} for (x, y), letra in zip(p, "ABCD", strict=True)],
            "alt": "Plano cartesiano con los puntos " + ", ".join(f"{q}({x}; {y})" for (x, y), q in zip(p, "ABCD", strict=True)),
        },
        respuesta=Opcion(nombre.capitalize(), nombre),
        distractores=[Opcion(f.capitalize(), f, "grafico") for f in otras],
        verifica=lambda v: medir(p) == medir(FIGURAS[v]),
        procedimiento=[
            f"Cuenta cuadritos en horizontal y vertical y aplica Pitágoras en cada lado: ${lados}$. "
            + ("Los cuatro lados son iguales." if iguales else "No todos los lados son iguales."),
            "Compara las direcciones: hay " + ("dos pares" if paralelos == 2 else "un solo par") + " de lados paralelos.",
            ("Los lados vecinos son perpendiculares." if rectos else "Los lados vecinos no forman ángulos rectos.")
            + f" La figura es un {nombre}.",
        ],
        explicacion=f"Se reconoce como {nombre} porque {DESCRIPCIONES[nombre]}.",
        pistas=["Une los puntos con una regla o con el dedo, en orden.", "Compara cuánto avanza cada lado en horizontal y en vertical."],
        tipo="grafico", tipo_error="grafico",
    )


def figura_l(a, b, c, d):
    """Rectángulo de a × b al que le falta la esquina superior derecha de c × d."""
    return [(0, 0), (a, 0), (a, b - d), (a - c, b - d), (a - c, b), (0, b)]


def visual_l(a, b, c, d, unidad):
    return geometria(
        [poligono(figura_l(a, b, c, d))],
        [
            etiqueta(a / 2, -b * 0.1, f"{a} {unidad}"), etiqueta(-a * 0.1, b / 2, f"{b} {unidad}"),
            etiqueta(a - c / 2, b - d + b * 0.08, f"{c} {unidad}"), etiqueta(a - c - a * 0.09, b - d / 2, f"{d} {unidad}"),
        ],
        f"Figura en forma de L: base {a} {unidad}, altura {b} {unidad} y una esquina recortada de {c} por {d} {unidad}",
    )


@plantilla("C3.1", 3)
def borde_en_l(r):
    a, b = r.randint(10, 18), r.randint(8, 14)
    c, d = r.randint(3, a - 5), r.randint(3, b - 4)
    lugar, accion = r.choice(
        [("el piso de un salón", "colocar zócalo en"), ("un terreno", "cercar"), ("el techo de un taller", "colocar canaleta en")]
    )
    p = figura_l(a, b, c, d)
    respuesta = F(2 * (a + b))
    return Ejercicio(
        enunciado=f"La figura muestra {lugar} visto desde arriba. Todos sus ángulos son rectos, pero faltan las medidas de dos "
        f"lados. ¿Cuántos metros se necesitan para {accion} todo el borde?",
        visual=visual_l(a, b, c, d, "m"),
        respuesta=respuesta,
        verifica=lambda v: contorno(p) == v,
        procedimiento=[
            f"Lado superior que falta: ${a}-{c}={a - c}$ m.",
            f"Lado derecho que falta: ${b}-{d}={b - d}$ m.",
            f"Suma de los seis lados: ${a}+{b - d}+{c}+{d}+{a - c}+{b}={2 * (a + b)}$ m.",
        ],
        explicacion="Los lados que faltan se deducen comparando con el lado paralelo más largo. Después se suman los seis lados.",
        pistas=["La figura tiene seis lados: cuéntalos antes de sumar.", "Los dos tramos horizontales de arriba juntos miden lo mismo que la base."],
        tipo="problema", tipo_error="procedimiento", unidad="m",
        errores=distintos(respuesta, {a + b + c + d: "procedimiento", a * b - c * d: "conceptual"}),
    )


@plantilla("C3.1", 3)
def largo_desde_perimetro(r):
    k, palabra = r.choice([(2, "el doble"), (3, "el triple")])
    ancho, mas = r.randint(6, 15), r.choice([1, 2, 3, 4, 5])
    largo_total = k * ancho + mas
    perimetro = 2 * (ancho + largo_total)
    lugar = r.choice(["una loza deportiva", "el patio de un colegio", "un biohuerto", "un puesto de feria"])
    return Ejercicio(
        enunciado=f"El largo de {lugar} rectangular mide {palabra} de su ancho más {mas} m. Para rodear su borde se usaron "
        f"exactamente {perimetro} m de cinta. ¿Cuántos metros mide el largo?",
        respuesta=F(largo_total),
        verifica=lambda v: 2 * (v + (v - mas) / k) == perimetro,
        procedimiento=[
            f"Llama $x$ al ancho. El largo es ${k}x+{mas}$.",
            f"Largo más ancho es la mitad del perímetro: $x+{k}x+{mas}={perimetro // 2}$.",
            rf"Entonces ${k + 1}x={perimetro // 2 - mas}$, de donde $x={ancho}$ m.",
            rf"Largo: ${k}\times {ancho}+{mas}={largo_total}$ m.",
        ],
        explicacion="El texto relaciona el largo con el ancho; el perímetro permite escribir una ecuación con una sola incógnita.",
        pistas=["Dibuja el rectángulo y escribe el largo usando el ancho.", "La mitad del perímetro es igual a largo más ancho."],
        tipo="problema", tipo_error="interpretacion", unidad="m",
        errores=distintos(largo_total, {ancho: "interpretacion", perimetro - ancho: "procedimiento"}),
    )


@plantilla("C3.1", 2, examen=True)
def contorno_de_fachada(r):
    base, techo, agua = r.choice(
        [(6, 4, 5), (8, 3, 5), (16, 6, 10), (12, 8, 10), (24, 5, 13), (10, 12, 13), (30, 8, 17), (18, 12, 15)]
    )
    pared = r.choice([7, 9, 11, 14])
    p = [(0, 0), (base, 0), (base, pared), (base // 2, pared + techo), (0, pared)]
    correcto = base + 2 * pared + 2 * agua
    opcion = lambda v, error="": Opcion(f"{v} dm", v, error)  # noqa: E731
    return Ejercicio(
        enunciado="Para una maqueta se dibujó la fachada de una casa: un rectángulo con un techo en forma de triángulo "
        "isósceles. La línea punteada separa la pared del techo. ¿Cuántos decímetros de cinta se necesitan para bordear "
        "solo el contorno exterior?",
        visual=geometria(
            [poligono(p), {"t": "linea", "p": [[0, pared], [base, pared]], "punteada": True}],
            [
                etiqueta(base / 2, -pared * 0.1, f"{base} dm"), etiqueta(base * 1.1, pared / 2, f"{pared} dm"),
                etiqueta(base * 0.85, pared + techo * 0.65, f"{agua} dm"),
            ],
            f"Rectángulo de {base} dm de base y {pared} dm de altura con un triángulo isósceles encima, de lados iguales de {agua} dm",
        ),
        respuesta=opcion(correcto),
        distractores=tres(correcto, [
            opcion(correcto + base, "interpretacion"), opcion(2 * (base + pared), "interpretacion"),
            opcion(base + pared + agua, "procedimiento"), opcion(correcto - base, "interpretacion"),
        ]),
        verifica=lambda v: contorno(p) == v,
        procedimiento=[
            "El contorno exterior tiene cinco lados: la base, dos paredes y las dos caídas del techo. La línea punteada queda dentro.",
            f"Suma: ${base}+{pared}+{pared}+{agua}+{agua}={correcto}$ dm.",
        ],
        explicacion="En el contorno solo cuentan los lados que limitan con el exterior; el segmento interior no se mide.",
        pistas=["Recorre el borde con el dedo sin cruzar la figura.", "El triángulo es isósceles: sus dos caídas miden igual."],
        tipo="grafico", tipo_error="interpretacion",
    )


def cuadrilatero(a, b, c):
    """Vértices A, B, C, D con los ángulos indicados en A, B y C."""
    ra, rb, rc = (math.radians(x) for x in (a, b, c))
    punto_c = (10 - 6 * math.cos(rb), 6 * math.sin(rb))
    giro = math.pi - rb + math.pi - rc  # dirección de C hacia D
    ux, uy = math.cos(giro), math.sin(giro)
    t = (punto_c[1] * math.cos(ra) - punto_c[0] * math.sin(ra)) / (ux * math.sin(ra) - uy * math.cos(ra))
    return [(0, 0), (10, 0), punto_c, (punto_c[0] + t * ux, punto_c[1] + t * uy)]


@plantilla("C3.1", 2, examen=True)
def cuarto_angulo(r):
    a, b, c = r.choice(
        [(70, 95, 110), (80, 85, 100), (65, 100, 115), (75, 90, 120), (85, 105, 95), (90, 80, 105), (60, 110, 100), (95, 75, 115)]
    )
    d = 360 - a - b - c
    p = cuadrilatero(a, b, c)
    cx, cy = sum(x for x, _ in p) / 4, sum(y for _, y in p) / 4
    marcas = [
        etiqueta(x + (cx - x) * 0.26, y + (cy - y) * 0.26, t) for (x, y), t in zip(p, (f"{a}°", f"{b}°", f"{c}°", "?"), strict=True)
    ]
    lugar = r.choice(["una parcela", "una vela de bote", "un parche de cuero"])
    return Ejercicio(
        enunciado=f"La figura muestra {lugar} con forma de cuadrilátero. Se conocen tres de sus ángulos interiores. "
        "¿Cuántos grados mide el cuarto ángulo?",
        visual=geometria([poligono(p)], marcas, f"Cuadrilátero con ángulos interiores de {a}°, {b}°, {c}° y uno desconocido"),
        respuesta=F(d),
        verifica=lambda v: a + b + c + v == 2 * 180,
        procedimiento=[
            rf"Un cuadrilátero se divide en dos triángulos, así que sus ángulos suman $2\times 180°=360°$.",
            f"Suma de los conocidos: ${a}°+{b}°+{c}°={a + b + c}°$.",
            f"Cuarto ángulo: $360°-{a + b + c}°={d}°$.",
        ],
        explicacion="Los ángulos interiores de cualquier cuadrilátero suman 360°.",
        pistas=["Traza una diagonal: ¿qué figuras se forman?", "Compara la suma de los tres ángulos con la suma total."],
        tipo="grafico", tipo_error="conceptual", unidad="°",
        errores=distintos(d, {a + b + c: "procedimiento", abs(a + b + c - 180): "conceptual"}),
    )


# --- C3.2 Volúmenes ---------------------------------------------------------------------------


def solido(nombre, alt, **etiquetas):
    return {"tipo": "solido", "solido": nombre, "etiquetas": etiquetas, "alt": alt}


@plantilla("C3.2", 1)
def volumen_caja(r):
    a, b, c = r.choice([30, 40, 50, 60]), r.choice([20, 25]), r.choice([10, 12, 15, 18])
    cosa = r.choice(["Un cajón de mandarinas", "Una caja de galletas", "Una caja de herramientas"])
    v = a * b * c
    return Ejercicio(
        enunciado=f"{cosa} tiene forma de prisma rectangular y mide {a} cm de largo, {b} cm de ancho y {c} cm de alto. "
        "¿Cuál es su volumen en centímetros cúbicos?",
        visual=solido("prisma", f"Prisma rectangular de {a} por {b} por {c} cm", ancho=f"{a} cm", fondo=f"{b} cm", alto=f"{c} cm"),
        respuesta=F(v),
        verifica=lambda x: x / c / b == a,
        procedimiento=[
            rf"Área de la base: ${a}\times {b}={tex(a * b)}$ cm².",
            rf"Volumen: ${tex(a * b)}\times {c}={tex(v)}$ cm³.",
        ],
        explicacion="El volumen de un prisma es el área de su base multiplicada por su altura.",
        pistas=["Calcula primero cuánto mide la base.", "Imagina capas de 1 cm de alto: ¿cuántas caben?"],
        tipo="numerica", tipo_error="formula", unidad="cm³",
        errores=distintos(v, {a + b + c: "conceptual", 2 * (a * b + b * c + a * c): "formula", a * b: "procedimiento"}),
    )


@plantilla("C3.2", 1)
def calculo_adecuado(r):
    caso, m, h = r.choice(["cilindro", "cono", "piramide"]), r.choice([3, 4, 5, 6, 8, 9]), r.choice([7, 10, 12, 14])
    if caso == "cilindro":
        texto = f"una lata con forma de cilindro, de {m} cm de radio y {h} cm de altura"
        regla = "El volumen del cilindro es el área de su base circular por la altura."
        correcta = Opcion(rf"$\pi\times {m}^2\times {h}$", F(m * m * h))
        otras = [
            Opcion(rf"$2\times\pi\times {m}\times {h}$", F(2 * m * h), "formula"),
            Opcion(rf"$\frac{{1}}{{3}}\times\pi\times {m}^2\times {h}$", F(m * m * h, 3), "formula"),
            Opcion(rf"$\pi\times {m}\times {h}$", F(m * h), "conceptual"),
            Opcion(rf"$\frac{{1}}{{2}}\times\pi\times {m}^2\times {h}$", F(m * m * h, 2), "formula"),
        ]
        verifica = lambda v: v / h == m**2  # noqa: E731
        dibujo = solido("cilindro", f"Cilindro de radio {m} cm y altura {h} cm", radio=f"{m} cm", alto=f"{h} cm")
    elif caso == "cono":
        texto = f"un vaso de papel con forma de cono, de {m} cm de radio y {h} cm de altura"
        regla = "El cono ocupa la tercera parte del cilindro que tiene la misma base y la misma altura."
        correcta = Opcion(rf"$\frac{{1}}{{3}}\times\pi\times {m}^2\times {h}$", F(m * m * h, 3))
        otras = [
            Opcion(rf"$\pi\times {m}^2\times {h}$", F(m * m * h), "formula"),
            Opcion(rf"$\frac{{1}}{{2}}\times\pi\times {m}^2\times {h}$", F(m * m * h, 2), "formula"),
            Opcion(rf"$\frac{{1}}{{3}}\times 2\times\pi\times {m}\times {h}$", F(2 * m * h, 3), "conceptual"),
        ]
        verifica = lambda v: 3 * v == m * m * h  # noqa: E731
        dibujo = solido("cono", f"Cono de radio {m} cm y altura {h} cm", radio=f"{m} cm", alto=f"{h} cm")
    else:
        texto = f"una vela con forma de pirámide de base cuadrada, de {m} cm de lado y {h} cm de altura"
        regla = "La pirámide ocupa la tercera parte del prisma que tiene la misma base y la misma altura."
        correcta = Opcion(rf"$\frac{{1}}{{3}}\times {m}^2\times {h}$", F(m * m * h, 3))
        otras = [
            Opcion(rf"${m}^2\times {h}$", F(m * m * h), "formula"),
            Opcion(rf"$\frac{{1}}{{2}}\times {m}^2\times {h}$", F(m * m * h, 2), "formula"),
            Opcion(rf"$\frac{{1}}{{3}}\times 4\times {m}\times {h}$", F(4 * m * h, 3), "conceptual"),
            Opcion(rf"${m}\times {h}$", F(m * h), "conceptual"),
        ]
        verifica = lambda v: 3 * v == m * m * h  # noqa: E731
        dibujo = solido("piramide", f"Pirámide de base cuadrada de {m} cm de lado y {h} cm de altura", lado=f"{m} cm", alto=f"{h} cm")
    return Ejercicio(
        enunciado=f"Se quiere hallar el volumen, en cm³, de {texto}. ¿Qué cálculo es el adecuado?",
        visual=dibujo, respuesta=correcta, distractores=tres(correcta.valor, otras), verifica=verifica,
        procedimiento=[
            "Identifica el sólido y la forma de su base.",
            regla,
            f"Por eso el cálculo es {correcta.texto}.",
        ],
        explicacion=regla,
        pistas=["¿El sólido termina en punta o mantiene el mismo grosor?", "El volumen siempre usa el área de la base, no su contorno."],
        tipo="opcion", tipo_error="formula",
    )


@plantilla("C3.2", 2)
def tanque_cilindrico(r):
    d, h = r.choice([2, 3, 4, 5, 6, 8]), r.choice([2, 3, 4, 5, 6])
    cosa = r.choice(["Un reservorio de agua", "Un silo para guardar maíz", "Un tanque de riego"])
    radio = F(d, 2)
    v = PI * radio**2 * h
    tol = tolerancia(v)
    return Ejercicio(
        enunciado=f"{cosa} tiene forma de cilindro, con {d} m de **diámetro** y {h} m de altura. "
        r"¿Cuál es su capacidad en metros cúbicos? Usa $\pi\approx 3.14$.",
        visual=solido("cilindro", f"Cilindro de {d} m de diámetro y {h} m de altura", alto=f"{h} m"),
        respuesta=v, tolerancia=tol,
        verifica=lambda x: x / PI / h * 4 == d**2,
        procedimiento=[
            rf"Radio: ${d}\div 2={num(radio)}$ m.",
            rf"Área de la base: $3.14\times {num(radio)}^2={num(PI * radio**2)}$ m².",
            rf"Volumen: ${num(PI * radio**2)}\times {h}={tex(v) if v.denominator == 1 else num(v)}$ m³.",
        ],
        explicacion="La fórmula usa el radio. Si el dato es el diámetro, primero se divide entre 2.",
        pistas=["Revisa qué dato te dan: ¿radio o diámetro?", "Volumen del cilindro = área del círculo de la base por la altura."],
        tipo="problema", tipo_error="formula", unidad="m³",
        errores=distintos(v, {PI * d**2 * h: "formula", 2 * PI * radio * h: "formula", PI * radio**2: "procedimiento"}, tol),
    )


@plantilla("C3.2", 2)
def litros_en_pecera(r):
    a, b, alto, nivel = r.choice([40, 50, 60, 80]), r.choice([25, 30, 40]), r.choice([40, 45, 50]), r.choice([20, 24, 30, 35])
    cosa = r.choice(["Una pecera", "Un lavadero", "Una tina para regar"])
    litros = F(a * b * nivel, 1000)
    return Ejercicio(
        enunciado=f"{cosa} con forma de prisma rectangular mide {a} cm de largo, {b} cm de ancho y {alto} cm de alto. "
        f"El agua llega hasta los {nivel} cm de altura. ¿Cuántos litros de agua contiene? Recuerda: 1 litro equivale a 1 000 cm³.",
        visual=solido("prisma", f"Prisma rectangular de {a} por {b} por {alto} cm", ancho=f"{a} cm", fondo=f"{b} cm", alto=f"{alto} cm"),
        respuesta=litros,
        verifica=lambda v: v * 1000 / a / b == nivel,
        procedimiento=[
            f"La altura que interesa es la del agua: {nivel} cm, no la del recipiente.",
            rf"Volumen de agua: ${a}\times {b}\times {nivel}={tex(a * b * nivel)}$ cm³.",
            rf"En litros: ${tex(a * b * nivel)}\div {tex(1000)}={num(litros)}$ L.",
        ],
        explicacion="El agua forma un prisma con la misma base del recipiente, pero con la altura a la que llega el agua.",
        pistas=["No todas las medidas del enunciado se usan.", "Calcula en cm³ y al final convierte a litros."],
        tipo="problema", tipo_error="interpretacion", unidad="L",
        errores=distintos(
            litros, {F(a * b * alto, 1000): "interpretacion", a * b * nivel: "procedimiento", F(a * b * nivel, 100): "calculo"}
        ),
    )


@plantilla("C3.2", 3)
def silo_con_techo(r):
    radio, h, cono = r.choice([2, 3, 4, 5]), r.choice([4, 5, 6, 8, 10]), r.choice([3, 6])
    v = PI * radio**2 * (h + F(cono, 3))
    tol = tolerancia(v)
    cilindro, punta = PI * radio**2 * h, PI * radio**2 * cono / 3
    return Ejercicio(
        enunciado=f"Un silo para guardar quinua está formado por un cilindro de {radio} m de radio y {h} m de altura, con un cono "
        f"encima de la misma base y {cono} m de altura. Si se llena por completo, incluida la parte del cono, ¿cuántos metros "
        r"cúbicos contiene? Usa $\pi\approx 3.14$.",
        visual=geometria(
            [poligono([(-radio, 0), (radio, 0), (radio, h), (-radio, h)]), poligono([(-radio, h), (radio, h), (0, h + cono)], "suave"),
             {"t": "linea", "p": [[0, 0], [radio, 0]]}, {"t": "linea", "p": [[0, h], [0, h + cono]], "punteada": True}],
            [etiqueta(radio / 2, h * 0.08, f"{radio} m"), etiqueta(radio * 1.35, h / 2, f"{h} m"),
             etiqueta(-radio * 0.22, h + cono * 0.35, f"{cono} m")],
            f"Silo visto de frente: rectángulo de {h} m de altura y radio {radio} m, con un triángulo de {cono} m de altura encima",
        ),
        respuesta=v, tolerancia=tol,
        verifica=lambda x: x / PI / radio**2 == h + F(cono, 3),
        procedimiento=[
            rf"Cilindro: $3.14\times {radio}^2\times {h}={num(cilindro)}$ m³.",
            rf"Cono: $\frac{{1}}{{3}}\times 3.14\times {radio}^2\times {cono}={num(punta)}$ m³.",
            f"Total: ${num(cilindro)}+{num(punta)}={num(v)}$ m³.",
        ],
        explicacion="Un cuerpo compuesto se separa en sólidos conocidos, se calcula cada volumen y se suman.",
        pistas=["Separa el silo en dos sólidos.", "El cono es la tercera parte de un cilindro de igual base y altura."],
        tipo="problema", tipo_error="procedimiento", unidad="m³",
        errores=distintos(v, {PI * radio**2 * (h + cono): "formula", cilindro: "interpretacion"}, tol),
    )


@plantilla("C3.2", 3)
def nivel_del_agua(r):
    arista, a, b = r.choice(
        [(10, 25, 20), (10, 50, 20), (10, 40, 25), (20, 50, 40), (20, 40, 40), (20, 80, 50), (12, 24, 18), (12, 36, 24),
         (15, 45, 25), (10, 20, 20), (20, 50, 32), (15, 45, 30)]
    )
    nivel = arista + r.choice([2, 4, 5, 8])
    sube = F(arista**3, a * b)
    objeto = r.choice(["un cubo de metal", "un cubo de piedra"])
    return Ejercicio(
        enunciado=f"Un recipiente con base rectangular de {a} cm por {b} cm tiene agua hasta los {nivel} cm de altura. Se introduce "
        f"{objeto} de {arista} cm de arista, que queda totalmente sumergido, y no se derrama agua. ¿Cuántos centímetros sube el nivel?",
        respuesta=sube,
        verifica=lambda v: a * b * (nivel + v) - a * b * nivel == arista**3,
        procedimiento=[
            rf"Volumen del cubo: ${arista}^3={tex(arista**3)}$ cm³.",
            rf"Área de la base del recipiente: ${a}\times {b}={tex(a * b)}$ cm².",
            rf"El agua desplazada forma un prisma con esa base: ${tex(arista**3)}\div {tex(a * b)}={num(sube)}$ cm.",
        ],
        explicacion="El cubo desplaza un volumen de agua igual al suyo. Ese volumen, repartido en toda la base, es lo que sube el nivel.",
        pistas=["El volumen que sube es igual al volumen del cubo.", "Divide ese volumen entre el área de la base del recipiente."],
        tipo="problema", tipo_error="conceptual", unidad="cm",
        errores=distintos(sube, {nivel + sube: "interpretacion", arista: "conceptual", F(arista**2, a * b): "formula"}),
    )


@plantilla("C3.2", 2, examen=True)
def carpa_triangular(r):
    base, alto, fondo = r.choice([F(2), F(3), F(4)]), r.choice([F(3, 2), F(2), F(5, 2)]), r.choice([3, 4, 5, 6])
    cosa = r.choice(["Una carpa de campamento", "Un invernadero para hortalizas"])
    v = base * alto * fondo / 2
    return Ejercicio(
        enunciado=f"{cosa} tiene forma de prisma triangular. Su entrada es un triángulo de {num(base)} m de base y {num(alto)} m de "
        f"altura, y la construcción tiene {fondo} m de fondo. ¿Cuántos metros cúbicos de aire contiene?",
        visual=solido(
            "prisma_triangular", f"Prisma triangular con base de {num(base)} m, altura de {num(alto)} m y fondo de {fondo} m",
            ancho=f"{num(base)} m", alto=f"{num(alto)} m", fondo=f"{fondo} m",
        ),
        respuesta=v,
        verifica=lambda x: 2 * x == base * alto * fondo,
        procedimiento=[
            rf"Área del triángulo: $\frac{{{num(base)}\times {num(alto)}}}{{2}}={num(base * alto / 2)}$ m².",
            rf"Volumen: ${num(base * alto / 2)}\times {fondo}={num(v)}$ m³.",
        ],
        explicacion="La base de este prisma es el triángulo de la entrada; su área se multiplica por el fondo.",
        pistas=["¿Qué forma tiene la cara que se repite de un extremo al otro?", "El área del triángulo es base por altura entre 2."],
        tipo="problema", tipo_error="formula", unidad="m³",
        errores=distintos(v, {base * alto * fondo: "formula", base * alto / 2: "procedimiento"}),
    )


@plantilla("C3.2", 2, examen=True)
def comparar_recipientes(r):
    a, b, h, e = r.choice(
        [(10, 8, 15, 10), (12, 10, 12, 12), (20, 10, 15, 15), (16, 10, 10, 12), (25, 12, 10, 15), (18, 10, 10, 12),
         (20, 15, 12, 15), (25, 20, 15, 20), (30, 20, 15, 20), (12, 9, 8, 10)]
    )
    va, vb = a * b * h, e**3
    mayor, menor = ("A", "B") if va > vb else ("B", "A")
    dif = abs(va - vb)
    opcion = lambda cual, d, error="": Opcion(f"El recipiente {cual}, con {num(d)} cm³ más", (cual, d), error)  # noqa: E731
    return Ejercicio(
        enunciado=f"Una vendedora de chicha morada tiene dos recipientes. El recipiente A es un prisma rectangular de {a} cm por {b} cm "
        f"por {h} cm. El recipiente B es un cubo de {e} cm de arista. ¿En cuál cabe más chicha y cuánto más?",
        respuesta=opcion(mayor, dif),
        distractores=tres((mayor, dif), [
            opcion(menor, dif, "interpretacion"),
            opcion("A", abs(va - 3 * e), "conceptual"),
            opcion("A", abs(va - e * e), "formula"),
            opcion(mayor, dif + 100, "calculo"),
        ]),
        verifica=lambda v: sum(a * b for _ in range(h)) - e * e * e == (v[1] if v[0] == "A" else -v[1]),
        procedimiento=[
            rf"Recipiente A: ${a}\times {b}\times {h}={tex(va)}$ cm³.",
            rf"Recipiente B: ${e}^3={tex(vb)}$ cm³.",
            f"Cabe más en el {mayor}: ${tex(max(va, vb))}-{tex(min(va, vb))}={tex(dif)}$ cm³ de diferencia.",
        ],
        explicacion="Para comparar capacidades se calculan los dos volúmenes en la misma unidad y se restan.",
        pistas=["Calcula cada volumen por separado.", "Elevar al cubo es multiplicar la arista por sí misma tres veces."],
        tipo="problema", tipo_error="calculo",
    )


# --- C3.3 Relaciones en el triángulo ----------------------------------------------------------


@plantilla("C3.3", 1)
def tercera_varilla(r):
    a = r.randint(4, 9)
    b = a + r.randint(2, 5)
    c = r.randint(b - a + 1, a + b - 1)
    cosa = r.choice(["el marco de una cometa", "la tijera de un techo", "un móvil para el aula"])
    opcion = lambda v, error="": Opcion(f"{v} dm", v, error)  # noqa: E731
    return Ejercicio(
        enunciado=f"Para armar {cosa} con forma de triángulo se tienen dos varillas de {a} dm y {b} dm. ¿Qué longitud puede tener la "
        "tercera varilla?",
        respuesta=opcion(c),
        distractores=[
            opcion(a + b, "conceptual"), opcion(b - a, "conceptual"), opcion(a + b + r.randint(2, 4), "conceptual"),
        ],
        verifica=lambda v: (lambda x, y, z: x + y > z)(*sorted((a, b, v))),
        procedimiento=[
            f"La tercera varilla debe ser menor que la suma de las otras: ${a}+{b}={a + b}$.",
            f"También debe ser mayor que su diferencia: ${b}-{a}={b - a}$.",
            f"Solo {c} está entre {b - a} y {a + b}, sin llegar a ninguno de los dos.",
        ],
        explicacion="En un triángulo, cada lado es menor que la suma de los otros dos y mayor que su diferencia.",
        pistas=["Imagina que abres las dos varillas hasta que casi quedan en línea recta.", "Si la tercera mide lo mismo que la suma, las varillas quedan echadas."],
        tipo="opcion", tipo_error="conceptual",
    )


def triangulo(a, b):
    """Triángulo de base 10 con ángulos `a` a la izquierda y `b` a la derecha, y sus posiciones de etiqueta."""
    ta, tb = math.tan(math.radians(a)), math.tan(math.radians(b))
    x = 10 * tb / (ta + tb)
    p = [(0, 0), (10, 0), (x, x * ta)]
    cx, cy = (10 + x) / 3, x * ta / 3
    return p, [(px + (cx - px) * 0.3, py + (cy - py) * 0.3) for px, py in p]


@plantilla("C3.3", 1)
def tercer_angulo(r):
    a, b = r.choice(range(35, 80, 5)), r.choice(range(40, 75, 4))
    c = 180 - a - b
    cosa = r.choice(["El soporte de una repisa", "La vela de un bote de Paracas", "El frontón de una casa"])
    p, donde = triangulo(a, b)
    return Ejercicio(
        enunciado=f"{cosa} tiene forma de triángulo. Dos de sus ángulos miden {a}° y {b}°. ¿Cuántos grados mide el tercero?",
        visual=geometria(
            [poligono(p)], [etiqueta(x, y, t) for (x, y), t in zip(donde, (f"{a}°", f"{b}°", "?"), strict=True)],
            f"Triángulo con ángulos de {a}°, {b}° y uno desconocido",
        ),
        respuesta=F(c),
        verifica=lambda v: a + b + v == 180,
        procedimiento=[
            f"Suma de los ángulos conocidos: ${a}°+{b}°={a + b}°$.",
            f"Lo que falta para 180°: $180°-{a + b}°={c}°$.",
        ],
        explicacion="Los tres ángulos interiores de cualquier triángulo suman 180°.",
        pistas=["¿Cuánto suman los tres ángulos de un triángulo?", "Resta de ese total los dos ángulos que ya conoces."],
        tipo="numerica", tipo_error="conceptual", unidad="°",
        errores=distintos(c, {a + b: "procedimiento", 360 - a - b: "conceptual"}),
    )


TERNAS_M = [(F(x), F(y), F(z)) for x, y, z in (
    ("1.5", "2", "2.5"), ("3", "4", "5"), ("1.8", "2.4", "3"), ("2.1", "2.8", "3.5"), ("1.2", "1.6", "2"),
    ("2.4", "3.2", "4"), ("2.5", "6", "6.5"), ("1", "2.4", "2.6"), ("6", "8", "10"),
)]


@plantilla("C3.3", 2)
def altura_con_pitagoras(r):
    cerca, alto, largo_total = r.choice(TERNAS_M)
    texto, que = r.choice([
        ("Una escalera de {c} m se apoya en una pared. Su pie está a {b} m de la pared.", "altura de la pared alcanza la escalera"),
        ("Un cable tenso de {c} m une la punta de un poste con una estaca clavada a {b} m de su base.", "altura tiene el poste"),
    ])
    cuadrado = largo_total**2 - cerca**2
    return Ejercicio(
        enunciado=f"{texto.format(c=num(largo_total), b=num(cerca))} El piso es horizontal. ¿Qué {que}, en metros?",
        visual=geometria(
            [poligono([(0, 0), (cerca, 0), (0, alto)], "suave")],
            [etiqueta(cerca / 2, -alto * 0.09, f"{num(cerca)} m"), etiqueta(cerca * 0.68, alto * 0.56, f"{num(largo_total)} m"),
             etiqueta(-cerca * 0.12, alto / 2, "?")],
            f"Triángulo rectángulo con base de {num(cerca)} m e hipotenusa de {num(largo_total)} m",
        ),
        respuesta=alto,
        verifica=lambda v: v**2 + cerca**2 == largo_total**2,
        procedimiento=[
            f"La pared o el poste forma un ángulo recto con el piso, así que {num(largo_total)} m es la hipotenusa.",
            f"Pitágoras: $h^2={num(largo_total)}^2-{num(cerca)}^2={num(largo_total**2)}-{num(cerca**2)}={num(cuadrado)}$.",
            rf"$h=\sqrt{{{num(cuadrado)}}}={num(alto)}$ m.",
        ],
        explicacion="En un triángulo rectángulo, el cuadrado de la hipotenusa es la suma de los cuadrados de los catetos.",
        pistas=["Ubica el ángulo recto: el lado que está al frente es la hipotenusa.", "Buscas un cateto, por eso se resta y luego se saca la raíz."],
        tipo="problema", tipo_error="procedimiento", unidad="m",
        errores=distintos(alto, {largo_total - cerca: "conceptual", cuadrado: "procedimiento", largo_total + cerca: "conceptual"}),
    )


TRIANGULOS = {
    (5, 5, 6): ("isósceles", "acutángulo"), (10, 10, 13): ("isósceles", "acutángulo"), (5, 5, 8): ("isósceles", "obtusángulo"),
    (6, 6, 11): ("isósceles", "obtusángulo"), (7, 8, 9): ("escaleno", "acutángulo"), (8, 9, 10): ("escaleno", "acutángulo"),
    (6, 8, 10): ("escaleno", "rectángulo"), (5, 12, 13): ("escaleno", "rectángulo"), (9, 12, 15): ("escaleno", "rectángulo"),
    (4, 6, 9): ("escaleno", "obtusángulo"), (5, 7, 11): ("escaleno", "obtusángulo"), (8, 15, 17): ("escaleno", "rectángulo"),
}


@plantilla("C3.3", 2)
def clasificar_por_medidas(r):
    lados = r.choice(list(TRIANGULOS))
    tipo_lados, tipo_angulos = TRIANGULOS[lados]
    a, b, c = lados
    orden = r.sample(lados, 3)
    cosa = r.choice(["una plancha de triplay", "un retazo de cuero", "una pieza de un rompecabezas"])
    otro = "escaleno" if tipo_lados == "isósceles" else "isósceles"
    suma, mayor = a * a + b * b, c * c
    signo = "=" if suma == mayor else (">" if suma > mayor else "<")
    opcion = lambda v, error="": Opcion(f"{v[0].capitalize()} y {v[1]}", v, error)  # noqa: E731

    def verifica(v):
        coseno = a * a + b * b - c * c
        angulo = "rectángulo" if coseno == 0 else ("acutángulo" if coseno > 0 else "obtusángulo")
        return v == ("isósceles" if len(set(lados)) == 2 else "escaleno", angulo)

    return Ejercicio(
        enunciado=f"Los lados de {cosa} triangular miden {orden[0]} cm, {orden[1]} cm y {orden[2]} cm. ¿Cómo se clasifica el triángulo "
        "según sus lados y según sus ángulos?",
        respuesta=opcion((tipo_lados, tipo_angulos)),
        distractores=[opcion((tipo_lados, x), "procedimiento") for x in ("acutángulo", "rectángulo", "obtusángulo") if x != tipo_angulos]
        + [opcion((otro, tipo_angulos), "conceptual")],
        verifica=verifica,
        procedimiento=[
            "Lados: " + ("hay dos iguales, es isósceles." if tipo_lados == "isósceles" else "los tres son diferentes, es escaleno."),
            f"El lado mayor es {c} cm. Compara: ${a}^2+{b}^2={suma}$ y ${c}^2={mayor}$.",
            f"Como ${suma}{signo}{mayor}$, el ángulo mayor es "
            + {"=": "recto", ">": "agudo", "<": "obtuso"}[signo] + f": el triángulo es {tipo_angulos}.",
        ],
        explicacion="Si la suma de los cuadrados de los lados menores es igual al cuadrado del mayor, el triángulo es rectángulo; "
        "si es mayor, acutángulo; si es menor, obtusángulo.",
        pistas=["Empieza comparando si hay lados iguales.", "Para los ángulos, eleva los lados al cuadrado y compara con el lado mayor."],
        tipo="opcion", tipo_error="procedimiento",
    )


@plantilla("C3.3", 3)
def altura_por_sombra(r):
    persona, sombra = r.choice([(F("1.5"), F(2)), (F("1.6"), F(2)), (F("1.2"), F("1.5")), (F("1.8"), F("2.4")), (F("1.6"), F("1.2"))])
    k = r.choice([3, 4, 5, 6])
    objeto = r.choice(["poste de luz", "eucalipto", "molle", "mástil del patio"])
    total = sombra * k
    alto = persona * k
    return Ejercicio(
        enunciado=f"A la misma hora, Killa, que mide {num(persona)} m, proyecta una sombra de {num(sombra)} m, y un {objeto} proyecta una "
        f"sombra de {num(total)} m. El terreno es plano. ¿Cuántos metros de altura tiene el {objeto}?",
        respuesta=alto,
        verifica=lambda v: v * sombra == persona * total,
        procedimiento=[
            "El sol forma el mismo ángulo con ambos, así que se forman dos triángulos semejantes.",
            rf"Plantea la proporción: $\frac{{h}}{{{num(total)}}}=\frac{{{num(persona)}}}{{{num(sombra)}}}$.",
            rf"$h=\frac{{{num(persona)}\times {num(total)}}}{{{num(sombra)}}}={num(alto)}$ m.",
        ],
        explicacion="En triángulos semejantes los lados correspondientes son proporcionales: altura y sombra crecen en la misma razón.",
        pistas=["Dibuja los dos triángulos: altura, sombra y rayo de sol.", "¿Cuántas veces es más larga la segunda sombra?"],
        tipo="problema", tipo_error="procedimiento", unidad="m",
        errores=distintos(alto, {total - sombra + persona: "conceptual", sombra / persona * total: "procedimiento"}),
    )


@plantilla("C3.3", 3)
def area_de_fachada(r):
    medio, alto, lado = r.choice([(3, 4, 5), (4, 3, 5), (6, 8, 10), (8, 6, 10), (5, 12, 13), (12, 5, 13), (15, 8, 17), (12, 9, 15), (12, 16, 20)])
    cosa = r.choice(["Un banderín del aniversario del colegio", "El frontis de una capilla", "Una pieza de vitral"])
    base, area = 2 * medio, medio * alto
    return Ejercicio(
        enunciado=f"{cosa} tiene forma de triángulo isósceles: sus lados iguales miden {lado} dm y su base mide {base} dm. ¿Cuál es su "
        "área en decímetros cuadrados?",
        visual=geometria(
            [poligono([(0, 0), (base, 0), (medio, alto)]), {"t": "linea", "p": [[medio, 0], [medio, alto]], "punteada": True}],
            [etiqueta(medio, -alto * 0.12, f"{base} dm"), etiqueta(medio * 0.28, alto * 0.62, f"{lado} dm"),
             etiqueta(medio * 1.72, alto * 0.62, f"{lado} dm")],
            f"Triángulo isósceles de base {base} dm y lados iguales de {lado} dm, con su altura punteada",
        ),
        respuesta=F(area),
        verifica=lambda v: (2 * v / base) ** 2 + F(base, 2) ** 2 == lado**2,
        procedimiento=[
            rf"La altura parte la base en dos mitades de ${base}\div 2={medio}$ dm.",
            rf"Pitágoras: $h=\sqrt{{{lado}^2-{medio}^2}}=\sqrt{{{lado**2 - medio**2}}}={alto}$ dm.",
            rf"Área: $\frac{{{base}\times {alto}}}{{2}}={area}$ dm².",
        ],
        explicacion="En un triángulo isósceles la altura divide la base en dos partes iguales y forma triángulos rectángulos.",
        pistas=["Para el área necesitas la altura, que no es ninguno de los lados dados.", "Usa Pitágoras en una de las dos mitades."],
        tipo="problema", tipo_error="formula", unidad="dm²",
        errores=distintos(area, {base * alto: "formula", F(base * lado, 2): "conceptual", F(medio * alto, 2): "procedimiento"}),
    )


@plantilla("C3.3", 2, examen=True)
def atajo_diagonal(r):
    a, b, c = r.choice(
        [(30, 40, 50), (60, 80, 100), (50, 120, 130), (90, 120, 150), (80, 150, 170), (120, 160, 200), (45, 60, 75), (36, 48, 60)]
    )
    lugar = r.choice(["un parque", "un campo deportivo", "un terreno de cultivo"])
    ahorro = a + b - c
    return Ejercicio(
        enunciado=f"Andrés cruza {lugar} rectangular de {b} m de largo y {a} m de ancho, en línea recta de una esquina a la "
        "esquina opuesta, en lugar de ir por el borde. ¿Cuántos metros recorre de menos?",
        visual=geometria(
            [poligono([(0, 0), (b, 0), (b, a), (0, a)], "suave"), {"t": "linea", "p": [[0, 0], [b, a]], "punteada": True}],
            [etiqueta(b / 2, -a * 0.12, f"{b} m"), etiqueta(b * 1.09, a / 2, f"{a} m")],
            f"Rectángulo de {b} m por {a} m con una diagonal punteada",
        ),
        respuesta=F(ahorro),
        verifica=lambda v: (a + b - v) ** 2 == a**2 + b**2,
        procedimiento=[
            f"Por el borde: ${b}+{a}={a + b}$ m.",
            rf"En línea recta: $\sqrt{{{b}^2+{a}^2}}=\sqrt{{{tex(a * a + b * b)}}}={c}$ m.",
            f"Recorre de menos: ${a + b}-{c}={ahorro}$ m.",
        ],
        explicacion="La diagonal es la hipotenusa del triángulo que forman el largo y el ancho; siempre es más corta que ir por ambos lados.",
        pistas=["El largo, el ancho y la diagonal forman un triángulo rectángulo.", "La pregunta pide una diferencia, no la diagonal."],
        tipo="problema", tipo_error="interpretacion", unidad="m",
        errores=distintos(ahorro, {c: "interpretacion", a + b: "interpretacion", abs(b - a): "conceptual"}),
    )


@plantilla("C3.3", 2, examen=True)
def angulos_iguales(r):
    v = r.choice([20, 30, 40, 50, 70, 80, 100, 110])
    cosa = r.choice([
        "Una escalera de tijera abierta forma con el piso", "Un banderín escolar tiene la forma de",
        "Dos palos de igual longitud, atados en la punta, forman con el suelo",
    ])
    igual = (180 - v) // 2
    opcion = lambda g, error="": Opcion(f"{g}°", g, error)  # noqa: E731
    return Ejercicio(
        enunciado=f"{cosa} un triángulo isósceles. El ángulo de la punta, entre los dos lados iguales, mide {v}°. "
        "¿Cuánto mide cada uno de los otros dos ángulos?",
        respuesta=opcion(igual),
        distractores=tres(igual, [
            opcion(180 - v, "procedimiento"), opcion(v, "conceptual"), opcion((360 - v) // 2, "conceptual"),
            opcion(igual + 10, "calculo"),
        ]),
        verifica=lambda g: g + g + v == 180,
        procedimiento=[
            f"Los otros dos ángulos suman $180°-{v}°={180 - v}°$.",
            rf"Como el triángulo es isósceles, son iguales: ${180 - v}°\div 2={igual}°$.",
        ],
        explicacion="En un triángulo isósceles, los ángulos opuestos a los lados iguales miden lo mismo.",
        pistas=["¿Cuánto suman los tres ángulos?", "Lo que queda se reparte entre dos ángulos iguales."],
        tipo="opcion", tipo_error="procedimiento",
    )


# --- C3.4 Área de formas seccionales ----------------------------------------------------------


@plantilla("C3.4", 1)
def area_en_l(r):
    a, b = r.randint(9, 16), r.randint(7, 12)
    c, d = r.randint(3, a - 4), r.randint(2, b - 3)
    lugar = r.choice(["un terreno", "el piso de una cocina", "un jardín"])
    abajo, arriba = a * (b - d), (a - c) * d
    return Ejercicio(
        enunciado=f"La figura muestra {lugar} en forma de L; todos sus ángulos son rectos. ¿Cuál es su área en metros cuadrados?",
        visual=visual_l(a, b, c, d, "m"),
        respuesta=F(abajo + arriba),
        verifica=lambda v: a * b - v == c * d,
        procedimiento=[
            "Divide la figura en dos rectángulos con un corte horizontal.",
            rf"Parte de abajo: ${a}\times ({b}-{d})={a}\times {b - d}={abajo}$ m².",
            rf"Parte de arriba: $({a}-{c})\times {d}={a - c}\times {d}={arriba}$ m².",
            f"Área total: ${abajo}+{arriba}={abajo + arriba}$ m².",
        ],
        explicacion="Una figura compuesta se corta en secciones conocidas y se suman sus áreas. También puedes restar la esquina que falta.",
        pistas=["Traza una línea que la convierta en dos rectángulos.", "Otra opción: completa el rectángulo grande y quita la esquina."],
        tipo="problema", tipo_error="procedimiento", unidad="m²",
        errores=distintos(abajo + arriba, {a * b: "interpretacion", 2 * (a + b): "conceptual", a * b + c * d: "procedimiento"}),
    )


@plantilla("C3.4", 1)
def area_con_hueco(r):
    a, b = r.choice([4, 5, 6, 7, 8]), r.choice([F("2.5"), F(3)])
    p, q = r.choice([(F("1.5"), F(1)), (F(2), F(1)), (F("1.2"), F(1)), (F(2), F("1.5")), (F(1), F(2))])
    quien = r.choice(["Luis", "Yadira", "Mateo"])
    area = a * b - p * q
    x, y = (a - p) / 2, (b - q) / 2
    return Ejercicio(
        enunciado=f"{quien} va a pintar una pared de {a} m de largo y {num(b)} m de alto que tiene una ventana de {num(p)} m por {num(q)} m. "
        "La ventana no se pinta. ¿Cuántos metros cuadrados pintará?",
        visual=geometria(
            [poligono([(0, 0), (a, 0), (a, b), (0, b)]), poligono([(x, y), (x + p, y), (x + p, y + q), (x, y + q)], "hueco")],
            [etiqueta(a / 2, -b * F("0.1"), f"{a} m"), etiqueta(a * F("1.08"), b / 2, f"{num(b)} m")],
            f"Pared rectangular de {a} por {num(b)} m con una ventana rectangular de {num(p)} por {num(q)} m",
        ),
        respuesta=area,
        verifica=lambda v: v + p * q == a * b,
        procedimiento=[
            rf"Pared completa: ${a}\times {num(b)}={num(a * b)}$ m².",
            rf"Ventana: ${num(p)}\times {num(q)}={num(p * q)}$ m².",
            f"Superficie por pintar: ${num(a * b)}-{num(p * q)}={num(area)}$ m².",
        ],
        explicacion="Cuando una figura tiene un hueco, se resta el área del hueco al área total.",
        pistas=["¿Qué parte de la pared no lleva pintura?", "Calcula las dos áreas por separado."],
        tipo="problema", tipo_error="interpretacion", unidad="m²",
        errores=distintos(area, {a * b: "interpretacion", a * b + p * q: "procedimiento"}),
    )


@plantilla("C3.4", 2)
def camino_circular(r):
    radio, ancho = r.choice([(2, 1), (3, 1), (3, 2), (4, 1), (4, 2), (5, 2), (5, 3), (6, 2), (6, 4), (8, 2)])
    centro, borde = r.choice([
        ("una pileta circular", "una vereda"), ("un jardín circular", "un camino de piedra"), ("un escenario circular", "una franja de seguridad"),
    ])
    fuera = radio + ancho
    area = PI * (fuera**2 - radio**2)
    tol = tolerancia(area)
    return Ejercicio(
        enunciado=f"Alrededor de {centro} de {radio} m de radio se construye {borde} de {ancho} m de ancho. ¿Cuántos metros cuadrados ocupa "
        rf"{borde.replace('una ', 'la ').replace('un ', 'el ')}? Usa $\pi\approx 3.14$.",
        visual=geometria(
            [{"t": "circulo", "c": [0, 0], "r": fuera}, {"t": "circulo", "c": [0, 0], "r": radio, "relleno": "hueco"},
             {"t": "linea", "p": [[0, 0], [radio, 0]]}],
            [etiqueta(radio / 2, fuera * 0.1, f"{radio} m"), etiqueta(radio + ancho / 2, fuera * 0.1, f"{ancho} m")],
            f"Dos círculos con el mismo centro: el interior de radio {radio} m y una franja de {ancho} m alrededor",
        ),
        respuesta=area, tolerancia=tol,
        verifica=lambda v: v / PI == ancho * (fuera + radio),
        procedimiento=[
            f"Radio exterior: ${radio}+{ancho}={fuera}$ m.",
            rf"Círculo grande: $3.14\times {fuera}^2={num(PI * fuera**2)}$ m². Círculo interior: $3.14\times {radio}^2={num(PI * radio**2)}$ m².",
            f"Franja: ${num(PI * fuera**2)}-{num(PI * radio**2)}={num(area)}$ m².",
        ],
        explicacion="La franja entre dos círculos con el mismo centro es una corona circular: área del grande menos área del pequeño.",
        pistas=["¿Cuánto mide el radio del círculo grande?", "La franja es lo que queda al quitar el círculo interior."],
        tipo="problema", tipo_error="formula", unidad="m²",
        errores=distintos(area, {PI * ancho**2: "conceptual", PI * fuera**2: "interpretacion", 2 * PI * ancho: "formula"}, tol),
    )


SECTORES = [
    (radio, grados) for radio in (3, 4, 6, 8, 9, 10, 12) for grados in (30, 40, 45, 60, 90, 120, 150, 240, 270)
    if radio**2 * grados % 360 == 0
]


@plantilla("C3.4", 2)
def sector_en_pi(r):
    radio, grados = r.choice(SECTORES)
    cosa = r.choice(["Una porción de queque redondo", "Un abanico de papel", "La zona que riega un aspersor", "Un pedazo de pizza"])
    unidad = "m²" if "aspersor" in cosa else "cm²"
    correcto = F(radio**2 * grados, 360)
    opcion = lambda v, error="": Opcion(f"{por_pi(v)} {unidad}", v, error)  # noqa: E731
    return Ejercicio(
        enunciado=f"{cosa} tiene forma de sector circular de {radio} {unidad[:-1]} de radio y un ángulo central de {grados}°. ¿Cuál es su "
        r"área en función de $\pi$?",
        visual=geometria(
            [{"t": "circulo", "c": [0, 0], "r": radio, "relleno": "ninguno"}, {"t": "sector", "c": [0, 0], "r": radio, "desde": 0, "hasta": grados}],
            [etiqueta(radio / 2, -radio * 0.12, f"{radio} {unidad[:-1]}"),
             etiqueta(radio * 0.35 * math.cos(math.radians(grados / 2)), radio * 0.35 * math.sin(math.radians(grados / 2)), f"{grados}°")],
            f"Sector circular de radio {radio} {unidad[:-1]} y ángulo central de {grados}°",
        ),
        respuesta=opcion(correcto),
        distractores=tres(correcto, [
            opcion(F(2 * radio * grados, 360), "formula"), opcion(F(radio**2), "interpretacion"),
            opcion(F(radio**2 * grados, 180), "procedimiento"), opcion(F(radio**2 * grados, 720), "procedimiento"),
        ]),
        verifica=lambda v: v * 360 / grados == radio**2,
        procedimiento=[
            rf"Área del círculo completo: $\pi\times {radio}^2={radio**2}\pi$.",
            rf"El sector es $\frac{{{grados}}}{{360}}={tex(F(grados, 360))}$ del círculo.",
            rf"Área del sector: ${tex(F(grados, 360))}\times {radio**2}\pi={tex(correcto)}\pi$.",
        ],
        explicacion="Un sector es una fracción del círculo: el ángulo central dividido entre 360°.",
        pistas=["¿Qué fracción de una vuelta completa representa el ángulo?", "Aplica esa fracción al área del círculo."],
        tipo="opcion", tipo_error="formula",
    )


@plantilla("C3.4", 3)
def material_sobrante(r):
    lado, cantidad = r.choice([8, 12, 16, 20, 24, 40]), r.choice([1, 4])
    quien = r.choice(["Una repostera", "Un carpintero", "Una costurera"])
    material = {"Una repostera": "una masa", "Un carpintero": "una plancha de triplay", "Una costurera": "una tela"}[quien]
    radio = F(lado, 2 if cantidad == 1 else 4)
    circulos = cantidad * PI * radio**2
    sobra = lado**2 - circulos
    tol = tolerancia(sobra)
    centros = [(lado / 2, lado / 2)] if cantidad == 1 else [(x * lado / 4, y * lado / 4) for x in (1, 3) for y in (1, 3)]
    corta = "el círculo más grande posible" if cantidad == 1 else "cuatro círculos iguales, acomodados en dos filas, que se tocan entre sí y con los bordes"
    return Ejercicio(
        enunciado=f"{quien} tiene {material} cuadrada de {lado} cm de lado y corta {corta}. ¿Cuántos centímetros cuadrados de material sobran? "
        r"Usa $\pi\approx 3.14$.",
        visual=geometria(
            [poligono([(0, 0), (lado, 0), (lado, lado), (0, lado)])]
            + [{"t": "circulo", "c": list(c), "r": float(radio), "relleno": "hueco"} for c in centros],
            [etiqueta(lado / 2, -lado * 0.08, f"{lado} cm")],
            f"Cuadrado de {lado} cm de lado con {'un círculo inscrito' if cantidad == 1 else 'cuatro círculos iguales en dos filas'}",
        ),
        respuesta=sobra, tolerancia=tol,
        verifica=lambda v: (v + PI * F(lado**2, 4)) == lado**2,
        procedimiento=[
            rf"Cuadrado: ${lado}^2={tex(lado**2)}$ cm².",
            rf"Radio de cada círculo: ${lado}\div {2 if cantidad == 1 else 4}={num(radio)}$ cm.",
            rf"Área de {'el círculo' if cantidad == 1 else 'los cuatro círculos'}: "
            + rf"${'' if cantidad == 1 else '4\\times '}3.14\times {num(radio)}^2={tex(circulos) if circulos.denominator == 1 else num(circulos)}$ cm².",
            f"Sobra: ${tex(lado**2)}-{tex(circulos) if circulos.denominator == 1 else num(circulos)}={tex(sobra) if sobra.denominator == 1 else num(sobra)}$ cm².",
        ],
        explicacion="El sobrante es el cuadrado menos los círculos. El radio se obtiene viendo cuántos radios caben a lo largo del lado.",
        pistas=["¿Cuántos radios caben en un lado del cuadrado?", "Sobrante = área del cuadrado menos área recortada."],
        tipo="problema", tipo_error="procedimiento", unidad="cm²",
        errores=distintos(sobra, {circulos: "interpretacion", lado**2 - PI * radio**2: "procedimiento"}, tol),
    )


@plantilla("C3.4", 3)
def corte_de_solido(r):
    caso = r.choice(["cilindro", "cono", "esfera"])
    opcion = lambda v, pi, error="": Opcion(f"{por_pi(v)} cm²" if pi else f"{num(v)} cm²", (F(v), pi), error)  # noqa: E731
    if caso == "esfera":
        total, d, s = r.choice([(5, 3, 4), (5, 4, 3), (10, 6, 8), (10, 8, 6), (13, 5, 12), (13, 12, 5), (15, 9, 12)])
        enunciado = (
            f"Una bola de madera de {total} cm de radio se corta con un plano que pasa a {d} cm de su centro. ¿Cuál es el área de la cara "
            r"circular que queda en el corte, en función de $\pi$?"
        )
        dibujo = solido("esfera", f"Esfera de radio {total} cm", radio=f"{total} cm")
        respuesta = opcion(s * s, True)
        otras = [opcion(total**2, True, "conceptual"), opcion((total - d) ** 2, True, "conceptual"), opcion(2 * s, True, "formula"),
                 opcion(d * d, True, "procedimiento")]
        verifica = lambda v: v[1] and v[0] + d**2 == total**2  # noqa: E731
        pasos = [
            f"El radio de la bola, la distancia {d} cm y el radio del corte forman un triángulo rectángulo.",
            f"Radio del corte al cuadrado: ${total}^2-{d}^2={total**2}-{d * d}={s * s}$.",
            rf"Área del corte: $\pi\times {s}^2={s * s}\pi$ cm².",
        ]
        idea = "Todo corte plano de una esfera es un círculo. Cuanto más lejos del centro, más pequeño."
    else:
        radio, h = r.choice([3, 4, 5, 6, 7]), r.choice([8, 9, 10, 12])
        forma, nombre = ("un rectángulo", "queso con forma de cilindro") if caso == "cilindro" else ("un triángulo", "adorno con forma de cono")
        corte = "por el centro de sus dos bases" if caso == "cilindro" else "por la punta y el centro de la base"
        enunciado = (
            f"Un {nombre}, de {radio} cm de radio y {h} cm de altura, se corta en dos partes iguales con un corte vertical que pasa {corte}. "
            "¿Cuál es el área de la cara plana que aparece en el corte?"
        )
        dibujo = solido(caso, f"{caso.capitalize()} de radio {radio} cm y altura {h} cm", radio=f"{radio} cm", alto=f"{h} cm")
        area = 2 * radio * h if caso == "cilindro" else radio * h
        respuesta = opcion(area, False)
        otras = [
            opcion(radio * h if caso == "cilindro" else 2 * radio * h, False, "conceptual" if caso == "cilindro" else "formula"),
            opcion(radio**2, True, "conceptual"), opcion(2 * radio * h, True, "formula"),
        ]
        verifica = lambda v: not v[1] and v[0] * (1 if caso == "cilindro" else 2) / h == 2 * radio  # noqa: E731
        pasos = [
            f"El corte tiene la forma de {forma}. Su base es el diámetro: $2\\times {radio}={2 * radio}$ cm, y su altura es {h} cm.",
            rf"Área: ${2 * radio}\times {h}={area}$ cm²." if caso == "cilindro" else rf"Área: $\frac{{{2 * radio}\times {h}}}{{2}}={area}$ cm².",
        ]
        idea = f"El corte vertical por el centro de un {caso} es {forma} cuya base es el diámetro."
    return Ejercicio(
        enunciado=enunciado, visual=dibujo, respuesta=respuesta, distractores=tres(respuesta.valor, otras), verifica=verifica,
        procedimiento=pasos, explicacion=idea,
        pistas=["Dibuja solo la cara que aparece después del corte: ¿qué figura plana es?", "Busca qué medidas del sólido son los lados de esa figura."],
        tipo="opcion", tipo_error="conceptual",
    )


@plantilla("C3.4", 2, examen=True)
def patio_con_semicirculo(r):
    largo_total, ancho = r.choice([8, 10, 12, 15, 18]), r.choice([4, 6, 8])
    lugar = r.choice(["El patio de un colegio inicial", "Una piscina municipal", "Un escenario"])
    radio = F(ancho, 2)
    medio = PI * radio**2 / 2
    area = largo_total * ancho + medio
    tol = tolerancia(area)
    return Ejercicio(
        enunciado=f"{lugar} tiene la forma de la figura: un rectángulo de {largo_total} m por {ancho} m unido a un semicírculo cuyo diámetro es el lado de {ancho} m. "
        r"¿Cuál es el área total en metros cuadrados? Usa $\pi\approx 3.14$.",
        visual=geometria(
            [poligono([(0, 0), (largo_total, 0), (largo_total, ancho), (0, ancho)]),
             {"t": "sector", "c": [largo_total, float(radio)], "r": float(radio), "desde": -90, "hasta": 90}],
            [etiqueta(largo_total / 2, -ancho * 0.12, f"{largo_total} m"), etiqueta(-largo_total * 0.08, ancho / 2, f"{ancho} m")],
            f"Rectángulo de {largo_total} por {ancho} m con un semicírculo en el lado derecho",
        ),
        respuesta=area, tolerancia=tol,
        verifica=lambda v: 8 * (v - largo_total * ancho) / PI == ancho**2,
        procedimiento=[
            rf"Rectángulo: ${largo_total}\times {ancho}={largo_total * ancho}$ m².",
            rf"Radio del semicírculo: ${ancho}\div 2={num(radio)}$ m. Área: $\frac{{3.14\times {num(radio)}^2}}{{2}}={num(medio)}$ m².",
            f"Total: ${largo_total * ancho}+{num(medio)}={num(area)}$ m².",
        ],
        explicacion="La figura se separa en un rectángulo y medio círculo; se calcula cada área y se suman.",
        pistas=["¿En qué figuras conocidas puedes separarla?", "El lado corto del rectángulo es el diámetro, no el radio."],
        tipo="problema", tipo_error="procedimiento", unidad="m²",
        errores=distintos(
            area, {largo_total * ancho + 2 * medio: "procedimiento", largo_total * ancho + PI * ancho**2 / 2: "formula", largo_total * ancho: "interpretacion"}, tol
        ),
    )


@plantilla("C3.4", 2, examen=True)
def seccion_de_canal(r):
    mayor, menor, alto = r.choice([(3, 1, 2), (4, 2, 1), (5, 3, 2), (6, 4, 3), (5, 2, 4), (6, 2, 3), (7, 3, 2), (8, 4, 3), (7, 4, 2), (4, 1, 2)])
    cosa = r.choice(["un canal de riego", "un dique de tierra", "un muro de contención"])
    arriba = cosa == "un canal de riego"
    area = F((mayor + menor) * alto, 2)
    x = F(mayor - menor, 2)
    p = [(x, 0), (x + menor, 0), (mayor, alto), (0, alto)] if arriba else [(0, 0), (mayor, 0), (x + menor, alto), (x, alto)]
    opcion = lambda v, error="": Opcion(f"{num(v)} m²", F(v), error)  # noqa: E731
    return Ejercicio(
        enunciado=f"Al cortar transversalmente {cosa} se ve la sección de la figura: un trapecio con bases de {mayor} m y {menor} m, y {alto} m de "
        "altura. ¿Cuál es el área de esa sección?",
        visual=geometria(
            [poligono(p), {"t": "linea", "p": [[float(x), 0], [float(x), alto]], "punteada": True}],
            [etiqueta(mayor / 2, alto * 1.15 if arriba else -alto * 0.15, f"{mayor} m"),
             etiqueta(mayor / 2, -alto * 0.15 if arriba else alto * 1.15, f"{menor} m"), etiqueta(float(x) + mayor * 0.09, alto / 2, f"{alto} m")],
            f"Trapecio con bases de {mayor} m y {menor} m, y altura de {alto} m",
        ),
        respuesta=opcion(area),
        distractores=tres(area, [
            opcion((mayor + menor) * alto, "formula"), opcion(mayor * alto, "interpretacion"), opcion(menor * alto, "interpretacion"),
            opcion(area + alto, "calculo"),
        ]),
        verifica=lambda v: v == menor * alto + (mayor - menor) * F(alto, 2),
        procedimiento=[
            rf"Suma de las bases: ${mayor}+{menor}={mayor + menor}$ m.",
            rf"Área del trapecio: $\frac{{{mayor + menor}\times {alto}}}{{2}}={num(area)}$ m².",
        ],
        explicacion="El área del trapecio es el promedio de sus bases multiplicado por la altura.",
        pistas=["Puedes separar la figura en un rectángulo y dos triángulos.", "Como las bases son distintas, se usa su promedio."],
        tipo="problema", tipo_error="formula",
    )


# --- C3.5 Vistas y cuerpos 3D -----------------------------------------------------------------
# `m[fila][columna]`: filas de atrás hacia adelante y columnas de izquierda a derecha.

FRENTE = "El lado marcado como «Frente» es la parte de adelante y no hay cubos escondidos."


def silueta(columnas):
    alto = max(columnas)
    return [[int(h >= nivel) for h in columnas] for nivel in range(alto, 0, -1)]


def frontal(m):
    return silueta([max(columna) for columna in zip(*m, strict=True)])


def lateral(m):
    """Desde la derecha: el lado izquierdo de la vista es la fila de adelante."""
    return silueta([max(fila) for fila in reversed(m)])


def superior(m):
    return [[int(h > 0) for h in fila] for fila in m]


def espejo(celdas):
    return [fila[::-1] for fila in celdas]


def con_cambio(celdas, columna):
    """La misma silueta con una columna más alta o, si ya es la mayor, más baja."""
    alturas = [sum(c) for c in zip(*celdas, strict=True)]
    alturas[columna] += 1 if alturas[columna] < max(alturas) or max(alturas) < 2 else -1
    return silueta(alturas)


def imagen(celdas, error="", desde_arriba=False):
    if desde_arriba:
        alt = "Cuadrados ocupados por fila, de atrás hacia adelante: " + "; ".join(" ".join(map(str, f)) for f in celdas)
    else:
        alt = "Columnas de izquierda a derecha con " + ", ".join(str(sum(c)) for c in zip(*celdas, strict=True)) + " cuadrados"
    return Opcion("", celdas, error, {"tipo": "vista", "celdas": celdas, "alt": alt})


def construccion(r, filas, vacios=False, vista=None):
    """Cubos apilados en los que cada pila se ve en el dibujo: ninguna queda detrás de otra más alta.

    Con `vista`, esa silueta no es simétrica: así la imagen reflejada también sirve como distractor.
    """
    while True:
        m = [[r.randint(0 if vacios else 1, 3) for _ in range(3)] for _ in range(filas)]
        visible = all(m[f][c] >= max(m[f + 1][max(0, c - 1):c + 2]) for f in range(filas - 1) for c in range(3))
        completa = all(map(any, m)) and all(map(any, zip(*m, strict=True)))
        if visible and completa and max(map(max, m)) > 1 and (not vacios or 0 in sum(m, [])):
            if vista is None or vista(m) != espejo(vista(m)):
                return m


def cubos(m):
    filas = "; ".join(", ".join(map(str, f)) for f in m)
    return {"tipo": "cubos", "alturas": m, "alt": f"Pilas de cubos, de atrás hacia adelante y de izquierda a derecha: {filas}"}


def se_ve(m, i, nivel, eje):
    """¿Hay algún cubo en esa línea de visión? Comprobación cubo por cubo, sin usar máximos."""
    return any((fila[i] if eje == "columna" else fila) > nivel for fila in (m if eje == "columna" else m[i]))


def es_silueta(celdas, m, eje):
    orden = range(len(m[0])) if eje == "columna" else range(len(m) - 1, -1, -1)
    alto = len(celdas)
    return len(celdas[0]) == len(orden) and not any(se_ve(m, i, alto, eje) for i in orden) and any(celdas[0]) and all(
        bool(celdas[alto - 1 - nivel][k]) == se_ve(m, i, nivel, eje) for nivel in range(alto) for k, i in enumerate(orden)
    )


@plantilla("C3.5", 1)
def contar_cubos(r):
    m = construccion(r, r.choice([2, 3]))
    total = sum(map(sum, m))
    quien = r.choice(["Mateo arma una torre con cubos de madera iguales", "En un almacén se apilaron cajas iguales con forma de cubo"])
    por_fila = [sum(f) for f in m]
    return Ejercicio(
        enunciado=f"{quien}, como muestra el dibujo. {FRENTE} ¿Cuántos cubos hay en total?",
        visual=cubos(m),
        respuesta=F(total),
        verifica=lambda v: sum(h > nivel for nivel in range(3) for fila in m for h in fila) == v,
        procedimiento=[
            "Cuenta la altura de cada pila, fila por fila, empezando por atrás: "
            + "; ".join("+".join(map(str, f)) + f"={sum(f)}" for f in m) + ".",
            f"Suma las filas: ${'+'.join(map(str, por_fila))}={total}$ cubos.",
        ],
        explicacion="Contar por pilas evita olvidar los cubos que están debajo de otros y solo se ven en parte.",
        pistas=["Cuenta cuántos cubos hay en cada pila.", "Debajo de cada cubo elevado hay otros cubos que lo sostienen."],
        tipo="numerica", tipo_error="grafico", unidad="cubos",
        errores=distintos(total, {sum(map(sum, superior(m))): "grafico", sum(map(sum, frontal(m))): "interpretacion"}),
    )


@plantilla("C3.5", 1)
def vista_de_frente(r):
    m = construccion(r, 2, vista=frontal)
    v = frontal(m)
    alturas = [sum(c) for c in zip(*v, strict=True)]
    return Ejercicio(
        enunciado=f"Yadira observa esta construcción de cubos. {FRENTE} Si la mira **de frente**, a la altura de los cubos, ¿qué silueta ve?",
        visual=cubos(m),
        respuesta=imagen(v),
        distractores=tres(v, [
            imagen(espejo(v), "grafico"), imagen(lateral(m), "interpretacion"), *(imagen(con_cambio(v, c), "grafico") for c in (1, 0, 2)),
        ]),
        verifica=lambda celdas: es_silueta(celdas, m, "columna"),
        procedimiento=[
            "De frente solo se distinguen tres columnas, de izquierda a derecha. La profundidad no se nota.",
            f"En cada columna manda la pila más alta: {alturas[0]}, {alturas[1]} y {alturas[2]} cubos.",
            f"La silueta tiene columnas de {alturas[0]}, {alturas[1]} y {alturas[2]} cuadrados.",
        ],
        explicacion="En la vista frontal, cada columna muestra la altura de la pila más alta que hay en esa línea.",
        pistas=["Imagina que te agachas delante de la construcción.", "Recorre de izquierda a derecha y anota la altura mayor de cada columna."],
        tipo="imagen", tipo_error="grafico",
    )


@plantilla("C3.5", 2)
def vista_de_costado(r):
    m = construccion(r, 3, vista=lateral)
    v = lateral(m)
    alturas = [sum(c) for c in zip(*v, strict=True)]
    return Ejercicio(
        enunciado=f"Luis se para **a la derecha** de esta construcción y la mira de costado. {FRENTE} ¿Qué silueta ve? En cada alternativa, el "
        "lado izquierdo corresponde a la parte de adelante.",
        visual=cubos(m),
        respuesta=imagen(v),
        distractores=tres(v, [
            imagen(espejo(v), "grafico"), imagen(frontal(m), "interpretacion"), *(imagen(con_cambio(v, c), "grafico") for c in (1, 0, 2)),
        ]),
        verifica=lambda celdas: es_silueta(celdas, m, "fila"),
        procedimiento=[
            "Desde la derecha se ven tres columnas: la fila de adelante, la del medio y la de atrás.",
            f"La pila más alta de cada fila es: adelante {alturas[0]}, medio {alturas[1]} y atrás {alturas[2]}.",
            f"De izquierda a derecha, la silueta tiene {alturas[0]}, {alturas[1]} y {alturas[2]} cuadrados.",
        ],
        explicacion="En la vista lateral se pierde el ancho: cada columna muestra la pila más alta de una fila.",
        pistas=["Imagina que caminas hasta el lado derecho: ¿qué parte te queda a la izquierda?", "Anota la altura mayor de cada fila, desde adelante hacia atrás."],
        tipo="imagen", tipo_error="grafico",
    )


@plantilla("C3.5", 2)
def plano_con_alturas(r):
    filas = r.choice([2, 3])
    v = None
    while v is None or v == espejo(v) or v == silueta(m[-1]):
        m = [[r.randint(1, 4) for _ in range(3)] for _ in range(filas)]
        v = frontal(m)
    alturas = [sum(c) for c in zip(*v, strict=True)]
    nombres = ["Atrás", "Adelante"] if filas == 2 else ["Atrás", "Medio", "Adelante"]
    cosa = r.choice(["un conjunto de edificios", "unas cajas apiladas"])
    return Ejercicio(
        enunciado=f"La tabla es el plano de {cosa} visto desde arriba. Cada número indica cuántos {'pisos' if 'edificios' in cosa else 'cajas'} "
        "hay en ese lugar. ¿Qué silueta se ve **de frente**?",
        visual={"tipo": "tabla", "titulo": "Alturas vistas desde arriba", "columnas": ["", "Izquierda", "Centro", "Derecha"],
                "filas": [[n, *f] for n, f in zip(nombres, m, strict=True)]},
        respuesta=imagen(v),
        distractores=tres(v, [
            imagen(silueta(m[-1]), "interpretacion"), imagen(espejo(v), "grafico"), imagen(silueta(m[0]), "interpretacion"),
            *(imagen(con_cambio(v, c), "procedimiento") for c in (0, 1, 2)),
        ]),
        verifica=lambda celdas: es_silueta(celdas, m, "columna"),
        procedimiento=[
            "De frente, los elementos de una misma columna de la tabla se tapan entre sí y se ve el más alto.",
            "Mayor de cada columna: " + ", ".join(
                f"{n} ({', '.join(map(str, c))}) → {max(c)}" for n, c in zip(("izquierda", "centro", "derecha"), zip(*m, strict=True), strict=True)
            ) + ".",
            f"La silueta tiene columnas de {alturas[0]}, {alturas[1]} y {alturas[2]} cuadrados.",
        ],
        explicacion="Lo alto que está atrás se ve por encima de lo bajo que está adelante, por eso se toma el mayor de cada columna.",
        pistas=["Lee la tabla por columnas, no por filas.", "En cada columna quédate con el número mayor."],
        tipo="imagen", tipo_error="interpretacion",
    )


@plantilla("C3.5", 3)
def maximo_de_cubos(r):
    alto = r.choice([2, 3])
    frente = [r.randint(1, alto) for _ in range(3)]
    costado = [r.randint(1, alto) for _ in range(2)]
    frente[r.randrange(3)] = costado[r.randrange(2)] = alto
    adelante, atras = costado
    fila_adelante, fila_atras = [min(f, adelante) for f in frente], [min(f, atras) for f in frente]
    total = sum(fila_adelante) + sum(fila_atras)

    def verifica(v):
        """Recorre todas las construcciones posibles de 3 × 2 y se queda con la más grande."""
        posibles = (
            sum(p) for p in product(range(alto + 1), repeat=6)
            if [max(p[i], p[i + 3]) for i in range(3)] == frente and [max(p[:3]), max(p[3:])] == costado
        )
        return max(posibles) == v

    return Ejercicio(
        enunciado="Una construcción de cubos iguales ocupa una base de 3 cubos de ancho y 2 de fondo. La figura es su vista de frente. Desde la "
        f"derecha se ven dos columnas: la de adelante con {adelante} {'cubo' if adelante == 1 else 'cubos'} de altura y la de atrás con {atras}. "
        "¿Cuál es la **mayor** cantidad de cubos que puede tener?",
        visual={"tipo": "vista", "celdas": silueta(frente), "alt": f"Vista de frente con columnas de {frente[0]}, {frente[1]} y {frente[2]} cuadrados"},
        respuesta=F(total),
        verifica=verifica,
        procedimiento=[
            "Cada pila no puede pasar de la altura que muestra su columna de frente ni de la que muestra su fila de costado: se toma la menor.",
            f"Fila de adelante (hasta {adelante}): ${'+'.join(map(str, fila_adelante))}={sum(fila_adelante)}$.",
            f"Fila de atrás (hasta {atras}): ${'+'.join(map(str, fila_atras))}={sum(fila_atras)}$.",
            f"Total: ${sum(fila_adelante)}+{sum(fila_atras)}={total}$ cubos.",
        ],
        explicacion="Dos vistas no fijan una única construcción, pero sí el máximo: cada pila llega hasta el menor de los dos límites.",
        pistas=["Dibuja la base de 3 por 2 y escribe en cada casilla la mayor altura permitida.", "Cada casilla debe respetar las dos vistas a la vez."],
        tipo="problema", tipo_error="interpretacion", unidad="cubos",
        errores=distintos(total, {sum(frente): "interpretacion", 2 * sum(frente): "procedimiento", sum(frente) + sum(costado): "procedimiento"}),
    )


@plantilla("C3.5", 3)
def completar_prisma(r):
    while True:
        m = construccion(r, r.choice([2, 3]), vacios=r.random() < 0.4)
        total, alto = sum(map(sum, m)), max(map(max, m))
        caja = len(m) * 3 * alto
        if total < caja:
            break
    return Ejercicio(
        enunciado=f"Rosa armó esta construcción con cubos iguales. {FRENTE} Sin mover los que ya están, quiere completarla hasta formar el prisma "
        "rectangular más pequeño que la contenga. ¿Cuántos cubos le faltan?",
        visual=cubos(m),
        respuesta=F(caja - total),
        verifica=lambda v: sum(alto - h for fila in m for h in fila) == v,
        procedimiento=[
            f"El prisma necesita 3 cubos de ancho, {len(m)} de fondo y {alto} de alto (la pila mayor).",
            rf"Cubos del prisma completo: $3\times {len(m)}\times {alto}={caja}$.",
            f"Cubos que ya hay: ${'+'.join(str(sum(f)) for f in m)}={total}$. Faltan ${caja}-{total}={caja - total}$.",
        ],
        explicacion="Las vistas dan las tres dimensiones del prisma; los que faltan son el total del prisma menos los cubos colocados.",
        pistas=["¿Qué ancho, fondo y alto debe tener el prisma?", "Cuenta los cubos que ya existen y réstalos del total."],
        tipo="problema", tipo_error="procedimiento", unidad="cubos",
        errores=distintos(caja - total, {total: "interpretacion", caja: "interpretacion"}),
    )


VISTAS = {  # sólido: (frente, costado, desde arriba)
    "cilindro": ("un rectángulo", "un rectángulo", "un círculo"),
    "cono": ("un triángulo", "un triángulo", "un círculo con un punto en el centro"),
    "esfera": ("un círculo", "un círculo", "un círculo"),
    "pirámide de base cuadrada": ("un triángulo", "un triángulo", "un cuadrado con sus diagonales"),
    "cubo": ("un cuadrado", "un cuadrado", "un cuadrado"),
    "prisma triangular echado": ("un triángulo", "un rectángulo", "un rectángulo dividido por una línea"),
    "prisma de base cuadrada": ("un rectángulo", "un rectángulo", "un cuadrado"),
}


@plantilla("C3.5", 2, examen=True)
def solido_segun_vistas(r):
    nombre = r.choice(list(VISTAS))
    frente, costado, arriba = VISTAS[nombre]
    cosa = r.choice(["una pieza de madera", "un envase", "un bloque de juguete", "una pieza de metal"])
    otros = r.sample([s for s in VISTAS if s != nombre], 6)
    parecido = lambda s: sum(a == b for a, b in zip(VISTAS[s], VISTAS[nombre], strict=True))  # noqa: E731
    otros.sort(key=parecido, reverse=True)
    return Ejercicio(
        enunciado=f"Un estudiante dibujó tres vistas de {cosa}: de frente se ve {frente}, de costado se ve {costado} y desde arriba se ve {arriba}. "
        "¿Qué cuerpo geométrico es?",
        respuesta=Opcion(nombre.capitalize(), nombre),
        distractores=[Opcion(s.capitalize(), s, "interpretacion" if parecido(s) else "conceptual") for s in otros[:3]],
        verifica=lambda v: VISTAS[v] == (frente, costado, arriba),
        procedimiento=[
            f"La vista desde arriba, {arriba}, informa sobre la base del cuerpo.",
            f"Las vistas de frente y de costado ({frente} y {costado}) informan sobre cómo sube el cuerpo.",
            f"El cuerpo que cumple las tres vistas a la vez es: {nombre}.",
        ],
        explicacion="Una sola vista no basta para identificar un cuerpo: hay que combinar las tres.",
        pistas=["Empieza por la vista desde arriba.", "Descarta los cuerpos que no cumplan alguna de las tres vistas."],
        tipo="opcion", tipo_error="interpretacion",
    )


@plantilla("C3.5", 2, examen=True)
def vista_desde_arriba(r):
    m = construccion(r, r.choice([2, 3]), vacios=True, vista=superior)
    v = superior(m)
    opcion = lambda celdas, error="": imagen(celdas, error, desde_arriba=True)  # noqa: E731

    def alternada(fila, columna):
        otra = [list(f) for f in v]
        otra[fila][columna] = 1 - otra[fila][columna]
        return otra

    candidatos = [
        opcion(espejo(v), "grafico"), opcion(v[::-1], "grafico"), opcion([[1] * 3 for _ in m], "interpretacion"),
        *(opcion(alternada(f, c), "grafico") for f in range(len(m)) for c in range(3) if any(alternada(f, c)[f])),
    ]
    return Ejercicio(
        enunciado=f"Un dron toma una foto de esta construcción de cubos exactamente **desde arriba**. {FRENTE} ¿Qué figura aparece en la foto? En cada "
        "alternativa, el borde inferior corresponde a la parte de adelante.",
        visual=cubos(m),
        respuesta=opcion(v),
        distractores=tres(v, candidatos),
        verifica=lambda celdas: {(f, c) for f, fila in enumerate(celdas) for c, x in enumerate(fila) if x}
        == {(f, c) for f, fila in enumerate(m) for c, h in enumerate(fila) if h},
        procedimiento=[
            "Desde arriba no se distinguen las alturas: solo importa si en cada lugar hay o no hay cubos.",
            "De atrás hacia adelante, las filas tienen " + ", ".join(str(sum(f)) for f in v) + " lugares ocupados.",
            "Se marca un cuadrado por cada lugar ocupado, respetando su posición.",
        ],
        explicacion="La vista superior es la huella de la construcción: cada pila se ve como un cuadrado, sin importar su altura.",
        pistas=["¿Qué lugares del piso están cubiertos?", "Una pila de tres cubos y una de uno se ven igual desde arriba."],
        tipo="imagen", tipo_error="grafico",
    )
