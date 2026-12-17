import type { Solucion as DatosSolucion } from '@/lib/tipos'
import { Visual } from '@/visuales/Visual'
import { Texto } from './Texto'

export function Solucion({ solucion }: { solucion: DatosSolucion }) {
  return (
    <div className="grid gap-4 rounded-lg bg-muted p-4">
      <div>
        <p className="text-sm font-medium text-muted-foreground">Respuesta correcta</p>
        {solucion.respuesta.texto && <Texto className="text-lg font-medium">{solucion.respuesta.texto}</Texto>}
        {solucion.respuesta.visual && <Visual datos={solucion.respuesta.visual} className="mt-2 justify-items-start" />}
      </div>
      <div>
        <p className="mb-2 text-sm font-medium text-muted-foreground">Procedimiento</p>
        <ol className="grid gap-2">
          {solucion.procedimiento.map((p, i) => (
            <li key={i} className="flex gap-3">
              <span className="grid size-6 shrink-0 place-items-center rounded-full bg-card font-heading text-xs font-medium">{i + 1}</span>
              <Texto className="min-w-0 flex-1">{p}</Texto>
            </li>
          ))}
        </ol>
      </div>
      {solucion.explicacion && (
        <div>
          <p className="mb-1 text-sm font-medium text-muted-foreground">Por qué funciona</p>
          <Texto>{solucion.explicacion}</Texto>
        </div>
      )}
    </div>
  )
}
