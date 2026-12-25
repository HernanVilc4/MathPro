import { Check } from 'lucide-react'

import { cn } from '@/lib/utils'

const DIAS = ['lunes', 'martes', 'miércoles', 'jueves', 'viernes', 'sábado', 'domingo']

/** Días de esta semana con estudio, sobre un fondo de color. */
export function Semana({ dias }: { dias: boolean[] }) {
  const hechos = DIAS.filter((_, i) => dias[i])
  return (
    <div role="img" aria-label={hechos.length ? `Esta semana estudiaste: ${hechos.join(', ')}` : 'Esta semana aún no estudias'} className="flex w-full max-w-65 justify-between">
      {DIAS.map((dia, i) => (
        <span key={dia} className="grid justify-items-center gap-1 text-[0.8rem] leading-4 font-semibold uppercase">
          <span className={cn('grid size-4.5 place-items-center border-2 border-white', dias[i] && 'bg-white text-cochinilla')}>{dias[i] && <Check className="size-3.5" strokeWidth={4} />}</span>
          {dia[0]}
        </span>
      ))}
    </div>
  )
}
