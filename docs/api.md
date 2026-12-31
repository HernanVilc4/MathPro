# API

Referencia completa e interactiva: ingresa como docente o administrador y abre **http://localhost:8080/api/docs** (OpenAPI en `/api/esquema`). Esta página resume lo común y las rutas.

## Convenciones

- Base: `/api`. JSON en ambos sentidos, salvo archivos.
- **Sesión**: cookie `sessionid`. Toda escritura lleva la cabecera `X-CSRFToken` con el valor de la cookie `csrftoken`, que entrega `GET /api/auth/yo`.
- **Listas**: `?pagina=1&tamano=25` (máximo 500). Responden `{count, next, previous, results}`.
- **Filtros de análisis**: `institucion`, `periodo`, `seccion`, `grado`, `estudiante`, `competencia`, `desempeno`, `nivel`, `grupo`, `desde`, `hasta` (AAAA-MM-DD).
- Fechas ISO 8601. Porcentajes de 0 a 100; notas de 0 a 20.

| Código | Significado |
|---|---|
| 400 | Datos no válidos: `{"campo": ["mensaje"]}` |
| 401 | Sin sesión |
| 403 | El rol no lo permite, falta CSRF o hay que cambiar la clave temporal |
| 404 | No existe **o no pertenece a quien consulta** |
| 409 | No es posible ahora (evaluación cerrada, práctica ya entregada, registro en uso) |
| 429 | Demasiados intentos |

Los errores generales tienen la forma `{"detail": "mensaje", "codigo": "identificador"}`.

## Acceso

| Método y ruta | Quién | Uso |
|---|---|---|
| `GET /salud` | Todos | Estado del servicio |
| `GET /auth/yo` | Todos | Persona actual o `null`; entrega el token CSRF |
| `POST /auth/ingresar` | Todos | `{usuario, clave}` |
| `POST /auth/recuperar` | Todos | Solicita una clave temporal |
| `POST /auth/salir`, `/auth/cambiar-clave` | Con sesión | |
| `PATCH /auth/preferencias` | Con sesión | Tema claro u oscuro |
| `GET /solicitudes-acceso` | Personal | Solicitudes pendientes |

## Estudiante

Siempre actúan sobre quien inició sesión.

| Método y ruta | Uso |
|---|---|
| `GET /mi/inicio`, `/mi/ruta`, `/mi/progreso`, `/mi/logros`, `/mi/comparacion` | Pantallas de seguimiento |
| `GET /mi/lecciones`, `/mi/lecciones/{id}` · `POST /mi/lecciones/{id}/paso` | Lecciones y avance |
| `GET·POST /mi/practicas` · `GET /mi/practicas/{id}` | Crear y continuar prácticas |
| `POST /mi/ejercicios/{id}/responder`, `/mi/ejercicios/{id}/pista`, `/mi/ejercicios/{id}/paso` | Resolver; `paso` comprueba el valor intermedio que toca en la práctica guiada |
| `POST /mi/ejercicios/{id}/foto` | Revisa con IA la foto del procedimiento (formulario, campo `foto`). Devuelve `texto`, `apartados` (`bien`, `error`, `mejora`) y `zonas` (rectángulos en milésimas de la foto); 409 si no hay IA configurada |
| `POST /mi/ejercicios/{id}/reflexion` | «¿Qué crees que hiciste?»: guarda `texto`, una de las `opciones` que llegaron en `reflexion` con el primer error |
| `GET /mi/clase` | Mi clase en vivo o `null`. Por equipos trae integrantes, turno y ejercicios, sin soluciones de lo pendiente |
| `POST /mi/clase/practica`, `/mi/clase/ayuda` | Abre mi práctica de la clase o la pregunta de salida; pide o retira la ayuda (`pide`) |
| `POST /mi/clase/ejercicios/{id}/responder` | Responde por el equipo. `vistos` es cuántos intentos mostraba mi pantalla: si otra persona del equipo ya respondió, 409 |
| `GET /mi/notas` | Mis notas de clase, de 0 a 20; vacía si falté |
| `GET /mi/errores` | Errores y repasos |
| `GET /mi/evaluaciones` · `POST /mi/evaluaciones/{id}/iniciar` | Evaluaciones disponibles |
| `GET /mi/intentos/{id}` · `POST …/responder`, `…/entregar` | Rendir |
| `GET·POST /mi/laboratorio` | Actividades de los simuladores |
| `GET /mi/juego` | Camino de niveles de Crucinúmeros |
| `POST /mi/juego/{nivel}` | Abre el tablero del nivel; `otro: true` lo cambia por uno con menos casillas vacías |
| `POST /mi/juego/{nivel}/pista`, `/comprobar` | Coloca un número correcto; revisa el tablero lleno (`tablero`, `colocadas`) |
| `GET /mi/tutor` · `POST /mi/tutor/preguntar` | Tutor. Al llegar al límite diario de IA responde con `modo: reglas` y un `aviso`; la foto (`/mi/ejercicios/{id}/foto`) responde 409 `limite_diario` |
| `POST /mi/latido` | Tiempo activo |
| `GET·PATCH /mi/perfil` | Avatar, o `whatsapp_apoderado`: se registra una vez y después responde 409 |

## Docente y administrador

Limitado a las secciones o a la institución de quien consulta.

| Ruta | Uso |
|---|---|
| `/panel` | Indicadores del grupo filtrado, `hoy` (hasta 3 tareas con su enlace) y los umbrales de nivel |
| `/estudiantes/{id}/ejercicios` | Cómo resolvió cada ejercicio de práctica: respuestas, pasos y revisión de su foto, por páginas. Trae los que tienen errores o foto; `?ver=todos` trae todos y `?desempeno=C1.2` filtra |
| `/estudiantes/{id}/ficha`, `/errores`, `/ruta`, `/recomendaciones` | Seguimiento individual |
| `POST /estudiantes/{id}/apoderado` | Cambia `whatsapp_apoderado`; vacío permite que el estudiante lo registre otra vez |
| `/alertas`, `/asignaciones`, `/observaciones` | Acompañamiento. `/alertas/por-estudiante` admite los mismos filtros y pagina estudiantes |
| `GET·POST /clases` · `GET /clases/preparar?seccion=` | Clases recientes, iniciar una (`seccion`, `desempeno`, `modo`, `dificultad`, `cantidad`, `ausentes`, `equipos`) y sus datos previos |
| `GET·PATCH /clases/{id}` · `POST …/cerrar` | Seguirla, pausarla (`pausada`), abrir la pregunta de salida (`con_salida`) y terminarla |
| `PATCH /clases/{id}/participantes/{estudiante}` | `presente`, `ayuda`, `nota` (vacía: vuelve la calculada) y `equipo` |
| `GET /clases/{id}/errores` · `GET /clases/notas?seccion=` | Los errores más repetidos, sin nombres; notas en Excel |
| `/evaluaciones` + `/actualizar-version`, `/preguntas` | Instrumentos. `POST` con `seccion` y los campos de `/aplicaciones` también la programa; si algo no es válido, no guarda nada |
| `POST /evaluaciones/proponer` | Preguntas al azar con solución, sin guardar: `desempenos`, `cantidad` (hasta 40), `dificultad` y `excluir` opcionales. Pueden ser menos que las pedidas |
| `/aplicaciones` + `/resultados`, `/reporte/{pdf\|xlsx}` | Programación por sección, resultados y su reporte |
| `/intentos/{id}/detalle` | Respuestas de un examen rendido |
| `/preguntas` + `/versiones`, `/revisar`, `/revisar-lote` | Banco. `?buscar=` acepta varias palabras, sin importar orden ni tildes, y mira el enunciado, el código y el nombre del tema y la competencia |
| `POST /preguntas/generar` | Crea preguntas pendientes para las evaluaciones del docente: `desempeno`, `dificultad`, `cantidad` y `modo` (`plantillas`, hasta 20; `ia`, hasta 5). Devuelve `creadas` y `pedidas`: pueden ser menos |
| `POST /preguntas/{id}/variante` | Con IA, crea otra pregunta pendiente a partir de esta: `cambio` es `facil`, `dificil` o `situacion`. Devuelve su `id` |
| `POST /preguntas/desde-foto` | Con IA, copia hasta 5 preguntas de una foto (formulario, campo `foto`). Quedan pendientes. Devuelve `creadas` y `leidas` |
| `POST /estudiantes/{id}/resumen-ia` · `POST /panel/resumen-ia` | Texto de la IA: cómo va el estudiante, o los errores de los últimos 7 días (admite los filtros del panel) |
| `POST /estudiantes/{id}/mensaje-ia` | Borrador para el apoderado; `alerta` (opcional) lo limita a esa alerta. No envía nada |
| `POST /grupos/clase-ia` | Sesión de refuerzo para `estudiantes` en un `desempeno`, y 5 `ejercicios` de las plantillas con su respuesta |
| | Las rutas con IA responden 409: `ia_no_configurada`, `ia_no_disponible` o `sin_datos` |
| `/lecciones`, `/recursos` + `/revisar`, `/recursos/{id}/archivo` | Contenidos |
| `/reportes/grupal/{pdf\|xlsx}`, `/reportes/individual/{id}` | Reportes |
| `/reportes/familia/{id}` | Hoja en lenguaje sencillo para el apoderado, sin observaciones internas |
| `/reportes/resumen-semanal?seccion=` | Hoja A4 para imprimir; la sección es obligatoria |
| `/investigacion`, `/investigacion/diccionario`, `/investigacion/exportar/{xlsx\|csv\|spss}` | Análisis anónimo |

## Solo administrador

| Ruta | Uso |
|---|---|
| `/instituciones`, `/periodos`, `/grados`, `/secciones` | Organización; el docente solo lee |
| `/usuarios` + `/plantilla`, `/importar`, `/exportar`, `/{id}/anonimizar` | Cuentas. El docente solo usa `POST`, `/plantilla` e `/importar`, para sus secciones; `situacion` = `activa`, `inactiva` o `sin_autorizacion` |
| `/usuarios/{id}/restablecer-clave` | También el docente, para sus estudiantes |
| `/competencias`, `/desempenos` | Editar grados y nota; nunca la redacción |
| `/parametros` | Motor y sistema; cambiarlos corresponde a la administración general |
| `/auditoria` + `/exportar` | Registro de acciones; `desde` y `hasta` incluyen ambos días. Exporta hasta 10 000 registros |
