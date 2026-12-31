import type { DatosVisual, Desempeno } from '@/lib/tipos'

export type Operacion = '+' | '-' | '×' | '÷'
export interface Casilla { x: number; y: number; valor: string | null; pregunta: number | null }
export type Ecuacion = [number, Operacion, number, number]
export interface PreguntaJuego { desempeno: string; enunciado: string; visual: DatosVisual | null; unidad: string; leccion: number | null }
export interface InfoNivel { nivel: number; tipo: 'arranque' | 'tema' | 'repaso' | 'mixto'; dificultad: number; desempeno: Desempeno | null; estrellas: number | null }
export interface Tablero extends InfoNivel {
  id: number
  columnas: number
  filas: number
  casillas: Casilla[]
  ecuaciones: Ecuacion[]
  fichas: string[]
  preguntas: PreguntaJuego[]
  pistas: number
  errores: number
}
/** Fichas puestas: número de casilla → número escrito en la ficha. */
export type Colocadas = Record<number, string>

const aNumero = (v: string) => Number(v.replace(/\s/g, ''))
const HACER: Record<Operacion, (a: number, b: number) => number> = { '+': (a, b) => a + b, '-': (a, b) => a - b, '×': (a, b) => a * b, '÷': (a, b) => a / b }

/** Si la operación se cumple; null mientras falte un número. */
export function seCumple([a, op, b, c]: Ecuacion, casillas: Casilla[], colocadas: Colocadas) {
  const v = [a, b, c].map((i) => casillas[i].valor ?? colocadas[i])
  if (v.some((x) => x === undefined)) return null
  const [x, y, z] = v.map(aNumero)
  return Math.abs(HACER[op](x, y) - z) < 1e-6 // con decimales, 0.1 + 0.2 no da 0.3 exacto
}

/** Para cada ficha, si ya está en el tablero. Las repetidas se cuentan una por una. */
export function usadas(fichas: string[], colocadas: Colocadas) {
  const puestas = Object.values(colocadas)
  return fichas.map((f) => {
    const i = puestas.indexOf(f)
    if (i >= 0) puestas.splice(i, 1)
    return i >= 0
  })
}

/** Recupera lo que quedó a medias, solo si es de este mismo tablero. */
export function recuperar(guardado: string | null, t: Tablero): Colocadas {
  try {
    const { id, colocadas } = JSON.parse(guardado ?? '') as { id: number; colocadas: Colocadas }
    if (id !== t.id) return {}
    return Object.fromEntries(Object.entries(colocadas).filter(([i, v]) => t.casillas[Number(i)]?.valor === null && t.fichas.includes(v)))
  } catch {
    return {}
  }
}

const DIFICULTAD = ['', 'fácil', 'medio', 'difícil']
export const nombreNivel = (n: InfoNivel) =>
  n.desempeno ? `${n.desempeno.nombre}, ${DIFICULTAD[n.dificultad]}` : { arranque: 'Para empezar', repaso: 'Repaso de tus temas', mixto: 'Todos los temas', tema: '' }[n.tipo]
