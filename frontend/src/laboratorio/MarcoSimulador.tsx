import { Check, Lightbulb } from 'lucide-react'
import { useEffect, useState } from 'react'
import { Link } from 'react-router'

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
      <div className="grid [--lado:1.25rem] @min-[54rem]:grid-cols-[minmax(0,1.46fr)_minmax(0,1fr)] @min-[54rem]:[--lado:2.5rem]">
        <s.Vista estado={estado} cambiar={cambiar} />
      </div>
      <div className="flex flex-wrap gap-x-12 gap-y-5.5 border-t-3 border-foreground px-5 pt-6.5 pb-8.5 @min-[54rem]:px-10">
        <section aria-labelledby={`retos-${s.id}`} className="min-w-0 flex-[2_1_min(32.5rem,100%)]">
          <div className="flex flex-wrap items-center justify-between gap-2">
            <h2 id={`retos-${s.id}`} className="text-[1.375rem] leading-7 font-extrabold tracking-tight">Actividades</h2>
            <Button variant="link" className="px-0 text-base font-semibold text-foreground" onClick={() => { setEstado(s.inicial); setAviso(null) }}>Reiniciar simulador</Button>
          </div>
          {error && <p className="mt-2 font-semibold text-aviso">{error.message}</p>}
          <ol className="mt-3 grid gap-2">
            {s.retos.map((r, i) => {
              const hecho = logrados.includes(`reto-${i + 1}`)
              return (
                <li key={i}>
                  <button
                    type="button" aria-pressed={reto === i} onClick={() => { setReto(i); setAviso(null) }}
                    className={cn('grid w-full grid-cols-[1.5rem_minmax(0,1fr)] gap-2.5 border-3 bg-card px-3.5 py-3 text-left', reto === i ? 'border-foreground' : 'hover:border-input')}
                  >
                    <strong className="font-heading text-lg leading-6 [font-stretch:125%]">{i + 1}</strong>
                    <span>
                      {junto(r.texto)}
                      {hecho && <strong className="mt-0.5 flex items-center gap-1.5 text-exito"><Check className="size-4.5" aria-hidden />Lograda</strong>}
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
          <Button size="lg" className="mt-3.5 h-14 px-6 max-sm:w-full" onClick={comprobar} disabled={registrar.isPending}>Comprobar actividad {reto + 1}</Button>
        </section>
        <section aria-labelledby={`guia-${s.id}`} className="min-w-0 flex-[1_1_18rem]">
          <h2 id={`guia-${s.id}`} className="text-[1.375rem] leading-7 font-extrabold tracking-tight">Qué observar</h2>
          <ul className="mt-3 grid list-disc gap-2 pl-5">{s.guia.map((g) => <li key={g}>{junto(g)}</li>)}</ul>
          <Button asChild variant="link" className="mt-3 px-0 text-base font-semibold text-foreground"><Link to="/laboratorio">Todos los simuladores</Link></Button>
        </section>
      </div>
    </div>
  )
}
