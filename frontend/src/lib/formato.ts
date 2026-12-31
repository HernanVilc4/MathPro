import type { Nivel } from './tipos'

const ZONA = 'America/Lima'

/** Punto decimal y espacio para millares, igual que en los contenidos. */
export function num(v: number | null | undefined, decimales = 1) {
  if (v === null || v === undefined) return '—'
  const [entero, resto] = Math.abs(v).toFixed(decimales).split('.')
  const limpio = resto?.replace(/0+$/, '')
  const texto = entero.replace(/\B(?=(\d{3})+$)/g, '\u00a0') + (limpio ? `.${limpio}` : '')
  return (v < 0 && Number(texto.replace('\u00a0', '')) !== 0 ? '−' : '') + texto
}

export const porc = (v: number | null | undefined, decimales = 0) => (v === null || v === undefined ? '—' : `${num(v, decimales)}\u00a0%`)
/** El dominio y los aciertos llegan de 0 a 100; en pantalla todo se muestra como nota de 0 a 20. */
export const nota = (v: number | null | undefined) => num(v == null ? v : v / 5)
export const conSigno = (v: number | null | undefined, decimales = 1) => (v === null || v === undefined ? '—' : `${v > 0 ? '+' : ''}${num(v, decimales)}`)

/** «987 654 321». */
export const celular = (v: string) => v.replace(/(\d{3})(?=\d)/g, '$1\u00a0')

/** Las fechas sin hora («2026-12-16») no deben moverse de día por la zona horaria. */
const aFecha = (v: string) => new Date(v.length === 10 ? `${v}T12:00:00-05:00` : v)

export function fecha(v: string | null | undefined, estilo: 'corta' | 'larga' | 'hora' = 'corta') {
  if (!v) return '—'
  const opciones: Intl.DateTimeFormatOptions = {
    corta: { day: 'numeric', month: 'short' } as const,
    larga: { day: 'numeric', month: 'long', year: 'numeric' } as const,
    hora: { day: 'numeric', month: 'short', hour: '2-digit', minute: '2-digit', hour12: false } as const,
  }[estilo]
  return new Intl.DateTimeFormat('es-PE', { timeZone: ZONA, ...opciones }).format(aFecha(v))
}

/** Aviso de una tarea que vence hoy, mañana o ya venció, según el día de Perú; nulo si todavía hay tiempo. */
export function vence(v: string, ahora = new Date()) {
  const dia = (d: Date) => Date.parse(new Intl.DateTimeFormat('en-CA', { timeZone: ZONA }).format(d)) / 86_400_000
  if (aFecha(v) < ahora) return 'Ya venció'
  return ['Vence hoy', 'Vence mañana'][dia(aFecha(v)) - dia(ahora)] ?? null
}

export function hace(v: string | null | undefined) {
  if (!v) return 'Nunca'
  const dias = Math.floor((Date.now() - new Date(v).getTime()) / 86_400_000)
  return dias <= 0 ? 'Hoy' : dias === 1 ? 'Ayer' : dias < 30 ? `Hace ${dias} días` : fecha(v)
}

export function minutos(v: number | null | undefined) {
  if (v === null || v === undefined) return '—'
  const total = Math.round(v)
  return total < 60 ? `${total} min` : `${Math.floor(total / 60)} h${total % 60 ? ` ${total % 60} min` : ''}`
}

export function reloj(segundos: number) {
  const s = Math.max(0, Math.round(segundos))
  const partes = [Math.floor(s / 3600), Math.floor((s % 3600) / 60), s % 60]
  return (partes[0] ? partes : partes.slice(1)).map((p) => String(p).padStart(2, '0')).join(':')
}

export const plural = (n: number, uno: string, varios = `${uno}s`) => `${num(n, 0)} ${n === 1 ? uno : varios}`

export const NIVELES: Record<Nivel, string> = { inicial: 'Nivel inicial', en_proceso: 'En proceso', logrado: 'Logrado', destacado: 'Destacado' }
export const DIFICULTADES: Record<number, string> = { 1: 'Básico', 2: 'Intermedio', 3: 'Avanzado' }
/** Qué es cada tipo de práctica, dicho para el estudiante. */
export const PRACTICAS: Record<string, string> = {
  guiada: 'Ejercicios básicos, paso a paso y con todas las pistas a la vista. Es para aprender.',
  independiente: 'Resuelve por tu cuenta. Puedes pedir pistas cuando las necesites.',
  corta: 'Comprueba lo aprendido, sin pistas y con un solo intento. No afecta tus exámenes.',
  repaso: 'Ejercicios parecidos a los que fallaste antes, con otros números.',
  recuperacion: 'Tu docente la preparó para reforzar este tema.',
  clase: 'Es la práctica de tu clase de hoy. Tu docente ve cómo vas.',
  salida: 'Un solo intento y sin pistas, para saber qué te llevas de la clase.',
  reto: 'Ejercicios más difíciles, para cuando ya dominas el tema.',
}
export const GRUPOS: Record<string, string> = { sin_asignar: 'Sin asignar', experimental: 'Experimental', control: 'Control' }
