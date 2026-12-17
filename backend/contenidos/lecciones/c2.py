"""Unidades y lecciones de la competencia 2: regularidad, equivalencia y cambio."""

UNIDADES = [
    {
        "desempeno": "C2.1",
        "titulo": "Dos incógnitas, dos ecuaciones",
        "objetivo": "Al terminar podrás elegir el procedimiento más conveniente para resolver un sistema de dos ecuaciones con dos incógnitas y comprobar su solución.",
        "previos": ["Resolver ecuaciones lineales con una incógnita", "Operar con números enteros y fracciones", "Ubicar puntos en el plano cartesiano"],
        "leccion": {
            "titulo": "Cómo elegir el método para resolver un sistema",
            "explicacion": r"""Una ecuación con dos incógnitas, como $x + y = 10$, tiene muchas soluciones: $(1;\, 9)$, $(4;\, 6)$, $(7;\, 3)$... Si agregas otra condición, por ejemplo $x - y = 4$, solo un par cumple las dos: $(7;\, 3)$. A las dos ecuaciones juntas se les llama **sistema**, y su solución es el par que cumple ambas.

Hay tres procedimientos para resolverlo. Los tres llegan al mismo resultado, pero según el sistema uno resulta más corto que otro.

- **Sustitución**: conviene cuando una incógnita ya está despejada o es fácil despejarla. En $y = 2x$ y $x + y = 12$, cambias $y$ por $2x$ y queda $3x = 12$.
- **Reducción**: conviene cuando una incógnita tiene coeficientes iguales u opuestos. En $3x + 2y = 16$ y $5x - 2y = 8$, sumas las ecuaciones, $y$ desaparece y queda $8x = 24$.
- **Método gráfico**: dibujas las dos rectas y buscas dónde se cortan. Sirve para ver la solución y para estimarla.

**¿Siempre hay una solución?** No. Si las rectas son paralelas, el sistema no tiene solución. Si las dos ecuaciones representan la misma recta, tiene infinitas.

Cuando termines, reemplaza el par en **las dos** ecuaciones. Comprobar una sola no basta, porque muchos pares cumplen una y fallan en la otra.""",
            "cotidianos": """- En una feria escolar sabes cuántas entradas se vendieron y cuánto dinero se juntó, pero no cuántas fueron de adulto y cuántas de estudiante.
- En un paradero cuentas vehículos y ruedas para saber cuántos son autos y cuántos son mototaxis.
- Dos amigos compran jugos y panes en el mismo puesto, y con los dos totales averiguas el precio de cada producto.""",
            "visuales": [
                {
                    "titulo": "La solución es el punto de corte",
                    "visual": {"tipo": "plano", "rango": [-2, 10, -5, 11], "rectas": [{"m": -1, "b": 10, "etiqueta": "x + y = 10"}, {"m": 1, "b": -4, "etiqueta": "x - y = 4"}],
                               "puntos": [{"x": 7, "y": 3, "etiqueta": "(7; 3)"}], "alt": "Dos rectas que se cortan en el punto (7; 3)."},
                    "texto": "Cada recta reúne todos los pares que cumplen una ecuación. Solo el punto $(7;\\, 3)$ está en las dos.",
                },
                {
                    "titulo": "Un sistema sin solución",
                    "visual": {"tipo": "plano", "rango": [-5, 5, -6, 8], "rectas": [{"m": 1, "b": 3, "etiqueta": "y = x + 3"}, {"m": 1, "b": -2, "etiqueta": "y = x - 2"}],
                               "alt": "Dos rectas paralelas que no se cortan."},
                    "texto": "Las rectas tienen la misma inclinación y nunca se cortan: ningún par cumple las dos ecuaciones.",
                },
            ],
            "simulador": "sistemas",
            "ejemplos": [
                {
                    "enunciado": r"Resuelve por sustitución: $\begin{cases} y = 2x - 1 \\ 3x + y = 14 \end{cases}$",
                    "pasos": [
                        "La primera ecuación ya tiene $y$ despejada, así que conviene la sustitución.",
                        "Cambia $y$ por $2x - 1$ en la segunda: $3x + (2x - 1) = 14$.",
                        "Reduce: $5x - 1 = 14$, entonces $5x = 15$ y $x = 3$.",
                        "Halla $y$: $y = 2(3) - 1 = 5$.",
                        "Comprueba en la segunda: $3(3) + 5 = 14$.",
                    ],
                    "respuesta": r"$(3;\, 5)$",
                },
                {
                    "enunciado": r"Resuelve por reducción: $\begin{cases} 2x + 3y = 13 \\ 4x - 3y = -1 \end{cases}$",
                    "pasos": [
                        "Los términos $3y$ y $-3y$ son opuestos: conviene sumar las ecuaciones.",
                        "Suma: $6x = 12$, entonces $x = 2$.",
                        "Reemplaza en la primera: $2(2) + 3y = 13$, entonces $3y = 9$ e $y = 3$.",
                        "Comprueba en la segunda: $4(2) - 3(3) = -1$.",
                    ],
                    "respuesta": r"$(2;\, 3)$",
                },
                {
                    "enunciado": "Por 2 kg de papa y 3 kg de arroz se pagan S/ 23. Por 4 kg de papa y 1 kg de arroz se pagan S/ 21. ¿Cuánto cuesta el kilo de cada producto?",
                    "pasos": [
                        r"Sea $x$ el precio del kilo de papa e $y$ el del arroz: $\begin{cases} 2x + 3y = 23 \\ 4x + y = 21 \end{cases}$",
                        "Multiplica la primera por 2 para igualar los coeficientes de $x$: $4x + 6y = 46$.",
                        "Resta la segunda: $5y = 25$, entonces $y = 5$.",
                        "Reemplaza en la segunda: $4x + 5 = 21$, entonces $x = 4$.",
                        "Comprueba en la primera: $2(4) + 3(5) = 23$.",
                    ],
                    "respuesta": "La papa cuesta S/ 4 el kilo y el arroz, S/ 5.",
                },
            ],
            "resumen": """- La solución de un sistema es el par que cumple las dos ecuaciones.
- Sustitución: útil si una incógnita está despejada.
- Reducción: útil si hay coeficientes iguales u opuestos, o si puedes igualarlos multiplicando.
- En el gráfico, la solución es el punto donde se cortan las rectas.
- Rectas paralelas: sin solución. Misma recta: infinitas soluciones.""",
            "repaso": "Mañana resuelve un sistema por dos métodos distintos y comprueba que coincidan. Si te cuesta despejar, repasa antes las soluciones de ecuaciones lineales (C2.4).",
        },
        "alternativa": {
            "titulo": "Un sistema como un acertijo de dos pistas",
            "explicacion": """Piensa en un sistema como un acertijo con dos pistas. Ninguna alcanza por sí sola, pero juntas dejan una sola respuesta.

**Pista 1**: dos números suman 12. **Pista 2**: el primero es 4 más que el segundo.

Haz una tabla con pares que cumplan la primera pista y revisa la segunda en cada fila. Con 10 y 2 la diferencia es 8; con 9 y 3 es 6; con 8 y 4 es 4. ¡Ese es!

La tabla muestra qué significa resolver un sistema: descartar pares hasta encontrar el que cumple las dos condiciones. Los métodos algebraicos hacen lo mismo, pero más rápido.

Para escribir las ecuaciones, pregúntate siempre:

- ¿Qué dos cantidades no conozco? Dales una letra.
- ¿Qué dice la primera pista? Escríbela con esas letras.
- ¿Qué dice la segunda? Escríbela también.""",
            "visuales": [
                {
                    "titulo": "Probar pares que suman 12",
                    "visual": {"tipo": "tabla", "titulo": "Pista 1: suman 12", "columnas": ["Primero", "Segundo", "Diferencia"],
                               "filas": [["11", "1", "10"], ["10", "2", "8"], ["9", "3", "6"], ["8", "4", "4"], ["7", "5", "2"]]},
                    "texto": "Todas las filas cumplen la primera pista. Solo una cumple también que la diferencia sea 4.",
                }
            ],
            "ejemplos": [
                {
                    "enunciado": "En un corral hay gallinas y cuyes. Se cuentan 10 cabezas y 28 patas. ¿Cuántos cuyes hay?",
                    "pasos": [
                        "Cantidades desconocidas: gallinas $g$ y cuyes $c$.",
                        "Pista 1, las cabezas: $g + c = 10$.",
                        "Pista 2, las patas: $2g + 4c = 28$, porque una gallina tiene 2 patas y un cuy tiene 4.",
                        "Imagina que los 10 animales fueran gallinas: habría $10 \\times 2 = 20$ patas. Faltan $28 - 20 = 8$.",
                        "Cada cuy aporta 2 patas más que una gallina: $8 \\div 2 = 4$ cuyes.",
                        "Comprueba: 4 cuyes y 6 gallinas son 10 cabezas y $4(4) + 6(2) = 28$ patas.",
                    ],
                    "respuesta": "Hay 4 cuyes y 6 gallinas.",
                }
            ],
            "resumen": "- Cada ecuación es una pista.\n- La respuesta debe cumplir las dos.\n- Si te trabas, haz una tabla con pares que cumplan la primera pista.",
        },
    },
    {
        "desempeno": "C2.2",
        "titulo": "De los datos a la función",
        "objetivo": "Al terminar podrás reconocer si una relación es una función y escribir su regla a partir de una tabla, un gráfico o una situación.",
        "previos": ["Calcular el valor de una expresión al reemplazar $x$", "Leer tablas de dos columnas", "Ubicar puntos en el plano cartesiano"],
        "leccion": {
            "titulo": "Cómo se forma una función",
            "explicacion": """Una **función** relaciona dos cantidades de modo que a cada valor de la primera, $x$, le corresponde **un solo** valor de la segunda, $y$. Por ejemplo, el costo de un viaje en mototaxi depende de los kilómetros: para un mismo recorrido siempre hay un único costo.

Para formar la regla de una función lineal necesitas dos datos:

- **Razón de cambio**: cuánto varía $y$ cuando $x$ aumenta 1. En la regla es el número que multiplica a $x$.
- **Valor inicial**: cuánto vale $y$ cuando $x = 0$. En la regla es el número que se suma o se resta.

Si una mototaxi cobra S/ 3 al subir y S/ 2 por kilómetro, la razón de cambio es 2 y el valor inicial es 3. La regla es $y = 2x + 3$. Para 5 km: $y = 2(5) + 3 = 13$ soles.

**Desde una tabla** divides el cambio de $y$ entre el cambio de $x$. Si a 2 km les corresponden S/ 7 y a 6 km, S/ 15, entonces $(15 - 7) \\div (6 - 2) = 2$ soles por kilómetro.

**Desde un gráfico** lees dónde corta la recta al eje $y$ y cuánto sube o baja al avanzar una unidad.

Cuidado: que un valor de $y$ se repita no impide que sea función. Lo que no puede pasar es que un mismo $x$ tenga dos resultados.""",
            "cotidianos": """- El recibo de agua tiene un cargo fijo y un monto que depende del consumo.
- La altura de una planta de quinua aumenta casi lo mismo cada semana durante su crecimiento.
- La batería de un celular disminuye según las horas de uso.""",
            "visuales": [
                {
                    "titulo": "La tabla muestra el cambio",
                    "visual": {"tipo": "tabla", "titulo": "Costo de la mototaxi", "columnas": ["Kilómetros (x)", "Costo en soles (y)"], "filas": [["0", "3"], ["1", "5"], ["2", "7"], ["3", "9"], ["4", "11"]]},
                    "texto": "Cada kilómetro aumenta el costo en S/ 2. En la fila de $x = 0$ está el valor inicial, S/ 3.",
                },
                {
                    "titulo": "El gráfico muestra lo mismo",
                    "visual": {"tipo": "plano", "rango": [-1, 6, -1, 14], "rectas": [{"m": 2, "b": 3, "etiqueta": "y = 2x + 3"}],
                               "puntos": [{"x": 0, "y": 3, "etiqueta": "(0; 3)"}, {"x": 1, "y": 5, "etiqueta": "(1; 5)"}], "alt": "Recta que corta al eje y en 3 y sube 2 unidades por cada unidad de x."},
                    "texto": "La recta corta al eje $y$ en 3 y sube 2 unidades cada vez que avanzas 1 hacia la derecha.",
                },
            ],
            "simulador": "funciones",
            "ejemplos": [
                {
                    "enunciado": "Un gasfitero cobra S/ 25 por la visita y S/ 15 por cada hora. Escribe la función del costo y calcula cuánto cobra por 4 horas.",
                    "pasos": [
                        "Lo que se repite por cada hora es S/ 15: multiplica a $x$.",
                        "Lo que se paga una sola vez es S/ 25: se suma.",
                        "La función es $y = 15x + 25$.",
                        "Para 4 horas: $y = 15(4) + 25 = 85$.",
                    ],
                    "respuesta": "$y = 15x + 25$; por 4 horas cobra S/ 85.",
                },
                {
                    "enunciado": "Un tanque contiene 50 litros a los 2 minutos y 95 litros a los 5 minutos. Si se llena de manera constante, ¿qué función da los litros según los minutos?",
                    "pasos": [
                        r"Razón de cambio: $\frac{95 - 50}{5 - 2} = \frac{45}{3} = 15$ litros por minuto.",
                        "Valor inicial: a los 2 minutos ya entraron $15 \\times 2 = 30$ litros, así que al inicio había $50 - 30 = 20$.",
                        "La función es $y = 15x + 20$.",
                        "Comprueba con 5 minutos: $15(5) + 20 = 95$.",
                    ],
                    "respuesta": "$y = 15x + 20$",
                },
                {
                    "enunciado": r"¿El conjunto $\{(1;\, 4),\ (2;\, 4),\ (3;\, 7),\ (2;\, 9)\}$ representa una función?",
                    "pasos": [
                        "Revisa las primeras componentes: 1, 2, 3 y 2. El 2 se repite.",
                        "A $x = 2$ le corresponden dos valores distintos: 4 y 9.",
                        "El 4 también se repite como segundo valor, pero eso sí está permitido.",
                    ],
                    "respuesta": "No es función, porque $x = 2$ tiene dos imágenes.",
                },
            ],
            "resumen": """- En una función, cada $x$ tiene un único $y$.
- La razón de cambio es $\\frac{\\text{cambio de } y}{\\text{cambio de } x}$.
- El valor inicial es el valor de $y$ cuando $x = 0$.
- En $y = mx + b$, $m$ es la razón de cambio y $b$ el valor inicial.
- Comprueba la regla con **todas** las filas de la tabla.""",
            "repaso": "En tres días busca una tarifa con cobro fijo y cobro por unidad, escribe su función y calcula tres valores. Si el cobro fijo fuera cero, revisa la unidad de proporciones (C2.5).",
        },
        "alternativa": {
            "titulo": "La función como una máquina",
            "explicacion": """Imagina una máquina. Por un lado entra un número $x$; adentro se le aplica siempre la misma receta, y por el otro lado sale un número $y$. Si hoy entra un 3 y sale un 10, mañana también saldrá 10 cuando entre 3. Por eso decimos que cada entrada tiene **una sola** salida.

Tu trabajo es descubrir la receta mirando entradas y salidas:

- **Primero**, mira qué pasa cuando la entrada sube de uno en uno. Si la salida sube siempre 3, la receta empieza con «multiplica por 3».
- **Después**, multiplica la entrada por ese número y compara con la salida. Lo que falta o sobra es la segunda parte de la receta.

Ejemplo: entran 1, 2, 3 y salen 5, 8, 11. Sube de 3 en 3, así que multiplicas por 3. Con la entrada 1 obtienes 3, pero salió 5: faltan 2. La receta es «multiplica por 3 y suma 2», es decir, $y = 3x + 2$.

Antes de confiar en la receta, pruébala con otra entrada.""",
            "visuales": [
                {
                    "titulo": "Entradas y salidas de la máquina",
                    "visual": {"tipo": "tabla", "titulo": "¿Cuál es la receta?", "columnas": ["Entra (x)", "Multiplica por 3", "Sale (y)"], "filas": [["1", "3", "5"], ["2", "6", "8"], ["3", "9", "11"], ["4", "12", "14"]]},
                    "texto": "Compara la segunda columna con la tercera: en todas las filas faltan 2.",
                }
            ],
            "ejemplos": [
                {
                    "enunciado": "En una máquina entran 1, 2, 3 y 4, y salen 9, 13, 17 y 21. ¿Qué saldrá si entra un 10?",
                    "pasos": [
                        "Mira los saltos de la salida: $13 - 9 = 4$, $17 - 13 = 4$, $21 - 17 = 4$. La receta empieza con «multiplica por 4».",
                        "Con la entrada 1: $4 \\times 1 = 4$, pero salió 9. Faltan $9 - 4 = 5$.",
                        "La receta es «multiplica por 4 y suma 5»: $y = 4x + 5$.",
                        "Pruébala con la entrada 3: $4(3) + 5 = 17$. Funciona.",
                        "Para la entrada 10: $4(10) + 5 = 45$.",
                    ],
                    "respuesta": "Saldrá 45.",
                }
            ],
            "resumen": "- El salto de la salida te dice por cuánto multiplicar.\n- Lo que falta o sobra es el número que se suma o se resta.\n- La misma entrada siempre da la misma salida.",
        },
    },
    {
        "desempeno": "C2.3",
        "titulo": "Reducir expresiones con baldosas y áreas",
        "objetivo": "Al terminar podrás representar expresiones algebraicas con baldosas o rectángulos y elegir la representación que te ayude a reducirlas.",
        "previos": ["Sumar y restar números enteros", "Calcular el perímetro y el área de un rectángulo", "Reconocer el coeficiente y la parte literal de un término"],
        "leccion": {
            "titulo": "Ver el álgebra: baldosas y modelo de área",
            "explicacion": """Reducir una expresión es escribirla con menos términos sin cambiar su valor. Dos representaciones gráficas te ayudan a hacerlo y a entender por qué funciona.

**Baldosas algebraicas.** Cada término es una figura:

- Un cuadrado grande de lado $x$ tiene área $x^2$.
- Una barra de lados $x$ y 1 tiene área $x$.
- Un cuadradito de lado 1 tiene área 1.

Solo puedes juntar figuras iguales. Por eso $3x + 2x = 5x$, pero $3x + 2$ no se puede reducir más: son tres barras y dos cuadraditos.

Los términos negativos se representan con otro color. Una pieza positiva y una negativa del mismo tipo forman un **par cero** y se retiran. En $5x - 2x$ hay dos pares cero y quedan $3x$.

**Modelo de área.** Sirve para los productos. El área de un rectángulo de lados $x + 3$ y $x + 2$ se divide en cuatro regiones: $x^2$, $3x$, $2x$ y $6$. Al sumarlas: $(x + 3)(x + 2) = x^2 + 5x + 6$.

**¿Cuál elegir?** Usa baldosas cuando debas sumar o restar términos. Usa el modelo de área cuando haya un producto de dos lados o quieras descubrir esos lados.

Para comprobar, dale un valor a $x$: las dos expresiones deben dar el mismo resultado.""",
            "cotidianos": """- Para cercar un biohuerto se suman los cuatro lados, aunque uno de ellos todavía dependa de $x$.
- Al ampliar un salón por dos lados, el piso nuevo se divide en regiones como en el modelo de área.
- En el inventario de una bodega se juntan cajas con cajas y unidades con unidades.""",
            "visuales": [
                {
                    "titulo": "Una expresión con baldosas",
                    "visual": {"tipo": "baldosas", "x2": 1, "x": 3, "u": 2, "alt": "Baldosas: un cuadrado grande, tres barras y dos unidades."},
                    "texto": "Un cuadrado grande, tres barras y dos unidades representan $x^2 + 3x + 2$.",
                },
                {
                    "titulo": "El producto como área",
                    "visual": {
                        "tipo": "geometria",
                        "formas": [
                            {"t": "poligono", "p": [[0, 0], [5, 0], [5, 5], [0, 5]], "relleno": "color"},
                            {"t": "poligono", "p": [[5, 0], [8, 0], [8, 5], [5, 5]], "relleno": "suave"},
                            {"t": "poligono", "p": [[0, 5], [5, 5], [5, 7], [0, 7]], "relleno": "suave"},
                            {"t": "poligono", "p": [[5, 5], [8, 5], [8, 7], [5, 7]], "relleno": "hueco"},
                        ],
                        "etiquetas": [
                            {"x": 2.5, "y": -0.7, "texto": "x"}, {"x": 6.5, "y": -0.7, "texto": "3"}, {"x": -0.7, "y": 2.5, "texto": "x"}, {"x": -0.7, "y": 6, "texto": "2"},
                            {"x": 2.5, "y": 2.5, "texto": "x²"}, {"x": 6.5, "y": 2.5, "texto": "3x"}, {"x": 2.5, "y": 6, "texto": "2x"}, {"x": 6.5, "y": 6, "texto": "6"},
                        ],
                        "alt": "Rectángulo de lados x más 3 y x más 2, dividido en regiones de áreas x al cuadrado, 3x, 2x y 6.",
                    },
                    "texto": "Las regiones $3x$ y $2x$ son términos semejantes. El área total es $x^2 + 5x + 6$.",
                },
                {
                    "titulo": "Piezas negativas",
                    "visual": {"tipo": "baldosas", "x2": 0, "x": -2, "u": 4, "alt": "Baldosas: dos barras negativas y cuatro unidades positivas."},
                    "texto": "Las barras de otro color son negativas. El grupo representa $-2x + 4$.",
                },
            ],
            "simulador": "baldosas",
            "ejemplos": [
                {
                    "enunciado": "Reduce $4x + 3 - 2x + 5$ con baldosas.",
                    "pasos": [
                        "Coloca 4 barras positivas, 2 barras negativas y 8 unidades positivas ($3 + 5$).",
                        "Retira 2 pares cero de barras: quedan $4x - 2x = 2x$.",
                        "Las unidades no se juntan con las barras: quedan $2x + 8$.",
                        "Comprueba con $x = 1$: $4 + 3 - 2 + 5 = 10$ y $2(1) + 8 = 10$.",
                    ],
                    "respuesta": "$2x + 8$",
                },
                {
                    "enunciado": "Un biohuerto rectangular mide $x + 4$ metros de largo y 3 metros de ancho. ¿Qué expresión reducida da su perímetro?",
                    "pasos": [
                        "Suma los cuatro lados: $(x + 4) + 3 + (x + 4) + 3$.",
                        "Junta los términos con $x$: $x + x = 2x$.",
                        "Junta los números: $4 + 3 + 4 + 3 = 14$.",
                    ],
                    "respuesta": "$2x + 14$ metros",
                },
                {
                    "enunciado": "Con un cuadrado $x^2$, 7 barras $x$ y 10 unidades se arma un rectángulo completo. ¿Cuánto miden sus lados?",
                    "pasos": [
                        "Las 10 unidades forman un rectángulo en la esquina: puede ser de 1 por 10 o de 2 por 5.",
                        "Las barras se reparten en los dos lados, así que esos números deben sumar 7.",
                        "Solo $2 + 5 = 7$. Los lados son $x + 2$ y $x + 5$.",
                        "Comprueba: $x^2 + 2x + 5x + 10 = x^2 + 7x + 10$.",
                    ],
                    "respuesta": "$(x + 2)(x + 5)$",
                },
            ],
            "resumen": """- Solo se juntan términos semejantes: piezas de la misma forma.
- Una pieza positiva y una negativa iguales forman un par cero.
- El modelo de área muestra todos los productos: en $(x + a)(x + b)$ son cuatro.
- Dar un valor a $x$ permite comprobar que la expresión reducida es equivalente.""",
            "repaso": "Dentro de tres días reduce dos expresiones con términos negativos y desarrolla un producto con el modelo de área. Si te equivocas con los signos, vuelve al simulador de baldosas.",
        },
        "alternativa": {
            "titulo": "Ordenar la mesa: cada cosa con su igual",
            "explicacion": """Imagina que vacías tu mochila sobre la mesa: 3 cuadernos, 5 lapiceros, otros 2 cuadernos y 1 lapicero más. Para decir qué tienes, juntas cuadernos con cuadernos y lapiceros con lapiceros: 5 cuadernos y 6 lapiceros. Nadie diría «11 cuadernolapiceros».

Con el álgebra pasa igual. En $3x + 5 + 2x + 1$, las $x$ son un tipo de objeto y los números son otro:

- Las $x$: $3x + 2x = 5x$.
- Los números: $5 + 1 = 6$.
- Resultado: $5x + 6$, y ahí se detiene.

¿Y los negativos? Piensa en deudas. Tener 4 y deber 6 deja una deuda de 2: $4x - 6x = -2x$.

Un truco para no perder signos: **encierra cada término junto con el signo que tiene delante** y mueve el grupo completo. En $7x - 3 - 2x + 8$ los grupos son $7x$, $-3$, $-2x$ y $+8$. Después de ordenar: $7x - 2x - 3 + 8 = 5x + 5$.""",
            "visuales": [
                {
                    "titulo": "Cinco barras y seis unidades",
                    "visual": {"tipo": "baldosas", "x2": 0, "x": 5, "u": 6, "alt": "Baldosas: cinco barras y seis unidades."},
                    "texto": "Las barras y los cuadraditos tienen formas distintas. No se pueden juntar en un solo grupo.",
                }
            ],
            "ejemplos": [
                {
                    "enunciado": "Reduce $6x - 4 - 9x + 7$.",
                    "pasos": [
                        "Encierra cada término con su signo: $6x$, $-4$, $-9x$, $+7$.",
                        "Grupo de las $x$: tienes 6 y debes 9, así que debes 3: $6x - 9x = -3x$.",
                        "Grupo de los números: debes 4 y tienes 7, así que te quedan 3: $-4 + 7 = 3$.",
                        "Escribe los dos grupos: $-3x + 3$.",
                        "Comprueba con $x = 2$: $12 - 4 - 18 + 7 = -3$ y $-3(2) + 3 = -3$.",
                    ],
                    "respuesta": "$-3x + 3$",
                }
            ],
            "resumen": "- Junta cada tipo de término con los de su tipo.\n- El signo viaja con el término que está a su derecha.\n- Si quedan tipos distintos, ya terminaste.",
        },
    },
    {
        "desempeno": "C2.4",
        "titulo": "Qué significa resolver una ecuación",
        "objetivo": "Al terminar podrás resolver ecuaciones lineales, comprobar sus soluciones y explicar qué representan en una situación.",
        "previos": ["Operar con números enteros", "Aplicar la propiedad distributiva", "Reducir términos semejantes"],
        "leccion": {
            "titulo": "Mantener el equilibrio para hallar la solución",
            "explicacion": """Una **ecuación** es una igualdad con una cantidad desconocida. Su **solución** es el valor que hace verdadera la igualdad. En $3x + 4 = 19$, la solución es $x = 5$, porque $3(5) + 4 = 19$. Con cualquier otro número la igualdad falla.

Piensa en una balanza en equilibrio: si haces **lo mismo en los dos platos**, sigue en equilibrio. Así se resuelve:

- Resta 4 en ambos miembros: $3x = 15$.
- Divide entre 3 en ambos miembros: $x = 5$.

**Si la incógnita está en los dos miembros**, reúne primero los términos con $x$. En $5x + 2 = 2x + 14$, resta $2x$ en ambos: $3x + 2 = 14$. Luego $3x = 12$ y $x = 4$.

**Si hay paréntesis**, el número de afuera multiplica a todos los términos de adentro: $2(x + 3) = 2x + 6$.

**¿Cuántas soluciones puede haber?**

- Una, como en los ejemplos anteriores. También puede ser $x = 0$: el cero es una solución como cualquier otra.
- Ninguna, si llegas a una igualdad falsa: $2x + 3 = 2x + 8$ lleva a $3 = 8$.
- Infinitas, si llegas a una igualdad siempre verdadera: $2(x + 3) = 2x + 6$ lleva a $6 = 6$.

En un problema, termina diciendo **qué representa** el número: ¿son kilómetros, soles o semanas?""",
            "cotidianos": """- Pagaste S/ 23 por un viaje en taxi que cobra S/ 5 de base y S/ 3 por kilómetro, y quieres saber cuántos kilómetros recorriste.
- Compraste varios cuadernos iguales con un descuento y quieres saber el precio de cada uno.
- Quieres saber en cuántas semanas juntarás el dinero para una bicicleta si ahorras lo mismo cada semana.""",
            "visuales": [
                {
                    "titulo": "Una ecuación en la balanza",
                    "visual": {"tipo": "balanza", "izq": {"x": 3, "u": 4}, "der": {"x": 0, "u": 19}, "alt": "Balanza en equilibrio con 3 bloques x y 4 unidades a la izquierda, y 19 unidades a la derecha."},
                    "texto": "Representa $3x + 4 = 19$. Si retiras 4 unidades de cada plato, la balanza sigue en equilibrio.",
                },
                {
                    "titulo": "Incógnitas en los dos platos",
                    "visual": {"tipo": "balanza", "izq": {"x": 5, "u": 2}, "der": {"x": 2, "u": 14}, "alt": "Balanza en equilibrio con 5 bloques x y 2 unidades a la izquierda, y 2 bloques x y 14 unidades a la derecha."},
                    "texto": "Representa $5x + 2 = 2x + 14$. Puedes retirar 2 bloques $x$ de cada plato aunque no sepas cuánto pesan.",
                },
            ],
            "simulador": "balanza",
            "ejemplos": [
                {
                    "enunciado": "Resuelve $7x - 5 = 4x + 10$ y comprueba.",
                    "pasos": [
                        "Resta $4x$ en ambos miembros: $3x - 5 = 10$.",
                        "Suma 5 en ambos miembros: $3x = 15$.",
                        "Divide entre 3: $x = 5$.",
                        "Comprueba: $7(5) - 5 = 30$ y $4(5) + 10 = 30$.",
                    ],
                    "respuesta": "$x = 5$",
                },
                {
                    "enunciado": "Yadira compró 4 polos iguales, le descontaron S/ 12 del total y pagó S/ 88. ¿Cuánto costaba cada polo antes del descuento?",
                    "pasos": [
                        "Sea $x$ el precio de un polo. Los cuatro cuestan $4x$.",
                        "El descuento se aplica una vez sobre el total: $4x - 12 = 88$.",
                        "Suma 12 en ambos miembros: $4x = 100$.",
                        "Divide entre 4: $x = 25$.",
                        "Comprueba: $4(25) - 12 = 88$.",
                    ],
                    "respuesta": "Cada polo costaba S/ 25.",
                },
                {
                    "enunciado": "¿Cuántas soluciones tiene $3(x + 2) = 3x + 10$?",
                    "pasos": [
                        "Aplica la propiedad distributiva: $3x + 6 = 3x + 10$.",
                        "Resta $3x$ en ambos miembros: $6 = 10$.",
                        "La igualdad es falsa para cualquier valor de $x$.",
                    ],
                    "respuesta": "No tiene solución.",
                },
            ],
            "resumen": """- La solución hace verdadera la igualdad: compruébala reemplazando.
- Haz la misma operación en los dos miembros.
- El número delante de un paréntesis multiplica a todos los términos de adentro.
- Igualdad falsa: ninguna solución. Igualdad siempre verdadera: infinitas.
- Di qué representa el resultado en la situación.""",
            "repaso": "Mañana resuelve tres ecuaciones y comprueba cada una reemplazando. Esta unidad es la base de los sistemas (C2.1) y de las proporciones (C2.5).",
        },
        "alternativa": {
            "titulo": "Desandar el camino",
            "explicacion": """Otra manera de resolver una ecuación es **desandar el camino**. Si al ir al colegio subes una cuesta y doblas a la derecha, para volver doblas a la izquierda y bajas la cuesta: haces lo contrario y en el orden inverso.

En $4x + 3 = 23$, a un número desconocido le pasaron dos cosas, en este orden:

- Primero lo multiplicaron por 4.
- Después le sumaron 3 y quedó 23.

Para regresar, empieza por el final:

- Quita lo que sumaron: $23 - 3 = 20$.
- Deshaz la multiplicación: $20 \\div 4 = 5$.

El número era 5. Comprueba yendo hacia adelante: $5 \\times 4 = 20$ y $20 + 3 = 23$.

Las operaciones contrarias son: sumar y restar, multiplicar y dividir.

Este camino funciona cuando $x$ aparece una sola vez. Si aparece en los dos miembros, primero retira las $x$ de uno de ellos, como en la balanza, y después desanda.""",
            "visuales": [
                {
                    "titulo": "La ida y la vuelta",
                    "visual": {"tipo": "tabla", "titulo": "Ecuación 4x + 3 = 23", "columnas": ["Ida", "Resultado", "Vuelta"], "filas": [["Empieza con x", "5", "Llegas a x = 5"], ["Multiplica por 4", "20", "Divide entre 4"], ["Suma 3", "23", "Resta 3"]]},
                    "texto": "La ida se lee de arriba hacia abajo. La vuelta se lee de abajo hacia arriba, con las operaciones contrarias.",
                }
            ],
            "ejemplos": [
                {
                    "enunciado": "Mateo pensó un número, lo multiplicó por 6 y le restó 8. Obtuvo 34. ¿Qué número pensó?",
                    "pasos": [
                        "Escribe la ida: $6x - 8 = 34$.",
                        "Lo último que hizo fue restar 8. Lo contrario es sumar 8: $34 + 8 = 42$.",
                        "Antes multiplicó por 6. Lo contrario es dividir entre 6: $42 \\div 6 = 7$.",
                        "Comprueba la ida: $7 \\times 6 = 42$ y $42 - 8 = 34$.",
                    ],
                    "respuesta": "Pensó en el número 7.",
                }
            ],
            "resumen": "- Anota qué le pasó a $x$ y en qué orden.\n- Regresa con las operaciones contrarias, empezando por la última.\n- Comprueba haciendo el camino de ida.",
        },
    },
    {
        "desempeno": "C2.5",
        "titulo": "Proporciones con expresiones algebraicas",
        "objetivo": "Al terminar podrás reconocer relaciones proporcionales, escribirlas como expresiones algebraicas y hallar valores desconocidos.",
        "previos": ["Simplificar fracciones", "Resolver ecuaciones lineales", "Interpretar la fracción como razón"],
        "leccion": {
            "titulo": "Cuando dos cantidades cambian juntas",
            "explicacion": r"""Una **proporción** es la igualdad de dos razones, como $\frac{3}{12} = \frac{5}{20}$. En toda proporción, los productos cruzados son iguales: $3 \times 20 = 12 \times 5$. Con esa propiedad puedes hallar un valor desconocido.

**Proporcionalidad directa.** Dos cantidades son directamente proporcionales si su **cociente es constante**. Si 1 kg de quinua cuesta S/ 9, entonces 2 kg cuestan S/ 18 y 5 kg cuestan S/ 45: siempre $\frac{y}{x} = 9$. La expresión es $y = kx$, donde $k$ es la constante de proporcionalidad.

Que las dos cantidades aumenten **no es suficiente**. Un taxi que cobra S/ 4 de base y S/ 2 por kilómetro cuesta más si el viaje es más largo, pero el cociente cambia. La expresión $y = 2x + 4$ no es proporcional.

**Proporcionalidad inversa.** Si una cantidad se duplica y la otra se reduce a la mitad, lo constante es el **producto**: $x \cdot y = k$. Por ejemplo, 6 obreros en 10 días realizan el mismo trabajo que 12 obreros en 5 días, porque $6 \times 10 = 12 \times 5$.

**Proporciones con expresiones.** Si la incógnita está dentro de una expresión, trátala como un solo bloque. En $\frac{x + 2}{6} = \frac{10}{12}$, multiplica en cruz: $12(x + 2) = 60$. Entonces $x + 2 = 5$ y $x = 3$.""",
            "cotidianos": """- El costo de la papa en el mercado es proporcional a los kilos que compras.
- Para preparar chicha morada para más personas, aumentas todos los ingredientes en la misma razón.
- Si más personas ayudan en la cosecha de café y trabajan al mismo ritmo, se termina en menos días.""",
            "visuales": [
                {
                    "titulo": "Proporcional y no proporcional",
                    "visual": {"tipo": "plano", "rango": [-1, 8, -2, 18], "rectas": [{"m": 2, "b": 0, "etiqueta": "y = 2x"}, {"m": 2, "b": 4, "etiqueta": "y = 2x + 4"}],
                               "alt": "Dos rectas paralelas. Una pasa por el origen y la otra corta al eje y en 4."},
                    "texto": "La recta de una relación directamente proporcional pasa por el origen. La otra tiene un monto inicial de 4.",
                },
                {
                    "titulo": "El cociente no cambia",
                    "visual": {"tipo": "tabla", "titulo": "Costo de la quinua", "columnas": ["Kilos (x)", "Costo (y)", "y ÷ x"], "filas": [["2", "18", "9"], ["3", "27", "9"], ["5", "45", "9"]]},
                    "texto": "En todas las filas el cociente es 9. Esa es la constante de proporcionalidad: $y = 9x$.",
                },
            ],
            "simulador": "proporcionalidad",
            "ejemplos": [
                {
                    "enunciado": "Con 4 kg de maíz morado se preparan 14 litros de chicha. ¿Cuántos kilos se necesitan para 35 litros?",
                    "pasos": [
                        r"Escribe las razones en el mismo orden, kilos entre litros: $\frac{4}{14} = \frac{x}{35}$.",
                        r"Multiplica en cruz: $14x = 4 \times 35 = 140$.",
                        "Divide entre 14: $x = 10$.",
                        r"Comprueba: $\frac{4}{14} = \frac{2}{7}$ y $\frac{10}{35} = \frac{2}{7}$.",
                    ],
                    "respuesta": "Se necesitan 10 kg.",
                },
                {
                    "enunciado": r"Halla $x$ en $\frac{x - 3}{8} = \frac{15}{20}$.",
                    "pasos": [
                        r"Multiplica en cruz: $20(x - 3) = 8 \times 15 = 120$.",
                        "Divide entre 20: $x - 3 = 6$.",
                        "Suma 3: $x = 9$.",
                        r"Comprueba: $\frac{9 - 3}{8} = \frac{6}{8} = \frac{3}{4}$ y $\frac{15}{20} = \frac{3}{4}$.",
                    ],
                    "respuesta": "$x = 9$",
                },
                {
                    "enunciado": "Rosa y Luis reparten S/ 180 en la razón de 4 a 5. ¿Cuánto recibe cada uno?",
                    "pasos": [
                        "Escribe las partes con una misma constante: Rosa recibe $4k$ y Luis recibe $5k$.",
                        "El total es $4k + 5k = 180$, entonces $9k = 180$ y $k = 20$.",
                        r"Rosa: $4 \times 20 = 80$ soles. Luis: $5 \times 20 = 100$ soles.",
                        "Comprueba: $80 + 100 = 180$.",
                    ],
                    "respuesta": "Rosa recibe S/ 80 y Luis, S/ 100.",
                },
            ],
            "resumen": """- En una proporción, los productos cruzados son iguales.
- Directa: el cociente $\\frac{y}{x}$ es constante y $y = kx$.
- Inversa: el producto $x \\cdot y$ es constante.
- Que dos cantidades aumenten juntas no basta para que sean proporcionales.
- Una expresión como $x + 3$ se trata como un solo bloque.""",
            "repaso": "En una semana compara dos ofertas del mercado calculando el precio por kilo y escribe la expresión $y = kx$ de cada una. Si te cuesta despejar, repasa C2.4; si te confunden las razones, repasa C1.5.",
        },
        "alternativa": {
            "titulo": "El truco de la unidad",
            "explicacion": """Si las proporciones te enredan, usa el truco de la unidad: **averigua primero cuánto corresponde a uno** y después multiplica.

Si 5 kg de limón cuestan S/ 35:

- Para 1 kg: $35 \\div 5 = 7$ soles.
- Para 8 kg: $7 \\times 8 = 56$ soles.
- Para cualquier cantidad $x$: $y = 7x$. ¡Ya escribiste la expresión algebraica!

¿Cómo sabes si el truco se puede usar? Hazte esta pregunta: **«si compro el doble, ¿pago el doble?»**. Si la respuesta es sí, hay proporcionalidad directa. En un taxi con cobro de base la respuesta es no, porque la base no se duplica.

¿Y si al aumentar una cantidad la otra disminuye? Pregúntate: «si hay el doble de trabajadores, ¿demoran la mitad?». Si es así, la relación es inversa. El truco también funciona: averigua cuánto demoraría **un solo** trabajador y reparte ese tiempo entre todos.""",
            "visuales": [
                {
                    "titulo": "Pasar por la unidad",
                    "visual": {"tipo": "tabla", "titulo": "Costo del limón", "columnas": ["Kilos", "Costo (S/)"], "filas": [["5", "35"], ["1", "7"], ["8", "56"], ["x", "7x"]]},
                    "texto": "De 5 kg pasas a 1 kg dividiendo entre 5. De 1 kg pasas a cualquier cantidad multiplicando.",
                }
            ],
            "ejemplos": [
                {
                    "enunciado": "Si 4 personas pintan un salón en 6 horas, ¿cuánto demoran 3 personas al mismo ritmo?",
                    "pasos": [
                        "Piensa: con menos personas, ¿demoran más o menos? Demoran más, así que la relación es inversa.",
                        "Averigua cuánto demoraría una sola persona: haría el trabajo de las 4, es decir, $4 \\times 6 = 24$ horas.",
                        "Reparte ese tiempo entre 3 personas: $24 \\div 3 = 8$ horas.",
                        "Revisa si tiene sentido: 8 horas es más que 6, como se esperaba.",
                    ],
                    "respuesta": "Demoran 8 horas.",
                }
            ],
            "resumen": "- Halla primero el valor para una unidad.\n- «El doble por el doble»: directa, multiplica.\n- «El doble en la mitad»: inversa, reparte el total.",
        },
    },
]
