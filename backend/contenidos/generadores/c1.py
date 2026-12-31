"""Plantillas de la competencia 1: Resuelve problemas de cantidad."""
from fractions import Fraction
from math import ceil, gcd

from contenidos.numeros import num, soles, tex

from .base import Ejercicio, Opcion, plantilla

NOMBRES = ["Rosa", "Luis", "Killa", "Mateo", "Yadira", "Andrés"]


def fr(a, b):
    """Fracción tal como se escribe, sin simplificar."""
    return rf"$\frac{{{a}}}{{{b}}}$"


def mate(valor):
    return f"${tex(valor)}$"


def porc(valor):
    return f"{num(valor)} %"


def cifra(monto):
    """Monto en soles sin el símbolo, para escribir operaciones: «2.50»."""
    return soles(monto).removeprefix("S/ ")


def sin(respuesta, errores):
    """Errores típicos, sin los que por casualidad coinciden con la respuesta."""
    return {Fraction(k): tipo for k, tipo in errores.items() if k != respuesta}


def cuenta(n, uno, varios):
    return f"{num(n)} {uno if n == 1 else varios}"


# ---------------------------------------------------------------- C1.1


@plantilla("C1.1", 1)
def fraccion_pintada(r):
    den, n = r.choice([(5, 2), (5, 3), (7, 2), (7, 3), (7, 4), (7, 5), (8, 3), (8, 5), (9, 2), (9, 4), (9, 5), (9, 7), (10, 3), (10, 7), (12, 5), (12, 7)])
    texto, forma = r.choice([
        (f"Rosa partió una barra de turrón en {den} partes iguales. Las partes pintadas son las que ya se comió. ¿Qué fracción del turrón se comió?", "barra"),
        (f"Una pizza se cortó en {den} tajadas iguales. Las tajadas pintadas ya se repartieron. ¿Qué fracción de la pizza se repartió?", "circulo"),
        (f"El biohuerto del colegio se dividió en {den} parcelas iguales. Las parcelas pintadas tienen lechuga. ¿Qué fracción del biohuerto tiene lechuga?", "barra"),
        (f"Una cartulina se dobló en {den} franjas iguales. Las franjas pintadas se usaron para un afiche. ¿Qué fracción de la cartulina se usó?", "barra"),
    ])
    resto = den - n
    return Ejercicio(
        enunciado=texto,
        visual={"tipo": "fraccion", "num": n, "den": den, "forma": forma, "alt": f"Figura dividida en {den} partes iguales; {n} están pintadas."},
        respuesta=Opcion(fr(n, den), Fraction(n, den)),
        verifica=lambda v: v * den == n,
        distractores=[
            Opcion(fr(resto, den), Fraction(resto, den), "interpretacion"),
            Opcion(fr(n, resto), Fraction(n, resto), "conceptual"),
            Opcion(fr(den, n), Fraction(den, n), "conceptual"),
        ],
        procedimiento=[
            f"El denominador es el total de partes iguales: {den}.",
            f"El numerador es la cantidad de partes pintadas: {n}.",
            f"La fracción es {fr(n, den)}.",
        ],
        explicacion="En una fracción, el denominador cuenta todas las partes iguales del entero y el numerador, las partes que se consideran.",
        pistas=["Cuenta primero en cuántas partes iguales está dividido el entero.", "Compara las partes pintadas con el total, no con las partes sin pintar."],
        tipo="grafico", tipo_error="conceptual",
        hizo={
            Fraction(resto, den): ("Conté las partes sin pintar.", "¿Qué partes te pide la pregunta: las pintadas o las otras?"),
            Fraction(n, resto): ("Comparé las pintadas con las no pintadas.", "¿En cuántas partes iguales está dividido todo el entero?"),
            Fraction(den, n): ("Puse el total arriba y las pintadas abajo.", "¿Qué número dice en cuántas partes se dividió el entero: el de arriba o el de abajo?"),
        },
    )


@plantilla("C1.1", 1)
def porcentaje_a_fraccion(r):
    p = r.choice([5, 15, 20, 25, 30, 35, 40, 45, 55, 60, 65, 70, 75, 80, 85, 90])
    texto = r.choice([
        f"El {p} % de los puestos de un mercado vende fruta. ¿Qué fracción irreducible de los puestos vende fruta?",
        f"El {p} % de los estudiantes de un colegio va a clases a pie. ¿Qué fracción irreducible de los estudiantes va a pie?",
        f"Killa ya leyó el {p} % de un libro. ¿Qué fracción irreducible del libro leyó?",
    ])
    valor, divisor = Fraction(p, 100), gcd(p, 100)
    return Ejercicio(
        enunciado=texto,
        respuesta=Opcion(mate(valor), valor),
        verifica=lambda v: v * 100 == p,
        distractores=[
            Opcion(mate(1 - valor), 1 - valor, "interpretacion"),
            Opcion(fr(1, p), Fraction(1, p), "conceptual"),
            Opcion(fr(p, 10), Fraction(p, 10), "conceptual"),
        ],
        procedimiento=[
            f"Por ciento significa «de cada 100»: {p} % = {fr(p, 100)}.",
            f"Divide numerador y denominador entre {divisor}: {p} ÷ {divisor} = {p // divisor} y 100 ÷ {divisor} = {100 // divisor}.",
            f"La fracción irreducible es {mate(valor)}.",
        ],
        explicacion="Un porcentaje es una fracción de denominador 100. Para hallar la fracción irreducible se simplifica por el máximo común divisor.",
        pistas=["Escribe el porcentaje como una fracción con denominador 100.", "Busca un número que divida exactamente al numerador y a 100."],
        tipo="opcion", tipo_error="conceptual",
        hizo={
            1 - valor: ("Escribí la parte que falta para llegar al 100 %.", "¿Te piden esa parte o la que falta?"),
            Fraction(1, p): ("Puse el porcentaje como denominador.", "«Por ciento» quiere decir «de cada…». ¿De cada cuántos?"),
            Fraction(p, 10): ("Escribí el porcentaje sobre 10.", "Cuando hablamos de porcentaje, ¿en cuántas partes se divide el entero?"),
        },
    )


@plantilla("C1.1", 1)
def porcentaje_pintado(r):
    den = r.choice([10, 20, 25])
    n = r.choice([k for k in range(3, den - 1) if 2 * k != den])
    texto = r.choice([
        f"El plano de un campo deportivo se dividió en {den} cuadros iguales. Los cuadros pintados tienen pasto. ¿Qué porcentaje del campo tiene pasto?",
        f"Una pared llevará {den} losetas iguales. Las losetas pintadas ya están colocadas. ¿Qué porcentaje de la pared está listo?",
    ])
    valor = Fraction(100 * n, den)
    return Ejercicio(
        enunciado=texto,
        visual={"tipo": "fraccion", "num": n, "den": den, "forma": "cuadricula", "alt": f"Cuadrícula de {den} cuadros iguales; {n} están pintados."},
        respuesta=valor,
        verifica=lambda v: v * den / 100 == n,
        procedimiento=[
            f"La parte pintada es {fr(n, den)} del total.",
            f"Busca la fracción equivalente con denominador 100: multiplica por {100 // den} y obtienes {fr(n * 100 // den, 100)}.",
            f"{fr(n * 100 // den, 100)} = {porc(valor)}.",
        ],
        explicacion="Para pasar de fracción a porcentaje se busca cuántas partes serían si el total fuera 100.",
        pistas=["Escribe primero la fracción pintada.", f"¿Por cuánto multiplicas {den} para llegar a 100?"],
        tipo="grafico", tipo_error="conceptual", unidad="%",
        errores=sin(valor, {n: "conceptual", 100 - valor: "interpretacion"}),
        hizo={
            n: ("Escribí la cantidad de cuadros pintados.", "Si hubiera 100 cuadros en total, ¿cuántos estarían pintados?"),
            100 - valor: ("Calculé la parte sin pintar.", "¿Qué parte te piden: la pintada o la otra?"),
        },
    )


@plantilla("C1.1", 2)
def porcentaje_de_cantidad(r):
    while True:
        total, p = r.choice([80, 120, 160, 200, 240, 300, 360, 400, 500]), r.choice([15, 20, 25, 30, 35, 40, 45, 60, 65, 70, 80])
        if total * p % 100 == 0:
            break
    texto, unidad = r.choice([
        (f"En un puesto del mercado hay {total} kg de papa. El {p} % es papa amarilla. ¿Cuántos kilogramos de papa amarilla hay?", "kg"),
        (f"En un colegio estudian {total} adolescentes. El {p} % participa en los talleres de deporte. ¿Cuántos participan?", "estudiantes"),
        (f"Un agricultor cosechó {total} kg de quinua y vendió el {p} % en la feria. ¿Cuántos kilogramos vendió?", "kg"),
    ])
    valor = Fraction(total * p, 100)
    return Ejercicio(
        enunciado=texto,
        respuesta=valor,
        verifica=lambda v: v / total == Fraction(p, 100),
        procedimiento=[
            f"Escribe el porcentaje como fracción: {p} % = {fr(p, 100)}.",
            f"Multiplica por el total: {total} × {p} ÷ 100 = {num(total * p)} ÷ 100.",
            f"Resultado: {num(valor)} {unidad}.",
        ],
        explicacion="El porcentaje de una cantidad se obtiene multiplicando la cantidad por el porcentaje y dividiendo entre 100.",
        pistas=["Calcula primero el 10 % del total y úsalo como referencia.", f"El {p} % significa {p} de cada 100."],
        tipo_error="calculo", unidad=unidad,
        errores=sin(valor, {total - valor: "interpretacion", p: "conceptual"}),
        hizo={
            total - valor: ("Calculé lo que queda, no la parte que piden.", "¿La pregunta es por esa parte o por el resto?"),
            p: ("Escribí el porcentaje como si fuera la cantidad.", "El porcentaje es «de cada 100». ¿Cuánto es el 10 % del total?"),
        },
    )


@plantilla("C1.1", 2)
def cantidad_a_porcentaje(r):
    b = r.choice([20, 25, 40, 50])
    a = r.choice([k for k in range(3, b - 2) if 200 * k % b == 0 and 2 * k != b])
    texto = r.choice([
        f"En un bus viajan {b} pasajeros y {a} son escolares. ¿Qué porcentaje de los pasajeros es escolar?",
        f"Una canasta tiene {b} frutas y {a} son mandarinas. ¿Qué porcentaje de las frutas son mandarinas?",
        f"Un equipo de vóley jugó {b} partidos y ganó {a}. ¿Qué porcentaje de los partidos ganó?",
    ])
    valor = Fraction(100 * a, b)
    return Ejercicio(
        enunciado=texto,
        respuesta=valor,
        verifica=lambda v: b * v / 100 == a,
        procedimiento=[
            f"La parte respecto del total es {fr(a, b)}.",
            f"Divide: {a} ÷ {b} = {num(Fraction(a, b))}.",
            f"Multiplica por 100: {num(Fraction(a, b))} × 100 = {porc(valor)}.",
        ],
        explicacion="Para saber qué porcentaje es una parte, se divide la parte entre el total y se multiplica por 100.",
        pistas=["Identifica cuál número es la parte y cuál es el total.", "Escribe la fracción parte sobre total antes de calcular."],
        tipo_error="procedimiento", unidad="%",
        errores=sin(valor, {a: "conceptual", 100 - valor: "interpretacion"}),
        hizo={
            a: ("Escribí la cantidad como si fuera el porcentaje.", "Si el total fuera 100, ¿cuántos serían?"),
            100 - valor: ("Calculé el porcentaje de los demás.", "¿De qué grupo te piden el porcentaje?"),
        },
    )


@plantilla("C1.1", 2)
def expresion_equivalente(r):
    a, b = r.choice([(1, 4), (3, 4), (1, 5), (2, 5), (3, 5), (4, 5), (1, 8), (3, 8), (5, 8), (7, 8)])
    texto = r.choice([
        f"El tanque de agua de un colegio está lleno hasta {fr(a, b)} de su capacidad.",
        f"Mateo ya recorrió {fr(a, b)} del camino a su casa.",
        f"Para un partido de fútbol ya se vendieron {fr(a, b)} de las entradas.",
    ])
    valor = Fraction(a, b)
    return Ejercicio(
        enunciado=f"{texto} ¿Cuál de estas expresiones representa la misma parte?",
        respuesta=Opcion(porc(valor * 100), valor),
        verifica=lambda v: v * b == a,
        distractores=[
            Opcion(f"{a}{b} %", Fraction(10 * a + b, 100), "conceptual"),
            Opcion(num(valor / 10), valor / 10, "calculo"),
            Opcion(porc((1 - valor) * 100), 1 - valor, "interpretacion"),
        ],
        procedimiento=[
            f"Divide el numerador entre el denominador: {a} ÷ {b} = {num(valor)}.",
            f"Multiplica por 100 para expresarlo como porcentaje: {num(valor)} × 100 = {num(valor * 100)}.",
            f"{fr(a, b)} equivale a {porc(valor * 100)}.",
        ],
        explicacion="Una fracción, un decimal y un porcentaje pueden representar la misma parte de un entero. Se pasa de una forma a otra dividiendo y multiplicando por 100.",
        pistas=["La barra de la fracción indica una división.", "Estima: ¿la parte es mayor o menor que la mitad?"],
        tipo="opcion", tipo_error="conceptual",
        hizo={
            Fraction(10 * a + b, 100): ("Junté los dos números de la fracción.", "¿Qué operación indica la raya de la fracción?"),
            valor / 10: ("Corrí el punto decimal un lugar de más.", "¿Cuánto da dividir el número de arriba entre el de abajo?"),
            1 - valor: ("Calculé la parte que falta para completar el entero.", "¿Te piden esa parte o la que falta?"),
        },
    )


@plantilla("C1.1", 3)
def hallar_el_total(r):
    contexto = r.randrange(3)
    totales = [[400, 500, 600, 800, 900, 1200], [240, 300, 360, 400, 500], [160, 200, 240, 300, 400]][contexto]
    while True:
        total, p = r.choice(totales), r.choice([15, 20, 25, 30, 35, 40, 45, 60])
        if total * p % 100 == 0:
            break
    parte = total * p // 100
    texto, unidad = [
        (f"Luis dio S/ {parte} de adelanto para comprar una bicicleta. Ese adelanto es el {p} % del precio. ¿Cuánto cuesta la bicicleta?", "soles"),
        (f"En una secundaria, {parte} estudiantes viven a menos de un kilómetro del colegio y representan el {p} % del total. ¿Cuántos estudiantes hay en la secundaria?", "estudiantes"),
        (f"Un camión ya descargó {parte} sacos de arroz, que son el {p} % de su carga. ¿Cuántos sacos traía en total?", "sacos"),
    ][contexto]
    return Ejercicio(
        enunciado=texto,
        respuesta=total,
        verifica=lambda v: v * p / 100 == parte,
        procedimiento=[
            f"El {p} % del total es {parte}.",
            f"Halla el 1 %: {parte} ÷ {p} = {num(Fraction(parte, p))}.",
            f"El total es el 100 %: {parte} × 100 ÷ {p} = {num(total)}.",
        ],
        explicacion="Cuando se conoce una parte y su porcentaje, se calcula cuánto vale el 1 % y luego el 100 %.",
        pistas=["El dato que te dan es la parte, no el total.", "El total debe ser mayor que la parte conocida."],
        tipo_error="procedimiento", unidad=unidad,
        errores=sin(total, {Fraction(parte * p, 100): "procedimiento", parte + p: "conceptual", Fraction(parte * (100 + p), 100): "conceptual"}),
        hizo={
            Fraction(parte * p, 100): ("Saqué el porcentaje de la parte, como si fuera el total.", "¿El total debe ser mayor o menor que la parte que ya conoces?"),
            parte + p: ("Sumé el porcentaje a la cantidad.", "¿Se puede sumar una cantidad con un porcentaje?"),
            Fraction(parte * (100 + p), 100): ("Aumenté la parte en ese porcentaje.", "Si ya sabes cuánto vale esa parte, ¿cuánto vale el 1 %?"),
        },
    )


@plantilla("C1.1", 3)
def queda_despues_de_dos(r):
    a = r.choice([Fraction(1, 4), Fraction(1, 5), Fraction(2, 5), Fraction(1, 2), Fraction(3, 10), Fraction(3, 5)])
    p = r.choice([20, 25, 30, 40, 50, 60])
    texto = r.choice([
        f"Andrés gastó {mate(a)} de sus ahorros en útiles escolares. Luego gastó el {p} % de lo que le quedaba en pasajes. ¿Qué porcentaje de sus ahorros le queda?",
        f"Un panadero usó {mate(a)} de su harina en la mañana. En la tarde usó el {p} % de la harina que quedaba. ¿Qué porcentaje de la harina inicial le queda?",
        f"En una chacra se sembró papa en {mate(a)} del terreno. En el {p} % del terreno restante se sembró maíz. ¿Qué porcentaje del terreno queda sin sembrar?",
    ])
    primero = (1 - a) * 100
    valor = primero * (100 - p) / 100

    def verifica(v):
        cantidad = Fraction(1000)
        cantidad -= cantidad * a
        cantidad -= cantidad * p / 100
        return cantidad == 10 * v

    return Ejercicio(
        enunciado=texto,
        respuesta=valor,
        verifica=verifica,
        procedimiento=[
            f"Después de la primera parte queda $1 - {tex(a)} = {tex(1 - a)}$, es decir, {porc(primero)}.",
            f"De ese resto se usa el {p} %, así que queda el {100 - p} % de él.",
            f"{100 - p} % de {porc(primero)} = {num(primero)} × {100 - p} ÷ 100 = {porc(valor)}.",
        ],
        explicacion="El segundo porcentaje se aplica sobre lo que queda, no sobre el total inicial. Por eso los porcentajes no se restan directamente.",
        pistas=["Calcula primero qué parte queda después del primer uso.", "El segundo porcentaje se toma de ese resto."],
        tipo_error="conceptual", unidad="%",
        errores=sin(valor, {x: t for x, t in {primero - p: "conceptual", primero * p / 100: "interpretacion"}.items() if x > 0}),
        hizo={
            primero * p / 100: ("Calculé lo que se usó la segunda vez.", "¿Te piden lo que se usó o lo que queda?"),
            primero - p: ("Resté los dos porcentajes como si fueran del mismo total.", "¿De qué cantidad se toma el segundo porcentaje?"),
        },
    )


@plantilla("C1.1", 3)
def agua_en_tanque(r):
    f = r.choice([Fraction(3, 4), Fraction(4, 5), Fraction(3, 5), Fraction(2, 3), Fraction(5, 6), Fraction(9, 10)])
    p = r.choice([10, 20, 25, 30, 40, 60, 75])
    texto = r.choice([
        f"Un tanque tiene agua hasta {mate(f)} de su capacidad. En el riego se usa el {p} % del agua que contiene. ¿Qué fracción del tanque queda con agua?",
        f"El tanque de gasolina de una mototaxi está lleno hasta {mate(f)}. Durante el día gasta el {p} % de esa gasolina. ¿Qué fracción del tanque queda con gasolina?",
    ])
    valor = f * (100 - p) / 100
    return Ejercicio(
        enunciado=f"{texto} Escribe una fracción o un decimal exacto.",
        respuesta=valor,
        verifica=lambda v: (f - v) / f * 100 == p,
        procedimiento=[
            f"Si se usa el {p} %, queda el {100 - p} % de lo que había: {mate(Fraction(100 - p, 100))}.",
            f"Multiplica por la parte inicial: ${tex(f)} \\times {tex(Fraction(100 - p, 100))} = {tex(valor)}$.",
            f"Queda {mate(valor)} del tanque.",
        ],
        explicacion="«El porcentaje de una fracción» se calcula multiplicando: primero se halla qué porcentaje queda y luego se aplica a la fracción inicial.",
        pistas=["El porcentaje se aplica al contenido, no a la capacidad del tanque.", "Si se gasta una parte, ¿qué porcentaje del contenido queda?"],
        tipo_error="procedimiento",
        errores=sin(valor, {x: t for x, t in {f * p / 100: "interpretacion", f - Fraction(p, 100): "conceptual"}.items() if x > 0}),
        hizo={
            f * p / 100: ("Calculé lo que se gastó.", "¿Te piden lo que se gastó o lo que queda?"),
            f - Fraction(p, 100): ("Resté el porcentaje como si el tanque estuviera lleno.", "¿El porcentaje es de todo el tanque o de lo que contiene?"),
        },
    )


@plantilla("C1.1", 2, examen=True)
def examen_encuesta(r):
    a, b = r.choice([(1, 4), (3, 4), (2, 5), (3, 5), (1, 8), (3, 8), (5, 8), (7, 8), (3, 10), (7, 10), (3, 20), (7, 20)])
    texto = r.choice([
        f"En una encuesta escolar, {fr(a, b)} de los estudiantes eligió vóley y el resto eligió fútbol. ¿Qué porcentaje eligió fútbol?",
        f"En una votación del aula, {fr(a, b)} de los votos fue para la lista A y el resto para la lista B. ¿Qué porcentaje de los votos obtuvo la lista B?",
    ])
    parte = Fraction(100 * a, b)
    return Ejercicio(
        enunciado=texto,
        respuesta=Opcion(porc(100 - parte), 100 - parte),
        verifica=lambda v: v * b == 100 * (b - a),
        distractores=[
            Opcion(porc(parte), parte, "interpretacion"),
            Opcion(porc(b - a), Fraction(b - a), "conceptual"),
            Opcion(porc(100 - a), Fraction(100 - a), "procedimiento"),
        ],
        procedimiento=[
            f"El total es {fr(b, b)}. El resto es {fr(b - a, b)}.",
            f"Divide: {b - a} ÷ {b} = {num(Fraction(b - a, b))}.",
            f"Multiplica por 100: {porc(100 - parte)}.",
        ],
        explicacion="El resto se obtiene restando la fracción conocida del entero. Luego se expresa como porcentaje.",
        pistas=["Piensa qué fracción corresponde al resto.", "Convierte esa fracción en porcentaje."],
        tipo="opcion", tipo_error="interpretacion",
    )


@plantilla("C1.1", 2, examen=True)
def examen_terreno_circular(r):
    n, den = r.choice([(2, 5), (3, 5), (4, 5), (5, 6), (3, 8), (5, 8), (7, 8), (3, 10), (7, 10)])
    total = den * r.choice([12, 15, 18, 20, 24, 30])
    texto, unidad = r.choice([
        (f"El gráfico representa las {total} hectáreas de una comunidad. Los sectores son iguales y los pintados están sembrados con quinua. ¿Cuántas hectáreas tienen quinua?", "hectáreas"),
        (f"El gráfico representa los {total} libros de una biblioteca. Los sectores son iguales y los pintados corresponden a novelas. ¿Cuántas novelas hay?", "novelas"),
    ])
    valor = total * n // den
    return Ejercicio(
        enunciado=texto,
        visual={"tipo": "fraccion", "num": n, "den": den, "forma": "circulo", "alt": f"Círculo dividido en {den} sectores iguales; {n} están pintados."},
        respuesta=valor,
        verifica=lambda v: v * den == n * total,
        procedimiento=[
            f"La parte pintada es {fr(n, den)} del total.",
            f"Cada sector representa {total} ÷ {den} = {total // den}.",
            f"Los {n} sectores pintados representan {n} × {total // den} = {valor}.",
        ],
        explicacion="Para hallar la fracción de una cantidad se divide entre el denominador y se multiplica por el numerador.",
        pistas=["Cuenta los sectores del gráfico.", "¿Cuánto representa un solo sector?"],
        tipo="grafico", tipo_error="procedimiento", unidad=unidad,
        errores=sin(valor, {total - valor: "interpretacion", total // den: "procedimiento"}),
    )


# ---------------------------------------------------------------- C1.2


@plantilla("C1.2", 1)
def descuento_simple(r):
    articulo = r.choice(["Una mochila", "Una casaca", "Una pelota de fútbol", "Un ventilador"])
    precio, p = r.choice([60, 80, 90, 120, 140, 150, 160, 200]), r.choice([10, 15, 20, 25, 30, 40])
    rebaja = Fraction(precio * p, 100)
    final = precio - rebaja
    return Ejercicio(
        enunciado=f"{articulo} cuesta {soles(precio)} y tiene {p} % de descuento. ¿Cuánto se paga?",
        respuesta=final,
        verifica=lambda v: (precio - v) / precio * 100 == p,
        procedimiento=[
            f"Descuento: {precio} × {p} ÷ 100 = {soles(rebaja)}.",
            f"Resta el descuento al precio: {precio} − {cifra(rebaja)} = {cifra(final)}.",
            f"Se paga {soles(final)}.",
        ],
        explicacion="El descuento es una parte del precio. Se calcula esa parte y se resta al precio original.",
        pistas=[f"Calcula cuánto es el {p} % del precio.", "El resultado debe ser menor que el precio original."],
        tipo_error="procedimiento", unidad="soles",
        errores=sin(final, {rebaja: "interpretacion", precio - p: "conceptual", precio + rebaja: "interpretacion"}),
    )


@plantilla("C1.2", 1)
def aumento_simple(r):
    cosa, precios = r.choice([
        ("El balón de gas", [40, 50, 60]), ("La entrada a un museo", [10, 20, 30]), ("El menú de un restaurante", [12, 15, 20]),
        ("El kilo de queso", [20, 24, 28]), ("El pasaje a Arequipa", [60, 80, 90]),
    ])
    precio, p = r.choice(precios), r.choice([5, 10, 15, 20, 25])
    alza = Fraction(precio * p, 100)
    final = precio + alza
    return Ejercicio(
        enunciado=f"{cosa} costaba {soles(precio)} y subió {p} %. ¿Cuánto cuesta ahora?",
        respuesta=final,
        verifica=lambda v: (v - precio) / precio * 100 == p,
        procedimiento=[
            f"Aumento: {precio} × {p} ÷ 100 = {soles(alza)}.",
            f"Suma el aumento al precio anterior: {precio} + {cifra(alza)} = {cifra(final)}.",
            f"Ahora cuesta {soles(final)}.",
        ],
        explicacion="Un aumento porcentual se calcula sobre el precio anterior y se suma a él.",
        pistas=[f"Calcula cuánto es el {p} % del precio anterior.", "El precio nuevo debe ser mayor que el anterior."],
        tipo_error="procedimiento", unidad="soles",
        errores=sin(final, {alza: "interpretacion", precio + p: "conceptual", precio - alza: "interpretacion"}),
    )


@plantilla("C1.2", 1)
def precio_con_igv(r):
    articulo = r.choice(["una licuadora", "un escritorio", "una impresora"])
    base = r.choice([150, 200, 250, 300, 350, 400, 500, 600])
    igv = Fraction(base * 18, 100)
    total = base + igv
    return Ejercicio(
        enunciado=f"Una tienda ofrece {articulo} a {soles(base)} más IGV. El IGV es el 18 % de ese precio. ¿Cuánto se paga en total?",
        respuesta=total,
        verifica=lambda v: v * 100 == base * 118,
        procedimiento=[
            f"IGV: {base} × 18 ÷ 100 = {soles(igv)}.",
            f"Total: {base} + {num(igv)} = {num(total)}.",
            f"Se paga {soles(total)}.",
        ],
        explicacion="«Más IGV» significa que al precio se le suma el 18 % de ese mismo precio. El total es el 118 % del precio sin impuesto.",
        pistas=["«Más IGV» indica una suma.", "Calcula el 10 % y el 8 % por separado y súmalos."],
        tipo_error="procedimiento", unidad="soles",
        errores=sin(total, {igv: "interpretacion", base + 18: "conceptual", base - igv: "interpretacion"}),
    )


@plantilla("C1.2", 2)
def mayor_ahorro(r):
    catalogo = {
        "Audífonos": [60, 80, 90, 120], "Mochila": [70, 80, 100, 120], "Zapatillas": [150, 180, 200, 240],
        "Casaca": [100, 120, 140, 160], "Polo": [30, 40, 50], "Pelota": [50, 60, 80],
    }
    while True:
        productos = r.sample(sorted(catalogo), 4)
        precio = {x: r.choice(catalogo[x]) for x in productos}
        desc = dict(zip(productos, r.sample([10, 15, 20, 25, 30, 40, 50], 4)))
        ahorro = {x: Fraction(precio[x] * desc[x], 100) for x in productos}
        mejor = max(productos, key=ahorro.get)
        mas_porcentaje, mas_caro = max(productos, key=desc.get), max(productos, key=precio.get)
        if len(set(ahorro.values())) == 4 and len({mejor, mas_porcentaje, mas_caro}) == 3:
            break
    otro = next(x for x in productos if x not in (mejor, mas_porcentaje, mas_caro))
    return Ejercicio(
        enunciado="La tabla muestra las ofertas de una tienda. ¿Con qué producto se ahorra más dinero?",
        visual={"tipo": "tabla", "titulo": "Ofertas de la semana", "columnas": ["Producto", "Precio", "Descuento"],
                "filas": [[x, soles(precio[x]), f"{desc[x]} %"] for x in productos]},
        respuesta=Opcion(mejor, mejor),
        verifica=lambda v: all(precio[v] * desc[v] > precio[x] * desc[x] for x in productos if x != v),
        distractores=[
            Opcion(mas_porcentaje, mas_porcentaje, "interpretacion"),
            Opcion(mas_caro, mas_caro, "interpretacion"),
            Opcion(otro, otro, "calculo"),
        ],
        procedimiento=[
            *(f"{x}: {precio[x]} × {desc[x]} ÷ 100 = {soles(ahorro[x])}." for x in productos),
            f"El mayor ahorro es {soles(ahorro[mejor])}, con el producto {mejor.lower()}.",
        ],
        explicacion="El ahorro en soles depende del porcentaje y también del precio. Un porcentaje mayor no siempre significa un ahorro mayor.",
        pistas=["Calcula cuántos soles se descuentan en cada producto.", "No basta con mirar el porcentaje más alto."],
        tipo="tabla", tipo_error="interpretacion",
    )


@plantilla("C1.2", 2)
def porcentaje_descontado(r):
    articulo = r.choice(["Unas zapatillas", "Unos audífonos", "Unos patines"])
    while True:
        antes, p = r.choice([80, 120, 150, 160, 200, 240, 250, 300]), r.choice([10, 15, 20, 25, 30, 35, 40, 45])
        if antes * p % 100 == 0:
            break
    ahora = antes - antes * p // 100
    dif = antes - ahora
    return Ejercicio(
        enunciado=f"{articulo} costaban {soles(antes)} y ahora cuestan {soles(ahora)}. ¿Qué porcentaje de descuento tienen?",
        respuesta=p,
        verifica=lambda v: antes * (100 - v) / 100 == ahora,
        procedimiento=[
            f"Descuento en soles: {antes} − {ahora} = {dif}.",
            f"Compara con el precio original: {fr(dif, antes)}.",
            f"Multiplica por 100: {dif} × 100 ÷ {antes} = {p} %.",
        ],
        explicacion="El porcentaje de descuento compara lo que se rebajó con el precio original, no con el precio final.",
        pistas=["Halla primero cuántos soles bajó el precio.", "Divide esa rebaja entre el precio original."],
        tipo_error="conceptual", unidad="%",
        errores=sin(p, {dif: "conceptual", 100 - p: "interpretacion"}),
    )


@plantilla("C1.2", 2)
def operacion_en_un_paso(r):
    articulo = r.choice(["una chompa", "un libro", "un juego de mesa", "una lámpara"])
    precio, p = r.choice([40, 60, 80, 90, 120, 160, 200]), r.choice([10, 15, 20, 25, 30, 35, 40])
    factor, queda = Fraction(p, 100), Fraction(100 - p, 100)
    return Ejercicio(
        enunciado=f"Yadira compra {articulo} de {soles(precio)} con {p} % de descuento. ¿Qué operación da directamente el precio que paga?",
        respuesta=Opcion(f"{precio} × {num(queda)}", precio * queda),
        verifica=lambda v: v + Fraction(precio * p, 100) == precio,
        distractores=[
            Opcion(f"{precio} × {num(factor)}", precio * factor, "interpretacion"),
            Opcion(f"{precio} × {num(1 + factor)}", precio * (1 + factor), "interpretacion"),
            Opcion(f"{precio} − {num(factor)}", precio - factor, "conceptual"),
        ],
        procedimiento=[
            f"El precio completo es el 100 %. Con {p} % de descuento se paga el {100 - p} %.",
            f"{100 - p} % = {num(queda)}.",
            f"Se calcula {precio} × {num(queda)} = {soles(precio * queda)}.",
        ],
        explicacion="Descontar un porcentaje equivale a multiplicar por la parte que sí se paga.",
        pistas=["¿Qué porcentaje del precio se paga después del descuento?", "Escribe ese porcentaje como decimal."],
        tipo="opcion", tipo_error="conceptual",
    )


@plantilla("C1.2", 3)
def descuentos_sucesivos(r):
    a, b = r.choice([(20, 10), (30, 10), (40, 10), (30, 20), (40, 20), (50, 20), (25, 20), (40, 25), (50, 40), (20, 5), (40, 5), (50, 30), (40, 30)])
    lugar = r.choice(["Una tienda de ropa", "Una librería", "Una zapatería", "Una tienda de deportes"])
    unico = a + b - Fraction(a * b, 100)
    return Ejercicio(
        enunciado=f"{lugar} ofrece {a} % de descuento y, sobre el precio ya rebajado, {b} % adicional. ¿A qué descuento único equivale?",
        respuesta=Opcion(porc(unico), unico),
        verifica=lambda v: 1000 * Fraction(100 - a, 100) * Fraction(100 - b, 100) == 1000 - 10 * v,
        distractores=[
            Opcion(f"{a + b} %", Fraction(a + b), "conceptual"),
            Opcion(porc(100 - unico), 100 - unico, "interpretacion"),
            Opcion(porc(Fraction(a * b, 100)), Fraction(a * b, 100), "procedimiento"),
        ],
        procedimiento=[
            f"Supón un precio de S/ 100. Con el primer descuento queda en S/ {100 - a}.",
            f"El segundo descuento es el {b} % de {100 - a}: {soles(Fraction((100 - a) * b, 100))}. Queda en {soles(100 - unico)}.",
            f"De S/ 100 se descontaron {soles(unico)} en total: {porc(unico)}.",
        ],
        explicacion="El segundo descuento se aplica a un precio menor, por eso el descuento total es menor que la suma de los porcentajes.",
        pistas=["Prueba con un precio de S/ 100.", "El segundo porcentaje se calcula sobre el precio ya rebajado."],
        tipo="opcion", tipo_error="conceptual",
    )


@plantilla("C1.2", 3)
def precio_original(r):
    while True:
        antes, p = r.choice([60, 80, 100, 120, 140, 150, 160, 200, 240, 250]), r.choice([10, 15, 20, 25, 30, 40])
        if antes * p % 100 == 0:
            break
    pago = antes * (100 - p) // 100
    articulo = r.choice(["un par de zapatillas", "una casaca", "un reloj"])
    nombre = r.choice(NOMBRES)
    return Ejercicio(
        enunciado=f"{nombre} pagó {soles(pago)} por {articulo} después de un descuento de {p} %. ¿Cuánto costaba antes del descuento?",
        respuesta=antes,
        verifica=lambda v: v - v * p / 100 == pago,
        procedimiento=[
            f"Con {p} % de descuento se paga el {100 - p} % del precio original.",
            f"Entonces {pago} es el {100 - p} %. El 1 % es {pago} ÷ {100 - p} = {num(Fraction(pago, 100 - p))}.",
            f"El 100 % es {num(Fraction(pago, 100 - p))} × 100 = {soles(antes)}.",
        ],
        explicacion="El precio pagado es una parte del precio original. Para volver al original se divide entre el porcentaje que se pagó, no se suma el descuento al precio final.",
        pistas=["¿Qué porcentaje del precio original se pagó?", "Comprueba tu respuesta aplicándole el descuento."],
        tipo_error="conceptual", unidad="soles",
        errores=sin(antes, {Fraction(pago * (100 + p), 100): "conceptual", Fraction(pago * p, 100): "procedimiento", pago + p: "conceptual"}),
    )


@plantilla("C1.2", 3)
def sube_y_baja(r):
    p = r.choice([10, 20, 30, 40, 50])
    cosa = r.choice(["El kilo de limón", "El pasaje a Huancayo", "El kilo de palta", "La entrada al estadio"])
    primero, segundo = r.choice([("subió", "bajó"), ("bajó", "subió")])
    cambio = Fraction(p * p, 100)
    signo = 1 if primero == "subió" else -1

    def verifica(v):
        precio = Fraction(100)
        precio += signo * precio * p / 100
        precio -= signo * precio * p / 100
        return precio - 100 == v

    medio = 100 + signo * p
    return Ejercicio(
        enunciado=f"{cosa} {primero} {p} % y, al mes siguiente, {segundo} {p} %. ¿Cómo quedó el precio respecto del inicial?",
        respuesta=Opcion(f"Quedó {porc(cambio)} más bajo.", -cambio),
        verifica=verifica,
        distractores=[
            Opcion("Quedó igual que al inicio.", Fraction(0), "conceptual"),
            Opcion(f"Quedó {porc(cambio)} más alto.", cambio, "calculo"),
            Opcion(f"Quedó {p} % más bajo.", Fraction(-p), "procedimiento"),
        ],
        procedimiento=[
            f"Supón un precio inicial de S/ 100. Después del primer cambio es S/ {medio}.",
            f"El segundo cambio es el {p} % de {medio}: {soles(Fraction(medio * p, 100))}.",
            f"El precio final es {soles(100 - cambio)}, que es {porc(cambio)} menos que S/ 100.",
        ],
        explicacion="Los dos porcentajes son iguales, pero se aplican a cantidades distintas. Por eso los cambios no se anulan.",
        pistas=["Prueba con un precio inicial de S/ 100.", "Fíjate sobre qué cantidad se calcula el segundo porcentaje."],
        tipo="opcion", tipo_error="conceptual",
    )


@plantilla("C1.2", 2, examen=True)
def examen_dos_tiendas(r):
    articulo = r.choice(["la misma bicicleta", "la misma cocina", "el mismo escritorio", "el mismo televisor"])
    while True:
        pa, pb = r.sample([400, 450, 480, 500, 520, 560, 600], 2)
        da, db = r.sample([5, 10, 15, 20, 25, 30], 2)
        fa, fb = Fraction(pa * (100 - da), 100), Fraction(pb * (100 - db), 100)
        if fa != fb:
            break
    valor = abs(fa - fb)
    return Ejercicio(
        enunciado=f"Dos tiendas venden {articulo} con las ofertas de la tabla. ¿Cuántos soles se ahorra quien compra en la tienda donde se paga menos, en lugar de comprar en la otra?",
        visual={"tipo": "tabla", "titulo": "Ofertas", "columnas": ["Tienda", "Precio", "Descuento"],
                "filas": [["A", soles(pa), f"{da} %"], ["B", soles(pb), f"{db} %"]]},
        respuesta=valor,
        verifica=lambda v: 100 * (min(fa, fb) + v) == max(pa * (100 - da), pb * (100 - db)),
        procedimiento=[
            f"Tienda A: {pa} × {100 - da} ÷ 100 = {soles(fa)}.",
            f"Tienda B: {pb} × {100 - db} ÷ 100 = {soles(fb)}.",
            f"Diferencia: {cifra(max(fa, fb))} − {cifra(min(fa, fb))} = {soles(valor)}.",
        ],
        explicacion="Para comparar ofertas hay que calcular el precio final de cada una. No basta con comparar los precios ni los porcentajes por separado.",
        pistas=["Calcula el precio final en cada tienda.", "Resta los precios finales."],
        tipo="tabla", tipo_error="procedimiento", unidad="soles",
        errores=sin(valor, {abs(pa - pb): "interpretacion", abs((pa - fa) - (pb - fb)): "interpretacion"}),
    )


@plantilla("C1.2", 2, examen=True)
def examen_aumento_porcentual(r):
    antes, ahora = r.choice([(40, 50), (60, 75), (120, 150), (200, 250), (50, 80), (25, 40), (75, 120), (80, 128), (30, 75), (160, 200), (24, 30), (50, 125)])
    texto = r.choice([
        f"Un taller de robótica tenía {antes} inscritos el año pasado y este año tiene {ahora}.",
        f"Una biblioteca comunal recibía {antes} visitas por semana y ahora recibe {ahora}.",
        f"Una asociación de artesanas vendía {antes} tejidos al mes y ahora vende {ahora}.",
    ])
    dif = ahora - antes
    valor = Fraction(100 * dif, antes)
    return Ejercicio(
        enunciado=f"{texto} ¿En qué porcentaje aumentó esa cantidad?",
        respuesta=Opcion(porc(valor), valor),
        verifica=lambda v: antes * (100 + v) / 100 == ahora,
        distractores=[
            Opcion(porc(Fraction(100 * dif, ahora)), Fraction(100 * dif, ahora), "conceptual"),
            Opcion(f"{dif} %", Fraction(dif), "conceptual"),
            Opcion(porc(100 + valor), 100 + valor, "interpretacion"),
        ],
        procedimiento=[
            f"Aumento: {ahora} − {antes} = {dif}.",
            f"Compara con la cantidad inicial: {fr(dif, antes)}.",
            f"Multiplica por 100: {dif} × 100 ÷ {antes} = {porc(valor)}.",
        ],
        explicacion="El aumento porcentual compara el cambio con la cantidad inicial.",
        pistas=["Calcula cuánto aumentó.", "Divide el aumento entre la cantidad inicial."],
        tipo="opcion", tipo_error="conceptual",
    )


# ---------------------------------------------------------------- C1.3


def division(valor, cifras):
    """Parte entera y primeras cifras decimales, obtenidas con la división larga."""
    entero, resto = divmod(valor.numerator, valor.denominator)
    texto = ""
    for _ in range(cifras):
        cifra, resto = divmod(resto * 10, valor.denominator)
        texto += str(cifra)
    return entero, texto


def es_periodica(valor):
    """La división larga repite un resto antes de llegar a cero."""
    resto, vistos = valor.numerator % valor.denominator, set()
    while resto and resto not in vistos:
        vistos.add(resto)
        resto = resto * 10 % valor.denominator
    return resto != 0


def cumple(afirmacion):
    x, signo, y = afirmacion
    diferencia = x - y
    return {">": diferencia > 0, "<": diferencia < 0, "=": diferencia == 0}[signo]


@plantilla("C1.3", 1)
def comprobar_decimal(r):
    a, b = r.choice([(1, 4), (3, 4), (5, 4), (7, 4), (9, 4), (2, 5), (3, 5), (4, 5), (6, 5), (7, 5), (8, 5), (9, 5), (1, 8), (3, 8), (5, 8), (7, 8), (9, 8)])
    nombre = r.choice(NOMBRES)
    valor, falso = Fraction(a, b), Fraction(10 * a + b, 100)
    return Ejercicio(
        enunciado=f"{nombre} afirma que {fr(a, b)} es igual a {num(falso)}. Comprueba la afirmación con una división y escribe la expresión decimal correcta.",
        respuesta=valor,
        verifica=lambda v: v * b == a,
        procedimiento=[
            f"La fracción {fr(a, b)} indica la división {a} ÷ {b}.",
            f"{a} ÷ {b} = {num(valor)}.",
            f"Comprueba: {num(valor)} × {b} = {a}. En cambio, {num(falso)} × {b} = {num(falso * b)}, así que la afirmación es falsa.",
        ],
        explicacion="La expresión decimal de una fracción se obtiene dividiendo el numerador entre el denominador, no juntando sus cifras.",
        pistas=["La barra de la fracción representa una división.", "Multiplica tu resultado por el denominador: debes obtener el numerador."],
        tipo="numerica", tipo_error="conceptual",
        errores=sin(valor, {falso: "conceptual", Fraction(10 * a + b, 10): "conceptual"}),
    )


@plantilla("C1.3", 1)
def comparar_marcas(r):
    e, d = r.randint(1, 4), r.randint(3, 9)
    decena, unidad = r.randint(1, d - 1), r.randint(1, 9)
    x, y = e + Fraction(d, 10), e + Fraction(10 * decena + unidad, 100)
    uno, otra = r.sample(NOMBRES, 2)
    lugar = r.choice([f"En salto largo, {uno} alcanzó {num(x)} m y {otra} alcanzó {num(y)} m.", f"{uno} compró {num(x)} kg de uva y {otra} compró {num(y)} kg."])
    return Ejercicio(
        enunciado=f"{lugar} ¿Qué afirmación es verdadera?",
        respuesta=Opcion(f"{num(x)} > {num(y)}", (x, ">", y)),
        verifica=cumple,
        distractores=[
            Opcion(f"{num(x)} < {num(y)}", (x, "<", y), "conceptual"),
            Opcion(f"{num(x)} = {num(e + Fraction(d, 100))}", (x, "=", e + Fraction(d, 100)), "conceptual"),
            Opcion(f"{num(y)} = {num(e + Fraction(100 * decena + unidad, 1000))}", (y, "=", e + Fraction(100 * decena + unidad, 1000)), "conceptual"),
        ],
        procedimiento=[
            f"Iguala la cantidad de cifras decimales: {num(x)} = {num(x, 2)}.",
            f"Las partes enteras son iguales. Compara los centésimos: {10 * d} y {10 * decena + unidad}.",
            f"Como {10 * d} > {10 * decena + unidad}, entonces {num(x)} > {num(y)}.",
        ],
        explicacion="Agregar ceros al final de la parte decimal no cambia el número. Tener más cifras decimales no hace mayor a un número.",
        pistas=["Escribe los dos números con la misma cantidad de cifras decimales.", "Compara primero los enteros y luego los décimos."],
        tipo="opcion", tipo_error="conceptual",
    )


@plantilla("C1.3", 1)
def punto_en_la_recta(r):
    div, m = r.choice([4, 5, 10]), r.randint(0, 4)
    k = r.choice([x for x in range(1, 2 * div) if x % div])
    valor = m + Fraction(k, div)
    base, marcas = m + k // div, k % div
    return Ejercicio(
        enunciado=f"En la recta numérica, cada unidad está dividida en {div} partes iguales. ¿Qué número decimal corresponde al punto P?",
        visual={"tipo": "recta", "min": m, "max": m + 2, "divisiones": div, "puntos": [{"x": float(valor), "etiqueta": "P"}],
                "alt": f"Recta numérica de {m} a {m + 2} con cada unidad dividida en {div} partes iguales. P está {cuenta(marcas, 'marca', 'marcas')} a la derecha de {base}."},
        respuesta=valor,
        verifica=lambda v: (v - m) * div == k,
        procedimiento=[
            f"Cada parte mide 1 ÷ {div} = {num(Fraction(1, div))}.",
            f"P está {cuenta(marcas, 'parte', 'partes')} a la derecha de {base}.",
            f"{base} + {marcas} × {num(Fraction(1, div))} = {num(valor)}.",
        ],
        explicacion="Para leer una recta numérica primero se calcula cuánto vale cada división y después se cuentan las divisiones desde un entero.",
        pistas=["¿Cuánto vale cada parte si la unidad se divide en partes iguales?", "Cuenta las marcas desde el entero que está a la izquierda de P."],
        tipo="grafico", tipo_error="grafico",
        errores=sin(valor, {base + Fraction(marcas, 10): "grafico"}),
    )


@plantilla("C1.3", 2)
def ordenar_racionales(r):
    f = r.choice([Fraction(3, 4), Fraction(3, 5), Fraction(2, 5), Fraction(5, 8), Fraction(7, 8), Fraction(3, 8), Fraction(7, 20), Fraction(9, 20), Fraction(4, 5)])
    centesimos = int(f * 100)
    decimo = Fraction(r.choice([d for d in range(1, 10) if 0 < abs(Fraction(d, 10) - f) <= Fraction(15, 100)]), 10)
    otro = Fraction(r.choice([c for c in range(centesimos - 9, centesimos + 10) if c % 10 and Fraction(c, 100) not in (f, decimo)]), 100)
    textos = {f: mate(f), decimo: num(decimo), otro: num(otro)}
    a, b, c = sorted(textos)
    dados = list(textos)
    r.shuffle(dados)
    cosa = r.choice([("Tres botellas tienen", "L de jugo"), ("Tres bolsas tienen", "kg de café"), ("Tres cintas miden", "m de largo")])

    def opcion(orden, error=""):
        return Opcion(" < ".join(textos[x] for x in orden), orden, error)

    return Ejercicio(
        enunciado=f"{cosa[0]} {textos[dados[0]]}, {textos[dados[1]]} y {textos[dados[2]]} {cosa[1]}. ¿Qué orden, de menor a mayor, es correcto?",
        respuesta=opcion((a, b, c)),
        verifica=lambda v: v[1] - v[0] > 0 and v[2] - v[1] > 0,
        distractores=[opcion((c, b, a), "interpretacion"), opcion((b, a, c), "calculo"), opcion((a, c, b), "conceptual")],
        procedimiento=[
            f"Expresa la fracción como decimal: {mate(f)} = {num(f)}.",
            f"Escribe todos con tres cifras decimales: {', '.join(num(x, 3) for x in dados)}.",
            f"Ordena de menor a mayor: {num(a, 3)} < {num(b, 3)} < {num(c, 3)}.",
        ],
        explicacion="Para comparar racionales escritos de distinta forma conviene pasarlos todos a decimal con la misma cantidad de cifras.",
        pistas=["Convierte la fracción en decimal.", "Completa con ceros para que todos tengan la misma cantidad de cifras decimales."],
        tipo="opcion", tipo_error="conceptual",
    )


@plantilla("C1.3", 2)
def decimal_a_fraccion(r):
    valor = Fraction(*r.choice([(3, 8), (5, 8), (7, 8), (3, 20), (7, 20), (9, 20), (11, 20), (13, 20), (17, 20), (4, 25), (6, 25), (7, 25), (8, 25), (9, 25), (3, 40), (7, 40), (9, 40)]))
    cifras = 2 if (valor * 100).denominator == 1 else 3
    crudo, potencia = int(valor * 10**cifras), 10**cifras
    divisor = potencia // valor.denominator
    texto = r.choice([f"Una balanza digital marca {num(valor)} kg para un trozo de queso.", f"Una botella pequeña contiene {num(valor)} L de yogur.", f"Un listón de madera mide {num(valor)} m."])
    return Ejercicio(
        enunciado=f"{texto} ¿Qué fracción irreducible representa ese número?",
        respuesta=Opcion(mate(valor), valor),
        verifica=lambda v: division(v, 5) == (0, f"{crudo:0{cifras}d}".ljust(5, "0")),
        distractores=[
            Opcion(fr(crudo, potencia // 10), Fraction(crudo, potencia // 10), "procedimiento"),
            Opcion(fr(valor.denominator, valor.numerator), 1 / valor, "conceptual"),
            Opcion(fr(valor.numerator, potencia), Fraction(valor.numerator, potencia), "calculo"),
        ],
        procedimiento=[
            f"{num(valor)} tiene {cifras} cifras decimales, así que el denominador es {num(potencia)}: {fr(crudo, potencia)}.",
            f"Simplifica dividiendo numerador y denominador entre {divisor}: {mate(valor)}.",
            f"Comprueba: {valor.numerator} ÷ {valor.denominator} = {num(valor)}.",
        ],
        explicacion="Un decimal exacto se escribe como fracción con denominador 10, 100 o 1000, según sus cifras decimales, y luego se simplifica.",
        pistas=["Cuenta las cifras decimales para elegir el denominador.", "Divide numerador y denominador entre el mismo número."],
        tipo="opcion", tipo_error="procedimiento",
    )


@plantilla("C1.3", 2)
def fraccion_periodica(r):
    a = r.choice([(5, 6), (2, 3), (7, 12), (4, 9), (5, 11), (7, 15), (8, 15), (11, 12), (4, 7), (7, 9)])
    b, c = r.sample([(3, 8), (7, 20), (9, 25), (11, 16), (13, 40), (4, 5), (7, 4)], 2)
    d = r.choice([(6, 15), (9, 12), (21, 30), (14, 35), (9, 15), (18, 24), (12, 75)])
    orden = [a, b, c, d]
    r.shuffle(orden)
    lista = ", ".join(fr(*x) for x in orden[:3]) + f" y {fr(*orden[3])}"
    simple = Fraction(*d)
    return Ejercicio(
        enunciado=f"{r.choice(NOMBRES)} tiene las fracciones {lista}. ¿Cuál tiene una expresión decimal periódica?",
        respuesta=Opcion(fr(*a), Fraction(*a)),
        verifica=es_periodica,
        distractores=[
            Opcion(fr(*b), Fraction(*b), "calculo"),
            Opcion(fr(*c), Fraction(*c), "calculo"),
            Opcion(fr(*d), simple, "procedimiento"),
        ],
        procedimiento=[
            f"Simplifica cuando se pueda: {fr(*d)} = {mate(simple)}.",
            f"Divide: {fr(*b)} = {num(Fraction(*b))}, {fr(*c)} = {num(Fraction(*c))} y {fr(*d)} = {num(simple)}. Las tres divisiones son exactas.",
            f"En {a[0]} ÷ {a[1]} = {division(Fraction(*a), 6)[0]}.{division(Fraction(*a), 6)[1]}… los restos se repiten y la división nunca termina.",
        ],
        explicacion="Una fracción irreducible tiene decimal exacto si su denominador solo tiene factores 2 y 5. Si tiene otro factor, su decimal es periódico.",
        pistas=["Simplifica cada fracción antes de mirar su denominador.", "Descompón cada denominador en factores primos."],
        tipo="opcion", tipo_error="conceptual",
    )


@plantilla("C1.3", 3)
def fraccion_generatriz(r):
    e = r.choice([0, 0, 1, 2])
    periodo = r.choice(["1", "2", "3", "4", "5", "6", "7", "8"] + [f"{n:02d}" for n in range(12, 98) if n % 11 and n % 3 == 0])
    nueves, potencia = 10 ** len(periodo) - 1, 10 ** len(periodo)
    valor = e + Fraction(int(periodo), nueves)
    falso = e + Fraction(int(periodo), potencia)
    decimal = rf"${e}.\overline{{{periodo}}}$"
    numerador = int(str(e) + periodo) - e
    simplificada = "" if gcd(numerador, nueves) == 1 else f" = {tex(valor)}"
    return Ejercicio(
        enunciado=f"{r.choice(NOMBRES)} afirma que {decimal} es igual a {num(falso)}. Es falso, porque el periodo se repite sin fin. ¿Qué fracción es igual a {decimal}? Escríbela con la forma a/b.",
        respuesta=valor,
        verifica=lambda v: division(v, 6) == (e, (periodo * 6)[:6]),
        procedimiento=[
            rf"Llama $x$ al número: $x = {e}.\overline{{{periodo}}}$. Multiplica por {potencia}: ${potencia}x = {int(str(e) + periodo)}.\overline{{{periodo}}}$.",
            f"Resta las dos igualdades: ${nueves}x = {numerador}$.",
            f"Despeja{' y simplifica' if simplificada else ''}: $x = \\frac{{{numerador}}}{{{nueves}}}{simplificada}$.",
        ],
        explicacion="Al multiplicar por 10 o por 100 y restar, la parte periódica se cancela. Por eso aparecen nueves en el denominador.",
        pistas=[f"Multiplica el número por {potencia} para correr un periodo completo.", "Resta el número original para eliminar la parte que se repite."],
        tipo="numerica", tipo_error="procedimiento",
        errores=sin(valor, {falso: "conceptual", e + Fraction(int(periodo), 9 * potencia // 10): "procedimiento"}),
    )


@plantilla("C1.3", 3)
def afirmacion_truncada(r):
    den = r.choice([3, 6, 7, 9, 11, 12])
    n = r.choice([k for k in range(1, den) if gcd(k, den) == 1 and es_periodica(Fraction(k, den))])
    x = Fraction(n, den)
    corte = Fraction(int(x * 100), 100)
    sigue = division(x, 5)[1]
    return Ejercicio(
        enunciado=f"{r.choice(NOMBRES)} dividió {n} entre {den} para expresar {fr(n, den)} como decimal y notó que la división no termina. ¿Qué afirmación es verdadera?",
        respuesta=Opcion(f"{fr(n, den)} > {num(corte, 2)}", (x, ">", corte)),
        verifica=cumple,
        distractores=[
            Opcion(f"{fr(n, den)} = {num(corte, 2)}", (x, "=", corte), "conceptual"),
            Opcion(f"{fr(n, den)} < {num(corte, 2)}", (x, "<", corte), "calculo"),
            Opcion(f"{fr(n, den)} > {num(corte + Fraction(1, 100), 2)}", (x, ">", corte + Fraction(1, 100)), "calculo"),
        ],
        procedimiento=[
            f"Divide: {n} ÷ {den} = 0.{sigue}…",
            f"Al cortar en los centésimos queda {num(corte, 2)}, pero todavía faltan cifras distintas de cero.",
            f"Entonces {fr(n, den)} está entre {num(corte, 2)} y {num(corte + Fraction(1, 100), 2)}, y es mayor que {num(corte, 2)}.",
        ],
        explicacion="Un decimal cortado o redondeado es una aproximación. Una fracción con decimal periódico no es igual a su aproximación.",
        pistas=["Calcula al menos cuatro cifras decimales.", "¿Qué pasa con las cifras que vienen después de los centésimos?"],
        tipo="opcion", tipo_error="conceptual",
    )


@plantilla("C1.3", 3)
def numero_intermedio(r):
    f = Fraction(*r.choice([(5, 8), (3, 4), (3, 5), (7, 20), (9, 20), (3, 8), (2, 5), (9, 25), (7, 8), (11, 20)]))
    hueco = Fraction(1, r.choice([100, 50, 200]))
    tope = f + hueco
    valor = f + hueco / 2
    return Ejercicio(
        enunciado=f"{r.choice(NOMBRES)} busca un número mayor que {mate(f)} y menor que {num(tope)}. ¿Cuál cumple las dos condiciones?",
        respuesta=Opcion(num(valor), valor),
        verifica=lambda v: v - f > 0 and tope - v > 0,
        distractores=[
            Opcion(num(f - hueco / 2), f - hueco / 2, "calculo"),
            Opcion(num(tope + hueco / 2), tope + hueco / 2, "interpretacion"),
            Opcion(num(valor / 10), valor / 10, "conceptual"),
        ],
        procedimiento=[
            f"Expresa la fracción como decimal: {mate(f)} = {num(f)}.",
            f"Escribe los límites con cuatro cifras decimales: {num(f, 4)} y {num(tope, 4)}.",
            f"{num(valor, 4)} está entre los dos.",
        ],
        explicacion="Entre dos números racionales distintos siempre hay otros racionales. Agregar cifras decimales permite encontrarlos.",
        pistas=["Convierte la fracción en decimal.", "Agrega ceros a la derecha para comparar con más precisión."],
        tipo="opcion", tipo_error="calculo",
    )


@plantilla("C1.3", 2, examen=True)
def examen_medida_minima(r):
    a, b, sirve, cortas = r.choice([
        (7, 8, "0.9", ("0.78", "0.87", "0.8")), (5, 8, "0.7", ("0.58", "0.62", "0.6")), (3, 4, "0.8", ("0.34", "0.74", "0.7")),
        (4, 5, "0.9", ("0.45", "0.79", "0.75")), (5, 6, "0.9", ("0.56", "0.83", "0.8")), (2, 3, "0.7", ("0.23", "0.66", "0.6")),
        (3, 5, "0.7", ("0.35", "0.59", "0.55")), (4, 7, "0.6", ("0.47", "0.57", "0.5")), (5, 7, "0.8", ("0.57", "0.71", "0.7")),
        (6, 7, "0.9", ("0.67", "0.85", "0.8")),
    ])
    cosa = r.choice([("Un carpintero necesita una tabla", "tabla"), ("Una costurera necesita una cinta", "cinta"), ("Un electricista necesita un cable", "cable")])
    f = Fraction(a, b)
    sirven = "un cable" if cosa[1] == "cable" else f"una {cosa[1]}"
    return Ejercicio(
        enunciado=f"{cosa[0]} de al menos {fr(a, b)} de metro. Tiene cuatro opciones. ¿Cuál le sirve?",
        respuesta=Opcion(f"{sirve} m", Fraction(sirve)),
        verifica=lambda v: v * b >= a,
        distractores=[Opcion(f"{t} m", Fraction(t), e) for t, e in zip(cortas, ("conceptual", "calculo", "calculo"))],
        procedimiento=[
            f"Expresa la fracción como decimal: {a} ÷ {b} = 0.{division(f, 4)[1].rstrip('0')}{'…' if es_periodica(f) else '.'}",
            f"Escribe las medidas con centésimos: {sirve}0, {', '.join(t.ljust(4, '0') for t in cortas)}.",
            f"Solo {sirve} m es mayor o igual que {fr(a, b)} m.",
        ],
        explicacion=f"«Al menos» significa esa medida o más. Para elegir {sirven} hay que comparar cada decimal con el valor exacto de la fracción.",
        pistas=["Divide para expresar la fracción como decimal.", "«Al menos» significa mayor o igual."],
        tipo="opcion", tipo_error="conceptual",
    )


@plantilla("C1.3", 2, examen=True)
def examen_tiempos(r):
    e, c, u = r.randint(11, 14), r.randint(2, 7), r.randint(1, 4)
    minimo = Fraction(10 * c + u, 100)
    partes = [(1, 4), (3, 8), (2, 5), (1, 2), (3, 5), (5, 8), (3, 4), (4, 5), (7, 8)]
    n, d = next(x for x in partes if Fraction(*x) > minimo and Fraction(*x) != Fraction(c + 1, 10))
    cerca = next(x for x in (minimo + Fraction(4, 100), minimo + Fraction(3, 100)) if x not in (Fraction(n, d), Fraction(c + 1, 10)))
    tiempos = [(minimo, num(e + minimo)), (Fraction(c + 1, 10), num(e + Fraction(c + 1, 10))), (Fraction(n, d), f"{e} {n}/{d}"), (cerca, num(e + cerca))]
    nombres = r.sample(NOMBRES, 4)
    marca = dict(zip(nombres, (t for t, _ in tiempos)))
    filas = [[x, t] for x, (_, t) in zip(nombres, tiempos)]
    r.shuffle(filas)
    ganador = nombres[0]
    return Ejercicio(
        enunciado="La tabla muestra los tiempos de una carrera de 100 metros. ¿Quién llegó primero?",
        visual={"tipo": "tabla", "titulo": "Carrera de 100 metros", "columnas": ["Estudiante", "Tiempo (s)"], "filas": filas},
        respuesta=Opcion(ganador, ganador),
        verifica=lambda v: all(marca[x] - marca[v] > 0 for x in nombres if x != v),
        distractores=[Opcion(nombres[1], nombres[1], "conceptual"), Opcion(nombres[2], nombres[2], "conceptual"), Opcion(nombres[3], nombres[3], "calculo")],
        procedimiento=[
            f"Expresa el número mixto como decimal: {e} {n}/{d} = {num(e + Fraction(n, d))}.",
            f"Iguala las cifras decimales: {', '.join(f'{x}: {num(e + marca[x], 3)}' for x, _ in filas)}.",
            f"Gana quien tarda menos: {ganador}, con {num(e + minimo)} s.",
        ],
        explicacion="En una carrera gana el menor tiempo. Para compararlos hay que escribirlos en la misma forma y con la misma cantidad de cifras decimales.",
        pistas=["Convierte el número mixto en decimal.", "Llegar primero significa tardar menos."],
        tipo="tabla", tipo_error="conceptual",
    )


# ---------------------------------------------------------------- C1.4

ALIMENTOS = [("papa", "2.50"), ("tomate", "4"), ("cebolla", "3"), ("arroz", "4.20"), ("zanahoria", "2.80"), ("camote", "2.20"), ("plátano", "3.50"), ("palta", "8.50")]
UTILES = [("cuaderno", "cuadernos", "4.50"), ("lapicero", "lapiceros", "1.50"), ("regla", "reglas", "2"), ("plumón", "plumones", "3.50"), ("fólder", "fólderes", "2.80"), ("tijera", "tijeras", "5")]


def suma_repetida(veces, precio):
    return sum([precio] * veces, Fraction(0))


@plantilla("C1.4", 1)
def compra_en_mercado(r):
    (x, px), (y, py) = r.sample(ALIMENTOS, 2)
    px, py, nx, ny = Fraction(px), Fraction(py), r.randint(2, 5), r.randint(2, 5)
    total = nx * px + ny * py
    return Ejercicio(
        enunciado=f"{r.choice(NOMBRES)} compra {nx} kg de {x} a {soles(px)} el kilo y {ny} kg de {y} a {soles(py)} el kilo. ¿Cuánto paga en total?",
        respuesta=total,
        verifica=lambda v: v - suma_repetida(nx, px) == suma_repetida(ny, py),
        procedimiento=[
            f"{x.capitalize()}: {nx} × {cifra(px)} = {soles(nx * px)}.",
            f"{y.capitalize()}: {ny} × {cifra(py)} = {soles(ny * py)}.",
            f"Total: {cifra(nx * px)} + {cifra(ny * py)} = {soles(total)}.",
        ],
        explicacion="Cada producto se paga según los kilos comprados. Primero se multiplica y después se suman los pagos.",
        pistas=["Calcula por separado lo que cuesta cada producto.", "Suma los dos resultados."],
        tipo_error="procedimiento", unidad="soles",
        errores=sin(total, {px + py: "procedimiento", nx * px + py: "procedimiento", (nx + ny) * (px + py): "conceptual"}),
    )


@plantilla("C1.4", 1)
def vuelto_en_libreria(r):
    lista = r.sample(UTILES, 4)
    (a, aa, pa), (b, bb, pb) = lista[:2]
    pa, pb, na, nb = Fraction(pa), Fraction(pb), r.randint(2, 6), r.randint(1, 4)
    total = na * pa + nb * pb
    billete = next(x for x in (20, 50, 100) if x > total)
    vuelto = billete - total
    filas = [[x.capitalize(), soles(Fraction(p))] for x, _, p in r.sample(lista, 4)]
    return Ejercicio(
        enunciado=f"{r.choice(NOMBRES)} compra {cuenta(na, a, aa)} y {cuenta(nb, b, bb)}. Paga con un billete de {soles(billete)}. ¿Cuánto recibe de vuelto?",
        visual={"tipo": "tabla", "titulo": "Precios de la librería", "columnas": ["Producto", "Precio unitario"], "filas": filas},
        respuesta=vuelto,
        verifica=lambda v: v + suma_repetida(na, pa) + suma_repetida(nb, pb) == billete,
        procedimiento=[
            f"Costo de {aa}: {na} × {cifra(pa)} = {soles(na * pa)}. Costo de {bb}: {nb} × {cifra(pb)} = {soles(nb * pb)}.",
            f"Gasto total: {soles(total)}.",
            f"Vuelto: {billete} − {cifra(total)} = {soles(vuelto)}.",
        ],
        explicacion="El vuelto es la diferencia entre lo que se entrega y lo que cuesta toda la compra.",
        pistas=["Busca en la tabla solo los precios que necesitas.", "Halla el gasto total antes de restar."],
        tipo="tabla", tipo_error="procedimiento", unidad="soles",
        errores=sin(vuelto, {total: "interpretacion", billete - pa - pb: "procedimiento", billete - na * pa: "procedimiento"}),
    )


@plantilla("C1.4", 2)
def recaudacion_de_combi(r):
    a, b = r.randint(6, 12), r.randint(4, 9)
    pa, pb = Fraction(r.choice(["2", "2.50", "3"])), Fraction(r.choice(["1", "1.20", "1.50"]))
    gasto = r.choice([8, 10, 12, 15])
    ingreso = a * pa + b * pb
    valor = ingreso - gasto
    return Ejercicio(
        enunciado=f"En un recorrido, una combi llevó {a} adultos a {soles(pa)} cada uno y {b} escolares a {soles(pb)} cada uno. El chofer gastó {soles(gasto)} en combustible. ¿Cuánto dinero le quedó?",
        respuesta=valor,
        verifica=lambda v: v + gasto - suma_repetida(b, pb) == suma_repetida(a, pa),
        procedimiento=[
            f"Adultos: {a} × {cifra(pa)} = {soles(a * pa)}. Escolares: {b} × {cifra(pb)} = {soles(b * pb)}.",
            f"Recaudación: {cifra(a * pa)} + {cifra(b * pb)} = {soles(ingreso)}.",
            f"Le quedó: {cifra(ingreso)} − {gasto} = {soles(valor)}.",
        ],
        explicacion="Se suman los ingresos de los dos grupos de pasajeros y al final se resta el gasto.",
        pistas=["Separa los datos en ingresos y gastos.", "Cada grupo de pasajeros paga un pasaje distinto."],
        tipo_error="procedimiento", unidad="soles",
        errores=sin(valor, {ingreso: "interpretacion", (a + b) * pa - gasto: "interpretacion", ingreso + gasto: "interpretacion"}),
    )


@plantilla("C1.4", 2)
def envases_necesarios(r):
    plural, envase, cap = r.choice([("paltas", "cajas", 12), ("paltas", "cajas", 18), ("huevos", "jabas", 30), ("libros", "cajas", 25), ("panes", "bolsas", 8), ("botellas", "cajas", 15)])
    cantidad = cap * r.randint(6, 18) + r.randint(1, cap - 1)
    valor = ceil(Fraction(cantidad, cap))
    return Ejercicio(
        enunciado=f"Se deben guardar {cantidad} {plural} en {envase} de {cap} unidades. ¿Cuántas {envase} se necesitan, como mínimo, para guardar todo?",
        respuesta=valor,
        verifica=lambda v: v.denominator == 1 and (v - 1) * cap < cantidad <= v * cap,
        procedimiento=[
            f"Divide: {cantidad} ÷ {cap} = {cantidad // cap} con residuo {cantidad % cap}.",
            f"Con {cantidad // cap} {envase} faltaría guardar {cuenta(cantidad % cap, 'unidad', 'unidades')}.",
            f"Hace falta una más: {cantidad // cap} + 1 = {valor}.",
        ],
        explicacion="Cuando sobra algo en el reparto y todo debe guardarse, se necesita un envase adicional aunque no quede lleno.",
        pistas=["Divide y observa si hay residuo.", "¿Qué haces con las unidades que sobran?"],
        tipo_error="interpretacion", unidad=envase,
        errores=sin(valor, {cantidad // cap: "interpretacion", cantidad % cap: "interpretacion"}),
    )


@plantilla("C1.4", 2)
def expresion_del_vuelto(r):
    na, nb = r.randint(2, 5), r.randint(2, 5)
    pa, pb = r.choice([3, 4, 5]), Fraction(r.choice(["1.50", "2", "2.50"]))
    bebida, comida = r.choice([("jugos", "panes con palta"), ("gaseosas", "tamales"), ("batidos", "empanadas")])
    gasto = na * pa + nb * pb
    t = cifra(pb)
    return Ejercicio(
        enunciado=f"{r.choice(NOMBRES)} compra {na} {bebida} a {soles(pa)} por unidad y {nb} {comida} a {soles(pb)} por unidad. Paga con S/ 50. ¿Qué expresión permite calcular su vuelto?",
        respuesta=Opcion(f"50 − ({na} × {pa} + {nb} × {t})", 50 - gasto),
        verifica=lambda v: v + suma_repetida(na, Fraction(pa)) + suma_repetida(nb, pb) == 50,
        distractores=[
            Opcion(f"50 − {na} × {pa} + {nb} × {t}", 50 - na * pa + nb * pb, "procedimiento"),
            Opcion(f"50 − ({na} + {nb}) × ({pa} + {t})", 50 - (na + nb) * (pa + pb), "conceptual"),
            Opcion(f"({na} × {pa} + {nb} × {t}) − 50", gasto - 50, "interpretacion"),
        ],
        procedimiento=[
            f"Gasto total: {na} × {pa} + {nb} × {t} = {cifra(gasto)}.",
            "El vuelto es el dinero entregado menos todo el gasto, por eso el gasto va entre paréntesis.",
            f"50 − ({na} × {pa} + {nb} × {t}) = {soles(50 - gasto)}.",
        ],
        explicacion="Los paréntesis indican que se resta todo el gasto. Sin ellos, el segundo producto se sumaría en lugar de restarse.",
        pistas=["¿Qué operación da el gasto total?", "Revisa el efecto de los paréntesis en la resta."],
        tipo="opcion", tipo_error="procedimiento",
    )


@plantilla("C1.4", 3)
def mejor_precio_por_kilo(r):
    producto = r.choice(["arroz", "azúcar", "avena", "lentejas"])
    tamanos = [Fraction(1, 2), Fraction(1), Fraction(2), Fraction(5)]
    unitarios = [Fraction(x) for x in ("3.60", "3.80", "4.00", "4.20", "4.40", "4.60", "4.80", "5.00")]
    while True:
        precio_kilo = dict(zip(tamanos, r.sample(unitarios, 4)))
        mejor = min(tamanos, key=precio_kilo.get)
        if mejor in (1, 2):
            break
    precio = {t: t * precio_kilo[t] for t in tamanos}
    otro = next(t for t in tamanos if t in (1, 2) and t != mejor)

    def opcion(t, error=""):
        return Opcion(f"Bolsa de {num(t)} kg", t, error)

    return Ejercicio(
        enunciado=f"La tabla muestra cuatro presentaciones de {producto} de la misma calidad. ¿Cuál tiene el menor precio por kilogramo?",
        visual={"tipo": "tabla", "titulo": f"Precios de {producto}", "columnas": ["Presentación", "Precio"],
                "filas": [[f"Bolsa de {num(t)} kg", soles(precio[t])] for t in tamanos]},
        respuesta=opcion(mejor),
        verifica=lambda v: all(precio[v] * t < precio[t] * v for t in tamanos if t != v),
        distractores=[opcion(tamanos[3], "conceptual"), opcion(tamanos[0], "interpretacion"), opcion(otro, "calculo")],
        procedimiento=[
            "Divide el precio entre los kilogramos de cada bolsa.",
            *(f"Bolsa de {num(t)} kg: {cifra(precio[t])} ÷ {num(t)} = {soles(precio_kilo[t])} por kg." for t in tamanos),
            f"El menor precio por kilogramo es el de la bolsa de {num(mejor)} kg.",
        ],
        explicacion="Para comparar presentaciones distintas se calcula el precio por unidad. La bolsa más grande no siempre es la más conveniente.",
        pistas=["Calcula cuánto cuesta un kilogramo en cada presentación.", "El precio más bajo de la tabla corresponde a una cantidad menor."],
        tipo="tabla", tipo_error="procedimiento",
    )


@plantilla("C1.4", 3)
def aporte_para_paseo(r):
    while True:
        n, entrada, ahorro = r.choice([20, 24, 25, 28, 30]), r.choice([4, 5, 6, 8]), r.choice([100, 150, 200, 250])
        aporte = r.choice([15, 18, 20, 22, 25])
        bus = aporte * n + ahorro - entrada * n
        if 350 <= bus <= 800 and bus % 10 == 0:
            break
    lugar = r.choice(["un sitio arqueológico", "un museo", "un jardín botánico"])
    costo = bus + entrada * n
    return Ejercicio(
        enunciado=f"Un aula de {n} estudiantes visitará {lugar}. El bus cuesta {soles(bus)} en total y la entrada, {soles(entrada)} por estudiante. El aula ya tiene ahorrados {soles(ahorro)}. Si el resto se reparte por igual, ¿cuánto debe aportar cada estudiante?",
        respuesta=aporte,
        verifica=lambda v: suma_repetida(n, v) + ahorro == bus + suma_repetida(n, Fraction(entrada)),
        procedimiento=[
            f"Entradas: {n} × {entrada} = {soles(entrada * n)}. Costo total: {bus} + {entrada * n} = {soles(costo)}.",
            f"Falta reunir: {num(costo)} − {ahorro} = {soles(costo - ahorro)}.",
            f"Aporte: {num(costo - ahorro)} ÷ {n} = {soles(aporte)}.",
        ],
        explicacion="Se reúne el costo total, se descuenta lo ahorrado y solo entonces se reparte entre todos.",
        pistas=["El bus se paga una sola vez; la entrada, por cada estudiante.", "Resta lo ahorrado antes de dividir."],
        tipo_error="procedimiento", unidad="soles",
        errores=sin(aporte, {Fraction(costo, n): "procedimiento", Fraction(bus - ahorro, n): "interpretacion"}),
    )


@plantilla("C1.4", 3)
def ventas_para_recuperar(r):
    producto, uno, varios, cuantos = r.choice([
        ("un vaso de chicha morada", "vaso", "vasos", "Cuántos"), ("una porción de mazamorra", "porción", "porciones", "Cuántas"), ("un pan con palta", "pan", "panes", "Cuántos"),
    ])
    margen, costo = Fraction(r.choice(["1.50", "2", "3"])), Fraction(r.choice(["1", "1.50", "2"]))
    venta = costo + margen
    fijo = r.choice([x for x in range(40, 125, 5) if (x / margen).denominator != 1])
    valor = ceil(fijo / margen)
    return Ejercicio(
        enunciado=f"Para una feria, un aula pagó {soles(fijo)} por el alquiler de un puesto. Preparar {producto} cuesta {soles(costo)} y cada {uno} se vende a {soles(venta)}. ¿{cuantos} {varios} se deben vender, como mínimo, para recuperar el alquiler?",
        respuesta=valor,
        verifica=lambda v: v.denominator == 1 and v * venta - v * costo >= fijo > (v - 1) * venta - (v - 1) * costo,
        procedimiento=[
            f"Por cada venta quedan {cifra(venta)} − {cifra(costo)} = {soles(margen)}.",
            f"Divide: {fijo} ÷ {cifra(margen)} = {fijo * 2 // int(margen * 2)} con residuo, así que no es un número entero.",
            f"Con {valor - 1} ventas se reúnen {soles((valor - 1) * margen)}, que no alcanzan. Con {valor} se reúnen {soles(valor * margen)}.",
        ],
        explicacion="Primero se halla cuánto queda por cada venta. Como no se puede vender una parte, se redondea hacia arriba.",
        pistas=["¿Cuánto dinero queda por cada venta después de pagar su preparación?", "Comprueba si con una venta menos también alcanza."],
        tipo_error="interpretacion", unidad=varios,
        errores=sin(valor, {int(fijo / margen): "interpretacion", ceil(fijo / venta): "procedimiento"}),
    )


@plantilla("C1.4", 2, examen=True)
def examen_boleta_borrosa(r):
    items = r.sample([("Galletas", "1.20"), ("Yogur", "3.50"), ("Fruta", "2"), ("Agua", "1.50"), ("Sándwich", "4.50"), ("Jugo", "3")], 3)
    cant = [r.randint(2, 6) for _ in items]
    precios = [Fraction(p) for _, p in items]
    total = sum(c * p for c, p in zip(cant, precios))
    otros = total - cant[2] * precios[2]
    filas = [[x, str(c), "?" if i == 2 else soles(p)] for i, ((x, _), c, p) in enumerate(zip(items, cant, precios))]
    return Ejercicio(
        enunciado=f"En una boleta del quiosco se borró el precio unitario de «{items[2][0].lower()}». El total pagado fue {soles(total)}. ¿Cuál era ese precio unitario?",
        visual={"tipo": "tabla", "titulo": "Boleta del quiosco", "columnas": ["Producto", "Cantidad", "Precio unitario"], "filas": filas},
        respuesta=precios[2],
        verifica=lambda v: suma_repetida(cant[0], precios[0]) + suma_repetida(cant[1], precios[1]) + suma_repetida(cant[2], v) == total,
        procedimiento=[
            f"Pago de los otros productos: {cant[0]} × {cifra(precios[0])} + {cant[1]} × {cifra(precios[1])} = {soles(otros)}.",
            f"Queda para «{items[2][0].lower()}»: {cifra(total)} − {cifra(otros)} = {soles(total - otros)}.",
            f"Precio unitario: {cifra(total - otros)} ÷ {cant[2]} = {soles(precios[2])}.",
        ],
        explicacion="Se trabaja hacia atrás: se resta lo conocido del total y se divide entre la cantidad comprada.",
        pistas=["Calcula cuánto se pagó por los productos con precio visible.", "Lo que falta corresponde a varias unidades."],
        tipo="tabla", tipo_error="procedimiento", unidad="soles",
        errores=sin(precios[2], {total - otros: "procedimiento", total - precios[0] - precios[1]: "procedimiento"}),
    )


@plantilla("C1.4", 2, examen=True)
def examen_dias_de_agua(r):
    while True:
        total, riego, limpieza = r.choice([900, 1000, 1200, 1500, 1800]), r.choice([65, 70, 85, 90, 110]), r.choice([25, 30, 35, 40])
        diario = riego + limpieza
        dias = total // diario
        valores = {dias, dias + 1, total // riego, total // (riego - limpieza)}
        if total % diario and len(valores) == 4:
            break
    lugar = r.choice(["Un colegio", "Un albergue", "Una posta médica"])
    return Ejercicio(
        enunciado=f"{lugar} tiene un tanque con {num(total)} litros de agua. Cada día usa {riego} litros para el riego y {limpieza} litros para la limpieza. Si no se vuelve a llenar, ¿para cuántos días completos alcanza el agua?",
        respuesta=Opcion(f"{dias} días", dias),
        verifica=lambda v: suma_repetida(v, diario) <= total < suma_repetida(v + 1, diario),
        distractores=[
            Opcion(f"{dias + 1} días", dias + 1, "interpretacion"),
            Opcion(f"{total // riego} días", total // riego, "procedimiento"),
            Opcion(f"{total // (riego - limpieza)} días", total // (riego - limpieza), "procedimiento"),
        ],
        procedimiento=[
            f"Consumo diario: {riego} + {limpieza} = {diario} litros.",
            f"Divide: {num(total)} ÷ {diario} = {dias} con residuo {total % diario}.",
            f"El residuo ({cuenta(total % diario, 'litro', 'litros')}) no alcanza para otro día completo: son {dias} días.",
        ],
        explicacion="El agua se gasta en las dos actividades a la vez. Se suman los consumos, se divide y se cuentan solo los días completos.",
        pistas=["Reúne primero todo el consumo de un día.", "¿Qué indica el residuo de la división?"],
        tipo="opcion", tipo_error="interpretacion",
    )


# ---------------------------------------------------------------- C1.5


@plantilla("C1.5", 1)
def razon_en_bolsa(r):
    a, b = r.choice([(2, 3), (3, 2), (2, 5), (5, 2), (3, 4), (4, 3), (3, 5), (5, 3), (4, 5), (5, 4), (2, 7), (7, 2), (3, 7), (7, 3), (5, 6), (4, 7), (5, 7)])
    x, y = r.sample(["roja", "azul", "verde", "amarilla", "morada"], 2)
    xs, ys = (f"{c}es" if c == "azul" else f"{c}s" for c in (x, y))
    return Ejercicio(
        enunciado=f"Observa la urna. ¿Cuál es la razón entre la cantidad de bolas {xs} y la cantidad de bolas {ys}?",
        visual={"tipo": "urna", "bolas": {x: a, y: b}, "alt": f"Urna con {a} bolas {xs} y {b} bolas {ys}."},
        respuesta=Opcion(fr(a, b), Fraction(a, b)),
        verifica=lambda v: v * b == a,
        distractores=[
            Opcion(fr(b, a), Fraction(b, a), "interpretacion"),
            Opcion(fr(a, a + b), Fraction(a, a + b), "conceptual"),
            Opcion(fr(b, a + b), Fraction(b, a + b), "conceptual"),
        ],
        procedimiento=[
            f"Cuenta las bolas: {a} {xs} y {b} {ys}.",
            f"La razón respeta el orden en que se nombran las cantidades: {xs} sobre {ys}.",
            f"La razón es {fr(a, b)}: por cada {a} bolas {xs} hay {b} {ys}.",
        ],
        explicacion="Una razón compara dos cantidades mediante una división. Aquí se comparan dos partes entre sí, no una parte con el total.",
        pistas=["Fíjate en qué cantidad se nombra primero.", "¿Se compara con el otro color o con el total de bolas?"],
        tipo="grafico", tipo_error="conceptual",
    )


@plantilla("C1.5", 1)
def mezcla_proporcional(r):
    a, b = r.choice([(2, 3), (2, 5), (2, 7), (3, 5), (3, 4), (3, 7), (4, 5), (3, 8)])
    k = r.randint(2, 6)
    uno, otro, medida = r.choice([
        ("jugo de limón", "agua", "vasos"), ("jugo de maracuyá", "agua", "vasos"), ("cemento", "arena", "baldes"), ("abono", "tierra", "baldes"),
    ])
    valor = b * k
    return Ejercicio(
        enunciado=f"Una mezcla lleva {a} {medida} de {uno} por cada {b} {medida} de {otro}. Si se usan {a * k} {medida} de {uno}, ¿cuántos {medida} de {otro} se necesitan?",
        respuesta=valor,
        verifica=lambda v: v * a == a * k * b,
        procedimiento=[
            f"La razón de {uno} a {otro} es {fr(a, b)}.",
            f"De {a} a {a * k} se multiplicó por {k}.",
            f"Multiplica también la otra cantidad por {k}: {b} × {k} = {valor}.",
        ],
        explicacion="Para mantener la razón, las dos cantidades se multiplican por el mismo número. Sumar lo mismo a ambas cambia la mezcla.",
        pistas=[f"¿Por qué número se multiplicó {a} para obtener {a * k}?", "Haz lo mismo con la otra cantidad."],
        tipo_error="conceptual", unidad=medida,
        errores=sin(valor, {a * k + b - a: "conceptual", a * k + b: "conceptual"}),
    )


@plantilla("C1.5", 2)
def parte_segun_razon(r):
    a, b = r.choice([(2, 3), (3, 2), (3, 4), (4, 3), (3, 5), (5, 3), (2, 5), (5, 4), (4, 5), (5, 7)])
    total = (a + b) * r.randint(3, 8)
    x, y, lugar, articulo = r.choice([
        ("mujeres", "varones", f"En un taller de danza hay {total} estudiantes", "Cuántas"),
        ("gallinas", "patos", f"En un corral hay {total} aves entre gallinas y patos", "Cuántas"),
        ("sillas", "mesas", f"En un depósito hay {total} muebles entre sillas y mesas", "Cuántas"),
    ])
    valor = total * a // (a + b)
    errores = {total - valor: "interpretacion", total // (a + b): "procedimiento"}
    if total * a % b == 0:
        errores[total * a // b] = "conceptual"
    return Ejercicio(
        enunciado=f"{lugar}. La razón de {x} a {y} es {fr(a, b)}. ¿{articulo} {x} hay?",
        respuesta=valor,
        verifica=lambda v: v * b == (total - v) * a,
        procedimiento=[
            f"La razón indica {a} partes de {x} y {b} partes de {y}: {a + b} partes en total.",
            f"Cada parte es {total} ÷ {a + b} = {total // (a + b)}.",
            f"{x.capitalize()}: {a} × {total // (a + b)} = {valor}.",
        ],
        explicacion=f"La razón compara una parte con otra parte. Para usar el total hay que sumar las partes de la razón, por eso las {x} son {fr(a, a + b)} del total.",
        pistas=["¿Cuántas partes iguales hay en total?", "Divide el total entre esa cantidad de partes."],
        tipo_error="conceptual", unidad=x,
        errores=sin(valor, errores),
    )


@plantilla("C1.5", 2)
def mejor_razon_de_goles(r):
    while True:
        nombres = r.sample(NOMBRES, 4)
        partidos = dict(zip(nombres, r.sample([4, 5, 6, 8, 10, 12], 4)))
        goles = {x: r.randint(2, partidos[x] + 2) for x in nombres}
        razon = {x: Fraction(goles[x], partidos[x]) for x in nombres}
        mejor, mas_goles = max(nombres, key=razon.get), max(nombres, key=goles.get)
        if len(set(razon.values())) == 4 and len(set(goles.values())) == 4 and mejor != mas_goles:
            break
    otros = [x for x in nombres if x not in (mejor, mas_goles)]
    return Ejercicio(
        enunciado="La tabla muestra los goles anotados y los partidos jugados en un campeonato escolar. ¿Quién tiene la mayor razón de goles por partido?",
        visual={"tipo": "tabla", "titulo": "Campeonato escolar", "columnas": ["Estudiante", "Goles", "Partidos"],
                "filas": [[x, str(goles[x]), str(partidos[x])] for x in nombres]},
        respuesta=Opcion(mejor, mejor),
        verifica=lambda v: all(goles[v] * partidos[x] > goles[x] * partidos[v] for x in nombres if x != v),
        distractores=[Opcion(mas_goles, mas_goles, "interpretacion"), *(Opcion(x, x, "calculo") for x in otros)],
        procedimiento=[
            "Divide los goles entre los partidos de cada estudiante.",
            *(f"{x}: {fr(goles[x], partidos[x])} {'=' if not es_periodica(razon[x]) else '≈'} {num(razon[x], None if not es_periodica(razon[x]) else 2)}." for x in nombres),
            f"La mayor razón es la de {mejor}.",
        ],
        explicacion="La razón de goles por partido compara las dos cantidades. Anotar más goles en total no implica un mejor rendimiento por partido.",
        pistas=["Escribe la fracción goles sobre partidos de cada estudiante.", "Convierte las fracciones en decimales para compararlas."],
        tipo="tabla", tipo_error="interpretacion",
    )


@plantilla("C1.5", 2)
def significado_de_razon(r):
    a, c = r.choice([(2, 5), (3, 5), (3, 8), (5, 8), (2, 7), (3, 7), (4, 7), (5, 7), (4, 9), (5, 9), (2, 9), (7, 9), (3, 10), (7, 10)])
    b = c - a
    grupo, si, no = r.choice([
        ("estudiantes de un aula", "van al colegio en mototaxi", "no van en mototaxi"),
        ("puestos de un mercado", "venden verduras", "no venden verduras"),
        ("jugadores de un club", "practican por la tarde", "no practican por la tarde"),
    ])
    quien = {"estudiantes de un aula": "estudiantes", "puestos de un mercado": "puestos", "jugadores de un club": "jugadores"}[grupo]
    return Ejercicio(
        enunciado=f"La razón entre los {grupo} que {si} y el total es {fr(a, c)}. ¿Qué afirmación es correcta?",
        respuesta=Opcion(f"Por cada {a} {quien} que {si}, hay {b} que {no}.", (a, b)),
        verifica=lambda v: v[0] * c == (v[0] + v[1]) * a,
        distractores=[
            Opcion(f"Por cada {a} {quien} que {si}, hay {c} que {no}.", (a, c), "conceptual"),
            Opcion(f"Por cada {b} {quien} que {si}, hay {a} que {no}.", (b, a), "interpretacion"),
            Opcion(f"De cada {a + c} {quien}, {a} {si}.", (a, c), "conceptual"),
        ],
        procedimiento=[
            f"{fr(a, c)} compara una parte con el total: de cada {c} {quien}, {a} {si}.",
            f"Los demás son {c} − {a} = {b}.",
            f"Entonces, por cada {a} que {si}, hay {b} que {no}.",
        ],
        explicacion="Antes de interpretar una razón hay que saber si compara una parte con el total o una parte con otra parte.",
        pistas=["¿Con qué se compara en esta razón: con el total o con el resto?", f"Imagina un grupo de {c} {quien}."],
        tipo="opcion", tipo_error="conceptual",
    )


@plantilla("C1.5", 3)
def razon_que_cambia(r):
    while True:
        a, b = r.choice([(1, 2), (2, 3), (1, 3), (3, 4), (2, 5), (3, 5)])
        p, q = r.choice([(1, 1), (3, 4), (5, 6), (4, 5), (3, 2), (4, 3), (5, 4), (7, 8)])
        fijos = b * r.randint(4, 10)
        inicio = fijos * a // b
        if fijos % q == 0 and fijos * p // q - inicio >= 2:
            break
    fin = fijos * p // q
    valor = fin - inicio
    x, y, lugar = r.choice([("varones", "mujeres", "un taller de teatro"), ("patos", "gansos", "una laguna"), ("arqueros", "delanteros", "una academia de fútbol")])
    return Ejercicio(
        enunciado=f"En {lugar}, la razón de {x} a {y} es {fr(a, b)} y hay {fijos} {y}. Luego llegan más {x} y la razón pasa a ser {fr(p, q)}. ¿Cuántos {x} llegaron?",
        respuesta=valor,
        verifica=lambda v: (v + Fraction(fijos * a, b)) * q == fijos * p,
        procedimiento=[
            f"Al inicio: $\\frac{{{a}}}{{{b}}} \\times {fijos} = {inicio}$ {x}.",
            f"Al final, la cantidad de {y} no cambia: $\\frac{{{p}}}{{{q}}} \\times {fijos} = {fin}$ {x}.",
            f"Llegaron {fin} − {inicio} = {valor} {x}.",
        ],
        explicacion="Cuando solo cambia una de las cantidades, la otra sirve de referencia para calcular el antes y el después.",
        pistas=[f"¿Cuántos {x} había al inicio?", f"La cantidad de {y} se mantiene igual."],
        tipo_error="procedimiento", unidad=x,
        errores=sin(valor, {fin: "interpretacion", inicio: "interpretacion"}),
    )


@plantilla("C1.5", 3)
def reparto_segun_aporte(r):
    partes = r.choice([(1, 2, 3), (2, 3, 5), (1, 3, 4), (2, 3, 4), (1, 2, 5), (3, 4, 5), (2, 5, 7), (3, 5, 7)])
    k = r.choice([40, 50, 60, 80, 90, 100])
    total = sum(partes) * k
    tres = r.sample(NOMBRES, 3)
    valor = (partes[2] - partes[0]) * k
    return Ejercicio(
        enunciado=f"{tres[0]}, {tres[1]} y {tres[2]} pusieron un negocio de jugos y aportaron dinero en la razón {partes[0]} : {partes[1]} : {partes[2]}, en ese orden. Reparten {soles(total)} de utilidad en la misma razón. ¿Cuántos soles más que {tres[0]} recibe {tres[2]}?",
        respuesta=valor,
        verifica=lambda v: v * sum(partes) == total * (partes[2] - partes[0]),
        procedimiento=[
            f"Total de partes: {partes[0]} + {partes[1]} + {partes[2]} = {sum(partes)}. Cada parte vale {num(total)} ÷ {sum(partes)} = {soles(k)}.",
            f"{tres[0]} recibe {partes[0]} × {k} = {soles(partes[0] * k)} y {tres[2]} recibe {partes[2]} × {k} = {soles(partes[2] * k)}.",
            f"Diferencia: {num(partes[2] * k)} − {num(partes[0] * k)} = {soles(valor)}.",
        ],
        explicacion="En un reparto proporcional, el total se divide en tantas partes iguales como suma la razón y cada persona recibe las partes que le corresponden.",
        pistas=["Suma los números de la razón para saber cuántas partes hay.", "Halla cuánto vale una parte."],
        tipo_error="procedimiento", unidad="soles",
        errores=sin(valor, {partes[2] * k: "interpretacion", k: "procedimiento", Fraction(total, 3): "conceptual"}),
    )


@plantilla("C1.5", 3)
def distancia_en_mapa(r):
    escala, cm = r.choice([25000, 50000, 200000, 250000, 500000]), r.randint(3, 12)
    valor = Fraction(escala * cm, 100000)
    lugares = r.choice(["dos pueblos", "una escuela y una laguna", "dos estaciones de bus", "una plaza y un mirador"])
    return Ejercicio(
        enunciado=f"En un mapa de escala 1 : {num(escala)}, la distancia en línea recta entre {lugares} es {cm} cm. ¿Cuál es la distancia real en kilómetros?",
        respuesta=valor,
        verifica=lambda v: v * 1000 * 100 / escala == cm,
        procedimiento=[
            f"La escala indica que 1 cm del mapa representa {num(escala)} cm reales.",
            f"Distancia real: {cm} × {num(escala)} = {num(cm * escala)} cm.",
            f"Como 1 km = 100 000 cm, son {num(cm * escala)} ÷ 100 000 = {num(valor)} km.",
        ],
        explicacion="La escala es una razón entre la medida en el mapa y la medida real, ambas en la misma unidad. Al final se convierte a la unidad pedida.",
        pistas=["Calcula primero la distancia real en centímetros.", "Un kilómetro tiene 1 000 metros y cada metro, 100 centímetros."],
        tipo_error="calculo", unidad="km",
        errores=sin(valor, {valor * 10: "calculo", valor / 10: "calculo", valor * 100: "calculo"}),
    )


@plantilla("C1.5", 2, examen=True)
def examen_fraccion_de_mezcla(r):
    a, b = r.choice([(2, 3), (3, 2), (3, 4), (4, 3), (2, 5), (5, 2), (3, 5), (5, 3), (4, 5), (5, 4), (3, 7), (2, 7)])
    uno, otro, mezcla = r.choice([("azul", "amarilla", "verde"), ("roja", "amarilla", "naranja"), ("roja", "azul", "morada")])
    return Ejercicio(
        enunciado=f"Para obtener pintura {mezcla} se mezclan {a} latas de pintura {uno} con {b} latas iguales de pintura {otro}. ¿Qué fracción de la mezcla es pintura {uno}?",
        respuesta=Opcion(fr(a, a + b), Fraction(a, a + b)),
        verifica=lambda v: v * (a + b) == a,
        distractores=[
            Opcion(fr(a, b), Fraction(a, b), "conceptual"),
            Opcion(fr(b, a + b), Fraction(b, a + b), "interpretacion"),
            Opcion(fr(b, a), Fraction(b, a), "interpretacion"),
        ],
        procedimiento=[
            f"Total de latas: {a} + {b} = {a + b}.",
            f"Latas de pintura {uno}: {a}.",
            f"La fracción de la mezcla es {fr(a, a + b)}.",
        ],
        explicacion=f"La fracción de la mezcla compara una parte con el total. En cambio, {fr(a, b)} compara una parte con la otra.",
        pistas=["¿Cuántas latas tiene toda la mezcla?", "Compara la parte con el total."],
        tipo="opcion", tipo_error="conceptual",
    )


@plantilla("C1.5", 2, examen=True)
def examen_diferencia_y_razon(r):
    a, b = r.choice([(5, 2), (7, 2), (7, 3), (5, 3), (8, 3), (9, 4), (7, 4), (9, 5)])
    k = r.randint(3, 9)
    dif, valor = (a - b) * k, b * k
    mas, menos, lugar = r.choice([("ovejas", "llamas", "Una comunidad cría ovejas y llamas"), ("novelas", "revistas", "Una biblioteca tiene novelas y revistas"), ("naranjas", "manzanas", "Un puesto tiene naranjas y manzanas")])
    return Ejercicio(
        enunciado=f"{lugar}. La razón de {mas} a {menos} es {fr(a, b)} y hay {dif} {mas} más que {menos}. ¿Cuántas {menos} hay?",
        respuesta=valor,
        verifica=lambda v: (v + dif) * b == v * a,
        procedimiento=[
            f"La razón indica {a} partes de {mas} y {b} partes de {menos}. La diferencia es de {a - b} partes.",
            f"Cada parte vale {dif} ÷ {a - b} = {k}.",
            f"{menos.capitalize()}: {b} × {k} = {valor}.",
        ],
        explicacion="La diferencia entre las cantidades corresponde a la diferencia entre las partes de la razón.",
        pistas=["¿Cuántas partes más tiene una cantidad que la otra?", "Halla cuánto vale una parte."],
        tipo_error="procedimiento", unidad=menos,
        errores=sin(valor, {a * k: "interpretacion", k: "procedimiento"}),
    )
