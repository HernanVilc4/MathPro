import { Check, CircleSlash, RotateCcw } from 'lucide-react'
import type { ReactNode } from 'react'

import { Texto } from '@/comun/Texto'
import { Solucion } from '@/comun/Solucion'
import { Barra, Encabezado, Portada } from '@/comun/bloques'
import { CODIGOS, CodigoDesempeno, COMPETENCIAS, Nivel, TEMAS } from '@/comun/competencias'
import { fecha, num, porc, reloj } from '@/lib/formato'
import type { RespuestaDetalle, Resultado } from '@/lib/tipos'
import { Visual } from '@/visuales/Visual'

const cuantas = (g: { correctas: number; incorrectas: number; omitidas: number }) => g.correctas + g.incorrectas + g.omitidas
const lista = new Intl.ListFormat('es')

function Respuestas({ respuestas }: { respuestas: RespuestaDetalle[] }) {
  return (
    <ul className="border-t-3 border-foreground">
      {respuestas.map((r) => (
        <li key={r.orden} className="border-b">
          <details className="group">
            <summary className="flex min-h-13 cursor-pointer items-start gap-3 py-3.5">
              {r.es_correcta ? <Check className="mt-0.5 size-5 shrink-0 text-exito" strokeWidth={3} aria-label="Correcta" /> : r.es_correcta === false ? <RotateCcw className="mt-0.5 size-5 shrink-0 text-aviso" strokeWidth={2.5} aria-label="Por revisar" /> : <CircleSlash className="mt-0.5 size-5 shrink-0 text-muted-foreground" aria-label="Sin responder" />}
              <span className="font-bold">{r.orden}.</span>
              <Texto linea className="line-clamp-2 min-w-0 flex-1 group-open:line-clamp-none">{r.enunciado}</Texto>
              <CodigoDesempeno codigo={r.desempeno} />
            </summary>
            <div className="grid gap-4 pb-5 sm:pl-8">
              {r.visual && <Visual datos={r.visual} />}
              <div>
                <p className="text-muted-foreground">Respondió</p>
                {r.respondio ? <Texto className="font-semibold">{r.respondio}</Texto> : !r.respondio_visual && <p>Sin respuesta</p>}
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

function Dato({ valor, children }: { valor: number; children: string }) {
  return (
    <div className="flex flex-col-reverse">
      <dt className="leading-snug">{children}</dt>
      <dd className="font-heading text-[1.75rem] leading-8 font-black [font-stretch:125%]">{valor}</dd>
    </div>
  )
}

/** `nombre`: el del estudiante, cuando lo mira su docente. `children`: los botones para seguir. */
export function VerResultado({ r, nombre, children }: { r: Resultado; nombre?: string; children?: ReactNode }) {
  const oficial = r.tipo !== 'docente'
  const dosPorTema = Object.values(r.desempenos).every((g) => cuantas(g) === 2)
  // El mismo orden de la ruta: de menor a mayor porcentaje.
  const propioPretest = r.tipo === 'pretest' && !nombre
  const reforzar = [...r.dificultades].sort((a, b) => r.desempenos[a].porcentaje - r.desempenos[b].porcentaje).map((d) => TEMAS[d]?.nombre ?? d).slice(0, propioPretest ? 3 : undefined)
  const acciones = children && <div className="flex flex-wrap gap-2.5">{children}</div>
  return (
    <>
      <Encabezado titulo={nombre ? `${nombre}: ${r.titulo}` : r.titulo}>
        Entregado el {fecha(r.fin, 'hora')}{r.estado === 'vencido' && ' al terminar el tiempo'}.{dosPorTema && ' Dos preguntas por tema.'} Versión {r.version}.
      </Encabezado>
      <Portada className="flex flex-wrap items-center gap-x-14 gap-y-5.5 lg:pt-7 lg:pb-8">
        <div>
          <p className="font-heading text-[4rem] leading-none font-black tracking-[-0.03em] [font-stretch:125%] lg:text-[5.75rem]">{num(r.nota, 2)}<span className="text-2xl font-bold tracking-normal"> de 20</span></p>
          {r.tipo === 'pretest' && <p className="mt-2 text-lg font-semibold">{nombre ? 'Punto de partida. No es una nota del curso.' : 'Tu punto de partida. No es una nota del curso.'}</p>}
          <p className="mt-2 flex flex-wrap items-center gap-2.5"><strong>{porc(r.porcentaje, 1)}</strong><Nivel nivel={r.nivel} /><span>Tiempo: {reloj(r.segundos)}</span></p>
        </div>
        <dl className="flex flex-wrap gap-x-6 gap-y-3">
          <Dato valor={r.total.correctas}>correctas</Dato>
          <Dato valor={r.total.incorrectas}>por revisar</Dato>
          <Dato valor={r.total.omitidas}>en blanco</Dato>
        </dl>
      </Portada>
      <div className="mt-6.5 grid gap-x-11 gap-y-7.5 md:grid-cols-2">
        {CODIGOS.filter((c) => r.competencias[c]).map((c) => {
          const g = r.competencias[c]!
          const { nombre: titulo, icono: Icono, color } = COMPETENCIAS[c]
          return (
            <section key={c}>
              <div className="flex flex-wrap items-center gap-2.5 border-b-3 border-foreground pb-2">
                <Icono className="size-6 shrink-0" strokeWidth={2.4} style={{ color }} aria-hidden />
                <h2 className="min-w-0 flex-1 text-lg leading-6 font-extrabold [font-stretch:100%]">{titulo}</h2>
                <span className="max-xl:order-last max-xl:-mt-1.5 max-xl:basis-full max-xl:pl-8.5"><Nivel nivel={g.nivel} /></span>
                <strong className="min-w-16 text-right font-heading text-[1.35rem] whitespace-nowrap [font-stretch:125%]">{porc(g.porcentaje)}</strong>
              </div>
              <ul>
                {Object.entries(r.desempenos).filter(([d]) => d.startsWith(c)).map(([d, x]) => {
                  const n = cuantas(x)
                  return (
                    <li key={d} className="flex min-h-10.5 items-center gap-2.5 border-b py-1 leading-5">
                      {nombre && <CodigoDesempeno codigo={d} />}
                      <span className="min-w-0 flex-1">{TEMAS[d]?.nombre ?? d}</span>
                      {n > 5
                        ? <Barra valor={x.porcentaje} color={color} etiqueta={`Resultado en ${TEMAS[d]?.nombre ?? d}`} className="w-20" />
                        : <span aria-hidden className="flex gap-1">{Array.from({ length: n }, (_, i) => <span key={i} className="h-4 w-6 border-2" style={{ borderColor: color, background: i < x.correctas ? color : undefined }} />)}</span>}
                      <span className="min-w-14 text-right font-semibold whitespace-nowrap">{x.correctas} de {n}</span>
                    </li>
                  )
                })}
              </ul>
            </section>
          )
        })}
      </div>
      {oficial
        ? (
          <div className="mt-7 flex flex-wrap items-center gap-x-8 gap-y-4 bg-muted p-5">
            <p className="min-w-0 flex-[1_1_20rem] text-[1.05rem] leading-relaxed">
              {reforzar.length > 0 && <><strong>{propioPretest ? 'Tu ruta empieza por lo que más te ayuda:' : 'Conviene reforzar:'}</strong> {lista.format(reforzar)}. </>}
              {dosPorTema ? 'Dos preguntas por tema no bastan' : 'Cada tema tuvo pocas preguntas'}, así que la práctica confirma {nombre ? 'el' : 'tu'} nivel.
            </p>
            {acciones}
          </div>
        )
        : <div className="mt-7">{acciones}</div>}
      {nombre && r.respuestas && (
        <section className="mt-8">
          <h2 className="mb-3 text-xl font-extrabold tracking-tight">Respuestas y procedimiento</h2>
          <Respuestas respuestas={r.respuestas} />
        </section>
      )}
    </>
  )
}
