import type { Solucion as DatosSolucion } from '@/lib/tipos'
import { Visual } from '@/visuales/Visual'
import { Texto } from './Texto'

export function Solucion({ solucion }: { solucion: DatosSolucion }) {
  return (
    <div className="grid gap-4 text-foreground">
      <div>
        <p className="font-heading text-xl font-extrabold [font-stretch:125%]">Así se resuelve</p>
        <div className="mt-1 flex flex-wrap items-baseline gap-x-2">
          <p>Respuesta:</p>
          {solucion.respuesta.texto && <Texto className="font-heading text-2xl font-extrabold [font-stretch:125%]">{solucion.respuesta.texto}</Texto>}
        </div>
        {solucion.respuesta.visual && <Visual datos={solucion.respuesta.visual} className="mt-2 justify-items-start" />}
      </div>
      <ol className="grid gap-2.5">
        {solucion.procedimiento.map((p, i) => (
          <li key={i} className="flex gap-3">
            <strong className="grid size-7 shrink-0 place-items-center bg-petroleo text-sm text-white tabular-nums">{i + 1}</strong>
            <Texto className="min-w-0 flex-1">{p}</Texto>
          </li>
        ))}
      </ol>
      {solucion.explicacion && <Texto className="bg-muted p-4">{solucion.explicacion}</Texto>}
    </div>
  )
}
