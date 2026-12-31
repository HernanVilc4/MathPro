# Requisitos e historias de usuario

## Requisitos funcionales

| Código | El sistema debe… |
|---|---|
| RF01 | Permitir el ingreso con usuario y contraseña, cambio obligatorio de la clave temporal, recuperación asistida y cierre de sesión. |
| RF02 | Distinguir tres roles y limitar en el servidor lo que cada uno consulta y modifica. |
| RF03 | Gestionar instituciones, periodos, grados, secciones, docentes y estudiantes, con importación y exportación en Excel. |
| RF04 | Mantener exactamente 4 competencias y 20 desempeños, vinculados a cada lección, pregunta y resultado. |
| RF05 | Aplicar un examen diagnóstico de 40 preguntas, 2 por desempeño, con autoguardado, recuperación y tiempo límite. |
| RF06 | Calificar en el servidor con nota de 0 a 20, porcentaje, nivel y resultado por competencia y desempeño. |
| RF07 | Generar una ruta ordenada por dificultad y explicar el motivo de cada paso. |
| RF08 | Actualizar el dominio con cada ejercicio y decidir la siguiente acción según reglas configurables. |
| RF09 | Ofrecer 20 unidades con explicación, ejemplos, representaciones, práctica y una lección alternativa. |
| RF10 | Ofrecer prácticas guiadas, independientes, cortas, de repaso, recuperación y reto, en tres dificultades, con pistas y retroalimentación inmediata. |
| RF11 | Ofrecer simuladores interactivos para los 20 desempeños. |
| RF12 | Registrar los errores con su causa probable y programar repasos espaciados con ejercicios equivalentes. |
| RF13 | Reconocer el esfuerzo con puntos, niveles, insignias, retos, misiones y avatar, sin clasificaciones públicas. |
| RF13b | Practicar los temas de la ruta con un juego de niveles de dificultad creciente que no modifica notas ni dominio. |
| RF14 | Medir el tiempo activo y pausarlo ante la inactividad. |
| RF15 | Mostrar al docente el panel de sus secciones con filtros y la ficha de cada estudiante. |
| RF16 | Generar alertas pedagógicas con motivo y recomendación, y registrar su seguimiento. |
| RF17 | Permitir al docente asignar actividades, anotar observaciones, priorizar la ruta y cambiar recomendaciones. |
| RF18 | Permitir crear evaluaciones, preguntas con versiones y materiales, y revisarlos antes de su uso. |
| RF19 | Aplicar un postest equivalente y un examen de retención, y comparar los resultados. |
| RF20 | Calcular estadística descriptiva y correlaciones, y exportar datos anónimos a Excel, CSV y SPSS con diccionario. |
| RF21 | Generar reportes individuales y grupales en PDF y Excel que respeten los filtros. |
| RF22 | Ofrecer un tutor que funcione sin IA y que pueda usar un proveedor opcional. |
| RF23 | Permitir al administrador cambiar parámetros, consultar la auditoría y aplicar la conservación de datos. |
| RF24 | Revisar con IA, si está configurada, la foto del procedimiento escrito a mano y señalar en qué paso está el error. |

## Requisitos no funcionales

| Código | Requisito | Cómo se cumple |
|---|---|---|
| RNF01 Seguridad | Contraseñas cifradas, CSRF, límite de intentos, sesiones que caducan, archivos comprobados | [Arquitectura: seguridad](arquitectura.md#seguridad) |
| RNF02 Privacidad | Mínimos datos, sin DNI, exportación anónima, retención configurable | Códigos aleatorios, anonimización, `depurar_datos` |
| RNF03 Accesibilidad | Teclado, contraste AA, lectores de pantalla, movimiento reducido | Comprobación automática con axe en claro y oscuro |
| RNF04 Adaptabilidad | Computadora, tableta y teléfono | Pruebas en escritorio y Pixel 7 |
| RNF05 Independencia | Sin servicios de pago ni IA obligatorios | Reglas y generadores propios |
| RNF06 Confiabilidad | No perder respuestas ni alterar notas pasadas | Autoguardado, transacciones, versiones inmutables |
| RNF07 Explicabilidad | Toda decisión muestra su motivo | Recomendaciones con datos guardados |
| RNF08 Mantenibilidad | Módulos, migraciones, pruebas y documentación | Estructura por dominio |
| RNF09 Portabilidad | Un comando para iniciar | Docker Compose |
| RNF10 Rendimiento | Páginas por partes, consultas con índices y paginación | Sin prueba de carga formal |
| RNF11 Idioma | Español, con notación y contextos peruanos | Todo el contenido |

## Historias de usuario

| Código | Historia | Criterio de aceptación | RF |
|---|---|---|---|
| HU01 | Como estudiante quiero un diagnóstico para saber por dónde empezar | 40 preguntas; al entregar veo mi resultado y mi ruta | RF05–07 |
| HU02 | Como estudiante quiero que mis respuestas se guarden solas | Recargo la página y continúo en la misma pregunta con lo respondido | RF05 |
| HU03 | Como estudiante quiero saber por qué me toca un tema | Cada paso muestra su motivo con mi porcentaje | RF07 |
| HU04 | Como estudiante quiero ayuda cuando me trabo | La pista orienta sin dar la respuesta y no me quita puntos | RF10 |
| HU05 | Como estudiante quiero otra explicación si no entendí | Tras 3 prácticas desaprobadas recibo una lección alternativa | RF08, RF09 |
| HU06 | Como estudiante quiero experimentar con figuras y datos | El simulador responde a lo que muevo y propone una actividad | RF11 |
| HU07 | Como estudiante quiero superar lo que fallé | El repaso vuelve otro día con números distintos | RF12 |
| HU08 | Como estudiante quiero ver cuánto avancé sin que me comparen | Veo mi antes y después; nadie más lo ve | RF13, RF19 |
| HU09 | Como docente quiero saber quién necesita apoyo | El panel y las alertas explican el motivo | RF15, RF16 |
| HU10 | Como docente quiero corregir al sistema | Cambio la recomendación o la ruta y queda a mi nombre | RF17 |
| HU11 | Como docente quiero revisar las preguntas antes de usarlas | Apruebo u observo con comentario; la evaluación indica cuántas faltan | RF18 |
| HU12 | Como docente quiero informes para la reunión | PDF y Excel con los filtros que elegí | RF21 |
| HU13 | Como investigador quiero datos para mi tesis | Exporto datos anónimos, separando casos incompletos | RF20 |
| HU14 | Como administrador quiero cargar una sección completa | Importo un Excel y obtengo las claves temporales | RF03 |
| HU15 | Como administrador quiero adaptar las reglas | Cambio un umbral y rige desde ese momento | RF23 |
| HU16 | Como administrador quiero cuidar los datos de menores | Registro la autorización, anonimizo y reviso la auditoría | RF23 |
