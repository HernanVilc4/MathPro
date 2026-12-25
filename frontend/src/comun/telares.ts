import type { CodigoC } from '@/lib/tipos'

export const ANCHO = 13

const ROMBOS = [[0, 3, 4, 8, 9, 12], [2, 3, 6, 9, 10], [1, 2, 5, 6, 7, 10, 11], [0, 1, 4, 5, 7, 8, 11, 12]]
const ORDEN_ROMBOS = [0, 1, 2, 3, 0, 1, 2, 1, 0, 3, 2, 1]
const GIRO = [6, 5, 4, 3, 2, 1, 1, 2, 3, 4, 5, 6]

/** Motivo de cada competencia: dice si la celda lleva hilo. La fila 0 es la de abajo. */
const MOTIVOS: Record<CodigoC, (c: number, f: number) => boolean> = {
  C1: (c, f) => ROMBOS[ORDEN_ROMBOS[f % 12]].includes(c),
  C2: (c, f) => (c - GIRO[f % 12] + 6) % 6 < 3,
  C3: (c, f) => c >= f % 7 && c <= 12 - (f % 7),
  C4: (c, f) => {
    const y = f % 10
    if (y === 0) return true
    if (y > 7 || c % 4 === 3) return false
    return y <= 2 || (c >= 8 && c <= 10) || (y <= 4 && c >= 4 && c <= 6)
  },
}

/** Filas tejidas de un total según el porcentaje. Sin datos no hay tela; con algo de avance se ve al menos una fila. */
export const filasTejidas = (v: number | null, filas: number) => (v ? Math.max(1, Math.round((Math.min(100, v) / 100) * filas)) : 0)

export const celdas = (codigo: CodigoC, filas: number) =>
  Array.from({ length: filas * ANCHO }, (_, i) => [i % ANCHO, Math.floor(i / ANCHO)] as const).filter(([c, f]) => MOTIVOS[codigo](c, f))

/** Tela de `columnas` hilos en un dibujo de 10 por celda, apoyada en la fila `base`. `ancho`: columnas en que el motivo se repite sin costura. */
export const tela = (codigo: CodigoC, base: number, filas: number, ancho: number, columnas: number) =>
  celdas(codigo, filas).filter(([c]) => c < ancho)
    .flatMap(([c, f]) => Array.from({ length: Math.ceil(columnas / ancho) }, (_, k) => `M${(c + k * ancho) * 10} ${(base - 1 - f) * 10}h10v10h-10z`)).join('')
