import { toast } from 'sonner'

import type { InsigniaNueva } from '@/lib/tipos'
import { refrescar } from '@/lib/datos'
import { IconoInsignia } from './insignias'

/** Aviso breve de puntos e insignias nuevas. */
export function celebrar({ xp, insignias = [], mensaje }: { xp?: number; insignias?: InsigniaNueva[]; mensaje?: string }) {
  if (xp) toast.success(`${mensaje ? `${mensaje}: ` : ''}+${xp} puntos`)
  for (const i of insignias) {
    toast(`Nueva insignia: ${i.nombre}`, { description: i.descripcion, icon: <IconoInsignia icono={i.icono} className="size-5 text-aviso" />, duration: 7000 })
  }
  if (xp || insignias.length) void refrescar('/mi/inicio', '/mi/logros')
}
