import { Check, Lightbulb, RotateCcw } from 'lucide-react'
import { useEffect, useState } from 'react'

import { Button } from '@/components/ui/button'
import { ErrorCarga, Cargando } from '@/comun/estados'
import { celebrar } from '@/comun/celebrar'
import { ErrorApi, api } from '@/lib/api'
import { useAccion, useDatos } from '@/lib/datos'
import type { InsigniaNueva } from '@/lib/tipos'
import { cn } from '@/lib/utils'
import { CARGADORES, CATALOGO } from './catalogo'
import type { PropsVista, Simulador } from './tipos'

export function Simular({ id }: { id: string }) {
  const [cargado, setCargado] = useState<Simulador | null>(null)
  const [error, setError] = useState(false)
  const competencia = CATALOGO.find((s) => s.id === id)?.desempeno.slice(0, 2) ?? 'C1'
  useEffect(() => {
    let vigente = true
    setCargado(null)
    CARGADORES[competencia]().then(
      (m) => vigente && setCargado(m.default.find((s) => s.id === id) ?? null),
      () => vigente && setError(true),
    )
    return () => { vigente = false }
  }, [id, competencia])
  if (error) return <ErrorCarga error={new ErrorApi(0, '', 'No se pudo cargar el simulador. Revisa tu conexión.')} reintentar={() => location.reload()} />
  return cargado ? <Marco key={cargado.id} simulador={cargado} /> : <Cargando filas={1} />
}

/** «20 %» y «S/ 12» no se parten al final de la línea. */
const junto = (texto: string) => texto.replace(/(\d) %/g, '$1\u00a0%').replace(/S\/ /g, 'S/\u00a0')

function Marco({ simulador: s }: { simulador: Simulador }) {
  const [estado, setEstado] = useState(s.inicial)
  const [reto, setReto] = useState(0)
  const [aviso, setAviso] = useState<{ bien: boolean; texto: string } | null>(null)
  const { data: hechos, error } = useDatos<Record<string, string[]>>('/mi/laboratorio')
  const logrados = hechos?.[s.id] ?? []
  const registrar = useAccion(
    (n: number) => api.post<{ xp: number; insignias: InsigniaNueva[] }>('/mi/laboratorio', { simulador: s.id, reto: `reto-${n + 1}`, desempeno: s.desempeno }),
    {
      refresca: ['/mi/'],
      alTerminar: (r) => celebrar({ xp: r.xp, insignias: r.insignias, mensaje: 'Reto completado' }),
    },
  )
  const cambiar: PropsVista<object>['cambiar'] = (c) => {
    setAviso(null)
    setEstado((e: object) => ({ ...e, ...(typeof c === 'function' ? c(e) : c) }))
  }
  const comprobar = () => {
    const bien = s.retos[reto].cumple(estado)
    setAviso({ bien, texto: bien ? '¡Lo lograste! El simulador cumple la condición.' : s.retos[reto].ayuda })
    if (bien && !logrados.includes(`reto-${reto + 1}`)) registrar.mutate(reto)
  }
  return (
    <div className="@container">
      <div className="grid [--lado:1.25rem] @min-[54rem]:grid-cols-[minmax(0,1.46fr)_minmax(0,1fr)] @min-[54rem]:grid-rows-[auto_1fr] @min-[54rem]:[--lado:2.5rem]">
        <s.Vista estado={estado} cambiar={cambiar} />
        <div className="grid min-w-0 content-start gap-4.5 px-(--lado) pt-4.5 pb-7">
          <div className="grid gap-2 bg-muted px-4 py-3.5">
            <p className="text-[1.05rem] leading-6 font-semibold">{junto(s.descripcion)}</p>
            <ul className="grid list-disc gap-1 pl-5">{s.guia.map((g) => <li key={g}>{junto(g)}</li>)}</ul>
          </div>
          <section aria-labelledby={`retos-${s.id}`}>
            <h3 id={`retos-${s.id}`} className="text-[1.3rem] leading-6.5 font-extrabold">Actividades</h3>
            {error && <p className="mt-2 font-semibold text-aviso">{error.message}</p>}
            <ol className="mt-3 grid gap-2">
              {s.retos.map((r, i) => {
                const hecho = logrados.includes(`reto-${i + 1}`)
                return (
                  <li key={i}>
                    <button
                      type="button" aria-pressed={reto === i} onClick={() => { setReto(i); setAviso(null) }}
                      className={cn('grid w-full grid-cols-[1.6rem_minmax(0,1fr)] gap-2.5 border-3 border-transparent bg-card px-3 py-2.5 text-left', reto === i ? 'border-foreground' : 'hover:border-border')}
                    >
                      <strong className="text-lg leading-6">{i + 1}</strong>
                      <span>
                        {junto(r.texto)}
                        {hechos && <strong className={cn('mt-0.5 flex items-center gap-1.5 text-[0.95rem]', hecho && 'text-exito')}>{hecho && <Check className="size-4.5" aria-hidden />}{hecho ? 'Lograda' : 'Por lograr'}</strong>}
                      </span>
                    </button>
                  </li>
                )
              })}
            </ol>
            <div aria-live="polite">
              {aviso && (
                <p className={cn('mt-3 flex items-start gap-2 px-3.5 py-3 font-semibold', aviso.bien ? 'bg-exito-suave text-exito' : 'bg-aviso-suave text-aviso')}>
                  {aviso.bien ? <Check className="mt-0.5 size-5 shrink-0" aria-hidden /> : <Lightbulb className="mt-0.5 size-5 shrink-0" aria-hidden />}{junto(aviso.texto)}
                </p>
              )}
            </div>
            <Button size="lg" className="mt-3 w-full" onClick={comprobar} disabled={registrar.isPending}><Check /> Comprobar actividad {reto + 1}</Button>
            <Button variant="outline" className="mt-2 w-full" onClick={() => { setEstado(s.inicial); setAviso(null) }}><RotateCcw /> Reiniciar simulador</Button>
          </section>
        </div>
      </div>
    </div>
  )
}
