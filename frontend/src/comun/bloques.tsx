import { useEffect, useId, useRef, useState, type ComponentProps, type ReactNode } from 'react'
import { ArrowLeft, CircleAlert, X } from 'lucide-react'
import { flushSync } from 'react-dom'
import { Link } from 'react-router'

import {
  AlertDialog, AlertDialogAction, AlertDialogCancel, AlertDialogContent, AlertDialogDescription, AlertDialogFooter, AlertDialogTitle,
} from '@/components/ui/alert-dialog'
import { Button } from '@/components/ui/button'
import { Label } from '@/components/ui/label'
import { num } from '@/lib/formato'
import { cn } from '@/lib/utils'

/** Enlace de regreso, justo antes del `Encabezado`: en el celular comparte su franja petróleo. */
export function Volver({ a, children }: { a: string; children: ReactNode }) {
  return (
    <div data-volver className="max-lg:sangre max-lg:-mt-(--arriba) max-lg:bg-petroleo max-lg:pt-3 lg:mb-2">
      <Button asChild variant="link" className="px-0 max-lg:text-white"><Link to={a}><ArrowLeft /> {children}</Link></Button>
    </div>
  )
}

/** En el celular el título va sobre una franja petróleo de borde a borde; en pantallas anchas, solo el título grande. */
export function Encabezado({ titulo, children, acciones }: { titulo: string; children?: ReactNode; acciones?: ReactNode }) {
  useEffect(() => { document.title = `${titulo} · MathPro` }, [titulo])
  return (
    <header className="mb-6 max-lg:in-data-[rol=personal]:mb-4 flex-wrap items-end justify-between gap-4 max-lg:first:-mt-(--arriba) lg:flex">
      <div className="lg:max-w-3xl max-lg:sangre max-lg:bg-petroleo max-lg:pt-8 max-lg:pb-5 max-lg:[[data-volver]~header_&]:pt-1 max-lg:text-white max-lg:[&_[style*=color]]:text-white!">
        <h1 className="text-[2.1rem] leading-[1.1] font-black tracking-[-0.03em] break-words hyphens-auto [hyphenate-limit-chars:13_5_5] in-data-[rol=estudiante]:lg:text-[2.6rem] in-data-[rol=personal]:text-[2rem] in-data-[rol=personal]:font-extrabold">{titulo}</h1>
        {children && <div className="mt-1.5 text-base in-data-[rol=estudiante]:lg:text-lg in-data-[rol=personal]:lg:text-muted-foreground">{children}</div>}
      </div>
      {acciones && <div className="flex flex-wrap gap-2.5 max-lg:mt-4">{acciones}</div>}
    </header>
  )
}

/** Franja de borde a borde para lo que toca ahora. */
export function Portada({ className, ...resto }: ComponentProps<'section'>) {
  return <section className={cn('sangre bg-portada py-6 text-portada-texto max-lg:[header+&]:-mt-6', className)} {...resto} />
}

/** Portada corta con lo que toca ahora. `children` es el botón: usa `size="lg"` y la clase `BOTON_PORTADA`. */
export function Toca({ sobre, titulo, detalle, children }: { sobre: ReactNode; titulo: ReactNode; detalle?: ReactNode; children?: ReactNode }) {
  return (
    <Portada className="flex flex-wrap items-center justify-between gap-4 lg:py-7">
      <div className="min-w-0 flex-[1_1_18rem]">
        <p className="font-bold">{sobre}</p>
        <h2 className="mt-1.5 text-[1.55rem] leading-[1.15] font-black tracking-tight break-words lg:text-[2.1rem]">{titulo}</h2>
        {detalle && <div className="mt-1.5">{detalle}</div>}
      </div>
      {children}
    </Portada>
  )
}
export const BOTON_PORTADA = 'w-full justify-between sm:w-75'

/** Caja del personal. En el celular va de borde a borde; `enmarcado` la deja dentro del margen y con borde, como los gráficos. */
export function Panel({ titulo, accion, children, className, descripcion, enmarcado, ...resto }: {
  titulo?: ReactNode
  descripcion?: ReactNode
  accion?: ReactNode
  enmarcado?: boolean
} & Omit<ComponentProps<'section'>, 'title'>) {
  return (
    <section className={cn('min-w-0 bg-card p-5 sm:p-6', enmarcado ? 'max-lg:border' : 'in-data-[rol=personal]:max-lg:sangre', className)} {...resto}>
      {titulo && (
        <div className={cn('mb-4 flex flex-wrap justify-between gap-2', descripcion ? 'items-start' : 'items-center')}>
          <div>
            <h2 className="text-xl leading-7 font-extrabold tracking-tight">{titulo}</h2>
            {descripcion && <p className="mt-1 text-[0.95rem] text-muted-foreground">{descripcion}</p>}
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
    <div className={cn('bg-card p-4', className)}>
      <p className="flex items-center gap-2 text-sm text-muted-foreground [&_svg]:size-4">{icono}{etiqueta}</p>
      <p className="mt-1 font-heading text-2xl font-extrabold tracking-tight [font-stretch:125%]">{valor}</p>
      {detalle && <p className="mt-0.5 text-sm text-muted-foreground">{detalle}</p>}
    </div>
  )
}

export function Barra({ valor, color = 'var(--ring)', etiqueta, className }: { valor: number; color?: string; etiqueta: string; className?: string }) {
  const v = Math.min(100, Math.max(0, valor))
  return (
    <div
      role="progressbar" aria-label={etiqueta} aria-valuenow={Math.round(v)} aria-valuemin={0} aria-valuemax={100}
      className={cn('h-4 border-2 border-foreground', className)}
    >
      <div className="h-full transition-[width] duration-700" style={{ width: `${v}%`, background: color }} />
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
          cx="50" cy="50" r="43" fill="none" strokeWidth="9" pathLength="100" strokeDasharray={`${v} 100`}
          className="transition-[stroke-dasharray] duration-700" style={{ stroke: v ? color : 'transparent' }}
        />
      </svg>
      <span className="relative text-center font-heading text-xl font-semibold">{children ?? `${num(v, 0)} %`}</span>
    </div>
  )
}

/** Texto bajo un campo: el error, si lo hay; si no, la ayuda. */
export function Detalle({ id, error, ayuda, className }: { id?: string; error?: string; ayuda?: ReactNode; className?: string }) {
  if (!error && !ayuda) return null
  return <p id={id} className={cn('text-sm', error ? 'flex items-start gap-1.5 font-semibold text-aviso' : 'text-muted-foreground', className)}>{error && <CircleAlert className="mt-0.5 size-4 shrink-0" aria-hidden />}{error || ayuda}</p>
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
      <Detalle id={detalle} error={error} ayuda={ayuda} />
    </div>
  )
}

/** Select nativo: en teléfonos usa el selector del sistema y no necesita estado adicional. */
export function Selector({ className, ...resto }: ComponentProps<'select'>) {
  return (
    <select
      className={cn(
        'h-(--control) w-full min-w-0 border-2 border-input bg-card px-2.5 text-[0.95rem] disabled:border-dashed disabled:text-muted-foreground aria-invalid:border-3 aria-invalid:border-aviso',
        className,
      )}
      {...resto}
    />
  )
}

interface Pregunta { titulo: string; texto: ReactNode; aceptar: string; cancelar?: string; peligro?: boolean; alAceptar: () => void }

export function useConfirmar() {
  const [pregunta, setPregunta] = useState<Pregunta | null>(null)
  const ultima = useRef<Pregunta | null>(null)
  const origen = useRef<Element | null>(null)
  if (pregunta) ultima.current = pregunta
  const p = pregunta ?? ultima.current // el texto se mantiene mientras el diálogo se cierra
  const confirmar = (nueva: Pregunta) => {
    origen.current = document.activeElement
    setPregunta(nueva)
  }
  // El foco vuelve ya mismo, sin esperar la animación: si la acción abre otra ventana, esta sabrá a dónde devolverlo.
  const cerrar = () => {
    flushSync(() => setPregunta(null))
    if (origen.current instanceof HTMLElement) origen.current.focus()
  }
  const dialogo = (
    <AlertDialog open={pregunta !== null} onOpenChange={(v) => !v && cerrar()}>
      <AlertDialogContent className="max-h-[92dvh] gap-0 overflow-y-auto border-3 p-0 data-[size=default]:max-w-[calc(100%-2rem)] data-[size=default]:sm:max-w-130">
        <div className="flex items-start gap-3 pt-5 pr-3.5 pl-6">
          <AlertDialogTitle className="mt-1.5 min-w-0 flex-1 text-[1.4rem] leading-7.5">{p?.titulo}</AlertDialogTitle>
          <AlertDialogCancel variant="ghost" size="icon" aria-label="Cerrar"><X className="size-6" /></AlertDialogCancel>
        </div>
        <AlertDialogDescription asChild><div className="px-6 pt-2 pb-5.5 text-[1.05rem] leading-relaxed text-foreground md:text-wrap">{p?.texto}</div></AlertDialogDescription>
        <AlertDialogFooter className="m-0 bg-transparent px-6 py-4">
          <AlertDialogCancel>{p?.cancelar ?? 'Cancelar'}</AlertDialogCancel>
          <AlertDialogAction variant={p?.peligro ? 'destructive' : 'default'} onClick={(e) => { e.preventDefault(); if (pregunta) { cerrar(); pregunta.alAceptar() } }}>{p?.aceptar}</AlertDialogAction>
        </AlertDialogFooter>
      </AlertDialogContent>
    </AlertDialog>
  )
  return { confirmar, dialogo }
}
