import { Box, ChartLine, Hash, Variable, type LucideIcon } from 'lucide-react'

import { NIVELES } from '@/lib/formato'
import type { CodigoC, Nivel } from '@/lib/tipos'
import { cn } from '@/lib/utils'

export const COMPETENCIAS: Record<CodigoC, { nombre: string; completo: string; icono: LucideIcon; color: string }> = {
  C1: { nombre: 'Cantidad', completo: 'Resuelve problemas de cantidad', icono: Hash, color: 'var(--c1)' },
  C2: { nombre: 'Regularidad y cambio', completo: 'Resuelve problemas de regularidad, equivalencia y cambio', icono: Variable, color: 'var(--c2)' },
  C3: { nombre: 'Forma y localización', completo: 'Resuelve problemas de forma, movimiento y localización', icono: Box, color: 'var(--c3)' },
  C4: { nombre: 'Datos e incertidumbre', completo: 'Resuelve problemas de gestión de datos e incertidumbre', icono: ChartLine, color: 'var(--c4)' },
}
export const CODIGOS = Object.keys(COMPETENCIAS) as CodigoC[]
export const competenciaDe = (codigo: string) => codigo.slice(0, 2) as CodigoC

/** El color nunca va solo: azul y morado se confunden con daltonismo, por eso siempre hay icono o código. */
export function IconoCompetencia({ codigo, className }: { codigo: CodigoC; className?: string }) {
  const { icono: Icono, color } = COMPETENCIAS[codigo]
  return (
    <span className={cn('grid size-10 shrink-0 place-items-center rounded-lg text-white', className)} style={{ background: color }} aria-hidden>
      <Icono className="size-1/2" strokeWidth={2.4} />
    </span>
  )
}

export function CodigoDesempeno({ codigo, className }: { codigo: string; className?: string }) {
  const color = COMPETENCIAS[competenciaDe(codigo)].color
  return (
    <span
      className={cn('inline-flex shrink-0 items-center gap-1.5 rounded-md border px-1.5 py-0.5 font-heading text-xs font-medium tabular-nums', className)}
      style={{ borderColor: color }}
    >
      <span className="size-2 rounded-[3px]" style={{ background: color }} aria-hidden />
      {codigo}
    </span>
  )
}

const ESTILO_NIVEL: Record<Nivel, string> = {
  inicial: 'bg-peligro-suave text-destructive',
  en_proceso: 'bg-aviso-suave text-aviso',
  logrado: 'bg-exito-suave text-exito',
  destacado: 'bg-accent text-accent-foreground',
}
const ORDEN: Nivel[] = ['inicial', 'en_proceso', 'logrado', 'destacado']

/** Nivel con barras de señal: se distingue también sin color. */
export function Nivel({ nivel, className }: { nivel: Nivel | null | undefined; className?: string }) {
  if (!nivel) return <span className={cn('text-sm text-muted-foreground', className)}>Sin datos</span>
  const n = ORDEN.indexOf(nivel)
  return (
    <span className={cn('inline-flex items-center gap-1.5 rounded-full px-2.5 py-0.5 text-xs font-medium whitespace-nowrap', ESTILO_NIVEL[nivel], className)}>
      <svg viewBox="0 0 14 10" className="h-2.5 w-3.5" aria-hidden>
        {ORDEN.map((_, i) => <rect key={i} x={i * 3.6} y={7 - i * 2.2} width="2.6" height={3 + i * 2.2} rx="0.8" fill="currentColor" opacity={i <= n ? 1 : 0.28} />)}
      </svg>
      {NIVELES[nivel]}
    </span>
  )
}
