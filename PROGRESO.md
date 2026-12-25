# Progreso

**Estado al 20 de diciembre de 2026**: las 15 fases del [plan](PLAN_DESARROLLO.md) están implementadas y comprobadas. Falta la validación pedagógica por docentes, que no puede hacerla el desarrollo.

Después del plan se agregó la **práctica guiada paso a paso**: el estudiante escribe cada valor intermedio del procedimiento y la plataforma lo comprueba ([manual](docs/manual-estudiante.md#practicar), [cómo escribir pasos](docs/guia-contenidos.md)).

También se simplificó el lenguaje de las pantallas del estudiante: «tema» en lugar de «desempeño», «avance» en lugar de «dominio», una frase sencilla por tema en vez de la descripción del currículo (`TEMAS` en `frontend/src/comun/competencias.tsx`), qué significa cada nivel y cada tipo de práctica, y el motivo de cada recomendación dicho con la regla a la vista. El docente conserva sus términos.

## Última verificación

| Prueba | Resultado |
|---|---|
| Backend (Pytest con PostgreSQL) | 172 aprobadas |
| Frontend (Vitest) | 66 aprobadas; TypeScript y ESLint sin errores |
| Extremo a extremo (Playwright, escritorio y Pixel 7) | 37 aprobadas; 2 omitidas porque cada una aplica a un solo dispositivo |
| Extremo a extremo en Firefox y WebKit (motor de Safari), escritorio | Firefox: todas aprobadas. WebKit: todas menos «navegar solo con el teclado», porque Safari no lleva a los enlaces con Tab salvo que se active en sus ajustes o se use Option+Tab |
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
- **Simuladores**: las funciones cuadrática y de valor absoluto se muestran como puntos enteros; monedas y dados llegan a 2 000 lanzamientos; no hay modelo de área para factorizar.
- **Recuperación de acceso**: la atiende el docente o la administración; no hay correo.
- **Paso a paso**: 64 de las 141 plantillas de práctica tienen al menos dos valores por calcular. C2.3 y C4.3 no tienen ninguna y su práctica guiada sigue siendo de respuesta directa; en otros desempeños puede incluir ejercicios intermedios. Lo que el estudiante hace en cada paso se guarda, pero todavía no se muestra al docente.
- **Alertas de calendario**: requieren programar `generar_alertas` ([despliegue](docs/despliegue.md#tareas-programadas)).
- **Sin comprobar**: carga con muchos usuarios a la vez, Safari real en Mac o iPhone (se probó su motor, WebKit), dispositivos físicos y lector de pantalla con una persona.

## Cómo retomar

1. `docker compose up -d` y la [instalación para desarrollo](docs/instalacion-windows.md#opción-b-modo-de-desarrollo).
2. Antes de entregar un cambio, ejecuta el [plan de pruebas](docs/plan-pruebas.md#cómo-ejecutarlas).
3. Si cambias un modelo: `makemigrations` y `scripts/documentar_bd.py`.
4. Los atajos con límite conocido están marcados en el código con `shortcut:`.
