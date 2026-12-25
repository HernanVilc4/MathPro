import { useState } from 'react'
import { Link } from 'react-router'

import { Badge } from '@/components/ui/badge'
import { Button } from '@/components/ui/button'
import { Solucion } from '@/comun/Solucion'
import { Texto } from '@/comun/Texto'
import { Encabezado } from '@/comun/bloques'
import { CodigoDesempeno } from '@/comun/competencias'
import type { RespuestaDetalle, Resultado } from '@/lib/tipos'
import { Visual } from '@/visuales/Visual'

const GRUPOS = [
  { texto: 'Correcta', tono: 'bg-exito-suave text-exito', es: (r: RespuestaDetalle) => r.es_correcta === true },
  { texto: 'Por revisar', tono: 'bg-aviso-suave text-aviso', es: (r: RespuestaDetalle) => r.es_correcta === false },
  { texto: 'En blanco', tono: 'bg-muted text-foreground', es: (r: RespuestaDetalle) => r.es_correcta === null },
]

/** Lo que respondió en una evaluación de su docente. Los exámenes oficiales no envían `respuestas`. */
export function MisRespuestas({ r, respuestas }: { r: Resultado; respuestas: RespuestaDetalle[] }) {
  const [filtro, setFiltro] = useState<string | null>(null)
  const opciones = [{ texto: null, n: respuestas.length }, ...GRUPOS.slice(1).map((g) => ({ texto: g.texto, n: respuestas.filter(g.es).length }))]
  const visibles = respuestas.map((p) => ({ p, grupo: GRUPOS.find((g) => g.es(p))! })).filter(({ grupo }) => !filtro || grupo.texto === filtro)
  return (
    <>
      <Encabezado titulo="Tus respuestas">{r.titulo}. Mira cómo se resuelve cada una.</Encabezado>
      <div className="max-w-225 pt-5">
        <div role="group" aria-label="Mostrar" className="mb-5 flex flex-wrap gap-2">
          {opciones.map((o) => <Button key={o.texto} variant={filtro === o.texto ? 'default' : 'outline'} aria-pressed={filtro === o.texto} disabled={!o.n} onClick={() => setFiltro(o.texto)}>{o.texto ?? 'Todas'} ({o.n})</Button>)}
        </div>
        <ol>
          {visibles.map(({ p, grupo }) => (
            <li key={p.orden} className="grid gap-2.5 border-t-3 border-foreground py-5">
              <div className="flex flex-wrap items-center gap-3">
                <strong className="font-heading text-xl font-extrabold [font-stretch:125%]"><span className="sr-only">Pregunta </span>{p.orden}</strong>
                <CodigoDesempeno codigo={p.desempeno} />
                <Badge className={grupo.tono}>{grupo.texto}</Badge>
              </div>
              <Texto className="text-lg font-semibold">{p.enunciado}</Texto>
              {p.visual && <Visual datos={p.visual} />}
              <div>Respondiste: {p.respondio ? <Texto linea className="font-bold">{p.respondio}</Texto> : !p.respondio_visual && <strong>En blanco</strong>}{p.respondio_visual && <Visual datos={p.respondio_visual} className="justify-items-start" />}</div>
              <details>
                <summary className="flex min-h-11 w-fit cursor-pointer items-center font-semibold underline underline-offset-3">Ver procedimiento</summary>
                <div className="mt-2 bg-card p-4 sm:p-5"><Solucion solucion={p.solucion} /></div>
              </details>
            </li>
          ))}
        </ol>
        <Button asChild variant="outline" className="mt-2 px-5 text-base"><Link to={`/rendir/${r.id}`}>Volver a mi resultado</Link></Button>
      </div>
    </>
  )
}
