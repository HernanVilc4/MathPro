import type { Solucion as DatosSolucion } from '@/lib/tipos'
import { Visual } from '@/visuales/Visual'
import { Texto } from './Texto'

export function Solucion({ solucion }: { solucion: DatosSolucion }) {
  return (
    <div className="grid gap-5 bg-muted p-4 text-foreground sm:p-5">
      <div>
        <p className="font-bold">Respuesta correcta</p>
        {solucion.respuesta.texto && <Texto className="mt-1 text-2xl font-extrabold">{solucion.respuesta.texto}</Texto>}
        {solucion.respuesta.visual && <Visual datos={solucion.respuesta.visual} className="mt-2 justify-items-start" />}
      </div>
      <div>
        <p className="mb-2 font-bold">Procedimiento</p>
        <ol className="grid">
          {solucion.procedimiento.map((p, i) => (
            <li key={i} className="flex gap-3 border-t py-2.5">
              <strong className="w-5 shrink-0 leading-relaxed tabular-nums">{i + 1}</strong>
              <Texto className="min-w-0 flex-1">{p}</Texto>
            </li>
          ))}
        </ol>
      </div>
      {solucion.explicacion && (
        <div>
          <p className="mb-1 font-bold">Por qué funciona</p>
          <Texto>{solucion.explicacion}</Texto>
        </div>
      )}
    </div>
  )
}
