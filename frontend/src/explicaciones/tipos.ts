import type { ReactNode } from 'react'

/** Estado de una escena: solo números, para poder animar entre dos valores. */
export type E = Record<string, number>
export type Control =
  | { k: string; t: string; min: number; max: number; paso?: number; ver?: (v: number, s: E) => string }
  | { b: string; hace: (s: E) => E; no?: (s: E) => boolean }
  | { k: string; t: string; op: [number, string][] }

export interface Escena {
  /** Una o dos frases. Admite **negrita** y $fórmulas$. */
  t: string
  /** Lo que el estudiante tiene que hacer. */
  haz?: string
  e?: E
  c?: Control[]
  /** Dibujo. `s` cambia de forma suave; `r` es el valor exacto. */
  v: (s: E, r: E) => ReactNode
  ok?: (s: E) => boolean
  /** Lo que hace «Muéstrame». */
  sol?: E
  /** La idea que se descubre al lograrlo. */
  i?: string
  /** Pregunta de cierre: respuesta, explicación y si es la correcta. */
  op?: [string, string, true?][]
}
