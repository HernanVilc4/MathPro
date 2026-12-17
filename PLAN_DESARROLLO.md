# Plan de desarrollo de MathPro

Cada tarea se marca cuando está implementada **y** verificada (prueba automática o comprobación en la aplicación en ejecución). El estado real y cómo retomar el trabajo están en [PROGRESO.md](PROGRESO.md).

## Decisiones de arquitectura

| Decisión | Motivo |
|---|---|
| Sesiones de Django + CSRF (no JWT) | Frontend y API comparten origen; la cookie `HttpOnly` no es legible desde JavaScript y la sesión se revoca en el servidor. |
| Monolito modular Django + SPA React | Un solo despliegue, módulos separados por dominio. Suficiente para una institución y fácil de mantener. |
| Reglas adaptativas puras (`backend/aprendizaje/motor.py`) | Se prueban sin base de datos y cada decisión guarda su motivo. |
| Preguntas con versiones inmutables | Editar una pregunta no altera calificaciones anteriores. |
| Representaciones como datos JSON dibujados en SVG | No hay imágenes estáticas; el mismo dato sirve para preguntas, lecciones y tutor. |
| Estadística con la biblioteca estándar de Python | Evita NumPy/Pandas para cálculos que `statistics` ya resuelve. |

## Fases

- [x] **1. Análisis y arquitectura**: requisitos, modelo de datos, estructura.
- [x] **2. Entorno**: frontend, backend, PostgreSQL, Docker Compose.
- [x] **3. Datos, autenticación y roles**: modelos, migraciones, sesiones, permisos, límite de intentos, recuperación de acceso, auditoría, importación de Excel.
- [x] **4. Diseño y paneles**: identidad visual, temas claro/oscuro, navegación, tres paneles conectados a la API.
- [x] **5. Competencias y banco**: 4 competencias, 20 desempeños, 300 ejercicios, 120 preguntas de evaluación, revisión docente.
- [x] **6. Pretest**: autoguardado, recuperación, calificación en el servidor.
- [x] **7. Motor adaptativo**: dominio, ruta, reglas, decisiones con motivo, parámetros.
- [x] **8. Lecciones y prácticas**: 20 unidades, 40 lecciones, 80 ejemplos, pistas, reintentos, retroalimentación.
- [x] **9. Laboratorio**: simuladores de las cuatro competencias con actividades guiadas.
- [x] **10. Seguimiento y errores**: ficha, matriz de 20 desempeños, memoria de errores, repetición espaciada, tiempo activo.
- [x] **11. Gamificación y alertas**.
- [x] **12. Postest y comparación**: versiones equivalentes, retención.
- [x] **13. Estadística, reportes y exportaciones**: PDF, Excel, CSV, SPSS, diccionario.
- [x] **14. Tutor**: modo por reglas y proveedores de IA opcionales.
- [x] **15. Pruebas, correcciones y documentación**.
