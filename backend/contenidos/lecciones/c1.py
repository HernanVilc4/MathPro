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
                 "visual": {"tipo": "fraccion", "num": 14, "den": 40, "forma": "cuadricula", "alt": "Cuadrícula de 40 cuadros iguales, uno por pasajero, con 14 pintados que son los escolares."},
                 "pasos": [
                     "**Entiende el problema.** El total son los 40 pasajeros: ellos son el 100 %. La parte que nos interesa son los 14 escolares. Nos piden decir cuántos escolares habría si los pasajeros fueran 100.",
                     r"**Escribe la parte sobre el total.** $\frac{14}{40}$. Abajo, en el denominador, va el total (40); arriba, en el numerador, va la parte (14). Ojo: si los pones al revés, obtendrías más del 100 %, y una parte no puede ser mayor que su total.",
                     "**Convierte la fracción en decimal.** 14 ÷ 40 = 0.35. La raya de la fracción significa dividir: el número de arriba entre el número de abajo. Sale menos de 1 porque los escolares son menos que el total.",
                     "**Pásalo a porcentaje.** 0.35 × 100 = 35 %. Multiplicamos por 100 porque «por ciento» quiere decir «de cada 100»: de cada 100 pasajeros, 35 serían escolares.",
                     "**Comprueba.** El 10 % de 40 es 4, así que el 30 % es 3 × 4 = 12 y el 5 % es la mitad de 4, o sea, 2. Sumamos: 12 + 2 = 14 escolares, justo los del problema.",
                 ],
                 "respuesta": "El 35 % de los pasajeros es escolar."},
                {"enunciado": "Rosa cosechó 360 kg de papa y vendió el 45 %. ¿Cuántos kilogramos vendió?",
                 "pasos": [
                     "**Entiende el problema.** Toda la cosecha, 360 kg, es el 100 %. Vendió el 45 %, es decir, 45 de cada 100 partes. Buscamos cuántos kilogramos son. Armaremos el 45 % con pedazos fáciles: 40 % más 5 %.",
                     "**Halla el 10 % de la cosecha.** 360 ÷ 10 = 36 kg. Dividimos entre 10 porque el 100 % tiene diez grupos de 10 %. Con este dato podemos formar los demás porcentajes sin cuentas largas.",
                     "**Halla el 40 % de la cosecha.** 4 × 36 = 144 kg. Multiplicamos por 4 porque el 40 % son cuatro veces el 10 %, y cada 10 % vale 36 kg.",
                     "**Halla el 5 % de la cosecha.** 36 ÷ 2 = 18 kg. Dividimos entre 2 porque el 5 % es la mitad del 10 %. Ojo: 5 % no significa 5 kg; significa 5 de cada 100 partes de la cosecha.",
                     "**Junta las dos partes.** 144 + 18 = 162 kg. Sumamos porque el 40 % y el 5 % juntos forman el 45 % que vendió Rosa.",
                     "**Comprueba.** Usa el otro camino, cantidad por porcentaje entre 100: 360 × 45 ÷ 100 = 162. Coincide. Además, 162 kg es un poco menos que 180 kg, la mitad de la cosecha, y 45 % es un poco menos que 50 %.",
                 ],
                 "respuesta": "Rosa vendió 162 kg de papa."},
                {"enunciado": r"Andrés gastó $\frac{1}{4}$ de sus ahorros en un libro. Luego gastó en pasajes el 40 % de lo que le quedaba. ¿Qué porcentaje de sus ahorros conserva?",
                 "visual": {"tipo": "fraccion", "num": 1, "den": 4, "forma": "barra", "alt": "Barra que representa todos los ahorros, dividida en 4 partes iguales, con 1 parte pintada: lo que gastó en el libro."},
                 "pasos": [
                     "**Entiende el problema.** No sabemos cuánto dinero tenía, y no hace falta: todos sus ahorros son el 100 %. Hizo dos gastos seguidos. El primero se toma de todo; el segundo, solo de **lo que quedaba**. Buscamos qué porcentaje conserva al final.",
                     r"**Escribe el primer gasto como porcentaje.** $\frac{1}{4}$ es una de 4 partes iguales. Entonces 100 ÷ 4 = 25, y el libro le costó el 25 % de sus ahorros. Así los dos gastos quedan en porcentaje.",
                     "**Halla lo que quedó después del libro.** 100 − 25 = 75. Le queda el 75 % de sus ahorros. Restamos porque ese dinero ya se gastó.",
                     "**Mira qué parte del resto conserva.** 100 − 40 = 60. Si gasta el 40 % del resto, conserva el 60 % **del resto**. Ojo: no restes 40 directamente de 75, porque ese 40 % no se toma de todos los ahorros.",
                     "**Calcula el 60 % de lo que quedaba.** 75 × 60 ÷ 100 = 45. Tomamos el 60 % de 75, y no de 100, porque 75 % es lo que tenía antes de pagar los pasajes. Conserva el 45 %.",
                     "**Comprueba.** Imagina que tenía S/ 100. El libro cuesta S/ 25 y le quedan S/ 75. En pasajes gasta el 40 % de 75: 75 × 40 ÷ 100 = 30 soles. Le quedan 75 − 30 = 45 soles de los 100: el 45 %.",
                 ],
                 "respuesta": "Andrés conserva el 45 % de sus ahorros."},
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
                 "visual": {"tipo": "fraccion", "num": 2, "den": 5, "forma": "barra", "alt": "Barra que representa el libro, dividida en 5 partes iguales, con las 2 partes leídas pintadas."},
                 "pasos": [
                     r"**Entiende el problema.** $\frac{2}{5}$ quiere decir que el libro se parte en 5 partes iguales y Mateo leyó 2. Nos piden dos cosas: el porcentaje y las páginas. Primero repartiremos 100 cuadritos entre las partes; después, las 150 páginas.",
                     "**Halla cuántos cuadritos tiene cada parte.** 100 ÷ 5 = 20 cuadritos. El libro entero es la tableta de 100 cuadritos, y la repartimos entre 5 porque el denominador dice que hay 5 partes iguales. Cada parte vale el 20 %.",
                     "**Toma las 2 partes leídas.** 2 × 20 = 40 cuadritos. Multiplicamos por 2 porque el numerador dice que leyó 2 partes. Son 40 cuadritos de 100: el 40 %.",
                     "**Reparte las páginas de la misma manera.** 150 ÷ 5 = 30 páginas. Ahora el libro entero son 150 páginas, pero las partes siguen siendo 5. Ojo: 40 % no significa 40 páginas, porque el libro no tiene 100.",
                     "**Cuenta las páginas leídas.** 2 × 30 = 60 páginas. Son las mismas 2 partes de antes, solo que ahora cada una vale 30 páginas en lugar de 20 cuadritos.",
                     "**Comprueba.** Reparte las 150 páginas entre los 100 cuadritos: 150 ÷ 100 = 1.5 páginas para cada uno. Mateo tomó 40 cuadritos: 40 × 1.5 = 60 páginas. Los dos resultados, 40 % y 60 páginas, dicen lo mismo.",
                 ],
                 "respuesta": "Mateo leyó el 40 % del libro, que son 60 páginas."},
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
                 "pasos": [
                     "**Entiende el problema.** El precio inicial, S/ 140, es el 100 %. Un descuento es una parte del precio que **no** se paga. Aquí se quita el 15 % y nos piden el precio final, no el descuento.",
                     "**Halla qué porcentaje se paga.** 100 − 15 = 85. Si del 100 % del precio te quitan el 15 %, pagas el 85 % restante. Así llegarás al precio final con una sola multiplicación.",
                     "**Escribe el 85 % como decimal.** 85 ÷ 100 = 0.85. Dividimos entre 100 porque 85 % quiere decir 85 de cada 100. Con el decimal podemos multiplicar directamente.",
                     "**Calcula el 85 % del precio.** 140 × 0.85 = 119. Multiplicamos el precio inicial porque ese es el 100 %. Ojo: si multiplicas por 0.15 obtienes S/ 21, que es lo que te descuentan, no lo que pagas.",
                     "**Comprueba.** Calcula ahora el descuento. El 10 % de 140 es 14 y el 5 % es la mitad, 7. El descuento es 14 + 7 = 21 soles. Lo restamos del precio: 140 − 21 = 119 soles. Coincide.",
                 ],
                 "respuesta": "Se paga S/ 119 por la casaca."},
                {"enunciado": "Un taller tenía 40 inscritos y ahora tiene 50. ¿En qué porcentaje aumentó?",
                 "visual": {"tipo": "barras", "titulo": "Inscritos en el taller", "x": ["Antes", "Ahora"], "series": [{"nombre": "Inscritos", "valores": [40, 50]}], "ejeX": "Momento", "ejeY": "Inscritos", "alt": "Dos barras: antes había 40 inscritos y ahora hay 50."},
                 "pasos": [
                     "**Entiende el problema.** Antes había 40 inscritos y ahora hay 50. Queremos saber qué porcentaje representa lo que creció. La cantidad **inicial**, 40, es el 100 %, porque el cambio se mide desde donde se empezó.",
                     "**Halla cuántos inscritos aumentaron.** 50 − 40 = 10 inscritos. Restamos para saber cuántos hay de más. Ojo: que aumente en 10 inscritos no significa que aumente 10 %; falta comparar ese 10 con los 40 iniciales.",
                     r"**Compara el aumento con la cantidad inicial.** $\frac{10}{40} = 0.25$. Arriba va el aumento y abajo la cantidad inicial; luego dividimos 10 entre 40. Ojo: no pongas abajo el 50, porque el taller partió de 40.",
                     "**Pásalo a porcentaje.** 0.25 × 100 = 25 %. Multiplicamos por 100 porque un porcentaje cuenta cuántos hay de cada 100. El taller creció 25 por cada 100 inscritos que tenía.",
                     "**Comprueba.** Aumenta el 25 % a los 40 iniciales. El 25 % es la cuarta parte, porque 100 ÷ 25 = 4. Entonces 40 ÷ 4 = 10 inscritos. Y 40 + 10 = 50, justo los inscritos que hay ahora.",
                 ],
                 "respuesta": "La cantidad de inscritos aumentó 25 %."},
                {"enunciado": "Yadira pagó S/ 96 por unas zapatillas con 20 % de descuento. ¿Cuánto costaban antes?",
                 "visual": {"tipo": "fraccion", "num": 8, "den": 10, "forma": "barra", "alt": "Barra que representa el precio original, dividida en 10 partes iguales de 10 %. Las 8 partes pintadas son lo que pagó: 96 soles."},
                 "pasos": [
                     "**Entiende el problema.** Los S/ 96 son el precio **ya rebajado**. Buscamos el precio original, el de antes del descuento: ese es el 100 %. Como hubo una rebaja, la respuesta debe ser mayor que S/ 96.",
                     "**Halla qué porcentaje pagó.** 100 − 20 = 80. Si le descontaron el 20 %, pagó el 80 % del precio original. Entonces S/ 96 y el 80 % son la misma cantidad, dicha de dos formas.",
                     "**Halla el 10 % del precio original.** 96 ÷ 8 = 12 soles. En la barra, cada parte es un 10 % del precio original y las 8 pintadas son el 80 % que pagó; por eso repartimos los 96 soles entre 8. Cada 10 % del precio original vale S/ 12.",
                     "**Completa el precio original.** 10 × 12 = 120 soles. Multiplicamos por 10 porque el precio original completo tiene 10 grupos de 10 %. Es lo mismo que dividir 96 ÷ 0.80 = 120, el camino corto de la lección.",
                     "**Evita el error más común.** No le sumes a 96 su 20 %. Como 96 × 0.20 = 19.20, saldrían 96 + 19.20 = 115.20 soles, y eso es incorrecto: el 20 % se calculó sobre el precio original, que todavía no conocías, y no sobre lo que pagó.",
                     "**Comprueba.** Aplica el descuento a S/ 120. El 20 % es 120 × 20 ÷ 100 = 24 soles. Y 120 − 24 = 96 soles, justo lo que pagó Yadira.",
                 ],
                 "respuesta": "Las zapatillas costaban S/ 120 antes del descuento."},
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
                 "visual": {"tipo": "tabla", "titulo": "Los dos descuentos", "columnas": ["Descuento", "Se calcula sobre"], "filas": [["Primero: 40 %", "el precio inicial"], ["Adicional: 10 %", "el precio ya rebajado"]], "alt": "Tabla: el primer descuento, de 40 %, se calcula sobre el precio inicial; el adicional, de 10 %, sobre el precio ya rebajado."},
                 "pasos": [
                     "**Entiende el problema.** Hay dos descuentos seguidos. El 40 % se toma del precio inicial; el 10 % adicional, del precio **ya rebajado**. Usaremos el truco: primero vemos qué pasa con un precio de 100 soles y después lo llevamos al polo de S/ 50.",
                     "**Aplica el primer descuento a 100 soles.** 100 − 40 = 60 soles. El 40 % de 100 es 40, porque significa 40 de cada 100. Anótalo en una fila: precio antes, 100; cambio, 40; precio después, 60.",
                     "**Aplica el segundo descuento a lo que quedó.** El 10 % de 60 es 60 × 10 ÷ 100 = 6 soles, y quedan 60 − 6 = 54 soles. Esta segunda fila empieza en 60, no en 100, porque la rebaja adicional se aplica al precio rebajado.",
                     "**Lee el resultado como porcentaje.** De 100 soles se pagan 54, así que siempre se paga el 54 % del precio inicial. Ojo: los descuentos no se suman. Aunque 40 + 10 = 50, con un solo descuento de 50 % pagarías 50 de cada 100, y aquí pagas 54.",
                     "**Aplica ese porcentaje al polo.** 50 × 54 ÷ 100 = 27 soles. Ahora el 100 % es el precio real del polo, S/ 50, y calculamos el 54 % de esa cantidad.",
                     "**Comprueba.** Repite las dos filas con el precio real. El 40 % de 50 es 20, y quedan 50 − 20 = 30 soles. El 10 % de 30 es 3, y quedan 30 − 3 = 27 soles. Coincide.",
                 ],
                 "respuesta": "Se pagan S/ 27 por el polo."},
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
                 "visual": {"tipo": "fraccion", "num": 5, "den": 8, "forma": "barra", "alt": "Barra dividida en 8 partes iguales con 5 pintadas."},
                 "pasos": [
                     r"**Entiende el problema.** Luis dice que una fracción y un decimal son el mismo número. Para saberlo, buscaremos el decimal que de verdad corresponde a $\frac{5}{8}$ y lo compararemos con 0.58. La raya de la fracción indica dividir: 5 entre 8.",
                     "**Empieza la división.** 5 enteros no alcanzan para repartir entre 8, así que escribimos 0 y el punto. Cambiamos los 5 enteros por 50 décimos: 50 entre 8 da 6 y sobran 2. Ya tenemos 0.6.",
                     "**Termina la división.** Los 2 décimos que sobran son 20 centésimos: 20 entre 8 da 2 y sobran 4. Esos 4 son 40 milésimos: 40 entre 8 da 5 y no sobra nada. Entonces 5 ÷ 8 = 0.625.",
                     "**Compara con lo que dijo Luis.** Con la misma cantidad de cifras decimales, son 0.625 y 0.580. No son iguales. Ojo: Luis juntó las cifras 5 y 8 detrás del punto, pero la fracción pide dividir, no juntar cifras.",
                     "**Comprueba.** Si divides 5 entre 8, al multiplicar el resultado por 8 debes volver a 5. Con nuestro decimal: 0.625 × 8 = 5. Con el de Luis: 0.58 × 8 = 4.64, que no llega a 5.",
                 ],
                 "respuesta": r"Luis no tiene razón: $\frac{5}{8}$ es igual a 0.625, no a 0.58."},
                {"enunciado": r"Ordena de menor a mayor: 0.8, $\frac{3}{4}$ y 0.72.",
                 "pasos": [
                     "**Entiende el problema.** Hay dos decimales y una fracción, y debemos ponerlos del más pequeño al más grande. Es difícil comparar números escritos de forma distinta, así que primero los escribiremos todos como decimales.",
                     r"**Convierte la fracción en decimal.** $\frac{3}{4}$ significa 3 entre 4: 3 ÷ 4 = 0.75. Dividimos el numerador, que es el número de arriba, entre el denominador, que es el de abajo.",
                     "**Iguala la cantidad de cifras decimales.** Escribimos 0.8 como 0.80. Agregar un cero al final no cambia el número: 8 décimos son 80 centésimos. Ahora los tres tienen dos cifras decimales: 0.80, 0.75 y 0.72.",
                     "**Compara los centésimos.** Los tres tienen 0 enteros, así que miramos 80, 75 y 72 centésimos. El menor es 72, sigue 75 y el mayor es 80. Ojo: 0.8 no es el menor por tener menos cifras.",
                     "**Comprueba.** Mira cuánto le falta a cada uno para llegar a 1. A 0.72 le faltan 0.28; a 0.75, 0.25; y a 0.80, 0.20. Al menor le falta más y al mayor le falta menos: el orden es correcto.",
                 ],
                 "respuesta": r"De menor a mayor, el orden es: 0.72, $\frac{3}{4}$ y 0.8."},
                {"enunciado": r"¿Qué fracción es igual a $0.\overline{27}$?",
                 "pasos": [
                     r"**Entiende el problema.** La raya sobre 27 indica el **periodo**: las cifras que se repiten sin fin. Entonces $0.\overline{27}$ es 0.272727… Como no termina, no podemos escribirlo sobre 100. Usaremos una resta que elimina las cifras repetidas.",
                     r"**Ponle un nombre al número.** Llamamos $x = 0.\overline{27}$. La letra $x$ solo representa el número que queremos escribir como fracción. Así podremos hacer operaciones con él sin escribir sus infinitas cifras.",
                     r"**Corre el punto un periodo completo.** Multiplicamos por 100 y queda $100x = 27.\overline{27}$. Usamos 100 porque el periodo tiene dos cifras y así el punto avanza dos lugares. Ojo: con 10 las cifras repetidas no quedarían alineadas.",
                     "**Resta para eliminar lo que se repite.** A $100x$, que es 27.272727…, le quitamos $x$, que es 0.272727… Después del punto tienen lo mismo, y al restar desaparece. Queda $100x - x = 27$. Como 100 veces $x$ menos una vez $x$ son 99 veces $x$, tenemos $99x = 27$.",
                     r"**Halla el valor de x.** Si 99 veces $x$ es 27, entonces $x$ es 27 dividido entre 99. Lo escribimos como fracción: $x = \frac{27}{99}$. Ya encontramos una fracción; falta escribirla con números más pequeños.",
                     r"**Simplifica.** $\frac{27}{99} = \frac{3}{11}$. Dividimos arriba y abajo entre 9, porque 27 ÷ 9 = 3 y 99 ÷ 9 = 11. Al dividir los dos entre el mismo número, el valor de la fracción no cambia.",
                     "**Comprueba.** Divide 3 entre 11. Los 3 enteros son 30 décimos: 30 entre 11 da 2 y sobran 8. Esos 8 son 80 centésimos: 80 entre 11 da 7 y sobran 3. Volvemos a tener 3, así que todo se repite: 0.272727… Es el número del problema.",
                 ],
                 "respuesta": r"La fracción igual a $0.\overline{27}$ es $\frac{3}{11}$."},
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
                 "visual": {"tipo": "fraccion", "num": 3, "den": 8, "forma": "barra", "alt": "Barra que representa un sol, dividida en 8 partes iguales con 3 pintadas."},
                 "pasos": [
                     r"**Entiende el problema.** Killa compara 0.4 con $\frac{3}{8}$ y da una razón: que 0.4 tiene una sola cifra decimal. Debemos ver cuál es mayor de verdad. Convertiremos los dos números en dinero, pensando en partes de un sol.",
                     "**Lee 0.4 como dinero.** 0.4 son 4 décimos de sol. Cada décimo es una moneda de 10 céntimos, así que tenemos 4 × 10 = 40 céntimos. Por eso 0.4 y 0.40 valen lo mismo.",
                     "**Halla cuánto vale un octavo de sol.** 100 ÷ 8 = 12.5 céntimos. Un sol tiene 100 céntimos y el denominador 8 pide repartirlo en 8 partes iguales. No existe una moneda de medio céntimo, pero para comparar sí podemos imaginarla.",
                     r"**Toma 3 de esas partes.** 3 × 12.5 = 37.5 céntimos. Multiplicamos por 3 porque el numerador de $\frac{3}{8}$ dice que tomamos 3 partes. Para escribirlo en soles, dividimos entre los 100 céntimos de un sol: 37.5 ÷ 100 = 0.375.",
                     r"**Compara las dos cantidades.** 40 céntimos son más que 37.5 céntimos, así que 0.4 es mayor que $\frac{3}{8}$. Ojo: 0.375 tiene más cifras, pero vale menos. Lo que importa es el valor de las cifras, no cuántas hay.",
                     "**Comprueba.** Multiplica los dos números por 8. Tres octavos, tomados 8 veces, son 3 enteros. En cambio, 0.4 × 8 = 3.2, que es más que 3. Como al multiplicar los dos por 8 gana 0.4, también es mayor antes de multiplicar.",
                 ],
                 "respuesta": r"No es verdad: 0.4 es mayor que $\frac{3}{8}$, porque $\frac{3}{8}$ es 0.375."},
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
                 "visual": {"tipo": "tabla", "titulo": "Compra de Rosa", "columnas": ["Producto", "Cantidad", "Precio de cada uno"], "filas": [["Cuaderno", "4", "S/ 4.50"], ["Lapicero", "3", "S/ 1.50"]], "alt": "Tabla de la compra: 4 cuadernos a 4.50 soles cada uno y 3 lapiceros a 1.50 soles cada uno."},
                 "pasos": [
                     "**Entiende el problema.** S/ 4.50 es el precio de **cada** cuaderno y S/ 1.50 el de **cada** lapicero. El vuelto es lo que sobra de los S/ 50 después de pagar. Primero hallaremos todo el gasto y al final lo restaremos.",
                     "**Halla el gasto en cuadernos.** 4 × 4.50 = 18 soles. Multiplicamos porque el mismo precio se repite 4 veces: es más corto que sumar 4.50 cuatro veces.",
                     "**Halla el gasto en lapiceros.** 3 × 1.50 = 4.50 soles. Es la misma idea: 3 lapiceros iguales. Ojo: este S/ 4.50 es el pago por los tres lapiceros; solo por casualidad coincide con el precio de un cuaderno.",
                     "**Junta todo el gasto.** 18 + 4.50 = 22.50 soles. Sumamos porque Rosa paga los cuadernos y los lapiceros en la misma compra. Cuida que el punto decimal quede alineado: 18.00 más 4.50.",
                     "**Calcula el vuelto.** 50 − 22.50 = 27.50 soles. Restamos el gasto **completo** de lo que entregó. En una sola expresión sería 50 − (4 × 4.50 + 3 × 1.50); los paréntesis indican que se resta todo el gasto.",
                     "**Comprueba.** El gasto y el vuelto juntos deben dar el dinero que entregó: 22.50 + 27.50 = 50 soles. También es razonable: gastó un poco menos de S/ 25, así que le devuelven un poco más de S/ 25.",
                 ],
                 "respuesta": "Rosa recibe S/ 27.50 de vuelto."},
                {"enunciado": "Un aula de 25 estudiantes visitará un museo. El bus cuesta S/ 400 y la entrada, S/ 6 por estudiante. Ya tienen ahorrados S/ 150. Si todos aportan lo mismo, ¿cuánto aporta cada estudiante?",
                 "visual": {"tipo": "tabla", "titulo": "Datos del paseo", "columnas": ["Dato", "Monto", "¿Cómo se cuenta?"], "filas": [["Bus", "S/ 400", "una sola vez"], ["Entrada", "S/ 6", "por cada estudiante"], ["Ahorro", "S/ 150", "ya está reunido"]], "alt": "Tabla de datos: el bus cuesta 400 soles y se paga una sola vez; la entrada, 6 soles por cada estudiante; hay 150 soles ya ahorrados."},
                 "pasos": [
                     "**Entiende el problema.** El bus se paga una sola vez: S/ 400. La entrada se paga por cada uno de los 25 estudiantes. Los S/ 150 ahorrados ya están reunidos. Buscamos cuánto falta y cuánto le toca a cada uno.",
                     "**Halla el costo de las entradas.** 25 × 6 = 150 soles. Multiplicamos porque el pago de S/ 6 se repite 25 veces. Ojo: es la misma cantidad que tienen ahorrada, pero son datos distintos: uno es un gasto y el otro, dinero reunido.",
                     "**Halla el costo de todo el paseo.** 400 + 150 = 550 soles. Sumamos el bus y las entradas porque hay que pagar los dos. El bus no se multiplica por 25: se alquila uno para toda el aula.",
                     "**Resta lo que ya tienen.** 550 − 150 = 400 soles. Quitamos los S/ 150 ahorrados porque ese dinero no hay que volver a pedirlo. Falta reunir S/ 400.",
                     "**Reparte lo que falta.** 400 ÷ 25 = 16 soles. Dividimos entre 25 porque todos los estudiantes ponen la misma cantidad.",
                     "**Comprueba.** Junta el dinero: los aportes suman 25 × 16 = 400 soles y, con los ahorros, tienen 400 + 150 = 550 soles. Es justo lo que cuestan el bus (S/ 400) y las entradas (S/ 150).",
                 ],
                 "respuesta": "Cada estudiante aporta S/ 16."},
                {"enunciado": "Una familia alquila un puesto de feria por S/ 85. Por cada vaso de chicha que vende le quedan S/ 2, después de pagar los ingredientes. ¿Cuántos vasos debe vender, como mínimo, para recuperar el alquiler?",
                 "pasos": [
                     "**Entiende el problema.** El alquiler, S/ 85, se paga una sola vez. Cada vaso vendido ayuda a recuperarlo con S/ 2. «Como mínimo» significa que buscamos la menor cantidad de vasos con la que se juntan S/ 85 o más.",
                     "**Divide el alquiler entre lo que deja cada vaso.** 85 ÷ 2 = 42.5. Dividimos porque queremos saber cuántos grupos de S/ 2 hay en S/ 85. Sale 42 grupos completos y la mitad de otro.",
                     "**Interpreta el decimal.** No se puede vender medio vaso, así que la respuesta es 42 o 43. Con 42 vasos junta 42 × 2 = 84 soles: todavía le falta S/ 1 para llegar a S/ 85.",
                     "**Decide hacia dónde redondear.** Subimos a 43 vasos. Ojo: aquí no redondeamos por costumbre, sino porque la situación lo pide. Si nos quedamos en 42, el alquiler no se recupera, así que hace falta un vaso más.",
                     "**Comprueba.** Con 43 vasos junta 43 × 2 = 86 soles, que alcanzan para los S/ 85 y sobra S/ 1. Con un vaso menos junta S/ 84, que no alcanzan. Por eso 43 es la menor cantidad posible.",
                 ],
                 "respuesta": "La familia debe vender como mínimo 43 vasos de chicha."},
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
                {"enunciado": "Se deben trasladar 75 sillas. En cada viaje entran 20 sillas como máximo. ¿Cuántos viajes se necesitan?",
                 "pasos": [
                     "**Entiende el problema.** Hay 75 sillas y en un viaje no entran más de 20. Queremos la menor cantidad de viajes que traslade **todas**. Dibuja una caja con 75 sillas; cada viaje será una flecha que sale y se lleva hasta 20.",
                     "**Dibuja las flechas de los viajes llenos.** Saca de 20 en 20 y anota cuántas quedan: 75 − 20 = 55 sillas, 55 − 20 = 35 sillas y 35 − 20 = 15 sillas. Restamos porque cada flecha quita sillas de la caja. Ya van 3 viajes.",
                     "**Mira lo que queda en la caja.** Quedan 15 sillas. Son menos de 20, así que ya no se puede llenar otro viaje. Ojo: eso no significa que terminaste, porque esas 15 sillas también deben trasladarse.",
                     "**Dibuja una flecha más.** Las 15 sillas salen en otro viaje, aunque no vaya lleno. Después de esa flecha, la caja queda vacía: 15 − 15 = 0 sillas.",
                     "**Cuenta las flechas.** 3 + 1 = 4 viajes. Son 3 viajes llenos y 1 incompleto. La respuesta debe ser un número entero, porque el viaje incompleto también cuenta como un viaje: el vehículo sale aunque lleve menos sillas.",
                     "**Comprueba.** Junta lo que llevó cada viaje: 20 + 20 + 20 + 15 = 75 sillas, todas. Con solo 3 viajes se llevarían como máximo 3 × 20 = 60 sillas y faltarían 15. Por eso hacen falta 4.",
                 ],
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
                 "visual": {"tipo": "tabla", "titulo": "Mezcla", "columnas": ["Abono (baldes)", "Tierra (baldes)"], "filas": [["3", "8"], ["12", "?"]], "alt": "Tabla de la mezcla: con 3 baldes de abono van 8 de tierra; con 12 de abono, la cantidad de tierra es la que se busca."},
                 "pasos": [
                     "**Entiende el problema.** La razón de abono a tierra es 3 : 8, que se lee «3 es a 8»: por cada 3 baldes de abono van 8 de tierra. Ahora hay 12 de abono. Buscamos la tierra que mantiene la misma mezcla.",
                     "**Halla por cuánto se multiplicó el abono.** 12 ÷ 3 = 4. Dividimos para saber cuántas veces se repite el grupo de 3 baldes de abono. Se repite 4 veces.",
                     "**Multiplica la tierra por el mismo número.** 8 × 4 = 32 baldes. Si el abono se hizo 4 veces mayor, la tierra también debe hacerse 4 veces mayor. Solo así la razón se mantiene y la mezcla es la misma.",
                     "**Evita el error más común.** De 3 a 12 hay 9 baldes más, pero no sumes 9 a la tierra. Obtendrías 8 + 9 = 17 baldes, y la mezcla tendría demasiado abono. Una razón se mantiene al multiplicar, no al sumar lo mismo.",
                     r"**Comprueba.** Escribe la razón nueva y simplifícala dividiendo arriba y abajo entre 4: $\frac{12}{32} = \frac{3}{8}$. Es la misma razón del inicio, así que la mezcla no cambió.",
                 ],
                 "respuesta": "Se necesitan 32 baldes de tierra."},
                {"enunciado": r"En un corral solo hay gallinas y patos. La razón de gallinas a patos es $\frac{5}{2}$. Hay 42 aves en total. ¿Cuántas gallinas hay?",
                 "visual": {"tipo": "urna", "bolas": {"amarilla": 5, "verde": 2}, "alt": "Un grupo de la razón: 5 bolas amarillas, que son gallinas, y 2 bolas verdes, que son patos."},
                 "pasos": [
                     r"**Entiende el problema.** La razón $\frac{5}{2}$ dice que por cada 5 gallinas hay 2 patos, en ese orden. El dibujo muestra uno de esos grupos: las bolas amarillas son gallinas y las verdes, patos. El 42 cuenta **todas** las aves juntas. Repartiremos ese total en partes iguales.",
                     "**Suma las partes de la razón.** 5 + 2 = 7 partes. Las gallinas ocupan 5 partes y los patos, 2. Sumamos porque el dato que tenemos, 42, reúne las dos clases de aves.",
                     "**Halla cuánto vale cada parte.** 42 ÷ 7 = 6 aves. Dividimos el total entre las 7 partes iguales. Ojo: no dividas 42 entre 5 ni entre 2, porque el 42 incluye gallinas y patos.",
                     "**Calcula las gallinas.** 5 × 6 = 30 gallinas. Multiplicamos por 5 porque las gallinas ocupan 5 partes y en cada parte hay 6 aves.",
                     r"**Comprueba.** Los patos ocupan 2 partes: 2 × 6 = 12 patos. Juntos son 30 + 12 = 42 aves, el total del problema. Y la razón es la correcta: $\frac{30}{12} = \frac{5}{2}$, dividiendo arriba y abajo entre 6.",
                 ],
                 "respuesta": "Hay 30 gallinas en el corral."},
                {"enunciado": "En un mapa de escala 1 : 200 000, dos pueblos están separados por 4 cm. ¿Cuál es la distancia real en kilómetros?",
                 "visual": {"tipo": "recta", "min": 0, "max": 5, "divisiones": 1, "puntos": [{"x": 0, "etiqueta": "Pueblo A"}, {"x": 4, "etiqueta": "Pueblo B"}], "alt": "Regla en centímetros sobre el mapa: el pueblo A está en 0 y el pueblo B, en 4."},
                 "pasos": [
                     "**Entiende el problema.** La escala 1 : 200 000 es una razón: cada 1 cm del mapa representa 200 000 cm de la realidad. En el mapa hay 4 cm entre los pueblos. Buscamos la distancia real y la quieren en kilómetros.",
                     "**Halla la distancia real en centímetros.** 4 × 200 000 = 800 000 cm. Multiplicamos porque cada uno de los 4 cm del mapa representa 200 000 cm reales. Ojo: la escala usa la misma unidad en los dos lados; por eso salen centímetros, no kilómetros.",
                     "**Averigua cuántos centímetros tiene un kilómetro.** Un kilómetro tiene 1 000 metros y cada metro tiene 100 centímetros. Entonces 1 000 × 100 = 100 000 cm. Necesitamos este número para cambiar de unidad.",
                     "**Pasa a kilómetros.** 800 000 ÷ 100 000 = 8 km. Dividimos porque queremos saber cuántos grupos de 100 000 cm, es decir, cuántos kilómetros, hay en 800 000 cm.",
                     "**Comprueba.** Convierte primero la escala: 1 cm del mapa son 200 000 cm reales, y 200 000 ÷ 100 000 = 2 km. Si cada centímetro representa 2 km, los 4 cm representan 4 × 2 = 8 km. Coincide.",
                 ],
                 "respuesta": "La distancia real entre los pueblos es 8 km."},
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
                {"enunciado": r"En un aula, la razón de estudiantes que almuerzan en el colegio a los que almuerzan en casa es $\frac{3}{2}$. Hay 35 estudiantes y todos almuerzan en uno de esos dos lugares. ¿Cuántos almuerzan en el colegio?",
                 "visual": {"tipo": "urna", "bolas": {"verde": 3, "amarilla": 2}, "alt": "Un grupo: 3 bolas verdes, que son quienes almuerzan en el colegio, y 2 bolas amarillas, que son quienes almuerzan en casa."},
                 "pasos": [
                     r"**Entiende el problema.** La razón $\frac{3}{2}$ dice que por cada 3 estudiantes que almuerzan en el colegio hay 2 que almuerzan en casa. El 35 cuenta a **todos**. Imagina que los juntamos en grupos iguales, como las bolsitas de caramelos.",
                     "**Arma un grupo completo.** 3 + 2 = 5 estudiantes. En cada grupo hay 3 que almuerzan en el colegio (bolas verdes del dibujo) y 2 que almuerzan en casa (bolas amarillas). Sumamos para saber cuántos estudiantes entran en un grupo.",
                     "**Halla cuántos grupos hay.** 35 ÷ 5 = 7 grupos. Dividimos el total entre lo que tiene un grupo completo. Ojo: no dividas entre 3, porque el 35 también incluye a los que almuerzan en casa.",
                     "**Cuenta los que almuerzan en el colegio.** 7 × 3 = 21 estudiantes. Hay 7 grupos y cada uno aporta 3 estudiantes que almuerzan en el colegio; por eso multiplicamos.",
                     r"**Comprueba.** Cuenta los que almuerzan en casa: 7 × 2 = 14 estudiantes. Junta los dos resultados: 21 + 14 = 35 estudiantes, justo el total del aula. Y la razón es la del problema: $\frac{21}{14} = \frac{3}{2}$, dividiendo arriba y abajo entre 7.",
                 ],
                 "respuesta": "En el colegio almuerzan 21 estudiantes."},
            ],
            "resumen": """- Imagina un grupo que se repite completo.
- Halla cuántos grupos hay con el dato que conoces.
- Multiplica los grupos por la cantidad que buscas.""",
        },
    },
]
