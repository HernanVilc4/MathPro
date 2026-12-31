# Manual del administrador

Un administrador asignado a una institución solo ve la suya. Uno sin institución es **general**: ve todas y cambia los parámetros.

## Puesta en marcha de una institución

En **Instituciones y secciones**, en este orden: institución → periodo (con fechas) → grados → secciones. Luego, en **Usuarios**, crea a los docentes y asígnalos a sus secciones, y por último carga a los estudiantes.

## Usuarios

- **Crear usuario**: al guardar se muestra una clave temporal **una sola vez**. Cópiala o imprímela. En el primer ingreso se exige cambiarla.
- El **código del estudiante** se crea solo: el año en curso y un número, como `20260001`. Con él ingresa. Cada año la numeración empieza de nuevo. A docentes y administradores les escribes el usuario.
- **Importar** estudiantes: solo nombres, apellidos y grupo. Descarga la **Plantilla**, complétala y súbela (hasta 200 filas y 2 MB, por sección). Si una fila tiene un error se indica cuál y por qué. Si alguien con el mismo nombre ya está en la sección, no se crea otra vez. Para usar tus propios códigos, agrega una columna `codigo`. Al terminar puedes imprimir las claves.
- El filtro **Situación** muestra cuentas activas, inactivas o sin autorización familiar.
- **Exportar**: lista en Excel con los filtros puestos, sin contraseñas.
- **Restablecer clave**: atiende también las solicitudes de quienes olvidaron la suya. Verifica la identidad antes de entregarla.
- Al **desactivar** a alguien se cierra su acceso y se conserva su historial.
- **Retirar datos personales** (anonimizar) elimina nombre, usuario, WhatsApp del apoderado y demás datos personales y conserva los resultados con su código. No se puede deshacer.

No registres DNI: el sistema no lo necesita.

## Autorización familiar

En cada estudiante se registra si existe la autorización y su fecha. Con el parámetro *Impedir el acceso de estudiantes sin autorización familiar registrada* se vuelve obligatoria.

## Competencias y desempeños

**Competencias** muestra los 4 y 20 oficiales. Su redacción no cambia; puedes asociar grados y ajustar la nota de aclaración pedagógica. Ver [aclaraciones pendientes](aclaraciones-pedagogicas.md).

## Parámetros

Cada uno indica qué hace. Los más usados:

| Grupo | Parámetros |
|---|---|
| Niveles | Umbrales 50, 70 y 85 |
| Motor adaptativo | Reglas de refuerzo, práctica y avance; evidencia mínima; ejercicios por práctica |
| Repasos | Días entre repasos; repasos para superar un error |
| Tiempo activo | Segundos de inactividad; meta diaria |
| Alertas | Días sin ingresar o sin practicar, errores recurrentes, caída |
| Evaluaciones | Exigir diagnóstico; **impedir evaluaciones con preguntas sin aprobar**; días para la retención |
| Contenidos | Sitios de video permitidos |
| Tutor | Activarlo o desactivarlo. Con IA, cuántas respuestas (10) y fotos (3) puede usar cada estudiante al día; con 0 no se usa la IA |
| Privacidad | Meses de conservación; exigir autorización familiar |

Un cambio rige desde ese momento y no recalcula notas anteriores. Para un estudio, fíjalos antes del pretest y no los cambies hasta el postest.

## Auditoría

Registra quién hizo qué, cuándo y desde qué dirección: ingresos, altas, claves restablecidas, aprobaciones, exportaciones y cambios de parámetros. No guarda contraseñas. Se filtra por fechas y se exporta a Excel (hasta 10 000 registros).
