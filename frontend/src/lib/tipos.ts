export type Rol = 'administrador' | 'docente' | 'estudiante'
export type Nivel = 'inicial' | 'en_proceso' | 'logrado' | 'destacado'
export type CodigoC = 'C1' | 'C2' | 'C3' | 'C4'

export interface Usuario {
  id: number
  usuario: string
  nombre: string
  nombres: string
  rol: Rol
  institucion: number | null
  institucion_nombre: string
  es_demo: boolean
  debe_cambiar_clave: boolean
  tema: 'sistema' | 'claro' | 'oscuro'
  umbrales: { en_proceso: number; logrado: number; destacado: number }
  evidencia_minima: number
  segundos_inactividad: number
  tutor_activo: boolean
  /** Hay un proveedor de IA configurado: permite revisar fotos del procedimiento. */
  tutor_ia: boolean
  seccion?: string | null
}

export interface Desempeno { codigo: string; nombre: string; descripcion: string; competencia: CodigoC }
export interface Pagina<T> { results: T[]; count: number }
export interface AvatarDatos { figura: string; color: string; rostro: string; accesorio: string; companero: string; fondo: string }

export type Forma =
  | { t: 'poligono'; p: [number, number][]; relleno?: Relleno }
  | { t: 'circulo'; c: [number, number]; r: number; relleno?: Relleno }
  | { t: 'sector'; c: [number, number]; r: number; r0?: number; desde: number; hasta: number; relleno?: Relleno }
  | { t: 'linea'; p: [[number, number], [number, number]]; punteada?: boolean; relleno?: Relleno }
export type Relleno = 'color' | 'hueco' | 'ninguno' | 'suave'
interface Series { titulo?: string; x: string[]; series: { nombre: string; valores: number[] }[]; ejeX?: string; ejeY?: string }

export type DatosVisual = { alt?: string } & (
  | { tipo: 'fraccion'; num: number; den: number; forma: 'barra' | 'circulo' | 'cuadricula' }
  | { tipo: 'tabla'; titulo?: string; columnas: string[]; filas: (string | number)[][] }
  | ({ tipo: 'lineas' } & Series)
  | ({ tipo: 'barras' } & Series)
  | { tipo: 'recta'; min: number; max: number; divisiones: number; puntos: { x: number; etiqueta?: string }[] }
  | {
      tipo: 'plano'
      rango: [number, number, number, number]
      rectas?: { m: number; b: number; etiqueta?: string }[]
      puntos?: { x: number; y: number; etiqueta?: string }[]
    }
  | { tipo: 'geometria'; formas: Forma[]; etiquetas?: { x: number; y: number; texto: string }[] }
  | { tipo: 'solido'; solido: string; etiquetas?: Partial<Record<'ancho' | 'alto' | 'fondo' | 'radio' | 'lado', string>> }
  | { tipo: 'cubos'; alturas: number[][] }
  | { tipo: 'vista'; celdas: number[][] }
  | { tipo: 'balanza'; izq: { x: number; u: number }; der: { x: number; u: number } }
  | { tipo: 'baldosas'; x2: number; x: number; u: number }
  | { tipo: 'urna'; bolas: Record<string, number> }
  | { tipo: 'ruleta'; sectores: { texto: string; color: string; n: number }[] }
)

export interface Alternativa { id: number; texto: string; visual: DatosVisual | null }
export interface PreguntaPublica {
  enunciado: string
  visual: DatosVisual | null
  tipo: string
  tipo_texto: string
  unidad: string
  alternativas: Alternativa[]
}
export interface Solucion { respuesta: { texto: string; visual: DatosVisual | null }; procedimiento: string[]; explicacion: string }

export interface Ejercicio extends PreguntaPublica {
  id: number
  orden: number
  estado: 'pendiente' | 'primer_intento' | 'con_ayuda' | 'no_resuelto'
  dificultad: number
  intentos: { alternativa: number | null; valor: string; es_correcta: boolean }[]
  pistas_totales: number
  pistas: string[]
  /** Solo en la práctica guiada: el servidor envía los pasos hasta el valor que toca calcular. */
  pasos?: PasoGuiado[]
  solucion?: Solucion
}
export type PasoGuiado = { texto: string; acerto?: boolean | null } | { antes: string; despues: string; intentos: number }
/** Milésimas del ancho y del alto de la foto. */
export interface ZonaFoto { tipo: 'bien' | 'error'; x: number; y: number; ancho: number; alto: number }
export interface DatosRevision {
  texto: string
  apartados: Record<'bien' | 'error' | 'mejora', string> | null
  zonas: ZonaFoto[]
  /** Ancho entre alto de la foto que vio la IA. */
  proporcion: number
}
export interface RespuestaPaso { correcta: boolean; mensaje: string; ejercicio: Ejercicio }
export interface Practica {
  id: number
  tipo: string
  tipo_texto: string
  dificultad: number
  desempeno: Desempeno
  terminada: boolean
  porcentaje: number | null
  ejercicios: Ejercicio[]
}
export interface InsigniaNueva { codigo: string; nombre: string; descripcion: string; icono: string }
export interface CierrePractica {
  id: number
  aciertos: number
  total: number
  porcentaje: number
  con_ayuda: number
  dominio_anterior: number | null
  dominio: number | null
  nivel: Nivel | null
  evidencia_suficiente: boolean
  decision: { accion: string; mensaje: string; motivo: string } | null
  insignias: InsigniaNueva[]
}
/** «¿Qué crees que hiciste?». `fue`: lo que muestra la respuesta, si se puede saber. */
export interface DatosReflexion { opciones: string[]; fue: string | null; pregunta: string | null }
export interface RespuestaEjercicio {
  correcta: boolean
  mensaje: string
  xp: number
  posible_error?: string
  reflexion?: DatosReflexion
  practica: CierrePractica | null
  ejercicio: Ejercicio
}

export interface ResumenCompetencia {
  codigo: CodigoC
  inicial: number | null
  dominio: number | null
  final: number | null
  avance: number
  logrados: number
  total: number
}
export interface FilaMatriz extends Desempeno {
  inicial: number | null
  nivel_inicial: Nivel | null
  dominio: number | null
  nivel: Nivel | null
  final: number | null
  nivel_final: Nivel | null
  evidencias: number
  evidencia_suficiente: boolean
  ejercicios: number
  avance: number
  ultima_actividad: string | null
  errores_pendientes: number
  dificultad_identificada: string
  estado: string
  estado_texto: string
}
export interface Semana { semana: string; minutos: number; ejercicios: number; porcentaje: number | null }
export interface Comparacion {
  pretest: number | null
  postest: number | null
  retencion: number | null
  diferencia: number | null
  porcentaje_inicial: number | null
  porcentaje_final: number | null
  porcentaje_retencion: number | null
  puntos_porcentuales: number | null
  incremento_relativo: number | null
  competencias: { codigo: CodigoC; pre: number | null; post: number | null; ret: number | null; diferencia: number | null }[]
  desempenos: { codigo: string; pre: number | null; post: number | null; ret: number | null; diferencia: number | null }[]
  superadas: string[]
  persistentes: string[]
  completo: boolean
}
export interface Resumen {
  ejercicios: number
  correctos: number
  incorrectos: number
  primer_intento: number
  con_ayuda: number
  respuestas_incorrectas: number
  intentos: number
  pistas: number
  practicas: number
  lecciones_completadas: number
  lecciones_pendientes: number
  minutos: number
  dias_activos: number
  errores_pendientes: number
  errores_superados: number
}
export interface Hecho { tipo: string; tipo_texto: string; descripcion: string; desempeno: string | null; fecha: string }
export interface Mision { tipo: 'diario' | 'semanal'; clave: string; texto: string; meta: number; avance: number; puntos: number; cumplida: boolean }
export interface AsignacionMia {
  id: number
  tipo: 'leccion' | 'practica' | 'recuperacion'
  tipo_texto: string
  desempeno: Desempeno
  dificultad: number | null
  instrucciones: string
  vence: string
  completada: string | null
  docente: string
}
export interface Repaso { desempeno: Desempeno; cantidad: number }

export interface Grupo { correctas: number; incorrectas: number; omitidas: number; puntaje: number; maximo: number; porcentaje: number; nota: number; nivel: Nivel }
export interface RespuestaDetalle extends PreguntaPublica {
  orden: number
  pregunta: number
  desempeno: string
  respondio: string | null
  respondio_visual: DatosVisual | null
  es_correcta: boolean | null
  solucion: Solucion
}
export interface Resultado {
  id: number
  titulo: string
  tipo: string
  version: number
  numero: number
  estado: string
  inicio: string
  fin: string
  nota: number
  porcentaje: number
  segundos: number
  nivel: Nivel
  competencias: Partial<Record<CodigoC, Grupo>>
  desempenos: Record<string, Grupo>
  total: Omit<Grupo, 'nivel'>
  dificultades: string[]
  respuestas?: RespuestaDetalle[]
}
