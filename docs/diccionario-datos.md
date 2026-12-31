# Diccionario de datos

Generado desde los modelos con `scripts/documentar_bd.py`: 50 tablas propias. Django agrega las suyas (sesiones, migraciones, permisos).

Las columnas de la exportación de investigación tienen su propio diccionario dentro de la plataforma (Investigación → Diccionario de datos).

## Usuarios y organización escolar

### `cuentas_institucion`

| Columna | Tipo | Obligatorio | Descripción |
|---|---|---|---|
| `id` | bigint PK | No | Id |
| `nombre` | varchar(160) único | Sí | Nombre visible |
| `ciudad` | varchar(80) | No | Ciudad de la institución |
| `activa` | boolean | Sí | Si está en uso |
| `es_demo` | boolean | Sí | Contiene solo datos ficticios |

### `cuentas_periodoacademico`

| Columna | Tipo | Obligatorio | Descripción |
|---|---|---|---|
| `id` | bigint PK | No | Id |
| `institucion_id` | bigint | Sí | Referencia a `cuentas_institucion`, impide eliminarla |
| `nombre` | varchar(60) | Sí | Nombre visible |
| `inicio` | date | Sí | Comienzo |
| `fin` | date | Sí | Término |
| `activo` | boolean | Sí | Periodo en curso |

- Único: institucion, nombre
- Verificación `periodo_fechas_validas`

### `cuentas_grado`

| Columna | Tipo | Obligatorio | Descripción |
|---|---|---|---|
| `id` | bigint PK | No | Id |
| `institucion_id` | bigint | Sí | Referencia a `cuentas_institucion`, impide eliminarla |
| `nombre` | varchar(60) | Sí | Nombre visible |
| `orden` | smallint | Sí | Posición en la lista |

- Único: institucion, nombre

### `cuentas_usuario`

| Columna | Tipo | Obligatorio | Descripción |
|---|---|---|---|
| `id` | bigint PK | No | Id |
| `password` | varchar(128) | Sí | Contraseña |
| `last_login` | timestamp with time zone | No | Último inicio de sesión |
| `is_superuser` | boolean | Sí | Indica que este usuario tiene todos los permisos sin asignárselos explícitamente |
| `username` | varchar(150) único | Sí | Requerido. 150 carácteres como máximo. Únicamente letras, dígitos y @/./+/-/_  |
| `first_name` | varchar(150) | No | Nombre |
| `last_name` | varchar(150) | No | Apellidos |
| `email` | varchar(254) | No | Dirección de correo electrónico |
| `is_staff` | boolean | Sí | Indica si el usuario puede entrar en este sitio de administración |
| `is_active` | boolean | Sí | Indica si el usuario debe ser tratado como activo. Desmarque esta opción en lugar de borrar la cuenta |
| `date_joined` | timestamp with time zone | Sí | Fecha de alta |
| `rol` | varchar(15) | Sí | Valores: `administrador` (Administrador), `docente` (Docente), `estudiante` (Estudiante) |
| `institucion_id` | bigint | No | Referencia a `cuentas_institucion`, impide eliminarla |
| `debe_cambiar_clave` | boolean | Sí | Obliga a cambiar la clave temporal al ingresar |
| `tema` | varchar(10) | Sí | Valores: `sistema` (sistema), `claro` (claro), `oscuro` (oscuro) |
| `groups` | varios a varios | No | Tabla `cuentas_usuario_groups` con `auth_group` |
| `user_permissions` | varios a varios | No | Tabla `cuentas_usuario_user_permissions` con `auth_permission` |

- Verificación `usuario_con_institucion`

### `cuentas_seccion`

| Columna | Tipo | Obligatorio | Descripción |
|---|---|---|---|
| `id` | bigint PK | No | Id |
| `grado_id` | bigint | Sí | Referencia a `cuentas_grado`, impide eliminarla |
| `periodo_id` | bigint | Sí | Referencia a `cuentas_periodoacademico`, impide eliminarla |
| `nombre` | varchar(20) | Sí | Nombre visible |
| `docentes` | varios a varios | No | Tabla `cuentas_seccion_docentes` con `cuentas_usuario` |

- Único: grado, periodo, nombre

### `cuentas_estudiante`

| Columna | Tipo | Obligatorio | Descripción |
|---|---|---|---|
| `id` | bigint PK | No | Id |
| `usuario_id` | bigint único | Sí | Referencia a `cuentas_usuario`, se elimina junto con ella |
| `codigo_anonimo` | varchar(20) único | Sí | Código aleatorio que reemplaza al nombre en las exportaciones |
| `grupo` | varchar(15) | Sí | Valores: `sin_asignar` (Sin asignar), `experimental` (Experimental), `control` (Control) |
| `avatar` | jsonb | No | Figura, color, cara, accesorio, compañero y fondo elegidos |
| `autorizacion_familiar` | boolean | Sí | Si la institución registró el consentimiento de la familia |
| `fecha_autorizacion` | date | No | Fecha del consentimiento familiar |
| `whatsapp_apoderado` | varchar(9) | No | Celular de 9 dígitos; el estudiante lo registra una vez y solo el personal lo cambia |

### `cuentas_matricula`

| Columna | Tipo | Obligatorio | Descripción |
|---|---|---|---|
| `id` | bigint PK | No | Id |
| `estudiante_id` | bigint | Sí | Referencia a `cuentas_estudiante`, se elimina junto con ella |
| `seccion_id` | bigint | Sí | Referencia a `cuentas_seccion`, impide eliminarla |
| `fecha` | date | No | Fecha del registro |
| `activa` | boolean | Sí | Si está en uso |

- Único: estudiante, seccion
- Único: estudiante (condicional)

### `cuentas_solicitudacceso`

Pedido de recuperación: lo atiende un docente o administrador, sin enviar claves por canales externos.

| Columna | Tipo | Obligatorio | Descripción |
|---|---|---|---|
| `id` | bigint PK | No | Id |
| `usuario_id` | bigint | Sí | Referencia a `cuentas_usuario`, se elimina junto con ella |
| `fecha` | timestamp with time zone | No | Fecha del registro |
| `atendida` | timestamp with time zone | No | Momento en que se entregó la clave temporal |
| `atendida_por_id` | bigint | No | Referencia a `cuentas_usuario`, queda vacío si se elimina |

- Único: usuario (condicional)

## Contenido curricular y banco de preguntas

### `contenidos_competencia`

| Columna | Tipo | Obligatorio | Descripción |
|---|---|---|---|
| `id` | bigint PK | No | Id |
| `codigo` | varchar(4) único | Sí | Código único |
| `nombre` | varchar(120) | Sí | Nombre visible |
| `nombre_corto` | varchar(40) | Sí | Nombre breve para la interfaz |
| `orden` | smallint único | Sí | Posición en la lista |

### `contenidos_desempeno`

| Columna | Tipo | Obligatorio | Descripción |
|---|---|---|---|
| `id` | bigint PK | No | Id |
| `competencia_id` | bigint | Sí | Referencia a `contenidos_competencia`, impide eliminarla |
| `codigo` | varchar(6) único | Sí | Código único |
| `descripcion` | varchar(200) | Sí | Texto descriptivo |
| `nombre_corto` | varchar(60) | Sí | Nombre breve para la interfaz |
| `orden` | smallint único | Sí | Posición en la lista |
| `requiere_aclaracion` | boolean | Sí | El equipo docente debe precisar su alcance |
| `nota_pedagogica` | text | No | Interpretación adoptada y dudas para el docente |

### `contenidos_unidad`

| Columna | Tipo | Obligatorio | Descripción |
|---|---|---|---|
| `id` | bigint PK | No | Id |
| `desempeno_id` | bigint único | Sí | Referencia a `contenidos_desempeno`, impide eliminarla |
| `titulo` | varchar(120) | Sí | Título visible |
| `objetivo` | text | Sí | Objetivo de aprendizaje |
| `conocimientos_previos` | jsonb | Sí | Lo que conviene repasar antes |

### `contenidos_leccion`

Los textos admiten **negrita**, listas con guion y expresiones KaTeX entre signos de dólar.

| Columna | Tipo | Obligatorio | Descripción |
|---|---|---|---|
| `id` | bigint PK | No | Id |
| `estado_revision` | varchar(10) | Sí | Valores: `pendiente` (Pendiente de revisión), `observado` (Con observaciones), `aprobado` (Aprobado por docente) |
| `revisado_por_id` | bigint | No | Referencia a `cuentas_usuario`, queda vacío si se elimina |
| `fecha_revision` | timestamp with time zone | No | Última revisión docente |
| `nota_revision` | text | No | Comentario de la última revisión docente |
| `unidad_id` | bigint | Sí | Referencia a `contenidos_unidad`, se elimina junto con ella |
| `orden` | smallint | Sí | Posición en la lista |
| `es_alternativa` | boolean | Sí | Explicación alternativa para quien necesita otra estrategia |
| `titulo` | varchar(140) | Sí | Título visible |
| `explicacion` | text | Sí | Por qué funciona el procedimiento |
| `ejemplos_cotidianos` | text | No | Aplicaciones a la vida diaria |
| `visuales` | jsonb | No | Figuras con título y explicación |
| `simulador` | varchar(40) | No | Simulador relacionado |
| `resumen` | text | No | Ideas principales |
| `repaso` | text | No | Texto de repaso |
| `publicada` | boolean | Sí | Visible para los estudiantes |

- Único: unidad, orden

### `contenidos_ejemploresuelto`

| Columna | Tipo | Obligatorio | Descripción |
|---|---|---|---|
| `id` | bigint PK | No | Id |
| `leccion_id` | bigint | Sí | Referencia a `contenidos_leccion`, se elimina junto con ella |
| `orden` | smallint | Sí | Posición en la lista |
| `enunciado` | text | Sí | Texto con Markdown y LaTeX |
| `visual` | jsonb | No | Figura en JSON (ver guía de contenidos) |
| `pasos` | jsonb | Sí | Pasos resueltos o completados |
| `respuesta` | text | Sí | Respuesta |

- Único: leccion, orden

### `contenidos_recursoeducativo`

| Columna | Tipo | Obligatorio | Descripción |
|---|---|---|---|
| `id` | bigint PK | No | Id |
| `estado_revision` | varchar(10) | Sí | Valores: `pendiente` (Pendiente de revisión), `observado` (Con observaciones), `aprobado` (Aprobado por docente) |
| `revisado_por_id` | bigint | No | Referencia a `cuentas_usuario`, queda vacío si se elimina |
| `fecha_revision` | timestamp with time zone | No | Última revisión docente |
| `nota_revision` | text | No | Comentario de la última revisión docente |
| `institucion_id` | bigint | Sí | Referencia a `cuentas_institucion`, se elimina junto con ella |
| `desempeno_id` | bigint | Sí | Referencia a `contenidos_desempeno`, impide eliminarla |
| `tipo` | varchar(15) | Sí | Valores: `video_enlace` (Video por enlace), `video_archivo` (Video alojado), `documento` (Documento PDF), `enlace` (Enlace educativo) |
| `titulo` | varchar(140) | Sí | Título visible |
| `descripcion` | text | No | Texto descriptivo |
| `fuente` | varchar(140) | No | Autor o entidad de origen |
| `url` | varchar(200) | No | Dirección https del recurso |
| `archivo` | varchar(100) | No | Ruta del archivo en el almacenamiento protegido |
| `creado_por_id` | bigint | No | Referencia a `cuentas_usuario`, queda vacío si se elimina |
| `creado` | timestamp with time zone | No | Fecha de creación |

### `contenidos_pregunta`

| Columna | Tipo | Obligatorio | Descripción |
|---|---|---|---|
| `id` | bigint PK | No | Id |
| `estado_revision` | varchar(10) | Sí | Valores: `pendiente` (Pendiente de revisión), `observado` (Con observaciones), `aprobado` (Aprobado por docente) |
| `revisado_por_id` | bigint | No | Referencia a `cuentas_usuario`, queda vacío si se elimina |
| `fecha_revision` | timestamp with time zone | No | Última revisión docente |
| `nota_revision` | text | No | Comentario de la última revisión docente |
| `institucion_id` | bigint | No | Vacío: contenido común a todas las instituciones. Referencia a `cuentas_institucion`, se elimina junto con ella |
| `desempeno_id` | bigint | Sí | Referencia a `contenidos_desempeno`, impide eliminarla |
| `banco` | varchar(10) | Sí | Valores: `practica` (Práctica), `pretest` (Pretest), `postest` (Postest), `retencion` (Retención), `evaluacion` (Evaluaciones del docente) |
| `tipo` | varchar(10) | Sí | Valores: `opcion` (Selección múltiple), `numerica` (Respuesta numérica), `imagen` (Selección de imágenes), `grafico` (Interpretación de gráficos), `tabla` (Interpretación de tablas), `problema` (Problema contextualizado) |
| `dificultad` | smallint | Sí | Valores: `1` (Básico), `2` (Intermedio), `3` (Avanzado) |
| `familia` | varchar(60) | No | Plantilla de origen; agrupa ejercicios equivalentes |
| `huella` | varchar(64) único | Sí | Resumen del enunciado para evitar duplicados |
| `origen` | varchar(10) | Sí | Valores: `inicial` (Contenido inicial), `generada` (Generada automáticamente), `docente` (Creada por docente) |
| `activa` | boolean | Sí | Si está en uso |
| `creada_por_id` | bigint | No | Referencia a `cuentas_usuario`, queda vacío si se elimina |
| `creada` | timestamp with time zone | No | Fecha de creación |
| `version_actual_id` | bigint | No | Referencia a `contenidos_versionpregunta`, impide eliminarla |

- Índice: banco, desempeno, dificultad, activa

### `contenidos_versionpregunta`

Contenido inmutable: editar una pregunta crea otra versión y los intentos anteriores conservan la suya.

| Columna | Tipo | Obligatorio | Descripción |
|---|---|---|---|
| `id` | bigint PK | No | Id |
| `pregunta_id` | bigint | Sí | Referencia a `contenidos_pregunta`, se elimina junto con ella |
| `numero` | smallint | Sí | Número correlativo |
| `enunciado` | text | Sí | Texto con Markdown y LaTeX |
| `visual` | jsonb | No | Figura en JSON (ver guía de contenidos) |
| `respuesta` | varchar(40) | No | Respuesta numérica; vacío si usa alternativas |
| `tolerancia` | double precision | Sí | Diferencia aceptada en respuestas numéricas |
| `unidad` | varchar(20) | No | Unidad de medida de la respuesta |
| `procedimiento` | jsonb | Sí | Lista de pasos de la solución |
| `explicacion` | text | Sí | Por qué funciona el procedimiento |
| `pistas` | jsonb | Sí | Lista de pistas, de la más general a la más concreta |
| `tipo_error` | varchar(16) | Sí | Valores: `calculo` (Error de cálculo), `interpretacion` (Error de interpretación), `conceptual` (Error conceptual), `procedimiento` (Error de procedimiento), `grafico` (Error de representación gráfica), `formula` (Error de aplicación de fórmulas), `no_identificado` (Error aún no identificado) |
| `errores_numericos` | jsonb | No | Respuesta equivocada típica → tipo de error |
| `creada` | timestamp with time zone | No | Fecha de creación |
| `autor_id` | bigint | No | Referencia a `cuentas_usuario`, queda vacío si se elimina |

- Único: pregunta, numero

### `contenidos_alternativa`

| Columna | Tipo | Obligatorio | Descripción |
|---|---|---|---|
| `id` | bigint PK | No | Id |
| `version_id` | bigint | Sí | Referencia a `contenidos_versionpregunta`, se elimina junto con ella |
| `orden` | smallint | Sí | Posición en la lista |
| `texto` | text | No | Contenido escrito |
| `visual` | jsonb | No | Figura en JSON (ver guía de contenidos) |
| `es_correcta` | boolean | Sí | Si es la respuesta correcta |
| `tipo_error` | varchar(16) | No | Valores: `calculo` (Error de cálculo), `interpretacion` (Error de interpretación), `conceptual` (Error conceptual), `procedimiento` (Error de procedimiento), `grafico` (Error de representación gráfica), `formula` (Error de aplicación de fórmulas), `no_identificado` (Error aún no identificado) |

- Único: version, orden
- Único: version (condicional)

## Evaluaciones e intentos

### `evaluaciones_evaluacion`

| Columna | Tipo | Obligatorio | Descripción |
|---|---|---|---|
| `id` | bigint PK | No | Id |
| `institucion_id` | bigint | No | Vacío: instrumento común a todas las instituciones. Referencia a `cuentas_institucion`, se elimina junto con ella |
| `tipo` | varchar(10) | Sí | Valores: `pretest` (Examen diagnóstico (pretest)), `postest` (Examen final (postest)), `retencion` (Examen de retención), `docente` (Evaluación del docente) |
| `titulo` | varchar(140) | Sí | Título visible |
| `instrucciones` | text | No | Indicaciones para el estudiante |
| `creada_por_id` | bigint | No | Referencia a `cuentas_usuario`, queda vacío si se elimina |
| `creada` | timestamp with time zone | No | Fecha de creación |
| `archivada` | boolean | Sí | Ya no se programa, pero conserva sus resultados |

### `evaluaciones_versionevaluacion`

| Columna | Tipo | Obligatorio | Descripción |
|---|---|---|---|
| `id` | bigint PK | No | Id |
| `evaluacion_id` | bigint | Sí | Referencia a `evaluaciones_evaluacion`, se elimina junto con ella |
| `numero` | smallint | Sí | Número correlativo |
| `creada` | timestamp with time zone | No | Fecha de creación |

- Único: evaluacion, numero

### `evaluaciones_preguntaevaluacion`

| Columna | Tipo | Obligatorio | Descripción |
|---|---|---|---|
| `id` | bigint PK | No | Id |
| `version_id` | bigint | Sí | Referencia a `evaluaciones_versionevaluacion`, se elimina junto con ella |
| `version_pregunta_id` | bigint | Sí | Referencia a `contenidos_versionpregunta`, impide eliminarla |
| `orden` | smallint | Sí | Posición en la lista |
| `puntaje` | numeric(5, 2) | Sí | Valor de la pregunta |

- Único: version, version_pregunta

### `evaluaciones_aplicacionevaluacion`

Disponibilidad de un instrumento en una sección. La controla el docente.

| Columna | Tipo | Obligatorio | Descripción |
|---|---|---|---|
| `id` | bigint PK | No | Id |
| `evaluacion_id` | bigint | Sí | Referencia a `evaluaciones_evaluacion`, se elimina junto con ella |
| `seccion_id` | bigint | Sí | Referencia a `cuentas_seccion`, se elimina junto con ella |
| `habilitada` | boolean | Sí | Visible y disponible para los estudiantes |
| `desde` | timestamp with time zone | No | Apertura; vacío = sin límite |
| `hasta` | timestamp with time zone | No | Cierre; vacío = sin límite |
| `duracion_min` | smallint | Sí | Tiempo disponible en minutos |
| `intentos_maximos` | smallint | Sí | Intentos permitidos por estudiante |
| `orden_aleatorio` | boolean | Sí | Mezcla preguntas y alternativas por estudiante |

- Único: evaluacion, seccion

### `evaluaciones_intentoevaluacion`

| Columna | Tipo | Obligatorio | Descripción |
|---|---|---|---|
| `id` | bigint PK | No | Id |
| `aplicacion_id` | bigint | Sí | Referencia a `evaluaciones_aplicacionevaluacion`, impide eliminarla |
| `version_id` | bigint | Sí | Referencia a `evaluaciones_versionevaluacion`, impide eliminarla |
| `estudiante_id` | bigint | Sí | Referencia a `cuentas_estudiante`, se elimina junto con ella |
| `numero` | smallint | Sí | Número correlativo |
| `estado` | varchar(10) | Sí | Valores: `en_curso` (En curso), `entregado` (Entregado), `vencido` (Cerrado por tiempo) |
| `inicio` | timestamp with time zone | Sí | Comienzo |
| `limite` | timestamp with time zone | Sí | Momento en que vence el tiempo; el servidor entrega lo guardado |
| `fin` | timestamp with time zone | No | Término |
| `nota` | numeric(4, 2) | No | Nota de 0 a 20 |
| `porcentaje` | numeric(5, 2) | No | Porcentaje de 0 a 100 |

- Único: aplicacion, estudiante, numero
- Único: estudiante (condicional)
- Verificación `nota_0_20`
- Índice: estudiante, estado

### `evaluaciones_respuestaevaluacion`

Se crea una fila por pregunta al iniciar; `orden` es el orden que ve el estudiante.

| Columna | Tipo | Obligatorio | Descripción |
|---|---|---|---|
| `id` | bigint PK | No | Id |
| `intento_id` | bigint | Sí | Referencia a `evaluaciones_intentoevaluacion`, se elimina junto con ella |
| `pregunta_id` | bigint | Sí | Referencia a `evaluaciones_preguntaevaluacion`, impide eliminarla |
| `orden` | smallint | Sí | Posición en la lista |
| `alternativa_id` | bigint | No | Referencia a `contenidos_alternativa`, impide eliminarla |
| `valor` | varchar(40) | No | Valor guardado |
| `marcada` | boolean | Sí | Marcada por el estudiante para revisar |
| `es_correcta` | boolean | No | Vacío hasta calificar o si se omitió |
| `actualizado` | timestamp with time zone | No | Último cambio |

- Único: intento, pregunta

## Aprendizaje, seguimiento y gamificación

### `aprendizaje_dominiodesempeno`

Estado actual de un estudiante en un desempeño. `inicial` y `final` provienen del pretest y postest.

| Columna | Tipo | Obligatorio | Descripción |
|---|---|---|---|
| `id` | bigint PK | No | Id |
| `estudiante_id` | bigint | Sí | Referencia a `cuentas_estudiante`, se elimina junto con ella |
| `desempeno_id` | bigint | Sí | Referencia a `contenidos_desempeno`, impide eliminarla |
| `inicial` | double precision | No | Resultado del pretest en el desempeño, de 0 a 100 |
| `dominio` | double precision | No | Dominio actual estimado, de 0 a 100 |
| `final` | double precision | No | Resultado del postest en el desempeño, de 0 a 100 |
| `evidencias` | integer | Sí | Cantidad de respuestas de práctica consideradas |
| `desaprobadas_seguidas` | smallint | Sí | Prácticas desaprobadas consecutivas |
| `ultima_actividad` | timestamp with time zone | No | Última práctica del desempeño |

- Único: estudiante, desempeno
- Verificación `dominio_0_100`

### `aprendizaje_pasoruta`

| Columna | Tipo | Obligatorio | Descripción |
|---|---|---|---|
| `id` | bigint PK | No | Id |
| `estudiante_id` | bigint | Sí | Referencia a `cuentas_estudiante`, se elimina junto con ella |
| `desempeno_id` | bigint | Sí | Referencia a `contenidos_desempeno`, impide eliminarla |
| `orden` | smallint | Sí | Posición en la lista |
| `estado` | varchar(10) | Sí | Valores: `pendiente` (Pendiente), `en_curso` (En curso), `completado` (Completado) |
| `motivo` | varchar(300) | Sí | Razón mostrada o registrada |
| `fijado_por_id` | bigint | No | Referencia a `cuentas_usuario`, queda vacío si se elimina |
| `actualizado` | timestamp with time zone | No | Último cambio |

- Único: estudiante, desempeno

### `aprendizaje_recomendacion`

Decisión del motor adaptativo, con la regla aplicada, el motivo y los datos que la sustentan.

| Columna | Tipo | Obligatorio | Descripción |
|---|---|---|---|
| `id` | bigint PK | No | Id |
| `estudiante_id` | bigint | Sí | Referencia a `cuentas_estudiante`, se elimina junto con ella |
| `desempeno_id` | bigint | No | Referencia a `contenidos_desempeno`, impide eliminarla |
| `accion` | varchar(12) | Sí | Valores: `ruta` (Ruta de aprendizaje), `refuerzo` (Refuerzo básico), `practica` (Nueva práctica), `avanzar` (Avanzar y repasar), `reto` (Reto avanzado), `alternativa` (Lección alternativa), `docente` (Indicación del docente) |
| `mensaje` | varchar(300) | Sí | Texto para el estudiante |
| `motivo` | varchar(400) | Sí | Regla aplicada |
| `datos` | jsonb | Sí | Datos con los que se tomó la decisión o detalle del hecho |
| `vigente` | boolean | Sí | Si todavía se muestra al estudiante |
| `modificada_por_id` | bigint | No | Referencia a `cuentas_usuario`, queda vacío si se elimina |
| `fecha` | timestamp with time zone | No | Fecha del registro |

- Índice: estudiante, vigente

### `aprendizaje_asignacion`

| Columna | Tipo | Obligatorio | Descripción |
|---|---|---|---|
| `id` | bigint PK | No | Id |
| `docente_id` | bigint | Sí | Referencia a `cuentas_usuario`, se elimina junto con ella |
| `desempeno_id` | bigint | Sí | Referencia a `contenidos_desempeno`, impide eliminarla |
| `tipo` | varchar(12) | Sí | Valores: `leccion` (Lección), `practica` (Práctica), `recuperacion` (Recuperación) |
| `dificultad` | smallint | Sí | Valores: `1` (Básico), `2` (Intermedio), `3` (Avanzado) |
| `instrucciones` | text | No | Indicaciones para el estudiante |
| `vence` | timestamp with time zone | Sí | Fecha límite |
| `creada` | timestamp with time zone | No | Fecha de creación |

### `aprendizaje_asignacionestudiante`

| Columna | Tipo | Obligatorio | Descripción |
|---|---|---|---|
| `id` | bigint PK | No | Id |
| `asignacion_id` | bigint | Sí | Referencia a `aprendizaje_asignacion`, se elimina junto con ella |
| `estudiante_id` | bigint | Sí | Referencia a `cuentas_estudiante`, se elimina junto con ella |
| `completada` | timestamp with time zone | No | Momento en que se completó |

- Único: asignacion, estudiante

### `aprendizaje_practica`

| Columna | Tipo | Obligatorio | Descripción |
|---|---|---|---|
| `id` | bigint PK | No | Id |
| `estudiante_id` | bigint | Sí | Referencia a `cuentas_estudiante`, se elimina junto con ella |
| `desempeno_id` | bigint | Sí | Referencia a `contenidos_desempeno`, impide eliminarla |
| `tipo` | varchar(14) | Sí | Valores: `guiada` (Práctica guiada), `independiente` (Práctica independiente), `corta` (Evaluación corta), `repaso` (Repaso), `reto` (Reto avanzado), `recuperacion` (Recuperación), `clase` (Práctica en clase), `salida` (Pregunta de salida) |
| `dificultad` | smallint | Sí | Valores: `1` (Básico), `2` (Intermedio), `3` (Avanzado) |
| `asignacion_id` | bigint | No | Referencia a `aprendizaje_asignacionestudiante`, queda vacío si se elimina |
| `inicio` | timestamp with time zone | No | Comienzo |
| `fin` | timestamp with time zone | No | Término |
| `porcentaje` | double precision | No | Aciertos en la primera respuesta |

- Único: estudiante, desempeno, tipo (condicional)
- Índice: estudiante, desempeno, -fin

### `aprendizaje_ejerciciopractica`

| Columna | Tipo | Obligatorio | Descripción |
|---|---|---|---|
| `id` | bigint PK | No | Id |
| `practica_id` | bigint | Sí | Referencia a `aprendizaje_practica`, se elimina junto con ella |
| `version_id` | bigint | Sí | Referencia a `contenidos_versionpregunta`, impide eliminarla |
| `orden` | smallint | Sí | Posición en la lista |
| `estado` | varchar(14) | Sí | Valores: `pendiente` (Pendiente), `primer_intento` (Correcto al primer intento), `con_ayuda` (Correcto con ayuda), `no_resuelto` (No resuelto) |
| `acerto_primera` | boolean | No | Primera respuesta correcta, con o sin pista |
| `pistas_usadas` | smallint | Sí | Pistas mostradas antes de resolver |
| `pasos` | jsonb | No | Respuestas, intentos y acierto en cada valor intermedio de la práctica guiada |
| `error_id` | bigint | No | Referencia a `aprendizaje_erroraprendizaje`, queda vacío si se elimina |
| `resuelto` | timestamp with time zone | No | Momento en que se cerró el ejercicio |

- Único: practica, version

### `aprendizaje_intentopractica`

| Columna | Tipo | Obligatorio | Descripción |
|---|---|---|---|
| `id` | bigint PK | No | Id |
| `ejercicio_id` | bigint | Sí | Referencia a `aprendizaje_ejerciciopractica`, se elimina junto con ella |
| `numero` | smallint | Sí | Número correlativo |
| `alternativa_id` | bigint | No | Referencia a `contenidos_alternativa`, impide eliminarla |
| `valor` | varchar(40) | No | Valor guardado |
| `es_correcta` | boolean | Sí | Si es la respuesta correcta |
| `tipo_error` | varchar(16) | No | Valores: `calculo` (Error de cálculo), `interpretacion` (Error de interpretación), `conceptual` (Error conceptual), `procedimiento` (Error de procedimiento), `grafico` (Error de representación gráfica), `formula` (Error de aplicación de fórmulas), `no_identificado` (Error aún no identificado) |
| `reflexion` | varchar(120) | No | Qué cree el estudiante que hizo |
| `fecha` | timestamp with time zone | No | Fecha del registro |

- Único: ejercicio, numero

### `aprendizaje_erroraprendizaje`

Memoria de errores. Alimenta «Mis errores» y los repasos espaciados.

| Columna | Tipo | Obligatorio | Descripción |
|---|---|---|---|
| `id` | bigint PK | No | Id |
| `estudiante_id` | bigint | Sí | Referencia a `cuentas_estudiante`, se elimina junto con ella |
| `desempeno_id` | bigint | Sí | Referencia a `contenidos_desempeno`, impide eliminarla |
| `pregunta_id` | bigint | Sí | Referencia a `contenidos_pregunta`, impide eliminarla |
| `version_id` | bigint | Sí | Referencia a `contenidos_versionpregunta`, impide eliminarla |
| `respuesta_dada` | text | Sí | Lo que contestó el estudiante |
| `tipo_error` | varchar(16) | Sí | Valores: `calculo` (Error de cálculo), `interpretacion` (Error de interpretación), `conceptual` (Error conceptual), `procedimiento` (Error de procedimiento), `grafico` (Error de representación gráfica), `formula` (Error de aplicación de fórmulas), `no_identificado` (Error aún no identificado) |
| `intentos` | smallint | Sí | Veces que falló el ejercicio |
| `estado` | varchar(10) | Sí | Valores: `pendiente` (Por recuperar), `en_repaso` (En repaso), `superado` (Superado) |
| `repasos_correctos` | smallint | Sí | Repasos acertados en días distintos |
| `fecha` | timestamp with time zone | No | Fecha del registro |
| `ultima_falla` | timestamp with time zone | Sí | Último error cometido |
| `superado` | timestamp with time zone | No | Momento en que se dio por superado |

- Único: estudiante, pregunta
- Índice: estudiante, estado, desempeno

### `aprendizaje_repasoprogramado`

Próximo repaso de un error o, si `error` está vacío, del desempeño completo.

| Columna | Tipo | Obligatorio | Descripción |
|---|---|---|---|
| `id` | bigint PK | No | Id |
| `estudiante_id` | bigint | Sí | Referencia a `cuentas_estudiante`, se elimina junto con ella |
| `desempeno_id` | bigint | Sí | Referencia a `contenidos_desempeno`, impide eliminarla |
| `error_id` | bigint | No | Referencia a `aprendizaje_erroraprendizaje`, se elimina junto con ella |
| `etapa` | smallint | Sí | Posición en la secuencia de días de repaso |
| `fecha` | date | Sí | Fecha del registro |
| `realizado` | timestamp with time zone | No | Momento en que se hizo el repaso |

- Único: error (condicional)
- Único: estudiante, desempeno (condicional)

### `aprendizaje_progresoleccion`

| Columna | Tipo | Obligatorio | Descripción |
|---|---|---|---|
| `id` | bigint PK | No | Id |
| `estudiante_id` | bigint | Sí | Referencia a `cuentas_estudiante`, se elimina junto con ella |
| `leccion_id` | bigint | Sí | Referencia a `contenidos_leccion`, se elimina junto con ella |
| `pasos` | jsonb | Sí | Pasos resueltos o completados |
| `porcentaje` | smallint | Sí | Porcentaje de 0 a 100 |
| `completada` | timestamp with time zone | No | Momento en que se completó |
| `actualizado` | timestamp with time zone | No | Último cambio |

- Único: estudiante, leccion

### `aprendizaje_sesionaprendizaje`

Tiempo con interacción real. No registra nada externo a la plataforma.

| Columna | Tipo | Obligatorio | Descripción |
|---|---|---|---|
| `id` | bigint PK | No | Id |
| `estudiante_id` | bigint | Sí | Referencia a `cuentas_estudiante`, se elimina junto con ella |
| `inicio` | timestamp with time zone | Sí | Comienzo |
| `ultimo_latido` | timestamp with time zone | Sí | Última señal de actividad recibida |
| `segundos` | integer | Sí | Tiempo activo acumulado |
| `por_contexto` | jsonb | Sí | Segundos por pantalla o actividad |
| `cerrada` | boolean | Sí | La sesión terminó |

### `aprendizaje_actividad`

| Columna | Tipo | Obligatorio | Descripción |
|---|---|---|---|
| `id` | bigint PK | No | Id |
| `estudiante_id` | bigint | Sí | Referencia a `cuentas_estudiante`, se elimina junto con ella |
| `tipo` | varchar(12) | Sí | Valores: `ingreso` (Inicio de sesión), `salida` (Cierre de sesión), `leccion` (Lección), `practica` (Práctica), `laboratorio` (Laboratorio), `evaluacion` (Evaluación), `logro` (Logro), `juego` (Juego) |
| `descripcion` | varchar(200) | Sí | Texto descriptivo |
| `desempeno_id` | bigint | No | Referencia a `contenidos_desempeno`, queda vacío si se elimina |
| `datos` | jsonb | No | Datos con los que se tomó la decisión o detalle del hecho |
| `fecha` | timestamp with time zone | No | Fecha del registro |

- Índice: estudiante, -fecha

### `aprendizaje_niveljuego`

Nivel de Crucinúmeros abierto o superado. `tablero` guarda la solución: nunca se envía completo al navegador.

| Columna | Tipo | Obligatorio | Descripción |
|---|---|---|---|
| `id` | bigint PK | No | Id |
| `estudiante_id` | bigint | Sí | Referencia a `cuentas_estudiante`, se elimina junto con ella |
| `nivel` | smallint | Sí |  |
| `desempeno_id` | bigint | No | Referencia a `contenidos_desempeno`, impide eliminarla |
| `tablero` | jsonb | No | Tablero en juego; vacío si no hay uno abierto |
| `pistas` | smallint | Sí | Lista de pistas, de la más general a la más concreta |
| `errores` | smallint | Sí | Comprobaciones con errores |
| `cambios` | smallint | Sí | Veces que pidió otro tablero |
| `estrellas` | smallint | No | Mejor resultado, de 1 a 3 |
| `superado` | timestamp with time zone | No | Momento en que se dio por superado |
| `actualizado` | timestamp with time zone | No | Último cambio |

- Único: estudiante, nivel

### `aprendizaje_insignia`

| Columna | Tipo | Obligatorio | Descripción |
|---|---|---|---|
| `codigo` | varchar(50) PK | Sí | Código único |
| `nombre` | varchar(60) | Sí | Nombre visible |
| `descripcion` | varchar(160) | Sí | Texto descriptivo |
| `categoria` | varchar(10) | Sí | Valores: `insignia` (Insignia), `medalla` (Medalla) |
| `icono` | varchar(30) | Sí | Símbolo de la insignia |
| `orden` | smallint | Sí | Posición en la lista |

### `aprendizaje_logro`

| Columna | Tipo | Obligatorio | Descripción |
|---|---|---|---|
| `id` | bigint PK | No | Id |
| `estudiante_id` | bigint | Sí | Referencia a `cuentas_estudiante`, se elimina junto con ella |
| `insignia_id` | varchar(50) | Sí | Referencia a `aprendizaje_insignia`, se elimina junto con ella |
| `fecha` | timestamp with time zone | No | Fecha del registro |

- Único: estudiante, insignia

### `aprendizaje_movimientoxp`

Puntos de motivación, independientes de las notas. `clave` impide premiar dos veces lo mismo.

| Columna | Tipo | Obligatorio | Descripción |
|---|---|---|---|
| `id` | bigint PK | No | Id |
| `estudiante_id` | bigint | Sí | Referencia a `cuentas_estudiante`, se elimina junto con ella |
| `puntos` | smallint | Sí | Puntos de experiencia otorgados |
| `motivo` | varchar(120) | Sí | Razón mostrada o registrada |
| `clave` | varchar(80) | Sí | Identificador único que evita duplicar el registro |
| `fecha` | timestamp with time zone | No | Fecha del registro |

- Único: estudiante, clave

### `aprendizaje_alerta`

| Columna | Tipo | Obligatorio | Descripción |
|---|---|---|---|
| `id` | bigint PK | No | Id |
| `estudiante_id` | bigint | Sí | Referencia a `cuentas_estudiante`, se elimina junto con ella |
| `tipo` | varchar(14) | Sí | Valores: `inactividad` (Sin ingresar o practicar), `desaprobadas` (Prácticas desaprobadas seguidas), `errores` (Errores recurrentes), `caida` (Caída del rendimiento), `asignacion` (Actividad asignada sin completar), `competencia` (Dificultad persistente en una competencia), `bajo_progreso` (Bajo progreso), `evaluacion` (Evaluación pendiente) |
| `referencia` | varchar(40) | No | Identifica el problema para no duplicarlo |
| `motivo` | varchar(300) | Sí | Razón mostrada o registrada |
| `recomendacion` | varchar(300) | Sí | Sugerencia para el docente |
| `prioridad` | smallint | Sí | Valores: `1` (Alta), `2` (Media), `3` (Baja) |
| `desempeno_id` | bigint | No | Referencia a `contenidos_desempeno`, impide eliminarla |
| `competencia_id` | bigint | No | Referencia a `contenidos_competencia`, impide eliminarla |
| `estado` | varchar(12) | Sí | Valores: `pendiente` (Pendiente), `revisada` (Revisada), `seguimiento` (En seguimiento), `resuelta` (Resuelta) |
| `observacion` | text | No | Seguimiento escrito por el docente |
| `atendida_por_id` | bigint | No | Referencia a `cuentas_usuario`, queda vacío si se elimina |
| `fecha` | timestamp with time zone | No | Fecha del registro |
| `actualizado` | timestamp with time zone | No | Último cambio |

- Único: estudiante, tipo, referencia (condicional)
- Índice: estado, prioridad

### `aprendizaje_observaciondocente`

| Columna | Tipo | Obligatorio | Descripción |
|---|---|---|---|
| `id` | bigint PK | No | Id |
| `estudiante_id` | bigint | Sí | Referencia a `cuentas_estudiante`, se elimina junto con ella |
| `docente_id` | bigint | No | Referencia a `cuentas_usuario`, queda vacío si se elimina |
| `desempeno_id` | bigint | No | Referencia a `contenidos_desempeno`, impide eliminarla |
| `texto` | text | Sí | Contenido escrito |
| `fecha` | timestamp with time zone | No | Fecha del registro |

### `aprendizaje_mensajetutor`

| Columna | Tipo | Obligatorio | Descripción |
|---|---|---|---|
| `id` | bigint PK | No | Id |
| `estudiante_id` | bigint | Sí | Referencia a `cuentas_estudiante`, se elimina junto con ella |
| `desempeno_id` | bigint | Sí | Referencia a `contenidos_desempeno`, impide eliminarla |
| `ejercicio_id` | bigint | No | Referencia a `aprendizaje_ejerciciopractica`, queda vacío si se elimina |
| `pregunta` | text | Sí | Consulta del estudiante |
| `respuesta` | text | Sí | Respuesta |
| `modo` | varchar(10) | Sí | Valores: `reglas` (Ayuda sin IA), `ia` (Asistente con IA) |
| `fecha` | timestamp with time zone | No | Fecha del registro |

## Clase en vivo

### `clases_clasevivo`

| Columna | Tipo | Obligatorio | Descripción |
|---|---|---|---|
| `id` | bigint PK | No | Id |
| `docente_id` | bigint | No | Referencia a `cuentas_usuario`, queda vacío si se elimina |
| `seccion_id` | bigint | Sí | Referencia a `cuentas_seccion`, se elimina junto con ella |
| `desempeno_id` | bigint | Sí | Referencia a `contenidos_desempeno`, impide eliminarla |
| `modo` | varchar(10) | Sí | Valores: `individual` (Individual), `equipos` (Por equipos) |
| `dificultad` | smallint | Sí | Valores: `1` (Básico), `2` (Intermedio), `3` (Avanzado) |
| `cantidad` | smallint | Sí | Ejercicios para cada estudiante o equipo |
| `pausada` | boolean | Sí |  |
| `con_salida` | boolean | Sí | Pregunta de salida abierta |
| `inicio` | timestamp with time zone | No | Comienzo |
| `fin` | timestamp with time zone | No | Término |

- Único: seccion (condicional)

### `clases_equipoclase`

| Columna | Tipo | Obligatorio | Descripción |
|---|---|---|---|
| `id` | bigint PK | No | Id |
| `clase_id` | bigint | Sí | Referencia a `clases_clasevivo`, se elimina junto con ella |
| `numero` | smallint | Sí | Número correlativo |

- Único: clase, numero

### `clases_participanteclase`

Quien no asistió queda sin nota, nunca con cero.

| Columna | Tipo | Obligatorio | Descripción |
|---|---|---|---|
| `id` | bigint PK | No | Id |
| `clase_id` | bigint | Sí | Referencia a `clases_clasevivo`, se elimina junto con ella |
| `estudiante_id` | bigint | Sí | Referencia a `cuentas_estudiante`, se elimina junto con ella |
| `equipo_id` | bigint | No | Referencia a `clases_equipoclase`, queda vacío si se elimina |
| `presente` | boolean | Sí |  |
| `ayuda` | boolean | Sí | Pidió ayuda y falta atenderlo |
| `nota` | double precision | No | Nota de 0 a 20 calculada al cerrar; vacía si no trabajó |
| `nota_docente` | double precision | No | Nota puesta por el docente; reemplaza a la calculada |
| `practica_id` | bigint | No | Referencia a `aprendizaje_practica`, queda vacío si se elimina |
| `salida_id` | bigint | No | Referencia a `aprendizaje_practica`, queda vacío si se elimina |

- Único: clase, estudiante

### `clases_ejercicioequipo`

Aparte de las prácticas: el trabajo en equipo no cambia el dominio de nadie.

| Columna | Tipo | Obligatorio | Descripción |
|---|---|---|---|
| `id` | bigint PK | No | Id |
| `equipo_id` | bigint | Sí | Referencia a `clases_equipoclase`, se elimina junto con ella |
| `version_id` | bigint | Sí | Referencia a `contenidos_versionpregunta`, impide eliminarla |
| `orden` | smallint | Sí | Posición en la lista |
| `estado` | varchar(14) | Sí | Valores: `pendiente` (Pendiente), `primer_intento` (Correcto al primer intento), `con_ayuda` (Correcto con ayuda), `no_resuelto` (No resuelto) |

- Único: equipo, orden

### `clases_intentoequipo`

| Columna | Tipo | Obligatorio | Descripción |
|---|---|---|---|
| `id` | bigint PK | No | Id |
| `ejercicio_id` | bigint | Sí | Referencia a `clases_ejercicioequipo`, se elimina junto con ella |
| `numero` | smallint | Sí | Número correlativo |
| `alternativa_id` | bigint | No | Referencia a `contenidos_alternativa`, impide eliminarla |
| `valor` | varchar(40) | No | Valor guardado |
| `es_correcta` | boolean | Sí | Si es la respuesta correcta |
| `tipo_error` | varchar(16) | No | Valores: `calculo` (Error de cálculo), `interpretacion` (Error de interpretación), `conceptual` (Error conceptual), `procedimiento` (Error de procedimiento), `grafico` (Error de representación gráfica), `formula` (Error de aplicación de fórmulas), `no_identificado` (Error aún no identificado) |
| `fecha` | timestamp with time zone | No | Fecha del registro |

- Único: ejercicio, numero

## Parámetros y auditoría

### `nucleo_parametro`

Valor configurable desde administración. Los valores por defecto están en `nucleo.parametros`.

| Columna | Tipo | Obligatorio | Descripción |
|---|---|---|---|
| `clave` | varchar(60) PK | Sí | Identificador único que evita duplicar el registro |
| `valor` | jsonb | Sí | Valor guardado |
| `actualizado` | timestamp with time zone | No | Último cambio |
| `actualizado_por_id` | bigint | No | Referencia a `cuentas_usuario`, queda vacío si se elimina |

### `nucleo_auditoria`

| Columna | Tipo | Obligatorio | Descripción |
|---|---|---|---|
| `id` | bigint PK | No | Id |
| `usuario_id` | bigint | No | Referencia a `cuentas_usuario`, queda vacío si se elimina |
| `institucion_id` | bigint | No | Referencia a `cuentas_institucion`, queda vacío si se elimina |
| `accion` | varchar(60) | Sí | Acción registrada, en forma módulo.acción |
| `objeto` | varchar(200) | No | Registro afectado |
| `detalle` | jsonb | No | Datos adicionales de la acción |
| `ip` | inet | No | Dirección desde la que se hizo |
| `fecha` | timestamp with time zone | No | Fecha del registro |
