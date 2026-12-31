# MathPro: contexto del proyecto

Plataforma web de aprendizaje adaptativo de Matemática para secundaria (Perú), hecha para una tesis. Diagnostica 4 competencias y 20 desempeños, arma una ruta, enseña, practica y compara pretest con postest. Todo el código, la interfaz y la documentación están **en español**.

## Cómo usar y mantener este archivo

- **Al empezar**: confía en este mapa y no vuelvas a explorar todo el proyecto. Abre solo los archivos que toque la tarea. Si hace falta detalle, lee el documento de `docs/` indicado abajo, no todos.
- **Al terminar cada cambio**, antes de responder: si algo de aquí dejó de ser cierto (módulo, ruta, modelo, regla, comando, convención, límite), corrígelo en este archivo dentro del mismo cambio. Actualiza también el documento de `docs/` que corresponda y, si cambia el estado, `PROGRESO.md`.
- **Si hubo cambios fuera de Claude**: `git diff --stat $(git log -1 --format=%h -- CLAUDE.md)` muestra lo que cambió desde la última actualización; revisa solo eso.
- Mantenlo corto (menos de 200 líneas): se carga en cada sesión. Corrige o reemplaza líneas; no agregues un historial (para eso está git) ni copies código.

## Tecnologías

- **Backend**: Python 3.12, Django 5.2, DRF, PostgreSQL 17, drf-spectacular, openpyxl, reportlab, anthropic (opcional).
- **Frontend**: React 19, TypeScript, Vite 7, Tailwind 4, shadcn/ui (Radix), TanStack Query, React Router 7, Recharts, Three.js, KaTeX, motion, sonner.
- **Despliegue**: Docker Compose con `web` (Nginx, 8080), `backend` (Gunicorn; su `entrypoint.sh` repite `generar_alertas` cada 6 h), `db` (5433 en el equipo) y `respaldos` (uno diario en `RESPALDOS_DIR`, borra los `auto-*` de más de 30 días). Una copia de prueba (`docker compose -p otra`) necesita su propio `RESPALDOS_DIR`.
- **Pruebas**: Pytest, Vitest, Playwright con axe.

## Comandos (PowerShell, desde la raíz)

```powershell
docker compose up -d --build      # todo en http://localhost:8080; el código va en la imagen: reconstruir tras cambiarlo
docker compose up -d db           # solo la base, para desarrollar o probar
cd backend;  .venv\Scripts\python manage.py runserver       # :8000
cd frontend; npm run dev                                     # :5173, reenvía /api a :8000
cd backend;  .venv\Scripts\python -m pytest                  # necesita la base; -k C1 filtra por competencia
cd frontend; npm test; npm run lint; npm run build
cd tests\e2e; npx playwright test                            # usa la app en :8080 y deja datos «e2e»
cd backend;  .venv\Scripts\python ..\scripts\documentar_bd.py  # tras cambiar un modelo (y makemigrations)
```

Comandos propios de `manage.py`: `sembrar_contenido`, `cargar_demo`, `generar_alertas` (se repite sola), `depurar_datos` (mensual, hay que programarla).
Cuentas de demostración: `admin.demo`, `docente.demo`, `docente2.demo`, `estudiante.demo`, `estudiante.nuevo`, `demo02`…`demo29`; la clave es `DEMO_CLAVE` de `.env`.

## Backend (`backend/`)

Patrón: `models.py` → `servicios.py` (lógica) → `vistas.py` (HTTP) → rutas, todas en `config/urls.py` (prefijo `/api`, sin barra final).

| Módulo | Qué contiene |
|---|---|
| `config/` | `settings.py` (lee `../.env`), `urls.py` |
| `nucleo/` | `permisos.py` (`EsAdmin`, `EsDocente`, `EsEstudiante`, `EsPersonal`, `estudiantes_visibles`, `secciones_visibles`, `de_institucion`), `parametros.py` (parámetros editables: `parametro()`, `todos()`), `api.py` (`@endpoint`), `errores.py` (`Conflicto` = 409), `auditoria.py` (`auditar`, `AuditoriaMixin`), `excel.py`, `paginacion.py` |
| `cuentas/` | Institución, periodo, grado, sección, usuario, estudiante, matrícula. `servicios.py` (claves temporales, matrícula, límite de intentos), `importacion.py` (Excel) |
| `contenidos/` | `catalogo.py` (4 competencias y 20 desempeños, redacción oficial intocable), `generadores/cN.py` (plantillas de preguntas; marco en `base.py`), `lecciones/cN.py` (cómo escribir los ejemplos resueltos: `docs/guia-contenidos.md`), `servicios.py` (`crear_version`, `publica`, `solucion`, `calificar`), `numeros.py` (leer y formatear números), `pasos.py` (procedimiento → casillas), `reflexion.py` (error exacto y «¿Qué crees que hiciste?», con `hizo` de las plantillas; solo C1.1), `serializadores.py`, `generar.py` (preguntas para el docente: plantillas, IA, `variante` de otra y `desde_foto`) |
| `evaluaciones/` | Evaluación, versión, aplicación por sección, intento, respuesta. `servicios.py`: `situacion`, `iniciar`, `guardar_respuesta`, `entregar`, `comparar` |
| `aprendizaje/` | `motor.py` (reglas puras, sin base), `servicios.py` (ruta, prácticas, dominio, errores, repasos, lecciones, avance), `seleccion.py` (elige ejercicios o genera variantes), `alertas.py`, `gamificacion.py`, `juego.py` (Crucinúmeros: camino, pistas, estrellas) + `crucigrama.py` (tableros, puro), `tutor.py` (chat por reglas o IA; `revisar_foto`) + `proveedores.py`, `tiempo.py`, `vistas_estudiante.py`, `vistas_tutor.py` |
| `clases/` | Clase en vivo: `ClaseVivo` → `EquipoClase` → `EjercicioEquipo` → `IntentoEquipo`, y `ParticipanteClase` (asistencia, nota, práctica y salida). Todo en `servicios.py`; lo individual reutiliza `Practica` (tipos `clase` y `salida`) |
| `analitica/` | Sin modelos ni entrada en `INSTALLED_APPS`. `consultas.py` (`Filtros`, panel), `ficha.py`, `asistente.py` (textos de la IA para el docente), `estadistica.py`, `exportaciones.py` (CSV, SPSS, Excel anónimos), `pdf.py`, `vistas.py` (todo lo del personal: panel, fichas, alertas, asignaciones, reportes, parámetros, auditoría) |
| `pruebas/` | `conftest.py`: fixtures `colegio`, `otro`, `api(usuario)`; ayudas `rendir()` y `practicar()` |

### Rutas de la API

- `/auth/*`: sesión, clave y preferencias.
- `/mi/*`: estudiante; siempre sobre quien inició sesión.
- El resto es del personal: `/panel`, `/estudiantes/{id}/…`, `/preguntas`, `/evaluaciones`, `/aplicaciones`, `/investigacion`, `/reportes`, `/usuarios`, `/parametros`, etc. Lista completa en `docs/api.md`.

### Modelos principales

- `Usuario.rol`: administrador, docente o estudiante. `Usuario` 1–1 `Estudiante` → `Matricula` (una sola activa) → `Seccion` (grado + periodo, varios docentes).
- `Competencia` → `Desempeno` → `Unidad` → `Leccion` (principal y alternativa) → `EjemploResuelto`.
- `Pregunta` → `VersionPregunta` (inmutable) → `Alternativa`. Bancos: práctica, pretest, postest, retención, evaluación del docente.
- `Evaluacion` → `VersionEvaluacion` → `PreguntaEvaluacion`; `AplicacionEvaluacion` (por sección) → `IntentoEvaluacion` → `RespuestaEvaluacion`.
- Por estudiante: `DominioDesempeno`, `PasoRuta`, `Recomendacion`, `Practica` → `EjercicioPractica` → `IntentoPractica`, `ErrorAprendizaje` → `RepasoProgramado`, `ProgresoLeccion`, `Alerta`, `Asignacion`, `MovimientoXP`, `Logro`, `SesionAprendizaje`, `MensajeTutor`, `NivelJuego` (`tablero` guarda la solución).

## Frontend (`frontend/src/`, alias `@/`)

- `App.tsx`: proveedores y elección del espacio según el rol. Las rutas y el menú están en `paginas/estudiante/Espacio.tsx` y `paginas/docente/Espacio.tsx` (este también sirve al administrador, con `paginas/admin/`). `Bienvenida.tsx` se muestra una vez por equipo a quien tiene pendiente el diagnóstico.
- `lib/`: `api.ts` (`api.get/post/…`, `ErrorApi`, `descargar`, `consulta`), `datos.ts` (`useDatos(url)`: la clave de caché es la URL; `useAccion` con `refresca: ['/prefijo']`), `formato.ts`, `tipos.ts` (estudiante y comunes), `tiposPersonal.ts`.
- `comun/`: reutilizar antes de crear. `bloques.tsx` (`Encabezado`, `Portada`, `Panel`, `Indicador`, `Barra`, `Campo`, `Selector`, `useConfirmar`), `Editor.tsx` (`Editor`, formulario en ventana, con `mitad` para que dos campos cortos compartan fila; `Ventana`, cuyo pie es un `DialogFooter`), `estados.tsx` (`Cargando`, `ErrorCarga`, `Vacio`, `Datos`, `FalloGeneral`), `Texto.tsx` (negrita, listas, KaTeX), `Respuesta.tsx`, `Solucion.tsx`, `Tutor.tsx`, `RevisarFoto.tsx`, `graficos.tsx`, `evolucion.tsx`, `competencias.tsx` (nombres y frases sencillas en `TEMAS`), `sesion.tsx`, `tiempo.tsx`, `Marco.tsx` (menú, pestañas del teléfono y «Más»; `saludo` = cabecera del Inicio; `solo` = sin menú, para resolver una práctica), `Tejido.tsx` + `telares.ts` (`Banda` de la ruta y `Tejido` por competencia; `tela()` para franjas), `Instalar.tsx` (botón de «Más»; datos en `public/manifest.json`, sin service worker: no funciona sin internet), `Semana.tsx` (días de estudio), `Plano.tsx` (gráfico interactivo del ingreso, `completo` o `compacto`; colores `--g-*` en `index.css`), `Avatar.tsx` + `avatarPiezas.tsx` (seis partes; piezas y niveles en `AVATAR` de `gamificacion.py`, y cada clave nueva necesita su dibujo), `HojaClaves.tsx` (claves de la importación, para imprimir y recortar; `Hoja` = lo único que sale al imprimir), `DibujoTema.tsx` (un dibujo por cada uno de los 20 temas), `celebrar.tsx` (`celebrar()` y la ventana de insignia nueva).
- `paginas/estudiante/Juego.tsx` es Crucinúmeros (reglas puras en `crucigrama.ts`; lo puesto a medias queda en `localStorage`). `Manto.tsx` es su camino de niveles: una fila por tema, en el orden de la ruta. `telas.ts` tiene los motivos y los colores, que no cambian con el tema claro u oscuro.
- `Clase.tsx` del estudiante (`useClase` en `claseVivo.ts` consulta cada 5 s) también pone el aviso y la pantalla de pausa en todo el espacio. Del docente: `Clases.tsx` (preparar; `equipos.ts` los mezcla) y `ClaseVivo.tsx` (seguimiento, y `ErroresDeHoy` para proyectar, sin nombres). `comun/Reflexion.tsx` lo usan práctica y equipos.
- `/ruta`, `/competencias` y `/progreso` del estudiante comparten una entrada del menú (`PestanasRuta.tsx`; `incluye` en `Enlace`). «No lo olvides» del Inicio avisa de lo que vence (`vence()` de `formato.ts`).
- `paginas/docente/Guia.tsx` acompaña solo al docente, sin IA: recorrido del primer ingreso (`comun/Recorrido.tsx`, que también usa el Inicio del estudiante tras el diagnóstico; se recuerda en `localStorage`), botón «Guía» y notas al pasar el cursor. Los textos están en `notas.ts`, **por el texto visible del control**: si cambias un rótulo, cambia su nota (`notas.test.ts` lo avisa).
- `paginas/estudiante/Rendir.tsx` dibuja el examen en curso a pantalla completa; su resultado va dentro del `Marco` (`enMarco`). `/rendir/:id/respuestas` (`Respuestas.tsx`) explica cada pregunta, solo en evaluaciones del docente. El tutor de un ejercicio queda al lado, sin bloquear, desde 1280 px.
- `paginas/docente/comunes.tsx`: filtros (`FiltroSeccion`, `FiltroCompetencia`, `BarraFiltros`…), paginador, tabla, etiquetas, `Prioridad` y listas del personal. `AccionAlerta` (`Alertas.tsx`) la comparten Alertas y Ficha. «Qué hacer hoy» del Panel sale de `tareas_de_hoy` (`consultas.py`). `Altas.tsx`: registrar e importar estudiantes (docente y administrador). `ComoResuelve.tsx` es la pestaña de la ficha con pasos, respuestas y revisión de la foto (`EjercicioPractica.pasos` guarda lo que escribió; los registros anteriores solo tienen los intentos). `ConIA.tsx` tiene los botones de IA del docente (`ResumenIA`, `MensajeIA`, `ClaseIA`), ocultos sin `tutor_ia`. `CrearEvaluacion.tsx` arma un examen en tres pasos (`/evaluaciones/crear`; a mano, en `/evaluaciones/nueva`, `Instrumento.tsx`). `InformeFamilia.tsx`: hoja para el apoderado (`para_familia` en `ficha.py`, sin datos internos) y su mensaje, sin IA. `Grupos.tsx` arma los grupos de apoyo con los datos de `/panel`. El mapa de dominio del panel usa los colores `--nivel-2…4` y los umbrales que envía la API.
- `visuales/`: dibuja en SVG el JSON `visual` de preguntas y lecciones (`Visual.tsx` elige según `tipo`).
- `explicaciones/`: el paso «La idea» de las 40 lecciones, en escenas que se mueven. `c1.tsx`…`c4.tsx` tienen el contenido (`C1.1` principal, `C1.1b` alternativa), `Explicacion.tsx` es el reproductor, `dibujos.tsx` las piezas 2D y `Mundo.tsx` los cuerpos 3D. **Está en el código, no en la base**: si cambia `explicacion` de una lección, revisa también su escena.
- `laboratorio/`: 20 simuladores, uno por desempeño. `catalogo.ts` los lista, `cN*.tsx` los define con `simulador({...})` y 3 retos, `MarcoSimulador.tsx` los ejecuta. `controles.tsx`: `Mesa` pone el dibujo y su `Titular` en la franja y los controles al lado; `Lecturas`/`Lectura` son los datos calculados. Las respuestas escritas se leen con `c1-campo.tsx`.
- `components/ui/`: shadcn. Colores y temas en `index.css` (`--c1`…`--c4`, `exito`, `aviso`, `peligro`, `maiz`, `petroleo`, `cochinilla`, `portada`).
- **Estilo**: fuente Archivo (títulos anchos), esquinas rectas y sin sombras (`--radius: 0`; círculos solo con significado propio, como bolas y monedas), enlaces siempre subrayados. Botones y campos miden `--control` (44 px; 48 px para el estudiante, según `data-rol` del marco). Una franja de borde a borde usa la utilidad `sangre`, que compensa `--margen`. El foco visible es una regla global de `index.css`: no poner `outline-none` en controles. Sobre un color de competencia o serie, el texto es `text-card`, no blanco. En el celular del personal, `Panel` va de borde a borde (`enmarcado` lo evita) y `Tabla` se vuelve fichas (`fija` lo evita). Los PDF y Excel repiten la paleta en `analitica/pdf.py` (con la fuente de `analitica/fuentes/`) y `nucleo/excel.py`.

## Reglas de negocio

Los números son valores iniciales, editables en Parámetros. Detalle en `docs/algoritmo-adaptativo.md`.

- **Pretest**: las mismas 40 preguntas para todos, 2 por desempeño, con preguntas y alternativas en distinto orden por estudiante (`orden_aleatorio`); al entregarlo se crea la ruta, de menor a mayor porcentaje. Es obligatorio antes de estudiar, y durante un examen no hay lecciones, prácticas ni tutor (`estudiante_habilitado`).
- **Escala de 0 a 20**: todo lo que se ve (dominio, aciertos, exámenes, PDF, Excel) es nota de 0 a 20: `nota()` en `formato.ts`, `sobre_20()` en `numeros.py`. Por dentro, el motor, la API y los Parámetros siguen de 0 a 100. En % quedan solo el avance y las actividades hechas, y la exportación de investigación.
- **Clase en vivo**: una abierta por sección. La individual y la pregunta de salida cuentan para el dominio; la de equipos no: da la misma nota a los presentes, que el docente corrige por persona. Faltar es quedar sin nota. En pausa, el servidor rechaza respuestas (409).
- **Práctica independiente** (10 ejercicios), según aciertos a la primera: 0–49 % refuerzo, 50–79 % otra práctica, 80–99 % avanza, 100 % reto. Tres desaprobadas seguidas: lección alternativa y alerta. Nunca se bloquea.
- **Tipos**: guiada (3, no cuenta para el dominio), independiente, corta (5, un intento y sin pistas), repaso, reto (5 avanzados), recuperación. Solo independiente, recuperación, corta y clase generan decisión del motor.
- **Niveles**: inicial < 50, en proceso < 70, logrado < 85, destacado. Con menos de 5 respuestas es preliminar.
- **Avance de un tema** = 30 % lección + 70 % dominio respecto de Logrado.
- **Errores**: repasos a 1, 3, 7, 14 y 30 días con un ejercicio equivalente; se superan con 2 aciertos en días distintos.
- **Postest** exige pretest; **retención**, 15 días después del postest. Cuenta el primer intento. Nota de 0 a 20.
- **Foto del procedimiento**: solo con IA configurada (`usuario.tutor_ia`); marca sobre la foto lo correcto y el error, sin dar el resultado si el ejercicio está abierto. La foto no se guarda (se dibuja desde el archivo local); la respuesta queda en `MensajeTutor` con su `ejercicio`, y el docente la lee en «Cómo resuelve» de la ficha. El chat con el tutor no tiene `ejercicio` y es privado. No afecta dominio ni XP.
- **Límite diario de IA por estudiante**: 10 respuestas del tutor y 3 fotos (Parámetros); al agotarse, el chat sigue por reglas y la foto responde 409. Generar preguntas no tiene límite diario.
- **IA de respaldo** (`TUTOR_RESPALDO_*`, Groq por defecto): `proveedores.consultar` la usa sola si el proveedor principal falla o agota su cupo, con otro modelo para las fotos. Un JSON mal formado no la activa. Probada con la cuenta gratuita: textos y foto del procedimiento bien; «Desde una foto» no cabe en su límite.
- **Proponer un examen** (`servicios.proponer`): reparte por igual entre los temas, primero las aprobadas, sin repetir plantilla mientras alcance y nunca las observadas ni las de exámenes oficiales. Avisa cuáles no revisó un docente, pero no las bloquea.
- **Generar preguntas** (banco, personal): van a «Evaluaciones del docente» y quedan pendientes, nunca aprobadas solas. Con IA (`usuario.tutor_ia`) una segunda consulta las resuelve sin ver la solución y se descarta lo que no coincide o cuya respuesta no sale en su procedimiento. Igual para «Cambiar con IA» (crea otra pregunta, no edita) y «Desde una foto» (hasta 5; la foto no se guarda).
- **Asistente del docente** (solo con IA): resumen del estudiante, errores de la semana del salón, mensaje al apoderado y clase de refuerzo. No se guardan ni se envían; los nombres se ponen en el servidor sobre `[ESTUDIANTE]` y `[DOCENTE]`. Los ejercicios de la clase salen de las plantillas, no de la IA. Sin límite diario.
- **Alta de estudiantes**: también el docente, solo en sus secciones; el servidor ignora cualquier otro dato que envíe (rol, institución, usuario).
- **Código del estudiante** (`username`): automático al crear o importar, año en curso y 4 cifras (`20260001`, `siguiente_codigo`). La API y una columna `codigo` del Excel admiten uno propio. Sin código, la importación rechaza a quien ya tiene su nombre en la sección, para no duplicar.
- **WhatsApp del apoderado** (`Estudiante.whatsapp_apoderado`, 9 dígitos): el estudiante lo registra una vez; el personal lo cambia o lo borra, y borrarlo permite registrarlo de nuevo. Sale en las alertas `inactividad`, que cubren no ingresar (`referencia` «ingreso») y no practicar («practica»). No va en exportaciones ni en la auditoría.
- **Crucinúmeros** (`/juego`): 77 niveles (3 de arranque, 3 por tema en el orden de la ruta, repaso cada 5) y luego mixtos. Un tema empezado conserva su lugar aunque cambie la ruta. Las preguntas salen de las plantillas numéricas que no son de examen; todo tablero se resuelve sin adivinar y se acepta cualquier solución válida. 3 estrellas sin pistas ni errores. No toca dominio, notas ni la alerta de no practicar; sí cuenta como día de estudio.
- **XP**: una vez por `clave`, máximo 250 al día entre prácticas y juego; no afecta notas. Sin clasificaciones entre estudiantes.

## Reglas que no se deben romper

1. El navegador nunca recibe soluciones antes de cerrar el ejercicio o entregar: usar `publica()`; `solucion()` solo después. Las soluciones de los exámenes oficiales solo las ve el personal.
2. Toda consulta de estudiantes del personal pasa por `estudiantes_visibles` / `secciones_visibles`. Un recurso ajeno responde 404.
3. Editar una pregunta crea otra versión (`crear_version`); no se modifica una `VersionPregunta`.
4. `motor.py` se mantiene puro y cada decisión guarda su motivo.
5. Un dato ausente se muestra vacío, nunca como cero.
6. La exportación de investigación y el tutor con IA no envían datos personales.
7. Las plantillas verifican la respuesta por un camino distinto al del cálculo (`docs/guia-contenidos.md`).
8. Accesibilidad WCAG AA: el color nunca va solo, todo se usa con teclado y en claro y oscuro.

## Convenciones

- Nombres en español; comentarios solo para explicar el porqué. Atajos con límite conocido: `shortcut:`.
- Errores: `ValidationError` (400) o `Conflicto` (409), con mensajes amables y tuteo.
- Al estudiante se le dice «tema» y «avance»; al docente, «desempeño» y «dominio».
- Números: punto decimal, espacio para millares, `S/ 12.50`. `$…$` es KaTeX, nunca dinero.
- Sin dependencias nuevas si la biblioteca estándar o algo ya instalado lo resuelve.

## Trampas conocidas

- `sembrar_contenido` no actualiza lo ya sembrado: cambiar lecciones o plantillas no altera una base existente. Para llevar textos nuevos sin perder datos, una migración que respete lo editado o revisado, como `contenidos/migrations/0003_ejemplos_explicados.py` (`docker compose down -v` **borra todos los datos**).
- `evaluaciones` y `aprendizaje` se necesitan mutuamente: `evaluaciones/servicios.py` importa `aprendizaje` dentro de las funciones para evitar el ciclo.
- `TEMAS` (frontend) repite `nombre_corto` del catálogo; una prueba del backend comprueba que coincidan.
- Las pruebas apagan la IA (`sin_ia_real` en `conftest.py`) aunque `.env` tenga una clave; para simularla, la fixture `ia` de `test_permisos.py`.
- Pytest usa `--reuse-db`: tras cambiar modelos o contenido, ejecutar una vez con `--create-db`.
- Los números que llegan por la URL se validan con `isdecimal()`: `isdigit()` acepta «²» y `int()` falla.
- `POSTGRES_PASSWORD` solo se aplica al crear la base.
- Correr la suite e2e completa contra Vite (:5173) lo tumba a veces, y entonces fallan todas a la vez: usar las imágenes de Docker (:8080).

## Estado y pendientes

Las 15 fases del plan están completas, más la práctica guiada paso a paso. Resultados de pruebas y lista completa de límites en `PROGRESO.md`. Pendiente:

- Validación pedagógica por docentes (preguntas, lecciones, pretest y postest).
- Rediseño «Telar»: aplicado a todas las pantallas existentes. Las pantallas del diseño que aún no existen (mantos y ejercicios táctiles) y lo demás por hacer están en «Pendiente» de `PROGRESO.md`.
- C2.3 y C4.3 no tienen ejercicios por pasos.
- Mostrar al docente las explicaciones interactivas (en su vista de la lección solo ve la escrita).
- IA real: solo una prueba corta con Gemini (`gemini-3.5-flash-lite`, 2026-12-30): tutor y foto bien; 2 de 8 preguntas generadas tenían errores (antes de comprobar que la respuesta salga del procedimiento). El asistente del docente, las variantes y la foto se probaron el 2026-12-31. Con Claude, sin probar. Las condiciones de Gemini no permiten apps para menores de 18: no sirve para estudiantes reales. Sin probar en dispositivos físicos. La carga se probó solo en simulación local (30 estudiantes en examen; `docs/despliegue.md`).

## Documentos por tema

| Si la tarea es sobre… | Lee |
|---|---|
| Arquitectura, seguridad, decisiones | `docs/arquitectura.md` |
| Motor, dominio, alertas | `docs/algoritmo-adaptativo.md` |
| Preguntas, lecciones, figuras `visual` | `docs/guia-contenidos.md` |
| Endpoints | `docs/api.md` |
| Campos de tablas (generados, no editar a mano) | `docs/diccionario-datos.md`, `docs/diagrama-er.md` |
| Variables de entorno, instalación, producción | `docs/configuracion.md`, `docs/instalacion-windows.md`, `docs/despliegue.md` |
| Pruebas | `docs/plan-pruebas.md` |
| Requisitos de la tesis | `docs/requisitos.md`, `docs/casos-de-uso.md`, `docs/trazabilidad.md` |
| Uso por rol | `docs/manual-*.md` |
