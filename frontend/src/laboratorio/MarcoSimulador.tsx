import { Check, FlaskConical, Lightbulb, RotateCcw } from 'lucide-react'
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

function Marco({ simulador: s }: { simulador: Simulador }) {
  const [estado, setEstado] = useState(s.inicial)
  const [reto, setReto] = useState(0)
  const [aviso, setAviso] = useState<{ bien: boolean; texto: string } | null>(null)
  const { data: hechos } = useDatos<Record<string, string[]>>('/mi/laboratorio')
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
    <div className="grid gap-5">
      <div className="grid gap-2 rounded-xl bg-secondary p-4 text-secondary-foreground">
        <p className="font-medium">{s.descripcion}</p>
        <ul className="grid list-disc gap-1 pl-5 text-sm">{s.guia.map((g) => <li key={g}>{g}</li>)}</ul>
      </div>
      <s.Vista estado={estado} cambiar={cambiar} />
      <section aria-labelledby={`retos-${s.id}`} className="grid gap-3 rounded-xl border bg-card p-4">
        <div className="flex flex-wrap items-center justify-between gap-2">
          <h3 id={`retos-${s.id}`} className="flex items-center gap-2 font-medium"><FlaskConical className="size-5 text-primary" aria-hidden /> Actividades guiadas</h3>
          <Button variant="ghost" size="sm" onClick={() => { setEstado(s.inicial); setAviso(null) }}><RotateCcw /> Reiniciar simulador</Button>
        </div>
        <ol className="grid gap-2">
          {s.retos.map((r, i) => {
            const hecho = logrados.includes(`reto-${i + 1}`)
            return (
              <li key={i}>
                <button
                  type="button" aria-pressed={reto === i} onClick={() => { setReto(i); setAviso(null) }}
                  className={cn('flex w-full items-start gap-3 rounded-lg border p-3 text-left outline-none focus-visible:ring-3 focus-visible:ring-ring/50', reto === i && 'border-primary bg-accent')}
                >
                  <span className={cn('grid size-6 shrink-0 place-items-center rounded-full border font-heading text-xs', hecho && 'border-exito bg-exito text-card')}>
                    {hecho ? <Check className="size-4" aria-label="Completado" /> : i + 1}
                  </span>
                  <span>{r.texto}</span>
                </button>
              </li>
            )
          })}
        </ol>
        <div className="flex flex-wrap items-center gap-3" aria-live="polite">
          <Button onClick={comprobar} disabled={registrar.isPending}><Check /> Comprobar actividad {reto + 1}</Button>
          {aviso && (
            <p className={cn('flex items-center gap-2 text-sm font-medium', aviso.bien ? 'text-exito' : 'text-aviso')}>
              {aviso.bien ? <Check className="size-4" aria-hidden /> : <Lightbulb className="size-4 shrink-0" aria-hidden />}{aviso.texto}
            </p>
          )}
        </div>
      </section>
    </div>
  )
}
