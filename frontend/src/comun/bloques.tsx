import { useEffect, useId, useRef, useState, type ComponentProps, type ReactNode } from 'react'

import {
  AlertDialog, AlertDialogAction, AlertDialogCancel, AlertDialogContent, AlertDialogDescription, AlertDialogFooter, AlertDialogHeader, AlertDialogTitle,
} from '@/components/ui/alert-dialog'
import { Label } from '@/components/ui/label'
import { num } from '@/lib/formato'
import { cn } from '@/lib/utils'

export function Encabezado({ titulo, children, acciones }: { titulo: string; children?: ReactNode; acciones?: ReactNode }) {
  useEffect(() => { document.title = `${titulo} · MathPro` }, [titulo])
  return (
    <header className="mb-6 flex flex-wrap items-end justify-between gap-4">
      <div className="max-w-2xl">
        <h1 className="text-2xl font-semibold tracking-tight sm:text-3xl">{titulo}</h1>
        {children && <div className="mt-1.5 text-muted-foreground">{children}</div>}
      </div>
      {acciones && <div className="flex flex-wrap gap-2">{acciones}</div>}
    </header>
  )
}

export function Panel({ titulo, accion, children, className, descripcion, ...resto }: {
  titulo?: ReactNode
  descripcion?: ReactNode
  accion?: ReactNode
} & Omit<ComponentProps<'section'>, 'title'>) {
  return (
    <section className={cn('min-w-0 rounded-xl border bg-card p-5', className)} {...resto}>
      {titulo && (
        <div className="mb-4 flex flex-wrap items-start justify-between gap-2">
          <div>
            <h2 className="text-lg font-medium">{titulo}</h2>
            {descripcion && <p className="mt-0.5 text-sm text-muted-foreground">{descripcion}</p>}
          </div>
          {accion}
        </div>
      )}
      {children}
    </section>
  )
}

export function Indicador({ etiqueta, valor, detalle, icono, className }: { etiqueta: string; valor: ReactNode; detalle?: ReactNode; icono?: ReactNode; className?: string }) {
  return (
    <div className={cn('rounded-xl border bg-card p-4', className)}>
      <p className="flex items-center gap-2 text-sm text-muted-foreground [&_svg]:size-4">{icono}{etiqueta}</p>
      <p className="mt-1 font-heading text-2xl font-semibold">{valor}</p>
      {detalle && <p className="mt-0.5 text-sm text-muted-foreground">{detalle}</p>}
    </div>
  )
}

export function Barra({ valor, color = 'var(--primary)', etiqueta, className }: { valor: number; color?: string; etiqueta: string; className?: string }) {
  const v = Math.min(100, Math.max(0, valor))
  return (
    <div
      role="progressbar" aria-label={etiqueta} aria-valuenow={Math.round(v)} aria-valuemin={0} aria-valuemax={100}
      className={cn('h-2.5 overflow-hidden rounded-full', className)} style={{ background: `color-mix(in srgb, ${color} 18%, transparent)` }}
    >
      <div className="h-full rounded-full transition-[width] duration-700" style={{ width: `${v}%`, background: color }} />
    </div>
  )
}

export function Anillo({ valor, color = 'var(--primary)', etiqueta, className, children }: { valor: number; color?: string; etiqueta: string; className?: string; children?: ReactNode }) {
  const v = Math.min(100, Math.max(0, valor))
  return (
    <div role="img" aria-label={`${etiqueta}: ${num(v)} %`} className={cn('relative grid size-28 shrink-0 place-items-center', className)}>
      <svg viewBox="0 0 100 100" className="absolute inset-0 -rotate-90" aria-hidden>
        <circle cx="50" cy="50" r="43" fill="none" strokeWidth="9" style={{ stroke: `color-mix(in srgb, ${color} 18%, transparent)` }} />
        <circle
          cx="50" cy="50" r="43" fill="none" strokeWidth="9" strokeLinecap="round" pathLength="100" strokeDasharray={`${v} 100`}
          className="transition-[stroke-dasharray] duration-700" style={{ stroke: v ? color : 'transparent' }}
        />
      </svg>
      <span className="relative text-center font-heading text-xl font-semibold">{children ?? `${num(v, 0)} %`}</span>
    </div>
  )
}

/** Campo con etiqueta y error enlazado para lectores de pantalla. */
export function Campo({ etiqueta, error, ayuda, children, className }: {
  etiqueta: string
  error?: string
  ayuda?: ReactNode
  children: (p: { id: string; 'aria-invalid': boolean; 'aria-describedby': string | undefined }) => ReactNode
  className?: string
}) {
  const id = useId()
  const detalle = error || ayuda ? `${id}-detalle` : undefined
  return (
    <div className={cn('grid content-start gap-1.5', className)}>
      <Label htmlFor={id}>{etiqueta}</Label>
      {children({ id, 'aria-invalid': Boolean(error), 'aria-describedby': detalle })}
      {detalle && <p id={detalle} className={cn('text-sm', error ? 'text-destructive' : 'text-muted-foreground')}>{error ?? ayuda}</p>}
    </div>
  )
}

/** Select nativo: en teléfonos usa el selector del sistema y no necesita estado adicional. */
export function Selector({ className, ...resto }: ComponentProps<'select'>) {
  return (
    <select
      className={cn(
        'h-9 w-full min-w-0 rounded-lg border border-input bg-card px-2.5 text-sm outline-none focus-visible:border-ring focus-visible:ring-3 focus-visible:ring-ring/50 disabled:opacity-50 aria-invalid:border-destructive',
        className,
      )}
      {...resto}
    />
  )
}

interface Pregunta { titulo: string; texto: ReactNode; aceptar: string; peligro?: boolean; alAceptar: () => void }

export function useConfirmar() {
  const [pregunta, setPregunta] = useState<Pregunta | null>(null)
  const ultima = useRef<Pregunta | null>(null)
  if (pregunta) ultima.current = pregunta
  const p = pregunta ?? ultima.current // el texto se mantiene mientras el diálogo se cierra
  const dialogo = (
    <AlertDialog open={pregunta !== null} onOpenChange={(v) => !v && setPregunta(null)}>
      <AlertDialogContent>
        <AlertDialogHeader>
          <AlertDialogTitle>{p?.titulo}</AlertDialogTitle>
          <AlertDialogDescription asChild><div>{p?.texto}</div></AlertDialogDescription>
        </AlertDialogHeader>
        <AlertDialogFooter>
          <AlertDialogCancel>Cancelar</AlertDialogCancel>
          <AlertDialogAction variant={p?.peligro ? 'destructive' : 'default'} onClick={() => p?.alAceptar()}>{p?.aceptar}</AlertDialogAction>
        </AlertDialogFooter>
      </AlertDialogContent>
    </AlertDialog>
  )
  return { confirmar: setPregunta, dialogo }
}
