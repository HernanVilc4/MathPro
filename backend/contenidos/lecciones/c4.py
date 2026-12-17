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
                    "pasos": [
                        "Casos posibles: $4 + 6 + 10 = 20$ caramelos.",
                        "Casos favorables: 6 caramelos de fresa.",
                        "Fracción: $\\frac{6}{20} = \\frac{3}{10}$.",
                        "Decimal: $3 \\div 10 = 0.3$.",
                    ],
                    "respuesta": "$\\frac{3}{10}$, es decir, 0.3.",
                },
                {
                    "enunciado": "Se lanza un dado de 6 caras. ¿Cuál es la probabilidad de obtener un número mayor que 4?",
                    "pasos": [
                        "Casos posibles: 1, 2, 3, 4, 5 y 6. Son 6.",
                        "Casos favorables: 5 y 6. El 4 no cuenta, porque se pide «mayor que 4». Son 2.",
                        "Probabilidad: $\\frac{2}{6} = \\frac{1}{3} \\approx 0.33$.",
                    ],
                    "respuesta": "$\\frac{1}{3}$, aproximadamente 0.33.",
                },
                {
                    "enunciado": (
                        "En un juego, la probabilidad de ganar un llavero es $\\frac{1}{4}$ y la de ganar un polo es 0.1. Solo se gana un premio "
                        "por jugada. ¿Cuál es la probabilidad de no ganar nada?"
                    ),
                    "pasos": [
                        "Se pasa la fracción a decimal: $\\frac{1}{4} = 0.25$.",
                        "Probabilidad de ganar algo: $0.25 + 0.1 = 0.35$.",
                        "Todas las probabilidades suman 1: $1 - 0.35 = 0.65$.",
                    ],
                    "respuesta": "0.65",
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
                    "pasos": [
                        "Dibuja una barra y pártela en 10 trozos, uno por tarjeta.",
                        "Escribe un número en cada trozo: 1, 2, 3, 4, 5, 6, 7, 8, 9, 10.",
                        "Pinta los múltiplos de 3: el 3, el 6 y el 9.",
                        "Cuenta los trozos pintados: son 3 de 10, es decir, $\\frac{3}{10}$.",
                        "Cada trozo vale 0.1, así que tres trozos valen $0.1 + 0.1 + 0.1 = 0.3$.",
                    ],
                    "respuesta": "$\\frac{3}{10} = 0.3$",
                }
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
                    "enunciado": "En una encuesta a 40 estudiantes, 14 prefieren fútbol, 11 vóley, 9 básquet y el resto natación. ¿Qué porcentaje prefiere natación?",
                    "pasos": [
                        "Respuestas conocidas: $14 + 11 + 9 = 34$.",
                        "Natación: $40 - 34 = 6$ estudiantes.",
                        "Porcentaje: $6 \\div 40 \\times 100 = 15$ %.",
                    ],
                    "respuesta": "15 %",
                },
                {
                    "enunciado": "En un aula, 5 estudiantes leyeron 1 libro, 8 leyeron 2, 4 leyeron 3 y 3 leyeron 4. ¿Cuál es la media de libros leídos?",
                    "pasos": [
                        "Total de libros: $1(5) + 2(8) + 3(4) + 4(3) = 5 + 16 + 12 + 12 = 45$.",
                        "Total de estudiantes: $5 + 8 + 4 + 3 = 20$.",
                        "Media: $45 \\div 20 = 2.25$.",
                    ],
                    "respuesta": "2.25 libros por estudiante",
                },
                {
                    "enunciado": "Con los mismos datos del ejemplo anterior (1 libro: 5 estudiantes; 2: 8; 3: 4; 4: 3), ¿cuál es la mediana?",
                    "pasos": [
                        "Hay 20 datos, así que el centro está entre las posiciones 10 y 11.",
                        "Frecuencias acumuladas: 5, 13, 17, 20.",
                        "Las posiciones de la 6 a la 13 tienen el valor 2; ahí están la 10 y la 11.",
                        "Mediana: $(2 + 2) \\div 2 = 2$.",
                    ],
                    "respuesta": "2 libros",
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
                    "pasos": [
                        "Escribe la lista completa: 12, 12, 13, 13, 13, 16.",
                        "Cuenta los datos: son 6. No son 3, aunque la tabla tenga 3 filas.",
                        "Suma la lista: $12 + 12 + 13 + 13 + 13 + 16 = 79$.",
                        "Divide entre 6: $79 \\div 6 \\approx 13.2$.",
                        "Comprueba con la forma corta: $12(2) + 13(3) + 16(1) = 24 + 39 + 16 = 79$.",
                    ],
                    "respuesta": "Aproximadamente 13.2 años",
                }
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
                    "pasos": [
                        "0.15 está más cerca de 0 que de 1.",
                        "Equivale a 15 de cada 100 viajes.",
                        "Es poco probable, pero no imposible.",
                    ],
                    "respuesta": "Lo más esperable es que viaje de pie, aunque en unos 15 de cada 100 viajes encontrará asiento.",
                },
                {
                    "enunciado": "En un juego, la probabilidad de ganar es $\\frac{1}{5}$. Si juegan 80 personas, ¿cuántos ganadores se esperan?",
                    "pasos": [
                        "$\\frac{1}{5}$ significa 1 ganador por cada 5 jugadas.",
                        "$\\frac{1}{5} \\times 80 = 16$.",
                        "Es un valor esperado: el resultado real puede ser algo mayor o menor.",
                    ],
                    "respuesta": "Aproximadamente 16 ganadores",
                },
                {
                    "enunciado": "Una bolsa tiene 10 bolas, unas verdes y otras blancas. Al sacar y devolver una bola 300 veces, salió verde 208 veces. ¿Cuántas verdes hay, probablemente?",
                    "pasos": [
                        "Frecuencia relativa: $208 \\div 300 \\approx 0.69$.",
                        "Con 10 bolas: $0.69 \\times 10 = 6.9$.",
                        "El número entero más cercano es 7.",
                    ],
                    "respuesta": "Lo más razonable es pensar que hay 7 bolas verdes.",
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
                    "pasos": [
                        "Imagina 100 semillas: germinan unas 90 y no germinan unas 10.",
                        "El valor 0.9 está cerca de 1: es muy probable que una semilla germine, pero no es seguro.",
                        "Ahora aplica la misma parte a 60 semillas: $0.9 \\times 60$.",
                        "$0.9 \\times 60 = 54$.",
                        "Revisa si tiene sentido: 54 es casi 60, como se esperaba.",
                    ],
                    "respuesta": "Unas 54 plantas",
                }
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
                    "pasos": ["Lectura del sábado: 110.", "Lectura del domingo: 95.", "Diferencia: $110 - 95 = 15$."],
                    "respuesta": "15 visitantes más",
                },
                {
                    "enunciado": "La línea de ventas de una bodega pasa por 30 (marzo), 45 (abril), 50 (mayo) y 70 (junio). ¿En qué tramo fue mayor el aumento?",
                    "pasos": [
                        "De marzo a abril: $45 - 30 = 15$.",
                        "De abril a mayo: $50 - 45 = 5$.",
                        "De mayo a junio: $70 - 50 = 20$.",
                        "El mayor de los tres es 20.",
                    ],
                    "respuesta": "De mayo a junio",
                },
                {
                    "enunciado": "Una biblioteca prestó 80 libros en marzo y 100 en agosto. ¿En qué porcentaje aumentaron los préstamos?",
                    "pasos": [
                        "Aumento: $100 - 80 = 20$ libros.",
                        "Se compara con el valor inicial, que es 80.",
                        "$20 \\div 80 \\times 100 = 25$ %.",
                    ],
                    "respuesta": "Aumentaron 25 %",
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
                    "enunciado": "Yadira registra los litros de agua de un tanque: 8:00, 40; 9:00, 70; 10:00, 70; 11:00, 25. Describe lo que pasó y halla el mayor cambio.",
                    "pasos": [
                        "Camina de 8:00 a 9:00: subes de 40 a 70. El tanque ganó $70 - 40 = 30$ litros.",
                        "De 9:00 a 10:00 el camino es plano: no entró ni salió agua.",
                        "De 10:00 a 11:00 bajas de 70 a 25: se gastaron $70 - 25 = 45$ litros.",
                        "Compara los cambios: 30, 0 y 45.",
                        "El mayor cambio es la bajada de 45 litros. El mayor **aumento** es 30.",
                    ],
                    "respuesta": "El mayor cambio fue una disminución de 45 litros, entre las 10:00 y las 11:00.",
                }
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
                        "Pares: 2, 4 y 6. Probabilidad: $\\frac{3}{6}$.",
                        "Menores que 3: 1 y 2. Probabilidad: $\\frac{2}{6}$.",
                        "$\\frac{3}{6} > \\frac{2}{6}$.",
                    ],
                    "respuesta": "Sí, tiene razón.",
                },
                {
                    "enunciado": "Una tómbola tiene 6 premios en 24 papelitos y otra tiene 9 premios en 45. ¿En cuál es más probable ganar?",
                    "pasos": [
                        "Primera: $\\frac{6}{24} = 0.25$.",
                        "Segunda: $\\frac{9}{45} = 0.2$.",
                        "Como $0.25 > 0.2$, conviene la primera, aunque tenga menos premios.",
                    ],
                    "respuesta": "En la primera tómbola",
                },
                {
                    "enunciado": "Se lanzan dos dados y se suman los puntos. ¿Es más probable obtener 5 o 10?",
                    "pasos": [
                        "Suma 5: (1; 4), (2; 3), (3; 2) y (4; 1). Son 4 parejas de 36.",
                        "Suma 10: (4; 6), (5; 5) y (6; 4). Son 3 parejas de 36.",
                        "$\\frac{4}{36} > \\frac{3}{36}$.",
                    ],
                    "respuesta": "Es más probable obtener 5.",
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
                    "pasos": [
                        "Los totales son 10 y 20: no se pueden comparar los aciertos directamente.",
                        "Duplica los registros de Rosa: 7 de 10 equivale a 14 de 20.",
                        "Ahora compara 14 de 20 con 13 de 20.",
                        "14 es mayor que 13, así que Rosa es más efectiva.",
                        "Comprueba con decimales: $7 \\div 10 = 0.7$ y $13 \\div 20 = 0.65$.",
                    ],
                    "respuesta": "Rosa, aunque tenga menos aciertos en total",
                }
            ],
            "resumen": "- Agranda las cantidades hasta igualar los totales.\n- Con el mismo total, gana quien tiene más casos favorables.\n- Comprueba con decimales.",
        },
    },
]
