# Flujo y algoritmo adaptativo

Son reglas explicables, no un modelo entrenado: cada decisión guarda el motivo con los datos que la causaron, y el docente puede cambiarla. Código: `backend/aprendizaje/motor.py`. Los números de esta página son los valores iniciales; se cambian en **Parámetros**.

## Flujo

```mermaid
flowchart TD
    A[Pretest: 40 preguntas, 2 por desempeño] --> B[Porcentaje por desempeño]
    B --> C[Ruta: primero lo más bajo]
    C --> D[Lección y práctica del desempeño]
    D --> E[Dominio actualizado con cada ejercicio]
    E --> F{Aciertos en la primera respuesta}
    F -->|0 a 49 %| G[Refuerzo: explicación y ejercicios básicos]
    F -->|50 a 79 %| H[Otra práctica personalizada]
    F -->|80 a 99 %| I[Avanza y programa un repaso]
    F -->|100 %| J[Avanza o acepta un reto avanzado]
    F -->|3 desaprobadas seguidas| K[Lección alternativa, práctica guiada y alerta al docente]
    G & H & K --> D
    I & J --> L{¿Ruta completa?}
    L -->|No| C
    L -->|Sí| M[Postest] --> N[Comparación] --> O[Retención]
```

Una práctica independiente tiene 10 ejercicios, así que 0–4 aciertos llevan a refuerzo, 5–7 a otra práctica, 8–9 a avanzar y 10 al reto, como pide el requerimiento. Los porcentajes permiten aplicar la misma regla a prácticas de otra longitud. Nunca se bloquea al estudiante.

## Niveles

| Dominio | Nivel |
|---|---|
| 0 – 49 % | Nivel inicial |
| 50 – 69 % | En proceso |
| 70 – 84 % | Logrado |
| 85 – 100 % | Destacado |

En pantalla, PDF y Excel todo se muestra como **nota de 0 a 20** (porcentaje ÷ 5): 50 % es 10, 70 % es 14 y 85 % es 17. El motor, la base y los Parámetros siguen en porcentaje, igual que la exportación de investigación.

Con menos de 5 respuestas de práctica el nivel se muestra como **preliminar**.

## Cálculo del dominio

Promedio ponderado de las últimas 20 respuestas cerradas del desempeño, más el pretest:

$$D = 100\cdot\frac{\sum_{i=0}^{n-1} v_i\,w_i\,0.9^{\,i} + 2\cdot\frac{P}{100}}{\sum_{i=0}^{n-1} w_i\,0.9^{\,i} + 2}$$

donde $i=0$ es la más reciente y $P$ el porcentaje del pretest.

| Evidencia | Valor $v$ | Peso $w$ |
|---|---|---|
| Acierto a la primera, sin pista | 1 | 1 × dificultad |
| Acierto a la primera, con pista | 1 | 0.5 × dificultad |
| Resuelto tras fallar | 0.5 | 1 × dificultad |
| No resuelto | 0 | 1 × dificultad |

Dificultad: básica 0.8, intermedia 1.0, avanzada 1.2.

- **Pedir una pista no resta**: el acierto vale igual y solo pesa menos, porque dice menos sobre la autonomía.
- **Lo reciente pesa más**: un mal comienzo se supera practicando.
- **Tope por dificultad**: con aciertos solo básicos el dominio llega a 70, con intermedios a 90 y con avanzados a 100. El tope impide subir, nunca baja un dominio previo.

### Ejemplo

Pretest 50 %. Cinco ejercicios intermedios, del más reciente al más antiguo: acierto, acierto, acierto con pista, resuelto tras fallar, acierto.

Pesos: 1, 0.9, 0.5·0.81 = 0.405, 0.729, 0.6561; suma 3.6901. Valores por peso: 1 + 0.9 + 0.405 + 0.3645 + 0.6561 = 3.3256. Con el pretest: (3.3256 + 1) / (3.6901 + 2) = 0.760. Dominio: **76.0 %**, Logrado.

## Clase en vivo

- **Individual**: es una práctica normal; cuenta para el dominio y genera decisión del motor.
- **Por equipos**: dos intentos por ejercicio y una sola nota para quienes asistieron: 20 × aciertos a la primera ÷ ejercicios. No cambia el dominio ni la ruta, porque no se sabe quién lo resolvió. Da 20 puntos de XP.
- **Pregunta de salida**: tres ejercicios individuales, un intento y sin pistas. Cuenta para el dominio.
- Quien falta queda sin nota, no con cero. La nota del docente reemplaza a la calculada.
- Al terminar la clase, una práctica a medias se cierra con lo respondido.

## Elección de ejercicios

El nivel del desempeño fija la dificultad principal y la mezcla de la práctica:

| Nivel | Básico | Intermedio | Avanzado |
|---|---|---|---|
| Inicial o sin datos | 70 % | 30 % | – |
| En proceso | 20 % | 60 % | 20 % |
| Logrado o Destacado | – | 30 % | 70 % |

Se prefieren ejercicios que el estudiante no ha visto. Si el banco se agota, las plantillas generan variantes nuevas, verificadas por un camino distinto al que calculó la respuesta.

## Ruta

Se ordena de menor a mayor porcentaje del pretest y, a igualdad, por orden curricular. Cada paso muestra su motivo. El docente puede priorizar un desempeño o cambiar una recomendación; el cambio queda firmado. Un desempeño se completa al llegar a Logrado con evidencia suficiente.

## Errores y repaso espaciado

Cada ejercicio fallado entra en «Mis errores» con una causa probable (cálculo, interpretación, concepto, procedimiento, gráfico, fórmula o no identificada) deducida de la respuesta dada. Vuelve a los 1, 3, 7, 14 y 30 días con **un ejercicio equivalente de números distintos**, y se supera con 2 repasos correctos en días diferentes.

## Alertas al docente

| Alerta | Condición | Prioridad |
|---|---|---|
| Prácticas desaprobadas seguidas | 3 en un desempeño | Alta |
| Caída del rendimiento | 25 puntos menos entre los dos últimos pares de prácticas | Alta |
| Dificultad en una competencia | 3 o más desempeños en nivel inicial con evidencia suficiente | Alta |
| Errores recurrentes | 5 sin superar en un desempeño | Media |
| Sin mejora | 5 prácticas sin mejorar ni llegar a Logrado | Media |
| Sin ingresar | 7 días (14: prioridad alta) | Media |
| Ingresa, pero no practica | 7 días sin resolver un ejercicio, si aún tiene temas en su ruta | Media |
| Actividad vencida o evaluación pendiente | No completada en su plazo | Media |

Las primeras se evalúan al terminar cada práctica; las de calendario, con `generar_alertas`, que el servidor repite cada 6 horas. Se cierran solas cuando el hecho deja de ocurrir.

## Puntos

La experiencia reconoce el esfuerzo y no interviene en el dominio ni en las notas. Cada pregunta da puntos una sola vez, con un máximo de 250 por día entre prácticas y el juego, de modo que repetir lo fácil no sirve para subir. No hay clasificaciones entre estudiantes.

## Límites conocidos

- Los pesos y umbrales son una propuesta razonada, no calibrada con datos. Un estudio puede ajustarlos con los resultados de un piloto.
- Dos preguntas por desempeño ordenan la ruta, pero no bastan para certificar un nivel; por eso se confirma con práctica.
- La causa del error es una hipótesis para orientar al docente.
