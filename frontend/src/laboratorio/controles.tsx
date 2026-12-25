import { useId, type CSSProperties, type ReactNode } from 'react'

import { num } from '@/lib/formato'
import { cn } from '@/lib/utils'

export function Deslizador({ etiqueta, valor, min, max, paso = 1, unidad = '', mostrar, alCambiar }: {
  etiqueta: string
  valor: number
  min: number
  max: number
  paso?: number
  unidad?: string
  mostrar?: string
  alCambiar: (v: number) => void
}) {
  const id = useId()
  return (
    <div className="grid gap-1">
      <label htmlFor={id} className="flex items-baseline justify-between gap-3 text-sm">
        <span>{etiqueta}</span>
        <output htmlFor={id} className="font-heading font-medium tabular-nums">{mostrar ?? `${num(valor, 2)}${unidad && ` ${unidad}`}`}</output>
      </label>
      <input
        id={id} type="range" min={min} max={max} step={paso} value={valor}
        onChange={(e) => alCambiar(Number(e.target.value))}
        className="h-7 w-full cursor-pointer accent-primary"
      />
    </div>
  )
}

/** Una opción entre varias. `color`: el de su competencia. `corto`: texto para el teléfono. `sinTitulo`: el nombre queda solo para lectores de pantalla. */
export function Opciones<T extends string | number>({ etiqueta, valor, opciones, alCambiar, sinTitulo, className }: {
  etiqueta: string
  valor: T
  opciones: { valor: T; texto: ReactNode; corto?: string; color?: string }[]
  alCambiar: (v: T) => void
  sinTitulo?: boolean
  className?: string
}) {
  const nombre = useId()
  return (
    <fieldset className={cn('grid min-w-0', className)}>
      <legend className={cn('mb-1.5 text-sm font-semibold', sinTitulo && 'sr-only')}>{etiqueta}</legend>
      <div className={cn('flex flex-wrap gap-2', opciones[0]?.corto && 'max-sm:grid max-sm:auto-cols-fr max-sm:grid-flow-col')}>
        {opciones.map((o) => (
          <label
            key={o.valor}
            style={{ '--tono': o.color ?? 'var(--foreground)' } as CSSProperties}
            className="flex min-h-(--control) cursor-pointer items-center justify-center border-2 border-(--tono) px-3 py-1 text-center leading-5 font-bold transition-colors select-none not-has-checked:hover:bg-muted has-checked:bg-(--tono) has-checked:text-background has-focus-visible:outline-3 has-focus-visible:outline-offset-3 has-focus-visible:outline-ring"
          >
            <input type="radio" name={nombre} checked={o.valor === valor} onChange={() => alCambiar(o.valor)} className="sr-only" />
            {o.corto ? <><span aria-hidden className="sm:hidden">{o.corto}</span><span className="max-sm:sr-only">{o.texto}</span></> : o.texto}
          </label>
        ))}
      </div>
    </fieldset>
  )
}

/** Dato calculado que se destaca junto al simulador. */
export function Dato({ etiqueta, children, className }: { etiqueta: string; children: ReactNode; className?: string }) {
  return (
    <div className={cn('rounded-lg bg-muted px-3 py-2', className)}>
      <p className="text-xs text-muted-foreground">{etiqueta}</p>
      <p className="font-heading text-lg font-medium tabular-nums">{children}</p>
    </div>
  )
}

/** Zona de dibujo a la izquierda y controles a la derecha; se apilan en el teléfono. */
export function Mesa({ dibujo, children }: { dibujo: ReactNode; children: ReactNode }) {
  return (
    <div className="grid items-start gap-5 lg:grid-cols-[minmax(0,3fr)_minmax(0,2fr)]">
      <div className="grid min-h-56 place-items-center overflow-hidden rounded-xl border bg-card p-3">{dibujo}</div>
      <div className="grid gap-4">{children}</div>
    </div>
  )
}
