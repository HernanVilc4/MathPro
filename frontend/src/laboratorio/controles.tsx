import { useId, type ReactNode } from 'react'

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

export function Opciones<T extends string | number>({ etiqueta, valor, opciones, alCambiar }: {
  etiqueta: string
  valor: T
  opciones: { valor: T; texto: ReactNode }[]
  alCambiar: (v: T) => void
}) {
  const nombre = useId()
  return (
    <fieldset className="grid gap-1.5">
      <legend className="mb-1.5 text-sm">{etiqueta}</legend>
      <div className="flex flex-wrap gap-1.5">
        {opciones.map((o) => (
          <label
            key={o.valor}
            className="cursor-pointer rounded-lg border bg-card px-3 py-1.5 text-sm transition-colors select-none hover:border-ring has-checked:border-primary has-checked:bg-accent has-checked:font-medium has-checked:text-accent-foreground has-focus-visible:ring-3 has-focus-visible:ring-ring/50"
          >
            <input type="radio" name={nombre} checked={o.valor === valor} onChange={() => alCambiar(o.valor)} className="sr-only" />
            {o.texto}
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
