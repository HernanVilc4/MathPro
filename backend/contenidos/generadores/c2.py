"""Plantillas de la competencia 2: regularidad, equivalencia y cambio."""
from fractions import Fraction
from math import gcd

from contenidos.numeros import num, soles, tex

from .base import Ejercicio, Opcion, plantilla

VECES = {2: "el doble", 3: "el triple", 4: "el cuádruple"}


# --- Ayudas de escritura algebraica ---------------------------------------------------------------


def poli(*terminos):
    """«2x - 3y + 1» a partir de pares (coeficiente, parte literal). Omite ceros y unos."""
    salida = ""
    for coef, literal in terminos:
        if not coef:
            continue
        cuerpo = literal if literal and abs(coef) == 1 else tex(abs(coef)) + literal
        if salida:
            salida += f" {'-' if coef < 0 else '+'} {cuerpo}"
        else:
            salida = ("-" if coef < 0 else "") + cuerpo
    return salida or "0"


def lineal(m, b, variable="x"):
    return poli((m, variable), (b, ""))


def polinomio(coeficientes, error=""):
    """Opción con el polinomio {grado: coeficiente}; su valor es la función, para evaluarla en varios puntos."""
    texto = poli(*((c, {0: "", 1: "x"}.get(g, f"x^{g}")) for g, c in sorted(coeficientes.items(), reverse=True)))
    return Opcion(f"${texto}$", lambda x: sum(c * x**g for g, c in coeficientes.items()), error)


def equivale(funcion):
    """Verificador: la opción da lo mismo que `funcion` en más puntos que su grado."""
    return lambda v: all(v(x) == funcion(x) for x in (-3, 2, 5, 10))


def par(x, y):
    return rf"$({tex(x)};\, {tex(y)})$"


def sistema(primera, segunda):
    return rf"$\begin{{cases}} {primera} \\ {segunda} \end{{cases}}$"


def tipicos(respuesta, *pares):
    """Errores típicos que no coinciden con la respuesta para estos números."""
    salida = {}
    for valor, error in pares:
        if valor != respuesta:
            salida.setdefault(Fraction(valor), error)
    return salida


def concluye(coef, derecha, x):
    """Último paso de una ecuación; con coeficiente 1 no repite «$x = 8$, entonces $x = 8$»."""
    return f"$x = {tex(x)}$" if coef == 1 else f"${poli((coef, 'x'))} = {tex(derecha)}$, entonces $x = {tex(x)}$"


def cuenta(n, uno, varios):
    return f"{n} {uno if n == 1 else varios}"


def entero(r, desde, hasta, sin=()):
    return r.choice([n for n in range(desde, hasta + 1) if n not in sin])


# --- C2.1 Ecuaciones con dos incógnitas ------------------------------------------------------------


@plantilla("C2.1", 1)
def comprobar_par(r):
    x = r.randint(3, 9)
    y, k = r.randint(1, x - 1), r.randint(1, 3)
    s, t = x + y, k * x - y
    segunda = f"{poli((k, 'x'), (-1, 'y'))} = {tex(t)}"
    return Ejercicio(
        enunciado=f"¿Qué par ordenado $(x;\\, y)$ es solución del sistema {sistema(f'x + y = {s}', segunda)}?",
        respuesta=Opcion(par(x, y), (x, y)),
        distractores=[
            Opcion(par(y, x), (y, x), "interpretacion"),
            Opcion(par(x + 1, y - 1), (x + 1, y - 1), "conceptual"),
            Opcion(par(x + 1, y + k), (x + 1, y + k), "conceptual"),
        ],
        verifica=lambda v: v[0] + v[1] == s and k * v[0] - v[1] == t,
        procedimiento=[
            f"Reemplaza {par(x, y)} en la primera ecuación: ${x} + {y} = {s}$. Se cumple.",
            f"Reemplaza en la segunda: ${f'{k}({x})' if k > 1 else x} - {y} = {tex(t)}$. También se cumple.",
            "Los otros pares fallan en al menos una de las dos ecuaciones.",
        ],
        explicacion="La solución de un sistema es el par que cumple **las dos** ecuaciones al mismo tiempo.",
        pistas=["Reemplaza cada par en la primera ecuación.", "El par que pase la primera prueba debe pasar también la segunda."],
        tipo="opcion", tipo_error="conceptual",
    )


@plantilla("C2.1", 1)
def despejar_incognita(r):
    a, c = r.randint(2, 7), r.randint(10, 30)
    nombre = r.choice(["Killa", "Mateo", "Yadira", "Andrés"])
    return Ejercicio(
        enunciado=f"Para usar el método de sustitución, {nombre} necesita despejar $y$ en la ecuación "
        f"${a}x + y = {c}$. ¿Cuál es el despeje correcto?",
        respuesta=Opcion(f"$y = {c} - {a}x$", lambda x: c - a * x),
        distractores=[
            Opcion(f"$y = {c} + {a}x$", lambda x: c + a * x, "procedimiento"),
            Opcion(f"$y = {a}x - {c}$", lambda x: a * x - c, "procedimiento"),
            Opcion(rf"$y = \frac{{{c}}}{{{a}x}}$", lambda x: Fraction(c, a * x), "conceptual"),
        ],
        verifica=lambda v: all(a * x + v(x) == c for x in (1, 2, 5)),
        procedimiento=[
            f"${a}x$ está sumando a $y$. Resta ${a}x$ en los dos miembros.",
            f"$y = {c} - {a}x$",
            f"Comprueba con $x = 1$: $y = {c - a}$ y ${a}(1) + {c - a} = {c}$." if c != a else "Comprueba con $x = 1$.",
        ],
        explicacion="Para despejar una incógnita se hace la misma operación en ambos miembros de la ecuación.",
        pistas=[f"¿Qué operación une a ${a}x$ con $y$?", "Usa la operación contraria en los dos miembros."],
        tipo="opcion", tipo_error="procedimiento",
    )


@plantilla("C2.1", 1)
def cantidad_multiplo(r):
    a, b = r.sample(["Rosa", "Luis", "Killa", "Mateo", "Yadira", "Andrés"], 2)
    cosa, cuantas = r.choice([
        ("botellas para reciclar", "Cuántas botellas"), ("tapitas para una campaña", "Cuántas tapitas"),
        ("kilos de papel usado", "Cuántos kilos"), ("puntos en un juego", "Cuántos puntos"),
    ])
    k, menor = r.choice([2, 3, 4]), r.randint(4, 15)
    total = menor * (k + 1)
    return Ejercicio(
        enunciado=f"{a} y {b} juntaron {total} {cosa}. {a} juntó {VECES[k]} que {b}. ¿{cuantas} juntó {a}?",
        respuesta=k * menor,
        verifica=lambda v: v + v / k == total,
        procedimiento=[
            f"Llama $x$ a lo que juntó {b} e $y$ a lo que juntó {a}: {sistema(f'x + y = {total}', f'y = {k}x')}",
            f"Sustituye $y$ en la primera ecuación: $x + {k}x = {total}$, es decir, ${k + 1}x = {total}$.",
            f"$x = {menor}$. Entonces $y = {k} \\times {menor} = {k * menor}$.",
        ],
        explicacion=f"Son {k + 1} partes iguales en total y a {a} le corresponden {k} de ellas.",
        pistas=[f"Escribe una ecuación para el total y otra para «{VECES[k]}».", f"Si {b} juntó $x$, ¿cómo escribes lo que juntó {a}?"],
        tipo="problema", tipo_error="interpretacion",
        errores=tipicos(k * menor, (menor, "interpretacion"), (Fraction(total, 2), "conceptual"), (Fraction(total, k), "procedimiento")),
    )


METODOS = {
    (1, 1): "Sumar las dos ecuaciones",
    (1, -1): "Restar la segunda ecuación de la primera",
    (2, 1): "Multiplicar la primera por 2 y sumarle la segunda",
    (1, -2): "Multiplicar la segunda por 2 y restarla de la primera",
}


@plantilla("C2.1", 2)
def elegir_procedimiento(r):
    k1, k2 = r.choice(list(METODOS))
    b = r.randint(1, 4)
    b1, b2 = {(1, 1): (b, -b), (1, -1): (b, b), (2, 1): (b, -2 * b), (1, -2): (2 * b, b)}[k1, k2]
    a1 = r.randint(1, 6)
    a2 = r.choice([n for n in range(1, 7) if n != a1 and 2 * n != a1])
    x, y = r.randint(1, 6), r.randint(1, 5)
    c1, c2 = a1 * x + b1 * y, a2 * x + b2 * y
    opciones = {m: Opcion(t, m, "procedimiento") for m, t in METODOS.items()}
    correcta = opciones.pop((k1, k2))
    return Ejercicio(
        enunciado="¿Con cuál de estos procedimientos se elimina una incógnita del sistema "
        + sistema(f"{poli((a1, 'x'), (b1, 'y'))} = {tex(c1)}", f"{poli((a2, 'x'), (b2, 'y'))} = {tex(c2)}") + "?",
        respuesta=Opcion(correcta.texto, correcta.valor),
        distractores=list(opciones.values()),
        verifica=lambda v: 0 in (v[0] * a1 + v[1] * a2, v[0] * b1 + v[1] * b2),
        procedimiento=[
            f"Compara los coeficientes de $y$: ${tex(b1)}$ en la primera y ${tex(b2)}$ en la segunda.",
            f"{correcta.texto}: los términos en $y$ quedan ${poli((k1 * b1, 'y'), (k2 * b2, 'y'))} = 0$.",
            f"Queda ${poli((k1 * a1 + k2 * a2, 'x'))} = {tex(k1 * c1 + k2 * c2)}$, con una sola incógnita.",
        ],
        explicacion="El método de reducción busca que los términos de una incógnita sumen cero al operar con las dos ecuaciones.",
        pistas=["Mira primero los coeficientes de $y$. ¿Son iguales, opuestos o uno es el doble del otro?",
                "Prueba cada opción solo con los términos en $y$: el resultado debe ser cero."],
        tipo="opcion", tipo_error="procedimiento",
    )


@plantilla("C2.1", 2)
def entradas_feria(r):
    adultos, menores = r.randint(12, 60), r.randint(15, 90)
    pa, pn = r.choice([8, 10, 12, 15]), r.choice([4, 5, 6])
    evento = r.choice(["la feria gastronómica del colegio", "el festival de danzas", "la función de teatro escolar", "el bingo del colegio"])
    n, total = adultos + menores, adultos * pa + menores * pn
    return Ejercicio(
        enunciado=f"Para {evento} se vendieron {n} entradas. La de adulto cuesta {soles(pa)} y la de estudiante, {soles(pn)}. "
        f"Se recaudaron {soles(total)}. ¿Cuántas entradas de adulto se vendieron?",
        respuesta=adultos,
        verifica=lambda v: v * pa + (n - v) * pn == total,
        procedimiento=[
            f"Sea $x$ el número de entradas de adulto e $y$ el de estudiante: {sistema(f'x + y = {n}', f'{pa}x + {pn}y = {tex(total)}')}",
            f"Multiplica la primera por {pn}: ${pn}x + {pn}y = {tex(pn * n)}$.",
            f"Réstala de la segunda: ${pa - pn}x = {tex(total - pn * n)}$, entonces $x = {adultos}$.",
        ],
        explicacion="Una ecuación cuenta las entradas y la otra cuenta el dinero. Juntas permiten hallar las dos cantidades.",
        pistas=["Plantea una ecuación para la cantidad de entradas y otra para el dinero.",
                f"Imagina que todas fueran de estudiante: ¿cuánto dinero faltaría para llegar a {soles(total)}?"],
        tipo="problema", tipo_error="procedimiento", unidad="entradas",
        errores=tipicos(adultos, (menores, "interpretacion"), (Fraction(n, 2), "conceptual")),
    )


@plantilla("C2.1", 2)
def resolver_por_reduccion(r):
    x, y = r.randint(1, 9), entero(r, -4, 8, sin=(0,))
    a1, a2, b = r.randint(1, 5), r.randint(1, 5), r.randint(2, 5)
    c1, c2 = a1 * x + b * y, a2 * x - b * y
    return Ejercicio(
        enunciado="Resuelve el sistema "
        + sistema(f"{poli((a1, 'x'), (b, 'y'))} = {tex(c1)}", f"{poli((a2, 'x'), (-b, 'y'))} = {tex(c2)}")
        + ". ¿Cuál es el valor de $x$?",
        respuesta=x,
        verifica=lambda v: a2 * v - b * ((c1 - a1 * v) / b) == c2,
        procedimiento=[
            f"Los términos ${b}y$ y $-{b}y$ son opuestos: suma las dos ecuaciones.",
            f"${poli((a1 + a2, 'x'))} = {tex(c1 + c2)}$",
            f"$x = {x}$. Al reemplazar en la primera ecuación se obtiene $y = {tex(y)}$.",
        ],
        explicacion="Cuando una incógnita tiene coeficientes opuestos, al sumar las ecuaciones desaparece.",
        pistas=["Observa los coeficientes de $y$.", "Suma miembro a miembro: ¿qué ocurre con $y$?"],
        tipo="numerica", tipo_error="procedimiento",
        errores=tipicos(x, (y, "interpretacion"), (Fraction(c1 - c2, a1 + a2), "procedimiento"), (c1 + c2, "procedimiento")),
    )


@plantilla("C2.1", 3)
def precios_de_dos_compras(r):
    uno, varios_uno, dos, varios_dos, precio_uno, precio_dos = r.choice([
        ("jugo de papaya", "jugos de papaya", "pan con palta", "panes con palta", (4, 5, 6), (2, 3)),
        ("porción de anticuchos", "porciones de anticuchos", "vaso de chicha", "vasos de chicha", (9, 10, 12), (2, 3)),
        ("cuaderno", "cuadernos", "lapicero", "lapiceros", (5, 6, 7), (1, 2)),
        ("ceviche", "ceviches", "porción de cancha", "porciones de cancha", (15, 18, 20), (3, 4)),
    ])
    p, q = r.choice(precio_uno), r.choice(precio_dos)
    (a, b), (c, d) = r.choice([((3, 2), (2, 5)), ((2, 3), (3, 4)), ((4, 3), (3, 5)), ((2, 5), (5, 3)), ((3, 4), (4, 3))])
    t1, t2 = a * p + b * q, c * p + d * q
    articulo = "una" if uno.startswith("porción") else "un"
    return Ejercicio(
        enunciado=f"Por {a} {varios_uno} y {b} {varios_dos} se paga {soles(t1)}. Por {c} {varios_uno} y {d} {varios_dos} "
        f"se paga {soles(t2)}. ¿Cuánto cuesta {articulo} {uno}?",
        respuesta=p,
        verifica=lambda v: c * v + d * ((t1 - a * v) / b) == t2,
        procedimiento=[
            f"Sea $x$ el precio de {articulo} {uno} e $y$ el otro precio: {sistema(f'{a}x + {b}y = {t1}', f'{c}x + {d}y = {t2}')}",
            f"Iguala los coeficientes de $y$: multiplica la primera por {d} y la segunda por {b}. "
            f"Obtienes ${a * d}x + {b * d}y = {t1 * d}$ y ${c * b}x + {b * d}y = {t2 * b}$.",
            f"Resta: ${poli((a * d - c * b, 'x'))} = {tex(t1 * d - t2 * b)}$, entonces $x = {p}$.",
            f"Comprueba: con $x = {p}$ e $y = {q}$, ${c}({p}) + {d}({q}) = {t2}$.",
        ],
        explicacion="Si ningún término se elimina directamente, se multiplican las ecuaciones hasta igualar los coeficientes de una incógnita.",
        pistas=["Plantea una ecuación por cada compra.", f"Busca que $y$ tenga el mismo coeficiente en ambas: el múltiplo común de {b} y {d} es {b * d}."],
        tipo="problema", tipo_error="procedimiento", unidad="soles",
        errores=tipicos(p, (q, "interpretacion")),
    )


@plantilla("C2.1", 3)
def cantidad_de_soluciones(r):
    a, b = r.randint(1, 5), entero(r, -4, 4, sin=(0,))
    c, k = r.randint(2, 12), r.randint(2, 4)
    caso = r.choice(["una", "ninguna", "infinitas"])
    a2, b2, c2 = k * a, k * b, k * c
    if caso == "ninguna":
        c2 += r.choice([-1, 1, 2, 3])
    if caso == "una":
        b2 = -b2
    textos = {
        "una": "Una sola solución: las rectas se cortan en un punto",
        "ninguna": "Ninguna solución: las rectas son paralelas",
        "infinitas": "Infinitas soluciones: las dos ecuaciones representan la misma recta",
        "dos": "Exactamente dos soluciones: una por cada ecuación",
    }
    final = {
        "una": f"Los coeficientes de $x$ guardan la razón {k}, pero los de $y$ no: las rectas tienen distinta inclinación.",
        "ninguna": f"Los coeficientes guardan la razón {k}, pero ${k} \\times {c} = {k * c}$ y la segunda ecuación dice ${c2}$: es una contradicción.",
        "infinitas": f"El término independiente también cumple: ${k} \\times {c} = {c2}$. La segunda ecuación es {k} veces la primera.",
    }

    def verifica(v):
        if a * b2 != a2 * b:
            return v == "una"
        return v == ("infinitas" if a * c2 == a2 * c else "ninguna")

    return Ejercicio(
        enunciado="¿Cuántas soluciones tiene el sistema "
        + sistema(f"{poli((a, 'x'), (b, 'y'))} = {c}", f"{poli((a2, 'x'), (b2, 'y'))} = {c2}") + "?",
        respuesta=Opcion(textos[caso], caso),
        distractores=[Opcion(t, v, "conceptual") for v, t in textos.items() if v != caso],
        verifica=verifica,
        procedimiento=[f"Multiplica la primera ecuación por {k}: ${poli((k * a, 'x'), (k * b, 'y'))} = {k * c}$.", f"Compárala con la segunda. {final[caso]}"],
        explicacion="Dos rectas distintas se cortan en un punto o son paralelas. Si las ecuaciones son equivalentes, la recta es la misma.",
        pistas=[f"Multiplica la primera ecuación por {k} y compárala con la segunda.", "¿Coinciden los coeficientes de $x$, los de $y$ y el número del segundo miembro?"],
        tipo="opcion", tipo_error="conceptual",
    )


@plantilla("C2.1", 2, examen=True)
def vehiculos_y_ruedas(r):
    lugar, uno, n1, dos, n2, partes = r.choice([
        ("En un paradero hay", "autos", 4, "mototaxis", 3, "ruedas"),
        ("En una granja hay", "cuyes", 4, "gallinas", 2, "patas"),
        ("En un taller hay", "triciclos", 3, "bicicletas", 2, "ruedas"),
    ])
    x, y = r.randint(5, 20), r.randint(5, 20)
    n, total = x + y, n1 * x + n2 * y
    return Ejercicio(
        enunciado=f"{lugar} {uno} y {dos}. En total se cuentan {n} {'animales' if partes == 'patas' else 'vehículos'} y {total} {partes}. "
        f"¿Cuántos {uno} hay?",
        respuesta=x,
        verifica=lambda v: n1 * v + n2 * (n - v) == total,
        procedimiento=[
            f"Sea $x$ el número de {uno} e $y$ el de {dos}: {sistema(f'x + y = {n}', f'{n1}x + {n2}y = {total}')}",
            f"De la primera, $y = {n} - x$. Sustituye: ${n1}x + {n2}({n} - x) = {total}$.",
            f"Agrupa y resta ${n2 * n}$ en ambos miembros: {concluye(n1 - n2, total - n2 * n, x)}.",
        ],
        explicacion=f"Una ecuación cuenta los elementos y la otra cuenta las {partes}.",
        pistas=[f"Escribe una ecuación para el total y otra para las {partes}.", "Despeja una incógnita en la ecuación más simple."],
        tipo="problema", tipo_error="procedimiento",
        errores=tipicos(x, (y, "interpretacion"), (Fraction(n, 2), "conceptual")),
    )


@plantilla("C2.1", 2, examen=True)
def solucion_en_grafico(r):
    while True:
        x, y = entero(r, -3, 4, sin=(0,)), entero(r, -3, 4, sin=(0,))
        m1, m2 = r.sample([-2, -1, 1, 2], 2)
        b1, b2 = y - m1 * x, y - m2 * x
        if x != y and max(abs(b1), abs(b2)) <= 5:
            break
    return Ejercicio(
        enunciado="Las rectas $L_1$ y $L_2$ representan las dos ecuaciones de un sistema. Según el gráfico, ¿cuál es la solución $(x;\\, y)$ del sistema?",
        respuesta=Opcion(par(x, y), (x, y)),
        distractores=[
            Opcion(par(y, x), (y, x), "interpretacion"),
            Opcion(par(0, b1), (0, b1), "grafico"),
            Opcion(par(0, b2), (0, b2), "grafico"),
        ],
        verifica=lambda v: all(v[1] == m * v[0] + b for m, b in ((m1, b1), (m2, b2))),
        procedimiento=[
            "La solución debe estar en las dos rectas, así que es su punto de intersección.",
            f"Desde el punto de corte baja o sube al eje $x$: $x = {tex(x)}$.",
            f"Ve en horizontal al eje $y$: $y = {tex(y)}$. La solución es {par(x, y)}.",
        ],
        explicacion="El punto donde se cortan las rectas es el único que cumple ambas ecuaciones.",
        pistas=["Busca el punto que pertenece a las dos rectas.", "Lee primero el valor en el eje $x$ y luego en el eje $y$."],
        tipo="grafico", tipo_error="grafico",
        visual={"tipo": "plano", "rango": [-6, 6, -6, 6], "rectas": [{"m": m1, "b": b1, "etiqueta": "L1"}, {"m": m2, "b": b2, "etiqueta": "L2"}],
                "alt": f"Plano cartesiano con dos rectas que se cortan. L1: y = {lineal(m1, b1)}. L2: y = {lineal(m2, b2)}."},
    )


# --- C2.2 Formación de funciones -------------------------------------------------------------------


@plantilla("C2.2", 1)
def tarifa_en_tabla(r):
    texto, cx, cy, pregunta = r.choice([
        ("Una mototaxi cobra {b} al subir y {a} por cada kilómetro.", "Kilómetros (x)", "Costo en soles (y)", "un recorrido de {x} km"),
        ("Alquilar una bicicleta cuesta {b} de inscripción y {a} por cada hora.", "Horas (x)", "Costo en soles (y)", "un alquiler de {x} horas"),
        ("Un servicio de envíos cobra {b} por recojo y {a} por cada kilo.", "Kilos (x)", "Costo en soles (y)", "un paquete de {x} kg"),
    ])
    a, b, x = r.choice([Fraction(3, 2), 2, Fraction(5, 2), 3, 4]), r.choice([2, 3, 5, 6]), r.randint(5, 10)
    f = {n: a * n + b for n in (1, 2, 3)}
    y = a * x + b
    return Ejercicio(
        enunciado=f"{texto.format(a=soles(a), b=soles(b))} Completa la tabla: ¿cuánto cuesta {pregunta.format(x=x)}?",
        respuesta=y,
        verifica=lambda v: (v - b) / a == x,
        procedimiento=[
            f"La regla es $y = {num(a)}x + {b}$: lo que cuesta cada unidad por $x$, más el cobro inicial.",
            f"Para $x = {x}$: $y = {num(a)} \\times {x} + {b} = {num(a * x)} + {b} = {num(y)}$.",
        ],
        explicacion="Cada valor de $x$ determina un único valor de $y$: eso es una función.",
        pistas=["¿Cuánto se paga aunque el recorrido o el tiempo sea cero?", f"Multiplica {num(a)} por {x} y no olvides el cobro inicial."],
        tipo="tabla", tipo_error="procedimiento", unidad="soles",
        visual={"tipo": "tabla", "titulo": "Costo del servicio", "columnas": [cx, cy], "filas": [*([str(n), num(v)] for n, v in f.items()), [str(x), "?"]]},
        errores=tipicos(y, (a * x, "procedimiento"), ((a + b) * x, "conceptual"), (f[3] + a, "interpretacion")),
    )


@plantilla("C2.2", 1)
def regla_de_tabla(r):
    m = r.randint(2, 6)
    b = entero(r, 2, 7, sin=(m,))
    filas = {x: m * x + b for x in (1, 2, 3, 4)}
    regla = lambda p, q, error="": Opcion(f"$y = {lineal(p, q)}$", (p, q), error)  # noqa: E731
    return Ejercicio(
        enunciado="¿Qué regla permite obtener $y$ a partir de $x$ en **todas** las filas de la tabla?",
        respuesta=regla(m, b),
        distractores=[regla(m + b, 0, "conceptual"), regla(b, m, "procedimiento"), regla(1, m + b - 1, "conceptual")],
        verifica=lambda v: all(v[0] * x + v[1] == y for x, y in filas.items()),
        procedimiento=[
            f"Cuando $x$ aumenta 1, $y$ aumenta ${filas[2]} - {filas[1]} = {m}$. Ese es el coeficiente de $x$.",
            f"Con $x = 1$: ${m}(1) = {m}$ y falta ${b}$ para llegar a ${filas[1]}$. La regla es $y = {lineal(m, b)}$.",
            f"Comprueba con $x = 4$: ${m}(4) + {b} = {filas[4]}$.",
        ],
        explicacion="Una regla es válida solo si funciona en todas las filas, no únicamente en la primera.",
        pistas=["¿Cuánto aumenta $y$ cada vez que $x$ aumenta 1?", "Todas las opciones se cumplen con $x = 1$. Pruébalas con $x = 2$."],
        tipo="tabla", tipo_error="conceptual",
        visual={"tipo": "tabla", "titulo": "Relación entre x e y", "columnas": ["x", "y"], "filas": [[str(x), str(y)] for x, y in filas.items()]},
    )


@plantilla("C2.2", 2)
def funcion_de_un_cobro(r):
    texto, letra = r.choice([
        ("Un gasfitero cobra {b} por la visita y {m} por cada hora de trabajo.", "h"),
        ("Alquilar una cancha cuesta {b} por reserva y {m} por cada hora de juego.", "h"),
        ("Una imprenta cobra {b} por el diseño y {m} por cada polo estampado.", "p"),
        ("Un taller de danza cobra {b} de matrícula y {m} por cada clase.", "c"),
    ])
    b = r.choice([15, 20, 25, 30, 40])
    m = r.choice([n for n in (10, 12, 18, 22, 35) if n != b])
    cosa = {"h": "horas", "p": "polos", "c": "clases"}[letra]
    regla = lambda p, q, error="": Opcion(f"$C = {lineal(p, q, letra)}$", (p, q), error)  # noqa: E731

    def pago(n):
        total = b
        for _ in range(n):
            total += m
        return total

    return Ejercicio(
        enunciado=f"{texto.format(b=soles(b), m=soles(m))} Si ${letra}$ es el número de {cosa}, ¿qué función da el costo total $C$ en soles?",
        respuesta=regla(m, b),
        distractores=[regla(b, m, "interpretacion"), regla(m + b, 0, "conceptual"), regla(m, -b, "procedimiento")],
        verifica=lambda v: all(v[0] * n + v[1] == pago(n) for n in range(5)),
        procedimiento=[
            f"Lo que se repite por cada unidad es {soles(m)}: se multiplica por ${letra}$.",
            f"Los {soles(b)} se pagan una sola vez: se suman al final.",
            f"$C = {lineal(m, b, letra)}$. Por ejemplo, con ${letra} = 2$: $C = {pago(2)}$.",
        ],
        explicacion="El cobro variable multiplica a la variable y el cobro fijo se suma una vez.",
        pistas=["¿Qué monto se paga una sola vez?", f"Calcula el costo para 2 {cosa} y prueba qué función lo cumple."],
        tipo="opcion", tipo_error="interpretacion",
    )


@plantilla("C2.2", 2)
def razon_de_cambio(r):
    texto, pregunta, unidad = r.choice([
        ("Un tanque se llena con caudal constante. A los {x1} minutos contiene {y1} litros y a los {x2} minutos, {y2} litros.", "¿Cuántos litros ingresan por minuto?", "litros"),
        ("Andrés ahorra la misma cantidad cada semana. En la semana {x1} tiene S/ {y1} y en la semana {x2}, S/ {y2}.", "¿Cuántos soles ahorra por semana?", "soles"),
        ("Un bus avanza con rapidez constante. A las {x1} horas de viaje está en el kilómetro {y1} y a las {x2} horas, en el kilómetro {y2}.", "¿Cuántos kilómetros recorre por hora?", "km"),
    ])
    m = {"litros": r.choice([12, 15, 18, 20, 25]), "soles": r.choice([6, 8, 10, 12, 15]), "km": r.choice([55, 60, 65, 70, 80])}[unidad]
    b = r.choice([10, 20, 30, 40, 50])
    x1 = r.randint(2, 4)
    x2 = x1 + r.randint(2, 5)
    y1, y2 = m * x1 + b, m * x2 + b
    return Ejercicio(
        enunciado=f"{texto.format(x1=x1, x2=x2, y1=y1, y2=y2)} {pregunta}",
        respuesta=m,
        verifica=lambda v: y1 + v * (x2 - x1) == y2,
        procedimiento=[
            f"Cambio en $y$: ${y2} - {y1} = {y2 - y1}$.",
            f"Cambio en $x$: ${x2} - {x1} = {x2 - x1}$.",
            f"Razón de cambio: $\\frac{{{y2 - y1}}}{{{x2 - x1}}} = {m}$.",
        ],
        explicacion="La razón de cambio compara cuánto varía $y$ con cuánto varía $x$. No basta dividir un solo valor, porque al inicio ya había una cantidad.",
        pistas=["¿Cuánto aumentó la cantidad entre los dos momentos?", "Divide ese aumento entre el tiempo que pasó."],
        tipo="problema", tipo_error="conceptual", unidad=unidad,
        errores=tipicos(m, (Fraction(y2, x2), "conceptual"), (Fraction(y1, x1), "conceptual"), (y2 - y1, "procedimiento")),
    )


@plantilla("C2.2", 2)
def reconocer_funcion(r):
    xs = sorted(r.sample(range(1, 10), 4))
    ys = r.sample(range(1, 10), 3)
    ys.insert(r.randint(1, 3), ys[0])
    pares = list(zip(xs, ys, strict=True))
    es_funcion = r.random() < 0.5
    x_marcado = r.choice(xs)
    if not es_funcion:
        otro = entero(r, 1, 9, sin=ys)
        pares.insert(xs.index(x_marcado) + 1, (x_marcado, otro))
    opciones = {
        "x_unico": "Sí, porque a cada $x$ le corresponde un solo $y$",
        "x_repetido": f"No, porque $x = {x_marcado}$ se relaciona con dos valores de $y$",
        "y_repetido": f"No, porque $y = {ys[0]}$ aparece con dos valores de $x$",
        "lista": "Sí, porque todos los valores de $x$ están en la tabla",
    }
    correcta = "x_unico" if es_funcion else "x_repetido"
    imagenes = {x: {q for p, q in pares if p == x} for x, _ in pares}
    paso = (f"Cada valor de $x$ ({', '.join(map(str, xs))}) aparece con un único valor de $y$." if es_funcion
            else f"El valor $x = {x_marcado}$ aparece con dos valores distintos de $y$.")
    return Ejercicio(
        enunciado="La tabla relaciona $x$ con $y$. ¿La relación es una función de $x$? Elige la respuesta con la razón correcta.",
        respuesta=Opcion(opciones[correcta], correcta),
        distractores=[Opcion(t, v, "conceptual") for v, t in opciones.items() if v != correcta],
        verifica=lambda v: {"x_unico": all(len(i) == 1 for i in imagenes.values()), "x_repetido": len(imagenes[x_marcado]) > 1}.get(v, False),
        procedimiento=[
            "Revisa la columna de $x$ y busca valores repetidos.", paso,
            f"Que $y = {ys[0]}$ se repita no importa: dos valores de $x$ pueden tener la misma imagen.",
        ],
        explicacion="En una función, cada valor de $x$ tiene exactamente un valor de $y$. Los valores de $y$ sí pueden repetirse.",
        pistas=["Fíjate en la columna de $x$, no en la de $y$.", "¿Hay algún $x$ que tenga dos resultados distintos?"],
        tipo="tabla", tipo_error="conceptual",
        visual={"tipo": "tabla", "titulo": "Relación entre x e y", "columnas": ["x", "y"], "filas": [[str(p), str(q)] for p, q in pares]},
    )


@plantilla("C2.2", 3)
def predecir_con_tabla(r):
    titulo, cx, cy, texto, b = r.choice([
        ("Ganancia del puesto de emolientes", "Vasos vendidos", "Ganancia (S/)", "¿Cuántos soles se ganarán al vender {x} vasos?", -r.choice([4, 6, 10])),
        ("Altura de una planta de quinua", "Semanas", "Altura (cm)", "¿Qué altura en centímetros tendrá en la semana {x}?", r.choice([3, 5, 8])),
        ("Agua en una cisterna", "Minutos", "Litros", "¿Cuántos litros habrá a los {x} minutos?", r.choice([15, 25, 40])),
    ])
    m = r.choice([2, 3, 4, 5]) if b > 0 else r.choice([2, 3])
    xs = r.choice([(6, 10, 16), (8, 12, 18), (6, 9, 14), (7, 10, 15)])
    x = r.choice([24, 30, 36, 40])
    ys = [m * n + b for n in xs]
    y = m * x + b
    return Ejercicio(
        enunciado=f"Los datos de la tabla siguen una función lineal. {texto.format(x=x)}",
        respuesta=y,
        verifica=lambda v: (v - ys[0]) * (xs[1] - xs[0]) == (ys[1] - ys[0]) * (x - xs[0]) and (v - ys[2]) * (xs[1] - xs[0]) == (ys[1] - ys[0]) * (x - xs[2]),
        procedimiento=[
            f"Razón de cambio: $\\frac{{{ys[1]} - {ys[0]}}}{{{xs[1]} - {xs[0]}}} = \\frac{{{ys[1] - ys[0]}}}{{{xs[1] - xs[0]}}} = {m}$.",
            f"Valor inicial: ${ys[0]} - {m}({xs[0]}) = {tex(b)}$. La función es $y = {lineal(m, b)}$.",
            f"Para $x = {x}$: $y = {m}({x}) {'+' if b > 0 else '-'} {abs(b)} = {y}$.",
        ],
        explicacion="Con dos filas se halla la razón de cambio y el valor inicial. Con la regla se predice cualquier otro valor.",
        pistas=["Calcula cuánto cambia la segunda columna por cada unidad de la primera.", "Los datos no son proporcionales: averigua qué valor corresponde a $x = 0$."],
        tipo="tabla", tipo_error="procedimiento",
        visual={"tipo": "tabla", "titulo": titulo, "columnas": [cx, cy], "filas": [[str(p), str(q)] for p, q in zip(xs, ys, strict=True)]},
        errores=tipicos(y, (m * x, "procedimiento"), (Fraction(ys[0] * x, xs[0]), "conceptual"), (Fraction(ys[1] * x, xs[1]), "conceptual")),
    )


@plantilla("C2.2", 3)
def igualar_planes(r):
    lugar, uno, otro, por, pregunta, unidad = r.choice([
        ("Dos empresas ofrecen planes de internet móvil", "La primera", "La segunda", "GB", "cuántos GB", "GB"),
        ("Dos gimnasios del barrio ofrecen planes mensuales", "El primero", "El segundo", "clase", "cuántas clases", "clases"),
        ("Dos imprentas estampan polos para la promoción", "La primera", "La segunda", "polo", "cuántos polos", "polos"),
    ])
    x, m2, dif = r.randint(4, 15), r.choice([2, 3, 4]), r.choice([1, 2, 3])
    m1, b1 = m2 + dif, r.choice([5, 10, 15])
    b2 = b1 + dif * x
    costo = b1 + m1 * x
    return Ejercicio(
        enunciado=f"{lugar}. {uno} cobra {soles(b1)} fijos más {soles(m1)} por cada {por}. {otro} cobra {soles(b2)} fijos más "
        f"{soles(m2)} por cada {por}. ¿Para {pregunta} cuestan lo mismo?",
        respuesta=x,
        verifica=lambda v: b1 + sum([m1] * int(v)) == b2 + sum([m2] * int(v)),
        procedimiento=[
            f"Escribe las funciones: $A = {m1}x + {b1}$ y $B = {m2}x + {b2}$.",
            f"Iguala los costos: ${m1}x + {b1} = {m2}x + {b2}$.",
            f"Reúne los términos: {concluye(dif, b2 - b1, x)}. Los dos planes cuestan {soles(costo)}.",
        ],
        explicacion="Dos funciones tienen el mismo valor donde sus gráficas se cortan. Antes de ese punto conviene una y después la otra.",
        pistas=["Escribe el costo de cada plan como una función de $x$.", "¿Qué ecuación indica que los dos costos son iguales?"],
        tipo="problema", tipo_error="procedimiento", unidad=unidad,
        errores=tipicos(x, (costo, "interpretacion"), (b2 - b1, "procedimiento")),
    )


@plantilla("C2.2", 2, examen=True)
def cantidad_que_disminuye(r):
    texto, pregunta, unidad, inicios, tasas = r.choice([
        ("Una vela mide {y0} cm y al encenderla disminuye {m} cm por hora.", "¿Después de cuántas horas medirá {y} cm?", "horas", (20, 24, 30), (2, 3)),
        ("Un tanque con {y0} litros de agua pierde {m} litros por minuto.", "¿Después de cuántos minutos quedarán {y} litros?", "minutos", (180, 240, 300), (12, 15, 20)),
        ("La batería de un celular está en {y0} % y baja {m} % cada hora.", "¿Después de cuántas horas marcará {y} %?", "horas", (80, 90, 100), (6, 8, 10)),
    ])
    y0, m, t = r.choice(inicios), r.choice(tasas), r.randint(3, 6)
    y = y0 - m * t
    return Ejercicio(
        enunciado=f"{texto.format(y0=y0, m=m)} {pregunta.format(y=y)}",
        respuesta=t,
        verifica=lambda v: y0 - m * v == y,
        procedimiento=[
            f"La función es $y = {y0} - {m}t$, porque la cantidad disminuye.",
            f"Reemplaza $y = {y}$: ${y} = {y0} - {m}t$.",
            f"${m}t = {y0 - y}$, entonces $t = {t}$.",
        ],
        explicacion="Cuando una cantidad disminuye de manera constante, la razón de cambio es negativa.",
        pistas=["¿Cuánto disminuyó en total?", "Divide la disminución total entre lo que baja en cada unidad de tiempo."],
        tipo="problema", tipo_error="procedimiento", unidad=unidad,
        errores=tipicos(t, (y0 - y, "procedimiento"), (Fraction(y, m), "interpretacion"), (Fraction(y0, m), "interpretacion")),
    )


@plantilla("C2.2", 2, examen=True)
def regla_desde_grafico(r):
    m = r.choice([-3, -2, -1, 1, 2, 3])
    b = r.choice([n for n in (-4, -3, -2, -1, 1, 2, 3, 4) if abs(n) != abs(m)])
    puntos = [(-1, b - m), (0, b), (1, b + m)]
    regla = lambda p, q, error="": Opcion(f"$y = {lineal(p, q)}$", (p, q), error)  # noqa: E731
    return Ejercicio(
        enunciado="¿Qué función corresponde a la recta del gráfico?",
        respuesta=regla(m, b),
        distractores=[regla(b, m, "conceptual"), regla(-m, b, "grafico"), regla(m, -b, "grafico")],
        verifica=lambda v: all(v[0] * x + v[1] == y for x, y in puntos),
        procedimiento=[
            f"La recta corta al eje $y$ en ${tex(b)}$: ese es el término independiente.",
            f"Al avanzar 1 unidad a la derecha, la recta {'sube' if m > 0 else 'baja'} {abs(m)}: la pendiente es ${tex(m)}$.",
            f"La función es $y = {lineal(m, b)}$.",
        ],
        explicacion="En $y = mx + b$, $b$ indica dónde corta la recta al eje $y$ y $m$ indica cuánto sube o baja por cada unidad.",
        pistas=["Lee el punto donde la recta corta al eje $y$.", "Desde ese punto avanza una unidad a la derecha. ¿Sube o baja? ¿Cuánto?"],
        tipo="grafico", tipo_error="grafico",
        visual={"tipo": "plano", "rango": [-6, 6, -6, 6], "rectas": [{"m": m, "b": b, "etiqueta": ""}],
                "alt": f"Plano cartesiano con una recta que pasa por los puntos (0; {b}) y (1; {b + m})."},
    )


# --- C2.3 Métodos gráficos para reducir expresiones --------------------------------------------------


@plantilla("C2.3", 1)
def leer_baldosas(r):
    a = r.randint(1, 3)
    b, c = r.sample([n for n in range(1, 7) if n != a], 2)
    return Ejercicio(
        enunciado="El cuadrado grande representa $x^2$, la barra representa $x$ y el cuadrado pequeño representa 1. ¿Qué expresión muestran las baldosas?",
        respuesta=polinomio({2: a, 1: b, 0: c}),
        distractores=[
            polinomio({2: b, 1: a, 0: c}, "grafico"),
            polinomio({2: a, 1: c, 0: b}, "grafico"),
            polinomio({2: a + b, 0: c}, "conceptual"),
        ],
        verifica=equivale(lambda x: sum([x * x] * a) + sum([x] * b) + sum([1] * c)),
        procedimiento=[
            f"Cuenta los cuadrados grandes: {a}. Representan ${poli((a, 'x^2'))}$.",
            f"Cuenta las barras: {b}. Representan ${poli((b, 'x'))}$.",
            f"Cuenta las unidades: {c}. La expresión es ${poli((a, 'x^2'), (b, 'x'), (c, ''))}$.",
        ],
        explicacion="Cada tipo de baldosa es un tipo de término. Solo se juntan las baldosas de la misma forma.",
        pistas=["Agrupa las baldosas por forma y cuenta cada grupo.", "Una barra mide $x$ de largo y 1 de ancho: su área es $x$, no $x^2$."],
        tipo="grafico", tipo_error="grafico",
        visual={"tipo": "baldosas", "x2": a, "x": b, "u": c, "alt": f"Baldosas algebraicas: {cuenta(a, 'cuadrado grande', 'cuadrados grandes')}, {cuenta(b, 'barra', 'barras')} y {cuenta(c, 'cuadrado pequeño', 'cuadrados pequeños')}."},
    )


@plantilla("C2.3", 1)
def juntar_grupos(r):
    while True:
        a, b, c, d = (r.randint(1, 6) for _ in range(4))
        if a + c != b + d:
            break
    grupo = lambda n, u: f"{cuenta(n, 'barra', 'barras')} $x$ y {cuenta(u, 'unidad', 'unidades')}"  # noqa: E731
    uno, otro = r.sample(["Rosa", "Luis", "Killa", "Mateo", "Yadira", "Andrés"], 2)
    return Ejercicio(
        enunciado=f"{uno} tiene {grupo(a, b)}. {otro} tiene {grupo(c, d)}. Si juntan todas sus baldosas, ¿qué expresión reducida las representa?",
        respuesta=polinomio({1: a + c, 0: b + d}),
        distractores=[
            polinomio({1: a + b + c + d}, "conceptual"),
            polinomio({2: a + c, 0: b + d}, "conceptual"),
            polinomio({1: b + d, 0: a + c}, "interpretacion"),
        ],
        verifica=equivale(lambda x: (a * x + b) + (c * x + d)),
        procedimiento=[
            f"Junta las barras: ${poli((a, 'x'), (c, 'x'))} = {poli((a + c, 'x'))}$.",
            f"Junta las unidades: ${b} + {d} = {b + d}$.",
            f"Barras y unidades tienen forma distinta, así que la expresión queda ${lineal(a + c, b + d)}$.",
        ],
        explicacion="Reducir es juntar términos semejantes, igual que se agrupan las baldosas de la misma forma.",
        pistas=["Cuenta por separado las barras y las unidades.", "¿Se puede convertir una unidad en una barra? No conoces el valor de $x$."],
        tipo="opcion", tipo_error="conceptual",
    )


@plantilla("C2.3", 1)
def pares_cero(r):
    p = r.randint(4, 12)
    n = r.randint(1, p - 1)
    positiva, negativa, nombre = r.choice([("$x$", "$-x$", "barras"), ("$x^2$", "$-x^2$", "baldosas cuadradas"), ("$1$", "$-1$", "unidades")])
    return Ejercicio(
        enunciado=f"Sobre la mesa hay {p} {nombre} de valor {positiva} y {n} de valor {negativa}. Una positiva y una negativa forman un par cero y se retiran juntas. "
        f"Después de retirar todos los pares cero, ¿cuántas {nombre} de valor {positiva} quedan?",
        respuesta=p - n,
        verifica=lambda v: v + n == p and v > 0,
        procedimiento=[f"Como hay {cuenta(n, 'negativa', 'negativas')}, se {'forma' if n == 1 else 'forman'} {cuenta(n, 'par', 'pares')} cero.", f"Quedan ${p} - {n} = {p - n}$ positivas."],
        explicacion="Dos términos opuestos suman cero. Por eso las positivas y las negativas se cancelan una a una.",
        pistas=["¿Cuántos pares de una positiva y una negativa puedes formar?", "Retira esos pares y cuenta lo que sobra."],
        tipo="numerica", tipo_error="conceptual",
        errores=tipicos(p - n, (p + n, "conceptual"), (n, "interpretacion"), (p - 2 * n, "calculo")),
    )


@plantilla("C2.3", 2)
def reducir_con_negativos(r):
    while True:
        a, c = r.randint(2, 8), -r.randint(1, 9)
        b, d = entero(r, -7, 7, sin=(0,)), entero(r, -7, 7, sin=(0,))
        if a + c and b + d:
            break
    p, q = a + c, b + d
    return Ejercicio(
        enunciado=f"Representa con baldosas la expresión ${poli((a, 'x'), (b, ''), (c, 'x'), (d, ''))}$ y retira los pares cero. ¿Qué expresión reducida queda?",
        respuesta=polinomio({1: p, 0: q}),
        distractores=[
            polinomio({1: a - c, 0: q}, "conceptual"),
            polinomio({1: p, 0: b - d}, "procedimiento"),
            polinomio({1: p + q}, "conceptual"),
        ],
        verifica=equivale(lambda x: a * x + b + c * x + d),
        procedimiento=[
            f"Barras: ${poli((a, 'x'), (c, 'x'))} = {poli((p, 'x'))}$.",
            f"Unidades: ${poli((b, ''), (d, ''))} = {tex(q)}$.",
            f"La expresión reducida es ${lineal(p, q)}$.",
        ],
        explicacion="El signo pertenece al término que le sigue y se mueve con él al agrupar.",
        pistas=["Marca cada término junto con el signo que tiene delante.", f"Cancela barras positivas con negativas: hay {a} positivas y {cuenta(-c, 'negativa', 'negativas')}."],
        tipo="opcion", tipo_error="procedimiento",
    )


@plantilla("C2.3", 2)
def perimetro_rectangulo(r):
    a, b = r.sample(range(2, 9), 2)
    lugar = r.choice(["un corral de cuyes", "un biohuerto escolar", "una loza deportiva", "un puesto de feria"])
    return Ejercicio(
        enunciado=f"El gráfico muestra la forma de {lugar}, con medidas en metros. ¿Qué expresión reducida representa su **perímetro**?",
        respuesta=polinomio({1: 2, 0: 2 * a + 2 * b}),
        distractores=[
            polinomio({1: 1, 0: a + b}, "formula"),
            polinomio({1: 2, 0: a + b}, "procedimiento"),
            polinomio({1: b, 0: a * b}, "formula"),
        ],
        verifica=equivale(lambda x: sum([x + a, b, x + a, b])),
        procedimiento=[
            f"Suma los cuatro lados: $(x + {a}) + {b} + (x + {a}) + {b}$.",
            f"Agrupa: $x + x = 2x$ y ${a} + {b} + {a} + {b} = {2 * a + 2 * b}$.",
            f"El perímetro es $2x + {2 * a + 2 * b}$ metros.",
        ],
        explicacion="El perímetro suma los cuatro lados. Los términos con $x$ se juntan entre sí y los números también.",
        pistas=["¿Cuántos lados tiene la figura y cuánto mide cada uno?", "Los lados opuestos de un rectángulo son iguales."],
        tipo="grafico", tipo_error="formula",
        visual={"tipo": "geometria", "formas": [{"t": "poligono", "p": [[0, 0], [8, 0], [8, 4], [0, 4]]}],
                "etiquetas": [{"x": 4, "y": -0.8, "texto": f"x + {a}"}, {"x": 8.8, "y": 2, "texto": str(b)}],
                "alt": f"Rectángulo de base x más {a} y altura {b}."},
    )


def _rectangulo_partido(a, b):
    """Rectángulo de lados (x + a) y (x + b) dividido en sus cuatro regiones."""
    w, h = 1.2 + 0.4 * a, 1.2 + 0.4 * b
    caja = lambda x0, y0, x1, y1, relleno: {"t": "poligono", "p": [[x0, y0], [x1, y0], [x1, y1], [x0, y1]], "relleno": relleno}  # noqa: E731
    return {
        "tipo": "geometria",
        "formas": [caja(0, 0, 5, 5, "color"), caja(5, 0, 5 + w, 5, "suave"), caja(0, 5, 5, 5 + h, "suave"), caja(5, 5, 5 + w, 5 + h, "hueco")],
        "etiquetas": [{"x": 2.5, "y": -0.7, "texto": "x"}, {"x": 5 + w / 2, "y": -0.7, "texto": str(a)},
                      {"x": -0.7, "y": 2.5, "texto": "x"}, {"x": -0.7, "y": 5 + h / 2, "texto": str(b)}],
        "alt": f"Rectángulo dividido en cuatro regiones. La base mide x más {a} y la altura mide x más {b}.",
    }


@plantilla("C2.3", 3)
def modelo_de_area(r):
    a, b = r.choice([(a, b) for a in range(1, 7) for b in range(1, 7) if (a, b) != (2, 2)])
    return Ejercicio(
        enunciado="El rectángulo está dividido en cuatro regiones. ¿Qué expresión reducida representa su **área total**?",
        respuesta=polinomio({2: 1, 1: a + b, 0: a * b}),
        distractores=[
            polinomio({2: 1, 0: a * b}, "conceptual"),
            polinomio({2: 1, 1: a * b, 0: a + b}, "procedimiento"),
            polinomio({1: 2, 0: a + b}, "formula"),
        ],
        verifica=equivale(lambda x: (x + a) * (x + b)),
        procedimiento=[
            f"Áreas de las regiones: $x \\cdot x = x^2$, ${poli((a, 'x'))}$, ${poli((b, 'x'))}$ y ${a} \\times {b} = {a * b}$.",
            f"Suma: ${poli((1, 'x^2'), (a, 'x'), (b, 'x'), (a * b, ''))}$.",
            f"Junta los términos semejantes: ${poli((1, 'x^2'), (a + b, 'x'), (a * b, ''))}$.",
        ],
        explicacion="El área total es la suma de las cuatro regiones. Olvidar las dos regiones laterales es el error más común.",
        pistas=["Calcula el área de cada una de las cuatro regiones.", "Dos regiones tienen áreas con $x$: son términos semejantes."],
        tipo="grafico", tipo_error="conceptual",
        visual=_rectangulo_partido(a, b),
    )


@plantilla("C2.3", 3)
def lados_del_rectangulo(r):
    p, q = r.choice([(p, q) for p in range(1, 7) for q in range(p, 9) if p * q <= 18])
    b, c = p + q, p * q
    candidatos = [((1, c), "procedimiento"), ((p + 1, q - 1), "calculo"), ((b, c), "conceptual"), ((p, q + 1), "calculo"), ((1, b), "procedimiento"), ((p + 1, q + 1), "calculo"), ((p + 2, q + 1), "calculo")]
    distractores, vistos = [], {(p, q)}
    for (m, n), error in candidatos:
        clave = (min(m, n), max(m, n))
        if clave not in vistos and clave[0] > 0 and len(distractores) < 3:
            vistos.add(clave)
            distractores.append(Opcion(f"$(x + {clave[0]})(x + {clave[1]})$", clave, error))
    return Ejercicio(
        enunciado="Con **todas** las baldosas del gráfico se arma un rectángulo completo, sin huecos. ¿Qué producto de sus lados representa su área?",
        respuesta=Opcion(f"$(x + {p})(x + {q})$", (p, q)),
        distractores=distractores,
        verifica=lambda v: all((x + v[0]) * (x + v[1]) == x * x + b * x + c for x in (1, 2, 7)),
        procedimiento=[
            f"Las baldosas representan ${poli((1, 'x^2'), (b, 'x'), (c, ''))}$.",
            f"Busca dos números que sumen {b} (barras) y cuyo producto sea {c} (unidades): ${p}$ y ${q}$.",
            f"Los lados son $x + {p}$ y $x + {q}$.",
        ],
        explicacion="Las barras se reparten en los dos lados y las unidades completan la esquina del rectángulo.",
        pistas=["Coloca el cuadrado $x^2$ en una esquina y reparte las barras en dos lados.", f"Las {c} unidades deben llenar exactamente la esquina que queda."],
        tipo="grafico", tipo_error="procedimiento",
        visual={"tipo": "baldosas", "x2": 1, "x": b, "u": c, "alt": f"Baldosas algebraicas: 1 cuadrado grande, {b} barras y {cuenta(c, 'unidad', 'unidades')}."},
    )


@plantilla("C2.3", 2, examen=True)
def modificar_baldosas(r):
    n, c = r.randint(2, 5), r.randint(4, 9)
    k, t = entero(r, 1, 8, sin=(n,)), r.randint(1, c - 1)
    p, q = k - n, c - t
    return Ejercicio(
        enunciado=f"Las barras del gráfico son negativas y las unidades, positivas. Si agregas {cuenta(k, 'barra positiva', 'barras positivas')} $x$ y "
        f"retiras {cuenta(t, 'unidad', 'unidades')}, ¿qué expresión reducida queda?",
        respuesta=polinomio({1: p, 0: q}),
        distractores=[
            polinomio({1: k + n, 0: q}, "conceptual"),
            polinomio({1: p, 0: c + t}, "interpretacion"),
            polinomio({1: -p, 0: q}, "procedimiento"),
        ],
        verifica=equivale(lambda x: (-n * x + c) + k * x - t),
        procedimiento=[
            f"El gráfico representa ${lineal(-n, c)}$.",
            f"Barras: ${poli((-n, 'x'), (k, 'x'))} = {poli((p, 'x'))}$.",
            f"Unidades: ${c} - {t} = {q}$. Queda ${lineal(p, q)}$.",
        ],
        explicacion="Las barras positivas y negativas forman pares cero. Lo que sobra conserva su signo.",
        pistas=["Escribe primero la expresión del gráfico.", "Cancela barras positivas con negativas y mira de qué tipo sobran."],
        tipo="grafico", tipo_error="conceptual",
        visual={"tipo": "baldosas", "x2": 0, "x": -n, "u": c, "alt": f"Baldosas algebraicas: {n} barras negativas y {c} unidades positivas."},
    )


@plantilla("C2.3", 2, examen=True)
def borde_triangular(r):
    while True:
        a1, a2, a3 = (r.randint(1, 4) for _ in range(3))
        b1, b2, b3 = r.randint(2, 8), r.randint(1, 8), r.randint(1, 5)
        a, b = a1 + a2 + a3, b1 + b2 - b3
        if b > 0:
            break
    lados = [(a1, b1), (a2, b2), (a3, -b3)]
    cosa, medida = r.choice([("Un jardín triangular", "metros"), ("Un banderín triangular", "centímetros"), ("Un parque triangular", "metros")])
    return Ejercicio(
        enunciado=f"{cosa} tiene lados de ${lineal(*lados[0])}$, ${lineal(*lados[1])}$ y ${lineal(*lados[2])}$ {medida}. "
        "¿Qué expresión reducida da la longitud de todo su borde?",
        respuesta=polinomio({1: a, 0: b}),
        distractores=[
            polinomio({1: a, 0: b1 + b2 + b3}, "procedimiento"),
            polinomio({1: a + b}, "conceptual"),
            polinomio({3: a, 0: b}, "conceptual"),
        ],
        verifica=equivale(lambda x: sum(m * x + n for m, n in lados)),
        procedimiento=[
            f"Suma los términos con $x$: ${poli(*((m, 'x') for m, _ in lados))} = {poli((a, 'x'))}$.",
            f"Suma los números con su signo: ${b1} + {b2} - {b3} = {b}$.",
            f"El borde mide ${lineal(a, b)}$.",
        ],
        explicacion="Al sumar expresiones se juntan los términos semejantes y cada número conserva su signo. Sumar $x + x + x$ da $3x$, no $x^3$.",
        pistas=["El borde es la suma de los tres lados.", "Junta por un lado los términos con $x$ y por otro los números."],
        tipo="problema", tipo_error="procedimiento",
    )


# --- C2.4 Soluciones de ecuaciones lineales ---------------------------------------------------------


@plantilla("C2.4", 1)
def balanza_simple(r):
    a, x, b = r.randint(2, 4), r.randint(2, 6), r.randint(1, 6)
    c = a * x + b
    return Ejercicio(
        enunciado="La balanza está en equilibrio. ¿Cuántas unidades pesa cada bloque $x$?",
        respuesta=x,
        verifica=lambda v: a * v + b == c,
        procedimiento=[
            f"La balanza representa la ecuación ${a}x + {b} = {c}$.",
            f"Retira {cuenta(b, 'unidad', 'unidades')} de cada lado: ${a}x = {c - b}$.",
            f"Reparte en {a} grupos iguales: $x = {x}$.",
        ],
        explicacion="Si se hace lo mismo en los dos platos, la balanza sigue en equilibrio. Así se despeja $x$.",
        pistas=["¿Qué puedes retirar de los dos platos sin que la balanza se incline?", f"Cuando queden solo los {a} bloques a un lado, reparte las unidades entre ellos."],
        tipo="grafico", tipo_error="procedimiento",
        visual={"tipo": "balanza", "izq": {"x": a, "u": b}, "der": {"x": 0, "u": c},
                "alt": f"Balanza en equilibrio. Plato izquierdo: {a} bloques x y {cuenta(b, 'unidad', 'unidades')}. Plato derecho: {c} unidades."},
        errores=tipicos(x, (c - b, "procedimiento"), (Fraction(c + b, a), "procedimiento"), (c, "conceptual")),
    )


@plantilla("C2.4", 1)
def valor_que_cumple(r):
    while True:
        a, x, b = r.randint(2, 7), r.randint(2, 9), entero(r, -9, 12, sin=(0,))
        c = a * x + b
        valores = [(a * x, "procedimiento"), (x + 1, "calculo"), (c, "conceptual")]
        if c > 0 and len({x, *(v for v, _ in valores)}) == 4:
            break
    return Ejercicio(
        enunciado=f"¿Qué valor de $x$ hace verdadera la igualdad ${lineal(a, b)} = {c}$?",
        respuesta=Opcion(f"$x = {x}$", x),
        distractores=[Opcion(f"$x = {v}$", v, e) for v, e in valores],
        verifica=lambda v: a * v + b == c,
        procedimiento=[
            f"{'Resta' if b > 0 else 'Suma'} {abs(b)} en los dos miembros: ${a}x = {c - b}$.",
            f"Divide entre {a}: $x = {x}$.",
            f"Comprueba: ${a}({x}) {'+' if b > 0 else '-'} {abs(b)} = {c}$.",
        ],
        explicacion="La solución de una ecuación es el valor que, al reemplazarlo, hace que los dos miembros sean iguales.",
        pistas=["Reemplaza cada alternativa en lugar de $x$ y calcula.", "El resultado del primer miembro debe ser igual al del segundo."],
        tipo="opcion", tipo_error="conceptual",
    )


@plantilla("C2.4", 2)
def incognita_en_ambos_miembros(r):
    c = r.randint(1, 5)
    a = c + r.randint(2, 5)
    x, b = entero(r, -4, 9, sin=(0,)), entero(r, -9, 12, sin=(0,))
    d = (a - c) * x + b
    return Ejercicio(
        enunciado=f"Resuelve la ecuación ${lineal(a, b)} = {lineal(c, d)}$. ¿Cuál es el valor de $x$?",
        respuesta=x,
        verifica=lambda v: a * v + b == c * v + d,
        procedimiento=[
            f"Resta ${poli((c, 'x'))}$ en los dos miembros: ${lineal(a - c, b)} = {tex(d)}$.",
            f"{'Resta' if b > 0 else 'Suma'} {abs(b)} en los dos miembros: ${poli((a - c, 'x'))} = {tex(d - b)}$.",
            f"Divide entre {a - c}: $x = {tex(x)}$.",
        ],
        explicacion="Se reúnen los términos con $x$ en un miembro y los números en el otro, haciendo la misma operación en ambos.",
        pistas=["Elimina primero el término con $x$ del segundo miembro.", "Al final reemplaza tu respuesta en los dos miembros para comprobar."],
        tipo="numerica", tipo_error="procedimiento",
        errores=tipicos(x, (-x, "calculo"), (Fraction(d + b, a - c), "procedimiento"), (Fraction(d - b, a + c), "procedimiento"), (d - b, "procedimiento")),
    )


@plantilla("C2.4", 2)
def ecuacion_de_una_compra(r):
    nombre = r.choice(["Rosa", "Luis", "Killa", "Mateo", "Yadira", "Andrés"])
    objeto, precios = r.choice([("cuadernos", (4, 8)), ("polos", (15, 30)), ("entradas al cine", (12, 18)), ("plantones de palta", (6, 14))])
    iguales = "iguales" if objeto != "entradas al cine" else "del mismo precio"
    a, x, b, s = r.randint(2, 6), r.randint(*precios), r.choice([3, 5, 6, 10]), r.choice([1, -1])
    if s < 0 and a * x - b < 5:
        s = 1
    c = a * x + s * b
    historia = (f"{nombre} compró {a} {objeto} {iguales} y gastó {soles(b)} más en pasajes. En total gastó {soles(c)}." if s > 0
                else f"{nombre} compró {a} {objeto} {iguales} y le descontaron {soles(b)} del total. Pagó {soles(c)}.")
    signo, contrario = ("+", "-") if s > 0 else ("-", "+")
    return Ejercicio(
        enunciado=f"{historia} Si $x$ es el precio de cada unidad, ¿qué ecuación representa la situación?",
        respuesta=Opcion(f"${a}x {signo} {b} = {c}$", lambda p: a * p + s * b == c),
        distractores=[
            Opcion(f"${a}(x {signo} {b}) = {c}$", lambda p: a * (p + s * b) == c, "interpretacion"),
            Opcion(f"${a}x {contrario} {b} = {c}$", lambda p: a * p - s * b == c, "interpretacion"),
            Opcion(f"$x + {a} {signo} {b} = {c}$", lambda p: p + a + s * b == c, "conceptual"),
        ],
        verifica=lambda v: v(Fraction(c - s * b, a)),
        procedimiento=[
            f"El costo de {a} unidades de precio $x$ es ${a}x$.",
            f"{'Se suman' if s > 0 else 'Se restan'} {soles(b)} una sola vez, sobre el total: ${a}x {signo} {b}$.",
            f"Eso equivale a lo que pagó: ${a}x {signo} {b} = {c}$. Su solución es $x = {x}$.",
        ],
        explicacion="Los paréntesis indicarían que el monto se aplica a cada unidad. Aquí se aplica una sola vez al total.",
        pistas=["Escribe primero lo que cuestan todas las unidades.", f"¿Los {soles(b)} se aplican a cada unidad o una sola vez?"],
        tipo="opcion", tipo_error="interpretacion",
    )


@plantilla("C2.4", 3)
def ecuacion_con_parentesis(r):
    while True:
        a = r.randint(3, 7)
        c = r.randint(2, a - 1)
        x = r.randint(4, 15)
        b = r.randint(1, x - 1)
        d, resto = divmod(a * (x - b), c)
        d -= x
        if not resto and 0 < d < 20:
            break
    return Ejercicio(
        enunciado=f"Resuelve la ecuación ${a}(x - {b}) = {c}(x + {d})$. ¿Cuál es el valor de $x$?",
        respuesta=x,
        verifica=lambda v: a * (v - b) == c * (v + d),
        procedimiento=[
            f"Aplica la propiedad distributiva: ${a}x - {a * b} = {c}x + {c * d}$.",
            f"Reúne los términos: ${a}x - {c}x = {c * d} + {a * b}$.",
            f"Reduce: {concluye(a - c, c * d + a * b, x)}.",
        ],
        explicacion="El número que está delante del paréntesis multiplica a **todos** los términos de adentro.",
        pistas=[f"Multiplica {a} por cada término del primer paréntesis.", "Después reúne los términos con $x$ en un solo miembro."],
        tipo="numerica", tipo_error="procedimiento",
        errores=tipicos(x, (Fraction(d + b, a - c), "procedimiento"), (Fraction(c * d - a * b, a - c), "calculo")),
    )


@plantilla("C2.4", 3)
def lados_de_un_terreno(r):
    lugar = r.choice(["una loza deportiva", "una chacra rectangular", "un patio rectangular", "un salón comunal"])
    k, m, ancho = r.choice([2, 3]), r.randint(2, 10), r.randint(8, 25)
    largo = k * ancho + m
    p = 2 * (ancho + largo)
    return Ejercicio(
        enunciado=f"El largo de {lugar} mide {m} m más que {VECES[k]} de su ancho. Si el perímetro es {p} m, ¿cuánto mide el ancho?",
        respuesta=ancho,
        verifica=lambda v: v + (k * v + m) + v + (k * v + m) == p,
        procedimiento=[
            f"Si el ancho es $x$, el largo es ${k}x + {m}$.",
            f"Perímetro: $2(x + {k}x + {m}) = {p}$, entonces ${k + 1}x + {m} = {p // 2}$.",
            f"${k + 1}x = {p // 2 - m}$, luego $x = {ancho}$ m.",
        ],
        explicacion="Conviene llamar $x$ a la medida desconocida de la que dependen las demás.",
        pistas=["Llama $x$ al ancho y escribe el largo usando $x$.", "El perímetro incluye dos anchos y dos largos."],
        tipo="problema", tipo_error="interpretacion", unidad="m",
        errores=tipicos(ancho, (largo, "interpretacion"), (Fraction(p - m, k + 1), "formula"), (Fraction(p // 2 + m, k + 1), "procedimiento")),
    )


@plantilla("C2.4", 3)
def tipo_de_solucion(r):
    a, b = r.randint(2, 6), r.randint(1, 7)
    caso = r.choice(["infinitas", "ninguna", 0, b])
    if caso == "infinitas":
        c, d = a, a * b
    elif caso == "ninguna":
        c, d = a, a * b + entero(r, -a * b, 6, sin=(0,))
    else:
        c = entero(r, 1, 8, sin=(a,))
        d = a * (caso + b) - c * caso
    textos = {"infinitas": "Infinitas: cualquier valor de $x$ la cumple", "ninguna": "Ninguna: se llega a una igualdad falsa",
              0: "Una sola: $x = 0$", b: f"Una sola: $x = {b}$"}
    desarrollada = f"${a}x + {a * b} = {lineal(c, d)}$"
    if caso in ("infinitas", "ninguna"):
        final = f"Al restar ${a}x$ queda ${a * b} = {d}$, que {'siempre es verdadero' if d == a * b else 'es falso'}."
    else:
        final = f"Reúne los términos: {concluye(a - c, d - a * b, caso)}."

    def verifica(v):
        en_cero, en_uno = a * b - d, a * (1 + b) - (c + d)
        if en_cero == en_uno:
            return v == ("ninguna" if en_cero else "infinitas")
        return v == Fraction(en_cero, en_cero - en_uno)

    return Ejercicio(
        enunciado=f"¿Cuántas soluciones tiene la ecuación ${a}(x + {b}) = {lineal(c, d)}$?",
        respuesta=Opcion(textos[caso], caso),
        distractores=[Opcion(t, v, "conceptual") for v, t in textos.items() if v != caso],
        verifica=verifica,
        procedimiento=[f"Aplica la propiedad distributiva: {desarrollada}.", final],
        explicacion="Si las $x$ desaparecen y la igualdad es verdadera, hay infinitas soluciones; si es falsa, no hay ninguna. $x = 0$ sí es una solución.",
        pistas=["Desarrolla el paréntesis y compara los dos miembros.", "¿Qué pasa con los términos que tienen $x$ al reunirlos?"],
        tipo="opcion", tipo_error="conceptual",
    )


@plantilla("C2.4", 2, examen=True)
def balanza_con_bloques_en_ambos_platos(r):
    c = r.randint(1, 2)
    a, x, b = c + r.randint(2, 3), r.randint(2, 6), r.randint(1, 4)
    d = (a - c) * x + b
    return Ejercicio(
        enunciado="La balanza está en equilibrio y todos los bloques $x$ pesan lo mismo. ¿Cuántas unidades pesa un bloque $x$?",
        respuesta=x,
        verifica=lambda v: a * v + b == c * v + d,
        procedimiento=[
            f"Ecuación: ${a}x + {b} = {lineal(c, d)}$.",
            f"Retira {cuenta(c, 'bloque', 'bloques')} $x$ y {cuenta(b, 'unidad', 'unidades')} de cada plato: ${a - c}x = {d - b}$.",
            f"Divide entre {a - c}: $x = {x}$.",
        ],
        explicacion="Se puede retirar lo mismo de ambos platos, sean unidades o bloques $x$, sin perder el equilibrio.",
        pistas=["Retira de los dos platos la misma cantidad de bloques $x$.", "Retira también las mismas unidades de los dos platos."],
        tipo="grafico", tipo_error="procedimiento",
        visual={"tipo": "balanza", "izq": {"x": a, "u": b}, "der": {"x": c, "u": d},
                "alt": f"Balanza en equilibrio. Plato izquierdo: {a} bloques x y {cuenta(b, 'unidad', 'unidades')}. Plato derecho: {cuenta(c, 'bloque', 'bloques')} x y {d} unidades."},
        errores=tipicos(x, (d - b, "procedimiento"), (Fraction(d + b, a - c), "procedimiento"), (Fraction(d - b, a + c), "procedimiento")),
    )


@plantilla("C2.4", 2, examen=True)
def significado_de_la_solucion(r):
    while True:
        a, b, k = r.choice([2, 3, 4, 5]), r.choice([4, 5, 6, 8, 10]), r.randint(6, 15)
        c = a * k + b
        if k not in (a, b, c):
            break
    texto, opciones = r.choice([
        ("Un taxi cobra {b} de base y {a} por cada kilómetro. Una pasajera pagó {c}.",
         {"x": "El recorrido fue de {k} km", "a": "Cada kilómetro cuesta S/ {k}", "b": "El cobro de base es S/ {k}", "c": "La pasajera pagó S/ {k}"}),
        ("Una cabina cobra {b} por el registro y {a} por cada hora de uso. Un estudiante pagó {c}.",
         {"x": "El estudiante usó la cabina {k} horas", "a": "Cada hora cuesta S/ {k}", "b": "El registro cuesta S/ {k}", "c": "El estudiante pagó S/ {k}"}),
        ("Mateo tiene {b} ahorrados y guarda {a} cada semana. Quiere juntar {c}.",
         {"x": "Juntará ese monto en {k} semanas", "a": "Guarda S/ {k} cada semana", "b": "Al inicio tenía S/ {k}", "c": "Quiere juntar S/ {k}"}),
    ])
    veces, acumulado = 0, b
    while acumulado < c:
        acumulado, veces = acumulado + a, veces + 1
    hechos = {"x": veces, "a": a, "b": b, "c": c}
    return Ejercicio(
        enunciado=f"{texto.format(a=soles(a), b=soles(b), c=soles(c))} La situación se representa con la ecuación ${a}x + {b} = {c}$, cuya solución es $x = {k}$. "
        "¿Qué significa esa solución?",
        respuesta=Opcion(opciones["x"].format(k=k), "x"),
        distractores=[Opcion(opciones[q].format(k=k), q, "interpretacion") for q in "abc"],
        verifica=lambda v: hechos[v] == k,
        procedimiento=[
            f"En ${a}x + {b} = {c}$, el {a} es lo que se suma por cada unidad, el {b} es el monto inicial y el {c} es el total.",
            f"$x$ es la cantidad de veces que se suman {soles(a)}.",
            f"Comprueba: ${a}({k}) + {b} = {c}$.",
        ],
        explicacion="Resolver no termina en el número: hay que decir qué cantidad de la situación representa $x$.",
        pistas=["Identifica qué dato del problema no se conocía.", f"¿A qué cantidad multiplica el {a}?"],
        tipo="opcion", tipo_error="interpretacion",
    )


# --- C2.5 Álgebra y proporciones --------------------------------------------------------------------

PRODUCTOS = [("papa amarilla", (3, 5)), ("quinua", (8, 12)), ("limón", (5, 9)), ("mandarina", (3, 5)), ("queso fresco", (18, 24)), ("café molido", (28, 36))]


@plantilla("C2.5", 1)
def precio_proporcional(r):
    producto, precios = r.choice(PRODUCTOS)
    u, (n1, n2) = r.randint(*precios), r.sample(range(2, 9), 2)
    c1, c2 = u * n1, u * n2
    return Ejercicio(
        enunciado=f"En el mercado, {n1} kg de {producto} cuestan {soles(c1)}. Resuelve la proporción $\\frac{{{n1}}}{{{c1}}} = \\frac{{{n2}}}{{x}}$ "
        f"para hallar cuánto cuestan {n2} kg.",
        respuesta=c2,
        verifica=lambda v: n1 * v == n2 * c1,
        procedimiento=[
            f"Multiplica en cruz: ${n1}x = {c1} \\times {n2} = {tex(c1 * n2)}$.",
            f"Divide entre {n1}: $x = {c2}$.",
            f"Comprueba con el precio por kilo: {soles(c1)} entre {n1} es {soles(u)}, y {n2} kg cuestan {soles(c2)}.",
        ],
        explicacion="En una proporción, los productos cruzados son iguales porque las dos razones valen lo mismo.",
        pistas=["¿Qué productos son iguales en una proporción?", "También puedes hallar primero cuánto cuesta 1 kg."],
        tipo="problema", tipo_error="procedimiento", unidad="soles",
        errores=tipicos(c2, (c1 + n2 - n1, "conceptual"), (c1 * n2, "procedimiento"), (u, "interpretacion")),
    )


@plantilla("C2.5", 1)
def expresion_de_costo(r):
    texto, p = r.choice([
        ("Cada pasaje en combi cuesta {p}. ¿Qué expresión da el costo $y$, en soles, de $x$ pasajes?", r.choice([2, 3])),
        ("Cada kilo de arroz cuesta {p}. ¿Qué expresión da el costo $y$, en soles, de $x$ kilos?", r.choice([4, 5, 6])),
        ("Cada entrada al museo cuesta {p}. ¿Qué expresión da el costo $y$, en soles, de $x$ entradas?", r.choice([5, 8, 10])),
        ("Por cada hora de trabajo en la chacra se paga {p}. ¿Qué expresión da el pago $y$, en soles, por $x$ horas?", r.choice([8, 9, 12])),
    ])
    return Ejercicio(
        enunciado=texto.format(p=soles(p)),
        respuesta=Opcion(f"$y = {p}x$", lambda x: p * x),
        distractores=[
            Opcion(f"$y = x + {p}$", lambda x: x + p, "conceptual"),
            Opcion(rf"$y = \frac{{x}}{{{p}}}$", lambda x: Fraction(x, p), "procedimiento"),
            Opcion(rf"$y = \frac{{{p}}}{{x}}$", lambda x: Fraction(p, x), "conceptual"),
        ],
        verifica=lambda v: all(v(n) == sum([p] * n) for n in range(1, 6)),
        procedimiento=[
            f"Una unidad cuesta {soles(p)}, dos cuestan {soles(2 * p)} y tres, {soles(3 * p)}.",
            f"Siempre se multiplica la cantidad por {p}: $y = {p}x$.",
        ],
        explicacion="En la proporcionalidad directa, una cantidad es siempre la otra multiplicada por la misma constante.",
        pistas=["Calcula cuánto corresponde a 2 y a 3 unidades.", "¿Qué operación repites en cada caso?"],
        tipo="opcion", tipo_error="conceptual",
    )


@plantilla("C2.5", 2)
def constante_de_tabla(r):
    k = r.choice([Fraction(3, 2), Fraction(5, 2), 3, 4, 6, 7, Fraction(1, 2)])
    xs = sorted(r.sample([2, 4, 6, 8, 10, 12], 3))
    filas = [(x, k * x) for x in xs]
    return Ejercicio(
        enunciado="Las cantidades de la tabla son directamente proporcionales, es decir, $y = kx$. ¿Cuál es el valor de la constante $k$?",
        respuesta=k,
        verifica=lambda v: all(v * x == y for x, y in filas),
        procedimiento=[
            f"Divide $y$ entre $x$ en una fila: ${num(filas[0][1])} \\div {xs[0]} = {num(k)}$.",
            f"Comprueba en otra fila: ${num(filas[1][1])} \\div {xs[1]} = {num(k)}$.",
            f"La constante es $k = {num(k)}$.",
        ],
        explicacion="La constante de proporcionalidad es el cociente $\\frac{y}{x}$, que no cambia de una fila a otra.",
        pistas=["Despeja $k$ en $y = kx$.", "Calcula $y \\div x$ en dos filas distintas."],
        tipo="tabla", tipo_error="formula",
        visual={"tipo": "tabla", "titulo": "Cantidades proporcionales", "columnas": ["x", "y"], "filas": [[str(x), num(y)] for x, y in filas]},
        errores=tipicos(k, (1 / Fraction(k), "formula"), (filas[0][1] - xs[0], "conceptual")),
    )


@plantilla("C2.5", 2)
def proporcion_con_binomio(r):
    n, m = r.choice([(1, 2), (2, 3), (3, 4), (3, 5), (4, 5), (5, 4), (3, 2), (5, 3)])
    while True:
        i, j, a = r.randint(2, 6), r.randint(2, 6), entero(r, -6, 7, sin=(0,))
        x = n * i - a
        if i != j and x > 0:
            break
    b, c, d = m * i, n * j, m * j
    return Ejercicio(
        enunciado=f"Halla el valor de $x$ en la proporción $\\frac{{{lineal(1, a)}}}{{{b}}} = \\frac{{{c}}}{{{d}}}$.",
        respuesta=x,
        verifica=lambda v: (v + a) * d == b * c,
        procedimiento=[
            f"Multiplica en cruz: ${d}({lineal(1, a)}) = {b} \\times {c} = {b * c}$.",
            f"Divide entre {d}: ${lineal(1, a)} = {x + a}$.",
            f"{'Resta' if a > 0 else 'Suma'} {abs(a)}: $x = {x}$.",
        ],
        explicacion="El numerador completo es una sola cantidad. Primero se halla cuánto vale y después se despeja $x$.",
        pistas=[f"Trata a ${lineal(1, a)}$ como si fuera una sola incógnita.", "Cuando sepas cuánto vale el numerador, despeja $x$."],
        tipo="numerica", tipo_error="procedimiento",
        errores=tipicos(x, (x + a, "procedimiento"), (x + 2 * a, "calculo")),
    )


@plantilla("C2.5", 2)
def decidir_proporcionalidad(r):
    proporcional = r.random() < 0.5
    m, b = r.randint(2, 6), 0 if proporcional else r.choice([2, 4, 6])
    xs = (2, 4, 5, 10)
    filas = [(x, m * x + b) for x in xs]
    inicial = Fraction(filas[0][1], xs[0])
    titulo, *columnas = r.choice([("Compra de cuadernos", "Cuadernos", "Costo (S/)"), ("Servicio de taxi", "Kilómetros", "Tarifa (S/)"), ("Trabajo por horas", "Horas", "Pago (S/)")])
    opciones = {
        "constante": f"Sí, porque al dividir el segundo valor entre el primero siempre se obtiene {num(inicial)}",
        "cambia": "No, porque al dividir el segundo valor entre el primero se obtienen resultados distintos",
        "aumentan": "Sí, porque cuando una cantidad aumenta la otra también aumenta",
        "distintas": "No, porque las dos cantidades no aumentan en el mismo número",
    }
    cocientes = {Fraction(y, x) for x, y in filas}
    correcta = "constante" if proporcional else "cambia"
    return Ejercicio(
        enunciado="¿Las cantidades de la tabla son **directamente proporcionales**? Elige la respuesta con la razón correcta.",
        respuesta=Opcion(opciones[correcta], correcta),
        distractores=[Opcion(t, v, "conceptual") for v, t in opciones.items() if v != correcta],
        verifica=lambda v: {"constante": cocientes == {inicial}, "cambia": len(cocientes) > 1}.get(v, False),
        procedimiento=[
            f"Cocientes: ${filas[0][1]} \\div {xs[0]} = {num(inicial)}$ y ${filas[3][1]} \\div {xs[3]} = {num(Fraction(filas[3][1], xs[3]))}$.",
            "Los cocientes son iguales en todas las filas: hay proporcionalidad directa." if proporcional
            else f"Los cocientes son distintos. La regla es $y = {m}x + {b}$: hay un monto fijo, así que no es proporcional.",
        ],
        explicacion="Que las dos cantidades aumenten no basta. Son directamente proporcionales solo si su cociente es constante.",
        pistas=["Divide el segundo valor entre el primero en cada fila.", "Si al doble de la primera cantidad le corresponde el doble de la segunda, hay proporcionalidad."],
        tipo="tabla", tipo_error="conceptual",
        visual={"tipo": "tabla", "titulo": titulo, "columnas": columnas, "filas": [[str(x), str(y)] for x, y in filas]},
    )


@plantilla("C2.5", 3)
def proporcion_inversa(r):
    texto, pregunta, quienes, unidad = r.choice([
        ("{w1} obreros pintan un colegio en {d1} días.", "Si todos trabajan al mismo ritmo, ¿en cuántos días lo pintarían {w2} obreros?", "obreros", "días"),
        ("Se usaron {w1} caños iguales para llenar una piscina en {d1} horas.", "¿En cuántas horas la llenarían {w2} de esos caños?", "caños", "horas"),
        ("{w1} personas cosechan una parcela de café en {d1} días.", "Si todas trabajan al mismo ritmo, ¿en cuántos días la cosecharían {w2} personas?", "personas", "días"),
    ])
    w1, d1, w2 = r.choice([(6, 10, 4), (8, 15, 10), (4, 9, 6), (5, 12, 4), (3, 20, 5), (9, 8, 6), (12, 5, 10), (6, 14, 7), (10, 6, 12), (8, 9, 6)])
    d2 = Fraction(w1 * d1, w2)
    return Ejercicio(
        enunciado=f"{texto.format(w1=w1, d1=d1)} {pregunta.format(w2=w2)}",
        respuesta=d2,
        verifica=lambda v: Fraction(w1, w2) == v / d1,
        procedimiento=[
            f"Con {'menos' if w2 < w1 else 'más'} {quienes} se necesita {'más' if w2 < w1 else 'menos'} tiempo: la relación es inversa.",
            f"El producto se mantiene: ${w1} \\times {d1} = {w2}x$.",
            f"$x = \\frac{{{w1 * d1}}}{{{w2}}} = {num(d2)}$ {unidad}.",
        ],
        explicacion="En la proporcionalidad inversa lo constante es el producto, no el cociente.",
        pistas=[f"Con {w2} {quienes}, ¿el tiempo será mayor o menor que {d1} {unidad}?", "Calcula el trabajo total multiplicando los dos primeros datos."],
        tipo="problema", tipo_error="conceptual", unidad=unidad,
        errores=tipicos(d2, (Fraction(d1 * w2, w1), "conceptual"), (w1 * d1, "procedimiento")),
    )


@plantilla("C2.5", 3)
def reparto_proporcional(r):
    uno, otro = r.sample(["Rosa", "Luis", "Killa", "Mateo", "Yadira", "Andrés"], 2)
    p, q = r.choice([(2, 3), (3, 5), (1, 4), (4, 5), (2, 5), (3, 4), (3, 7)])
    u = r.choice([20, 25, 30, 40, 45, 60])
    total = (p + q) * u
    motivo = r.choice(["de la venta de anticuchos", "de una cosecha de palta", "de una rifa escolar", "de la venta de artesanías"])
    return Ejercicio(
        enunciado=f"{uno} y {otro} reparten {soles(total)} {motivo} en la razón de {p} a {q}, respectivamente. ¿Cuánto recibe {otro}?",
        respuesta=q * u,
        verifica=lambda v: v * p == (total - v) * q,
        procedimiento=[
            f"Si {uno} recibe ${poli((p, 'k'))}$ y {otro} recibe ${q}k$, entonces ${poli((p, 'k'), (q, 'k'))} = {tex(total)}$.",
            f"${p + q}k = {tex(total)}$, luego $k = {u}$.",
            f"{otro} recibe ${q} \\times {u} = {q * u}$ soles.",
        ],
        explicacion="La razón indica cuántas partes iguales recibe cada persona. Primero se halla el valor de una parte.",
        pistas=["¿En cuántas partes iguales se divide el dinero en total?", "Escribe las cantidades como múltiplos de una misma constante $k$."],
        tipo="problema", tipo_error="conceptual", unidad="soles",
        errores=tipicos(q * u, (p * u, "interpretacion"), (u, "procedimiento"), (Fraction(total, 2), "conceptual"), (Fraction(total, q), "conceptual")),
    )


@plantilla("C2.5", 3)
def proporcion_con_incognita_doble(r):
    while True:
        x, a, b = r.randint(5, 18), r.randint(1, 8), r.randint(1, 8)
        arriba, abajo = x + a, x - b
        divisor = gcd(arriba, abajo) if abajo > 1 else 1
        if divisor > 1 and abajo > divisor:
            break
    c, d = arriba // divisor, abajo // divisor
    return Ejercicio(
        enunciado=f"Halla el valor de $x$ en la proporción $\\frac{{x + {a}}}{{x - {b}}} = \\frac{{{c}}}{{{d}}}$.",
        respuesta=x,
        verifica=lambda v: v != b and (v + a) / (v - b) == Fraction(c, d),
        procedimiento=[
            f"Multiplica en cruz: ${d}(x + {a}) = {c}(x - {b})$.",
            f"Desarrolla: ${d}x + {a * d} = {c}x - {b * c}$.",
            f"Reúne los términos: {concluye(c - d, a * d + b * c, x)}.",
        ],
        explicacion="Los productos cruzados convierten la proporción en una ecuación lineal.",
        pistas=["Multiplica en cruz y conserva los paréntesis.", "Después de distribuir, reúne los términos con $x$ en un solo miembro."],
        tipo="numerica", tipo_error="procedimiento",
        errores=tipicos(x, (Fraction(abs(b * c - a * d), c - d), "calculo")),
    )


@plantilla("C2.5", 2, examen=True)
def cantidad_de_ingrediente(r):
    texto, pregunta, unidad, base, rinde = r.choice([
        ("Con {k} kg de maíz morado se preparan {n} litros de chicha.", "¿Cuántos kilos de maíz se necesitan para {m} litros?", "kg", (2, 3, 4), (4, 5, 6)),
        ("Con {k} tazas de harina se preparan {n} picarones.", "¿Cuántas tazas de harina se necesitan para {m} picarones?", "tazas", (2, 3, 4), (10, 12, 15)),
        ("Con {k} latas de pintura se cubren {n} metros cuadrados de pared.", "¿Cuántas latas se necesitan para cubrir {m} metros cuadrados?", "latas", (2, 3, 4), (8, 10, 12)),
    ])
    k, u = r.choice(base), r.choice(rinde)
    x = entero(r, k + 2, k + 9)
    n, m = k * u, x * u
    return Ejercicio(
        enunciado=f"{texto.format(k=k, n=n)} {pregunta.format(m=m)}",
        respuesta=x,
        verifica=lambda v: Fraction(k, n) == v / m,
        procedimiento=[
            f"Plantea la proporción: $\\frac{{{k}}}{{{n}}} = \\frac{{x}}{{{m}}}$.",
            f"Multiplica en cruz: ${n}x = {k} \\times {m} = {k * m}$.",
            f"$x = {x}$ {unidad}.",
        ],
        explicacion="Las dos cantidades aumentan en la misma razón, así que su cociente se mantiene.",
        pistas=["Escribe las dos razones con las cantidades en el mismo orden.", f"¿Cuánto rinde una unidad, si {k} rinden {n}?"],
        tipo="problema", tipo_error="procedimiento", unidad=unidad,
        errores=tipicos(x, (k + m - n, "conceptual"), (u, "interpretacion"), (k * m, "procedimiento")),
    )


@plantilla("C2.5", 2, examen=True)
def tabla_con_expresion(r):
    producto, precios = r.choice(PRODUCTOS[:4])
    u, n1, n2 = r.randint(*precios), r.randint(2, 4), r.randint(5, 9)
    c1, c2 = u * n1, u * n2
    a = r.randint(2, 9)
    x = c2 - a
    return Ejercicio(
        enunciado=f"La tabla muestra el costo de comprar {producto}, que es directamente proporcional a los kilos. ¿Cuál es el valor de $x$?",
        respuesta=x,
        verifica=lambda v: (v + a) * n1 == c1 * n2,
        procedimiento=[
            f"Plantea la proporción: $\\frac{{{c1}}}{{{n1}}} = \\frac{{x + {a}}}{{{n2}}}$.",
            f"Cada kilo cuesta {soles(u)}, así que $x + {a} = {u} \\times {n2} = {c2}$.",
            f"Resta {a}: $x = {x}$.",
        ],
        explicacion="La proporcionalidad permite igualar la expresión con el costo que corresponde y luego despejar $x$.",
        pistas=["Halla primero el precio de un kilo.", f"La expresión $x + {a}$ es el costo completo de {n2} kg."],
        tipo="tabla", tipo_error="procedimiento",
        visual={"tipo": "tabla", "titulo": f"Costo de {producto}", "columnas": ["Kilos", "Costo (S/)"], "filas": [[str(n1), str(c1)], [str(n2), f"x + {a}"]]},
        errores=tipicos(x, (c2, "procedimiento"), (c2 + a, "calculo"), (u, "interpretacion")),
    )
