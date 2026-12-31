import { cn } from '@/lib/utils'
import {
  Award, Box, ChartLine, Compass, Flame, Footprints, Medal, Percent, Pizza, Puzzle, RefreshCcw, Swords, TrendingUp, Trophy, Variable, type LucideIcon,
} from 'lucide-react'

const ICONOS: Record<string, LucideIcon> = {
  footprints: Footprints, compass: Compass, pizza: Pizza, percent: Percent, variable: Variable, box: Box, 'chart-line': ChartLine,
  'refresh-ccw': RefreshCcw, flame: Flame, swords: Swords, 'trending-up': TrendingUp, medal: Medal, trophy: Trophy, puzzle: Puzzle,
}

export function IconoInsignia({ icono, className }: { icono: string; className?: string }) {
  const Icono = ICONOS[icono] ?? Award
  return <Icono className={className} aria-hidden />
}

/** Tejido de cada insignia: el cuarto superior izquierdo de 12 × 12 celdas (dos cifras octales por fila) y su color. */
const TEJIDOS: Record<string, [string, string]> = {
  'primer-paso': ['517534046613', 'c2'],
  'superando-errores': ['642633260733', 'c1'],
  'medalla-bronce': ['443532442353', 'c3'],
  'explorador-matematico': ['527054363713', 'c4'],
  'constancia-semanal': ['737133366263', 'c2'],
  'medalla-plata': ['653654541627', 'c1'],
  'dominio-fracciones': ['577254671741', 'c1'],
  'maestro-algebra': ['612737640247', 'c2'],
  'arquitecto-geometrico': ['442410270617', 'c3'],
  'analista-datos': ['762335060671', 'c4'],
  'experto-porcentajes': ['443574261767', 'c1'],
  'reto-superado': ['426072357665', 'c2'],
  'mejora-notable': ['632712670635', 'c4'],
  'medalla-oro': ['762351553713', 'c3'],
  'campeon-competencias': ['627273574373', 'c4'],
  'crucinumeros-10': ['702227724277', 'c3'],
  'crucinumeros-40': ['525277225277', 'c1'],
  'crucinumeros-77': ['777145557163', 'c2'],
}
const ESPEJO = [0, 1, 2, 3, 4, 5, 5, 4, 3, 2, 1, 0]

/** Es solo un dibujo: escribe siempre al lado si ya se obtuvo. */
export function TejidoInsignia({ codigo, obtenida, className }: { codigo: string; obtenida: boolean; className?: string }) {
  const [filas, tono] = TEJIDOS[codigo] ?? TEJIDOS['primer-paso']
  const color = obtenida ? `var(--${tono})` : 'var(--border)'
  const celdas = ESPEJO.flatMap((f, y) => ESPEJO.map((c, x) => (parseInt(filas.slice(2 * f, 2 * f + 2), 8) >> (5 - c)) & 1 ? `M${x} ${y}h1v1h-1z` : '')).join('')
  return (
    <svg viewBox="0 0 12 12" aria-hidden shapeRendering="crispEdges" className={cn('size-18 shrink-0 border-2', className)} style={obtenida ? { background: color, borderColor: color } : { borderColor: 'var(--input)' }}>
      <path d={celdas} fill={obtenida ? 'var(--card)' : color} />
    </svg>
  )
}
