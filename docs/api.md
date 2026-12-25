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
| `GET /mi/errores` | Errores y repasos |
| `GET /mi/evaluaciones` · `POST /mi/evaluaciones/{id}/iniciar` | Evaluaciones disponibles |
| `GET /mi/intentos/{id}` · `POST …/responder`, `…/entregar` | Rendir |
| `GET·POST /mi/laboratorio` | Actividades de los simuladores |
| `GET /mi/tutor` · `POST /mi/tutor/preguntar` | Tutor |
| `POST /mi/latido` | Tiempo activo |
| `GET·PATCH /mi/perfil` | Avatar |

## Docente y administrador

Limitado a las secciones o a la institución de quien consulta.

| Ruta | Uso |
|---|---|
| `/panel` | Indicadores del grupo filtrado, las 4 alertas pendientes más urgentes y los umbrales de nivel |
| `/estudiantes/{id}/ficha`, `/errores`, `/ruta`, `/recomendaciones` | Seguimiento individual |
| `/alertas`, `/asignaciones`, `/observaciones` | Acompañamiento |
| `/evaluaciones` + `/actualizar-version`, `/preguntas` | Instrumentos |
| `/aplicaciones` + `/resultados`, `/reporte/{pdf\|xlsx}` | Programación por sección, resultados y su reporte |
| `/intentos/{id}/detalle` | Respuestas de un examen rendido |
| `/preguntas` + `/versiones`, `/revisar`, `/revisar-lote` | Banco |
| `/lecciones`, `/recursos` + `/revisar`, `/recursos/{id}/archivo` | Contenidos |
| `/reportes/grupal/{pdf\|xlsx}`, `/reportes/individual/{id}` | Reportes |
| `/reportes/resumen-semanal?seccion=` | Hoja A4 para imprimir; la sección es obligatoria |
| `/investigacion`, `/investigacion/diccionario`, `/investigacion/exportar/{xlsx\|csv\|spss}` | Análisis anónimo |

## Solo administrador

| Ruta | Uso |
|---|---|
| `/instituciones`, `/periodos`, `/grados`, `/secciones` | Organización; el docente solo lee |
| `/usuarios` + `/plantilla`, `/importar`, `/exportar`, `/{id}/anonimizar` | Cuentas; `situacion` = `activa`, `inactiva` o `sin_autorizacion` |
| `/usuarios/{id}/restablecer-clave` | También el docente, para sus estudiantes |
| `/competencias`, `/desempenos` | Editar grados y nota; nunca la redacción |
| `/parametros` | Motor y sistema; cambiarlos corresponde a la administración general |
| `/auditoria` + `/exportar` | Registro de acciones; `desde` y `hasta` incluyen ambos días. Exporta hasta 10 000 registros |
