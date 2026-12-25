import type { AsignacionMia, AvatarDatos, Desempeno, Mision, Repaso, ResumenCompetencia } from '@/lib/tipos'

/** Lugar de una lección entre las de su competencia. */
export interface Lugar { orden: number; total: number }

export interface Inicio {
  nombre: string
  seccion: string | null
  avatar: AvatarDatos
  diagnostico_pendiente: boolean
  intento_en_curso: { id: number; titulo: string } | null
  evaluaciones_pendientes: { id: number; titulo: string; tipo: string }[]
  nivel: number
  xp: number
  xp_nivel: number
  xp_meta: number
  racha: number
  /** De lunes a domingo: si estudió ese día. */
  dias_semana: boolean[]
  ruta: { codigo: string; estado: PasoRuta['estado'] }[]
  minutos_hoy: number
  meta_diaria: number
  competencias: ResumenCompetencia[]
  siguiente: { tipo: 'leccion' | 'practica'; id: number | null; desempeno: Desempeno; texto: string; minutos: number | null; lugar: Lugar | null } | null
  /** Estimación para una práctica independiente nueva. */
  minutos_practica: number
  recomendacion: { accion: string; mensaje: string; motivo: string; desempeno: Desempeno } | null
  repasos: Repaso[]
  asignaciones: AsignacionMia[]
  misiones: Mision[]
}

export interface PasoRuta {
  orden: number
  estado: 'pendiente' | 'en_curso' | 'completado'
  motivo: string
  fijado: boolean
  desempeno: Desempeno
  leccion: number | null
  inicial: number | null
  dominio: number | null
  nivel: import('@/lib/tipos').Nivel | null
  avance: number
  evidencia_suficiente: boolean
  errores_pendientes: number
  accion: string | null
  mensaje: string | null
}

export interface LeccionResumen {
  id: number
  titulo: string
  es_alternativa: boolean
  desempeno: Desempeno
  unidad: string
  porcentaje: number
  completada: string | null
  /** Estimación de lo que falta; 0 si está completa. */
  minutos: number
}
