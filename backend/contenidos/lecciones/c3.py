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
                    "pasos": [
                        "Cuatro lados iguales: puede ser un cuadrado o un rombo.",
                        "Sus ángulos no son rectos: se descarta el cuadrado.",
                        "Queda una sola figura que cumple las dos condiciones.",
                    ],
                    "respuesta": "Es un rombo.",
                },
                {
                    "enunciado": "Un terreno en forma de L tiene 12 m de base y 8 m de altura. Le falta una esquina de 5 m por 3 m. ¿Cuántos metros de malla se necesitan para cercarlo?",
                    "pasos": [
                        "La figura tiene seis lados. Faltan dos medidas.",
                        "Lado de arriba: $12-5=7$ m. Lado de la derecha: $8-3=5$ m.",
                        "Suma de los seis lados: $12+5+5+3+7+8=40$ m.",
                    ],
                    "respuesta": "Se necesitan 40 m de malla.",
                },
                {
                    "enunciado": "La pileta de una plaza tiene forma de hexágono regular. ¿Cuánto mide cada ángulo interior?",
                    "pasos": [
                        "Un hexágono tiene 6 lados y se divide en $6-2=4$ triángulos.",
                        r"Sus ángulos suman $4\times 180°=720°$.",
                        r"Como es regular, cada uno mide $720°\div 6=120°$.",
                    ],
                    "respuesta": "Cada ángulo interior mide 120°.",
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
                    "pasos": [
                        "Primera pregunta: ¿ángulos rectos? Sí. Quedan el cuadrado y el rectángulo.",
                        "Segunda pregunta: ¿los cuatro lados iguales? No, porque 2 m y 1 m son distintos. Queda el rectángulo.",
                        "Recorre el borde con el dedo: largo, alto, largo, alto. Son cuatro lados.",
                        "Suma: $2+1+2+1=6$ m.",
                    ],
                    "respuesta": "Es un rectángulo y su contorno mide 6 m.",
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
                    "pasos": [
                        r"Área de la base: $50\times 30=1\,500$ cm².",
                        r"Volumen: $1\,500\times 20=30\,000$ cm³.",
                        r"En litros: $30\,000\div 1\,000=30$ L.",
                    ],
                    "respuesta": "Caben 30 litros.",
                },
                {
                    "enunciado": r"Un tanque cilíndrico tiene 4 m de diámetro y 3 m de altura. ¿Cuál es su volumen? Usa $\pi\approx 3.14$.",
                    "pasos": [
                        r"El dato es el diámetro. Radio: $4\div 2=2$ m.",
                        r"Área de la base: $3.14\times 2^2=12.56$ m².",
                        r"Volumen: $12.56\times 3=37.68$ m³.",
                    ],
                    "respuesta": "Su volumen es 37.68 m³.",
                },
                {
                    "enunciado": "En un recipiente con base de 30 cm por 20 cm se sumerge una piedra y el agua sube 2.5 cm. ¿Cuál es el volumen de la piedra?",
                    "pasos": [
                        "La piedra no tiene una forma conocida, así que no hay fórmula directa.",
                        "El agua que subió forma un prisma con la misma base del recipiente y 2.5 cm de altura.",
                        r"Volumen: $30\times 20\times 2.5=1\,500$ cm³.",
                    ],
                    "respuesta": "La piedra ocupa 1 500 cm³.",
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
                    "pasos": [
                        "Imagina solo el piso de la caja: una fila a lo largo tiene 6 cubitos.",
                        r"A lo ancho entran 4 filas: $6\times 4=24$ cubitos en la primera capa.",
                        "La caja tiene 3 cm de alto y cada capa mide 1 cm: entran 3 capas.",
                        r"Total: $24\times 3=72$ cubitos.",
                    ],
                    "respuesta": "Entran 72 cubitos, es decir, el volumen es 72 cm³.",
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
                    "enunciado": "Para un móvil se tienen dos varillas de 5 cm y 9 cm. ¿Entre qué valores puede estar la tercera para formar un triángulo?",
                    "pasos": [
                        "Debe ser menor que la suma: $5+9=14$.",
                        "Debe ser mayor que la diferencia: $9-5=4$.",
                        "Con 4 cm o 14 cm exactos, las varillas quedarían echadas en línea recta.",
                    ],
                    "respuesta": "Debe medir más de 4 cm y menos de 14 cm.",
                },
                {
                    "enunciado": "Una escalera de 2.5 m se apoya en una pared y su pie está a 0.7 m de ella. ¿A qué altura llega?",
                    "pasos": [
                        "La pared y el piso forman el ángulo recto. La escalera es la hipotenusa.",
                        "$h^2=2.5^2-0.7^2=6.25-0.49=5.76$.",
                        r"$h=\sqrt{5.76}=2.4$ m.",
                    ],
                    "respuesta": "Llega a 2.4 m de altura.",
                },
                {
                    "enunciado": "Mateo mide 1.5 m y su sombra, 2 m. A la misma hora, la sombra de un edificio mide 14 m. ¿Qué altura tiene el edificio?",
                    "pasos": [
                        "El sol forma triángulos semejantes con Mateo y con el edificio.",
                        r"Proporción: $\frac{h}{14}=\frac{1.5}{2}$.",
                        r"$h=\frac{1.5\times 14}{2}=10.5$ m.",
                    ],
                    "respuesta": "El edificio mide 10.5 m.",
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
                    "enunciado": "Una losa deportiva mide 12 m de largo y 9 m de ancho. ¿Cuánto mide la línea que va de una esquina a la esquina opuesta?",
                    "pasos": [
                        "Dibuja el rectángulo y traza la diagonal: aparecen dos triángulos rectángulos.",
                        "Los lados cortos del triángulo son 9 m y 12 m. La diagonal es el lado largo.",
                        r"Cuadrado sobre 9: $9\times 9=81$. Cuadrado sobre 12: $12\times 12=144$.",
                        "Juntos: $81+144=225$.",
                        r"Busca el número que multiplicado por sí mismo da 225: $15\times 15=225$.",
                    ],
                    "respuesta": "La diagonal mide 15 m.",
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
                    "enunciado": "Un terreno en L mide 12 m de base y 8 m de altura, y le falta una esquina de 5 m por 3 m. ¿Cuál es su área?",
                    "pasos": [
                        r"Rectángulo completo: $12\times 8=96$ m².",
                        r"Esquina que falta: $5\times 3=15$ m².",
                        "Área del terreno: $96-15=81$ m².",
                    ],
                    "respuesta": "El terreno tiene 81 m².",
                },
                {
                    "enunciado": r"Alrededor de una pileta de 3 m de radio se construye una vereda de 2 m de ancho. ¿Qué área ocupa la vereda? Usa $\pi\approx 3.14$.",
                    "pasos": [
                        "Radio del círculo grande: $3+2=5$ m.",
                        r"Círculo grande: $3.14\times 5^2=78.5$ m². Pileta: $3.14\times 3^2=28.26$ m².",
                        "Vereda: $78.5-28.26=50.24$ m².",
                    ],
                    "respuesta": "La vereda ocupa 50.24 m².",
                },
                {
                    "enunciado": "Un queso cilíndrico de 5 cm de radio y 12 cm de altura se parte en dos mitades iguales con un corte vertical por el centro. ¿Cuál es el área de la cara cortada?",
                    "pasos": [
                        "La cara que aparece es un rectángulo.",
                        r"Su base es el diámetro: $2\times 5=10$ cm. Su altura es la del queso: 12 cm.",
                        r"Área: $10\times 12=120$ cm².",
                    ],
                    "respuesta": "La cara cortada mide 120 cm².",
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
                    "enunciado": "Halla el área de un trapecio con bases de 6 cm y 4 cm, y altura de 3 cm, usando la tijera.",
                    "pasos": [
                        "Corta en vertical desde cada extremo de la base corta: aparecen un rectángulo y dos triángulos.",
                        r"Rectángulo del centro: $4\times 3=12$ cm².",
                        r"Lo que sobra de la base larga es $6-4=2$ cm, es decir, 1 cm para cada triángulo.",
                        r"Junta los dos triángulos: forman un rectángulo de $1\times 3=3$ cm².",
                        "Como juntaste piezas, suma: $12+3=15$ cm².",
                    ],
                    "respuesta": "El área es 15 cm².",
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
                    "pasos": [
                        "Columna izquierda: pilas de 2 y 1. Se ve la de 2.",
                        "Columna central: pilas de 3 y 2. Se ve la de 3.",
                        "Columna derecha: pilas de 2 y 1. Se ve la de 2.",
                    ],
                    "respuesta": "La vista frontal tiene columnas de 2, 3 y 2 cuadrados.",
                },
                {
                    "enunciado": "Con la construcción anterior, ¿cuántos cubos faltan para completar el prisma más pequeño que la contiene?",
                    "pasos": [
                        "Cubos colocados: $2+3+2+1+2+1=11$.",
                        r"El prisma mide 3 de ancho, 2 de fondo y 3 de alto: $3\times 2\times 3=18$ cubos.",
                        "Faltan $18-11=7$ cubos.",
                    ],
                    "respuesta": "Faltan 7 cubos.",
                },
                {
                    "enunciado": "Un envase se ve como un rectángulo de frente y de costado, y como un círculo desde arriba. ¿Qué cuerpo es?",
                    "pasos": [
                        "El círculo desde arriba indica que la base es circular: puede ser un cilindro, un cono o una esfera.",
                        "De frente se ve un rectángulo: se descartan el cono, que se vería como triángulo, y la esfera, que se vería como círculo.",
                    ],
                    "respuesta": "Es un cilindro.",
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
                    "enunciado": "Usa la tabla de alturas: atrás 2, 1 y 3; adelante 1, 2 y 1. Dibuja la vista de frente y la vista desde la derecha.",
                    "pasos": [
                        "De frente, primera columna de la tabla: 2 y 1. El mayor es 2.",
                        "Segunda columna: 1 y 2. El mayor es 2. Tercera columna: 3 y 1. El mayor es 3.",
                        "Dibuja tres columnas de 2, 2 y 3 cuadrados: esa es la vista de frente.",
                        "Desde la derecha, lo primero que queda a tu izquierda es la fila de adelante: 1, 2 y 1. El mayor es 2.",
                        "Luego viene la fila de atrás: 2, 1 y 3. El mayor es 3.",
                        "Dibuja dos columnas de 2 y 3 cuadrados: esa es la vista lateral.",
                    ],
                    "respuesta": "De frente: columnas de 2, 2 y 3. Desde la derecha: columnas de 2 y 3.",
                }
            ],
            "resumen": "- Una vista es como la sombra del objeto en una pared.\n- Escribe las alturas en una tabla y busca el número mayor.\n- De frente se leen columnas; de costado, filas.",
        },
    },
]
