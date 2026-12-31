# Casos de uso

```mermaid
flowchart LR
    E([Estudiante])
    D([Docente])
    A([Administrador])
    subgraph MATHPRO
        C1(Ingresar y recuperar acceso)
        C2(Rendir diagnóstico, final y retención)
        C3(Seguir la ruta)
        C4(Estudiar una lección)
        C5(Practicar)
        C6(Usar el laboratorio)
        C7(Repasar errores)
        C8(Consultar al tutor)
        C9(Ver progreso y logros)
        C10(Analizar la sección)
        C11(Consultar una ficha)
        C12(Atender alertas)
        C13(Asignar actividades)
        C14(Crear y programar evaluaciones)
        C15(Revisar contenidos)
        C16(Investigar y exportar)
        C17(Gestionar usuarios y secciones)
        C18(Cambiar parámetros)
        C19(Consultar auditoría)
    end
    E --- C1 & C2 & C3 & C4 & C5 & C6 & C7 & C8 & C9
    D --- C1 & C10 & C11 & C12 & C13 & C14 & C15 & C16
    A --- C1 & C10 & C11 & C15 & C16 & C17 & C18 & C19
```

El administrador también puede usar las funciones del docente dentro de su institución.

## CU-02 Rendir el diagnóstico

- **Actor**: estudiante matriculado. **Precondición**: evaluación habilitada y dentro de su plazo.
1. Inicia. El sistema fija el límite de tiempo y envía las preguntas sin respuestas.
2. Responde en cualquier orden. Cada respuesta se guarda.
3. Entrega y confirma.
4. El sistema califica, muestra el resultado y crea la ruta.
- **Alternativas**: se interrumpe la conexión → al volver continúa donde quedó. Se acaba el tiempo → se entrega lo guardado. Ya la rindió → se muestra su resultado.

## CU-05 Practicar

- **Precondición**: diagnóstico entregado y ninguna evaluación en curso.
1. Elige un tema o acepta el que propone la ruta.
2. El sistema reúne ejercicios según su nivel, primero los que no ha visto.
3. Responde. Si falla, recibe una orientación y otra oportunidad.
4. Al cerrar cada ejercicio ve el procedimiento y se actualiza su dominio.
5. Al terminar, el sistema decide la siguiente acción y explica el motivo.
- **Alternativas**: deja la práctica a medias → la retoma. Tercera desaprobada seguida → lección alternativa y alerta al docente.

## CU-07 Repasar errores

1. Abre los repasos que tocan hoy.
2. Resuelve un ejercicio equivalente.
3. Si acierta en dos días distintos, el error queda superado. Si falla, la secuencia vuelve a empezar.

## CU-12 Atender una alerta

1. El docente abre la alerta y ve el hecho, la prioridad y la recomendación.
2. Revisa la ficha y decide: asignar una actividad, priorizar un tema o conversar.
3. Anota lo realizado y cambia el estado.
- **Alternativa**: el hecho deja de ocurrir → la alerta se cierra sola.

## CU-14 Crear y programar una evaluación

1. El docente crea la evaluación y elige preguntas del banco de práctica.
2. La programa para una sección con apertura, cierre, duración e intentos.
3. Los estudiantes la rinden y el docente revisa los resultados.
- **Alternativa**: la modifica después de rendida → se crea una versión nueva y las notas anteriores no cambian.

## CU-16 Investigar y exportar

1. Filtra el grupo.
2. Revisa los estadísticos y los casos incompletos.
3. Exporta los datos anónimos y el diccionario. La exportación queda en la auditoría.

## CU-17 Importar estudiantes

1. El administrador descarga la plantilla, la completa y elige la sección.
2. El sistema valida cada fila y crea las cuentas, con un código automático (año y número).
3. Se muestran las claves temporales una sola vez.
- **Alternativa**: hay filas con errores → se indica cuáles y por qué.
