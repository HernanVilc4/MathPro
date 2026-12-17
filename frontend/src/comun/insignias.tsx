import {
  Award, Box, ChartLine, Compass, Flame, Footprints, Medal, Percent, Pizza, RefreshCcw, Swords, TrendingUp, Trophy, Variable, type LucideIcon,
} from 'lucide-react'

const ICONOS: Record<string, LucideIcon> = {
  footprints: Footprints, compass: Compass, pizza: Pizza, percent: Percent, variable: Variable, box: Box, 'chart-line': ChartLine,
  'refresh-ccw': RefreshCcw, flame: Flame, swords: Swords, 'trending-up': TrendingUp, medal: Medal, trophy: Trophy,
}

export function IconoInsignia({ icono, className }: { icono: string; className?: string }) {
  const Icono = ICONOS[icono] ?? Award
  return <Icono className={className} aria-hidden />
}
