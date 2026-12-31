# Progreso

**Estado al 31 de diciembre de 2026**: las 15 fases del [plan](PLAN_DESARROLLO.md) están implementadas y comprobadas. Falta la validación pedagógica por docentes, que no puede hacerla el desarrollo.

Después del plan se agregó la **práctica guiada paso a paso**: el estudiante escribe cada valor intermedio del procedimiento y la plataforma lo comprueba ([manual](docs/manual-estudiante.md#practicar), [cómo escribir pasos](docs/guia-contenidos.md)).

También se simplificó el lenguaje de las pantallas del estudiante: «tema» en lugar de «desempeño», «avance» en lugar de «dominio», una frase sencilla por tema en vez de la descripción del currículo (`TEMAS` en `frontend/src/comun/competencias.tsx`), qué significa cada nivel y cada tipo de práctica, y el motivo de cada recomendación dicho con la regla a la vista. El docente conserva sus términos.

Las pantallas existentes de los tres roles siguen el diseño **«Telar»**: una sola página adaptable por pantalla, en claro y oscuro. No cambió ninguna regla pedagógica ni la base de datos. También se agregaron la **revisión con IA de la foto del procedimiento**, con el error marcado sobre la imagen; los **grupos de apoyo** y el **resumen semanal** del docente; la **bienvenida**, los minutos estimados, el avance de las insignias y el **avatar de seis partes** del estudiante; la **hoja de claves** para imprimir tras una importación; el **reporte por evaluación**; los filtros y la exportación de Auditoría; la pestaña **«Cómo resuelve»** de la ficha; el **WhatsApp del apoderado**, con la alerta de quien ingresa pero no practica; **Generar preguntas** en el banco, con plantillas o IA; y la **ayuda de IA para el docente** (resúmenes del estudiante y del salón, mensaje al apoderado, clase de refuerzo, variantes de una pregunta y preguntas desde una foto).

Lo más reciente: la **clase en vivo**, individual o por equipos, con asistencia, pausa, pregunta de salida, «El error de hoy» y notas ([manual](docs/manual-docente.md#dar-una-clase-en-vivo)); «¿Qué crees que hiciste?» tras el primer error; «Mis notas», y la escala de **0 a 20** en todo el sistema.

## Última verificación

| Prueba | Resultado |
|---|---|
| Backend (Pytest con PostgreSQL) | 227 aprobadas |
| Frontend (Vitest) | 230 aprobadas; TypeScript y ESLint sin errores |
| Extremo a extremo (Playwright, escritorio y Pixel 7) | 54 aprobadas; 2 omitidas porque cada una aplica a un solo dispositivo |
| Extremo a extremo en Firefox y WebKit (motor de Safari), escritorio | Antes del rediseño; falta repetirla. Firefox: todas aprobadas. WebKit: todas menos «navegar solo con el teclado», porque Safari no lleva a los enlaces con Tab salvo que se active en sus ajustes o se use Option+Tab |
| Accesibilidad (axe, WCAG 2 A/AA) | Sin incumplimientos en los tres roles, claro y oscuro |
| Instalación desde cero con Docker | Correcta, también en modo producción |
| Datos tras `docker compose down` y `up` | Se conservan |
| Respaldo y restauración | Correctos en PowerShell y `sh`; un respaldo dañado se rechaza sin borrar nada |
| Figuras de las lecciones principales y de todo el banco | Sin textos ni piezas cortadas |

## Limitaciones conocidas

- **Contenido**: preguntas y lecciones están pendientes de revisión docente; pretest y postest no son un instrumento validado ([detalle](docs/aclaraciones-pedagogicas.md)).
- **Videos**: no se incluye ninguno. Los registra el docente. El tiempo de reproducción de YouTube o Vimeo no cuenta como tiempo activo si no hay otra interacción.
- **Tutor con IA**: integrado; con un proveedor real solo se hizo una prueba corta (Gemini, `gemini-3.5-flash-lite`): el tutor y dos fotos de prueba salieron bien, y 2 de 8 preguntas generadas tenían errores pese a la doble comprobación. Después se agregó otra: la respuesta debe aparecer en el procedimiento. La ayuda de IA para el docente se probó con el mismo proveedor y datos ficticios, con una foto impresa simulada, no con libros reales. Las condiciones de Gemini no permiten usarlo con menores de 18. La revisión de fotos del procedimiento depende de él: falta medir qué tan bien lee la letra de los estudiantes.
- **Preguntas propias**: admiten tabla, barras y líneas, no imágenes subidas.
- **Simuladores**: monedas y dados llegan a 2 000 lanzamientos; no hay modelo de área para factorizar.
- **Recuperación de acceso**: la atiende el docente o la administración; no hay correo.
- **Paso a paso**: 64 de las 141 plantillas de práctica tienen al menos dos valores por calcular. C2.3 y C4.3 no tienen ninguna y su práctica guiada sigue siendo de respuesta directa; en otros desempeños puede incluir ejercicios intermedios.
- **Depuración de datos antiguos**: hay que programarla ([despliegue](docs/despliegue.md#tareas-programadas)). El respaldo diario y las alertas funcionan solos, pero el respaldo queda en el mismo equipo si no se cambia `RESPALDOS_DIR`.
- **Sin comprobar**: carga en un servidor contratado (solo se simuló en local con 30 estudiantes en examen: ver `docs/despliegue.md`), Safari real en Mac o iPhone (se probó su motor, WebKit), dispositivos físicos y lector de pantalla con una persona.

## Pendiente

### 1. Pantallas del diseño que aún no existen

El paquete `Telarmislecciones.zip`, el más reciente (agrega las explicaciones interactivas), no está en el repositorio: guárdalo, porque contiene las imágenes y las instrucciones.

| Pantalla | Qué necesita |
|---|---|
| Diseñar mi manto y manto de la sección | Tablas nuevas para guardar los diseños |
| Ejercicios que se responden tocando (bus, balanza, cubos) | Tipos de respuesta nuevos que el servidor valide |

### 2. Por decidir

- Nivel «según el avance de cada estudiante» en Actividades: el servidor nunca lo admitió (`Asignacion.dificultad` no acepta vacío), y por eso se quitó la opción.
- «Ver mis respuestas» del examen diagnóstico: el diseño la muestra, pero enseñar esas soluciones invalidaría el pretest. Solo existe en las evaluaciones del docente.
- «Sugerencia» para cada grupo de apoyo: el diseño la muestra, pero no hay un texto por desempeño para el docente.

### 3. Límites conocidos de lo más reciente

- Simulador de fracciones: con 8 partes o más, cada parte mide menos de 44 px en el celular; los deslizadores hacen lo mismo.
- Servidor de desarrollo: con muchas páginas abiertas a la vez agota las conexiones de PostgreSQL y responde 500. No ocurre con Gunicorn.
- Resumen semanal: siempre es una hoja. Si muchos necesitan apoyo, muestra a los primeros y dice cuántos faltan.
- Grupos de apoyo: avisa si ya hay una actividad abierta mirando solo las 100 asignaciones más recientes.
- La alerta de inactividad de quien acaba de volver puede seguir en el Panel hasta una hora.

- Clase en vivo: sin probar con un salón real ni con muchos celulares a la vez. Cada pantalla consulta al servidor cada 5 segundos (30 sin clase); si el salón pierde internet, espera a que vuelva. Una clase olvidada se cierra al consultarla pasadas 6 horas.
- «¿Qué crees que hiciste?»: solo C1.1 reconoce el error exacto; los otros 19 temas usan opciones generales. Falta escribir `hizo` en sus plantillas si la prueba con C1.1 funciona.
- Escala de 0 a 20: la exportación de investigación (CSV, SPSS, Excel anónimo) conserva porcentajes, y los Parámetros se editan en porcentaje con su nota al lado.
- Avisos al estudiante: se ven al entrar a MathPro; no llegan notificaciones al celular con la página cerrada (necesitaría un service worker y un servicio de envío). La instalación como app no se probó en un teléfono real.
- Guía del docente: explica los controles más usados, no todos; los textos están en `frontend/src/paginas/docente/notas.ts`. En pantallas táctiles no hay notas, solo el botón «Guía».
- Crucinúmeros: las preguntas salen de las plantillas de respuesta numérica. C2.3 y C4.5 tienen una sola y se repiten más; si a un tema le falta la dificultad pedida, usa la más cercana. El docente ve cada nivel superado en la actividad reciente de la ficha, pero no hay un reporte del juego. La subida de dificultad está sin probar con estudiantes.

### 4. Contenido y funciones anteriores

- **Antes de usarlo con estudiantes reales** (pospuesto por decisión del usuario, 2026-12-31): revisar las 120 preguntas de los exámenes oficiales y hacer un piloto con 3 a 5 estudiantes en sus celulares.
- Validación pedagógica por docentes de preguntas, lecciones, pretest y postest. Incluye los 80 ejemplos resueltos, reescritos paso a paso, y las 40 explicaciones interactivas.
- Las soluciones del banco de preguntas conservan su explicación breve; solo los ejemplos de las lecciones se ampliaron.
- Mostrar al docente las explicaciones interactivas. No se editan desde la aplicación: si corrige una lección, hay que revisar su escena en `frontend/src/explicaciones/`.
- Ejercicios por pasos para C2.3 y C4.3.
- Probar a fondo con el proveedor de IA definitivo la generación de preguntas (calidad, tiempo y cuántas se descartan), el tutor, la lectura de fotos y la posición de los recuadros.

## Cómo retomar

1. `docker compose up -d` y la [instalación para desarrollo](docs/instalacion-windows.md#opción-b-modo-de-desarrollo).
2. Antes de entregar un cambio, ejecuta el [plan de pruebas](docs/plan-pruebas.md#cómo-ejecutarlas).
3. Si cambias un modelo: `makemigrations` y `scripts/documentar_bd.py`.
4. Los atajos con límite conocido están marcados en el código con `shortcut:`.
