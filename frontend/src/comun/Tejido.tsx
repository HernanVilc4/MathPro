import { useMemo } from 'react'

import type { CodigoC } from '@/lib/tipos'
import { cn } from '@/lib/utils'
import { COMPETENCIAS } from './competencias'
import { ANCHO, celdas, filasTejidas } from './telares'

const TEJER = 'animate-[tejer_1.4s_steps(12)]'

/** Celdas de cada figura de la banda, por fila y de arriba abajo: rombos escalonados de 5 columnas. */
const ROMBO = [[2], [1, 2, 3], [0, 1, 3, 4], [1, 2, 3], [2]]
const PASO = 19.5
const C = 3.5

/** La ruta como una tela: cada tema completado es una figura tejida y los demás son hilos por tejer. `rombos`: alto de la figura. */
export function Banda({ pasos, actual, rombos = 2, className }: { pasos: { codigo: string; estado: string }[]; actual?: string; rombos?: number; className?: string }) {
  const figura = Array.from({ length: rombos }, () => ROMBO).flat()
  const alto = 7 + figura.length * C
  const ultimo = figura.length - ROMBO.length
  const temas = pasos.length || 20
  const hechos = pasos.filter((p) => p.estado === 'completado').length
  return (
    <svg viewBox={`0 0 ${temas * PASO} ${alto}`} role="img" aria-label={`${temas} temas: ${hechos} completados`} className={cn('block w-full', className)}>
      {Array.from({ length: temas }, (_, i) => {
        const x = 1 + i * PASO
        const hecho = pasos[i]?.estado === 'completado'
        const aqui = !hecho && actual !== undefined && pasos[i]?.codigo === actual
        const filas = figura.map((f, y) => ({ f, y })).filter(({ y }) => hecho || (aqui && y >= ultimo))
        return (
          <g key={i}>
            {!hecho && <path d={[1.75, 8.75, 15.75].map((h) => `M${x + h} 0V${aqui ? 3 + ultimo * C : alto - 4}`).join('')} stroke="currentColor" strokeOpacity=".5" strokeWidth=".9" />}
            {filas.length > 0 && (
              <path className={`${TEJER} ${hecho ? 'fill-primary' : 'fill-cochinilla dark:fill-[#ff9dbf]'}`} shapeRendering="crispEdges" d={filas.flatMap(({ f, y }) => f.map((c) => `M${x + c * C} ${3 + y * C}h${C}v${C}h-${C}z`)).join('')} />
            )}
          </g>
        )
      })}
    </svg>
  )
}

/**
 * Tejido de una competencia que se llena según `valor`; lo que falta se ve como hilos sin tejer.
 * Es solo un dibujo: escribe siempre el porcentaje y el nivel al lado.
 * `filas`: 24 en el telar del Inicio; 10 en las tarjetas pequeñas.
 */
export function Tejido({ codigo, valor, filas = 10, className }: { codigo: CodigoC; valor: number | null; filas?: number; className?: string }) {
  const n = filasTejidas(valor, filas)
  const alto = filas * 6
  const borde = alto - n * 6
  const tejido = useMemo(() => celdas(codigo, n).map(([c, f]) => `M${c * 6} ${alto - 6 - f * 6}h6v6h-6z`).join(''), [codigo, n, alto])
  const { color } = COMPETENCIAS[codigo]
  return (
    <svg viewBox={`0 0 ${ANCHO * 6} ${alto}`} aria-hidden className={cn('block w-full', className)}>
      <path d={Array.from({ length: ANCHO }, (_, i) => `M${3 + i * 6} 0V${borde}`).join('')} stroke="var(--border)" strokeWidth="1.5" />
      <rect y={borde} width={ANCHO * 6} height={n * 6} fill={color} fillOpacity=".2" />
      <path d={tejido} fill={color} shapeRendering="crispEdges" className={TEJER} />
      <rect y={Math.max(0, borde - 3)} width={ANCHO * 6} height="3" fill="var(--foreground)" />
    </svg>
  )
}
