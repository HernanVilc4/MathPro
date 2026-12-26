"""Unidades y lecciones de la competencia 3."""

FIGURA_L = {
    "tipo": "geometria",
    "formas": [{"t": "poligono", "p": [[0, 0], [12, 0], [12, 5], [7, 5], [7, 8], [0, 8]]}],
    "etiquetas": [
        {"x": 6, "y": -0.8, "texto": "12 m"}, {"x": -1, "y": 4, "texto": "8 m"},
        {"x": 9.5, "y": 5.7, "texto": "5 m"}, {"x": 6, "y": 6.5, "texto": "3 m"},
    ],
    "alt": "Figura en forma de L de 12 m de base y 8 m de altura, con una esquina recortada de 5 m por 3 m",
}

UNIDADES = [
    {
        "desempeno": "C3.1",
        "titulo": "Leer y describir formas geométricas",
        "objetivo": "Al terminar podrás reconocer una figura a partir de un texto o un dibujo, y deducir las medidas que no aparecen escritas.",
        "previos": ["Tipos de ángulos: agudo, recto y obtuso", "Rectas paralelas y perpendiculares", "Suma y resta de medidas de longitud"],
        "leccion": {
            "titulo": "De la descripción a la figura",
            "explicacion": r"""Un plano, un aviso de venta de un terreno o las instrucciones de un mueble describen formas con palabras y con dibujos. Para interpretarlos, busca tres tipos de pistas.

**1. Los lados.** ¿Cuántos son? ¿Hay lados iguales? ¿Hay lados paralelos?

**2. Los ángulos.** ¿Hay ángulos rectos? ¿Todos miden lo mismo?

**3. Las marcas del dibujo.** Un cuadradito en una esquina indica un ángulo de 90°. Una línea punteada suele ser una altura o una división, no un borde.

Con esas pistas se distinguen los cuadriláteros:

- **Cuadrado**: cuatro lados iguales y cuatro ángulos rectos.
- **Rectángulo**: cuatro ángulos rectos, con largo y ancho diferentes.
- **Rombo**: cuatro lados iguales, sin ángulos rectos.
- **Romboide**: lados opuestos paralelos, lados vecinos distintos y sin ángulos rectos.
- **Trapecio**: un solo par de lados paralelos.

**Ángulos de un polígono.** Desde un vértice, un polígono de $n$ lados se divide en $n-2$ triángulos. Por eso sus ángulos interiores suman $(n-2)\times 180°$. Un cuadrilátero suma 360° y un pentágono, 540°. Si el polígono es regular, esa suma se reparte en partes iguales.

**Medidas que faltan.** En figuras con ángulos rectos, los tramos horizontales de arriba suman lo mismo que la base, y los tramos verticales de un lado suman lo mismo que los del otro. Así puedes hallar cualquier lado que no esté escrito.""",
            "cotidianos": "- El plano de un terreno en venta: casi siempre indica solo algunas medidas y las demás se deducen.\n- Las mayólicas de una cocina: hay cuadradas, rectangulares y hexagonales, y encajan por la medida de sus ángulos.\n- Una cometa: se describe por sus lados iguales y por cómo se cruzan sus varillas.",
            "visuales": [
                {
                    "titulo": "Un rombo no es un cuadrado inclinado",
                    "visual": {
                        "tipo": "geometria",
                        "formas": [
                            {"t": "poligono", "p": [[0, 0], [5, 0], [8, 4], [3, 4]]},
                            {"t": "poligono", "p": [[11, 0], [16, 0], [16, 5], [11, 5]], "relleno": "suave"},
                        ],
                        "etiquetas": [{"x": 4, "y": 2, "texto": "Rombo"}, {"x": 13.5, "y": 2.5, "texto": "Cuadrado"}],
                        "alt": "Un rombo y un cuadrado, ambos con cuatro lados de la misma medida",
                    },
                    "texto": "Los ocho lados miden lo mismo. La diferencia está en los ángulos: el cuadrado los tiene rectos y el rombo no.",
                },
                {
                    "titulo": "Las medidas que no están escritas",
                    "visual": FIGURA_L,
                    "texto": "El lado de arriba mide 12 - 5 = 7 m y el de la derecha, 8 - 3 = 5 m. Se deducen comparando con los lados más largos.",
                },
            ],
            "simulador": "figuras",
            "ejemplos": [
                {
                    "enunciado": "Rosa describe una pieza de madera: «Tiene cuatro lados iguales, pero sus ángulos no son rectos». ¿Qué figura es?",
                    "visual": {
                        "tipo": "geometria",
                        "formas": [
                            {"t": "poligono", "p": [[0, 0], [5, 0], [5, 5], [0, 5]], "relleno": "suave"},
                            {"t": "poligono", "p": [[0, 0], [0.7, 0], [0.7, 0.7], [0, 0.7]], "relleno": "ninguno"},
                            {"t": "poligono", "p": [[4.3, 0], [5, 0], [5, 0.7], [4.3, 0.7]], "relleno": "ninguno"},
                            {"t": "poligono", "p": [[4.3, 4.3], [5, 4.3], [5, 5], [4.3, 5]], "relleno": "ninguno"},
                            {"t": "poligono", "p": [[0, 4.3], [0.7, 4.3], [0.7, 5], [0, 5]], "relleno": "ninguno"},
                            {"t": "poligono", "p": [[7, 0], [12, 0], [15, 4], [10, 4]], "relleno": "suave"},
                        ],
                        "etiquetas": [{"x": 2.5, "y": 2.5, "texto": "A"}, {"x": 11, "y": 2, "texto": "B"}],
                        "alt": "Dos figuras con cuatro lados iguales: la A tiene un cuadradito de ángulo recto en cada esquina y la B está inclinada, sin ángulos rectos",
                    },
                    "pasos": [
                        "**Entiende el problema.** Rosa da dos pistas: los cuatro lados miden lo mismo y ningún ángulo es recto. Un ángulo recto mide 90°, como la esquina de un cuaderno. Buscamos la figura que cumple las dos pistas a la vez.",
                        "**Usa la pista de los lados.** Solo dos figuras de la lista de la lección tienen siempre los cuatro lados iguales: el cuadrado (A en el dibujo) y el rombo (B). Descartamos el rectángulo, el romboide y el trapecio, porque tienen lados de distinta medida.",
                        "**Usa la pista de los ángulos.** El cuadrado tiene cuatro ángulos rectos, y Rosa dice que la pieza no los tiene. Descartamos el cuadrado y queda el rombo.",
                        "**Cuida un error frecuente.** Ojo: si giras un cuadrado, parece un rombo, pero sus esquinas siguen midiendo 90°. Lo que decide el nombre son los lados y los ángulos, no la posición en que está dibujada la figura.",
                        "**Comprueba.** Compara el rombo con la descripción completa. ¿Tiene cuatro lados iguales? Sí. ¿Le faltan los ángulos rectos? También: dos de sus ángulos son más cerrados que 90° y los otros dos son más abiertos.",
                    ],
                    "respuesta": "La pieza de madera es un rombo.",
                },
                {
                    "enunciado": "Un terreno en forma de L tiene 12 m de base y 8 m de altura. Le falta una esquina de 5 m por 3 m (5 m a lo largo de la base y 3 m a lo largo de la altura). ¿Cuántos metros de malla se necesitan para cercarlo?",
                    "visual": FIGURA_L,
                    "pasos": [
                        "**Entiende el problema.** Cercar es poner malla por todo el borde, así que buscamos el contorno: la suma de todos los lados. La L tiene seis lados. Conocemos cuatro (12 m, 8 m, 5 m y 3 m) y faltan dos.",
                        "**Halla el lado de arriba.** 12 − 5 = 7 m. Si el terreno estuviera completo, arriba mediría 12 m, igual que la base. Como a la esquina que falta le corresponden 5 m de ese largo, se los quitamos.",
                        "**Halla el lado de la derecha.** 8 − 3 = 5 m. Completo mediría 8 m, igual que el lado izquierdo, pero la esquina que falta le quita 3 m. Ojo: este lado también mide 5 m, pero es distinto del borde de 5 m de la esquina.",
                        "**Ordena los seis lados.** Empieza en la base y recorre el borde con el dedo: 12 m, 5 m, 5 m, 3 m, 7 m y 8 m. Son seis medidas para seis lados, así que no falta ni se repite ninguno.",
                        "**Suma todo el contorno.** 12 + 5 + 5 + 3 + 7 + 8 = 40 m. Sumamos porque la malla pasa por todos los lados, uno después de otro.",
                        "**Comprueba.** Los tramos horizontales de arriba suman 7 + 5 = 12 m, como la base. Los verticales de la derecha suman 5 + 3 = 8 m, como el lado izquierdo. Entonces el contorno es 12 + 12 + 8 + 8 = 40 m.",
                    ],
                    "respuesta": "Se necesitan 40 m de malla para cercar el terreno.",
                },
                {
                    "enunciado": "La pileta de una plaza tiene forma de hexágono regular. ¿Cuánto mide cada ángulo interior?",
                    "visual": {
                        "tipo": "geometria",
                        "formas": [
                            {"t": "poligono", "p": [[2, 0], [1, 1.732], [-1, 1.732], [-2, 0], [-1, -1.732], [1, -1.732]], "relleno": "suave"},
                            {"t": "linea", "p": [[-1, -1.732], [-1, 1.732]], "punteada": True},
                            {"t": "linea", "p": [[-1, -1.732], [1, 1.732]], "punteada": True},
                            {"t": "linea", "p": [[-1, -1.732], [2, 0]], "punteada": True},
                        ],
                        "etiquetas": [
                            {"x": -1.333, "y": 0, "texto": "1"}, {"x": -0.333, "y": 0.577, "texto": "2"},
                            {"x": 0.667, "y": 0, "texto": "3"}, {"x": 0.667, "y": -1.155, "texto": "4"},
                        ],
                        "alt": "Hexágono regular dividido, desde un mismo vértice, en cuatro triángulos numerados",
                    },
                    "pasos": [
                        "**Entiende el problema.** Un hexágono tiene 6 lados y 6 ángulos. «Regular» quiere decir que todos sus lados y todos sus ángulos son iguales. Un ángulo interior es el que se forma dentro de la figura, en cada esquina.",
                        "**Divide el hexágono en triángulos.** Desde un vértice (una esquina), traza líneas hacia las esquinas que no son vecinas. Salen 6 − 2 = 4 triángulos. Cada lado del hexágono forma un triángulo con esa esquina, menos los 2 lados que la tocan: por eso restamos 2.",
                        "**Suma los ángulos de los triángulos.** 4 × 180° = 720°. Los ángulos de cualquier triángulo suman 180° y aquí hay 4. Todas las puntas de los triángulos están en las esquinas del hexágono, y juntas las llenan. Por eso los 6 ángulos del hexágono también suman 720°.",
                        "**Reparte la suma.** 720° ÷ 6 = 120°. Dividimos entre 6 porque hay 6 ángulos iguales. Ojo: aquí no se divide entre 4, que es la cantidad de triángulos; preguntan por los ángulos del hexágono.",
                        "**Comprueba.** Piensa en un piso de mayólicas hexagonales: en cada punto se juntan 3 esquinas. Con nuestro resultado, 120° + 120° + 120° = 360°, una vuelta completa. Por eso encajan sin dejar huecos.",
                    ],
                    "respuesta": "Cada ángulo interior de la pileta mide 120°.",
                },
            ],
            "resumen": "- Para reconocer una figura, revisa lados, ángulos y paralelismo.\n- Una figura se identifica por todas sus condiciones a la vez, no por cómo está girada.\n- Los ángulos interiores de un polígono de $n$ lados suman $(n-2)\\times 180°$.\n- En el contorno solo cuentan los lados que dan al exterior.",
            "repaso": "Mañana, describe por escrito tres objetos de tu casa sin nombrar su forma y pide a alguien que la adivine. En una semana, repasa las figuras en L y los ángulos de polígonos.",
        },
        "alternativa": {
            "titulo": "El detective de figuras",
            "explicacion": r"""Si las definiciones se te mezclan, conviértelas en un juego de preguntas de **sí** o **no**. Dibuja la figura en una hoja cuadriculada, aunque no salga perfecta, y responde en orden:

- ¿Los cuatro ángulos son rectos?
- ¿Los cuatro lados miden lo mismo?
- ¿Cuántos pares de lados paralelos hay?

La tabla de abajo tiene una fila para cada figura. Cada respuesta tacha filas hasta que queda una sola.

Para el **contorno** usa el dedo: ponlo en una esquina y recorre el borde hasta volver al inicio. Cada vez que el dedo cambia de dirección empieza un lado nuevo. Cuenta los lados antes de sumar; si el dibujo muestra menos números que lados, todavía te falta deducir alguna medida.

Si el dedo tiene que cruzar por dentro de la figura, esa línea no pertenece al borde.""",
            "visuales": [
                {
                    "titulo": "Tabla de sospechosos",
                    "visual": {
                        "tipo": "tabla", "titulo": "Cuadriláteros",
                        "columnas": ["Figura", "¿Ángulos rectos?", "¿Lados iguales?", "Pares de paralelas"],
                        "filas": [
                            ["Cuadrado", "Sí", "Sí", 2], ["Rectángulo", "Sí", "No", 2], ["Rombo", "No", "Sí", 2],
                            ["Romboide", "No", "No", 2], ["Trapecio", "No siempre", "No", 1],
                        ],
                    },
                    "texto": "Responde las preguntas de izquierda a derecha y descarta filas. No hay dos figuras con las mismas tres respuestas.",
                }
            ],
            "ejemplos": [
                {
                    "enunciado": "Una ventana tiene los cuatro ángulos rectos, 2 m de largo y 1 m de alto. ¿Qué figura es y cuánto mide su contorno?",
                    "visual": {
                        "tipo": "geometria",
                        "formas": [
                            {"t": "poligono", "p": [[0, 0], [2, 0], [2, 1], [0, 1]], "relleno": "suave"},
                            {"t": "poligono", "p": [[0, 0], [0.1, 0], [0.1, 0.1], [0, 0.1]], "relleno": "ninguno"},
                            {"t": "poligono", "p": [[1.9, 0], [2, 0], [2, 0.1], [1.9, 0.1]], "relleno": "ninguno"},
                            {"t": "poligono", "p": [[1.9, 0.9], [2, 0.9], [2, 1], [1.9, 1]], "relleno": "ninguno"},
                            {"t": "poligono", "p": [[0, 0.9], [0.1, 0.9], [0.1, 1], [0, 1]], "relleno": "ninguno"},
                        ],
                        "etiquetas": [{"x": 1, "y": -0.12, "texto": "2 m"}, {"x": -0.16, "y": 0.5, "texto": "1 m"}],
                        "alt": "Ventana de 2 m de largo y 1 m de alto, con un cuadradito de ángulo recto en cada esquina",
                    },
                    "pasos": [
                        "**Entiende el problema.** Hay dos preguntas: el nombre de la figura y la medida de su contorno, que es todo el borde. Para el nombre jugaremos al detective: cada respuesta de sí o no tacha figuras de la tabla de sospechosos.",
                        "**Pregunta por los ángulos.** ¿Los cuatro ángulos son rectos, es decir, de 90°? Sí, lo dice el enunciado. Tachamos el rombo, el romboide y el trapecio. Quedan dos sospechosos: el cuadrado y el rectángulo.",
                        "**Pregunta por los lados.** ¿Los cuatro lados miden lo mismo? No: el largo es 2 m y el alto es 1 m. Tachamos el cuadrado. Queda una sola figura: el rectángulo.",
                        "**Recorre el borde con el dedo.** Empieza en una esquina: largo, alto, largo, alto. Cambias de dirección en cada esquina, así que son cuatro lados. En un rectángulo los lados opuestos (los que están frente a frente) son iguales: 2 m, 1 m, 2 m y 1 m.",
                        "**Suma los cuatro lados.** 2 + 1 + 2 + 1 = 6 m. Ojo: si sumas solo 2 + 1, recorres la mitad del borde. El enunciado da dos medidas, pero la ventana tiene cuatro lados.",
                        "**Comprueba.** Para el nombre, mira las paralelas (líneas que nunca se juntan): hay 2 pares, como dice la tabla para el rectángulo. Para el contorno, un largo y un alto son 3 m, media vuelta. La vuelta entera es 3 × 2 = 6 m.",
                    ],
                    "respuesta": "La ventana es un rectángulo y su contorno mide 6 m.",
                }
            ],
            "resumen": "- Pregunta por ángulos, lados y paralelas, en ese orden.\n- Dibuja siempre, aunque sea un esbozo.\n- Recorre el borde con el dedo y cuenta los lados antes de sumar.",
        },
    },
    {
        "desempeno": "C3.2",
        "titulo": "Estrategias para hallar volúmenes",
        "objetivo": "Al terminar podrás elegir y adaptar el procedimiento adecuado para calcular el volumen de prismas, cilindros, conos, pirámides y cuerpos compuestos.",
        "previos": ["Área del rectángulo, del triángulo y del círculo", "Potencias con exponente 2 y 3", "Unidades: cm, m y litros"],
        "leccion": {
            "titulo": "¿Cuánto espacio ocupa?",
            "explicacion": r"""El **volumen** mide el espacio que ocupa un cuerpo. Se expresa en unidades cúbicas: cm³ o m³. Para medir líquidos usamos litros: $1\,000$ cm³ equivalen a 1 litro, y 1 m³ equivale a $1\,000$ litros.

Antes de aplicar una fórmula, pregúntate: **¿el cuerpo mantiene el mismo grosor de abajo hacia arriba o termina en punta?**

**Si mantiene el grosor** (prismas y cilindros), multiplica el área de la base por la altura:

- Prisma rectangular: $V=largo\times ancho\times alto$
- Prisma triangular: el área del triángulo por el fondo
- Cilindro: $V=\pi\times r^2\times h$

**Si termina en punta** (pirámides y conos), ocupa la tercera parte del cuerpo recto que tiene la misma base y la misma altura:

- Pirámide: $V=\frac{1}{3}\times A_{base}\times h$
- Cono: $V=\frac{1}{3}\times\pi\times r^2\times h$

**Si es un cuerpo compuesto**, sepáralo en partes conocidas, calcula cada volumen y suma. Si tiene un hueco, resta.

**Si es un objeto irregular**, como una piedra, sumérgelo en agua: el volumen que sube el agua es el volumen del objeto. Esta estrategia reemplaza a la fórmula cuando no existe una.

Revisa siempre dos cosas: que todas las medidas estén en la misma unidad y que uses el **radio**, no el diámetro.""",
            "cotidianos": "- Un tanque elevado: su capacidad en litros se calcula con el volumen del cilindro.\n- Un cajón de fruta en el mercado: el volumen indica cuánta fruta puede entrar.\n- La mezcla para un techo: los metros cúbicos de concreto son largo por ancho por espesor.",
            "visuales": [
                {
                    "titulo": "Base por altura",
                    "visual": {"tipo": "solido", "solido": "cilindro", "etiquetas": {"radio": "2 m", "alto": "3 m"}, "alt": "Cilindro de 2 m de radio y 3 m de altura"},
                    "texto": "El círculo de la base se repite a lo largo de toda la altura, por eso se multiplica su área por 3.",
                },
                {
                    "titulo": "La misma base y altura, pero en punta",
                    "visual": {"tipo": "solido", "solido": "cono", "etiquetas": {"radio": "2 m", "alto": "3 m"}, "alt": "Cono de 2 m de radio y 3 m de altura"},
                    "texto": "Con tres conos como este llenarías exactamente el cilindro anterior.",
                },
            ],
            "simulador": "volumenes",
            "ejemplos": [
                {
                    "enunciado": "Una pecera mide 50 cm de largo, 30 cm de ancho y 20 cm de alto. ¿Cuántos litros de agua caben si se llena por completo?",
                    "visual": {
                        "tipo": "geometria",
                        "formas": [
                            {"t": "poligono", "p": [[0, 20], [50, 20], [66, 32], [16, 32]], "relleno": "suave"},
                            {"t": "poligono", "p": [[50, 0], [66, 12], [66, 32], [50, 20]]},
                            {"t": "poligono", "p": [[0, 0], [50, 0], [50, 20], [0, 20]], "relleno": "suave"},
                            {"t": "linea", "p": [[0, 0], [16, 12]], "punteada": True}, {"t": "linea", "p": [[16, 12], [66, 12]], "punteada": True},
                            {"t": "linea", "p": [[16, 12], [16, 32]], "punteada": True},
                        ],
                        "etiquetas": [{"x": 25, "y": -4, "texto": "50 cm"}, {"x": -7, "y": 10, "texto": "20 cm"}, {"x": 65, "y": 3.5, "texto": "30 cm"}],
                        "alt": "Pecera con forma de prisma rectangular de 50 cm de largo, 30 cm de ancho y 20 cm de alto",
                    },
                    "pasos": [
                        "**Entiende el problema.** La pecera es una caja: un prisma rectangular. Tiene el mismo grosor de abajo hacia arriba. Nos piden litros, así que primero hallamos el volumen (el espacio de adentro) en cm³ y después lo pasamos a litros.",
                        "**Halla el área de la base.** 50 × 30 = 1 500 cm². La base es el piso de la pecera, un rectángulo de 50 cm por 30 cm. Su área es largo por ancho y dice cuántos cuadraditos de 1 cm de lado cubren el piso.",
                        "**Multiplica por la altura.** 1 500 × 20 = 30 000 cm³. Sobre cada cuadradito del piso va un cubito de 1 cm: así se forma una capa de 1 500 cubitos. En 20 cm de alto entran 20 capas iguales.",
                        "**Pasa a litros.** 30 000 ÷ 1 000 = 30 litros. Un litro ocupa 1 000 cm³. Dividimos para saber cuántos grupos de 1 000 cm³ hay. Ojo: no es multiplicar, porque un litro es mucho más grande que un cm³.",
                        "**Comprueba.** Un cubo de 10 cm de lado ocupa 10 × 10 × 10 = 1 000 cm³, o sea, 1 litro. En la pecera, a lo largo entran 5 cubos; a lo ancho, 3; y a lo alto, 2. En total, 5 × 3 × 2 = 30 cubos, es decir, 30 litros.",
                    ],
                    "respuesta": "En la pecera caben 30 litros de agua.",
                },
                {
                    "enunciado": r"Un tanque cilíndrico tiene 4 m de diámetro y 3 m de altura. ¿Cuál es su volumen? Usa $\pi\approx 3.14$.",
                    "visual": {
                        "tipo": "geometria",
                        "formas": [
                            {"t": "circulo", "c": [2, 2], "r": 2, "relleno": "suave"},
                            {"t": "linea", "p": [[0, 2], [4, 2]]},
                            {"t": "poligono", "p": [[6.5, 0], [10.5, 0], [10.5, 3], [6.5, 3]], "relleno": "suave"},
                        ],
                        "etiquetas": [
                            {"x": 2, "y": 2.4, "texto": "4 m"}, {"x": 2, "y": -0.6, "texto": "Desde arriba"},
                            {"x": 8.5, "y": 3.5, "texto": "4 m"}, {"x": 5.8, "y": 1.5, "texto": "3 m"}, {"x": 8.5, "y": -0.6, "texto": "De frente"},
                        ],
                        "alt": "Dos vistas del tanque: desde arriba, un círculo de 4 m de diámetro; de frente, un rectángulo de 4 m de ancho y 3 m de alto",
                    },
                    "pasos": [
                        "**Entiende el problema.** Un cilindro tiene forma de lata: su base es un círculo y mantiene el mismo grosor hasta arriba. Por eso su volumen es el área de la base por la altura. El diámetro, 4 m, cruza el círculo pasando por el centro.",
                        "**Halla el radio.** 4 ÷ 2 = 2 m. El radio va del centro al borde, así que es la mitad del diámetro. Ojo: la fórmula usa el radio. Con el diámetro, el volumen te saldría 4 veces más grande.",
                        r"**Eleva el radio al cuadrado.** El área del círculo es $\pi\times r^2$: un poco más de 3 cuadrados que tienen el radio como lado. Cada cuadrado mide 2 × 2 = 4 m². Recuerda que elevar al cuadrado es multiplicar el número por sí mismo.",
                        r"**Calcula el área de la base.** 3.14 × 4 = 12.56 m². Ponemos 3.14 en lugar de $\pi$ porque así lo pide el enunciado. Este es el tamaño del piso redondo del tanque.",
                        "**Multiplica por la altura.** 12.56 × 3 = 37.68 m³. Cada metro de alto es una capa de 12.56 m³, y el tanque tiene 3 metros de alto. La unidad es m³ porque medimos espacio.",
                        "**Comprueba.** Imagina el tanque dentro de una caja que ocupa 4 × 4 × 3 = 48 m³. El piso de la caja tiene 4 cuadrados de 2 m de lado, y el círculo ocupa 3.14 de ellos. Cada cuadrado, con su altura, ocupa 48 ÷ 4 = 12 m³. Entonces, 12 × 3.14 = 37.68 m³.",
                    ],
                    "respuesta": "El volumen del tanque es de 37.68 m³, aproximadamente.",
                },
                {
                    "enunciado": "Un recipiente con forma de caja tiene una base de 30 cm por 20 cm y contiene agua. Se sumerge por completo una piedra y el agua sube 2.5 cm, sin derramarse. ¿Cuál es el volumen de la piedra?",
                    "visual": {
                        "tipo": "geometria",
                        "formas": [
                            {"t": "poligono", "p": [[0, 0], [30, 0], [30, 10], [0, 10]], "relleno": "suave"},
                            {"t": "poligono", "p": [[30, 0], [38, 6], [38, 16], [30, 10]], "relleno": "suave"},
                            {"t": "poligono", "p": [[0, 10], [30, 10], [30, 12.5], [0, 12.5]]},
                            {"t": "poligono", "p": [[30, 10], [38, 16], [38, 18.5], [30, 12.5]]},
                            {"t": "poligono", "p": [[0, 12.5], [30, 12.5], [38, 18.5], [8, 18.5]], "relleno": "suave"},
                            {"t": "poligono", "p": [[0, 0], [30, 0], [30, 18], [0, 18]], "relleno": "ninguno"},
                            {"t": "poligono", "p": [[30, 0], [38, 6], [38, 24], [30, 18]], "relleno": "ninguno"},
                            {"t": "linea", "p": [[0, 18], [8, 24]]},
                            {"t": "linea", "p": [[8, 24], [38, 24]]},
                            {"t": "poligono", "p": [[8, 1], [20, 1], [22, 4], [18, 8], [11, 7.5], [7, 4]], "relleno": "hueco"},
                        ],
                        "etiquetas": [
                            {"x": 15, "y": -2.4, "texto": "30 cm"}, {"x": 38.5, "y": 1.6, "texto": "20 cm"},
                            {"x": 42.8, "y": 17.2, "texto": "2.5 cm"}, {"x": 14.5, "y": 4.3, "texto": "piedra"},
                        ],
                        "alt": "Recipiente con forma de caja, con base de 30 cm por 20 cm. Hay una piedra en el fondo y se resalta la franja de 2.5 cm que subió el agua",
                    },
                    "pasos": [
                        "**Entiende el problema.** Conocemos la base del recipiente, 30 cm por 20 cm, y cuánto subió el agua, 2.5 cm. La piedra es irregular: no es una caja ni un cilindro, así que ninguna fórmula nos da directamente su volumen.",
                        "**Cambia la piedra por agua.** Al entrar, la piedra ocupa un lugar y empuja el agua hacia arriba. El espacio que gana el agua al subir es igual al que ocupa la piedra. Entonces basta con hallar el volumen de esa subida.",
                        "**Mira la forma de la subida.** Es una caja muy baja: su base es la misma del recipiente y su altura es solo lo que subió el agua, 2.5 cm. Ojo: no se usa la altura total del agua, porque una parte ya estaba antes.",
                        "**Halla el área de la base.** 30 × 20 = 600 cm². La base es un rectángulo, por eso multiplicamos largo por ancho.",
                        "**Multiplica por lo que subió.** 600 × 2.5 = 1 500 cm³. Es la misma idea de cualquier caja: área de la base por altura. Ese es el volumen de la subida y también el de la piedra.",
                        "**Comprueba.** Piensa en capas de agua de 1 cm de alto: cada una tiene 600 cm³. Subieron dos capas y media: 600 + 600 + 300 = 1 500 cm³, el mismo resultado.",
                    ],
                    "respuesta": "El volumen de la piedra es de 1 500 cm³.",
                },
            ],
            "resumen": "- Cuerpos de grosor constante: área de la base por altura.\n- Cuerpos en punta: la tercera parte de ese resultado.\n- Cuerpos compuestos: separar, calcular y sumar.\n- Objetos irregulares: medir el agua que desplazan.\n- Usa el radio y una sola unidad de medida.",
            "repaso": "En tres días, calcula el volumen de una caja y de una lata de tu casa midiéndolas con una regla. En dos semanas, repasa los cuerpos compuestos y el nivel del agua.",
        },
        "alternativa": {
            "titulo": "Volumen por capas",
            "explicacion": r"""Olvida las fórmulas por un momento y piensa en **cubitos** de 1 cm de lado.

Para llenar una caja de 4 cm por 3 cm, primero cubres el piso: entran $4\times 3=12$ cubitos. Esa es la **primera capa**. Si la caja tiene 5 cm de alto, entran 5 capas iguales: $12\times 5=60$ cubitos. El volumen es 60 cm³.

Eso es todo: **cubitos de una capa × cantidad de capas**.

Con un cilindro ocurre lo mismo, solo que cada capa es redonda, como una pila de monedas iguales. El área del círculo dice cuánto hay en una capa, y la altura dice cuántas capas hay.

¿Y un cono? Imagina un vaso cónico y una lata con la misma boca y la misma altura. Si vacías el vaso lleno de arroz en la lata, necesitas hacerlo **tres veces** para llenarla. Por eso el cono es un tercio.""",
            "visuales": [
                {
                    "titulo": "Dos capas de seis cubitos",
                    "visual": {"tipo": "cubos", "alturas": [[2, 2, 2], [2, 2, 2]], "alt": "Prisma formado por dos capas de seis cubos cada una"},
                    "texto": "Cada capa tiene 3 × 2 = 6 cubitos. Con dos capas hay 12 cubitos.",
                }
            ],
            "ejemplos": [
                {
                    "enunciado": "Una caja de 6 cm de largo, 4 cm de ancho y 3 cm de alto se llena con cubitos de 1 cm de lado. ¿Cuántos entran?",
                    "visual": {
                        "tipo": "cubos", "alturas": [[3, 1, 1, 1, 1, 1], [1, 1, 1, 1, 1, 1], [1, 1, 1, 1, 1, 1], [1, 1, 1, 1, 1, 1]],
                        "alt": "Caja a medio llenar: el piso está cubierto con 4 filas de 6 cubitos y en una esquina del fondo hay una torre de 3 cubitos que marca la altura",
                    },
                    "pasos": [
                        "**Entiende el problema.** Tenemos una caja vacía y cubitos que miden 1 cm por cada lado. Hay que contar cuántos la llenan sin dejar huecos. En vez de contarlos uno por uno, los contaremos por capas, como si fueran pisos.",
                        "**Arma una fila.** La caja mide 6 cm de largo y cada cubito ocupa 1 cm. Entonces, en una fila a lo largo entran 6 cubitos, uno pegado al otro.",
                        "**Cubre el piso.** La caja mide 4 cm de ancho y cada fila ocupa 1 cm, así que entran 4 filas. Son 6 × 4 = 24 cubitos. Multiplicamos porque las 4 filas tienen la misma cantidad. Esta es la primera capa.",
                        "**Cuenta las capas.** La caja mide 3 cm de alto y cada capa tiene 1 cm de alto, como los cubitos. Entran 3 capas, una encima de otra. En el dibujo, la torre de la esquina muestra esa altura.",
                        "**Multiplica cubitos por capas.** 24 × 3 = 72 cubitos. Todas las capas son iguales, por eso multiplicamos. Ojo: no sumes 24 + 3; el 3 dice cuántas veces se repite la capa de 24.",
                        "**Comprueba.** Cuenta de otra forma: por tajadas, como un pan de molde. La tajada del costado mide 4 cm por 3 cm y tiene 4 × 3 = 12 cubitos. A lo largo hay 6 tajadas: 12 × 6 = 72 cubitos.",
                    ],
                    "respuesta": "Entran 72 cubitos, es decir, el volumen de la caja es de 72 cm³.",
                }
            ],
            "resumen": "- Volumen = lo que entra en una capa × cantidad de capas.\n- En un cilindro, cada capa es un círculo.\n- Un cono llena la tercera parte del cilindro de igual base y altura.",
        },
    },
    {
        "desempeno": "C3.3",
        "titulo": "Triángulos que resuelven problemas",
        "objetivo": "Al terminar podrás representar una situación real con un triángulo y usar las relaciones entre sus lados y ángulos para hallar medidas.",
        "previos": ["Clasificación de ángulos", "Cuadrado de un número y raíz cuadrada", "Proporciones sencillas"],
        "leccion": {
            "titulo": "El triángulo escondido en las cosas",
            "explicacion": r"""Una escalera apoyada, una sombra, un techo a dos aguas o el atajo que cruza un parque forman triángulos. Algunos se ven y otros hay que imaginarlos. El primer paso siempre es **dibujar el triángulo y escribir los datos en él**. Después, elige la relación que corresponda.

**1. ¿Se puede formar el triángulo?** Cada lado debe ser menor que la suma de los otros dos y mayor que su diferencia. Con varillas de 5 y 9, la tercera debe medir más de 4 y menos de 14.

**2. Ángulos.** Los tres ángulos interiores suman 180°. Si dos lados son iguales, los ángulos que se les oponen también lo son.

**3. Ángulo recto: Pitágoras.** Si hay un ángulo de 90°, el lado que está al frente es la **hipotenusa** y se cumple $c^2=a^2+b^2$. Para hallar un cateto, se resta: $a^2=c^2-b^2$.

**4. Triángulos semejantes.** Dos triángulos con los mismos ángulos tienen sus lados en la misma proporción. A una misma hora, el sol ilumina todo con la misma inclinación, por eso altura y sombra son proporcionales.

**¿Cuál usar?** Si conoces ángulos, piensa en los 180°. Si hay una pared y un piso, o un largo y un ancho, busca Pitágoras. Si comparas dos situaciones parecidas de distinto tamaño, usa semejanza. Al final revisa que el resultado tenga sentido: la hipotenusa siempre es el lado más largo.""",
            "cotidianos": "- Una escalera apoyada en la pared: pared, piso y escalera forman un triángulo rectángulo.\n- La sombra de un árbol: permite conocer su altura sin subir a medirlo.\n- Cruzar un parque en diagonal: el atajo es la hipotenusa.",
            "visuales": [
                {
                    "titulo": "La escalera y la pared",
                    "visual": {
                        "tipo": "geometria",
                        "formas": [{"t": "poligono", "p": [[0, 0], [3, 0], [0, 4]], "relleno": "suave"}],
                        "etiquetas": [{"x": 1.5, "y": -0.35, "texto": "3 m"}, {"x": -0.4, "y": 2, "texto": "4 m"}, {"x": 1.9, "y": 2.3, "texto": "5 m"}],
                        "alt": "Triángulo rectángulo con catetos de 3 m y 4 m e hipotenusa de 5 m",
                    },
                    "texto": "El ángulo recto está entre el piso y la pared. La escalera es la hipotenusa: 9 + 16 = 25 y su raíz es 5.",
                },
                {
                    "titulo": "Dos sombras a la misma hora",
                    "visual": {
                        "tipo": "geometria",
                        "formas": [
                            {"t": "poligono", "p": [[0, 0], [2, 0], [0, 1.5]], "relleno": "suave"},
                            {"t": "poligono", "p": [[4, 0], [12, 0], [4, 6]]},
                        ],
                        "etiquetas": [
                            {"x": 1, "y": -0.6, "texto": "2 m"}, {"x": -0.8, "y": 0.75, "texto": "1.5 m"},
                            {"x": 8, "y": -0.6, "texto": "8 m"}, {"x": 3.4, "y": 3, "texto": "?"},
                        ],
                        "alt": "Dos triángulos rectángulos con la misma inclinación: uno de 1.5 m de altura y 2 m de sombra, otro con 8 m de sombra",
                    },
                    "texto": "La sombra grande es 4 veces la pequeña, así que la altura también es 4 veces mayor: 6 m.",
                },
            ],
            "simulador": "triangulos",
            "ejemplos": [
                {
                    "enunciado": "Para un móvil se tienen dos varillas de 5 cm y 9 cm. ¿Entre qué valores puede estar la medida de la tercera varilla para formar un triángulo?",
                    "visual": {
                        "tipo": "geometria",
                        "formas": [
                            {"t": "linea", "p": [[0, 0], [9, 0]]}, {"t": "linea", "p": [[0, 0], [3, 4]]},
                            {"t": "linea", "p": [[3, 4], [9, 0]], "punteada": True},
                        ],
                        "etiquetas": [{"x": 4.5, "y": -0.5, "texto": "9 cm"}, {"x": 0.7, "y": 2.3, "texto": "5 cm"}, {"x": 6.4, "y": 2.5, "texto": "?"}],
                        "alt": "Varillas de 9 cm y 5 cm unidas por un extremo; una línea punteada con un signo de pregunta une los otros dos extremos",
                    },
                    "pasos": [
                        "**Entiende el problema.** Dos lados del triángulo miden 5 cm y 9 cm. No piden una sola medida, sino desde dónde hasta dónde puede ir la tercera. Imagina que las dos varillas están unidas por un extremo y se abren como una tijera.",
                        "**Halla el límite mayor.** 5 + 9 = 14 cm. Si abres las varillas del todo, quedan en línea recta, una a continuación de la otra. Sus puntas no pueden alejarse más de 14 cm. Para que haya triángulo, la tercera debe medir menos que eso.",
                        "**Halla el límite menor.** 9 − 5 = 4 cm. Si cierras las varillas del todo, la de 5 cm queda sobre la de 9 cm y sobran 4 cm. Las puntas no pueden acercarse más, así que la tercera debe medir más de 4 cm.",
                        "**Decide si los límites cuentan.** Con 4 cm o con 14 cm exactos, las tres varillas quedan echadas en una misma línea y no encierran ningún espacio. Ojo: por eso esos dos valores no sirven; la medida va entre ellos.",
                        "**Comprueba.** Para cerrar, los dos lados más cortos juntos deben superar al más largo. Con 3 cm no cierra: 3 + 5 = 8, menos que 9. Con 10 cm sí: 5 + 9 = 14, más que 10. Con 15 cm no: 5 + 9 = 14, menos que 15.",
                    ],
                    "respuesta": "La tercera varilla debe medir más de 4 cm y menos de 14 cm.",
                },
                {
                    "enunciado": "Una escalera de 2.5 m se apoya en una pared vertical y su pie está a 0.7 m de ella, sobre un piso horizontal. ¿A qué altura de la pared llega?",
                    "visual": {
                        "tipo": "geometria",
                        "formas": [
                            {"t": "poligono", "p": [[0, 0], [0.7, 0], [0, 2.4]], "relleno": "suave"},
                            {"t": "poligono", "p": [[0, 0], [0.12, 0], [0.12, 0.12], [0, 0.12]], "relleno": "ninguno"},
                        ],
                        "etiquetas": [{"x": 0.35, "y": -0.2, "texto": "0.7 m"}, {"x": -0.18, "y": 1.2, "texto": "?"}, {"x": 0.68, "y": 1.25, "texto": "2.5 m"}],
                        "alt": "Triángulo rectángulo: el piso mide 0.7 m, la escalera inclinada mide 2.5 m y la altura en la pared es desconocida",
                    },
                    "pasos": [
                        "**Entiende el problema.** La pared, el piso y la escalera forman un triángulo. Entre la pared y el piso hay un ángulo recto, de 90°. Conocemos la escalera, 2.5 m, y la distancia en el piso, 0.7 m. Buscamos la altura en la pared: la llamaremos $h$.",
                        "**Reconoce cada lado.** La escalera está al frente del ángulo recto: es la **hipotenusa**, el lado más largo. El piso y la pared forman ese ángulo: son los **catetos**. Entonces buscamos un cateto.",
                        "**Elige la relación.** Pitágoras dice que los cuadrados de los dos catetos suman el cuadrado de la hipotenusa: $h^2+0.7^2=2.5^2$. Para dejar solo $h^2$, restamos $0.7^2$ a los dos lados: $h^2=2.5^2-0.7^2$. Ojo: se suma solo cuando buscas la hipotenusa.",
                        "**Calcula los cuadrados.** Elevar al cuadrado es multiplicar un número por sí mismo. La escalera: 2.5 × 2.5 = 6.25. El piso: 0.7 × 0.7 = 0.49. Ojo: no es multiplicar por 2.",
                        r"**Resta.** 6.25 − 0.49 = 5.76. Este número todavía no es la altura: es la altura multiplicada por sí misma, es decir, $h^2$.",
                        r"**Saca la raíz cuadrada.** $h=\sqrt{5.76}=2.4$ m. La raíz pregunta: ¿qué número multiplicado por sí mismo da 5.76? Como 2 × 2 = 4 y 3 × 3 = 9, está entre 2 y 3. Al probar, 2.4 × 2.4 = 5.76.",
                        "**Comprueba.** Vuelve a la relación con la altura hallada: 2.4 × 2.4 + 0.7 × 0.7 = 6.25, igual que 2.5 × 2.5. Además, 2.4 m es menos que 2.5 m: tiene sentido, porque una escalera inclinada llega un poco más abajo que su propio largo.",
                    ],
                    "respuesta": "La escalera llega a 2.4 m de altura.",
                },
                {
                    "enunciado": "Mateo mide 1.5 m y su sombra, 2 m. A la misma hora, la sombra de un edificio mide 14 m. ¿Qué altura tiene el edificio?",
                    "visual": {
                        "tipo": "geometria",
                        "formas": [
                            {"t": "poligono", "p": [[0, 0], [2, 0], [0, 1.5]], "relleno": "suave"},
                            {"t": "poligono", "p": [[5, 0], [19, 0], [5, 10.5]], "relleno": "suave"},
                        ],
                        "etiquetas": [
                            {"x": 1, "y": -1, "texto": "2 m"}, {"x": -1.8, "y": 0.8, "texto": "1.5 m"},
                            {"x": 12, "y": -1, "texto": "14 m"}, {"x": 4.2, "y": 5.2, "texto": "?"},
                            {"x": 0.6, "y": 2.6, "texto": "Mateo"}, {"x": 8.7, "y": 3.2, "texto": "Edificio"},
                        ],
                        "alt": "Dos triángulos rectángulos con la misma inclinación: el de Mateo, de 1.5 m de altura y 2 m de sombra, y el del edificio, de altura desconocida y 14 m de sombra",
                    },
                    "pasos": [
                        "**Entiende el problema.** De Mateo conocemos la altura, 1.5 m, y la sombra, 2 m. Del edificio conocemos solo la sombra, 14 m. Buscamos su altura: la llamaremos $h$. La pista clave es «a la misma hora».",
                        "**Encuentra los triángulos.** La altura, la sombra y el rayo de sol forman un triángulo. A la misma hora el sol cae con la misma inclinación, así que los dos triángulos tienen los mismos ángulos. Son **semejantes**: igual forma, distinto tamaño.",
                        r"**Escribe la proporción.** $\frac{h}{14}=\frac{1.5}{2}$. En los triángulos semejantes, dividir la altura entre la sombra da lo mismo en los dos. Ojo: arriba van las alturas y abajo las sombras; a la izquierda el edificio y a la derecha Mateo.",
                        "**Deja sola la altura.** $h=1.5\\times 14\\div 2$. En la proporción, $h$ está dividida entre 14. Para dejarla sola hacemos lo contrario: multiplicamos por 14 los dos lados de la igualdad.",
                        "**Calcula.** 1.5 × 14 = 21. Luego, 21 ÷ 2 = 10.5 m. Trabajamos todo en metros, por eso la altura también sale en metros.",
                        "**Comprueba.** La sombra del edificio es 14 ÷ 2 = 7 veces la de Mateo. Entonces su altura también debe ser 7 veces la de Mateo: 1.5 × 7 = 10.5 m. Coincide.",
                    ],
                    "respuesta": "El edificio mide 10.5 m de altura.",
                },
            ],
            "resumen": "- Dibuja el triángulo antes de calcular.\n- Cada lado es menor que la suma de los otros dos.\n- Los ángulos suman 180°.\n- Con un ángulo recto, $c^2=a^2+b^2$.\n- Triángulos con los mismos ángulos tienen lados proporcionales.",
            "repaso": "En tres días, mide tu sombra y la de un poste a la misma hora y calcula la altura del poste. En una semana, repasa Pitágoras con escaleras y diagonales.",
        },
        "alternativa": {
            "titulo": "La soga de los doce nudos",
            "explicacion": r"""Consigue una soga o un hilo y hazle **12 marcas a la misma distancia**. Únela por los extremos y estírala para formar un triángulo con lados de 3, 4 y 5 espacios. El ángulo entre los lados de 3 y 4 sale recto. Los maestros de obra usan este truco para trazar esquinas.

¿Por qué funciona? Dibuja un cuadrado sobre cada lado y cuenta sus cuadraditos:

- Sobre el lado de 3 hay $3\times 3=9$.
- Sobre el lado de 4 hay $4\times 4=16$.
- Sobre el lado de 5 hay $5\times 5=25$.

Mira: $9+16=25$. Los dos cuadrados pequeños llenan exactamente el grande. Eso es Pitágoras.

Ahora prueba a formar un triángulo con lados de 2, 3 y 7 espacios. No cierra: los dos cortos juntos no alcanzan al largo. Esa es la regla para saber si un triángulo existe.""",
            "visuales": [
                {
                    "titulo": "El triángulo de la soga",
                    "visual": {
                        "tipo": "geometria",
                        "formas": [
                            {"t": "poligono", "p": [[0, 0], [4, 0], [0, 3]]},
                            {"t": "poligono", "p": [[0, 0], [4, 0], [4, -4], [0, -4]], "relleno": "suave"},
                            {"t": "poligono", "p": [[0, 0], [0, 3], [-3, 3], [-3, 0]], "relleno": "suave"},
                            {"t": "poligono", "p": [[4, 0], [0, 3], [3, 7], [7, 4]], "relleno": "suave"},
                        ],
                        "etiquetas": [{"x": 2, "y": -2, "texto": "16"}, {"x": -1.5, "y": 1.5, "texto": "9"}, {"x": 3.5, "y": 3.5, "texto": "25"}],
                        "alt": "Triángulo de lados 3, 4 y 5 con un cuadrado dibujado sobre cada lado, de áreas 9, 16 y 25",
                    },
                    "texto": "Las áreas de los cuadrados pequeños, 9 y 16, suman el área del grande, 25.",
                }
            ],
            "ejemplos": [
                {
                    "enunciado": "Una losa deportiva rectangular mide 12 m de largo y 9 m de ancho. ¿Cuánto mide la línea que va de una esquina a la esquina opuesta?",
                    "visual": {
                        "tipo": "geometria",
                        "formas": [
                            {"t": "poligono", "p": [[0, 0], [12, 0], [12, 9], [0, 9]], "relleno": "suave"},
                            {"t": "linea", "p": [[0, 0], [12, 9]], "punteada": True},
                            {"t": "poligono", "p": [[11.3, 0], [12, 0], [12, 0.7], [11.3, 0.7]], "relleno": "ninguno"},
                        ],
                        "etiquetas": [{"x": 6, "y": -0.8, "texto": "12 m"}, {"x": 13.2, "y": 4.5, "texto": "9 m"}, {"x": 5.4, "y": 5.3, "texto": "?"}],
                        "alt": "Rectángulo de 12 m de largo y 9 m de ancho, con una línea punteada de una esquina a la opuesta, de medida desconocida",
                    },
                    "pasos": [
                        "**Entiende el problema.** La losa es un rectángulo de 12 m por 9 m. La línea que une dos esquinas opuestas se llama **diagonal**, y es lo que buscamos. Haremos lo mismo que con la soga: dibujar un cuadrado sobre cada lado.",
                        "**Encuentra el triángulo.** Dibuja el rectángulo y traza la diagonal: lo parte en dos triángulos iguales. Mira uno: sus lados cortos miden 12 m y 9 m y forman una esquina recta. La diagonal es su lado largo.",
                        "**Halla los cuadrados de los lados cortos.** Sobre el lado de 9 m: 9 × 9 = 81 m². Sobre el lado de 12 m: 12 × 12 = 144 m². Multiplicamos cada lado por sí mismo porque así se halla el área de un cuadrado.",
                        "**Junta los dos cuadrados.** 81 + 144 = 225 m². Como la esquina es recta, los dos cuadrados pequeños llenan exactamente el cuadrado del lado largo. Ojo: 225 es el área de ese cuadrado, todavía no es la medida de la diagonal.",
                        "**Vuelve del cuadrado a su lado.** Busca un número que multiplicado por sí mismo dé 225. Prueba: 14 × 14 = 196, falta; 15 × 15 = 225, justo. Eso se llama sacar la raíz cuadrada. La diagonal mide 15 m.",
                        "**Comprueba.** Recuerda la soga de lados 3, 4 y 5. Si agrandas cada lado 3 veces, obtienes 3 × 3 = 9, 4 × 3 = 12 y 5 × 3 = 15. Es el mismo triángulo de la losa, más grande.",
                    ],
                    "respuesta": "La línea de una esquina a la opuesta mide 15 m.",
                }
            ],
            "resumen": "- Los lados 3, 4 y 5 forman un ángulo recto.\n- Los cuadrados de los lados cortos suman el cuadrado del largo.\n- Si los dos lados cortos juntos no superan al largo, no hay triángulo.",
        },
    },
    {
        "desempeno": "C3.4",
        "titulo": "Áreas de figuras hechas de secciones",
        "objetivo": "Al terminar podrás elegir cómo dividir, completar o recortar una figura para calcular su área, y hallar el área de un corte de un sólido.",
        "previos": ["Área del rectángulo, triángulo, trapecio y círculo", "Fracciones de una cantidad", "Diferencia entre área y perímetro"],
        "leccion": {
            "titulo": "Cortar, sumar y restar áreas",
            "explicacion": r"""Muchas figuras reales no tienen una fórmula propia: un terreno en L, una pared con ventana, una vereda alrededor de una pileta. Se resuelven viéndolas como **secciones** de figuras conocidas.

**Estrategia 1: dividir y sumar.** Corta la figura en rectángulos, triángulos o medios círculos. Calcula cada área y suma.

**Estrategia 2: completar y restar.** Imagina la figura completa y quita lo que falta. Es la más rápida cuando hay un hueco o una esquina recortada.

**Partes de un círculo.** El círculo completo tiene área $\pi\times r^2$.

- **Sector**: es una fracción del círculo según su ángulo. Un sector de 90° es $\frac{90}{360}=\frac{1}{4}$ del círculo. Si el radio es 8 cm, su área es $\frac{1}{4}\times 64\pi=16\pi$ cm².
- **Corona**: es la franja entre dos círculos con el mismo centro. Se resta: $\pi\times R^2-\pi\times r^2$. Cuidado: no es lo mismo que elevar al cuadrado el ancho de la franja.

**Cortes de un sólido.** Al cortar un cuerpo aparece una cara plana llamada **sección**. Antes de calcular, averigua qué figura es:

- Un cilindro cortado de arriba abajo por el centro muestra un rectángulo: diámetro por altura.
- Un cono cortado por la punta y el centro muestra un triángulo.
- Una esfera muestra siempre un círculo.

Usa la misma unidad en todas las medidas y no olvides que el área se expresa en unidades cuadradas.""",
            "cotidianos": "- Pintar una pared con ventana: se paga solo por la superficie pintada.\n- La vereda alrededor de una pileta: es una corona circular.\n- Un canal de riego: su sección tiene forma de trapecio.",
            "visuales": [
                {
                    "titulo": "Dos caminos para la misma L",
                    "visual": FIGURA_L,
                    "texto": "Dividir: 12 × 5 + 7 × 3 = 81 m². Completar: 12 × 8 - 5 × 3 = 81 m². Ambos caminos coinciden.",
                },
                {
                    "titulo": "Corona circular",
                    "visual": {
                        "tipo": "geometria",
                        "formas": [
                            {"t": "circulo", "c": [0, 0], "r": 5}, {"t": "circulo", "c": [0, 0], "r": 3, "relleno": "hueco"},
                            {"t": "linea", "p": [[0, 0], [3, 0]]},
                        ],
                        "etiquetas": [{"x": 1.5, "y": 0.5, "texto": "3 m"}, {"x": 4, "y": 0.5, "texto": "2 m"}],
                        "alt": "Franja circular de 2 m de ancho alrededor de un círculo de 3 m de radio",
                    },
                    "texto": "El radio grande es 3 + 2 = 5 m. La franja es el círculo grande menos el pequeño.",
                },
            ],
            "simulador": "secciones",
            "ejemplos": [
                {
                    "enunciado": "Un terreno en L mide 12 m de base y 8 m de altura, y le falta una esquina de 5 m por 3 m (5 m a lo largo de la base y 3 m a lo largo de la altura). ¿Cuál es su área?",
                    "visual": {
                        "tipo": "geometria",
                        "formas": [
                            {"t": "poligono", "p": [[0, 0], [12, 0], [12, 5], [7, 5], [7, 8], [0, 8]]},
                            {"t": "linea", "p": [[7, 8], [12, 8]], "punteada": True}, {"t": "linea", "p": [[12, 8], [12, 5]], "punteada": True},
                        ],
                        "etiquetas": [
                            {"x": 6, "y": -0.8, "texto": "12 m"}, {"x": -1, "y": 4, "texto": "8 m"},
                            {"x": 9.5, "y": 8.7, "texto": "5 m"}, {"x": 13, "y": 6.5, "texto": "3 m"}, {"x": 9.5, "y": 6.5, "texto": "falta"},
                        ],
                        "alt": "Terreno en forma de L de 12 m de base y 8 m de altura; con líneas punteadas se completa la esquina que falta, de 5 m por 3 m",
                    },
                    "pasos": [
                        "**Entiende el problema.** El área es la superficie de adentro del terreno, no su borde. La L no tiene una fórmula propia, pero es un rectángulo al que le falta una esquina. Usaremos la estrategia de completar y restar.",
                        "**Calcula el rectángulo completo.** 12 × 8 = 96 m². Imagina que la esquina no falta: queda un rectángulo de 12 m de base y 8 m de altura. Su área es base por altura, porque hay 8 filas de 12 cuadrados de 1 m de lado.",
                        "**Calcula la esquina que falta.** 5 × 3 = 15 m². También es un rectángulo, el de líneas punteadas, por eso multiplicamos sus dos medidas.",
                        "**Resta la esquina.** 96 − 15 = 81 m². Restamos porque en el rectángulo completo contamos una parte que el terreno no tiene. Ojo: el área va en metros cuadrados (m²), no en metros.",
                        "**Comprueba.** Usa el otro camino: dividir y sumar. Corta la L en dos rectángulos. El de abajo mide 5 m de alto, porque 8 − 3 = 5: son 12 × 5 = 60 m². El de arriba mide 7 m de largo, porque 12 − 5 = 7: son 7 × 3 = 21 m². Juntos, 60 + 21 = 81 m².",
                    ],
                    "respuesta": "El área del terreno es de 81 m².",
                },
                {
                    "enunciado": r"Alrededor de una pileta circular de 3 m de radio se construye una vereda de 2 m de ancho. ¿Qué área ocupa la vereda? Usa $\pi\approx 3.14$.",
                    "visual": {
                        "tipo": "geometria",
                        "formas": [
                            {"t": "circulo", "c": [0, 0], "r": 5}, {"t": "circulo", "c": [0, 0], "r": 3, "relleno": "hueco"},
                            {"t": "linea", "p": [[0, 0], [3, 0]]}, {"t": "linea", "p": [[3, 0], [5, 0]], "punteada": True},
                        ],
                        "etiquetas": [
                            {"x": 1.5, "y": 0.6, "texto": "3 m"}, {"x": 4, "y": 0.6, "texto": "2 m"},
                            {"x": 0, "y": -1.5, "texto": "pileta"}, {"x": 0, "y": -4, "texto": "vereda"},
                        ],
                        "alt": "Pileta circular de 3 m de radio rodeada por una vereda de 2 m de ancho",
                    },
                    "pasos": [
                        "**Entiende el problema.** La vereda es una **corona**: la franja entre dos círculos con el mismo centro. El círculo grande es la pileta con su vereda; el pequeño es solo la pileta. Si al grande le quitamos el pequeño, queda la vereda.",
                        "**Halla el radio grande.** 3 + 2 = 5 m. El radio va del centro al borde. Desde el centro recorres 3 m de pileta y luego 2 m de vereda. Sumamos el ancho una sola vez, porque vas hacia un solo lado.",
                        r"**Calcula el círculo grande.** El área de un círculo es $\pi\times r^2$: un poco más de 3 cuadrados que tienen el radio como lado. Aquí, 5 × 5 = 25 y 3.14 × 25 = 78.5 m².",
                        "**Calcula la pileta.** Es la misma fórmula con radio 3 m: 3 × 3 = 9 y 3.14 × 9 = 28.26 m². Primero se eleva al cuadrado el radio y después se multiplica por 3.14.",
                        "**Resta las áreas.** 78.5 − 28.26 = 50.24 m². Restamos porque la vereda no cubre la pileta. Ojo: no uses el ancho de 2 m como si fuera un radio; eso daría el área de un círculo pequeño, no la de la franja.",
                        "**Comprueba.** Las dos áreas son 3.14 veces un número: 25 en el círculo grande y 9 en el pequeño. Por eso puedes restar primero esos números, 25 − 9 = 16, y multiplicar una sola vez: 3.14 × 16 = 50.24 m². Coincide.",
                    ],
                    "respuesta": "La vereda ocupa 50.24 m², aproximadamente.",
                },
                {
                    "enunciado": "Un queso cilíndrico de 5 cm de radio y 12 cm de altura se parte en dos mitades iguales con un corte vertical por el centro. ¿Cuál es el área de la cara cortada de una mitad?",
                    "visual": {
                        "tipo": "geometria",
                        "formas": [
                            {"t": "poligono", "p": [[-5, 12], [-5, 0], [-4.83, -0.41], [-4.33, -0.8], [-3.54, -1.13], [-2.5, -1.39], [-1.29, -1.55], [0, -1.6], [1.29, -1.55], [2.5, -1.39], [3.54, -1.13], [4.33, -0.8], [4.83, -0.41], [5, 0], [5, 12]]},
                            {"t": "poligono", "p": [[5, 12], [4.83, 12.41], [4.33, 12.8], [3.54, 13.13], [2.5, 13.39], [1.29, 13.55], [0, 13.6], [-1.29, 13.55], [-2.5, 13.39], [-3.54, 13.13], [-4.33, 12.8], [-4.83, 12.41], [-5, 12], [-4.83, 11.59], [-4.33, 11.2], [-3.54, 10.87], [-2.5, 10.61], [-1.29, 10.45], [0, 10.4], [1.29, 10.45], [2.5, 10.61], [3.54, 10.87], [4.33, 11.2], [4.83, 11.59]], "relleno": "hueco"},
                            {"t": "linea", "p": [[-5, 12], [0, 12]], "punteada": True}, {"t": "linea", "p": [[0, 12], [5, 12]]},
                            {"t": "circulo", "c": [0, 12], "r": 0.15},
                        ],
                        "etiquetas": [{"x": 2.3, "y": 12.6, "texto": "5 cm"}, {"x": 6.7, "y": 6, "texto": "12 cm"}],
                        "alt": "Queso con forma de cilindro de 5 cm de radio y 12 cm de altura, antes del corte; en la tapa están marcados el centro y un radio",
                    },
                    "pasos": [
                        "**Entiende el problema.** El queso tiene forma de lata, y el cuchillo baja recto pasando por el centro. Al separar las mitades, cada una muestra una cara plana nueva: la **sección**. Buscamos el área de una de esas caras.",
                        "**Averigua qué figura es.** La cara cortada es un rectángulo. Arriba y abajo, el cuchillo deja un borde recto que cruza el círculo. A los costados, deja dos bordes rectos que bajan por el queso. Ojo: el círculo está en la tapa, no en el corte.",
                        "**Halla la base del rectángulo.** 2 × 5 = 10 cm. El corte cruza todo el círculo pasando por el centro, de borde a borde. Eso es el diámetro, que mide dos radios. Ojo: con 5 cm tendrías solo la mitad de la cara.",
                        "**Halla la altura del rectángulo.** Es 12 cm, la misma del queso, porque el cuchillo baja desde la tapa hasta la base sin inclinarse.",
                        "**Calcula el área.** 10 × 12 = 120 cm². El área de un rectángulo es base por altura. No usamos 3.14, porque la cara cortada no es redonda.",
                        "**Comprueba.** Parte la cara por el centro, de arriba abajo. Quedan dos rectángulos de 5 cm por 12 cm, uno a cada lado. Cada uno tiene 5 × 12 = 60 cm², y juntos son 60 + 60 = 120 cm².",
                    ],
                    "respuesta": "La cara cortada tiene un área de 120 cm².",
                },
            ],
            "resumen": "- Divide y suma, o completa y resta: elige el camino con menos cálculos.\n- Un sector es una fracción del círculo: ángulo entre 360.\n- Una corona es la resta de dos círculos.\n- En un sólido, primero identifica qué figura deja el corte.",
            "repaso": "En tres días, resuelve una misma figura en L por los dos caminos y compara. En dos semanas, repasa sectores, coronas y cortes de sólidos.",
        },
        "alternativa": {
            "titulo": "Tijera y papel",
            "explicacion": r"""Toma una hoja cuadriculada, dibuja la figura y **recórtala de verdad**. Las áreas se entienden mejor moviendo piezas.

**Trapecio.** Dibuja uno con base de 6, parte de arriba de 4 y altura de 3. Corta los dos triángulos de los costados. Queda un rectángulo de 4 por 3. Junta los dos triángulos: forman otro rectángulo pequeño. Ya no necesitas recordar una fórmula.

**Hueco.** Recorta un rectángulo y hazle una ventana. El pedacito que cayó es lo que tienes que restar.

**Sector.** Dobla un círculo de papel por la mitad y otra vez por la mitad. Cada parte es un cuarto: su ángulo es 90° y su área es la cuarta parte del total.

Antes de calcular, escribe qué hiciste con la tijera: «junté» significa sumar y «quité» significa restar.""",
            "visuales": [
                {
                    "titulo": "El trapecio cortado en tres piezas",
                    "visual": {
                        "tipo": "geometria",
                        "formas": [
                            {"t": "poligono", "p": [[1, 0], [5, 0], [5, 3], [1, 3]]},
                            {"t": "poligono", "p": [[0, 0], [1, 0], [1, 3]], "relleno": "suave"},
                            {"t": "poligono", "p": [[5, 0], [6, 0], [5, 3]], "relleno": "suave"},
                        ],
                        "etiquetas": [{"x": 3, "y": 1.5, "texto": "4 × 3"}, {"x": 3, "y": -0.4, "texto": "6 cm"}, {"x": 3, "y": 3.4, "texto": "4 cm"}],
                        "alt": "Trapecio de bases 6 cm y 4 cm y altura 3 cm, dividido en un rectángulo central y dos triángulos",
                    },
                    "texto": "Los dos triángulos juntos forman un rectángulo de 1 por 3.",
                }
            ],
            "ejemplos": [
                {
                    "enunciado": "Halla el área de un trapecio con bases de 6 cm y 4 cm, altura de 3 cm y los dos costados iguales, usando la tijera.",
                    "visual": {
                        "tipo": "geometria",
                        "formas": [
                            {"t": "poligono", "p": [[0, 0], [6, 0], [5, 3], [1, 3]], "relleno": "suave"},
                            {"t": "linea", "p": [[1, 0], [1, 3]], "punteada": True}, {"t": "linea", "p": [[5, 0], [5, 3]], "punteada": True},
                        ],
                        "etiquetas": [{"x": 3, "y": -0.4, "texto": "6 cm"}, {"x": 3, "y": 3.35, "texto": "4 cm"}, {"x": 1.6, "y": 1.5, "texto": "3 cm"}],
                        "alt": "Trapecio de bases 6 cm y 4 cm y altura 3 cm; dos líneas punteadas verticales marcan por dónde cortar",
                    },
                    "pasos": [
                        "**Entiende el problema.** Un trapecio tiene un solo par de lados paralelos: esas son sus bases. Aquí miden 6 cm abajo y 4 cm arriba, y están separadas 3 cm. No usaremos una fórmula: lo cortaremos en piezas fáciles de medir.",
                        "**Corta con la tijera.** Desde cada extremo de la base de arriba, baja un corte recto hasta la base de abajo (las líneas punteadas). Salen tres piezas: un rectángulo al centro y un triángulo a cada costado.",
                        "**Mide el rectángulo.** 4 × 3 = 12 cm². Mide 4 cm de largo, igual que la base de arriba, porque los cortes bajan rectos. Su altura es la del trapecio, 3 cm. El área es largo por alto.",
                        "**Mide la base de cada triángulo.** 6 − 4 = 2 cm. Es lo que sobra de la base larga al quitar el rectángulo. Como los costados son iguales, se reparte en partes iguales: 2 ÷ 2 = 1 cm para cada triángulo.",
                        "**Junta los dos triángulos.** Voltea uno y pégalo al otro por el lado inclinado: forman un rectángulo de 1 cm por 3 cm. Su área es 1 × 3 = 3 cm². Ojo: esos 3 cm² son de los dos triángulos juntos, no de cada uno.",
                        "**Suma las piezas.** 12 + 3 = 15 cm². Juntaste piezas, y «junté» significa sumar. Con ellas se vuelve a armar el trapecio completo, sin que falte ni sobre papel.",
                        "**Comprueba.** Ahora quita en vez de juntar. Recorta el trapecio de un rectángulo de 6 cm por 3 cm, que tiene 6 × 3 = 18 cm². Caen dos triángulos iguales a los de antes, que suman 3 cm². Quedan 18 − 3 = 15 cm².",
                    ],
                    "respuesta": "El área del trapecio es de 15 cm².",
                }
            ],
            "resumen": "- Juntar piezas es sumar; quitar un pedazo es restar.\n- Un trapecio se puede cortar en un rectángulo y triángulos.\n- Doblar un círculo muestra qué fracción es cada sector.",
        },
    },
    {
        "desempeno": "C3.5",
        "titulo": "Vistas de un objeto y cuerpos en 3D",
        "objetivo": "Al terminar podrás relacionar un cuerpo tridimensional con sus vistas frontal, lateral y superior, y reconstruirlo a partir de ellas.",
        "previos": ["Nombres de los cuerpos geométricos", "Ubicación: adelante, atrás, izquierda y derecha", "Lectura de tablas"],
        "leccion": {
            "titulo": "Un mismo objeto, tres miradas",
            "explicacion": r"""Cuando miras una casa de frente no ves su patio; desde un cerro ves el techo, pero no la puerta. Cada punto de observación muestra una parte. En Matemática usamos tres **vistas**:

- **Frontal**: lo que se ve desde adelante. Muestra el ancho y la altura.
- **Lateral**: lo que se ve desde un costado. Muestra el fondo y la altura.
- **Superior**: lo que se ve desde arriba. Muestra el ancho y el fondo.

Cada vista es plana y **pierde una dimensión**. Por eso una sola no alcanza para conocer el objeto. Un cilindro y un prisma parado pueden verse iguales de frente: dos rectángulos. La vista superior los distingue, porque una es un círculo y la otra un cuadrado.

**Construcciones con cubos.** Sigue este método:

- Vista frontal: recorre las columnas de izquierda a derecha y anota la altura de la pila **más alta** de cada una.
- Vista lateral desde la derecha: recorre las filas desde adelante hacia atrás y anota la pila más alta de cada una. La parte de adelante queda a tu izquierda.
- Vista superior: marca un cuadrado donde haya cubos, sin importar cuántos hay apilados.

**Del plano al cuerpo.** Para reconstruir, dibuja la vista superior como base y escribe en cada casilla una altura que respete las otras dos vistas. A veces hay más de una construcción posible: las tres vistas limitan las alturas, pero no siempre las fijan. Si además conoces los números de cada casilla, el cuerpo queda completamente definido.""",
            "cotidianos": "- El plano de una casa: la vista superior muestra los ambientes y la frontal, la fachada.\n- Cajas apiladas en un almacén: desde la puerta solo ves las pilas más altas.\n- Las instrucciones para armar un mueble: incluyen dibujos de frente y de costado.",
            "visuales": [
                {
                    "titulo": "Una construcción de cubos",
                    "visual": {"tipo": "cubos", "alturas": [[3, 2, 1], [1, 1, 1]], "alt": "Fila de atrás con pilas de 3, 2 y 1 cubos; fila de adelante con tres pilas de 1 cubo"},
                    "texto": "Atrás hay pilas de 3, 2 y 1 cubos. Adelante hay una sola fila de cubos en el piso.",
                },
                {
                    "titulo": "Su vista frontal",
                    "visual": {"tipo": "vista", "celdas": [[1, 0, 0], [1, 1, 0], [1, 1, 1]], "alt": "Columnas de 3, 2 y 1 cuadrados, de izquierda a derecha"},
                    "texto": "Columnas de 3, 2 y 1: se ve la pila más alta de cada columna, aunque esté atrás.",
                },
                {
                    "titulo": "Su vista lateral desde la derecha",
                    "visual": {"tipo": "vista", "celdas": [[0, 1], [0, 1], [1, 1]], "alt": "Columnas de 1 y 3 cuadrados, de izquierda a derecha"},
                    "texto": "A la izquierda queda la fila de adelante, con altura 1, y a la derecha la de atrás, con altura 3.",
                },
            ],
            "simulador": "vistas",
            "ejemplos": [
                {
                    "enunciado": "Una construcción tiene atrás pilas de 2, 3 y 2 cubos, y adelante pilas de 1, 2 y 1, de izquierda a derecha. ¿Cómo es su vista frontal?",
                    "visual": {"tipo": "cubos", "alturas": [[2, 3, 2], [1, 2, 1]], "alt": "Construcción de cubos: atrás, pilas de 2, 3 y 2; adelante, pilas de 1, 2 y 1, de izquierda a derecha"},
                    "pasos": [
                        "**Entiende el problema.** La vista frontal es lo que ves si te paras adelante con los ojos a la altura de los cubos. Es un dibujo plano: muestra el ancho y la altura, pero no qué pila está cerca y cuál lejos.",
                        "**Separa en columnas.** Una columna reúne lo que está en la misma posición de izquierda a derecha: una pila de adelante y la que está detrás. Hay tres posiciones, así que la vista tendrá tres columnas.",
                        "**Mira la columna izquierda.** Atrás hay 2 cubos y adelante hay 1. El de adelante tapa la parte baja, pero la pila de atrás asoma por encima. Se ven 2 cuadrados. Ojo: no se suman; vale la pila más alta.",
                        "**Mira la columna central.** Atrás hay 3 cubos y adelante hay 2. La más alta es la de 3, así que se ven 3 cuadrados: dos de la pila de adelante y uno que asoma atrás.",
                        "**Mira la columna derecha.** Atrás hay 2 cubos y adelante hay 1, igual que en la izquierda. La más alta es la de 2, así que se ven 2 cuadrados.",
                        "**Comprueba.** Ahora recorre la vista por pisos. En el primero y en el segundo hay cubos en las tres columnas: 3 cuadrados cada uno. En el tercero, solo al centro: 1 cuadrado. Son 3 + 3 + 1 = 7, y por columnas 2 + 3 + 2 = 7.",
                    ],
                    "respuesta": "La vista frontal tiene tres columnas de 2, 3 y 2 cuadrados, de izquierda a derecha.",
                },
                {
                    "enunciado": "La construcción del ejemplo anterior tiene atrás pilas de 2, 3 y 2 cubos, y adelante pilas de 1, 2 y 1. ¿Cuántos cubos faltan para completar el prisma rectangular más pequeño que la contiene?",
                    "visual": {"tipo": "cubos", "alturas": [[2, 3, 2], [1, 2, 1]], "alt": "Construcción de cubos: atrás, pilas de 2, 3 y 2; adelante, pilas de 1, 2 y 1, de izquierda a derecha"},
                    "pasos": [
                        "**Entiende el problema.** Un prisma rectangular es una caja. Imagina la caja más ajustada en la que cabe la construcción. Los espacios vacíos de esa caja son los cubos que faltan. Para hallarlos, compararemos los que entran con los que ya hay.",
                        "**Cuenta los cubos que ya hay.** Atrás: 2 + 3 + 2 = 7. Adelante: 1 + 2 + 1 = 4. En total, 7 + 4 = 11 cubos. Ojo: aquí sí se suman todas las pilas, porque contamos cubos y no lo que se ve de frente.",
                        "**Halla las medidas de la caja.** De ancho hay 3 pilas y de fondo hay 2 filas. De alto se necesitan 3 cubos, porque la pila más alta tiene 3 y debe caber entera.",
                        "**Calcula cuántos cubos entran.** 3 × 2 × 3 = 18 cubos. En el piso de la caja entran 3 × 2 = 6 cubos, y ese piso se repite en 3 niveles. Es el volumen de la caja: ancho por fondo por alto.",
                        "**Resta los que ya están.** 18 − 11 = 7 cubos. De los 18 lugares de la caja, 11 ya están ocupados. La resta dice cuántos lugares siguen vacíos.",
                        "**Comprueba.** Completa cada pila hasta 3 cubos. Atrás faltan 1, 0 y 1; adelante faltan 2, 1 y 2. Sumamos: 1 + 0 + 1 + 2 + 1 + 2 = 7 cubos. Coincide.",
                    ],
                    "respuesta": "Faltan 7 cubos para completar el prisma.",
                },
                {
                    "enunciado": "Un envase se ve como un rectángulo de frente y de costado, y como un círculo desde arriba. ¿Qué cuerpo es?",
                    "visual": {
                        "tipo": "geometria",
                        "formas": [
                            {"t": "poligono", "p": [[0, 0], [3, 0], [3, 4], [0, 4]]},
                            {"t": "poligono", "p": [[5, 0], [8, 0], [8, 4], [5, 4]]},
                            {"t": "circulo", "c": [11.5, 2], "r": 1.5},
                        ],
                        "etiquetas": [{"x": 1.5, "y": -0.8, "texto": "De frente"}, {"x": 6.5, "y": -0.8, "texto": "De costado"}, {"x": 11.5, "y": -0.8, "texto": "Desde arriba"}],
                        "alt": "Tres vistas de un envase: de frente, un rectángulo; de costado, otro rectángulo igual; desde arriba, un círculo",
                    },
                    "pasos": [
                        "**Entiende el problema.** Tenemos tres vistas del mismo envase: frontal, lateral y superior. Cada vista es plana y muestra solo una parte. Buscamos un cuerpo que cumpla las tres a la vez, así que iremos descartando opciones.",
                        "**Usa la vista superior.** Desde arriba se ve un círculo: el cuerpo es redondo. Puede ser un cilindro, un cono o una esfera. Descartamos las cajas y las pirámides, porque desde arriba muestran lados rectos.",
                        "**Usa la vista frontal.** De frente se ve un rectángulo. El cono se vería como un triángulo, porque termina en punta. La esfera se vería como un círculo. Descartamos los dos y queda el cilindro.",
                        "**Usa la vista lateral.** De costado también se ve un rectángulo. En el cilindro ocurre eso: como es redondo, si caminas a su alrededor siempre lo ves igual.",
                        "**Comprueba.** Piensa en una lata de leche. Desde arriba ves su tapa redonda. De frente y de costado, con los ojos a su altura, ves un rectángulo. Ojo: con la vista frontal sola no bastaba; una caja también se ve así.",
                    ],
                    "respuesta": "El envase es un cilindro.",
                },
            ],
            "resumen": "- Cada vista muestra dos dimensiones y oculta una.\n- En las vistas frontal y lateral manda la pila más alta de cada columna o fila.\n- La vista superior solo indica dónde hay cubos.\n- Para reconocer un cuerpo, combina las tres vistas.",
            "repaso": "Mañana, dibuja las tres vistas de una taza o de una caja con tapa. En una semana, arma una construcción con cajitas de fósforos y pide a alguien que dibuje su vista lateral.",
        },
        "alternativa": {
            "titulo": "La linterna y la sombra",
            "explicacion": r"""Imagina un cuarto oscuro y una linterna muy potente. Pones la linterna **adelante** del objeto y miras la sombra en la pared de atrás: esa sombra es la vista frontal. Si la pones a la **derecha**, la sombra en la otra pared es la vista lateral. Si la pones **arriba**, la sombra en el piso es la vista superior.

Las sombras no muestran qué está cerca ni qué está lejos. Por eso una pila alta que está atrás produce la misma sombra que si estuviera adelante.

Cuando trabajes con cubos, usa una **tabla de alturas**: dibuja el piso visto desde arriba y escribe cuántos cubos hay en cada lugar. Después:

- para la vista de frente, mira cada **columna** y quédate con el número mayor;
- para la vista de costado, mira cada **fila** y quédate con el número mayor;
- para la vista superior, pinta los lugares que no tienen cero.

Si puedes, arma la construcción con cubos, borradores o cajitas, y agáchate hasta que tus ojos estén a su altura.""",
            "visuales": [
                {
                    "titulo": "La tabla de alturas",
                    "visual": {
                        "tipo": "tabla", "titulo": "Cubos vistos desde arriba", "columnas": ["", "Izquierda", "Centro", "Derecha"],
                        "filas": [["Atrás", 2, 1, 3], ["Adelante", 1, 2, 1]],
                    },
                    "texto": "Cada número es una pila de cubos. Las columnas de la tabla son las columnas que verás de frente.",
                }
            ],
            "ejemplos": [
                {
                    "enunciado": "Usa la tabla de alturas de una construcción con cubos, de izquierda a derecha: atrás 2, 1 y 3; adelante 1, 2 y 1. Dibuja la vista de frente y la vista desde la derecha.",
                    "visual": {
                        "tipo": "tabla", "titulo": "Cubos vistos desde arriba", "columnas": ["", "Izquierda", "Centro", "Derecha"],
                        "filas": [["Atrás", 2, 1, 3], ["Adelante", 1, 2, 1]],
                    },
                    "pasos": [
                        "**Entiende el problema.** La tabla es el piso visto desde arriba, y cada número dice cuántos cubos hay apilados en ese lugar. Cada vista es como la sombra que deja una linterna: la pila más alta marca hasta dónde llega. Por eso buscaremos los números mayores.",
                        "**Lee las columnas para la vista de frente.** La luz va de adelante hacia atrás, así que junta los dos números de cada columna. Izquierda: 2 y 1, el mayor es 2. Centro: 1 y 2, el mayor es 2. Derecha: 3 y 1, el mayor es 3.",
                        "**Dibuja la vista de frente.** Haz tres columnas de cuadrados pegadas, todas apoyadas en la misma línea: de 2, 2 y 3 cuadrados, de izquierda a derecha. Ojo: no sumes los números de una columna, porque las dos sombras caen en el mismo lugar de la pared.",
                        "**Lee las filas para la vista desde la derecha.** Ahora la luz cruza de lado a lado y junta los números de cada fila. Adelante: 1, 2 y 1, el mayor es 2. Atrás: 2, 1 y 3, el mayor es 3.",
                        "**Ordena las dos columnas.** Imagina que caminas hasta el lado derecho y miras los cubos. La parte de adelante queda a tu izquierda y la de atrás, a tu derecha. Entonces la columna de 2 va primero y la de 3 va después.",
                        "**Dibuja la vista desde la derecha.** Haz dos columnas apoyadas en la misma línea: de 2 y 3 cuadrados. Son dos porque la construcción tiene dos filas; la vista de frente tiene tres porque hay tres columnas.",
                        "**Comprueba.** Sigue la pila de 3 cubos, que está atrás y a la derecha. De frente debe verse en la última columna, la de la derecha. Desde la derecha debe verse también en la última, la de atrás. En los dos dibujos está ahí.",
                    ],
                    "respuesta": "De frente se ven columnas de 2, 2 y 3 cuadrados. Desde la derecha se ven columnas de 2 y 3 cuadrados.",
                }
            ],
            "resumen": "- Una vista es como la sombra del objeto en una pared.\n- Escribe las alturas en una tabla y busca el número mayor.\n- De frente se leen columnas; de costado, filas.",
        },
    },
]
