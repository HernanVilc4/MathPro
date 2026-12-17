"""Unidades y lecciones de la competencia 1."""

UNIDADES = [
    {
        "desempeno": "C1.1",
        "titulo": "Fracciones y porcentajes: dos formas de decir lo mismo",
        "objetivo": "Al terminar podrás representar una parte de un todo como fracción, decimal o porcentaje, y calcular porcentajes de una cantidad.",
        "previos": ["Dividir números naturales", "Simplificar fracciones", "Multiplicar y dividir entre 10 y 100"],
        "leccion": {
            "titulo": "De la fracción al porcentaje y de regreso",
            "explicacion": r"""Una **fracción** expresa una parte de un entero que se dividió en partes **iguales**. En $\frac{3}{4}$, el denominador 4 dice en cuántas partes se dividió el entero y el numerador 3 dice cuántas partes se consideran.

Un **porcentaje** es una fracción especial: su denominador siempre es 100. Decir 75 % es decir 75 de cada 100, es decir, $\frac{75}{100}$.

**De fracción a porcentaje.** Divide el numerador entre el denominador y multiplica por 100:

- $\frac{3}{4}$: 3 ÷ 4 = 0.75 y 0.75 × 100 = 75 %.
- $\frac{1}{8}$: 1 ÷ 8 = 0.125 y 0.125 × 100 = 12.5 %.

**De porcentaje a fracción.** Escribe el porcentaje sobre 100 y simplifica: 40 % = $\frac{40}{100} = \frac{2}{5}$.

**Porcentaje de una cantidad.** Multiplica la cantidad por el porcentaje y divide entre 100. El 35 % de 240 es 240 × 35 ÷ 100 = 84.

También puedes calcular mentalmente usando el 10 %. El 10 % de 240 es 24. Entonces el 30 % es 72 y el 5 % es 12. Al sumarlos obtienes el 35 %: 84.

**Cuidado con el total.** Un porcentaje siempre se toma de algo. Si gastas el 50 % de tus ahorros y después el 50 % **de lo que queda**, no gastaste todo: el segundo porcentaje se calcula sobre una cantidad menor. Antes de operar pregúntate: ¿cuál es el 100 %?""",
            "cotidianos": """- En el mercado, una casera cuenta que 3 de cada 4 clientes pagan con billetera digital: son el 75 %.
- En tu colegio, si 12 de 30 estudiantes juegan vóley, juega el 40 % del aula.
- En la chacra, si se sembró el 60 % de un terreno de 500 metros cuadrados, hay 300 metros cuadrados sembrados.""",
            "visuales": [
                {"titulo": "Tres cuartos en una barra", "visual": {"tipo": "fraccion", "num": 3, "den": 4, "forma": "barra", "alt": "Barra dividida en 4 partes iguales con 3 pintadas."},
                 "texto": "La barra completa es el 100 %. Cada una de las 4 partes representa el 25 %. Las 3 partes pintadas representan el 75 %."},
                {"titulo": "Siete veinteavos en una cuadrícula", "visual": {"tipo": "fraccion", "num": 7, "den": 20, "forma": "cuadricula", "alt": "Cuadrícula de 20 cuadros iguales con 7 pintados."},
                 "texto": "Si cada cuadro se dividiera en 5, habría 100 cuadritos y 35 estarían pintados. Por eso 7 de 20 equivale al 35 %."},
            ],
            "simulador": "fracciones",
            "ejemplos": [
                {"enunciado": "En un bus viajan 40 pasajeros y 14 son escolares. ¿Qué porcentaje de los pasajeros es escolar?",
                 "pasos": [r"Escribe la parte sobre el total: $\frac{14}{40}$.", "Divide: 14 ÷ 40 = 0.35.", "Multiplica por 100: 0.35 × 100 = 35 %."],
                 "respuesta": "El 35 % de los pasajeros es escolar."},
                {"enunciado": "Rosa cosechó 360 kg de papa y vendió el 45 %. ¿Cuántos kilogramos vendió?",
                 "pasos": ["El 10 % de 360 es 36, así que el 40 % es 4 × 36 = 144.", "El 5 % es la mitad del 10 %: 18.", "Suma: 144 + 18 = 162."],
                 "respuesta": "Vendió 162 kg."},
                {"enunciado": r"Andrés gastó $\frac{1}{4}$ de sus ahorros en un libro y luego el 40 % de lo que le quedaba en pasajes. ¿Qué porcentaje de sus ahorros conserva?",
                 "pasos": [r"Después del libro le queda $1 - \frac{1}{4} = \frac{3}{4}$, es decir, el 75 %.", "Gasta el 40 % de ese resto, así que conserva el 60 % de él.", "El 60 % de 75 % es 75 × 60 ÷ 100 = 45 %."],
                 "respuesta": "Conserva el 45 % de sus ahorros."},
            ],
            "resumen": r"""- El denominador cuenta las partes iguales del entero; el numerador, las partes que se consideran.
- Un porcentaje es una fracción con denominador 100.
- Para pasar de fracción a porcentaje, divide y multiplica por 100.
- El porcentaje de una cantidad es cantidad × porcentaje ÷ 100.
- Antes de calcular, identifica cuál es el 100 %.""",
            "repaso": "Mañana calcula mentalmente el 10 %, el 5 % y el 25 % de tres precios que veas en una tienda. En tres días resuelve otra práctica de este tema y revisa los ejercicios que hayas fallado.",
        },
        "alternativa": {
            "titulo": "Cien cuadritos: mira el porcentaje antes de calcularlo",
            "explicacion": r"""Imagina una tableta de chocolate con 100 cuadritos. Un porcentaje te dice cuántos cuadritos tomas. El 1 % es un cuadrito; el 25 %, veinticinco.

Ahora cambia la tableta: tiene solo 5 pedazos grandes. ¿Cuántos cuadritos hay en cada pedazo? Como son 100 entre 5, hay 20. Entonces $\frac{1}{5}$ es el 20 % y $\frac{3}{5}$ son 3 pedazos de 20: el 60 %.

Prueba siempre estas dos preguntas:

- ¿Cuántos cuadritos de los 100 le tocan a cada parte? Divide 100 entre el denominador.
- ¿Cuántas partes tomo? Multiplica por el numerador.

Para $\frac{3}{4}$: 100 ÷ 4 = 25 y 25 × 3 = 75. Son 75 cuadritos: el 75 %.

Si la cantidad no es 100, reparte igual. Para hallar el 30 % de 80 soles, reparte los 80 soles entre los 100 cuadritos: a cada uno le tocan 0.80 soles. Treinta cuadritos valen 30 × 0.80 = 24 soles.""",
            "visuales": [
                {"titulo": "Cinco pedazos, veinte cuadritos en cada uno", "visual": {"tipo": "fraccion", "num": 3, "den": 5, "forma": "barra", "alt": "Barra dividida en 5 partes iguales con 3 pintadas."},
                 "texto": "Cada pedazo vale 20 %. Cuenta de 20 en 20 las partes pintadas: 20, 40, 60."},
            ],
            "ejemplos": [
                {"enunciado": r"Mateo ya leyó $\frac{2}{5}$ de un libro de 150 páginas. ¿Qué porcentaje leyó y cuántas páginas son?",
                 "pasos": ["Reparte 100 entre 5 partes: cada parte vale 20 %.", "Toma 2 partes: 2 × 20 % = 40 %.", "Reparte las 150 páginas entre 5 partes: cada parte tiene 30 páginas.", "Toma 2 partes: 2 × 30 = 60 páginas.", "Comprueba: 150 × 40 ÷ 100 = 60."],
                 "respuesta": "Leyó el 40 % del libro, que son 60 páginas."},
            ],
            "resumen": """- Piensa el entero como 100 cuadritos.
- 100 ÷ denominador indica cuánto vale cada parte.
- Multiplica por el numerador para saber cuánto tomas.""",
        },
    },
    {
        "desempeno": "C1.2",
        "titulo": "Descuentos, aumentos y cambios porcentuales",
        "objetivo": "Al terminar podrás calcular precios finales con descuentos y aumentos, comparar ofertas y reconocer sobre qué cantidad se aplica cada porcentaje.",
        "previos": ["Calcular el porcentaje de una cantidad", "Convertir porcentajes en decimales", "Sumar y restar decimales"],
        "leccion": {
            "titulo": "¿Sobre qué cantidad se calcula el porcentaje?",
            "explicacion": r"""Los porcentajes sirven para describir cambios: un precio baja 20 %, una población aumenta 5 %, un producto se vende «más IGV». La clave es saber **cuál es el 100 %**, es decir, la cantidad inicial.

**Descuento.** Una mochila de S/ 80 tiene 25 % de descuento. El descuento es 80 × 25 ÷ 100 = S/ 20 y se paga 80 − 20 = S/ 60. Hay un camino más corto: si te descuentan el 25 %, pagas el 75 %. Entonces 80 × 0.75 = 60.

**Aumento.** Si un pasaje de S/ 40 sube 10 %, ahora cuesta el 110 %: 40 × 1.10 = S/ 44.

**Hallar el porcentaje de cambio.** Compara el cambio con la cantidad **inicial**. Si un precio pasó de S/ 50 a S/ 60, subió S/ 10. Como $\frac{10}{50} = 0.2$, subió 20 %.

**Cambios sucesivos.** Un descuento de 20 % y luego otro de 10 % no suman 30 %. Con un precio de S/ 100: el primero lo deja en S/ 80 y el segundo quita el 10 % de 80, que es S/ 8. Se paga S/ 72, así que el descuento único es 28 %.

**Volver al precio original.** Si pagaste S/ 90 después de un descuento de 25 %, esos S/ 90 son el 75 % del precio. El precio original es 90 ÷ 0.75 = S/ 120. Sumar el 25 % a 90 da S/ 112.50, que es incorrecto, porque el 25 % se calculó sobre 120 y no sobre 90.""",
            "cotidianos": """- Una tienda anuncia «50 % + 20 % adicional»: se paga el 40 % del precio, no el 30 %.
- Un recibo muestra el precio sin impuesto y el IGV del 18 % por separado.
- El kilo de limón sube 40 % en un mes y baja 40 % al siguiente: no vuelve al precio inicial.""",
            "visuales": [
                {"titulo": "Pagar el 75 %", "visual": {"tipo": "fraccion", "num": 3, "den": 4, "forma": "barra", "alt": "Barra dividida en 4 partes iguales con 3 pintadas."},
                 "texto": "Con un descuento de 25 % se quita una de las cuatro partes. Lo pintado es lo que se paga: el 75 % del precio."},
                {"titulo": "Dos descuentos seguidos sobre S/ 100", "visual": {"tipo": "barras", "titulo": "Precio después de cada descuento", "x": ["Inicial", "Después de 20 %", "Después de 10 % más"], "series": [{"nombre": "Precio", "valores": [100, 80, 72]}], "ejeX": "Momento", "ejeY": "Soles", "alt": "Barras con los precios 100, 80 y 72 soles."},
                 "texto": "La segunda bajada es más pequeña: el 10 % se toma de 80 y no de 100."},
            ],
            "simulador": "descuentos",
            "ejemplos": [
                {"enunciado": "Una casaca de S/ 140 tiene 15 % de descuento. ¿Cuánto se paga?",
                 "pasos": ["Si se descuenta el 15 %, se paga el 85 %.", "Escribe 85 % como decimal: 0.85.", "Multiplica: 140 × 0.85 = 119."],
                 "respuesta": "Se paga S/ 119."},
                {"enunciado": "Un taller tenía 40 inscritos y ahora tiene 50. ¿En qué porcentaje aumentó?",
                 "pasos": ["Aumento: 50 − 40 = 10 inscritos.", r"Compara con la cantidad inicial: $\frac{10}{40} = 0.25$.", "Multiplica por 100: 25 %."],
                 "respuesta": "Aumentó 25 %."},
                {"enunciado": "Yadira pagó S/ 96 por unas zapatillas con 20 % de descuento. ¿Cuánto costaban antes?",
                 "pasos": ["Con 20 % de descuento se paga el 80 % del precio original.", "Si 96 es el 80 %, el 10 % es 96 ÷ 8 = 12.", "El 100 % es 12 × 10 = 120.", "Comprueba: el 20 % de 120 es 24 y 120 − 24 = 96."],
                 "respuesta": "Costaban S/ 120."},
            ],
            "resumen": """- El 100 % es siempre la cantidad inicial.
- Descontar p % equivale a pagar (100 − p) %.
- El porcentaje de cambio se calcula dividiendo el cambio entre la cantidad inicial.
- Los descuentos sucesivos no se suman: el segundo se aplica a un precio menor.
- Para volver al precio original se divide entre el porcentaje que se pagó.""",
            "repaso": "Busca dos ofertas en una tienda o un volante y calcula el precio final de cada una. Repasa este tema en tres días, con atención especial a los descuentos sucesivos.",
        },
        "alternativa": {
            "titulo": "El truco de los 100 soles",
            "explicacion": r"""Cuando un problema de porcentajes te confunda, imagina que el precio inicial es de **100 soles**. Así cada porcentaje se convierte en soles de inmediato.

Un descuento de 30 % sobre 100 soles quita 30 soles. Quedan 70. Si después aplican otro 20 %, ya no partes de 100, sino de 70. El 20 % de 70 es 14. Quedan 56 soles. En total se descontaron 44 soles de 100: el 44 %.

Haz una tabla con tres columnas: precio antes, cambio y precio después. Cada fila empieza con el «precio después» de la fila anterior. Esa tabla evita el error más común, que es calcular todos los porcentajes sobre el precio inicial.

El truco también sirve para comparar. ¿Es lo mismo subir 10 % y bajar 10 %? De 100 pasas a 110. El 10 % de 110 es 11. Terminas en 99, un poco menos que al inicio.

Cuando ya entiendas qué pasa con 100 soles, repite los mismos pasos con el precio real.""",
            "visuales": [
                {"titulo": "Una fila por cada cambio", "visual": {"tipo": "tabla", "titulo": "Descuentos de 30 % y 20 %", "columnas": ["Precio antes", "Cambio", "Precio después"], "filas": [["S/ 100", "− S/ 30", "S/ 70"], ["S/ 70", "− S/ 14", "S/ 56"]]},
                 "texto": "La segunda fila comienza en S/ 70. Por eso el 20 % es S/ 14 y no S/ 20."},
            ],
            "ejemplos": [
                {"enunciado": "Una tienda ofrece 40 % de descuento y 10 % adicional sobre el precio rebajado. ¿Cuánto se paga por un polo de S/ 50?",
                 "pasos": ["Empieza con 100 soles: el 40 % es 40 y quedan 60 soles.", "El 10 % adicional se toma de 60: son 6 soles y quedan 54.", "Entonces se paga el 54 % del precio.", "Aplica al precio real: 50 × 54 ÷ 100 = 27.", "Comprueba por pasos: 50 − 20 = 30 y 30 − 3 = 27."],
                 "respuesta": "Se pagan S/ 27."},
            ],
            "resumen": """- Supón un precio de 100 soles para ver el efecto de cada porcentaje.
- Escribe una fila por cada cambio.
- Cada nuevo porcentaje se calcula sobre el último precio.""",
        },
    },
    {
        "desempeno": "C1.3",
        "titulo": "Números racionales y su expresión decimal",
        "objetivo": "Al terminar podrás convertir fracciones en decimales y decimales en fracciones, y comprobar si una afirmación sobre números racionales es verdadera.",
        "previos": ["Dividir números naturales con decimales", "Reconocer décimos, centésimos y milésimos", "Simplificar fracciones"],
        "leccion": {
            "titulo": "¿Es verdad lo que dice este decimal?",
            "explicacion": r"""Un número **racional** se puede escribir como fracción de números enteros. Su expresión decimal se obtiene dividiendo el numerador entre el denominador.

**Decimal exacto.** La división termina: $\frac{3}{8}$ = 3 ÷ 8 = 0.375.

**Decimal periódico.** La división no termina y sus cifras se repiten: $\frac{5}{6}$ = 0.8333… Se escribe $0.8\overline{3}$.

¿Cómo saberlo sin dividir? Simplifica la fracción y descompón el denominador. Si solo tiene factores 2 y 5, el decimal es exacto. Si aparece otro factor, es periódico. Por eso $\frac{7}{20}$ es exacto (20 = 2 × 2 × 5) y $\frac{4}{15}$ es periódico (15 = 3 × 5).

**De decimal exacto a fracción.** Escribe el número sobre 10, 100 o 1000, según sus cifras decimales, y simplifica: $0.45 = \frac{45}{100} = \frac{9}{20}$.

**De decimal periódico a fracción.** Multiplica para correr un periodo y resta. Si $x = 0.\overline{36}$, entonces $100x = 36.\overline{36}$. Al restar queda $99x = 36$, así que $x = \frac{36}{99} = \frac{4}{11}$.

**Comparar.** Escribe los números con la misma cantidad de cifras decimales. Para comparar 0.7 y 0.65, piensa en 0.70 y 0.65: gana 0.7. Tener más cifras decimales no hace mayor a un número.

**Comprobar una afirmación.** Alguien dice que $\frac{2}{3}$ es igual a 0.66. Multiplica: 0.66 × 3 = 1.98 y no 2. La afirmación es falsa: 0.66 es solo una aproximación.""",
            "cotidianos": """- Una balanza del mercado marca 0.375 kg: son tres octavos de kilo.
- En una carrera, 12.4 s es más tiempo que 12.35 s, aunque 12.35 tenga más cifras.
- Al repartir S/ 10 entre 3 amigos, cada uno recibe S/ 3.33 y sobra un céntimo, porque 10 ÷ 3 no es un decimal exacto.""",
            "visuales": [
                {"titulo": "Décimos y quintos en la recta", "visual": {"tipo": "recta", "min": 0, "max": 1, "divisiones": 10, "puntos": [{"x": 0.6, "etiqueta": "3/5"}, {"x": 0.7, "etiqueta": "0.7"}], "alt": "Recta de 0 a 1 dividida en décimos con 3/5 en 0.6 y otro punto en 0.7."},
                 "texto": "Tres quintos coincide con 0.6. Al ubicar ambos números en la recta, el que está más a la derecha es el mayor."},
                {"titulo": "Exacto o periódico", "visual": {"tipo": "tabla", "titulo": "Denominadores y decimales", "columnas": ["Fracción", "Factores del denominador", "Decimal"], "filas": [["3/8", "2 × 2 × 2", "0.375"], ["7/20", "2 × 2 × 5", "0.35"], ["5/6", "2 × 3", "0.8333…"], ["4/15", "3 × 5", "0.2666…"]]},
                 "texto": "Cuando aparece un factor distinto de 2 y 5, las cifras se repiten sin fin."},
            ],
            "simulador": "conversor",
            "ejemplos": [
                {"enunciado": r"Luis afirma que $\frac{5}{8}$ es igual a 0.58. ¿Tiene razón?",
                 "pasos": ["Divide: 5 ÷ 8 = 0.625.", "Comprueba la afirmación: 0.58 × 8 = 4.64, que no es 5.", "Luis juntó las cifras 5 y 8 en lugar de dividir."],
                 "respuesta": r"No tiene razón: $\frac{5}{8} = 0.625$."},
                {"enunciado": r"Ordena de menor a mayor: 0.8, $\frac{3}{4}$ y 0.72.",
                 "pasos": [r"Convierte la fracción: $\frac{3}{4} = 0.75$.", "Escribe todos con centésimos: 0.80, 0.75 y 0.72.", "Compara: 0.72 < 0.75 < 0.80."],
                 "respuesta": r"0.72 < $\frac{3}{4}$ < 0.8"},
                {"enunciado": r"¿Qué fracción es igual a $0.\overline{27}$?",
                 "pasos": [r"Llama $x = 0.\overline{27}$. El periodo tiene dos cifras, así que multiplica por 100: $100x = 27.\overline{27}$.", "Resta: $100x - x = 27$, es decir, $99x = 27$.", r"Despeja y simplifica: $x = \frac{27}{99} = \frac{3}{11}$."],
                 "respuesta": r"$0.\overline{27} = \frac{3}{11}$"},
            ],
            "resumen": r"""- La expresión decimal de una fracción se obtiene dividiendo.
- Un racional tiene decimal exacto o periódico.
- En una fracción irreducible, los factores 2 y 5 en el denominador dan decimales exactos.
- Para comparar decimales, iguala la cantidad de cifras.
- Para comprobar una afirmación, multiplica el decimal por el denominador.""",
            "repaso": "Repasa en un día la conversión de fracciones con denominador 2, 4, 5 y 8. En siete días practica los decimales periódicos, que suelen olvidarse más rápido.",
        },
        "alternativa": {
            "titulo": "Monedas para entender los decimales",
            "explicacion": r"""Usa dinero para leer decimales. Un sol es la unidad. Una moneda de 10 céntimos es un **décimo** (0.1) y un céntimo es un **centésimo** (0.01).

¿Qué es mayor, 0.7 o 0.65? En dinero, 0.7 son 7 monedas de 10 céntimos: 70 céntimos. En cambio, 0.65 son 65 céntimos. Gana 0.7, aunque tenga menos cifras.

¿Y una fracción? $\frac{3}{4}$ de sol significa repartir un sol entre 4 y tomar 3 partes. Cada parte vale 25 céntimos; tres partes son 75 céntimos: 0.75.

Ahora reparte un sol entre 3 personas. A cada una le tocan 33 céntimos y sobra 1. Si cortaras ese céntimo en 10 pedacitos, a cada una le tocarían 3 y sobraría 1 otra vez. El reparto nunca termina: $\frac{1}{3} = 0.333\ldots$ Por eso 0.33 es casi un tercio, pero no es un tercio exacto.

Cuando dudes de un decimal, tradúcelo a céntimos o comprueba con una multiplicación.""",
            "visuales": [
                {"titulo": "Un sol repartido en décimos", "visual": {"tipo": "recta", "min": 0, "max": 1, "divisiones": 10, "puntos": [{"x": 0.65, "etiqueta": "0.65"}, {"x": 0.7, "etiqueta": "0.7"}], "alt": "Recta de 0 a 1 dividida en décimos con puntos en 0.65 y 0.7."},
                 "texto": "Cada marca vale 10 céntimos. 0.65 queda entre la sexta y la séptima marca, antes de 0.7."},
            ],
            "ejemplos": [
                {"enunciado": r"Killa dice que 0.4 es menor que $\frac{3}{8}$ porque 0.4 tiene una sola cifra. ¿Es verdad?",
                 "pasos": [r"Convierte $\frac{3}{8}$: 3 ÷ 8 = 0.375.", "Iguala las cifras decimales: 0.4 = 0.400.", "Compara los milésimos: 400 y 375.", "Como 400 es mayor que 375, 0.4 es mayor.", "La cantidad de cifras no decide cuál número es mayor."],
                 "respuesta": r"Es falso: 0.4 > $\frac{3}{8}$."},
            ],
            "resumen": """- Un décimo equivale a 10 céntimos y un centésimo, a 1 céntimo.
- Completa con ceros a la derecha antes de comparar.
- Un decimal cortado es una aproximación, no el valor exacto.""",
        },
    },
    {
        "desempeno": "C1.4",
        "titulo": "Operaciones básicas para decidir mejor",
        "objetivo": "Al terminar podrás organizar los datos de una situación, elegir las operaciones necesarias y comprobar si el resultado tiene sentido.",
        "previos": ["Sumar, restar, multiplicar y dividir números naturales", "Operar con decimales en contextos de dinero", "Conocer el orden de las operaciones"],
        "leccion": {
            "titulo": "Datos, relaciones y operaciones",
            "explicacion": r"""Muchos problemas no son difíciles por las cuentas, sino por decidir **qué cuentas hacer**. Sigue cuatro pasos.

**1. Ordena los datos.** Escribe qué conoces y qué te preguntan. Separa lo que se paga una sola vez de lo que se repite.

**2. Relaciona.** Pregúntate qué operación une dos datos:

- Varias cantidades iguales: multiplica. 3 kg a S/ 4.50 cuestan 3 × 4.50 = S/ 13.50.
- Reunir: suma. Comparar o quitar: resta.
- Repartir por igual o saber cuántos grupos hay: divide.

**3. Escribe una expresión.** Si compras 3 kg de papa a S/ 2.50 y 2 kg de tomate a S/ 4, y pagas con S/ 20, el vuelto es 20 − (3 × 2.50 + 2 × 4) = 20 − 15.50 = S/ 4.50. Los paréntesis indican que se resta **todo** el gasto. Sin paréntesis sumarías los tomates en lugar de restarlos.

**4. Interpreta el resultado.** Para llevar 130 paltas en cajas de 12, divide: 130 ÷ 12 = 10 con residuo 10. Las 10 paltas que sobran necesitan otra caja, así que hacen falta 11 cajas. En cambio, si preguntan cuántas cajas se **llenan**, la respuesta es 10.

**Comparar precios.** Cuando los tamaños son distintos, calcula el precio por unidad. Una bolsa de 2 kg a S/ 8.40 cuesta S/ 4.20 por kilo. Una de 5 kg a S/ 22.50 cuesta S/ 4.50 por kilo. Conviene la más pequeña.""",
            "cotidianos": """- En el mercado calculas el total de la compra y revisas el vuelto antes de irte.
- Para un paseo, el bus se paga una sola vez, pero la entrada se paga por cada estudiante.
- En una bodega comparas el precio por kilo o por litro para saber qué presentación conviene.""",
            "visuales": [
                {"titulo": "Una compra ordenada en una tabla", "visual": {"tipo": "tabla", "titulo": "Compra en el mercado", "columnas": ["Producto", "Cantidad", "Precio por kg", "Pago"], "filas": [["Papa", "3 kg", "S/ 2.50", "S/ 7.50"], ["Tomate", "2 kg", "S/ 4", "S/ 8"], ["Total", "", "", "S/ 15.50"]]},
                 "texto": "Cada fila es una multiplicación. La última columna se suma al final."},
                {"titulo": "Precio por kilogramo", "visual": {"tipo": "barras", "titulo": "Precio por kilogramo según la bolsa", "x": ["1 kg", "2 kg", "5 kg"], "series": [{"nombre": "Soles por kg", "valores": [4.8, 4.2, 4.5]}], "ejeX": "Bolsa", "ejeY": "Soles por kg", "alt": "Barras con los precios por kilogramo: 4.80, 4.20 y 4.50 soles."},
                 "texto": "La barra más baja muestra la mejor opción. La bolsa más grande no siempre es la más barata por kilo."},
            ],
            "simulador": "mercado",
            "ejemplos": [
                {"enunciado": "Rosa compra 4 cuadernos de S/ 4.50 y 3 lapiceros de S/ 1.50. Paga con S/ 50. ¿Cuánto recibe de vuelto?",
                 "pasos": ["Cuadernos: 4 × 4.50 = S/ 18.", "Lapiceros: 3 × 1.50 = S/ 4.50.", "Gasto total: 18 + 4.50 = S/ 22.50.", "Vuelto: 50 − 22.50 = S/ 27.50."],
                 "respuesta": "Recibe S/ 27.50 de vuelto."},
                {"enunciado": "Un aula de 25 estudiantes visitará un museo. El bus cuesta S/ 400 y la entrada, S/ 6 por estudiante. Ya tienen ahorrados S/ 150. ¿Cuánto aporta cada estudiante?",
                 "pasos": ["Entradas: 25 × 6 = S/ 150.", "Costo total: 400 + 150 = S/ 550.", "Falta reunir: 550 − 150 = S/ 400.", "Aporte: 400 ÷ 25 = S/ 16."],
                 "respuesta": "Cada estudiante aporta S/ 16."},
                {"enunciado": "Una familia alquila un puesto de feria por S/ 85. Por cada vaso de chicha le quedan S/ 2. ¿Cuántos vasos debe vender, como mínimo, para recuperar el alquiler?",
                 "pasos": ["Divide el alquiler entre lo que queda por vaso: 85 ÷ 2 = 42.5.", "No se puede vender medio vaso. Con 42 vasos reúne S/ 84, que no alcanzan.", "Con 43 vasos reúne S/ 86, que sí alcanzan."],
                 "respuesta": "Debe vender al menos 43 vasos."},
            ],
            "resumen": """- Ordena los datos antes de operar.
- Multiplica cuando una cantidad se repite y divide cuando se reparte.
- Usa paréntesis para restar un gasto completo.
- Decide si redondeas hacia arriba o hacia abajo según la pregunta.
- Para comparar presentaciones distintas, calcula el precio por unidad.""",
            "repaso": "La próxima vez que acompañes una compra, estima el total antes de llegar a pagar. Repasa este tema en siete días con problemas de varios pasos.",
        },
        "alternativa": {
            "titulo": "Cuenta la historia con un diagrama",
            "explicacion": """Si un problema tiene muchos números, no operes todavía: **cuenta la historia** con cajas y flechas.

Imagina que tienes una caja con tu dinero. Cada flecha que entra suma y cada flecha que sale resta. Junto a cada flecha escribe de dónde viene ese dinero. Si algo se repite, escribe cuántas veces: «8 pasajes de S/ 2».

Ejemplo: una combi recibe 8 pasajes de S/ 2 y 5 pasajes de S/ 1. Luego gasta S/ 10 en combustible. Dibuja dos flechas de entrada, una de 16 y otra de 5, y una flecha de salida de 10. Queda 16 + 5 − 10 = 11 soles.

Antes de dar la respuesta, hazte tres preguntas:

- ¿Usé todos los datos que hacían falta?
- ¿El resultado es razonable? Una combi no puede quedarse con más dinero del que recibió.
- ¿La respuesta debe ser un número entero, como cajas, personas o buses?

El dibujo no tiene que ser bonito. Sirve para ver qué ocurre primero, qué se repite y qué se quita.""",
            "visuales": [
                {"titulo": "Entradas y salidas de la combi", "visual": {"tipo": "tabla", "titulo": "Dinero de un recorrido", "columnas": ["Movimiento", "Cálculo", "Soles"], "filas": [["Entra: adultos", "8 × 2", "+ 16"], ["Entra: escolares", "5 × 1", "+ 5"], ["Sale: combustible", "", "− 10"], ["Queda", "16 + 5 − 10", "11"]]},
                 "texto": "Cada fila es una flecha del diagrama. Los signos muestran si el dinero entra o sale."},
            ],
            "ejemplos": [
                {"enunciado": "Se deben trasladar 75 sillas en viajes de 20 sillas cada uno. ¿Cuántos viajes se necesitan?",
                 "pasos": ["Dibuja un viaje por cada grupo de 20: 20, 40, 60.", "Con 3 viajes se llevaron 60 sillas.", "Faltan 75 − 60 = 15 sillas.", "Esas 15 sillas necesitan otro viaje, aunque no se complete.", "Cuenta los viajes: 3 + 1 = 4."],
                 "respuesta": "Se necesitan 4 viajes."},
            ],
            "resumen": """- Dibuja lo que entra y lo que sale.
- Anota cuántas veces se repite cada cantidad.
- Revisa si la respuesta es razonable y si debe ser entera.""",
        },
    },
    {
        "desempeno": "C1.5",
        "titulo": "La fracción como razón",
        "objetivo": "Al terminar podrás comparar dos cantidades mediante una razón, interpretarla y usarla para resolver mezclas, repartos y escalas.",
        "previos": ["Reconocer fracciones equivalentes", "Multiplicar y dividir números naturales", "Simplificar fracciones"],
        "leccion": {
            "titulo": "Por cada tantos de este, tantos de aquel",
            "explicacion": r"""Una **razón** compara dos cantidades mediante una división. Si en una limonada usas 2 vasos de jugo por cada 5 vasos de agua, la razón de jugo a agua es $\frac{2}{5}$, o también 2 : 5. Se lee «2 es a 5».

**El orden importa.** La razón de jugo a agua es $\frac{2}{5}$; la de agua a jugo es $\frac{5}{2}$.

**¿Parte con parte o parte con total?** En esa limonada hay 2 + 5 = 7 vasos. La fracción de jugo en la mezcla es $\frac{2}{7}$ y no $\frac{2}{5}$. Antes de calcular, pregúntate con qué estás comparando.

**Razones equivalentes.** Si multiplicas las dos cantidades por el mismo número, la razón se mantiene: 2 : 5, 4 : 10 y 6 : 15 dan el mismo sabor. Si en cambio **sumas** lo mismo a las dos, el sabor cambia: 4 : 7 no es equivalente a 2 : 5.

**Usar la razón con un total.** En un taller de 28 estudiantes, la razón de mujeres a varones es $\frac{3}{4}$. Hay 3 + 4 = 7 partes y cada parte es 28 ÷ 7 = 4. Entonces hay 3 × 4 = 12 mujeres y 4 × 4 = 16 varones.

**Escalas.** Una escala 1 : 50 000 es una razón: 1 cm del mapa representa 50 000 cm reales, que son 500 m. Entonces 6 cm del mapa representan 3 000 m, es decir, 3 km.

**Comparar razones.** Para saber quién anota más por partido, divide goles entre partidos: 6 goles en 4 partidos son 1.5 por partido; 8 goles en 8 partidos, solo 1.""",
            "cotidianos": """- Para preparar mezcla de construcción se usan 2 baldes de cemento por cada 5 de arena.
- En un mapa turístico, la escala permite calcular cuánto se caminará entre dos lugares.
- Si tres amistades ponen dinero distinto en un negocio, reparten lo obtenido según lo que aportó cada una.""",
            "visuales": [
                {"titulo": "Razón entre dos colores", "visual": {"tipo": "urna", "bolas": {"roja": 3, "azul": 5}, "alt": "Urna con 3 bolas rojas y 5 bolas azules."},
                 "texto": "La razón de rojas a azules es 3 : 5. La fracción de bolas rojas es 3/8, porque hay 8 bolas en total."},
                {"titulo": "La misma mezcla en distintas cantidades", "visual": {"tipo": "tabla", "titulo": "Limonada", "columnas": ["Jugo (vasos)", "Agua (vasos)", "Jugo ÷ agua"], "filas": [["2", "5", "0.4"], ["4", "10", "0.4"], ["6", "15", "0.4"]]},
                 "texto": "Las dos cantidades cambian, pero el cociente es siempre 0.4. Por eso el sabor es el mismo."},
            ],
            "simulador": "razones",
            "ejemplos": [
                {"enunciado": "Una mezcla lleva 3 baldes de abono por cada 8 baldes de tierra. Si se usan 12 baldes de abono, ¿cuántos baldes de tierra se necesitan?",
                 "pasos": ["De 3 a 12 se multiplicó por 4.", "Multiplica la tierra por el mismo número: 8 × 4 = 32.", r"Comprueba: $\frac{12}{32} = \frac{3}{8}$."],
                 "respuesta": "Se necesitan 32 baldes de tierra."},
                {"enunciado": r"En un corral, la razón de gallinas a patos es $\frac{5}{2}$. Hay 42 aves en total. ¿Cuántas gallinas hay?",
                 "pasos": ["Suma las partes: 5 + 2 = 7.", "Cada parte es 42 ÷ 7 = 6 aves.", "Gallinas: 5 × 6 = 30. Patos: 2 × 6 = 12.", "Comprueba: 30 + 12 = 42."],
                 "respuesta": "Hay 30 gallinas."},
                {"enunciado": "En un mapa de escala 1 : 200 000, dos pueblos están separados por 4 cm. ¿Cuál es la distancia real en kilómetros?",
                 "pasos": ["1 cm del mapa representa 200 000 cm reales.", "4 cm representan 4 × 200 000 = 800 000 cm.", "Como 1 km = 100 000 cm, son 800 000 ÷ 100 000 = 8 km."],
                 "respuesta": "La distancia real es 8 km."},
            ],
            "resumen": r"""- Una razón compara dos cantidades con una división y respeta el orden.
- Distingue parte con parte de parte con total.
- Una razón se mantiene al multiplicar o dividir ambas cantidades por el mismo número.
- Para repartir un total, suma las partes y halla cuánto vale cada una.
- Una escala es una razón entre dos longitudes en la misma unidad.""",
            "repaso": "Mañana busca una receta en casa y escribe dos razones entre sus ingredientes. En tres días practica problemas donde se conoce el total, que es donde más se confunden las partes.",
        },
        "alternativa": {
            "titulo": "Arma bolsitas iguales",
            "explicacion": r"""Piensa en una razón como una **bolsita** que se repite. Si la razón de caramelos de limón a caramelos de fresa es 2 : 3, cada bolsita tiene 2 de limón y 3 de fresa.

- Con 1 bolsita hay 2 de limón y 3 de fresa: 5 caramelos.
- Con 2 bolsitas hay 4 de limón y 6 de fresa: 10 caramelos.
- Con 6 bolsitas hay 12 de limón y 18 de fresa: 30 caramelos.

Casi todos los problemas de razones se resuelven con una pregunta: **¿cuántas bolsitas hay?**

Si te dan el total, divide entre lo que contiene una bolsita. Con 40 caramelos hay 40 ÷ 5 = 8 bolsitas: 16 de limón y 24 de fresa.

Si te dan solo una parte, divide entre lo que aporta cada bolsita. Con 14 caramelos de limón hay 14 ÷ 2 = 7 bolsitas, así que hay 21 de fresa.

Nunca sumes caramelos sueltos a un solo lado: la bolsita dejaría de ser igual y la razón cambiaría.""",
            "visuales": [
                {"titulo": "Una bolsita 2 : 3", "visual": {"tipo": "urna", "bolas": {"amarilla": 2, "roja": 3}, "alt": "Grupo de 2 bolas amarillas y 3 bolas rojas."},
                 "texto": "Las amarillas son de limón y las rojas, de fresa. Repite este grupo completo cada vez que necesites más caramelos."},
            ],
            "ejemplos": [
                {"enunciado": r"En un aula, la razón de estudiantes que almuerzan en el colegio a los que almuerzan en casa es $\frac{3}{2}$. Hay 35 estudiantes. ¿Cuántos almuerzan en el colegio?",
                 "pasos": ["Cada grupo tiene 3 que almuerzan en el colegio y 2 que almuerzan en casa.", "Un grupo completo tiene 3 + 2 = 5 estudiantes.", "Cantidad de grupos: 35 ÷ 5 = 7.", "Almuerzan en el colegio: 7 × 3 = 21.", "Comprueba: en casa almuerzan 7 × 2 = 14 y 21 + 14 = 35."],
                 "respuesta": "Almuerzan en el colegio 21 estudiantes."},
            ],
            "resumen": """- Imagina un grupo que se repite completo.
- Halla cuántos grupos hay con el dato que conoces.
- Multiplica los grupos por la cantidad que buscas.""",
        },
    },
]
