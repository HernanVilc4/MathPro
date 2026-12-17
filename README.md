# MATHPRO

Sistema inteligente de aprendizaje adaptativo y seguimiento de competencias matemáticas para secundaria. Diagnostica a cada estudiante en 4 competencias y 20 desempeños, arma una ruta propia, enseña con lecciones, prácticas y simuladores, acompaña sus errores y mide el avance entre un examen inicial y uno final.

Funciona sin conexión a servicios externos: el motor adaptativo, la calificación y el tutor básico no usan inteligencia artificial ni servicios de pago.

## Empezar

Requisito: [Docker Desktop](https://www.docker.com/products/docker-desktop/) abierto. Desde esta carpeta, en PowerShell:

```powershell
Copy-Item .env.example .env      # solo la primera vez; luego cambia las claves marcadas
docker compose up --build -d
```

La primera vez tarda unos minutos en construir las imágenes y alrededor de dos más en crear la base, los 420 ejercicios y la demostración. Cuando `docker compose ps` muestre los tres servicios como `healthy` o `running`, abre **http://localhost:8080**.

Para detenerlo: `docker compose down` (conserva los datos). Guía completa: [instalación en Windows](docs/instalacion-windows.md).

## Cuentas de demostración

Datos ficticios. Solo se crean con `ENTORNO=desarrollo` y `CARGAR_DEMO=1`. La contraseña de todas es el valor de `DEMO_CLAVE` en `.env` (en el ejemplo, `MathPro-Demo-2026`).

| Usuario | Rol | Para ver |
|---|---|---|
| `admin.demo` | Administrador | Usuarios, secciones, parámetros, auditoría |
| `docente.demo` | Docente | Dos secciones con avances, alertas y resultados |
| `docente2.demo` | Docente | Otra sección: comprueba que cada docente ve solo las suyas |
| `estudiante.demo` | Estudiante | Historial completo: ruta, errores, logros y comparación |
| `estudiante.nuevo` | Estudiante | Primer ingreso: empieza por el examen diagnóstico |
| `demo02` … `demo29` | Estudiante | Distintos niveles de avance |

## Qué incluye

- **Estudiante**: diagnóstico de 40 preguntas con autoguardado, ruta personalizada, 20 unidades, prácticas en tres dificultades con pistas, 20 simuladores, repaso espaciado de errores, logros sin clasificaciones públicas, tutor y comparación antes/después.
- **Docente**: panel de la sección, matriz de los 20 desempeños, ficha y PDF por estudiante, alertas, actividades, evaluaciones propias, banco de preguntas con revisión pedagógica, materiales y análisis estadístico con exportación anónima.
- **Administrador**: instituciones, grados, secciones, usuarios, importación desde Excel, parámetros del motor, retención de datos y auditoría.

## Estructura

| Carpeta | Contenido |
|---|---|
| `frontend/` | React, TypeScript y Vite. Nginx sirve la versión final. |
| `backend/` | Django y Django REST Framework, por módulos. Pruebas en `backend/pruebas/`. |
| `database/respaldos/` | Destino de los respaldos (no se versiona). |
| `scripts/` | Respaldo, restauración y generación de la documentación de la base. |
| `tests/e2e/` | Pruebas de extremo a extremo con Playwright. |
| `docs/` | Manuales y documentación técnica. |

## Documentación

| Para usar | Para instalar y operar | Para desarrollar y para la tesis |
|---|---|---|
| [Manual del estudiante](docs/manual-estudiante.md) | [Instalación en Windows](docs/instalacion-windows.md) | [Arquitectura y componentes](docs/arquitectura.md) |
| [Manual del docente](docs/manual-docente.md) | [Docker](docs/docker.md) | [Requisitos e historias de usuario](docs/requisitos.md) |
| [Manual del administrador](docs/manual-administrador.md) | [PostgreSQL y variables de entorno](docs/configuracion.md) | [Casos de uso](docs/casos-de-uso.md) |
| [Aclaraciones pedagógicas pendientes](docs/aclaraciones-pedagogicas.md) | [Despliegue](docs/despliegue.md) | [Algoritmo adaptativo](docs/algoritmo-adaptativo.md) |
| | [Mantenimiento y respaldos](docs/mantenimiento.md) | [API](docs/api.md) |
| | | [Diagrama entidad-relación](docs/diagrama-er.md) · [Diccionario de datos](docs/diccionario-datos.md) |
| | | [Plan de pruebas](docs/plan-pruebas.md) · [Matriz de trazabilidad](docs/trazabilidad.md) |
| | | [Guía para crear contenidos](docs/guia-contenidos.md) |

Estado del desarrollo: [PLAN_DESARROLLO.md](PLAN_DESARROLLO.md) y [PROGRESO.md](PROGRESO.md).

## Antes de usarlo con estudiantes reales

1. Las preguntas se generaron con plantillas verificadas matemáticamente, pero **no son un instrumento validado**. Un docente debe revisarlas y aprobarlas en el banco, y un estudio de tesis necesita además juicio de expertos y prueba piloto.
2. Reúne las autorizaciones de la institución y de las familias. El sistema registra si existe la autorización familiar y puede exigirla para ingresar.
3. Sigue la [guía de despliegue](docs/despliegue.md): `ENTORNO=produccion`, claves propias, HTTPS y respaldos programados.
