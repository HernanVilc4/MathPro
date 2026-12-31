# Diagrama entidad-relación

Generado desde los modelos con `scripts/documentar_bd.py`. Se divide por módulo para que sea legible; las tablas de otros módulos aparecen sin columnas. Detalle de cada columna en el [diccionario de datos](diccionario-datos.md).

## Usuarios y organización escolar

```mermaid
erDiagram
    cuentas_institucion ||--o{ cuentas_periodoacademico : institucion
    cuentas_institucion ||--o{ cuentas_grado : institucion
    cuentas_institucion |o--o{ cuentas_usuario : institucion
    auth_group }o--o{ cuentas_usuario : groups
    auth_permission }o--o{ cuentas_usuario : user_permissions
    cuentas_grado ||--o{ cuentas_seccion : grado
    cuentas_periodoacademico ||--o{ cuentas_seccion : periodo
    cuentas_usuario }o--o{ cuentas_seccion : docentes
    cuentas_usuario ||--o| cuentas_estudiante : usuario
    cuentas_estudiante ||--o{ cuentas_matricula : estudiante
    cuentas_seccion ||--o{ cuentas_matricula : seccion
    cuentas_usuario ||--o{ cuentas_solicitudacceso : usuario
    cuentas_usuario |o--o{ cuentas_solicitudacceso : atendida_por
    cuentas_institucion {
        bigint id PK
        varchar nombre UK
        varchar ciudad
        boolean activa
        boolean es_demo
    }
    cuentas_periodoacademico {
        bigint id PK
        bigint institucion_id FK
        varchar nombre
        date inicio
        date fin
        boolean activo
    }
    cuentas_grado {
        bigint id PK
        bigint institucion_id FK
        varchar nombre
        smallint orden
    }
    cuentas_usuario {
        bigint id PK
        varchar password
        timestamp_with_time_zone last_login
        boolean is_superuser
        varchar username UK
        varchar first_name
        varchar last_name
        varchar email
        boolean is_staff
        boolean is_active
        timestamp_with_time_zone date_joined
        varchar rol
        bigint institucion_id FK
        boolean debe_cambiar_clave
        varchar tema
    }
    cuentas_seccion {
        bigint id PK
        bigint grado_id FK
        bigint periodo_id FK
        varchar nombre
    }
    cuentas_estudiante {
        bigint id PK
        bigint usuario_id FK
        varchar codigo_anonimo UK
        varchar grupo
        jsonb avatar
        boolean autorizacion_familiar
        date fecha_autorizacion
        varchar whatsapp_apoderado
    }
    cuentas_matricula {
        bigint id PK
        bigint estudiante_id FK
        bigint seccion_id FK
        date fecha
        boolean activa
    }
    cuentas_solicitudacceso {
        bigint id PK
        bigint usuario_id FK
        timestamp_with_time_zone fecha
        timestamp_with_time_zone atendida
        bigint atendida_por_id FK
    }
```

## Contenido curricular y banco de preguntas

```mermaid
erDiagram
    contenidos_competencia ||--o{ contenidos_desempeno : competencia
    contenidos_desempeno ||--o| contenidos_unidad : desempeno
    cuentas_usuario |o--o{ contenidos_leccion : revisado_por
    contenidos_unidad ||--o{ contenidos_leccion : unidad
    contenidos_leccion ||--o{ contenidos_ejemploresuelto : leccion
    cuentas_usuario |o--o{ contenidos_recursoeducativo : revisado_por
    cuentas_institucion ||--o{ contenidos_recursoeducativo : institucion
    contenidos_desempeno ||--o{ contenidos_recursoeducativo : desempeno
    cuentas_usuario |o--o{ contenidos_recursoeducativo : creado_por
    cuentas_usuario |o--o{ contenidos_pregunta : revisado_por
    cuentas_institucion |o--o{ contenidos_pregunta : institucion
    contenidos_desempeno ||--o{ contenidos_pregunta : desempeno
    cuentas_usuario |o--o{ contenidos_pregunta : creada_por
    contenidos_versionpregunta |o--o{ contenidos_pregunta : version_actual
    contenidos_pregunta ||--o{ contenidos_versionpregunta : pregunta
    cuentas_usuario |o--o{ contenidos_versionpregunta : autor
    contenidos_versionpregunta ||--o{ contenidos_alternativa : version
    contenidos_competencia {
        bigint id PK
        varchar codigo UK
        varchar nombre
        varchar nombre_corto
        smallint orden UK
    }
    contenidos_desempeno {
        bigint id PK
        bigint competencia_id FK
        varchar codigo UK
        varchar descripcion
        varchar nombre_corto
        smallint orden UK
        boolean requiere_aclaracion
        text nota_pedagogica
    }
    contenidos_unidad {
        bigint id PK
        bigint desempeno_id FK
        varchar titulo
        text objetivo
        jsonb conocimientos_previos
    }
    contenidos_leccion {
        bigint id PK
        varchar estado_revision
        bigint revisado_por_id FK
        timestamp_with_time_zone fecha_revision
        text nota_revision
        bigint unidad_id FK
        smallint orden
        boolean es_alternativa
        varchar titulo
        text explicacion
        text ejemplos_cotidianos
        jsonb visuales
        varchar simulador
        text resumen
        text repaso
        boolean publicada
    }
    contenidos_ejemploresuelto {
        bigint id PK
        bigint leccion_id FK
        smallint orden
        text enunciado
        jsonb visual
        jsonb pasos
        text respuesta
    }
    contenidos_recursoeducativo {
        bigint id PK
        varchar estado_revision
        bigint revisado_por_id FK
        timestamp_with_time_zone fecha_revision
        text nota_revision
        bigint institucion_id FK
        bigint desempeno_id FK
        varchar tipo
        varchar titulo
        text descripcion
        varchar fuente
        varchar url
        varchar archivo
        bigint creado_por_id FK
        timestamp_with_time_zone creado
    }
    contenidos_pregunta {
        bigint id PK
        varchar estado_revision
        bigint revisado_por_id FK
        timestamp_with_time_zone fecha_revision
        text nota_revision
        bigint institucion_id FK
        bigint desempeno_id FK
        varchar banco
        varchar tipo
        smallint dificultad
        varchar familia
        varchar huella UK
        varchar origen
        boolean activa
        bigint creada_por_id FK
        timestamp_with_time_zone creada
        bigint version_actual_id FK
    }
    contenidos_versionpregunta {
        bigint id PK
        bigint pregunta_id FK
        smallint numero
        text enunciado
        jsonb visual
        varchar respuesta
        double_precision tolerancia
        varchar unidad
        jsonb procedimiento
        text explicacion
        jsonb pistas
        varchar tipo_error
        jsonb errores_numericos
        timestamp_with_time_zone creada
        bigint autor_id FK
    }
    contenidos_alternativa {
        bigint id PK
        bigint version_id FK
        smallint orden
        text texto
        jsonb visual
        boolean es_correcta
        varchar tipo_error
    }
```

## Evaluaciones e intentos

```mermaid
erDiagram
    cuentas_institucion |o--o{ evaluaciones_evaluacion : institucion
    cuentas_usuario |o--o{ evaluaciones_evaluacion : creada_por
    evaluaciones_evaluacion ||--o{ evaluaciones_versionevaluacion : evaluacion
    evaluaciones_versionevaluacion ||--o{ evaluaciones_preguntaevaluacion : version
    contenidos_versionpregunta ||--o{ evaluaciones_preguntaevaluacion : version_pregunta
    evaluaciones_evaluacion ||--o{ evaluaciones_aplicacionevaluacion : evaluacion
    cuentas_seccion ||--o{ evaluaciones_aplicacionevaluacion : seccion
    evaluaciones_aplicacionevaluacion ||--o{ evaluaciones_intentoevaluacion : aplicacion
    evaluaciones_versionevaluacion ||--o{ evaluaciones_intentoevaluacion : version
    cuentas_estudiante ||--o{ evaluaciones_intentoevaluacion : estudiante
    evaluaciones_intentoevaluacion ||--o{ evaluaciones_respuestaevaluacion : intento
    evaluaciones_preguntaevaluacion ||--o{ evaluaciones_respuestaevaluacion : pregunta
    contenidos_alternativa |o--o{ evaluaciones_respuestaevaluacion : alternativa
    evaluaciones_evaluacion {
        bigint id PK
        bigint institucion_id FK
        varchar tipo
        varchar titulo
        text instrucciones
        bigint creada_por_id FK
        timestamp_with_time_zone creada
        boolean archivada
    }
    evaluaciones_versionevaluacion {
        bigint id PK
        bigint evaluacion_id FK
        smallint numero
        timestamp_with_time_zone creada
    }
    evaluaciones_preguntaevaluacion {
        bigint id PK
        bigint version_id FK
        bigint version_pregunta_id FK
        smallint orden
        numeric puntaje
    }
    evaluaciones_aplicacionevaluacion {
        bigint id PK
        bigint evaluacion_id FK
        bigint seccion_id FK
        boolean habilitada
        timestamp_with_time_zone desde
        timestamp_with_time_zone hasta
        smallint duracion_min
        smallint intentos_maximos
        boolean orden_aleatorio
    }
    evaluaciones_intentoevaluacion {
        bigint id PK
        bigint aplicacion_id FK
        bigint version_id FK
        bigint estudiante_id FK
        smallint numero
        varchar estado
        timestamp_with_time_zone inicio
        timestamp_with_time_zone limite
        timestamp_with_time_zone fin
        numeric nota
        numeric porcentaje
    }
    evaluaciones_respuestaevaluacion {
        bigint id PK
        bigint intento_id FK
        bigint pregunta_id FK
        smallint orden
        bigint alternativa_id FK
        varchar valor
        boolean marcada
        boolean es_correcta
        timestamp_with_time_zone actualizado
    }
```

## Aprendizaje, seguimiento y gamificación

```mermaid
erDiagram
    cuentas_estudiante ||--o{ aprendizaje_dominiodesempeno : estudiante
    contenidos_desempeno ||--o{ aprendizaje_dominiodesempeno : desempeno
    cuentas_estudiante ||--o{ aprendizaje_pasoruta : estudiante
    contenidos_desempeno ||--o{ aprendizaje_pasoruta : desempeno
    cuentas_usuario |o--o{ aprendizaje_pasoruta : fijado_por
    cuentas_estudiante ||--o{ aprendizaje_recomendacion : estudiante
    contenidos_desempeno |o--o{ aprendizaje_recomendacion : desempeno
    cuentas_usuario |o--o{ aprendizaje_recomendacion : modificada_por
    cuentas_usuario ||--o{ aprendizaje_asignacion : docente
    contenidos_desempeno ||--o{ aprendizaje_asignacion : desempeno
    aprendizaje_asignacion ||--o{ aprendizaje_asignacionestudiante : asignacion
    cuentas_estudiante ||--o{ aprendizaje_asignacionestudiante : estudiante
    cuentas_estudiante ||--o{ aprendizaje_practica : estudiante
    contenidos_desempeno ||--o{ aprendizaje_practica : desempeno
    aprendizaje_asignacionestudiante |o--o{ aprendizaje_practica : asignacion
    aprendizaje_practica ||--o{ aprendizaje_ejerciciopractica : practica
    contenidos_versionpregunta ||--o{ aprendizaje_ejerciciopractica : version
    aprendizaje_erroraprendizaje |o--o{ aprendizaje_ejerciciopractica : error
    aprendizaje_ejerciciopractica ||--o{ aprendizaje_intentopractica : ejercicio
    contenidos_alternativa |o--o{ aprendizaje_intentopractica : alternativa
    cuentas_estudiante ||--o{ aprendizaje_erroraprendizaje : estudiante
    contenidos_desempeno ||--o{ aprendizaje_erroraprendizaje : desempeno
    contenidos_pregunta ||--o{ aprendizaje_erroraprendizaje : pregunta
    contenidos_versionpregunta ||--o{ aprendizaje_erroraprendizaje : version
    cuentas_estudiante ||--o{ aprendizaje_repasoprogramado : estudiante
    contenidos_desempeno ||--o{ aprendizaje_repasoprogramado : desempeno
    aprendizaje_erroraprendizaje |o--o{ aprendizaje_repasoprogramado : error
    cuentas_estudiante ||--o{ aprendizaje_progresoleccion : estudiante
    contenidos_leccion ||--o{ aprendizaje_progresoleccion : leccion
    cuentas_estudiante ||--o{ aprendizaje_sesionaprendizaje : estudiante
    cuentas_estudiante ||--o{ aprendizaje_actividad : estudiante
    contenidos_desempeno |o--o{ aprendizaje_actividad : desempeno
    cuentas_estudiante ||--o{ aprendizaje_niveljuego : estudiante
    contenidos_desempeno |o--o{ aprendizaje_niveljuego : desempeno
    cuentas_estudiante ||--o{ aprendizaje_logro : estudiante
    aprendizaje_insignia ||--o{ aprendizaje_logro : insignia
    cuentas_estudiante ||--o{ aprendizaje_movimientoxp : estudiante
    cuentas_estudiante ||--o{ aprendizaje_alerta : estudiante
    contenidos_desempeno |o--o{ aprendizaje_alerta : desempeno
    contenidos_competencia |o--o{ aprendizaje_alerta : competencia
    cuentas_usuario |o--o{ aprendizaje_alerta : atendida_por
    cuentas_estudiante ||--o{ aprendizaje_observaciondocente : estudiante
    cuentas_usuario |o--o{ aprendizaje_observaciondocente : docente
    contenidos_desempeno |o--o{ aprendizaje_observaciondocente : desempeno
    cuentas_estudiante ||--o{ aprendizaje_mensajetutor : estudiante
    contenidos_desempeno ||--o{ aprendizaje_mensajetutor : desempeno
    aprendizaje_ejerciciopractica |o--o{ aprendizaje_mensajetutor : ejercicio
    aprendizaje_dominiodesempeno {
        bigint id PK
        bigint estudiante_id FK
        bigint desempeno_id FK
        double_precision inicial
        double_precision dominio
        double_precision final
        integer evidencias
        smallint desaprobadas_seguidas
        timestamp_with_time_zone ultima_actividad
    }
    aprendizaje_pasoruta {
        bigint id PK
        bigint estudiante_id FK
        bigint desempeno_id FK
        smallint orden
        varchar estado
        varchar motivo
        bigint fijado_por_id FK
        timestamp_with_time_zone actualizado
    }
    aprendizaje_recomendacion {
        bigint id PK
        bigint estudiante_id FK
        bigint desempeno_id FK
        varchar accion
        varchar mensaje
        varchar motivo
        jsonb datos
        boolean vigente
        bigint modificada_por_id FK
        timestamp_with_time_zone fecha
    }
    aprendizaje_asignacion {
        bigint id PK
        bigint docente_id FK
        bigint desempeno_id FK
        varchar tipo
        smallint dificultad
        text instrucciones
        timestamp_with_time_zone vence
        timestamp_with_time_zone creada
    }
    aprendizaje_asignacionestudiante {
        bigint id PK
        bigint asignacion_id FK
        bigint estudiante_id FK
        timestamp_with_time_zone completada
    }
    aprendizaje_practica {
        bigint id PK
        bigint estudiante_id FK
        bigint desempeno_id FK
        varchar tipo
        smallint dificultad
        bigint asignacion_id FK
        timestamp_with_time_zone inicio
        timestamp_with_time_zone fin
        double_precision porcentaje
    }
    aprendizaje_ejerciciopractica {
        bigint id PK
        bigint practica_id FK
        bigint version_id FK
        smallint orden
        varchar estado
        boolean acerto_primera
        smallint pistas_usadas
        jsonb pasos
        bigint error_id FK
        timestamp_with_time_zone resuelto
    }
    aprendizaje_intentopractica {
        bigint id PK
        bigint ejercicio_id FK
        smallint numero
        bigint alternativa_id FK
        varchar valor
        boolean es_correcta
        varchar tipo_error
        varchar reflexion
        timestamp_with_time_zone fecha
    }
    aprendizaje_erroraprendizaje {
        bigint id PK
        bigint estudiante_id FK
        bigint desempeno_id FK
        bigint pregunta_id FK
        bigint version_id FK
        text respuesta_dada
        varchar tipo_error
        smallint intentos
        varchar estado
        smallint repasos_correctos
        timestamp_with_time_zone fecha
        timestamp_with_time_zone ultima_falla
        timestamp_with_time_zone superado
    }
    aprendizaje_repasoprogramado {
        bigint id PK
        bigint estudiante_id FK
        bigint desempeno_id FK
        bigint error_id FK
        smallint etapa
        date fecha
        timestamp_with_time_zone realizado
    }
    aprendizaje_progresoleccion {
        bigint id PK
        bigint estudiante_id FK
        bigint leccion_id FK
        jsonb pasos
        smallint porcentaje
        timestamp_with_time_zone completada
        timestamp_with_time_zone actualizado
    }
    aprendizaje_sesionaprendizaje {
        bigint id PK
        bigint estudiante_id FK
        timestamp_with_time_zone inicio
        timestamp_with_time_zone ultimo_latido
        integer segundos
        jsonb por_contexto
        boolean cerrada
    }
    aprendizaje_actividad {
        bigint id PK
        bigint estudiante_id FK
        varchar tipo
        varchar descripcion
        bigint desempeno_id FK
        jsonb datos
        timestamp_with_time_zone fecha
    }
    aprendizaje_niveljuego {
        bigint id PK
        bigint estudiante_id FK
        smallint nivel
        bigint desempeno_id FK
        jsonb tablero
        smallint pistas
        smallint errores
        smallint cambios
        smallint estrellas
        timestamp_with_time_zone superado
        timestamp_with_time_zone actualizado
    }
    aprendizaje_insignia {
        varchar codigo PK
        varchar nombre
        varchar descripcion
        varchar categoria
        varchar icono
        smallint orden
    }
    aprendizaje_logro {
        bigint id PK
        bigint estudiante_id FK
        varchar insignia_id FK
        timestamp_with_time_zone fecha
    }
    aprendizaje_movimientoxp {
        bigint id PK
        bigint estudiante_id FK
        smallint puntos
        varchar motivo
        varchar clave
        timestamp_with_time_zone fecha
    }
    aprendizaje_alerta {
        bigint id PK
        bigint estudiante_id FK
        varchar tipo
        varchar referencia
        varchar motivo
        varchar recomendacion
        smallint prioridad
        bigint desempeno_id FK
        bigint competencia_id FK
        varchar estado
        text observacion
        bigint atendida_por_id FK
        timestamp_with_time_zone fecha
        timestamp_with_time_zone actualizado
    }
    aprendizaje_observaciondocente {
        bigint id PK
        bigint estudiante_id FK
        bigint docente_id FK
        bigint desempeno_id FK
        text texto
        timestamp_with_time_zone fecha
    }
    aprendizaje_mensajetutor {
        bigint id PK
        bigint estudiante_id FK
        bigint desempeno_id FK
        bigint ejercicio_id FK
        text pregunta
        text respuesta
        varchar modo
        timestamp_with_time_zone fecha
    }
```

## Clase en vivo

```mermaid
erDiagram
    cuentas_usuario |o--o{ clases_clasevivo : docente
    cuentas_seccion ||--o{ clases_clasevivo : seccion
    contenidos_desempeno ||--o{ clases_clasevivo : desempeno
    clases_clasevivo ||--o{ clases_equipoclase : clase
    clases_clasevivo ||--o{ clases_participanteclase : clase
    cuentas_estudiante ||--o{ clases_participanteclase : estudiante
    clases_equipoclase |o--o{ clases_participanteclase : equipo
    aprendizaje_practica |o--o{ clases_participanteclase : practica
    aprendizaje_practica |o--o{ clases_participanteclase : salida
    clases_equipoclase ||--o{ clases_ejercicioequipo : equipo
    contenidos_versionpregunta ||--o{ clases_ejercicioequipo : version
    clases_ejercicioequipo ||--o{ clases_intentoequipo : ejercicio
    contenidos_alternativa |o--o{ clases_intentoequipo : alternativa
    clases_clasevivo {
        bigint id PK
        bigint docente_id FK
        bigint seccion_id FK
        bigint desempeno_id FK
        varchar modo
        smallint dificultad
        smallint cantidad
        boolean pausada
        boolean con_salida
        timestamp_with_time_zone inicio
        timestamp_with_time_zone fin
    }
    clases_equipoclase {
        bigint id PK
        bigint clase_id FK
        smallint numero
    }
    clases_participanteclase {
        bigint id PK
        bigint clase_id FK
        bigint estudiante_id FK
        bigint equipo_id FK
        boolean presente
        boolean ayuda
        double_precision nota
        double_precision nota_docente
        bigint practica_id FK
        bigint salida_id FK
    }
    clases_ejercicioequipo {
        bigint id PK
        bigint equipo_id FK
        bigint version_id FK
        smallint orden
        varchar estado
    }
    clases_intentoequipo {
        bigint id PK
        bigint ejercicio_id FK
        smallint numero
        bigint alternativa_id FK
        varchar valor
        boolean es_correcta
        varchar tipo_error
        timestamp_with_time_zone fecha
    }
```

## Parámetros y auditoría

```mermaid
erDiagram
    cuentas_usuario |o--o{ nucleo_parametro : actualizado_por
    cuentas_usuario |o--o{ nucleo_auditoria : usuario
    cuentas_institucion |o--o{ nucleo_auditoria : institucion
    nucleo_parametro {
        varchar clave PK
        jsonb valor
        timestamp_with_time_zone actualizado
        bigint actualizado_por_id FK
    }
    nucleo_auditoria {
        bigint id PK
        bigint usuario_id FK
        bigint institucion_id FK
        varchar accion
        varchar objeto
        jsonb detalle
        inet ip
        timestamp_with_time_zone fecha
    }
```
