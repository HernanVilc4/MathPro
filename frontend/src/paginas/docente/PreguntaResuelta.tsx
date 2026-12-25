import { Check } from 'lucide-react'

import { Solucion } from '@/comun/Solucion'
import { Texto } from '@/comun/Texto'
import { ERRORES, type Contenido } from '@/lib/tiposPersonal'
import { cn } from '@/lib/utils'
import { Visual } from '@/visuales/Visual'

/** Vista del personal: alternativas con el error que delata cada una, pistas y procedimiento. */
export function PreguntaResuelta({ c }: { c: Contenido }) {
  const correcta = c.alternativas.find((a) => a.es_correcta)
  return (
    <>
      {c.alternativas.length > 0 && (
        <ul className="grid gap-2 sm:grid-cols-2">
          {c.alternativas.map((a, i) => (
            <li key={i} className={cn('border-2 border-border p-3', a.es_correcta && 'border-exito bg-exito-suave')}>
              <span className="flex items-center gap-2">{a.es_correcta && <Check className="size-4 text-exito" aria-label="Correcta" />}<Texto linea className="font-semibold">{a.texto}</Texto></span>
              {a.visual && <Visual datos={a.visual} />}
              {!a.es_correcta && a.tipo_error && <span className="mt-1 block text-sm text-muted-foreground">{ERRORES[a.tipo_error]}</span>}
            </li>
          ))}
        </ul>
      )}
      <Solucion
        solucion={{
          respuesta: correcta ? { texto: correcta.texto, visual: correcta.visual } : { texto: `${c.respuesta} ${c.unidad}`.trim(), visual: null },
          procedimiento: c.procedimiento, explicacion: c.explicacion,
        }}
      />
      {c.pistas.length > 0 && <div><p className="font-bold">Pistas</p><ol className="mt-1 grid list-decimal gap-1 pl-5">{c.pistas.map((p, i) => <li key={i}><Texto linea>{p}</Texto></li>)}</ol></div>}
    </>
  )
}
