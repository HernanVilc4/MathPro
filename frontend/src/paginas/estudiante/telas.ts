import type { CodigoC } from '@/lib/tipos'
import type { InfoNivel } from './crucigrama'

export interface Fila { desempeno: InfoNivel['desempeno']; tipo: InfoNivel['tipo']; niveles: InfoNivel[] }

/** Una fila por tema, en el orden del camino. Un repaso se queda en la fila del tema donde cae; los mixtos van de cuatro en cuatro. */
export function enFilas(niveles: InfoNivel[]) {
  const filas: Fila[] = []
  for (const n of niveles) {
    const f = filas.at(-1)
    const sigue = f && (n.tipo === 'repaso' || (n.tipo === f.tipo && n.desempeno?.codigo === f.desempeno?.codigo && (n.tipo !== 'mixto' || f.niveles.length < 4)))
    if (sigue) f.niveles.push(n)
    else filas.push({ desempeno: n.desempeno, tipo: n.tipo, niveles: [n] })
  }
  return filas
}

/** Telas teñidas: no cambian con el tema, para que sus rótulos blancos se lean siempre. */
export const TELA: Record<CodigoC, string> = { C1: '#0a6e7c', C2: '#a3154a', C3: '#ad4e06', C4: '#3f6b1f' }
/** Los mismos colores en claro, para dibujar o escribir en tinta sobre el fondo petróleo. */
export const HILO: Record<CodigoC, string> = { C1: '#4fc3d4', C2: '#f27ba5', C3: '#f59e4b', C4: '#9ccb6b' }

const [ORO, NIEVE, CLARO, TINTA] = ['#ffc02e', '#ffffff', '#ffffffcc', '#10262b']
type Trozo = [x: number, y: number, ancho: number, alto: number, color: string | null] // null: el color de la tela
const seis = Array.from({ length: 6 }, (_, i) => i)

/** Motivos en cuadros de 12 × 12. */
const MOTIVOS: Trozo[][] = [
  [6, 4, 2, 0, 2, 4].flatMap((x, i): Trozo[] => [[x, i * 2, 2.4, 2, NIEVE], [x + 5, i * 2, 2.4, 2, NIEVE]]),
  seis.map((i) => [i * 2, 10 - i * 2, 2, 2 + i * 2, i % 2 ? ORO : CLARO]),
  seis.map((i) => [i, i * 2, 12 - i * 2, 2, i % 2 ? CLARO : NIEVE]),
  [[1, 1, 10, 10, ORO], [3, 3, 8, 6, null], [3, 5, 5, 4, ORO], [5, 5, 1.6, 2, null]],
  [[4, 1, 4, 10, NIEVE], [1, 4, 10, 4, NIEVE], [2.5, 2.5, 7, 7, NIEVE], [4.5, 4.5, 3, 3, TINTA]],
  [[1, 1, 5, 5, ORO], [6, 6, 5, 5, ORO], [2.5, 2.5, 2, 2, TINTA], [7.5, 7.5, 2, 2, TINTA], [7.5, 2.5, 2, 2, CLARO], [2.5, 7.5, 2, 2, CLARO]],
  seis.slice(0, 5).map((i) => [5 - i, 1 + i * 2, 2 + i * 2, 2, i % 2 ? NIEVE : ORO]),
  [0, 1, 2, 3].flatMap((f) => [0, 4, 8].map((x): Trozo => [x + (f % 2) * 2, f * 3, 2, 3, f % 2 ? NIEVE : CLARO])),
]
export const motivo = (nivel: number) => MOTIVOS[(nivel - 1) % MOTIVOS.length]
