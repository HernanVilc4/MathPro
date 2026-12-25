import { CircleAlert, CloudOff, LoaderCircle, RotateCcw, type LucideIcon } from 'lucide-react'
import { type ReactNode } from 'react'

import { Button } from '@/components/ui/button'
import type { ErrorApi } from '@/lib/api'
import { cn } from '@/lib/utils'
import { Isotipo } from './Logo'

/** Plano pequeño: la curva se traza una y otra vez mientras carga. Sin curva, es un plano por llenar. */
function PlanoMini({ curva, className }: { curva?: boolean; className?: string }) {
  return (
    <svg viewBox="0 0 160 100" className={className} fill="none" aria-hidden>
      <path d={`${[30, 50, 70, 90, 110, 130, 150].map((x) => `M${x} 4V86`).join('')}${[6, 26, 46, 66].map((y) => `M10 ${y}H156`).join('')}`} stroke="var(--border)" />
      <path d="M10 0V96M0 86H160" stroke="currentColor" strokeWidth="3" />
      {curva
        ? <path d="M10 86C40 86 50 14 80 14S120 60 156 34" pathLength={1} className="trazo" stroke="var(--maiz)" strokeWidth="7" />
        : <path d="M10 86L156 30" stroke="var(--input)" strokeWidth="4" strokeDasharray="8 8" />}
    </svg>
  )
}

export function CargaInicial() {
  return (
    <div className="grid min-h-dvh place-items-center bg-background p-6" role="status">
      <div className="flex w-64 flex-col gap-5">
        <PlanoMini curva className="w-full" />
        <p className="flex items-center gap-3 text-lg font-semibold"><Isotipo className="size-9" /><span className="whitespace-nowrap">Preparando MathPro…</span></p>
      </div>
    </div>
  )
}

export function Cargando({ filas = 3, className }: { filas?: number; className?: string }) {
  return (
    <div className={cn('grid gap-4', className)} role="status" aria-label="Cargando">
      {Array.from({ length: filas }, (_, i) => (
        <div key={i} className="lanzadera grid h-28 content-center gap-3 border bg-card px-5">
          <span className="h-5 w-2/5 bg-muted" /><span className="h-3.5 w-4/5 bg-muted" /><span className="h-3.5 w-3/5 bg-muted" />
        </div>
      ))}
    </div>
  )
}

export const Girando = () => <LoaderCircle className="animate-spin" aria-hidden />

export function ErrorCarga({ error, reintentar, className }: { error?: ErrorApi | null; reintentar?: () => void; className?: string }) {
  const sinRed = !error || error.estado === 0 || !navigator.onLine
  const Icono = sinRed ? CloudOff : CircleAlert
  return (
    <div role="alert" className={cn('grid gap-4 border-l-8 border-l-cochinilla bg-card p-6 sm:p-8', className)}>
      <Icono className="size-10 text-destructive" aria-hidden />
      <div className="grid max-w-md gap-1.5">
        <p className="font-heading text-2xl leading-tight font-extrabold [font-stretch:125%]">{sinRed ? 'Te quedaste sin conexión' : 'No pudimos cargar esta parte'}</p>
        <p>{sinRed ? 'Revisa tu wifi o tus datos. Lo que ya guardaste no se pierde.' : error?.message}</p>
      </div>
      {reintentar && <Button size="lg" className="h-12 justify-self-start px-5 text-base font-bold" onClick={() => reintentar()}><RotateCcw /> Reintentar</Button>}
    </div>
  )
}

export function Vacio({ titulo, children, icono: Icono }: { titulo: string; children?: ReactNode; icono?: LucideIcon }) {
  return (
    <div className="grid gap-5 border-2 border-dashed border-input p-6 sm:grid-cols-[auto_1fr] sm:items-center sm:p-8">
      <span className="relative block w-32 text-foreground">
        <PlanoMini className="w-full" />
        {Icono && <span className="absolute -right-3 -bottom-2 grid size-11 place-items-center bg-maiz text-[#10262b]"><Icono className="size-6" aria-hidden /></span>}
      </span>
      <div className="grid gap-1.5">
        <p className="font-heading text-xl leading-tight font-extrabold [font-stretch:125%]">{titulo}</p>
        {children && <div className="max-w-md text-muted-foreground">{children}</div>}
      </div>
    </div>
  )
}

/** Cuando falla la pantalla entera. Ofrece reintentar aquí mismo antes que perder el lugar. */
export function FalloGeneral() {
  const sinRed = !navigator.onLine
  return (
    <div role="alert" className="grid min-h-dvh content-center justify-items-center bg-background p-6">
      <div className="grid w-full max-w-md gap-6">
        <span className="relative block w-52">
          <PlanoMini className="w-full" />
          <span className="absolute right-0 -bottom-3 grid size-14 place-items-center bg-cochinilla text-white">{sinRed ? <CloudOff className="size-7" aria-hidden /> : <CircleAlert className="size-7" aria-hidden />}</span>
        </span>
        <div className="grid gap-2">
          <h1 className="font-heading text-3xl leading-tight font-extrabold [font-stretch:125%]">{sinRed ? 'Te quedaste sin conexión' : 'Esta pantalla tuvo un problema'}</h1>
          <p className="text-lg">Tu avance está guardado. {sinRed ? 'Cuando vuelva el internet, prueba otra vez.' : 'Prueba otra vez; si sigue igual, pide ayuda a tu institución.'}</p>
        </div>
        <div className="flex flex-wrap gap-3">
          <Button size="lg" className="h-13 px-5 text-base font-bold" onClick={() => location.reload()}><RotateCcw /> Probar otra vez</Button>
          <Button size="lg" variant="outline" className="h-13 px-5 text-base font-bold" onClick={() => location.assign('/')}>Volver al inicio</Button>
        </div>
      </div>
    </div>
  )
}

/** Resuelve carga y error de una consulta y entrega los datos listos. */
export function Datos<T>({ consulta, children, filas }: {
  consulta: { data: T | undefined; error: ErrorApi | null; refetch: () => unknown; fetchStatus?: string }
  children: (datos: T) => ReactNode
  filas?: number
}) {
  if (consulta.data !== undefined) return <>{children(consulta.data)}</>
  if (consulta.error) return <ErrorCarga error={consulta.error} reintentar={consulta.refetch} />
  // Sin red, la consulta queda en pausa: hay que decirlo, no dejar la pantalla cargando.
  if (consulta.fetchStatus === 'paused') return <ErrorCarga reintentar={consulta.refetch} />
  return <Cargando filas={filas} />
}
