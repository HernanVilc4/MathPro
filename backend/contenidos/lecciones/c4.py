"""Unidades y lecciones de la competencia 4: gestión de datos e incertidumbre. Los datos son ficticios."""

UNIDADES = [
    {
        "desempeno": "C4.1",
        "titulo": "La probabilidad escrita en números",
        "objetivo": "Al terminar podrás calcular la probabilidad de un suceso y escribirla como fracción o como decimal.",
        "previos": ["Significado de la fracción como parte de un total", "Simplificación de fracciones", "División para pasar de fracción a decimal"],
        "leccion": {
            "titulo": "De los casos a la fracción y al decimal",
            "explicacion": (
                "Lanzas un dado y quieres que salga 5. ¿Qué tan posible es? La **probabilidad** responde con un número.\n\n"
                "Un experimento es **aleatorio** cuando no puedes asegurar su resultado antes de hacerlo, como lanzar una moneda o sacar una bola "
                "sin mirar. Cada resultado que puede salir es un **caso posible**, y los que te interesan son los **casos favorables**.\n\n"
                "Cuando todos los casos tienen la misma posibilidad de salir, se usa esta relación:\n\n"
                "$P = \\frac{\\text{casos favorables}}{\\text{casos posibles}}$\n\n"
                "En una bolsa con 3 bolas rojas y 5 azules hay $3 + 5 = 8$ casos posibles. La probabilidad de sacar roja es $\\frac{3}{8}$. "
                "Ten cuidado: no es $\\frac{3}{5}$, porque esa fracción compara rojas con azules y deja fuera a las propias rojas.\n\n"
                "Para escribirla como decimal, divide: $3 \\div 8 = 0.375$. Ambas formas dicen lo mismo. La fracción muestra de dónde salió el "
                "número; el decimal permite comparar rápido.\n\n"
                "Cuando no conoces los casos, pero tienes registros, puedes **estimar** la probabilidad con la frecuencia relativa. Si un arquero "
                "atajó 12 de 40 penales, la probabilidad estimada de que ataje el siguiente es $\\frac{12}{40} = 0.3$.\n\n"
                "Por último, las probabilidades de todos los resultados suman 1. Si la probabilidad de ganar es 0.3, la de no ganar es $1 - 0.3 = 0.7$."
            ),
            "cotidianos": (
                "- En la rifa del colegio se vendieron 200 boletos y tu familia compró 8: la probabilidad de ganar es $\\frac{8}{200} = 0.04$.\n"
                "- En una tómbola, 6 de los 30 papelitos tienen premio: la probabilidad de ganar es $\\frac{6}{30} = 0.2$.\n"
                "- Una combi llegó tarde 5 de los últimos 20 días: la probabilidad estimada de que llegue tarde es $\\frac{5}{20} = 0.25$."
            ),
            "visuales": [
                {
                    "titulo": "Casos favorables y posibles en una bolsa",
                    "visual": {"tipo": "urna", "bolas": {"roja": 3, "azul": 5}, "alt": "Bolsa con 3 bolas rojas y 5 azules"},
                    "texto": "Cuenta todas las bolas: son 8 casos posibles. Solo 3 son rojas, así que $P(\\text{roja}) = \\frac{3}{8} = 0.375$.",
                },
                {
                    "titulo": "La misma idea en una ruleta",
                    "visual": {
                        "tipo": "ruleta",
                        "sectores": [{"texto": "verde", "color": "verde", "n": 4}, {"texto": "amarillo", "color": "amarilla", "n": 6}],
                        "alt": "Ruleta de 10 sectores iguales: 4 verdes y 6 amarillos",
                    },
                    "texto": "Hay 10 sectores iguales y 4 son verdes: $\\frac{4}{10} = 0.4$. El amarillo completa el total: $1 - 0.4 = 0.6$.",
                },
            ],
            "simulador": "ruleta",
            "ejemplos": [
                {
                    "enunciado": "Una bolsa tiene 4 caramelos de limón, 6 de fresa y 10 de menta. Rosa saca uno sin mirar. ¿Cuál es la probabilidad de que sea de fresa?",
                    "visual": {"tipo": "urna", "bolas": {"amarilla": 4, "roja": 6, "verde": 10}, "alt": "Bolsa con 4 bolas amarillas (limón), 6 rojas (fresa) y 10 verdes (menta)"},
                    "pasos": [
                        "**Entiende el problema.** Rosa saca un solo caramelo sin mirar, así que todos tienen la misma posibilidad de salir. Nos piden la probabilidad de fresa: un número de 0 a 1 que dice qué tan posible es. Compararemos los casos favorables (los que nos interesan) con los casos posibles (todos).",
                        "**Cuenta los casos posibles.** $4 + 6 + 10 = 20$ caramelos. Sumamos los tres sabores porque Rosa podría sacar cualquiera de ellos. Ojo: los de fresa también se cuentan en el total.",
                        "**Cuenta los casos favorables.** Son 6, porque hay 6 caramelos de fresa y ese es el sabor que nos interesa. En el dibujo son las bolas rojas; las amarillas son de limón y las verdes, de menta.",
                        "**Escribe la fracción.** $\\frac{6}{20}$. Arriba van los casos favorables (6) y abajo los posibles (20). Ojo: no es $\\frac{6}{14}$, porque 14 son solo los caramelos de los otros sabores.",
                        "**Simplifica.** $\\frac{6}{20} = \\frac{3}{10}$. Dividimos arriba y abajo entre 2: 6 ÷ 2 = 3 y 20 ÷ 2 = 10. La fracción vale lo mismo, pero se escribe con números más pequeños.",
                        "**Pásala a decimal.** $3 \\div 10 = 0.3$. La raya de la fracción significa dividir: lo de arriba entre lo de abajo.",
                        "**Comprueba.** Los caramelos que no son de fresa son $4 + 10 = 14$, y su probabilidad es $14 \\div 20 = 0.7$. Las probabilidades de todos los resultados deben sumar 1, y se cumple: $0.3 + 0.7 = 1$.",
                    ],
                    "respuesta": "La probabilidad de que el caramelo sea de fresa es $\\frac{3}{10}$, es decir, 0.3.",
                },
                {
                    "enunciado": "Se lanza un dado de 6 caras. ¿Cuál es la probabilidad de obtener un número mayor que 4?",
                    "pasos": [
                        "**Entiende el problema.** Un dado tiene los números del 1 al 6, uno en cada cara, y todas las caras tienen la misma posibilidad de salir. Nos interesa que salga un número mayor que 4. Buscamos cuántos resultados nos sirven y los comparamos con todos los que hay.",
                        "**Cuenta los casos posibles.** Pueden salir 1, 2, 3, 4, 5 o 6. Son 6 casos posibles, uno por cada cara del dado.",
                        "**Cuenta los casos favorables.** «Mayor que 4» quiere decir que pasa de 4. Sirven el 5 y el 6: son 2 casos favorables. Ojo: el 4 no cuenta, porque 4 no es mayor que 4. Sí contaría si dijera «4 o más».",
                        "**Escribe la fracción.** $\\frac{2}{6} = \\frac{1}{3}$. Arriba van los 2 casos favorables y abajo los 6 posibles. Para simplificar dividimos arriba y abajo entre 2: 2 ÷ 2 = 1 y 6 ÷ 2 = 3.",
                        "**Pásala a decimal.** $1 \\div 3 \\approx 0.33$. La división no termina nunca (0.3333…), por eso cortamos en dos decimales y usamos el signo $\\approx$, que se lee «aproximadamente igual».",
                        "**Comprueba.** Los números que no pasan de 4 son 1, 2, 3 y 4: su probabilidad es $\\frac{4}{6}$. Juntos deben completar todos los casos, es decir, 1: $\\frac{2}{6} + \\frac{4}{6} = \\frac{6}{6} = 1$. Se cumple.",
                    ],
                    "respuesta": "La probabilidad de obtener un número mayor que 4 es $\\frac{1}{3}$, aproximadamente 0.33.",
                },
                {
                    "enunciado": "En un juego, la probabilidad de ganar un llavero es $\\frac{1}{4}$ y la de ganar un polo es 0.1. Solo se gana un premio por jugada. ¿Cuál es la probabilidad de no ganar nada?",
                    "visual": {"tipo": "tabla", "titulo": "Lo que puede pasar en una jugada", "columnas": ["Resultado", "Probabilidad"], "filas": [["Ganar un llavero", "$\\frac{1}{4}$"], ["Ganar un polo", "0.1"], ["No ganar nada", "?"], ["Total", "1"]]},
                    "pasos": [
                        "**Entiende el problema.** En cada jugada pasa una sola de tres cosas: ganas un llavero, ganas un polo o no ganas nada. Conocemos las dos primeras probabilidades y falta la tercera. La idea clave es que las probabilidades de todos los resultados suman 1.",
                        "**Escribe las dos probabilidades como decimales.** $\\frac{1}{4} = 1 \\div 4 = 0.25$. Una está en fracción y la otra en decimal (0.1). Las ponemos en la misma forma para poder sumarlas con facilidad.",
                        "**Halla la probabilidad de ganar algo.** $0.25 + 0.10 = 0.35$. Sumamos porque sirve cualquiera de los dos premios y nunca salen juntos. Escribimos 0.1 como 0.10 para alinear los decimales. Ojo: 0.25 + 0.1 no es 0.26.",
                        "**Resta del total.** $1 - 0.35 = 0.65$. El 1 representa todo lo que puede pasar. Si le quitamos la parte de ganar algo, queda la parte de no ganar nada.",
                        "**Comprueba.** Imagina 100 jugadas: en unas 25 sale llavero, en unas 10 sale polo y en unas 65 no sale nada. Sumamos: $25 + 10 + 65 = 100$. Están todas las jugadas, sin que falte ni sobre ninguna.",
                    ],
                    "respuesta": "La probabilidad de no ganar nada es 0.65.",
                },
            ],
            "resumen": (
                "- Probabilidad = casos favorables ÷ casos posibles, si todos los casos son igual de posibles.\n"
                "- El denominador incluye **todos** los casos, también los favorables.\n"
                "- Para pasar de fracción a decimal, divide el numerador entre el denominador.\n"
                "- Las probabilidades de todos los resultados suman 1.\n"
                "- Con registros, la probabilidad se estima con la frecuencia relativa."
            ),
            "repaso": "Repasa mañana la diferencia entre comparar con el total y comparar con «los demás». En tres días, convierte cinco fracciones en decimales sin calculadora.",
        },
        "alternativa": {
            "titulo": "Reparte el 1 entre todos los resultados",
            "explicacion": (
                "Imagina una barra de chocolate que vale 1. Esa barra es toda la posibilidad que existe y hay que repartirla entre los resultados.\n\n"
                "Si lanzas un dado de 6 caras, partes la barra en 6 trozos iguales y a cada cara le toca un trozo: $\\frac{1}{6}$. ¿Quieres un número "
                "par? Te sirven el 2, el 4 y el 6: juntas tres trozos y tienes $\\frac{3}{6}$, la mitad de la barra, o sea 0.5.\n\n"
                "Con una bolsa de 5 bolas, la partes en 5 trozos. Cada trozo vale $1 \\div 5 = 0.2$. Si hay 2 bolas verdes, te tocan dos trozos: "
                "$0.2 + 0.2 = 0.4$.\n\n"
                "Esta forma de pensar evita el error más común. Las bolas que te interesan **también** son trozos de la barra, por eso siempre se cuentan en el total."
            ),
            "visuales": [
                {
                    "titulo": "Una barra repartida en 5 casos",
                    "visual": {"tipo": "fraccion", "num": 2, "den": 5, "forma": "barra", "alt": "Barra dividida en 5 partes iguales con 2 pintadas"},
                    "texto": "Cada parte vale 0.2. Dos partes pintadas representan una probabilidad de $\\frac{2}{5} = 0.4$.",
                }
            ],
            "ejemplos": [
                {
                    "enunciado": "Mateo tiene 10 tarjetas numeradas del 1 al 10. Saca una al azar. ¿Cuál es la probabilidad de que sea múltiplo de 3?",
                    "visual": {"tipo": "fraccion", "num": 0, "den": 10, "forma": "barra", "alt": "Barra dividida en 10 trozos iguales, todavía sin pintar"},
                    "pasos": [
                        "**Entiende el problema.** «Al azar» quiere decir sin elegir: cualquiera de las 10 tarjetas puede salir. Un múltiplo de 3 es un número que sale al multiplicar 3 por 1, por 2, por 3… Repartiremos la barra de chocolate, que vale 1, entre todas las tarjetas.",
                        "**Parte la barra.** Dibuja una barra y divídela en 10 trozos iguales, uno por tarjeta. Son iguales porque todas las tarjetas tienen la misma posibilidad de salir. Dentro de los trozos escribe los números: 1, 2, 3, 4, 5, 6, 7, 8, 9, 10.",
                        "**Pinta los trozos que te sirven.** $3 \\times 1 = 3$, $3 \\times 2 = 6$ y $3 \\times 3 = 9$. Pinta el 3, el 6 y el 9. El siguiente múltiplo sería $3 \\times 4 = 12$, pero no hay tarjeta 12. Ojo: el 10 no es múltiplo de 3.",
                        "**Escribe la parte pintada.** Hay 3 trozos pintados de un total de 10, es decir, $\\frac{3}{10}$. Abajo va el 10 porque se cuentan todos los trozos, también los pintados.",
                        "**Pásala a decimal.** Cada trozo vale $1 \\div 10 = 0.1$, porque la barra entera vale 1 y tiene 10 trozos. Tres trozos valen $0.1 + 0.1 + 0.1 = 0.3$.",
                        "**Comprueba.** Quedaron sin pintar el 1, 2, 4, 5, 7, 8 y 10: son 7 trozos y valen $7 \\times 0.1 = 0.7$. Juntamos lo pintado y lo que no: $0.3 + 0.7 = 1$. Es la barra completa.",
                    ],
                    "respuesta": "La probabilidad de que la tarjeta sea múltiplo de 3 es $\\frac{3}{10}$, es decir, 0.3.",
                },
            ],
            "resumen": "- Parte la barra en tantos trozos como casos posibles.\n- Pinta los trozos que te sirven.\n- La parte pintada es la probabilidad, en fracción o en decimal.",
        },
    },
    {
        "desempeno": "C4.2",
        "titulo": "Tablas que responden preguntas",
        "objetivo": "Al terminar podrás completar tablas y combinar sus datos para hallar totales, porcentajes, medias y medianas.",
        "previos": ["Suma, resta, multiplicación y división", "Porcentaje de una cantidad", "Orden de números"],
        "leccion": {
            "titulo": "Elegir qué hacer con los datos de una tabla",
            "explicacion": (
                "Una tabla ordena datos, pero no siempre muestra lo que buscas. Tu tarea es decidir **qué operación** responde la pregunta.\n\n"
                "La **frecuencia** dice cuántas veces aparece un dato. Si sumas todas las frecuencias, obtienes el total de datos. Por eso, si falta "
                "una frecuencia y conoces el total, la encuentras con una resta.\n\n"
                "La **frecuencia relativa** compara una frecuencia con el total. Si 9 de 36 estudiantes prefieren vóley, la frecuencia relativa es "
                "$\\frac{9}{36} = 0.25$, es decir, 25 %.\n\n"
                "La **media** o promedio reparte el total por igual. En una tabla de frecuencias no basta sumar los valores de la primera columna: cada "
                "valor se cuenta tantas veces como indica su frecuencia. Si 3 familias tienen 1 hijo y 2 familias tienen 4 hijos, el total de hijos es "
                "$1(3) + 4(2) = 11$ y la media es $11 \\div 5 = 2.2$.\n\n"
                "La **mediana** es el dato que queda en el centro al ordenar todos los datos. Para encontrarla, acumula las frecuencias hasta llegar "
                "a la posición central. La **moda** es el valor con mayor frecuencia.\n\n"
                "En una **tabla de doble entrada**, cada fila y cada columna tiene su propio total. Empieza siempre por la fila o columna a la que solo le "
                "falta un dato."
            ),
            "cotidianos": (
                "- Un puesto del mercado anota sus ventas diarias para saber cuánto vendió en la semana.\n"
                "- El delegado resume una encuesta del aula y calcula qué porcentaje prefiere cada taller.\n"
                "- La entrenadora usa los goles por partido para hallar el promedio del equipo."
            ),
            "visuales": [
                {
                    "titulo": "Tabla de frecuencias",
                    "visual": {
                        "tipo": "tabla", "titulo": "Goles por partido", "columnas": ["Goles", "Partidos", "Goles × partidos"],
                        "filas": [[0, 2, 0], [1, 4, 4], [2, 3, 6], [3, 1, 3], ["Total", 10, 13]],
                    },
                    "texto": "La tercera columna ayuda a calcular la media: $13 \\div 10 = 1.3$ goles por partido.",
                },
                {
                    "titulo": "Tabla de doble entrada",
                    "visual": {
                        "tipo": "tabla", "titulo": "Cómo llegan al colegio", "columnas": ["", "A pie", "En combi", "Total"],
                        "filas": [["Mujeres", 9, 6, 15], ["Varones", 7, 8, 15], ["Total", 16, 14, 30]],
                    },
                    "texto": "Comprueba que cada fila y cada columna suma su total. El 30 de la esquina se obtiene por los dos caminos.",
                },
            ],
            "simulador": "tablas",
            "ejemplos": [
                {
                    "enunciado": "En una encuesta a 40 estudiantes, cada uno eligió un solo deporte: 14 prefieren fútbol, 11 vóley, 9 básquet y el resto natación. ¿Qué porcentaje prefiere natación?",
                    "visual": {"tipo": "tabla", "titulo": "Deporte preferido", "columnas": ["Deporte", "Estudiantes"], "filas": [["Fútbol", 14], ["Vóley", 11], ["Básquet", 9], ["Natación", "?"], ["Total", 40]]},
                    "pasos": [
                        "**Entiende el problema.** El total son 40 estudiantes. Conocemos la frecuencia (cuántos lo eligieron) de tres deportes, pero falta la de natación. «El resto» son los que quedan. Primero hallamos cuántos son y después los convertimos en porcentaje.",
                        "**Suma lo que ya conoces.** $14 + 11 + 9 = 34$ estudiantes. Juntamos fútbol, vóley y básquet para saber cuántos ya tienen un deporte anotado en la tabla.",
                        "**Halla los que faltan.** $40 - 34 = 6$ estudiantes. Restamos porque los cuatro deportes juntos deben completar los 40. Ojo: 6 es una cantidad de estudiantes, todavía no es el porcentaje.",
                        "**Compara con el total.** $6 \\div 40 = 0.15$. Dividimos la parte (6 de natación) entre el total (40). Ese 0.15 es la frecuencia relativa de natación.",
                        "**Pásalo a porcentaje.** $0.15 \\times 100 = 15$ %. Multiplicamos por 100 porque «por ciento» quiere decir «de cada 100».",
                        "**Comprueba.** El 10 % de 40 es 4 y el 5 % es la mitad, 2. Entonces el 15 % de 40 es $4 + 2 = 6$ estudiantes, justo los que eligieron natación.",
                    ],
                    "respuesta": "El 15 % de los estudiantes prefiere natación.",
                },
                {
                    "enunciado": "En un aula, 5 estudiantes leyeron 1 libro, 8 leyeron 2, 4 leyeron 3 y 3 leyeron 4. ¿Cuál es la media de libros leídos?",
                    "visual": {"tipo": "tabla", "titulo": "Libros leídos en el aula", "columnas": ["Libros", "Estudiantes"], "filas": [[1, 5], [2, 8], [3, 4], [4, 3]]},
                    "pasos": [
                        "**Entiende el problema.** La media reparte el total por igual: dice cuántos libros le tocarían a cada estudiante si todos hubieran leído lo mismo. Necesitamos dos números: el total de libros y el total de estudiantes. Luego dividimos.",
                        "**Lee la tabla fila por fila.** La primera columna dice cuántos libros leyó cada estudiante y la segunda, cuántos estudiantes lo hicieron. Por ejemplo, la segunda fila dice: 8 estudiantes leyeron 2 libros cada uno.",
                        "**Halla los libros de cada fila.** $1 \\times 5 = 5$, $2 \\times 8 = 16$, $3 \\times 4 = 12$ y $4 \\times 3 = 12$ libros. Multiplicamos porque cada valor se repite tantas veces como estudiantes hay: 8 estudiantes con 2 libros juntan 16.",
                        "**Suma todos los libros.** $5 + 16 + 12 + 12 = 45$ libros. Ojo: no sumes solo $1 + 2 + 3 + 4$, porque así contarías a un estudiante por fila y olvidarías a los demás.",
                        "**Cuenta a los estudiantes.** $5 + 8 + 4 + 3 = 20$ estudiantes. Es la suma de las frecuencias. Ojo: no dividas entre 4, que es la cantidad de filas y no de personas.",
                        "**Reparte por igual.** $45 \\div 20 = 2.25$ libros por estudiante. Nadie leyó exactamente 2.25 libros: es lo que le tocaría a cada uno si los 45 se repartieran por igual.",
                        "**Comprueba.** Si los 20 estudiantes tuvieran 2.25 libros cada uno, juntarían $20 \\times 2.25 = 45$ libros, el total que hallamos. Además, 2.25 está entre 1 y 4, el menor y el mayor dato de la tabla.",
                    ],
                    "respuesta": "La media es 2.25 libros por estudiante.",
                },
                {
                    "enunciado": "En la misma aula del ejemplo anterior, 5 estudiantes leyeron 1 libro, 8 leyeron 2, 4 leyeron 3 y 3 leyeron 4. ¿Cuál es la mediana de libros leídos?",
                    "visual": {"tipo": "tabla", "titulo": "Libros leídos en el aula", "columnas": ["Libros", "Estudiantes"], "filas": [[1, 5], [2, 8], [3, 4], [4, 3]]},
                    "pasos": [
                        "**Entiende el problema.** La mediana es el dato que queda en el centro cuando los ordenamos todos de menor a mayor. Cada estudiante es un dato. La tabla ya va en orden, de 1 a 4 libros; solo falta ubicar el centro.",
                        "**Halla la posición central.** Hay $5 + 8 + 4 + 3 = 20$ datos. La mitad es $20 \\div 2 = 10$: quedan 10 datos a cada lado. Como 20 es par, no hay un solo dato central, sino dos: el de la posición 10 y el de la 11.",
                        "**Acumula las frecuencias.** Acumular es ir sumando fila por fila para saber hasta qué posición llega cada valor. El 1 llega hasta la posición 5; el 2, hasta $5 + 8 = 13$; el 3, hasta $13 + 4 = 17$; el 4, hasta $17 + 3 = 20$.",
                        "**Ubica las posiciones 10 y 11.** Los que leyeron 1 libro ocupan las posiciones 1 a 5. Los que leyeron 2 ocupan de la 6 a la 13. La 10 y la 11 están ahí, así que los dos datos centrales valen 2.",
                        "**Calcula la mediana.** $(2 + 2) \\div 2 = 2$ libros. Con dos datos centrales se toma su promedio: se suman y se divide entre 2. Ojo: la mediana es el valor (2 libros), no la posición (10 u 11).",
                        "**Comprueba.** Escribe la lista partida por la mitad: 1, 1, 1, 1, 1, 2, 2, 2, 2, 2 y luego 2, 2, 2, 3, 3, 3, 3, 4, 4, 4. Hay 10 datos en cada mitad. La primera termina en 2 y la segunda empieza en 2.",
                    ],
                    "respuesta": "La mediana es 2 libros.",
                },
            ],
            "resumen": (
                "- El total es la suma de todas las frecuencias.\n"
                "- Porcentaje = frecuencia ÷ total × 100.\n"
                "- Media: multiplica cada valor por su frecuencia, suma y divide entre el total de datos.\n"
                "- Mediana: ubica la posición central con las frecuencias acumuladas.\n"
                "- En doble entrada, empieza por donde solo falta un dato."
            ),
            "repaso": "En un día, vuelve a calcular la media de la tabla de goles sin mirar la solución. En una semana, haz una tabla con datos de tu familia y halla su media y su mediana.",
        },
        "alternativa": {
            "titulo": "Desarma la tabla y mira los datos uno por uno",
            "explicacion": (
                "Una tabla de frecuencias es una lista larga que alguien resumió. Si te confunde, desármala.\n\n"
                "Supón que la tabla dice: valor 1, frecuencia 3; valor 2, frecuencia 2; valor 5, frecuencia 1. La lista original era: 1, 1, 1, 2, 2, 5.\n\n"
                "Ahora todo es más fácil. ¿Cuántos datos hay? Cuéntalos: 6. ¿Cuánto suman? $1 + 1 + 1 + 2 + 2 + 5 = 12$. ¿La media? $12 \\div 6 = 2$. "
                "¿La moda? El 1, porque es el que más se repite. ¿La mediana? El centro de la lista está entre el tercer y el cuarto dato, 1 y 2: $1.5$.\n\n"
                "Fíjate en que $1 + 1 + 1$ es lo mismo que $1 \\times 3$. Por eso, al trabajar con la tabla, se multiplica cada valor por su frecuencia: "
                "es una forma corta de sumar la lista completa."
            ),
            "visuales": [
                {
                    "titulo": "La tabla resumida",
                    "visual": {"tipo": "tabla", "titulo": "Hermanos", "columnas": ["Valor", "Frecuencia", "Lista completa"], "filas": [[1, 3, "1, 1, 1"], [2, 2, "2, 2"], [5, 1, "5"]]},
                    "texto": "Cada fila se convierte en tantos números como indica su frecuencia.",
                }
            ],
            "ejemplos": [
                {
                    "enunciado": "La tabla de un club dice: 12 años, 2 personas; 13 años, 3 personas; 16 años, 1 persona. Halla la media de las edades.",
                    "visual": {"tipo": "tabla", "titulo": "Edades en el club", "columnas": ["Edad (años)", "Personas"], "filas": [[12, 2], [13, 3], [16, 1]]},
                    "pasos": [
                        "**Entiende el problema.** La media es la edad que tendría cada persona si la suma de todas las edades se repartiera por igual. Para no confundirnos con la tabla, la desarmaremos: escribiremos la edad de cada persona, una por una.",
                        "**Escribe la lista completa.** 12, 12, 13, 13, 13, 16. La frecuencia (cuántas personas hay) dice cuántas veces se repite cada edad: el 12 va dos veces, el 13 va tres veces y el 16 va una vez.",
                        "**Cuenta los datos.** En la lista hay 6 edades, una por persona. Ojo: no son 3, aunque la tabla tenga 3 filas. Se cuentan personas, no filas.",
                        "**Suma la lista.** $12 + 12 + 13 + 13 + 13 + 16 = 79$ años. Sumamos las 6 edades para tener el total que vamos a repartir.",
                        "**Reparte entre todos.** $79 \\div 6 \\approx 13.2$ años. Dividimos entre 6 porque hay 6 personas. La división da 13.1666…, así que redondeamos a un decimal; por eso usamos $\\approx$, «aproximadamente igual».",
                        "**Comprueba.** Usa la forma corta, que multiplica cada edad por su frecuencia: $12 \\times 2 + 13 \\times 3 + 16 \\times 1 = 24 + 39 + 16 = 79$. Da la misma suma. Además, 13.2 está entre 12 y 16, y cerca de 13, la edad que más se repite.",
                    ],
                    "respuesta": "La media de las edades es aproximadamente 13.2 años.",
                },
            ],
            "resumen": "- Convierte la tabla en una lista cuando tengas dudas.\n- Cuenta datos, no filas.\n- Multiplicar por la frecuencia es sumar datos repetidos.",
        },
    },
    {
        "desempeno": "C4.3",
        "titulo": "Qué nos dice el valor de una probabilidad",
        "objetivo": "Al terminar podrás explicar con tus palabras qué significa una probabilidad y qué cabe esperar al repetir un experimento.",
        "previos": ["Probabilidad como fracción o decimal", "Orden de decimales en la recta numérica", "Multiplicación por un decimal"],
        "leccion": {
            "titulo": "Entre imposible y seguro",
            "explicacion": (
                "La probabilidad siempre está entre 0 y 1. Ese número no es decorativo: cuenta qué tan esperable es un suceso.\n\n"
                "- **0**: el suceso es imposible. Sacar un 7 con un dado de 6 caras.\n"
                "- **Cerca de 0**: es poco probable, pero puede ocurrir. Ganar una rifa con un solo boleto.\n"
                "- **0.5**: es igual de probable que ocurra o que no ocurra. Obtener cara con una moneda.\n"
                "- **Cerca de 1**: es muy probable, aunque no está garantizado.\n"
                "- **1**: es seguro. Sacar un número menor que 7 con un dado de 6 caras.\n\n"
                "¿Qué significa que la probabilidad de lluvia sea 0.7? Que en días con condiciones parecidas suele llover en 7 de cada 10. No significa que "
                "lloverá el 70 % del día ni en el 70 % de la ciudad. Si mañana no llueve, el pronóstico no estuvo necesariamente mal: era uno de los 3 de cada 10.\n\n"
                "La probabilidad permite estimar **cuántas veces** ocurrirá algo al repetirlo mucho: multiplica la probabilidad por la cantidad de "
                "repeticiones. Con una moneda, en 200 lanzamientos se esperan unas $0.5 \\times 200 = 100$ caras. Pueden salir 94 o 107; mientras más "
                "lanzamientos hagas, más se acercará la **frecuencia relativa** a 0.5.\n\n"
                "Y algo importante: la moneda no tiene memoria. Aunque hayan salido 5 caras seguidas, la probabilidad de cara en el próximo lanzamiento sigue siendo 0.5."
            ),
            "cotidianos": (
                "- Si la probabilidad de lluvia en tu ciudad es 0.8, conviene llevar casaca, aunque no hay certeza.\n"
                "- Si un taller sabe que la probabilidad de una prenda con fallas es 0.02, en 500 prendas espera encontrar unas 10.\n"
                "- Si un equipo gana con probabilidad 0.5, en 12 partidos se esperan unos 6 triunfos, no 6 exactos."
            ),
            "visuales": [
                {
                    "titulo": "La escala de la probabilidad",
                    "visual": {
                        "tipo": "recta", "min": 0, "max": 1, "divisiones": 10,
                        "puntos": [{"x": 0, "etiqueta": "imposible"}, {"x": 0.5, "etiqueta": "igual de probable"}, {"x": 1, "etiqueta": "seguro"}],
                        "alt": "Recta de 0 a 1 con las marcas imposible, igual de probable y seguro",
                    },
                    "texto": "Ubica cualquier probabilidad en esta recta: su posición te dice qué tan esperable es el suceso.",
                },
                {
                    "titulo": "La frecuencia relativa se estabiliza",
                    "visual": {
                        "tipo": "lineas", "titulo": "Frecuencia relativa de cara (ejemplo)", "x": ["10", "50", "100", "200", "400", "800"],
                        "ejeX": "Lanzamientos", "ejeY": "Frecuencia relativa", "series": [{"nombre": "Cara", "valores": [0.7, 0.58, 0.46, 0.52, 0.51, 0.5]}],
                        "alt": "Línea que oscila al inicio y se acerca a 0.5 cuando aumentan los lanzamientos",
                    },
                    "texto": "Con pocos lanzamientos el resultado varía mucho; con cientos de lanzamientos se acerca a 0.5.",
                },
            ],
            "simulador": "monedas",
            "ejemplos": [
                {
                    "enunciado": "La probabilidad de que Killa encuentre asiento en la combi es 0.15. ¿Cómo se interpreta?",
                    "visual": {"tipo": "recta", "min": 0, "max": 1, "divisiones": 10, "puntos": [{"x": 0.15, "etiqueta": "0.15"}, {"x": 0.5, "etiqueta": "igual de probable"}, {"x": 1, "etiqueta": "seguro"}], "alt": "Recta de 0 a 1 con tres marcas: 0.15, igual de probable en 0.5 y seguro en 1"},
                    "pasos": [
                        "**Entiende el problema.** Ya tenemos la probabilidad, 0.15, así que no hay que calcularla. Interpretar es explicar con palabras qué cabe esperar. Recuerda la escala: 0 es imposible, 1 es seguro y 0.5 es igual de probable que ocurra o que no ocurra.",
                        "**Ubica el número en la escala.** 0.15 está entre 0 y 0.5, y bastante más cerca de 0. Por eso encontrar asiento es poco probable. Ojo: no es imposible; eso solo pasaría si la probabilidad fuera 0.",
                        "**Tradúcelo a «de cada 100».** $0.15 = \\frac{15}{100}$, porque 0.15 se lee «quince centésimos». Quiere decir que, en 100 viajes parecidos, Killa encontraría asiento en unos 15.",
                        "**Mira también lo contrario.** $100 - 15 = 85$. En los otros 85 viajes, más o menos, Killa iría de pie. Como 85 es mucho más que 15, lo más esperable es que hoy no encuentre asiento.",
                        "**Evita una confusión.** 0.15 no dice que el 15 % de los asientos esté libre, ni asegura qué pasará hoy. Habla de lo que suele ocurrir cuando el viaje se repite muchas veces.",
                        r"**Comprueba.** Míralo de otra forma: ¿cada cuántos viajes se sentaría? $100 \div 15 \approx 6.7$, o sea, más o menos una vez cada 7 viajes. Es pocas veces, pero no nunca: «poco probable, pero posible» coincide con el número.",
                    ],
                    "respuesta": "Es poco probable que Killa encuentre asiento: lo más esperable es que viaje de pie, aunque en unos 15 de cada 100 viajes sí encontrará.",
                },
                {
                    "enunciado": "En un juego, la probabilidad de ganar es $\\frac{1}{5}$. Si juegan 80 personas, una vez cada una, ¿cuántos ganadores se esperan?",
                    "pasos": [
                        "**Entiende el problema.** Conocemos la probabilidad de ganar, $\\frac{1}{5}$, y las veces que se juega: 80, una por persona. Nos piden los ganadores que se esperan, es decir, una estimación, no una cantidad segura.",
                        "**Interpreta la fracción.** $\\frac{1}{5}$ quiere decir que se espera 1 ganador por cada 5 jugadas. El número de abajo dice de cuántas jugadas hablamos y el de arriba, en cuántas de ellas se gana.",
                        "**Multiplica por las repeticiones.** $\\frac{1}{5} \\times 80 = 80 \\div 5 = 16$ ganadores. Tomar la quinta parte de 80 es dividir 80 entre 5. Es como formar 16 grupos de 5 personas y esperar un ganador en cada grupo.",
                        "**Interpreta el resultado.** 16 es un valor esperado: podrían ganar 14 o 19 personas, porque el azar no reparte con exactitud. Ojo: tampoco significa que en cada grupo de 5 gane siempre una persona.",
                        "**Comprueba.** Cuenta a los que no ganarían. Si se espera 1 ganador de cada 5, los otros 4 no ganan. En los 16 grupos son $16 \\times 4 = 64$ personas. Sumamos ganadores y no ganadores: $16 + 64 = 80$, todos los que juegan.",
                    ],
                    "respuesta": "Se esperan aproximadamente 16 ganadores.",
                },
                {
                    "enunciado": "Una bolsa tiene 10 bolas, unas verdes y otras blancas. Al sacar y devolver una bola 300 veces, salió verde 208 veces. ¿Cuántas verdes hay, probablemente?",
                    "pasos": [
                        "**Entiende el problema.** No podemos ver la bolsa, pero tenemos un registro: en 300 intentos salió verde 208 veces. Como cada bola se devuelve, la bolsa siempre es la misma. Usaremos ese registro para estimar cuántas de las 10 bolas son verdes.",
                        "**Halla la frecuencia relativa.** $208 \\div 300 \\approx 0.69$. Dividimos las veces que salió verde entre todos los intentos. Así sabemos qué parte de las veces salió verde: unas 69 de cada 100.",
                        "**Relaciona el registro con la bolsa.** Cuando se repite muchas veces, la frecuencia relativa se acerca a la probabilidad. Entonces la probabilidad de verde es cercana a 0.69. Esa probabilidad es la cantidad de bolas verdes entre el total de bolas, así que cerca de 0.69 de la bolsa es verde.",
                        "**Aplica esa parte a las 10 bolas.** $0.69 \\times 10 = 6.9$ bolas. Multiplicamos porque buscamos 0.69 de un total de 10. Ojo: el total ahora es 10, las bolas de la bolsa, y no 300, que son los intentos.",
                        "**Redondea a un entero.** No puede haber 6.9 bolas: tiene que ser un número entero. El más cercano a 6.9 es 7.",
                        "**Comprueba.** Con 7 verdes, la probabilidad es 0.7 y en 300 intentos se esperan $0.7 \\times 300 = 210$ verdes. Con 6 serían $0.6 \\times 300 = 180$ y con 8, $0.8 \\times 300 = 240$. El 208 del registro está mucho más cerca de 210.",
                    ],
                    "respuesta": "Lo más razonable es pensar que hay 7 bolas verdes, aunque el registro no permite asegurarlo.",
                },
            ],
            "resumen": (
                "- La probabilidad va de 0 (imposible) a 1 (seguro).\n"
                "- Se interpreta como «tantas de cada tantas veces».\n"
                "- Veces esperadas = probabilidad × repeticiones.\n"
                "- El resultado real varía, sobre todo con pocas repeticiones.\n"
                "- Un lanzamiento no depende de los anteriores."
            ),
            "repaso": "Mañana explica a alguien de tu casa qué significa «0.7 de probabilidad de lluvia». En una semana, lanza una moneda 50 veces y compara el resultado con 25.",
        },
        "alternativa": {
            "titulo": "Piensa en cien días iguales",
            "explicacion": (
                "Los decimales pueden parecer fríos. Prueba este truco: imagina que la misma situación se repite **100 veces**.\n\n"
                "Si la probabilidad de que tu combi llegue tarde es 0.2, piensa en 100 mañanas. En unas 20 llega tarde y en unas 80 llega a tiempo. "
                "¿Es posible que hoy llegue tarde? Sí. ¿Es lo más esperable? No.\n\n"
                "Con 0.95 serían 95 de 100: casi siempre ocurre, pero quedan 5 veces en las que no. Con 0.5 serían 50 y 50: no hay un favorito. "
                "Con 0 no ocurre en ninguna y con 1 ocurre en todas.\n\n"
                "¿Y si en lugar de 100 son 40 mañanas? Toma la misma parte: $0.2 \\times 40 = 8$ llegadas tarde, más o menos. Decimos «más o menos» porque "
                "el azar no reparte con exactitud: un mes pueden ser 6 y otro 10."
            ),
            "visuales": [
                {
                    "titulo": "20 de cada 100, o 2 de cada 10",
                    "visual": {"tipo": "fraccion", "num": 2, "den": 10, "forma": "cuadricula", "alt": "Cuadrícula de 10 casillas con 2 pintadas"},
                    "texto": "Cada casilla representa 10 de las 100 mañanas. Las pintadas son aquellas en las que la combi llega tarde.",
                }
            ],
            "ejemplos": [
                {
                    "enunciado": "La probabilidad de que una semilla de maíz germine es 0.9. Andrés siembra 60 semillas. ¿Cuántas plantas espera tener?",
                    "visual": {"tipo": "fraccion", "num": 9, "den": 10, "forma": "cuadricula", "alt": "Cuadrícula de 10 casillas con 9 pintadas, que representan las semillas que germinan"},
                    "pasos": [
                        "**Entiende el problema.** Germinar es brotar: de cada semilla que germina sale una planta. La probabilidad es 0.9 y las semillas son 60. Nos piden cuántas plantas se esperan. Primero lo pensaremos con 100 semillas y luego con las 60 de Andrés.",
                        "**Imagina 100 semillas.** 0.9 es lo mismo que 0.90, o sea, 90 de cada 100. Germinarían unas 90 y no germinarían unas $100 - 90 = 10$. En el dibujo, cada casilla representa 10 de esas 100 semillas.",
                        "**Interpreta el número.** 90 de 100 es casi siempre: es muy probable que una semilla germine. Pero no es seguro, porque quedan unas 10 que no brotan. Por eso esperamos menos de 60 plantas.",
                        "**Aplica la misma parte a 60 semillas.** $0.9 \\times 60 = 54$ plantas. Multiplicamos la probabilidad por la cantidad de semillas. Ojo: la respuesta no es 90, porque Andrés no sembró 100 semillas, sino 60.",
                        "**Comprueba.** Reparte las 60 semillas en 10 grupos iguales: $60 \\div 10 = 6$ en cada uno. 0.9 equivale a 9 de esos 10 grupos: $9 \\times 6 = 54$. Da lo mismo, y 54 es un poco menos que 60, como esperábamos.",
                    ],
                    "respuesta": "Andrés espera tener unas 54 plantas; pueden ser algunas más o algunas menos.",
                },
            ],
            "resumen": "- Traduce la probabilidad a «de cada 100».\n- Cerca de 100: casi siempre. Cerca de 0: casi nunca.\n- Aplica la misma parte a cualquier cantidad de repeticiones.",
        },
    },
    {
        "desempeno": "C4.4",
        "titulo": "Leer la historia de una línea",
        "objetivo": "Al terminar podrás leer valores, cambios y tendencias en un gráfico de líneas y comprobar afirmaciones sobre él.",
        "previos": ["Ubicación de puntos con dos ejes", "Resta y porcentaje", "Promedio de varios datos"],
        "leccion": {
            "titulo": "Puntos, tramos y tendencias",
            "explicacion": (
                "Un gráfico de líneas muestra cómo cambia una cantidad **a lo largo del tiempo**. El eje horizontal tiene los momentos (horas, días, meses) y "
                "el vertical, las cantidades.\n\n"
                "**Antes de leer**, revisa tres cosas: el título, lo que mide cada eje y la escala. Si el eje vertical avanza de 10 en 10, un punto a mitad de "
                "camino entre 20 y 30 vale 25.\n\n"
                "**Leer un punto.** Ubica el momento abajo, sube hasta el punto y mira a la izquierda su valor.\n\n"
                "**Leer un tramo.** Si la línea sube, la cantidad aumentó; si baja, disminuyó; si es horizontal, no cambió. Mientras más inclinado es el tramo, "
                "más rápido fue el cambio. Cuidado: el mayor aumento no siempre termina en el punto más alto.\n\n"
                "**Calcular el cambio.** Resta los dos valores. Si las ventas pasaron de 40 a 50, aumentaron 10 unidades. En porcentaje, se compara con el "
                "valor **inicial**: $10 \\div 40 \\times 100 = 25$ %.\n\n"
                "**Comparar dos líneas.** La leyenda indica qué representa cada una. En cada momento, la línea que está más arriba tiene el valor mayor. Si se "
                "cruzan, en ese punto se igualan.\n\n"
                "Para evaluar una afirmación, no confíes en la primera impresión: lee los valores y compruébala. Y recuerda que el gráfico muestra lo que pasó, no por qué pasó."
            ),
            "cotidianos": (
                "- La temperatura de un día en la sierra: baja de madrugada y sube hacia el mediodía.\n"
                "- El precio del kilo de papa en el mercado, mes a mes.\n"
                "- La cantidad de pasajeros de una mototaxi durante la semana."
            ),
            "visuales": [
                {
                    "titulo": "Un gráfico con subidas, bajadas y un tramo sin cambio",
                    "visual": {
                        "tipo": "lineas", "titulo": "Panes vendidos por hora", "x": ["6:00", "7:00", "8:00", "9:00", "10:00"], "ejeX": "Hora", "ejeY": "Panes",
                        "series": [{"nombre": "Panes", "valores": [20, 50, 60, 60, 30]}], "alt": "Valores: 20, 50, 60, 60 y 30",
                    },
                    "texto": "Entre 6:00 y 7:00 está el mayor aumento (30 panes). Entre 8:00 y 9:00 la línea es horizontal: no hubo cambio.",
                },
                {
                    "titulo": "Dos líneas para comparar",
                    "visual": {
                        "tipo": "lineas", "titulo": "Minutos de lectura", "x": ["Lunes", "Martes", "Miércoles", "Jueves"], "ejeX": "Día", "ejeY": "Minutos",
                        "series": [{"nombre": "Rosa", "valores": [20, 30, 25, 40]}, {"nombre": "Luis", "valores": [35, 25, 25, 30]}],
                        "alt": "Rosa: 20, 30, 25 y 40. Luis: 35, 25, 25 y 30",
                    },
                    "texto": "El lunes Luis leyó más; el miércoles leyeron lo mismo; el martes y el jueves Rosa leyó más.",
                },
            ],
            "simulador": "lineas",
            "ejemplos": [
                {
                    "enunciado": "Un gráfico muestra los visitantes de una feria: viernes 60, sábado 110, domingo 95. ¿Cuántos visitantes más hubo el sábado que el domingo?",
                    "visual": {"tipo": "lineas", "titulo": "Visitantes de la feria", "x": ["Viernes", "Sábado", "Domingo"], "ejeX": "Día", "ejeY": "Visitantes", "series": [{"nombre": "Visitantes", "valores": [60, 110, 95]}], "alt": "Línea con tres puntos. Viernes: 60, sábado: 110, domingo: 95"},
                    "pasos": [
                        "**Entiende el problema.** Nos piden comparar dos días: cuántos visitantes más tuvo el sábado que el domingo. El dato del viernes (60) no se necesita. Leeremos los dos valores en el gráfico y hallaremos la diferencia.",
                        "**Revisa el gráfico antes de leer.** Abajo, en el eje horizontal, están los días. A la izquierda, en el eje vertical, están los visitantes, y los números avanzan de 20 en 20. Cada punto muestra los visitantes de un día.",
                        "**Lee el sábado.** Busca «Sábado» abajo, sube hasta el punto y mira a la izquierda. El punto está a mitad de camino entre 100 y 120: vale 110 visitantes.",
                        r"**Lee el domingo.** Haz lo mismo con «Domingo». El punto queda debajo de la línea del 100, a una cuarta parte del espacio. Cada espacio vale 20 y su cuarta parte es $20 \div 4 = 5$. Entonces son $100 - 5 = 95$ visitantes.",
                        "**Resta los dos valores.** $110 - 95 = 15$ visitantes. «Cuántos más» pide la diferencia entre dos cantidades, y para hallarla le quitamos la menor a la mayor.",
                        "**Comprueba.** Si al domingo le sumas la diferencia, debes llegar al sábado: $95 + 15 = 110$. Se cumple. Además, la línea baja del sábado al domingo, así que es correcto que el sábado tenga más.",
                    ],
                    "respuesta": "El sábado hubo 15 visitantes más que el domingo.",
                },
                {
                    "enunciado": "La línea de ventas de una bodega, en unidades vendidas, pasa por 30 (marzo), 45 (abril), 50 (mayo) y 70 (junio). ¿En qué tramo fue mayor el aumento?",
                    "visual": {"tipo": "lineas", "titulo": "Ventas de la bodega", "x": ["Marzo", "Abril", "Mayo", "Junio"], "ejeX": "Mes", "ejeY": "Unidades vendidas", "series": [{"nombre": "Ventas", "valores": [30, 45, 50, 70]}], "alt": "Línea que sube en los tres tramos. Marzo: 30, abril: 45, mayo: 50, junio: 70"},
                    "pasos": [
                        "**Entiende el problema.** Un tramo es el pedazo de línea que une dos meses seguidos. Con 4 meses hay 3 tramos. Nos piden en cuál crecieron más las ventas. Hallaremos cuánto subió cada tramo y compararemos.",
                        "**Calcula el tramo de marzo a abril.** $45 - 30 = 15$ unidades. Al valor de llegada (abril) le restamos el de partida (marzo). Así sabemos cuánto subió la línea, no solo a qué altura llegó.",
                        "**Calcula el tramo de abril a mayo.** $50 - 45 = 5$ unidades. Ahora se parte de abril, que vale 45. La línea se inclina poco, porque el aumento fue pequeño.",
                        "**Calcula el tramo de mayo a junio.** $70 - 50 = 20$ unidades. Se parte de 50 y se llega a 70. En el gráfico es el tramo más inclinado: el cambio más rápido.",
                        "**Compara los aumentos.** Fueron 15, 5 y 20. El mayor es 20, el de mayo a junio. Ojo: se comparan los aumentos, no los puntos más altos. Aquí el mayor aumento termina en el punto más alto, pero no siempre es así.",
                        "**Comprueba.** Los tres aumentos juntos deben dar todo lo que subió la línea: $15 + 5 + 20 = 40$. De marzo a junio subió $70 - 30 = 40$. Coincide, así que las restas están bien.",
                    ],
                    "respuesta": "El mayor aumento fue de mayo a junio: las ventas subieron 20 unidades.",
                },
                {
                    "enunciado": "Una biblioteca prestó 80 libros en marzo y 100 en agosto. ¿En qué porcentaje aumentaron los préstamos?",
                    "visual": {"tipo": "barras", "titulo": "Libros prestados", "x": ["Marzo", "Agosto"], "ejeX": "Mes", "ejeY": "Libros", "series": [{"nombre": "Libros", "valores": [80, 100]}], "alt": "Dos barras. Marzo: 80 libros, agosto: 100 libros"},
                    "pasos": [
                        "**Entiende el problema.** Los préstamos pasaron de 80 a 100 libros. No nos piden cuántos libros más fueron, sino qué porcentaje representa ese aumento. Un porcentaje siempre se compara con algo: aquí, con el valor inicial, el de marzo.",
                        "**Halla el aumento en libros.** $100 - 80 = 20$ libros. Restamos el valor inicial del final para saber cuánto creció. Ojo: 20 son libros, todavía no es el 20 %.",
                        "**Compara el aumento con el valor inicial.** $20 \\div 80 = 0.25$. Dividimos entre 80 porque de ahí se partió: marzo es nuestro 100 %. Ojo: si divides entre 100, comparas con el valor final y te sale 20 %, que es incorrecto.",
                        "**Pásalo a porcentaje.** $0.25 \\times 100 = 25$ %. Multiplicamos por 100 porque «por ciento» quiere decir «de cada 100». Por cada 100 libros que se prestaban, ahora se prestan 25 más.",
                        "**Comprueba.** El 25 % es la cuarta parte. La cuarta parte de 80 es $80 \\div 4 = 20$ libros. Si se los sumamos a los de marzo, $80 + 20 = 100$ libros, justo los de agosto.",
                    ],
                    "respuesta": "Los préstamos aumentaron 25 % de marzo a agosto.",
                },
            ],
            "resumen": (
                "- Revisa título, ejes y escala antes de leer.\n"
                "- Sube, baja u horizontal: aumento, disminución o sin cambio.\n"
                "- Más inclinación significa un cambio más rápido.\n"
                "- El porcentaje de aumento se calcula sobre el valor inicial.\n"
                "- El gráfico muestra qué pasó, no la causa."
            ),
            "repaso": "En un día, inventa tres preguntas sobre el gráfico de los panes y respóndelas. En una semana, dibuja la temperatura de cinco días y describe cada tramo.",
        },
        "alternativa": {
            "titulo": "La línea como un camino con cerros",
            "explicacion": (
                "Mira el gráfico como si fuera el perfil de un camino en la sierra y tú caminaras de izquierda a derecha.\n\n"
                "Cuando subes, la cantidad crece. Cuando bajas, disminuye. En la parte plana, todo sigue igual. La **cumbre** más alta es el valor máximo; la "
                "quebrada más profunda, el mínimo.\n\n"
                "¿Dónde cansa más la subida? En la pendiente más empinada. Ese es el tramo de mayor aumento. Puede estar lejos de la cumbre: a veces subes mucho al "
                "inicio y después avanzas poco a poco hasta la parte más alta.\n\n"
                "Para saber cuánto subiste no mires solo tu altura final. Si empezaste a 20 y llegaste a 50, subiste $50 - 20 = 30$, no 50.\n\n"
                "Si hay dos caminos dibujados, en cada momento pregúntate quién está más arriba. Donde los caminos se cruzan, los dos están a la misma altura."
            ),
            "visuales": [
                {
                    "titulo": "Un camino con una subida fuerte al inicio",
                    "visual": {
                        "tipo": "lineas", "titulo": "Altura del camino", "x": ["A", "B", "C", "D", "E"], "ejeX": "Punto", "ejeY": "Altura",
                        "series": [{"nombre": "Altura", "valores": [10, 50, 60, 70, 40]}], "alt": "Alturas: 10, 50, 60, 70 y 40",
                    },
                    "texto": "La subida más empinada es de A a B (40), aunque la cumbre está en D.",
                }
            ],
            "ejemplos": [
                {
                    "enunciado": "Yadira registra los litros de agua de un tanque: a las 8:00 hay 40; a las 9:00, 70; a las 10:00, 70, y a las 11:00, 25. Describe lo que pasó y halla el mayor cambio.",
                    "visual": {"tipo": "lineas", "titulo": "Agua del tanque", "x": ["8:00", "9:00", "10:00", "11:00"], "ejeX": "Hora", "ejeY": "Litros", "series": [{"nombre": "Litros", "valores": [40, 70, 70, 25]}], "alt": "Línea del agua del tanque. 8:00: 40 litros, 9:00: 70, 10:00: 70, 11:00: 25"},
                    "pasos": [
                        "**Entiende el problema.** Los números dicen cuánta agua hay en el tanque a cada hora. Nos piden contar qué pasó y hallar el mayor cambio, que puede ser una subida o una bajada. Recorreremos la línea como un camino, de izquierda a derecha.",
                        "**Camina de 8:00 a 9:00.** Subes de 40 a 70. El tanque ganó $70 - 40 = 30$ litros. Restamos la altura de partida, porque el tanque no estaba vacío. Ojo: no ganó 70 litros; ya tenía 40.",
                        "**Camina de 9:00 a 10:00.** Sales de 70 y llegas a 70: el camino es plano. El cambio es $70 - 70 = 0$ litros. Ojo: plano no significa que el tanque esté vacío, sino que la cantidad es la misma al inicio y al final.",
                        "**Camina de 10:00 a 11:00.** Bajas de 70 a 25. El tanque perdió $70 - 25 = 45$ litros. Como es una bajada, restamos al revés, la altura mayor menos la menor, para saber cuánto se bajó.",
                        "**Compara los cambios.** Fueron 30 litros de subida, 0 en el tramo plano y 45 de bajada. El mayor cambio es 45, porque una bajada también es un cambio. Si preguntaran por el mayor **aumento**, la respuesta sería 30.",
                        "**Comprueba.** Empieza en 40 y sigue los cambios: $40 + 30 = 70$, luego $70 + 0 = 70$ y al final $70 - 45 = 25$ litros. Llegamos a los 25 litros de las 11:00. En el gráfico, esa bajada es la parte más empinada del camino.",
                    ],
                    "respuesta": "El agua subió 30 litros, se mantuvo en 70 litros durante una hora y luego bajó. El mayor cambio fue esa disminución de 45 litros, entre las 10:00 y las 11:00.",
                },
            ],
            "resumen": "- Recorre la línea de izquierda a derecha.\n- Empinado es rápido; plano es sin cambio.\n- El cambio es la diferencia entre llegada y partida.",
        },
    },
    {
        "desempeno": "C4.5",
        "titulo": "¿Qué es más probable?",
        "objetivo": "Al terminar podrás comparar probabilidades y decidir si una afirmación sobre ellas es verdadera, con argumentos.",
        "previos": ["Probabilidad como fracción o decimal", "Comparación de fracciones", "Conteo ordenado de casos"],
        "leccion": {
            "titulo": "Comparar antes de afirmar",
            "explicacion": (
                "«En esta bolsa hay más rojas, así que es más fácil sacar roja». ¿Siempre es cierto? Depende de **con qué** se compara.\n\n"
                "**Cuando el total es el mismo**, basta comparar los casos favorables. En una bolsa con 5 bolas rojas, 3 azules y 2 verdes, roja es lo más "
                "probable, porque todas las bolas compiten en la misma bolsa.\n\n"
                "**Cuando los totales son distintos**, hay que comparar fracciones. La bolsa A tiene 4 rojas de 10 bolas y la bolsa B tiene 3 rojas de 5. "
                "La A tiene más rojas, pero $\\frac{4}{10} = 0.4$ y $\\frac{3}{5} = 0.6$. En la bolsa B es más probable sacar roja.\n\n"
                "**Cuando el experimento tiene dos partes**, cuenta las formas de lograr cada resultado. Al sumar dos dados, la suma 12 solo se logra con (6; 6). "
                "La suma 7 se logra con seis parejas: (1; 6), (2; 5), (3; 4), (4; 3), (5; 2) y (6; 1). Por eso 7 es seis veces más probable que 12.\n\n"
                "Que haya dos opciones **no** significa que cada una tenga probabilidad $\\frac{1}{2}$. En una rifa puedes ganar o no ganar, pero con un boleto de 200 "
                "no son igual de probables.\n\n"
                "Para evaluar una afirmación sigue tres pasos: calcula cada probabilidad, compáralas y explica tu decisión. Más probable no quiere decir seguro: "
                "lo menos probable también ocurre a veces."
            ),
            "cotidianos": (
                "- En una tómbola con 5 premios en 20 papelitos conviene más jugar que en una con 8 premios en 50.\n"
                "- Quien acertó 9 de 10 tiros es más efectivo que quien acertó 15 de 30, aunque tenga menos aciertos.\n"
                "- Al jugar ludo con dos dados, sumar 7 es más frecuente que sumar 2."
            ),
            "visuales": [
                {
                    "titulo": "Compara partes, no cantidades",
                    "visual": {
                        "tipo": "tabla", "titulo": "Bolas rojas en dos bolsas", "columnas": ["Bolsa", "Rojas", "Total", "Probabilidad"],
                        "filas": [["A", 4, 10, "0.4"], ["B", 3, 5, "0.6"]],
                    },
                    "texto": "La bolsa B tiene menos bolas rojas, pero una probabilidad mayor de sacar roja.",
                },
                {
                    "titulo": "Formas de obtener cada suma con dos dados",
                    "visual": {
                        "tipo": "barras", "titulo": "Parejas que dan cada suma", "x": ["2", "3", "4", "5", "6", "7", "8", "9", "10", "11", "12"],
                        "ejeX": "Suma", "ejeY": "Parejas", "series": [{"nombre": "Parejas", "valores": [1, 2, 3, 4, 5, 6, 5, 4, 3, 2, 1]}],
                        "alt": "Barras que crecen de 1 en la suma 2 hasta 6 en la suma 7 y decrecen hasta 1 en la suma 12",
                    },
                    "texto": "La suma 7 tiene la barra más alta: es la más probable, con $\\frac{6}{36}$.",
                },
            ],
            "simulador": "dados",
            "ejemplos": [
                {
                    "enunciado": "Se lanza un dado de 6 caras. Luis afirma: «Es más probable obtener un número par que un número menor que 3». ¿Tiene razón?",
                    "pasos": [
                        "**Entiende el problema.** Luis compara dos resultados del mismo dado: que salga par y que salga menor que 3. No basta con opinar. Calcularemos la probabilidad de cada uno, las compararemos y así decidiremos.",
                        "**Cuenta los casos posibles.** Pueden salir 1, 2, 3, 4, 5 o 6. Son 6 casos, todos con la misma posibilidad. Este total sirve para las dos probabilidades, porque es el mismo dado.",
                        "**Halla la probabilidad de un número par.** Los pares se dividen entre 2 sin que sobre nada. En el dado son 2, 4 y 6: 3 casos favorables de 6 posibles. La probabilidad es $\\frac{3}{6}$.",
                        "**Halla la probabilidad de un número menor que 3.** Son el 1 y el 2: 2 casos favorables de 6 posibles. La probabilidad es $\\frac{2}{6}$. Ojo: el 3 no cuenta, porque 3 no es menor que 3.",
                        "**Compara.** $\\frac{3}{6} > \\frac{2}{6}$. El signo $>$ se lee «es mayor que». Como las dos fracciones tienen el mismo total, 6, basta mirar los casos favorables: 3 es más que 2. El 2 cuenta en los dos grupos y está bien: son dos preguntas separadas.",
                        "**Comprueba.** Imagina 60 lanzamientos. Se esperan unos $\\frac{3}{6} \\times 60 = 30$ pares y unos $\\frac{2}{6} \\times 60 = 20$ menores que 3. El par sale más veces. Es lo más probable, aunque no es seguro en cada lanzamiento.",
                    ],
                    "respuesta": "Sí, Luis tiene razón: la probabilidad de obtener un par es $\\frac{3}{6}$ y la de obtener un número menor que 3 es $\\frac{2}{6}$.",
                },
                {
                    "enunciado": "Una tómbola tiene 24 papelitos en total y 6 de ellos tienen premio. Otra tiene 45 papelitos en total y 9 con premio. ¿En cuál es más probable ganar?",
                    "visual": {"tipo": "tabla", "titulo": "Papelitos de cada tómbola", "columnas": ["Tómbola", "Con premio", "Total"], "filas": [["Primera", 6, 24], ["Segunda", 9, 45]]},
                    "pasos": [
                        "**Entiende el problema.** En cada tómbola sacas un papelito sin mirar y ganas si tiene premio. Los totales son distintos: 24 y 45. Por eso no basta comparar 6 premios con 9; hay que ver qué parte de los papelitos tiene premio.",
                        "**Halla la probabilidad en la primera.** $\\frac{6}{24} = 6 \\div 24 = 0.25$. Arriba van los papelitos con premio (6) y abajo todos los papelitos (24). Ojo: los 24 ya incluyen a los 6 premiados; no los sumes otra vez.",
                        "**Halla la probabilidad en la segunda.** $\\frac{9}{45} = 9 \\div 45 = 0.2$. Hacemos lo mismo: 9 papelitos con premio entre los 45 que hay en total.",
                        "**Compara los decimales.** $0.25 > 0.20$, así que es más probable ganar en la primera. Escribimos 0.2 como 0.20 para comparar centésimos con centésimos: 25 es más que 20.",
                        "**Explica por qué engaña.** La segunda tiene más premios (9), pero están mezclados con muchos más papelitos sin premio. Lo que importa es la parte premiada, no la cantidad de premios.",
                        "**Comprueba.** Mira cada cuántos papelitos hay un premio. En la primera, $24 \\div 6 = 4$: 1 de cada 4. En la segunda, $45 \\div 9 = 5$: 1 de cada 5. Es más fácil ganar cuando hay un premio cada 4 papelitos.",
                    ],
                    "respuesta": "Es más probable ganar en la primera tómbola (0.25 contra 0.2), aunque tenga menos premios.",
                },
                {
                    "enunciado": "Se lanzan dos dados y se suman los puntos. ¿Es más probable obtener 5 o 10?",
                    "visual": {"tipo": "tabla", "titulo": "Suma de los dos dados (filas: primer dado; columnas: segundo dado)", "columnas": ["+", "1", "2", "3", "4", "5", "6"], "filas": [[1, 2, 3, 4, 5, 6, 7], [2, 3, 4, 5, 6, 7, 8], [3, 4, 5, 6, 7, 8, 9], [4, 5, 6, 7, 8, 9, 10], [5, 6, 7, 8, 9, 10, 11], [6, 7, 8, 9, 10, 11, 12]]},
                    "pasos": [
                        "**Entiende el problema.** Cada dado muestra un número del 1 al 6 y sumamos los dos. Una misma suma puede salir de varias formas. Es más probable la que se logra de más maneras, así que contaremos las parejas que dan 5 y las que dan 10.",
                        "**Cuenta los casos posibles.** $6 \\times 6 = 36$ parejas, todas con la misma posibilidad de salir. Por cada uno de los 6 números del primer dado hay 6 números del segundo. En la tabla, la fila es el primer dado, la columna es el segundo y la casilla es la suma.",
                        "**Cuenta las parejas que suman 5.** Son (1; 4), (2; 3), (3; 2) y (4; 1): 4 parejas de 36, o sea, $\\frac{4}{36}$. Ojo: (1; 4) y (4; 1) son distintas. En una, el primer dado saca 1; en la otra, saca 4.",
                        "**Cuenta las parejas que suman 10.** Son (4; 6), (5; 5) y (6; 4): 3 parejas de 36, es decir, $\\frac{3}{36}$. Ojo: (5; 5) se cuenta una sola vez, porque al cambiar el orden queda igual.",
                        "**Compara.** $\\frac{4}{36} > \\frac{3}{36}$. El total es el mismo, 36, así que gana la suma con más parejas: 4 es más que 3. Ojo: que 10 sea un número mayor que 5 no lo hace más probable.",
                        "**Comprueba.** Revisa que no falte ninguna pareja. Para sumar 5, el primer dado puede ser 1, 2, 3 o 4: son 4 opciones. Para sumar 10 debe ser 4, 5 o 6: son 3. Con un 3 faltarían $10 - 3 = 7$, y ningún dado tiene 7.",
                    ],
                    "respuesta": "Es más probable obtener 5: se logra con 4 de las 36 parejas, y la suma 10, con 3.",
                },
            ],
            "resumen": (
                "- Mismo total: compara los casos favorables.\n"
                "- Totales distintos: compara las fracciones o los decimales.\n"
                "- Con dos dados, cuenta parejas ordenadas.\n"
                "- Dos opciones no siempre significan mitad y mitad.\n"
                "- Más probable no es lo mismo que seguro."
            ),
            "repaso": "Mañana explica por qué 3 de 5 es mejor que 4 de 10. En tres días, escribe las parejas de la suma 8 y la suma 4 y compáralas.",
        },
        "alternativa": {
            "titulo": "Haz que las dos bolsas tengan el mismo total",
            "explicacion": (
                "Comparar 3 de 5 con 4 de 10 parece difícil porque los totales no coinciden. La solución es agrandar una bolsa sin cambiar su mezcla.\n\n"
                "Toma la bolsa con 3 rojas de 5 e imagina que juntas **dos bolsas iguales**. Ahora tienes 6 rojas de 10. La mezcla es la misma, así que la "
                "probabilidad no cambió. Pero la comparación ya es fácil: 6 de 10 contra 4 de 10. Gana la primera.\n\n"
                "Prueba con 2 de 3 y 5 de 9. Si triplicas la primera, tienes 6 de 9. Entonces 6 de 9 contra 5 de 9: es más probable en la primera.\n\n"
                "¿Y si ninguno de los totales es múltiplo del otro? Agranda las dos. Para 1 de 4 y 2 de 6, llega hasta 12: $\\frac{3}{12}$ y $\\frac{4}{12}$. "
                "Ahora se ve que la segunda es mayor. Es lo mismo que haces al buscar fracciones equivalentes."
            ),
            "visuales": [
                {
                    "titulo": "3 de 5 es igual que 6 de 10",
                    "visual": {"tipo": "urna", "bolas": {"roja": 6, "azul": 4}, "alt": "Bolsa con 6 bolas rojas y 4 azules"},
                    "texto": "Dos bolsas de 3 rojas y 2 azules forman esta bolsa. La mezcla, y por eso la probabilidad, es la misma.",
                }
            ],
            "ejemplos": [
                {
                    "enunciado": "Rosa acertó 7 de 10 lanzamientos en el juego de sapo y Mateo acertó 13 de 20. ¿Quién tiene mayor probabilidad estimada de acertar?",
                    "visual": {"tipo": "tabla", "titulo": "Juego de sapo", "columnas": ["Jugador", "Aciertos", "Lanzamientos"], "filas": [["Rosa", 7, 10], ["Mateo", 13, 20]]},
                    "pasos": [
                        "**Entiende el problema.** «Estimada» quiere decir calculada con lo que ya pasó: los aciertos de cada uno. Pero Rosa lanzó 10 veces y Mateo, 20. Sería injusto comparar 7 con 13. Igualaremos los totales, como con las dos bolsas.",
                        "**Busca un total común.** $10 \\times 2 = 20$. Si duplicamos los lanzamientos de Rosa, llegamos a 20, los mismos que hizo Mateo. Por eso basta agrandar los datos de ella.",
                        "**Duplica los datos de Rosa.** $7 \\times 2 = 14$ aciertos. 7 de 10 equivale a 14 de 20. Es como juntar dos registros iguales. Ojo: hay que duplicar los dos números; si solo cambias el total, cambias su puntería.",
                        "**Compara con el mismo total.** Rosa tendría 14 de 20 y Mateo tiene 13 de 20. Como 14 es mayor que 13, la probabilidad estimada de Rosa es mayor, por poca diferencia.",
                        "**Comprueba.** Usa decimales, sin agrandar nada. Rosa: $7 \\div 10 = 0.7$. Mateo: $13 \\div 20 = 0.65$. Como 0.70 es mayor que 0.65, otra vez gana Rosa, aunque tenga menos aciertos en total.",
                    ],
                    "respuesta": "Rosa tiene mayor probabilidad estimada de acertar: 0.7 contra 0.65 de Mateo.",
                },
            ],
            "resumen": "- Agranda las cantidades hasta igualar los totales.\n- Con el mismo total, gana quien tiene más casos favorables.\n- Comprueba con decimales.",
        },
    },
]
