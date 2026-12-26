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
                        "**Entiende el problema.** No conocemos ni $x$ ni $y$. Buscamos el par que cumple las dos ecuaciones a la vez. En la primera, $y$ ya está despejada, es decir, sola a un lado del igual. Por eso conviene la sustitución: reemplazar una letra por lo que vale.",
                        "**Reemplaza la y en la segunda ecuación.** La primera dice que $y$ vale lo mismo que $2x - 1$. Entonces, donde la segunda dice $y$, escribimos $2x - 1$: $3x + (2x - 1) = 14$. Ahora solo queda una letra, y así ya podemos resolver.",
                        "**Junta los términos con x.** $3x + 2x = 5x$, así que la ecuación queda $5x - 1 = 14$. El $-1$ se queda aparte porque no lleva $x$: solo se suman términos del mismo tipo.",
                        "**Halla el valor de x.** Suma 1 en ambos miembros (los dos lados del igual) para quitar el $-1$: a la derecha, $14 + 1 = 15$, y queda $5x = 15$. Luego divide ambos miembros entre 5, porque $5x$ significa 5 por $x$: $x = 3$. Hacer lo mismo en los dos lados conserva la igualdad.",
                        "**Halla el valor de y.** Todavía falta la otra incógnita. Reemplaza $x$ por 3 en la primera ecuación: $y = 2(3) - 1 = 6 - 1 = 5$. Ojo: $2(3)$ significa 2 por 3, no el número 23.",
                        "**Comprueba.** El par debe cumplir las dos ecuaciones. En la primera: $2(3) - 1 = 5$, que es el valor de $y$. En la segunda: $3(3) + 5 = 9 + 5 = 14$. Las dos se cumplen.",
                    ],
                    "respuesta": r"La solución es $x = 3$ e $y = 5$, es decir, el par $(3;\, 5)$.",
                },
                {
                    "enunciado": r"Resuelve por reducción: $\begin{cases} 2x + 3y = 13 \\ 4x - 3y = -1 \end{cases}$",
                    "pasos": [
                        "**Entiende el problema.** Buscamos el par de números que cumple las dos ecuaciones. Mira los términos con $y$: $+3y$ en la primera y $-3y$ en la segunda. Son opuestos y su suma es 0. La reducción aprovecha eso para hacer desaparecer una letra.",
                        "**Suma las dos ecuaciones.** Suma lado izquierdo con lado izquierdo y derecho con derecho: $2x + 4x + 3y - 3y = 13 + (-1)$. Se puede porque $4x - 3y$ y $-1$ valen lo mismo: estás sumando la misma cantidad en ambos miembros, los dos lados del igual.",
                        "**Reduce lo que quedó.** $2x + 4x = 6x$, y $3y - 3y = 0$, por eso $y$ desaparece. A la derecha, $13 + (-1) = 12$, porque sumar $-1$ es quitar 1. Queda $6x = 12$, con una sola letra.",
                        "**Halla el valor de x.** $6x$ significa 6 por $x$. Para deshacer esa multiplicación, divide ambos miembros entre 6. Como $12 \\div 6 = 2$, tenemos $x = 2$.",
                        "**Halla el valor de y.** Reemplaza $x$ por 2 en la primera ecuación: $2(2) + 3y = 13$, o sea, $4 + 3y = 13$. Resta 4 en ambos miembros para dejar solo $3y$: como $13 - 4 = 9$, queda $3y = 9$. Divide ambos entre 3: $y = 3$.",
                        "**Comprueba.** En la primera: $2(2) + 3(3) = 4 + 9 = 13$. En la segunda: $4(2) - 3(3) = 8 - 9 = -1$. El par cumple las dos ecuaciones. Si revisaras solo una, podrías no notar un error.",
                    ],
                    "respuesta": r"La solución es $x = 2$ e $y = 3$, es decir, el par $(2;\, 3)$.",
                },
                {
                    "enunciado": "Por 2 kg de papa y 3 kg de arroz se pagan S/ 23. Por 4 kg de papa y 1 kg de arroz se pagan S/ 21. ¿Cuánto cuesta el kilo de cada producto?",
                    "visual": {"tipo": "tabla", "titulo": "Las dos compras", "columnas": ["Compra", "Papa (kg)", "Arroz (kg)", "Pago (S/)"], "filas": [["Primera", "2", "3", "23"], ["Segunda", "4", "1", "21"]]},
                    "pasos": [
                        "**Entiende el problema.** Hay dos compras y conocemos los kilos y el pago de cada una. No sabemos dos precios: el del kilo de papa y el del kilo de arroz. Con dos incógnitas y dos datos de pago podemos armar un sistema.",
                        r"**Escribe las ecuaciones.** Llama $x$ al precio del kilo de papa e $y$ al del arroz. Dos kilos de papa cuestan $2x$ y tres de arroz, $3y$. Así, cada compra es una ecuación: $\begin{cases} 2x + 3y = 23 \\ 4x + y = 21 \end{cases}$",
                        "**Iguala la cantidad de papa.** Queremos que desaparezca $x$, pero hay $2x$ y $4x$. Multiplica toda la primera ecuación por 2: $4x + 6y = 46$. Es como hacer dos veces la misma compra: doble de papa, de arroz y de pago. Ojo: el 23 también se multiplica, $2 \\times 23 = 46$.",
                        "**Resta la segunda ecuación.** Ahora las dos tienen 4 kg de papa. Si a la compra doble le quitas la segunda compra, y a su pago le quitas el otro pago, solo queda arroz: $4x - 4x = 0$, $6y - y = 5y$ y $46 - 21 = 25$. Queda $5y = 25$: 5 kg de arroz cuestan S/ 25.",
                        "**Halla el precio del arroz.** Si 5 kg cuestan S/ 25, un kilo cuesta la quinta parte. Divide ambos miembros (los dos lados del igual) entre 5: $25 \\div 5 = 5$, entonces $y = 5$ soles.",
                        "**Halla el precio de la papa.** Reemplaza $y$ por 5 en la segunda ecuación: $4x + 5 = 21$. Resta 5 en ambos miembros para dejar solo la papa: $21 - 5 = 16$, así que $4x = 16$. Divide ambos entre 4: $x = 4$ soles.",
                        "**Comprueba.** Calcula el pago de cada compra. Primera: $2(4) + 3(5) = 8 + 15 = 23$ soles. Segunda: $4(4) + 1(5) = 16 + 5 = 21$ soles. Los dos pagos coinciden con los del problema.",
                    ],
                    "respuesta": "El kilo de papa cuesta S/ 4 y el kilo de arroz cuesta S/ 5.",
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
                    "visual": {"tipo": "tabla", "titulo": "Primeros pares que suman 10 cabezas", "columnas": ["Gallinas", "Cuyes", "Patas"], "filas": [["10", "0", "20"], ["9", "1", "22"], ["…", "…", "…"]]},
                    "pasos": [
                        "**Entiende el problema.** No conocemos dos cantidades: las gallinas, $g$, y los cuyes, $c$. Tenemos dos pistas: las cabezas y las patas. Buscaremos pares que cumplan la primera pista hasta encontrar el que también cumple la segunda.",
                        "**Escribe la pista 1: las cabezas.** Cada animal tiene una sola cabeza, así que 10 cabezas son 10 animales en total: $g + c = 10$. Sirven muchos pares: 10 y 0, 9 y 1, 8 y 2… Por eso esta pista sola no alcanza.",
                        "**Escribe la pista 2: las patas.** Una gallina tiene 2 patas, así que $g$ gallinas tienen $2g$. Un cuy tiene 4, así que $c$ cuyes tienen $4c$. En total son 28: $2g + 4c = 28$.",
                        "**Prueba el primer par.** Empieza con 10 gallinas y 0 cuyes, que cumple la pista 1. Las patas serían $10 \\times 2 = 20$. Necesitamos 28, así que faltan $28 - 20 = 8$ patas. Este par no sirve, pero nos da un punto de partida.",
                        "**Mira cuánto cambia cada fila.** Con 9 gallinas y 1 cuy hay $9 \\times 2 + 1 \\times 4 = 22$ patas: 2 más que antes. Sucede porque cambias una gallina de 2 patas por un cuy de 4, y siguen siendo 10 cabezas.",
                        "**Calcula cuántos cambios hacen falta.** Faltaban 8 patas y cada cambio agrega 2: $8 \\div 2 = 4$ cambios. Cada cambio pone un cuy, así que hay 4 cuyes. Las gallinas son las que quedan: $10 - 4 = 6$.",
                        "**Comprueba.** Revisa las dos pistas. Cabezas: $6 + 4 = 10$. Patas: las 6 gallinas tienen $6 \\times 2 = 12$ y los 4 cuyes, $4 \\times 4 = 16$. En total, $12 + 16 = 28$ patas. Se cumplen las dos.",
                    ],
                    "respuesta": "En el corral hay 4 cuyes (y 6 gallinas).",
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
                    "visual": {"tipo": "tabla", "titulo": "Lo que cobra el gasfitero", "columnas": ["Concepto", "Monto", "¿Cuándo se paga?"], "filas": [["Visita", "S/ 25", "Una sola vez"], ["Trabajo", "S/ 15", "Por cada hora"]]},
                    "pasos": [
                        "**Entiende el problema.** El costo depende de las horas de trabajo. Llama $x$ a las horas e $y$ al costo en soles. Nos piden dos cosas: la regla que da el costo para cualquier cantidad de horas y el costo de 4 horas.",
                        "**Busca la razón de cambio.** Es cuánto sube el costo por cada hora más: S/ 15. Una hora cuesta 15; dos horas, 2 veces 15; $x$ horas, $x$ veces 15. Por eso el 15 multiplica a $x$ y se escribe $15x$.",
                        "**Busca el valor inicial.** Es lo que se paga aunque trabaje 0 horas: los S/ 25 de la visita. Se cobra una sola vez, así que se suma. Ojo: no multiplica a $x$, porque la visita no se cobra de nuevo cada hora.",
                        "**Escribe la función.** Junta las dos partes, lo de las horas más lo de la visita: $y = 15x + 25$. Es una función porque, para cada cantidad de horas, hay un único costo.",
                        "**Calcula el costo de 4 horas.** Reemplaza $x$ por 4: $y = 15(4) + 25$. Primero multiplica, $15 \\times 4 = 60$, que es el pago por las horas. Después suma la visita: $60 + 25 = 85$ soles.",
                        "**Comprueba.** Avanza hora por hora, sin usar la regla. Empieza en 25 por la visita y suma 15 cada vez: 40 con una hora, 55 con dos, 70 con tres y 85 con cuatro. Da lo mismo que la función.",
                    ],
                    "respuesta": "La función es $y = 15x + 25$, con $x$ en horas e $y$ en soles. Por 4 horas cobra S/ 85.",
                },
                {
                    "enunciado": "Un tanque contiene 50 litros a los 2 minutos y 95 litros a los 5 minutos. Si se llena de manera constante, ¿qué función da los litros según los minutos?",
                    "visual": {"tipo": "tabla", "titulo": "Agua en el tanque", "columnas": ["Minutos (x)", "Litros (y)"], "filas": [["2", "50"], ["5", "95"]]},
                    "pasos": [
                        "**Entiende el problema.** Los litros $y$ dependen de los minutos $x$. «De manera constante» quiere decir que cada minuto entra la misma cantidad de agua. Para la regla necesitamos dos datos: cuánta agua entra por minuto y cuánta había al inicio, en el minuto 0.",
                        "**Mira cuánto cambió cada cantidad.** Del minuto 2 al minuto 5 pasaron $5 - 2 = 3$ minutos. En ese tiempo el agua subió de 50 a 95 litros: $95 - 50 = 45$ litros. Restamos porque queremos saber cuánto aumentó.",
                        "**Halla la razón de cambio.** Entraron 45 litros en 3 minutos. Para saber cuánto entra en un solo minuto, reparte: $45 \\div 3 = 15$ litros por minuto. Ojo: se divide el cambio de $y$ entre el cambio de $x$, no al revés.",
                        "**Halla el valor inicial.** A los 2 minutos había 50 litros, pero no todos entraron en ese tiempo. En 2 minutos entraron $15 \\times 2 = 30$ litros. Los demás ya estaban en el tanque: $50 - 30 = 20$ litros.",
                        "**Escribe la función.** Entran 15 litros cada minuto, así que en $x$ minutos entran $15x$. A eso se le suman los 20 litros del inicio: $y = 15x + 20$.",
                        "**Comprueba.** La regla debe dar los dos datos del problema. Con 2 minutos: $15(2) + 20 = 30 + 20 = 50$ litros. Con 5 minutos: $15(5) + 20 = 75 + 20 = 95$ litros. Los dos coinciden.",
                    ],
                    "respuesta": "La función es $y = 15x + 20$, donde $x$ son los minutos e $y$ son los litros.",
                },
                {
                    "enunciado": r"¿El conjunto $\{(1;\, 4),\ (2;\, 4),\ (3;\, 7),\ (2;\, 9)\}$ representa una función?",
                    "visual": {"tipo": "plano", "rango": [-1, 6, -1, 11], "puntos": [{"x": 1, "y": 4}, {"x": 2, "y": 4}, {"x": 3, "y": 7}, {"x": 2, "y": 9}],
                               "alt": "Plano cartesiano con cuatro puntos: (1; 4), (2; 4), (3; 7) y (2; 9)."},
                    "pasos": [
                        r"**Entiende el problema.** Cada par tiene dos números: el primero es $x$ y el segundo es $y$. Por ejemplo, $(1;\, 4)$ dice que a $x = 1$ le corresponde $y = 4$. Hay función si a cada $x$ le corresponde un solo valor de $y$.",
                        "**Mira solo los primeros números.** En orden son 1, 2, 3 y 2. El 1 y el 3 aparecen una vez, así que no dan problema. El 2 se repite: hay que revisar qué valores de $y$ le corresponden.",
                        r"**Revisa el valor que se repite.** Los pares que empiezan con 2 son $(2;\, 4)$ y $(2;\, 9)$. A $x = 2$ le corresponden dos resultados distintos: 4 y 9. Eso no puede pasar en una función.",
                        r"**No te confundas con el 4.** El 4 también se repite, en $(1;\, 4)$ y $(2;\, 4)$, pero como segundo número. Eso sí está permitido: dos valores de $x$ pueden compartir el mismo resultado. Lo que decide es si se repite $x$ con resultados distintos.",
                        "**Comprueba.** Ubica los pares en el plano. Los dos puntos con $x = 2$ quedan en la misma línea vertical, uno a la altura 4 y otro a la altura 9. Si te preguntaran «¿cuánto vale $y$ cuando $x = 2$?», no podrías dar una sola respuesta. No es función.",
                    ],
                    "respuesta": "No representa una función, porque a $x = 2$ le corresponden dos valores distintos de $y$: 4 y 9.",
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
                    "visual": {"tipo": "tabla", "titulo": "Entradas y salidas de la máquina", "columnas": ["Entra (x)", "Sale (y)"], "filas": [["1", "9"], ["2", "13"], ["3", "17"], ["4", "21"], ["10", "?"]]},
                    "pasos": [
                        "**Entiende el problema.** Con el 1 sale 9, con el 2 sale 13, con el 3 sale 17 y con el 4 sale 21. La máquina aplica siempre la misma receta. Si la descubrimos, sabremos qué sale con el 10 sin probar todos los números.",
                        "**Mira los saltos de la salida.** $13 - 9 = 4$, $17 - 13 = 4$ y $21 - 17 = 4$. Cada vez que la entrada sube 1, la salida sube 4. Por eso la receta empieza con «multiplica por 4».",
                        "**Busca la segunda parte de la receta.** Prueba con la entrada 1: $4 \\times 1 = 4$, pero la máquina sacó 9. Faltan $9 - 4 = 5$. Entonces, después de multiplicar, la máquina suma 5.",
                        "**Escribe la receta completa.** Es «multiplica por 4 y suma 5». Con letras, si entra $x$ y sale $y$: $y = 4x + 5$. Ojo: el 4 sale de los saltos y el 5 es lo que faltaba; no los intercambies.",
                        "**Prueba la receta con otra entrada.** Usa el 3, que no usaste para hallar el 5: $4(3) + 5 = 12 + 5 = 17$. En los datos, con el 3 también salió 17. La receta funciona.",
                        "**Aplica la receta al 10.** Reemplaza $x$ por 10: $4(10) + 5 = 40 + 5 = 45$. Ojo: no basta con sumar 4 a la última salida, 21, porque eso daría la salida del 5, no la del 10.",
                        "**Comprueba.** Llega al 10 con los saltos. Del 4 al 10 la entrada sube $10 - 4 = 6$ veces de uno en uno, y cada vez la salida sube 4: $6 \\times 4 = 24$. Desde 21 llegas a $21 + 24 = 45$.",
                    ],
                    "respuesta": "Si entra un 10, saldrá 45.",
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
                    "visual": {
                        "tipo": "geometria",
                        "formas": [
                            {"t": "poligono", "p": [[0.0, 3.6], [1.0, 3.6], [1.0, 6.6], [0.0, 6.6]], "relleno": "color"},
                            {"t": "poligono", "p": [[1.4, 3.6], [2.4, 3.6], [2.4, 6.6], [1.4, 6.6]], "relleno": "color"},
                            {"t": "poligono", "p": [[2.8, 3.6], [3.8, 3.6], [3.8, 6.6], [2.8, 6.6]], "relleno": "color"},
                            {"t": "poligono", "p": [[4.2, 3.6], [5.2, 3.6], [5.2, 6.6], [4.2, 6.6]], "relleno": "color"},
                            {"t": "poligono", "p": [[6.4, 3.6], [7.4, 3.6], [7.4, 4.6], [6.4, 4.6]], "relleno": "suave"},
                            {"t": "poligono", "p": [[7.8, 3.6], [8.8, 3.6], [8.8, 4.6], [7.8, 4.6]], "relleno": "suave"},
                            {"t": "poligono", "p": [[9.2, 3.6], [10.2, 3.6], [10.2, 4.6], [9.2, 4.6]], "relleno": "suave"},
                            {"t": "poligono", "p": [[0.0, 0], [1.0, 0], [1.0, 3], [0.0, 3]], "relleno": "hueco"},
                            {"t": "poligono", "p": [[1.4, 0], [2.4, 0], [2.4, 3], [1.4, 3]], "relleno": "hueco"},
                            {"t": "poligono", "p": [[6.4, 0], [7.4, 0], [7.4, 1], [6.4, 1]], "relleno": "suave"},
                            {"t": "poligono", "p": [[7.8, 0], [8.8, 0], [8.8, 1], [7.8, 1]], "relleno": "suave"},
                            {"t": "poligono", "p": [[9.2, 0], [10.2, 0], [10.2, 1], [9.2, 1]], "relleno": "suave"},
                            {"t": "poligono", "p": [[10.6, 0], [11.6, 0], [11.6, 1], [10.6, 1]], "relleno": "suave"},
                            {"t": "poligono", "p": [[12.0, 0], [13.0, 0], [13.0, 1], [12.0, 1]], "relleno": "suave"},
                        ],
                        "etiquetas": [
                            {"x": 0.5, "y": 5.1, "texto": "x"},
                            {"x": 1.9, "y": 5.1, "texto": "x"},
                            {"x": 3.3, "y": 5.1, "texto": "x"},
                            {"x": 4.7, "y": 5.1, "texto": "x"},
                            {"x": 6.9, "y": 4.1, "texto": "1"},
                            {"x": 8.3, "y": 4.1, "texto": "1"},
                            {"x": 9.7, "y": 4.1, "texto": "1"},
                            {"x": 0.5, "y": 1.5, "texto": "−x"},
                            {"x": 1.9, "y": 1.5, "texto": "−x"},
                            {"x": 6.9, "y": 0.5, "texto": "1"},
                            {"x": 8.3, "y": 0.5, "texto": "1"},
                            {"x": 9.7, "y": 0.5, "texto": "1"},
                            {"x": 11.1, "y": 0.5, "texto": "1"},
                            {"x": 12.5, "y": 0.5, "texto": "1"},
                        ],
                        "alt": "Baldosas en dos filas. Arriba, cuatro barras x y tres unidades. Abajo, dos barras negativas −x y cinco unidades.",
                    },
                    "pasos": [
                        "**Entiende el problema.** Reducir es escribir la expresión con menos términos sin cambiar su valor. Hay cuatro términos: $4x$, $+3$, $-2x$ y $+5$. Cada $x$ es una barra y cada 1 es un cuadradito. Solo podemos juntar piezas iguales.",
                        "**Coloca las piezas.** Para $4x$ pon 4 barras positivas. Para $-2x$ pon 2 barras negativas, de otro color. Para $+3$ y $+5$ pon cuadraditos positivos. Ojo: el signo menos pertenece a $2x$, el término que está a su derecha.",
                        "**Retira los pares cero.** Una barra $x$ y una barra $-x$ suman 0, así que quitarlas juntas no cambia el valor. Con 2 barras negativas formas 2 pares. De las 4 barras positivas quedan 2: $4x - 2x = 2x$.",
                        "**Junta los cuadraditos.** Hay 3 y luego 5, todos positivos: $3 + 5 = 8$. Se suman entre ellos porque son piezas de la misma forma.",
                        "**Escribe el resultado.** Quedan 2 barras y 8 cuadraditos: $2x + 8$. Ojo: no es $10x$. Las barras y los cuadraditos tienen formas distintas y no se pueden juntar, así que ahí termina la reducción.",
                        "**Comprueba.** Dale un valor a $x$, por ejemplo 3. Expresión original: $4(3) + 3 - 2(3) + 5 = 12 + 3 - 6 + 5 = 14$. Expresión reducida: $2(3) + 8 = 6 + 8 = 14$. Dan lo mismo.",
                    ],
                    "respuesta": "La expresión reducida es $2x + 8$.",
                },
                {
                    "enunciado": "Un biohuerto rectangular mide $x + 4$ metros de largo y 3 metros de ancho. ¿Qué expresión reducida da su perímetro?",
                    "visual": {"tipo": "geometria", "formas": [{"t": "poligono", "p": [[0, 0], [8, 0], [8, 3], [0, 3]], "relleno": "suave"}],
                               "etiquetas": [{"x": 4, "y": -0.6, "texto": "x + 4"}, {"x": 4, "y": 3.6, "texto": "x + 4"}, {"x": -0.6, "y": 1.5, "texto": "3"}, {"x": 8.6, "y": 1.5, "texto": "3"}],
                               "alt": "Rectángulo con dos lados de x más 4 metros y dos lados de 3 metros."},
                    "pasos": [
                        "**Entiende el problema.** El perímetro es la medida de todo el borde, como la cerca que rodea el biohuerto. No sabemos cuánto vale $x$, así que la respuesta no será un número, sino una expresión con $x$.",
                        "**Suma los cuatro lados.** Un rectángulo tiene dos largos y dos anchos: $(x + 4) + 3 + (x + 4) + 3$. Ojo: no sumes solo un largo y un ancho, porque eso es apenas la mitad del borde.",
                        "**Junta los términos con x.** Hay una $x$ en cada largo: $x + x = 2x$. Son dos barras iguales, por eso se pueden juntar. No es $x^2$, porque estamos sumando, no multiplicando.",
                        "**Junta los números.** Hay un 4 en cada largo y un 3 en cada ancho: $4 + 3 + 4 + 3 = 14$. Son piezas del mismo tipo, unidades, así que se suman entre ellas.",
                        "**Escribe la expresión reducida.** El perímetro es $2x + 14$ metros. No se puede juntar más: $2x$ depende de $x$ y 14 es un número fijo, son piezas de forma distinta.",
                        "**Comprueba.** Imagina que $x$ vale 6. El largo sería $6 + 4 = 10$ metros y el borde, $10 + 3 + 10 + 3 = 26$ metros. Con la expresión: $2(6) + 14 = 12 + 14 = 26$ metros. Coinciden.",
                    ],
                    "respuesta": "El perímetro del biohuerto es $2x + 14$ metros.",
                },
                {
                    "enunciado": "Con un cuadrado $x^2$, 7 barras $x$ y 10 unidades se arma un rectángulo completo. ¿Cuánto miden sus lados?",
                    "visual": {"tipo": "baldosas", "x2": 1, "x": 7, "u": 10, "alt": "Baldosas sueltas: un cuadrado grande, siete barras y diez unidades."},
                    "pasos": [
                        "**Entiende el problema.** Tenemos todas las piezas: su área total es $x^2 + 7x + 10$. Hay que acomodarlas en un rectángulo sin huecos y decir cuánto mide cada lado. Es el modelo de área al revés: conocemos el área y buscamos los lados.",
                        "**Imagina cómo se acomodan las piezas.** El cuadrado $x^2$ va en una esquina. Las barras miden $x$ de largo, así que calzan junto a dos de sus lados: unas a la derecha y otras encima. Las unidades llenan la esquina que queda libre.",
                        "**Piensa en el rectángulo de las unidades.** Cada barra mide 1 de ancho. Por eso, si pones unas a un lado y el resto al otro, esos dos números son los lados de la esquina. Allí van las 10 unidades, así que su producto es 10. Puede ser $1 \\times 10 = 10$ o $2 \\times 5 = 10$.",
                        "**Elige los números correctos.** Entre los dos lados deben usarse las 7 barras, así que los números suman 7. Prueba: $1 + 10 = 11$, no sirve; $2 + 5 = 7$, sí sirve. Van 2 barras a un lado y 5 al otro.",
                        "**Escribe cuánto mide cada lado.** Un lado es el del cuadrado, $x$, más el ancho de 2 barras: $x + 2$. El otro es también $x$, más el ancho de 5 barras: $x + 5$. Sumamos los anchos porque las piezas van una junto a la otra.",
                        "**Comprueba.** Suma las cuatro regiones de un rectángulo de lados $x + 2$ y $x + 5$: el cuadrado $x^2$, las barras $2x$ y $5x$, y la esquina, $2 \\times 5 = 10$. En total, $x^2 + 7x + 10$: justo las piezas que teníamos.",
                    ],
                    "respuesta": "Los lados miden $x + 2$ y $x + 5$. Por eso el área se puede escribir $(x + 2)(x + 5)$.",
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
                        "**Entiende el problema.** Reducir es juntar cada cosa con su igual para escribir menos términos. Aquí hay dos tipos de objetos: los que llevan $x$ y los números solos. Los signos menos los pensaremos como deudas.",
                        "**Encierra cada término con su signo.** Los grupos son $6x$, $-4$, $-9x$ y $+7$. El signo que está delante pertenece al término que le sigue. Ojo: si mueves el $9x$ sin su menos, el resultado cambia.",
                        "**Junta el grupo de las x.** Son $6x$ y $-9x$. Tienes 6 y debes 9: pagas con las 6 que tienes y todavía debes 3. Una deuda se escribe con signo menos: $6x - 9x = -3x$.",
                        "**Junta el grupo de los números.** Son $-4$ y $+7$. Debes 4 y tienes 7: pagas los 4 y te quedan 3. Esta vez sobra, así que el resultado es positivo: $-4 + 7 = 3$.",
                        "**Escribe los dos grupos juntos.** Queda $-3x + 3$. Ojo: no lo juntes para que dé 0. Aunque aparezca un 3 en ambos, $-3x$ lleva $x$ y 3 no: son objetos distintos, así que ya terminaste.",
                        "**Comprueba.** Dale a $x$ un valor, por ejemplo 2. Expresión original: $6(2) - 4 - 9(2) + 7 = 12 - 4 - 18 + 7 = -3$. Expresión reducida: $-3(2) + 3 = -6 + 3 = -3$. Dan lo mismo.",
                    ],
                    "respuesta": "La expresión reducida es $-3x + 3$.",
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
                        "**Entiende el problema.** Buscamos el número $x$ que hace que los dos miembros, es decir, los dos lados del igual, valgan lo mismo. Piensa en una balanza en equilibrio: si haces lo mismo en los dos platos, sigue en equilibrio.",
                        "**Reúne las x en un solo miembro.** Hay $7x$ a la izquierda y $4x$ a la derecha. Resta $4x$ en ambos miembros: a la derecha, $4x - 4x = 0$; a la izquierda, $7x - 4x = 3x$. Queda $3x - 5 = 10$.",
                        "**Deja solo el término con x.** A la izquierda se está restando 5. Para anular esa resta, suma 5 en ambos miembros. A la izquierda, $-5 + 5 = 0$; a la derecha, $10 + 5 = 15$. Queda $3x = 15$. Si sumaras 5 solo a un lado, romperías el equilibrio.",
                        "**Halla cuánto vale una x.** $3x$ significa 3 por $x$: tres $x$ juntas valen 15. Para saber cuánto vale una, divide ambos miembros entre 3: $15 \\div 3 = 5$. Entonces $x = 5$.",
                        "**Comprueba.** Reemplaza $x$ por 5 en cada miembro de la ecuación original. Izquierdo: $7(5) - 5 = 35 - 5 = 30$. Derecho: $4(5) + 10 = 20 + 10 = 30$. Los dos valen 30, así que la igualdad es verdadera.",
                    ],
                    "respuesta": "La solución de la ecuación es $x = 5$.",
                },
                {
                    "enunciado": "Yadira compró 4 polos iguales, le descontaron S/ 12 del total y pagó S/ 88. ¿Cuánto costaba cada polo antes del descuento?",
                    "pasos": [
                        "**Entiende el problema.** Son 4 polos del mismo precio. Del costo de todos juntos le quitaron S/ 12, y lo que pagó fue S/ 88. Nos piden el precio de un polo antes del descuento. Como no lo conocemos, lo llamamos $x$.",
                        "**Escribe la ecuación.** Los 4 polos cuestan 4 veces $x$, o sea, $4x$. Al quitar los 12 del descuento queda lo que pagó: $4x - 12 = 88$. Ojo: el 12 se resta una sola vez, porque el descuento fue al total y no a cada polo.",
                        "**Halla el costo de los 4 polos.** Para anular el $-12$, suma 12 en ambos miembros, es decir, a los dos lados del igual. Así la igualdad se mantiene. A la derecha, $88 + 12 = 100$. Queda $4x = 100$: sin descuento, los polos costaban S/ 100.",
                        "**Halla el precio de un polo.** Si 4 polos iguales cuestan S/ 100, uno cuesta la cuarta parte. Divide ambos miembros entre 4: $100 \\div 4 = 25$. Entonces $x = 25$, y $x$ representa el precio de un polo en soles.",
                        "**Comprueba.** Repite la compra con el precio hallado. Cuatro polos de S/ 25 cuestan $4 \\times 25 = 100$ soles. Con el descuento de S/ 12 se paga $100 - 12 = 88$ soles, justo lo que pagó Yadira.",
                    ],
                    "respuesta": "Cada polo costaba S/ 25 antes del descuento.",
                },
                {
                    "enunciado": "¿Cuántas soluciones tiene $3(x + 2) = 3x + 10$?",
                    "pasos": [
                        "**Entiende el problema.** No nos piden solo hallar $x$, sino decir cuántos valores de $x$ hacen verdadera la igualdad. Puede ser uno, ninguno o infinitos. Resolvemos como siempre y miramos a qué igualdad llegamos.",
                        "**Quita el paréntesis.** El 3 de afuera multiplica a todo lo de adentro: $3 \\times x = 3x$ y $3 \\times 2 = 6$. La ecuación queda $3x + 6 = 3x + 10$. Ojo: un error frecuente es multiplicar solo la $x$ y dejar el 2 igual.",
                        "**Reúne las x en un solo miembro.** Hay $3x$ en ambos miembros, es decir, a los dos lados del igual. Resta $3x$ en los dos para mantener la igualdad. Como $3x - 3x = 0$, la $x$ desaparece de ambos y queda $6 = 10$.",
                        "**Interpreta lo que quedó.** $6 = 10$ es falso, y ya no hay ninguna $x$ que podamos cambiar para arreglarlo. No importa qué número pongas: la igualdad nunca se cumple. Ojo: esto no significa que $x = 0$ sea la solución.",
                        "**Comprueba.** Prueba dos valores. Con $x = 0$: el izquierdo es $3(0 + 2) = 6$ y el derecho, $3(0) + 10 = 10$. Con $x = 1$: $3(1 + 2) = 9$ y $3(1) + 10 = 13$. El derecho siempre tiene 4 más, porque a $3x$ le suma 10 y el izquierdo solo le suma 6.",
                    ],
                    "respuesta": "La ecuación no tiene ninguna solución.",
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
                    "visual": {"tipo": "tabla", "titulo": "El camino de ida", "columnas": ["Ida", "Resultado"], "filas": [["Empieza con x", "?"], ["Multiplica por 6", "?"], ["Resta 8", "34"]]},
                    "pasos": [
                        "**Entiende el problema.** Conocemos el final del camino, 34, y lo que Mateo hizo para llegar. Nos piden el número del comienzo. Vamos a desandar el camino: hacer lo contrario, empezando por lo último que hizo.",
                        "**Escribe la ida.** Llama $x$ al número que pensó. Primero lo multiplicó por 6: $6x$. Después le restó 8 y obtuvo 34. La ecuación es $6x - 8 = 34$. El orden importa, porque la vuelta será al revés.",
                        "**Deshaz lo último: la resta.** Lo último fue restar 8, y lo contrario de restar 8 es sumar 8: $34 + 8 = 42$. Ese 42 es el número que Mateo tenía antes de restar, o sea, $6x = 42$. Ojo: si divides primero 34 entre 6, deshaces los pasos en desorden y no llegas al número.",
                        "**Deshaz lo primero: la multiplicación.** Antes de llegar a 42, Mateo había multiplicado por 6. Lo contrario es dividir entre 6: $42 \\div 6 = 7$. Ya estás en el comienzo del camino: $x = 7$.",
                        "**Comprueba.** Haz el camino de ida desde el 7. Multiplica por 6: $7 \\times 6 = 42$. Resta 8: $42 - 8 = 34$. Llegaste al mismo resultado que Mateo, así que el número es correcto.",
                    ],
                    "respuesta": "Mateo pensó en el número 7.",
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
                    "visual": {"tipo": "tabla", "titulo": "La misma receta", "columnas": ["Maíz (kg)", "Chicha (litros)"], "filas": [["4", "14"], ["x", "35"]]},
                    "pasos": [
                        "**Entiende el problema.** Sabemos que 4 kg de maíz dan 14 litros. Buscamos los kilos, $x$, para 35 litros. Es la misma receta: con el doble de maíz sale el doble de chicha. Por eso las cantidades son directamente proporcionales: al dividirlas, el resultado no cambia.",
                        r"**Escribe la proporción.** Una razón compara dos cantidades con una división. Aquí comparamos kilos entre litros: $\frac{4}{14} = \frac{x}{35}$. Ojo: usa el mismo orden en las dos fracciones, kilos arriba y litros abajo.",
                        r"**Multiplica en cruz.** En una proporción, los productos cruzados son iguales: 14 por $x$ y 4 por 35. Sale de multiplicar ambos miembros (los dos lados del igual) por 14 y por 35, para que desaparezcan las divisiones. Queda $14x = 4 \times 35$, es decir, $14x = 140$.",
                        r"**Halla el valor de x.** $14x$ significa 14 por $x$. Para dejar sola la $x$, divide entre 14 en ambos miembros, los dos lados del igual: $140 \div 14 = 10$. Entonces $x = 10$, y representa kilos de maíz.",
                        r"**Comprueba.** Calcula cuántos litros salen de cada kilo. En el dato inicial: $14 \div 4 = 3.5$ litros. Con nuestro resultado: $35 \div 10 = 3.5$ litros. Cada kilo rinde lo mismo, así que es la misma receta.",
                    ],
                    "respuesta": "Se necesitan 10 kg de maíz morado para preparar 35 litros de chicha.",
                },
                {
                    "enunciado": r"Halla $x$ en $\frac{x - 3}{8} = \frac{15}{20}$.",
                    "pasos": [
                        r"**Entiende el problema.** Hay dos fracciones iguales, o sea, una proporción. Buscamos el número $x$ que la hace verdadera. La $x$ está dentro de $x - 3$, así que trataremos $x - 3$ como un solo bloque: primero hallamos el bloque y después la $x$.",
                        r"**Multiplica en cruz.** En una proporción, los productos cruzados son iguales: $20(x - 3) = 8 \times 15$. Equivale a multiplicar ambos miembros por 8 y por 20, para quitar las divisiones. Ojo: el paréntesis indica que el 20 multiplica a todo el bloque. A la derecha, $8 \times 15 = 120$.",
                        r"**Halla cuánto vale el bloque.** Tenemos $20(x - 3) = 120$: 20 veces el bloque es 120. Divide entre 20 en ambos miembros, los dos lados del igual, para que la igualdad se mantenga: $120 \div 20 = 6$. Queda $x - 3 = 6$.",
                        "**Halla el valor de x.** Al quitarle 3 a $x$ quedan 6. Para anular esa resta, suma 3 en ambos miembros: $6 + 3 = 9$. Entonces $x = 9$. Ojo: el 6 es el valor del bloque, todavía no es la respuesta.",
                        r"**Comprueba.** Reemplaza $x$ por 9 en la primera fracción: $\frac{9 - 3}{8} = \frac{6}{8} = \frac{3}{4}$, al dividir arriba y abajo entre 2. En la segunda, divide arriba y abajo entre 5: $\frac{15}{20} = \frac{3}{4}$. Son iguales.",
                    ],
                    "respuesta": "El valor buscado es $x = 9$.",
                },
                {
                    "enunciado": "Rosa y Luis reparten S/ 180 en la razón de 4 a 5. ¿Cuánto recibe cada uno?",
                    "visual": {
                        "tipo": "geometria",
                        "formas": [
                            {"t": "poligono", "p": [[0, 0], [1, 0], [1, 1], [0, 1]], "relleno": "color"},
                            {"t": "poligono", "p": [[1, 0], [2, 0], [2, 1], [1, 1]], "relleno": "color"},
                            {"t": "poligono", "p": [[2, 0], [3, 0], [3, 1], [2, 1]], "relleno": "color"},
                            {"t": "poligono", "p": [[3, 0], [4, 0], [4, 1], [3, 1]], "relleno": "color"},
                            {"t": "poligono", "p": [[4, 0], [5, 0], [5, 1], [4, 1]], "relleno": "suave"},
                            {"t": "poligono", "p": [[5, 0], [6, 0], [6, 1], [5, 1]], "relleno": "suave"},
                            {"t": "poligono", "p": [[6, 0], [7, 0], [7, 1], [6, 1]], "relleno": "suave"},
                            {"t": "poligono", "p": [[7, 0], [8, 0], [8, 1], [7, 1]], "relleno": "suave"},
                            {"t": "poligono", "p": [[8, 0], [9, 0], [9, 1], [8, 1]], "relleno": "suave"},
                        ],
                        "etiquetas": [{"x": 2, "y": 1.6, "texto": "Rosa"}, {"x": 6.5, "y": 1.6, "texto": "Luis"}, {"x": 4.5, "y": -0.6, "texto": "Total: S/ 180"}],
                        "alt": "Barra dividida en partes iguales: 4 partes para Rosa y 5 partes para Luis. El total es S/ 180.",
                    },
                    "pasos": [
                        "**Entiende el problema.** «En la razón de 4 a 5» quiere decir que, por cada 4 partes de Rosa, Luis recibe 5 partes del mismo tamaño. Van en el orden de los nombres. El total es S/ 180. Primero buscaremos cuánto vale una parte.",
                        "**Escribe lo que recibe cada uno.** Llama $k$ a lo que vale una parte. Rosa tiene 4 partes, $4k$, y Luis tiene 5, $5k$. Ojo: Rosa no recibe S/ 4. El 4 y el 5 cuentan partes, no soles.",
                        "**Escribe la ecuación del total.** Lo de Rosa más lo de Luis es todo el dinero: $4k + 5k = 180$. Junta las partes: $4k + 5k = 9k$. Entonces $9k = 180$, es decir, 9 partes iguales suman S/ 180.",
                        r"**Halla cuánto vale una parte.** Si 9 partes iguales valen 180, divide entre 9 en ambos miembros, los dos lados del igual: $180 \div 9 = 20$. Entonces $k = 20$: cada parte vale S/ 20.",
                        r"**Calcula lo que recibe cada uno.** Multiplica el valor de una parte por la cantidad de partes. Rosa: $4 \times 20 = 80$ soles. Luis: $5 \times 20 = 100$ soles. Luis recibe más porque tiene una parte más.",
                        r"**Comprueba.** Revisa dos cosas. El total: $80 + 100 = 180$ soles, todo lo que había. La razón: al dividir arriba y abajo entre 20, $\frac{80}{100} = \frac{4}{5}$, que es 4 a 5. Las dos se cumplen.",
                    ],
                    "respuesta": "Rosa recibe S/ 80 y Luis recibe S/ 100.",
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
                    "enunciado": "Si 4 personas pintan un salón en 6 horas, ¿cuánto demoran 3 personas en pintar el mismo salón, si todas trabajan al mismo ritmo?",
                    "visual": {"tipo": "tabla", "titulo": "Personas y horas para el mismo salón", "columnas": ["Personas", "Horas"], "filas": [["4", "6"], ["1", "?"], ["3", "?"]]},
                    "pasos": [
                        "**Entiende el problema.** El salón es el mismo y todas trabajan al mismo ritmo. Con 4 personas se demora 6 horas y queremos saber cuánto demoran 3. Usaremos el truco de la unidad: primero, cuánto demoraría una sola persona.",
                        "**Decide si la relación es directa o inversa.** Pregúntate: «si hay el doble de personas, ¿demoran la mitad?». Sí, porque se reparten el trabajo. Es inversa: con menos personas se demora más. Por eso la respuesta debe ser mayor que 6 horas.",
                        "**Halla cuánto demoraría una sola persona.** Cada una de las 4 trabajó 6 horas. Una persona sola tendría que hacer la parte de las cuatro: $4 \\times 6 = 24$ horas. Ojo: aquí no se divide 6 entre 4, porque sola no puede demorar menos.",
                        "**Reparte ese tiempo entre 3 personas.** Son 24 horas de trabajo en total. Si las hacen 3 personas a la vez, a cada una le toca la tercera parte: $24 \\div 3 = 8$ horas.",
                        "**Comprueba.** El trabajo total debe ser el mismo en los dos casos. Con 4 personas: $4 \\times 6 = 24$ horas. Con 3 personas: $3 \\times 8 = 24$ horas. Además, 8 es mayor que 6, como esperábamos al haber menos personas.",
                    ],
                    "respuesta": "Las 3 personas demoran 8 horas en pintar el salón.",
                }
            ],
            "resumen": "- Halla primero el valor para una unidad.\n- «El doble por el doble»: directa, multiplica.\n- «El doble en la mitad»: inversa, reparte el total.",
        },
    },
]
