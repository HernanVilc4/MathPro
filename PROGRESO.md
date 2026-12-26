# Progreso

**Estado al 26 de diciembre de 2026**: las 15 fases del [plan](PLAN_DESARROLLO.md) están implementadas y comprobadas. Falta la validación pedagógica por docentes, que no puede hacerla el desarrollo.

Después del plan se agregó la **práctica guiada paso a paso**: el estudiante escribe cada valor intermedio del procedimiento y la plataforma lo comprueba ([manual](docs/manual-estudiante.md#practicar), [cómo escribir pasos](docs/guia-contenidos.md)).

También se simplificó el lenguaje de las pantallas del estudiante: «tema» en lugar de «desempeño», «avance» en lugar de «dominio», una frase sencilla por tema en vez de la descripción del currículo (`TEMAS` en `frontend/src/comun/competencias.tsx`), qué significa cada nivel y cada tipo de práctica, y el motivo de cada recomendación dicho con la regla a la vista. El docente conserva sus términos.

Las pantallas existentes de los tres roles siguen el diseño **«Telar»** (rama `rediseno-telar`): una sola página adaptable por pantalla, en claro y oscuro. No cambió ninguna regla pedagógica ni la base de datos. También se agregaron la **revisión con IA de la foto del procedimiento**, con el error marcado sobre la imagen; los **grupos de apoyo** y el **resumen semanal** del docente; la **bienvenida**, los minutos estimados, el avance de las insignias y el **avatar de seis partes** del estudiante; la **hoja de claves** para imprimir tras una importación; el **reporte por evaluación**; y los filtros y la exportación de Auditoría.

## Última verificación

| Prueba | Resultado |
|---|---|
| Backend (Pytest con PostgreSQL) | 188 aprobadas |
| Frontend (Vitest) | 218 aprobadas; TypeScript y ESLint sin errores |
| Extremo a extremo (Playwright, escritorio y Pixel 7) | 40 aprobadas; 2 omitidas porque cada una aplica a un solo dispositivo |
| Extremo a extremo en Firefox y WebKit (motor de Safari), escritorio | Antes del rediseño; falta repetirla. Firefox: todas aprobadas. WebKit: todas menos «navegar solo con el teclado», porque Safari no lleva a los enlaces con Tab salvo que se active en sus ajustes o se use Option+Tab |
| Accesibilidad (axe, WCAG 2 A/AA) | Sin incumplimientos en los tres roles, claro y oscuro |
| Instalación desde cero con Docker | Correcta, también en modo producción |
| Datos tras `docker compose down` y `up` | Se conservan |
| Respaldo y restauración | Correctos en PowerShell y `sh`; un respaldo dañado se rechaza sin borrar nada |
| Figuras de las lecciones principales y de todo el banco | Sin textos ni piezas cortadas |

## Limitaciones conocidas

- **Contenido**: preguntas y lecciones están pendientes de revisión docente; pretest y postest no son un instrumento validado ([detalle](docs/aclaraciones-pedagogicas.md)).
- **Videos**: no se incluye ninguno. Los registra el docente. El tiempo de reproducción de YouTube o Vimeo no cuenta como tiempo activo si no hay otra interacción.
- **Tutor con IA**: integrado y probado con un proveedor simulado, no con uno real. La revisión de fotos del procedimiento depende de él: falta medir qué tan bien lee la letra de los estudiantes. El docente no ve estas revisiones.
- **Preguntas propias**: admiten tabla, barras y líneas, no imágenes subidas.
- **Simuladores**: monedas y dados llegan a 2 000 lanzamientos; no hay modelo de área para factorizar.
- **Recuperación de acceso**: la atiende el docente o la administración; no hay correo.
- **Paso a paso**: 64 de las 141 plantillas de práctica tienen al menos dos valores por calcular. C2.3 y C4.3 no tienen ninguna y su práctica guiada sigue siendo de respuesta directa; en otros desempeños puede incluir ejercicios intermedios. Lo que el estudiante hace en cada paso se guarda, pero todavía no se muestra al docente.
- **Alertas de calendario**: requieren programar `generar_alertas` ([despliegue](docs/despliegue.md#tareas-programadas)).
- **Sin comprobar**: carga con muchos usuarios a la vez, Safari real en Mac o iPhone (se probó su motor, WebKit), dispositivos físicos y lector de pantalla con una persona.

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

### 4. Contenido y funciones anteriores

- Validación pedagógica por docentes de preguntas, lecciones, pretest y postest. Incluye los 80 ejemplos resueltos, reescritos paso a paso, y las 40 explicaciones interactivas.
- Las soluciones del banco de preguntas conservan su explicación breve; solo los ejemplos de las lecciones se ampliaron.
- Mostrar al docente lo que el estudiante hace en cada paso guiado, las revisiones de fotos y las explicaciones interactivas. Estas no se editan desde la aplicación: si corrige una lección, hay que revisar su escena en `frontend/src/explicaciones/`.
- Ejercicios por pasos para C2.3 y C4.3.
- Probar con un proveedor de IA real el tutor, la lectura de fotos y la posición de los recuadros.

### 5. Entrega

- Revisar la rama `rediseno-telar` y unirla a `main`.

## Cómo retomar

1. `docker compose up -d` y la [instalación para desarrollo](docs/instalacion-windows.md#opción-b-modo-de-desarrollo).
2. Antes de entregar un cambio, ejecuta el [plan de pruebas](docs/plan-pruebas.md#cómo-ejecutarlas).
3. Si cambias un modelo: `makemigrations` y `scripts/documentar_bd.py`.
4. Los atajos con límite conocido están marcados en el código con `shortcut:`.
