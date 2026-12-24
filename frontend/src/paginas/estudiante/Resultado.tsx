import { Check, CircleSlash, X } from 'lucide-react'

import { Texto } from '@/comun/Texto'
import { Solucion } from '@/comun/Solucion'
import { Anillo, Barra, Encabezado, Indicador, Panel } from '@/comun/bloques'
import { CODIGOS, CodigoDesempeno, COMPETENCIAS, IconoCompetencia, Nivel, TEMAS } from '@/comun/competencias'
import { fecha, num, porc, reloj } from '@/lib/formato'
import type { RespuestaDetalle, Resultado } from '@/lib/tipos'
import { Visual } from '@/visuales/Visual'

export function Respuestas({ respuestas }: { respuestas: RespuestaDetalle[] }) {
  return (
    <ul className="grid gap-3">
      {respuestas.map((r) => (
        <li key={r.orden}>
          <details className="group rounded-lg border">
            <summary className="flex cursor-pointer items-start gap-3 p-3 outline-none focus-visible:ring-3 focus-visible:ring-ring/50">
              {r.es_correcta ? <Check className="mt-0.5 size-5 shrink-0 text-exito" aria-label="Correcta" /> : r.es_correcta === false ? <X className="mt-0.5 size-5 shrink-0 text-destructive" aria-label="Incorrecta" /> : <CircleSlash className="mt-0.5 size-5 shrink-0 text-muted-foreground" aria-label="Omitida" />}
              <span className="min-w-0 flex-1"><span className="font-heading text-sm text-muted-foreground">{r.orden}. </span><Texto linea className="line-clamp-2 group-open:line-clamp-none">{r.enunciado}</Texto></span>
              <CodigoDesempeno codigo={r.desempeno} />
            </summary>
            <div className="grid gap-4 border-t p-4">
              {r.visual && <Visual datos={r.visual} />}
              <div>
                <p className="text-sm text-muted-foreground">Respondió</p>
                {r.respondio ? <Texto className="font-medium">{r.respondio}</Texto> : !r.respondio_visual && <p>Sin respuesta</p>}
                {r.respondio_visual && <Visual datos={r.respondio_visual} className="justify-items-start" />}
              </div>
              <Solucion solucion={r.solucion} />
            </div>
          </details>
        </li>
      ))}
    </ul>
  )
}

export function VerResultado({ r, nombre }: { r: Resultado; nombre?: string }) {
  const oficial = r.tipo !== 'docente'
  return (
    <>
      <Encabezado titulo={nombre ? `${nombre}: ${r.titulo}` : r.titulo}>
        Entregado el {fecha(r.fin, 'hora')}{r.estado === 'vencido' && ' al terminar el tiempo'} · versión {r.version}
      </Encabezado>
      <div className="grid gap-6">
        <div className="grid gap-4 md:grid-cols-[auto_1fr]">
          <Panel className="flex items-center gap-5">
            <Anillo valor={r.porcentaje} etiqueta="Porcentaje obtenido" className="size-32"><span className="text-3xl">{num(r.nota, 2)}</span><span className="block text-xs font-normal text-muted-foreground">de 20</span></Anillo>
            <div className="grid gap-1.5"><p className="text-sm text-muted-foreground">Resultado</p><p className="font-heading text-xl font-semibold">{porc(r.porcentaje, 1)}</p><Nivel nivel={r.nivel} /></div>
          </Panel>
          <div className="grid grid-cols-2 gap-3 sm:grid-cols-4">
            <Indicador etiqueta="Correctas" valor={r.total.correctas} />
            <Indicador etiqueta="Incorrectas" valor={r.total.incorrectas} />
            <Indicador etiqueta="Sin responder" valor={r.total.omitidas} />
            <Indicador etiqueta="Tiempo" valor={reloj(r.segundos)} />
          </div>
        </div>
        <div className="grid gap-4 md:grid-cols-2">
          {CODIGOS.filter((c) => r.competencias[c]).map((c) => {
            const g = r.competencias[c]!
            return (
              <Panel key={c}>
                <div className="flex items-center gap-3">
                  <IconoCompetencia codigo={c} />
                  <div className="min-w-0 flex-1"><h2 className="font-medium">{COMPETENCIAS[c].nombre}</h2><p className="text-sm text-muted-foreground">{g.correctas} de {g.correctas + g.incorrectas + g.omitidas} correctas</p></div>
                  <div className="text-right"><p className="font-heading text-xl font-semibold tabular-nums">{porc(g.porcentaje)}</p><Nivel nivel={g.nivel} /></div>
                </div>
                <ul className="mt-4 grid gap-2.5">
                  {Object.entries(r.desempenos).filter(([d]) => d.startsWith(c)).map(([d, x]) => (
                    <li key={d} className="grid gap-1 text-sm">
                      <span className="flex items-center gap-2"><CodigoDesempeno codigo={d} /><span className="min-w-0 flex-1">{TEMAS[d]?.nombre}</span><span className="tabular-nums">{porc(x.porcentaje)}</span></span>
                      <Barra valor={x.porcentaje} color={COMPETENCIAS[c].color} etiqueta={`Resultado en ${TEMAS[d]?.nombre ?? d}`} />
                    </li>
                  ))}
                </ul>
              </Panel>
            )
          })}
        </div>
        {oficial && (
          <p className="rounded-lg bg-muted p-4 text-sm">
            Cada tema tuvo pocas preguntas, así que este nivel todavía puede cambiar: se confirma con la práctica.
            {r.dificultades.length > 0 && ` Conviene empezar por ${r.dificultades.length === 1 ? 'este tema' : `estos ${r.dificultades.length} temas`}: ${r.dificultades.map((d) => TEMAS[d]?.nombre ?? d).join(', ')}.`}
          </p>
        )}
        {r.respuestas && <Panel titulo="Respuestas y procedimiento"><Respuestas respuestas={r.respuestas} /></Panel>}
      </div>
    </>
  )
}
