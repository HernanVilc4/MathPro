# Guía para crear contenidos

## Convenciones de texto

- Español claro para adolescentes, tuteo, contextos peruanos (mercados, soles, combis, quinua, mototaxis, chacras, partidos, ferias escolares).
- Punto decimal y espacio para los millares: `1 250.5`. Dinero: `S/ 12.50`. Usa `num()`, `soles()` y `tex()` de `contenidos/numeros.py`.
- Formato admitido en todos los textos: `**negrita**`, líneas que empiezan con `- ` para listas, línea en blanco entre párrafos y KaTeX entre signos de dólar (`$\frac{3}{4}$`). No hay otro Markdown. No uses `$` para dinero.
- No menciones personas reales ni marcas. Nombres de pila comunes: Rosa, Luis, Killa, Mateo, Yadira, Andrés.

## Plantillas de preguntas (`contenidos/generadores/cN.py`)

```python
@plantilla("C1.2", dificultad=2)              # examen=True para pretest, postest y retención
def descuento(r):                             # el nombre de la función identifica la familia
    precio, desc = r.choice([60, 80, 120, 150]), r.choice([10, 20, 25])
    final = Fraction(precio * (100 - desc), 100)
    return Ejercicio(
        enunciado=f"Una mochila cuesta {soles(precio)} y tiene {desc} % de descuento. ¿Cuánto se paga?",
        respuesta=final,
        verifica=lambda v: v + Fraction(precio * desc, 100) == precio,   # camino distinto al cálculo
        procedimiento=[f"Descuento: ...", f"Pago: ..."],
        explicacion="...", pistas=["...", "..."],
        tipo="problema", tipo_error="procedimiento", unidad="soles",
        errores={Fraction(precio * desc, 100): "interpretacion"},        # respondió el descuento
    )
```

Reglas:

1. `r` es la única fuente de azar. Todos los números salen enteros o decimales manejables para secundaria.
2. `verifica` recibe el valor y debe comprobarlo por otro camino: sustituir en la ecuación, deshacer la operación, contar casos. Nunca `lambda v: v == respuesta`.
3. Selección múltiple: `respuesta=Opcion(texto, valor)` y tres `distractores=[Opcion(texto, valor, error)]`. El `valor` es lo que evalúa `verifica`, de modo que una alternativa equivalente se detecta sola. Para afirmaciones verbales usa como `valor` los datos que permiten evaluar la afirmación.
4. Los distractores nacen de errores reales y no se repiten; si los parámetros pueden producir dos iguales, elige los parámetros de una lista que lo evite.
5. Por desempeño: al menos dos plantillas por nivel de práctica (básico, intermedio, avanzado; entre las de un nivel deben dar 5 ejercicios distintos **y** variantes adicionales, al menos 15) y exactamente dos de examen (intermedias, al menos 6 variantes cada una). Las de examen no deben ser copia de una de práctica con otros números: cambia la situación.
6. Tipos: `opcion`, `numerica`, `imagen` (las alternativas llevan `visual`), `grafico`, `tabla`, `problema`. Usa varios por desempeño y úsalos con honestidad: `grafico` y `tabla` requieren `visual`.
7. La pista orienta sin dar la respuesta. El procedimiento muestra los cálculos con los números del ejercicio. La explicación resume la idea en una o dos frases.
8. **Paso a paso**: en la práctica guiada, cada paso que **termina en «= número»** (por ejemplo `Ventana: $1.5\times 1=1.5$ m².`) se vuelve una casilla donde el estudiante escribe ese número. Escribe un resultado por paso y déjalo al final. Los pasos sin «=» o que empiezan con «Comprueba» se muestran como texto, y un resultado aproximado escrito con `\approx` no se pide. Se necesitan al menos dos casillas para que el ejercicio se resuelva por pasos.
9. **`hizo`** (opcional): `{valor: (qué hizo, pregunta)}` para cada respuesta equivocada previsible. El primer texto va en primera persona y sin números («Sumé los numeradores y los denominadores»); el segundo es una pregunta que ayuda sin dar la respuesta. Se usa en «¿Qué crees que hiciste?», «Cómo resuelve» y «El error de hoy». Por ahora solo lo tiene C1.1; los demás temas muestran opciones generales según `tipo_error`.
10. Un enunciado con `visual` no debe revelar la respuesta en el gráfico si se pide calcularla.

## Representaciones (`visual`)

Un diccionario que el frontend dibuja en SVG. Todas admiten `alt` (descripción para lectores de pantalla; obligatoria si el enunciado no describe la imagen, sin revelar la respuesta).

| `tipo` | Campos |
|---|---|
| `fraccion` | `num`, `den`, `forma`: `barra` · `circulo` · `cuadricula`. `num` puede superar a `den`. |
| `tabla` | `titulo`, `columnas`: [texto], `filas`: [[celda]] |
| `lineas` | `titulo`, `x`: [texto], `series`: [{`nombre`, `valores`: [número]}], `ejeX`, `ejeY` |
| `barras` | igual que `lineas`, con una serie |
| `recta` | `min`, `max`, `divisiones` (por unidad), `puntos`: [{`x`, `etiqueta`}] |
| `plano` | `rango`: [xmin, xmax, ymin, ymax], `rectas`: [{`m`, `b`, `etiqueta`}], `puntos`: [{`x`, `y`, `etiqueta`}] |
| `geometria` | `formas`: lista de `{t:"poligono", p:[[x,y],...]}`, `{t:"circulo", c:[x,y], r}`, `{t:"sector", c, r, r0, desde, hasta}` (grados, antihorario; `r0` interior opcional), `{t:"linea", p:[[x,y],[x,y]], punteada}`. Cada forma admite `relleno`: `color` (por defecto) · `hueco` · `ninguno` · `suave`. `etiquetas`: [{`x`, `y`, `texto`}]. Eje Y hacia arriba; la escala se ajusta sola. |
| `solido` | `solido`: `prisma` · `cubo` · `cilindro` · `cono` · `piramide` · `esfera` · `prisma_triangular`; `etiquetas`: {`ancho`, `alto`, `fondo`, `radio`, `lado`} con texto |
| `cubos` | `alturas`: matriz [fila de atrás → fila de adelante][izquierda → derecha] con la cantidad de cubos apilados |
| `vista` | `celdas`: matriz [arriba → abajo][izquierda → derecha] de 0 y 1 (silueta de una vista) |
| `balanza` | `izq`: {`x`, `u`}, `der`: {`x`, `u`} (bloques de incógnita y unidades) |
| `baldosas` | `x2`, `x`, `u` (admiten negativos, que se dibujan en otro color) |
| `urna` | `bolas`: {`roja`: 3, `azul`: 2, ...}. Colores: roja, azul, verde, amarilla, morada, naranja, blanca, negra |
| `ruleta` | `sectores`: [{`texto`, `color`, `n`}] con los mismos nombres de color |

## Unidades y lecciones (`contenidos/lecciones/cN.py`)

```python
UNIDADES = [
    {
        "desempeno": "C1.1",
        "titulo": "...", "objetivo": "Al terminar podrás ...", "previos": ["...", "..."],
        "leccion": {
            "titulo": "...",
            "explicacion": "...",            # 150 a 300 palabras, con ejemplos numéricos
            "cotidianos": "...",             # lista de 3 situaciones peruanas
            "visuales": [{"titulo": "...", "visual": {...}, "texto": "qué observar"}],   # 2 o más
            "simulador": "fracciones",
            "ejemplos": [{"enunciado": "...", "visual": {...}, "pasos": ["...", "..."], "respuesta": "..."}],  # 3; ver «Ejemplos resueltos»
            "resumen": "...",                # 3 a 5 viñetas
            "repaso": "...",                 # qué repasar y cuándo
        },
        "alternativa": {                     # otra estrategia: más visual, manipulativa o por analogía
            "titulo": "...", "explicacion": "...",   # 100 a 180 palabras
            "visuales": [...],               # 1 o más
            "ejemplos": [{...}],             # 1 ejemplo guiado muy detallado
            "resumen": "...",
        },
    },
]
```

### Ejemplos resueltos

Los lee alguien que todavía **no** entiende el tema: cada paso dice qué se hace, con qué números y **por qué**.

1. Cada paso es **una sola línea** (el editor los separa por línea) y empieza con un título corto en negrita que dice la acción: `**Halla cuánto vale una parte.** 150 ÷ 5 = 30 páginas. Dividimos entre 5 porque el libro se partió en 5 partes iguales.` La pantalla muestra el título en su propia línea.
2. El primero es siempre `**Entiende el problema.**`: qué datos hay, qué piden y qué idea se va a usar. El último es `**Comprueba.**`, por un camino distinto o devolviendo el resultado a la situación. Mínimo cuatro.
3. Una sola idea nueva por paso y sin saltos: si aparece un número, se ve de dónde salió. Las palabras del curso (numerador, razón, hipotenusa) se recuerdan con palabras sencillas la primera vez.
4. Si hay un error frecuente, se advierte en el paso donde ocurre: «Ojo: …».
5. `respuesta` contesta la pregunta con una oración completa y su unidad.
6. `visual` es opcional y se dibuja junto al enunciado: úsalo cuando ver la situación ayude (figuras, gráficos, tablas, balanzas). Muestra los datos, no la respuesta, y lleva `alt`. El enunciado debe entenderse también sin el dibujo, porque el tutor lo muestra solo como texto.

La prueba de contenido recalcula las igualdades numéricas de estos textos: un resultado redondeado se escribe con `≈`, no con `=`.

Simulador de cada desempeño: C1.1 `fracciones`, C1.2 `descuentos`, C1.3 `conversor`, C1.4 `mercado`, C1.5 `razones`, C2.1 `sistemas`, C2.2 `funciones`, C2.3 `baldosas`, C2.4 `balanza`, C2.5 `proporcionalidad`, C3.1 `figuras`, C3.2 `volumenes`, C3.3 `triangulos`, C3.4 `secciones`, C3.5 `vistas`, C4.1 `ruleta`, C4.2 `tablas`, C4.3 `monedas`, C4.4 `lineas`, C4.5 `dados`.

No se incluyen videos ni enlaces: los agrega el docente desde «Contenidos».

## Explicaciones interactivas (`frontend/src/explicaciones/cN.tsx`)

Son lo primero que ve el estudiante en «La idea»; el texto `explicacion` queda debajo, en «Leer la explicación escrita». Hay una por lección (`C1.1`) y otra por alternativa (`C1.1b`). Cada escena tiene:

- `t`, una o dos frases, y `v`, el dibujo.
- Un reto: `haz` (qué hacer), `e` (valores iniciales), `c` (controles), `ok` (cuándo está logrado) y `sol` (lo que hace «Muéstrame cómo»); o una pregunta: `op`, con una sola correcta y el porqué de cada opción.
- `i`, la idea que se descubre.

Todo valor que cumpla lo pedido en `haz` debe cumplir `ok`, y el dibujo debe ser verdadero también en los extremos de cada control. `explicaciones.test.tsx` comprueba la estructura, no la matemática.

## Comprobación

```
cd backend
.venv\Scripts\python -m pytest pruebas/test_contenido.py -k C1
```

La prueba genera 40 variantes de cada plantilla y revisa verificación, distractores, duplicados, cantidades y estructura de las lecciones. Superarla significa coherencia matemática, **no** validación pedagógica: todo contenido entra como «Pendiente de revisión» hasta que un docente lo apruebe.
