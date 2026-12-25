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
    <div>
      <label htmlFor={id} className="flex items-baseline justify-between gap-3 text-[1.05rem] leading-6 font-bold">
        <span>{etiqueta}</span>
        <output htmlFor={id} className="shrink-0 font-heading text-[1.6rem] leading-8 font-black tabular-nums [font-stretch:125%]">{mostrar ?? `${num(valor, 2)}${unidad && ` ${unidad}`}`}</output>
      </label>
      <input
        id={id} type="range" min={min} max={max} step={paso} value={valor}
        onChange={(e) => alCambiar(Number(e.target.value))}
        className="block h-11 w-full cursor-pointer accent-ring"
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

/** Dato calculado, en grande. `principal`: el resultado que se busca. */
export function Dato({ etiqueta, principal, children }: { etiqueta: string; principal?: boolean; children: ReactNode }) {
  return (
    <div className="min-w-0">
      <p>{etiqueta}</p>
      <p className={cn('font-heading break-words tabular-nums [font-stretch:125%]', principal ? 'text-[2.6rem] leading-[1.1] font-black tracking-tight @min-[54rem]:text-6xl' : 'text-[1.6rem] leading-[1.3] font-extrabold')}>{children}</p>
    </div>
  )
}
export const Datos = (p: { children: ReactNode }) => <div className="flex flex-wrap gap-x-10 gap-y-3.5" {...p} />

/** Frase que explica el resultado. */
export const Nota = (p: { children: ReactNode }) => <p className="text-[1.05rem] leading-6 font-semibold" {...p} />

/** Operación escrita paso a paso, junto a los controles. */
export const Cuenta = (p: { children: ReactNode }) => <div className="bg-muted px-4 py-3.5 text-[1.05rem] leading-6 font-semibold tabular-nums" {...p} />

/** Dibujo y resultado a la izquierda, controles a la derecha. Son dos celdas de la cuadrícula de `Marco`, que pone las actividades bajo los controles. */
export function Mesa({ dibujo, resultado, children }: { dibujo: ReactNode; resultado?: ReactNode; children: ReactNode }) {
  return (
    <>
      <div className="min-w-0 bg-portada px-(--lado) py-5.5 text-portada-texto [--border:color-mix(in_srgb,var(--portada-texto)_45%,transparent)] [--muted-foreground:var(--portada-texto)] [--rejilla:color-mix(in_srgb,var(--portada-texto)_28%,transparent)] @min-[54rem]:row-span-2 @min-[54rem]:grid @min-[54rem]:items-end @min-[54rem]:py-9">
        {/* Se fija por abajo: si es más alto que la ventana, el resultado sigue a la vista. */}
        <div className="mx-auto grid w-full max-w-4xl min-w-0 content-center gap-5 @min-[54rem]:sticky @min-[54rem]:bottom-9 @min-[54rem]:min-h-[calc(100dvh_-_13rem)]">
          <div className="grid min-w-0 place-items-center">{dibujo}</div>
          {resultado}
        </div>
      </div>
      <div className="grid min-w-0 content-start gap-4.5 px-(--lado) pt-5.5 @min-[54rem]:pt-9">{children}</div>
    </>
  )
}
