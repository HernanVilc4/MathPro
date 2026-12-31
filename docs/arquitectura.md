# Arquitectura y componentes

Monolito modular: una API de Django y una aplicación React que comparten origen detrás de Nginx. Se eligió porque una institución necesita un solo despliegue fácil de mantener, y los módulos ya separan los dominios si algún día hubiera que dividirlos.

## Contexto

```mermaid
flowchart TB
    E([Estudiante]) --> M
    D([Docente]) --> M
    A([Administrador]) --> M
    M[MATHPRO] -. opcional, sin datos personales .-> IA[Proveedor de IA]
    M -. enlaces registrados por docentes .-> V[YouTube · Vimeo · PerúEduca]
    M --> X[PDF · Excel · CSV · SPSS]
```

## Componentes

```mermaid
flowchart TB
    subgraph web [web · Nginx]
        SPA[React SPA]
    end
    subgraph backend [backend · Django REST]
        direction TB
        CU[cuentas<br>usuarios, secciones, acceso, importación]
        CO[contenidos<br>desempeños, lecciones, banco, generadores]
        EV[evaluaciones<br>intentos, calificación, comparación]
        AP[aprendizaje<br>motor, prácticas, errores, alertas, XP, tutor]
        AN[analitica<br>paneles, estadística, reportes]
        NU[nucleo<br>permisos, parámetros, auditoría, errores]
    end
    SPA -->|/api + sesión + CSRF| CU & CO & EV & AP & AN
    EV --> CO
    EV -->|al entregar el pretest| AP
    AP --> CO
    AN --> EV & AP
    CU & CO & EV & AP & AN --> NU
    backend --> PG[(PostgreSQL)]
    AP -. opcional .-> IA[Proveedor de IA]
```

| Módulo | Responsabilidad | Archivos clave |
|---|---|---|
| `cuentas` | Identidad, organización escolar, matrícula, acceso | `servicios.py` (límite de intentos, claves), `importacion.py` |
| `contenidos` | Currículo, lecciones, preguntas con versiones, calificación de una respuesta | `catalogo.py`, `generadores/`, `lecciones/`, `servicios.py` |
| `evaluaciones` | Disponibilidad, autoguardado, tiempo, nota, pretest/postest | `servicios.py` |
| `aprendizaje` | Dominio, ruta, prácticas, errores, tiempo, alertas, logros, tutor | `motor.py` (reglas puras), `servicios.py`, `alertas.py`, `gamificacion.py`, `tutor.py` |
| `analitica` | Consultas agregadas, estadística, PDF, Excel, CSV, SPSS | `consultas.py`, `estadistica.py`, `ficha.py`, `pdf.py` |
| `nucleo` | Permisos, parámetros, auditoría, errores | `permisos.py`, `parametros.py` |

En el frontend: `paginas/` por rol, `laboratorio/` con los simuladores, `visuales/` que dibuja en SVG las figuras JSON de preguntas y lecciones, `comun/` con sesión, tiempo activo y gráficos, y `components/ui/` con shadcn/ui. Cada página se descarga cuando se abre; Three.js solo al entrar a un simulador 3D.

## Despliegue

```mermaid
flowchart LR
    U[Navegador] -->|HTTPS| P[Proxy con certificado<br>solo en producción]
    P --> N[web: Nginx]
    N -->|/api| G[backend: Gunicorn]
    N -->|/assets, /| F[Archivos de React]
    G --> PG[(PostgreSQL)]
    G -->|X-Accel-Redirect| N
    N --> AR[[archivos protegidos]]
```

Los materiales subidos nunca tienen una URL pública: Django comprueba el permiso y Nginx entrega el archivo.

## Secuencia: responder una práctica

```mermaid
sequenceDiagram
    actor E as Estudiante
    participant W as React
    participant A as API
    participant M as Motor
    participant B as PostgreSQL
    E->>W: Escribe su respuesta
    W->>A: POST /mi/ejercicios/{id}/responder
    A->>B: Bloquea el ejercicio y lo califica
    A->>M: Recalcula el dominio con las evidencias recientes
    A->>B: Guarda intento, error, dominio y puntos
    A-->>W: Correcta o no, pista u orientación
    Note over A,W: La solución se envía solo al cerrar el ejercicio
    W-->>E: Retroalimentación inmediata
    opt Último ejercicio
        A->>M: decidir(porcentaje, desaprobadas seguidas)
        M-->>A: Acción + mensaje + motivo
        A->>B: Guarda recomendación, ruta, repaso y alertas
    end
```

## Secuencia: rendir una evaluación

```mermaid
sequenceDiagram
    actor E as Estudiante
    participant W as React
    participant A as API
    E->>W: Iniciar
    W->>A: POST /mi/evaluaciones/{id}/iniciar
    A-->>W: Preguntas sin respuestas ni procedimiento
    loop Cada respuesta
        W->>A: POST /mi/intentos/{id}/responder
        A-->>W: Guardado
    end
    Note over W,A: Si se cierra el navegador, se retoma donde quedó
    E->>W: Entregar, o termina el tiempo
    W->>A: POST /mi/intentos/{id}/entregar
    A->>A: Califica en el servidor
    A-->>W: Nota y resultado por competencia
```

## Seguridad

| Riesgo | Medida |
|---|---|
| Robo de sesión | Cookie `HttpOnly` y `SameSite=Lax`, `Secure` con HTTPS; caduca por inactividad |
| CSRF | Token obligatorio en toda escritura, también en el ingreso |
| Fuerza bruta | 5 fallos por usuario o 60 por IP bloquean 15 minutos; el límite por IP es alto porque un aula comparte una sola |
| Acceso indebido | Permiso por rol en cada vista y alcance de datos en `nucleo/permisos.py`; un recurso ajeno responde 404 |
| XSS | React escapa el texto; el contenido admite solo negrita, listas y KaTeX; CSP sin scripts externos |
| Inyección SQL | Solo ORM con parámetros |
| Archivos maliciosos | Tipo comprobado por contenido, tamaño máximo, nombre aleatorio y descarga con permiso |
| Copiar el examen | El navegador nunca recibe respuestas ni procedimientos antes de entregar |
| Contraseñas | Cifradas por Django; claves temporales de un solo uso con cambio obligatorio |
| Datos de menores | Sin DNI; el WhatsApp del apoderado solo lo ven el estudiante y su personal, y no se exporta; exportación de investigación con códigos aleatorios; anonimización; retención configurable |
| Trazabilidad | Auditoría de acciones, sin guardar contraseñas |

La recuperación de acceso no usa correo, porque muchos estudiantes no tienen uno: la solicitud llega al docente o administrador, que entrega una clave temporal. La pantalla responde igual exista o no el usuario.

## Decisiones y sus límites

| Decisión | Motivo | Límite |
|---|---|---|
| Sesión con cookie en vez de JWT | Mismo origen; se revoca en el servidor | Una aplicación móvil nativa necesitaría tokens |
| Versiones inmutables de preguntas | Editar no cambia notas anteriores | La base crece con cada edición |
| Figuras como JSON | Sin imágenes; accesibles y nítidas | No se pueden subir imágenes propias a una pregunta |
| Alertas por tiempo en una tarea diaria | No hace falta un servicio de colas | `entrypoint.sh` repite `generar_alertas` cada 6 horas |
| Límite de intentos en PostgreSQL | No hace falta Redis | Suficiente para una institución |
