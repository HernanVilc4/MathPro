import { CircleAlert, Inbox, LoaderCircle, RotateCcw } from 'lucide-react'
import { type ReactNode } from 'react'

import { Button } from '@/components/ui/button'
import { Skeleton } from '@/components/ui/skeleton'
import type { ErrorApi } from '@/lib/api'
import { cn } from '@/lib/utils'
import { Isotipo } from './Logo'

export function CargaInicial() {
  return (
    <div className="grid min-h-dvh place-items-center" role="status">
      <div className="flex flex-col items-center gap-3 text-muted-foreground">
        <Isotipo className="size-14 animate-pulse" />
        Preparando MathPro…
      </div>
    </div>
  )
}

export function Cargando({ filas = 3, className }: { filas?: number; className?: string }) {
  return (
    <div className={cn('grid gap-4', className)} role="status" aria-label="Cargando">
      {Array.from({ length: filas }, (_, i) => <Skeleton key={i} className="h-28" />)}
    </div>
  )
}

export const Girando = () => <LoaderCircle className="animate-spin" aria-hidden />

export function ErrorCarga({ error, reintentar, className }: { error: ErrorApi; reintentar?: () => void; className?: string }) {
  return (
    <div role="alert" className={cn('grid place-items-center gap-3 p-8 text-center', className)}>
      <div className="grid justify-items-center gap-3">
        <CircleAlert className="size-9 text-destructive" aria-hidden />
        <p className="max-w-md">{error.message}</p>
        {reintentar && <Button variant="outline" onClick={() => reintentar()}><RotateCcw /> Reintentar</Button>}
      </div>
    </div>
  )
}

export function Vacio({ titulo, children, icono: Icono = Inbox }: { titulo: string; children?: ReactNode; icono?: typeof Inbox }) {
  return (
    <div className="grid justify-items-center gap-2 border-2 border-dashed border-input p-8 text-center">
      <Icono className="size-8 text-muted-foreground" aria-hidden />
      <p className="font-heading text-lg font-extrabold [font-stretch:125%]">{titulo}</p>
      {children && <div className="max-w-md text-muted-foreground">{children}</div>}
    </div>
  )
}

/** Resuelve carga y error de una consulta y entrega los datos listos. */
export function Datos<T>({ consulta, children, filas }: {
  consulta: { data: T | undefined; error: ErrorApi | null; refetch: () => unknown }
  children: (datos: T) => ReactNode
  filas?: number
}) {
  if (consulta.data !== undefined) return <>{children(consulta.data)}</>
  if (consulta.error) return <ErrorCarga error={consulta.error} reintentar={consulta.refetch} />
  return <Cargando filas={filas} />
}
