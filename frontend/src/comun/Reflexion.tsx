import { useId, useState } from 'react'

import { Button } from '@/components/ui/button'
import type { DatosReflexion } from '@/lib/tipos'

/** Después del primer error y antes de la pista: que piense qué hizo. `alElegir` deja seguir. */
export function Reflexion({ datos: { opciones, fue, pregunta }, enEquipo, alElegir }: { datos: DatosReflexion; enEquipo?: boolean; alElegir: (texto: string) => void }) {
  const [elegida, setElegida] = useState<string | null>(null)
  const id = useId()
  if (elegida) {
    return (
      <div role="status" className="grid gap-1.5 bg-aviso-suave p-4.5">
        {fue && <p className="font-bold">{elegida === fue ? 'Bien visto, parece que fue eso:' : 'Parece que fue esto:'} «{fue}»</p>}
        {!fue && <p className="font-bold">Compara tu respuesta con lo que sigue y busca dónde cambió.</p>}
        {pregunta && <p className="text-lg">{pregunta}</p>}
      </div>
    )
  }
  return (
    <section aria-labelledby={id} className="grid gap-3 border-3 border-foreground p-4.5">
      <h2 id={id} className="text-lg leading-6 font-bold [font-stretch:100%]">{enEquipo ? '¿Qué creen que pasó?' : '¿Qué crees que hiciste?'}</h2>
      <div className="grid gap-2">
        {opciones.map((o) => (
          <Button key={o} type="button" variant="outline" className="h-auto min-h-12 justify-start py-2 text-left text-base whitespace-normal" onClick={() => { setElegida(o); alElegir(o) }}>{o}</Button>
        ))}
      </div>
    </section>
  )
}
