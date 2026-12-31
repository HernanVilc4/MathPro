import type { CodigoC, Comparacion, AvatarDatos, DatosVisual, FilaMatriz, Hecho, Nivel, Resumen, ResumenCompetencia, Semana } from './tipos'

export interface Institucion { id: number; nombre: string; ciudad: string; activa: boolean; es_demo: boolean }
export interface Periodo { id: number; institucion: number; nombre: string; inicio: string; fin: string; activo: boolean }
export interface Grado { id: number; institucion: number; nombre: string; orden: number }
export interface Seccion {
  id: number; grado: number; grado_nombre: string; periodo: number; periodo_nombre: string; nombre: string; texto: string
  docentes: number[]; institucion: number; estudiantes: number
}
export interface DesempenoFila {
  id: number; codigo: string; competencia: CodigoC; descripcion: string; nombre_corto: string; requiere_aclaracion: boolean; nota_pedagogica: string
}

export interface ClaseFila {
  id: number; seccion: number; seccion_texto: string; modo: 'individual' | 'equipos'; modo_texto: string; desempeno: string; desempeno_nombre: string
  dificultad: number; cantidad: number; inicio: string; fin: string | null; docente: string | null
}

export interface FilaEstudiante {
  id: number; nombre: string; codigo: string; seccion_texto: string; grupo: string; activo: boolean; ultima_conexion: string | null
  pre_nota: number | null; pos_nota: number | null; dif_nota: number | null; dominio_promedio: number | null; nivel: Nivel | null
  minutos: number; ejercicios: number; porcentaje_aciertos: number | null; practicas: number; lecciones: number; necesita_apoyo: boolean
  asignadas: number; asignadas_completas: number; dominio: Record<string, number | null>
}
interface Tres { pre: number | null; actual: number | null; pos: number | null }
export interface DatosPanel {
  indicadores: {
    estudiantes: number; activos: number; inactivos: number; pretest: number | null; postest: number | null
    rindieron_pretest: number; rindieron_postest: number; mejora: number | null; con_ambos: number
    actividades_completadas: number | null; asignadas: number; asignadas_completas: number; minutos_promedio: number | null
    necesitan_apoyo: number; alertas: number; alertas_altas: number; dominio: number | null; competencia_dificil: ({ codigo: CodigoC } & Tres) | null
  }
  radar: ({ codigo: CodigoC } & Tres)[]
  niveles: Record<Nivel | 'sin_datos', number>
  semanas: (Semana & { estudiantes: number })[]
  respuestas: { codigo: CodigoC; ejercicios: number; porcentaje: number | null }[]
  secciones: { seccion: string; estudiantes: number; pre: number | null; pos: number | null; dominio: number | null; minutos: number | null }[]
  desempenos: ({ codigo: string; nombre: string } & Tres)[]
  estudiantes: FilaEstudiante[]
  /** Hasta tres tareas, primero la más urgente. `a`: la pantalla donde se atiende. */
  hoy: { titulo: string; motivo: string; accion: string; a: string }[]
  umbrales: Record<Exclude<Nivel, 'inicial'>, number>
  dias_sin_ingresar: number
  evidencia_minima: number
}

export interface RecomendacionFicha {
  id: number; desempeno: string | null; accion: string; accion_texto: string; mensaje: string; motivo: string
  vigente: boolean; fecha: string; modificada_por: string | null
}
export interface DatosFicha {
  estudiante: {
    id: number; usuario: number; nombre: string; codigo: string; grado: string | null; seccion: string | null; periodo: string | null
    institucion: string; grupo: string; avatar: AvatarDatos; es_demo: boolean; registro: string; ultima_conexion: string | null
    /** Vacío si aún no se registra. */
    whatsapp_apoderado: string
  }
  comparacion: Comparacion; progreso: number; resumen: Resumen; matriz: FilaMatriz[]; competencias: ResumenCompetencia[]; evolucion: Semana[]
  errores_recurrentes: { tipo: string; desempeno: string; cantidad: number }[]
  superados: string[]; reforzar: string[]; historial: Hecho[]; recomendaciones: RecomendacionFicha[]
  observaciones: { id: number; texto: string; fecha: string; docente: string | null; desempeno: string | null }[]
}

export interface Alerta {
  id: number; estudiante: number; nombre: string; whatsapp_apoderado: string; tipo: string; tipo_texto: string; motivo: string; recomendacion: string
  prioridad: number; prioridad_texto: string; desempeno: string | null; competencia: CodigoC | null; estado: string; estado_texto: string
  observacion: string; atendida_por: string | null; fecha: string; actualizado: string
}

export interface Asignacion {
  id: number; desempeno: string; desempeno_nombre: string; tipo: string; tipo_texto: string; dificultad: number | null; instrucciones: string; vence: string; creada: string; docente: string
  destinatarios: { estudiante: number; nombre: string; completada: string | null }[]; completadas: number
}
export const TIPOS_ACTIVIDAD = { leccion: 'Lección', practica: 'Práctica', recuperacion: 'Recuperación' }

export type EstadoRevision = 'pendiente' | 'observado' | 'aprobado'
export interface AlternativaEdicion { id?: number; texto: string; visual: DatosVisual | null; es_correcta: boolean; tipo_error: string }
export interface Contenido {
  id?: number; numero?: number; creada?: string; autor?: string | null; enunciado: string; visual: DatosVisual | null; respuesta: string; tolerancia: string | number; unidad: string
  procedimiento: string[]; explicacion: string; pistas: string[]; tipo_error: string; alternativas: AlternativaEdicion[]
}
export interface Pregunta {
  id: number; desempeno: string; competencia: CodigoC; banco: string; tipo: string; dificultad: number; origen: string; activa: boolean
  creada: string; estado_revision: EstadoRevision; revisado_por_nombre: string | null; fecha_revision: string | null; nota_revision: string
  propia: boolean; contenido: Contenido
}

export interface Evaluacion {
  id: number; tipo: string; tipo_texto: string; titulo: string; instrucciones: string; archivada: boolean; editable: boolean
  version: number | null; total_preguntas: number; sin_aprobar: number; seleccion: number[]
}
export interface Aplicacion {
  id: number; evaluacion: number; evaluacion_titulo: string; tipo: string; seccion: number; seccion_texto: string; habilitada: boolean
  desde: string | null; hasta: string | null; duracion_min: number; intentos_maximos: number; orden_aleatorio: boolean
  rindieron: number; en_curso: number; estudiantes: number
}

export const BANCOS: Record<string, string> = { practica: 'Práctica', pretest: 'Pretest', postest: 'Postest', retencion: 'Retención', evaluacion: 'Evaluaciones del docente' }
export const TIPOS_PREGUNTA: Record<string, string> = {
  opcion: 'Selección múltiple', numerica: 'Respuesta numérica', imagen: 'Selección de imágenes', grafico: 'Interpretación de gráficos', tabla: 'Interpretación de tablas', problema: 'Problema contextualizado',
}
export const ORIGENES: Record<string, string> = { inicial: 'Contenido inicial', generada: 'Generada automáticamente', docente: 'Creada por docente' }
export const REVISION: Record<EstadoRevision, string> = { pendiente: 'Pendiente de revisión', observado: 'Con observaciones', aprobado: 'Aprobada' }
export const ERRORES: Record<string, string> = {
  calculo: 'Error de cálculo', interpretacion: 'Error de interpretación', conceptual: 'Error conceptual', procedimiento: 'Error de procedimiento',
  grafico: 'Error de representación gráfica', formula: 'Error de aplicación de fórmulas', no_identificado: 'Error aún no identificado',
}
export const opcionesDe = (mapa: Record<string | number, string>) => Object.entries(mapa).map(([valor, texto]) => ({ valor, texto }))
