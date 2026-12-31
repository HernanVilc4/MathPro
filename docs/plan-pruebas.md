# Plan de pruebas

## Niveles

| Nivel | Herramienta | Qué comprueba | Dónde |
|---|---|---|---|
| Unitario | Pytest, Vitest | Reglas del motor, números, estadística, figuras, cálculos de los simuladores | `backend/pruebas/`, `frontend/src/**/*.test.ts` |
| Integración | Pytest con PostgreSQL | API completa: permisos, evaluaciones, prácticas, alertas, reportes, importación | `backend/pruebas/` |
| Contenido | Pytest | Cada plantilla con muchas semillas: respuesta comprobada por otro camino, alternativas distintas, figura válida | `test_contenido.py` |
| Extremo a extremo | Playwright | Recorridos reales en navegador, escritorio y teléfono | `tests/e2e/` |
| Accesibilidad | axe en Playwright | WCAG 2 A y AA en los tres roles, claro y oscuro | `interfaz.spec.ts` |
| Estático | TypeScript, ESLint | Tipos y errores comunes | `frontend/` |

## Cómo ejecutarlas

```powershell
docker compose up -d                                   # la base es necesaria

cd backend;  .venv\Scripts\python -m pytest
cd ..\frontend; npm test; npm run lint; npm run build
cd ..\tests\e2e; npm ci; npx playwright install chromium; npx playwright test
```

Las pruebas del backend crean y eliminan su propia base. **Las de extremo a extremo usan la instalación en http://localhost:8080 y dejan registros con el prefijo `e2e`**: ejecútalas solo sobre la demostración y [recréala](docker.md#recrear-la-demostración) después. Aceptan `MATHPRO_URL` y `DEMO_CLAVE`.

## Casos críticos

| Caso | Resultado esperado | Prueba |
|---|---|---|
| Aciertos 0–4, 5–7, 8–9 y 10 de 10 | Refuerzo, práctica, avance y reto | `test_regla_de_diez_ejercicios` |
| Tercera práctica desaprobada | Estrategia alternativa y alerta, sin bloqueo | `test_tres_desaprobadas_*` |
| Pedir pista | No reduce el valor del acierto | `test_resultados_separados_y_pistas_sin_castigo` |
| Examen en curso | El navegador no recibe soluciones | `test_el_navegador_nunca_recibe_soluciones` |
| Se acaba el tiempo | Se entrega lo guardado | `test_el_tiempo_vencido_entrega_lo_guardado` |
| Editar una pregunta ya usada | Las notas no cambian | `test_editar_una_pregunta_no_cambia_examenes_rendidos` |
| Estudiante pide datos de otro | 404 | `test_un_estudiante_no_ve_datos_de_otro` |
| Cada ruta sin sesión | 401 | `test_todas_las_rutas_exigen_sesion` |
| Estadística | Coincide con valores calculados aparte | `test_descriptivos_con_valores_conocidos` |
| Sin postest | Se informa incompleto, nunca cero | `test_investigacion_separa_completos_e_incompletos` |
| Exportación | Sin nombre, usuario ni correo | `test_exportacion_anonima` |
| IA del docente | Sin nombres enviados, solo sus estudiantes, preguntas siempre pendientes | `test_asistente_del_docente_no_envia_nombres`, `test_variante_y_foto_*`, `asistente.spec.ts` |
| Falla la IA | Responde el tutor por reglas, sin datos personales enviados | `test_tutor_con_ia_no_envia_datos_personales_y_se_recupera_de_fallas` |
| Foto del procedimiento | Sin solución antes de cerrar, sin metadatos, solo ejercicios propios | `test_foto_del_procedimiento` |
| Práctica guiada paso a paso | El navegador solo ve hasta el paso que toca; tras dos fallos se muestra el valor | `test_practica_guiada_por_pasos` |
| Clase en vivo | Nota de equipo que no toca el dominio, falta sin nota, pausa, dos celulares a la vez, errores sin nombres | `test_clases.py`, `clase.spec.ts` |
| Recargar durante el examen | Continúa con lo respondido | `estudiante.spec.ts` |

## Comprobaciones manuales realizadas

- Respaldo y restauración en PowerShell y en `sh`, con datos alterados a propósito y con un respaldo dañado, que se rechaza sin borrar nada.
- Arranque en modo producción desde cero: sin cuentas de demostración, HSTS, cookies seguras e IP real en la auditoría.
- Revisión visual de pantallas y de los PDF.

## Sin comprobar

- Proveedor de IA real: las pruebas lo apagan y usan uno simulado, aunque `.env` tenga una clave.
- Lector de pantalla con una persona, dispositivos físicos y Safari real en Mac o iPhone. Firefox y WebKit se comprobaron una vez con las pruebas de escritorio ([resultados](../PROGRESO.md)).
- Carga en el servidor contratado; en local se simularon 30 estudiantes en examen (`docs/despliegue.md`).
- Validez pedagógica del banco ([aclaraciones](aclaraciones-pedagogicas.md#validación-pendiente)).

Resultados de la última ejecución: [PROGRESO.md](../PROGRESO.md).
