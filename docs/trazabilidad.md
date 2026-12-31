# Matriz de trazabilidad

`e2e` indica el archivo en `tests/e2e/pruebas/`. Las demás pruebas están en `backend/pruebas/`.

| Requisito | Historias | Implementación | Tablas principales | Pruebas |
|---|---|---|---|---|
| RF01 Acceso | – | `cuentas/vistas.py`, `Ingreso.tsx` | `cuentas_usuario`, `cuentas_solicitudacceso` | `test_ingreso_con_clave_temporal…`, `test_bloqueo_por_intentos_fallidos`, `test_recuperacion_no_revela_usuarios`; e2e permisos |
| RF02 Roles | HU08 | `nucleo/permisos.py` | – | `test_permisos.py`; e2e permisos |
| RF03 Organización | HU14 | `cuentas/`, `Usuarios.tsx`, `Organizacion.tsx` | `cuentas_*` | `test_importacion_desde_excel`; e2e administración |
| RF04 Currículo | – | `contenidos/catalogo.py` | `contenidos_competencia`, `contenidos_desempeno` | `test_contenido.py`; e2e administración |
| RF05 Diagnóstico | HU01, HU02 | `evaluaciones/servicios.py`, `Rendir.tsx` | `evaluaciones_intentoevaluacion`, `…_respuestaevaluacion` | `test_pretest_completo_por_la_api`, `test_el_tiempo_vencido…`; e2e estudiante |
| RF06 Calificación | HU01 | `evaluaciones/servicios.py`, `contenidos/servicios.py` | las mismas | `test_numeros.py`, `test_el_navegador_nunca_recibe_soluciones` |
| RF07 Ruta | HU01, HU03 | `aprendizaje/motor.py`, `Ruta.tsx` | `aprendizaje_pasoruta` | `test_ruta_prioriza_lo_mas_bajo…`; e2e estudiante |
| RF08 Motor | HU05 | `aprendizaje/motor.py` | `aprendizaje_dominiodesempeno`, `aprendizaje_recomendacion` | `test_motor.py`, `test_decisiones_del_motor_quedan_registradas` |
| RF09 Lecciones | HU05 | `contenidos/lecciones/`, `Leccion.tsx` | `contenidos_unidad`, `contenidos_leccion` | `test_leccion`, `test_leccion_guarda_avance…`; e2e estudiante |
| RF10 Prácticas | HU04 | `aprendizaje/seleccion.py`, `Practica.tsx` | `aprendizaje_practica`, `…_ejerciciopractica` | `test_flujo_de_respuesta_incorrecta`, `test_mezcla_respeta_la_cantidad`; e2e estudiante |
| RF11 Laboratorio | HU06 | `frontend/src/laboratorio/` | `aprendizaje_actividad` | `laboratorio.test.ts`, `test_laboratorio_premia_una_vez…` |
| RF12 Errores | HU07 | `aprendizaje/servicios.py`, `Errores.tsx` | `aprendizaje_erroraprendizaje`, `…_repasoprogramado` | `test_error_superado_requiere_dias_distintos`, `test_repaso_usa_un_ejercicio_equivalente_distinto` |
| RF13 Gamificación | HU08 | `aprendizaje/gamificacion.py`, `Logros.tsx` | `aprendizaje_movimientoxp`, `…_logro` | `test_puntos_finitos…`, `test_niveles_de_experiencia`, `test_avatar…` |
| RF13b Juego | HU08 | `aprendizaje/juego.py`, `crucigrama.py`, `Juego.tsx` | `aprendizaje_niveljuego` | `test_juego.py`, `crucigrama.test.ts`, `juego.spec.ts` |
| RF14 Tiempo activo | – | `aprendizaje/tiempo.py` | `aprendizaje_sesionaprendizaje` | `test_tiempo_activo_se_limita_al_transcurrido` |
| RF15 Panel y ficha | HU09 | `analitica/consultas.py`, `ficha.py` | consultas | `test_panel_coincide_con_los_datos`, `test_filtros_del_panel`; e2e docente |
| RF16 Alertas | HU09 | `aprendizaje/alertas.py` | `aprendizaje_alerta` | `test_tres_desaprobadas_alertan…`, `test_alertas_de_calendario…`; e2e docente |
| RF17 Acompañamiento | HU10 | `analitica/vistas.py`, `Ficha.tsx` | `aprendizaje_asignacion`, `…_observaciondocente` | `test_ficha_y_acciones_del_docente`, `test_asignacion_se_completa…`; e2e docente |
| RF18 Contenidos propios | HU11 | `contenidos/vistas.py`, `EditorPregunta.tsx` | `contenidos_pregunta`, `…_versionpregunta`, `…_recursoeducativo` | `test_docente_crea_pregunta_propia…`, `test_archivos_se_validan_por_contenido`; e2e docente |
| RF19 Comparación | HU08 | `evaluaciones/servicios.py`, `Progreso.tsx` | `evaluaciones_*` | `test_comparacion_pretest_postest`, `test_postest_y_retencion…`, `test_formas_equivalentes…` |
| RF20 Investigación | HU13 | `analitica/estadistica.py`, `Investigacion.tsx` | consultas | `test_descriptivos…`, `test_correlacion`, `test_exportacion_anonima`; e2e docente |
| RF21 Reportes | HU12 | `analitica/pdf.py` | consultas | `test_reportes`; e2e docente |
| RF22 Tutor | – | `aprendizaje/tutor.py`, `proveedores.py` | `aprendizaje_mensajetutor` | `test_tutor_por_reglas`, `test_tutor_con_ia…` |
| RF23 Administración | HU15, HU16 | `nucleo/`, `Parametros.tsx`, `Auditoria.tsx` | `nucleo_parametro`, `nucleo_auditoria` | `test_anonimizar…`, `test_auditoria_registra_sin_claves`; e2e administración |
| RF24 Foto del procedimiento | – | `aprendizaje/tutor.py` (`revisar_foto`), `RevisarFoto.tsx` | `aprendizaje_mensajetutor` | `test_foto_del_procedimiento` |

## Desempeños

Cada uno tiene 15 ejercicios de práctica (5 por dificultad), 6 preguntas de evaluación (2 en pretest, 2 en postest y 2 en retención), una unidad con dos lecciones y un simulador.

| Desempeño | Simulador | Desempeño | Simulador |
|---|---|---|---|
| C1.1 | Fracciones y porcentajes | C3.1 | Constructor de figuras |
| C1.2 | Tienda de descuentos | C3.2 | Volúmenes |
| C1.3 | Conversor de números | C3.3 | Triángulos |
| C1.4 | Mercado | C3.4 | Secciones y cortes |
| C1.5 | Mezcla de razones | C3.5 | Vistas de cuerpos |
| C2.1 | Intersección de rectas | C4.1 | Ruleta |
| C2.2 | Máquina de funciones | C4.2 | Tabla de datos |
| C2.3 | Baldosas algebraicas | C4.3 | Lanzamiento de monedas |
| C2.4 | Balanza de ecuaciones | C4.4 | Gráfico de líneas |
| C2.5 | Proporcionalidad | C4.5 | Dados y sucesos |
